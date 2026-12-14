# Requisitos del proyecto

Este archivo resume los requisitos del caso para que los agentes puedan consultarlos como texto. La fuente original es `docs/referencias/Equipo_GTI171.pdf`; ante una discrepancia, el PDF prevalece y el Orquestador debe solicitar aclaracion si el conflicto cambia el alcance.

## Contexto y objetivo

- Taller artesanal de ceramica y talavera en Dolores Hidalgo.
- Produccion aproximada: 1,200 piezas por dia.
- La inspeccion final es manual y la realizan tres inspectores.
- El ultimo embarque tuvo 4 % de devoluciones por defectos no detectados.
- Meta: reducir las devoluciones a menos del 1 % mensual durante los primeros seis meses de operacion.

## Funcion principal

El objetivo del caso es detectar posibles defectos visibles y alertar a una persona inspectora. Para esta implementacion, en ausencia de camara, se analizaran videos locales que simulan la observacion de una pieza:

- Grietas.
- Burbujas superficiales.
- Decoloracion.
- Defectos de esmaltado.
- Falta de pintura.
- Deformidades visibles.
- Piezas rotas.

**Capacidad aprobada del modelo:** deteccion supervisada de instancias de defectos visibles, con una caja por defecto y una categoria entre las siete anteriores. El modelo puede encontrar varios defectos en una pieza y asociar las detecciones a traves de los cuadros del video. Cada deteccion es una sugerencia que una persona puede confirmar, descartar o corregir; nunca causa rechazo automatico.

Ante una posible anomalia, la web presenta una alerta para revision humana. La IA apoya la inspeccion; la decision final sobre aceptar, corregir o desechar la pieza corresponde a una persona.
«Marcar todos» significa mostrar todas las detecciones que el modelo produzca y supere el umbral; no garantiza que la IA encuentre cada defecto real. La interfaz debe comunicar esta limitacion y mantener revision humana.
## Requisitos

### Funcionales

1. Reproducir los videos locales de prueba en una simulacion iniciada por la persona: primero `videos/good` y, al terminar, `videos/defective`.
2. Entrenar un detector con imagenes reales y anotaciones de cajas por instancia/categoria; las carpetas `good` y `defective` por si solas no bastan para entrenarlo.
3. Analizar cuadros del clip y marcar cada defecto visible con caja, categoria, score y tiempo. Asociar detecciones de cuadros sucesivos a un mismo track para no duplicar hallazgos.
4. Analizar ambos videos con el mismo detector. El video bueno es un control: mostrar sus detecciones reales como posibles falsos positivos, sin ocultarlas por el nombre del clip. No persistir detecciones, hallazgos ni evidencia del video bueno, aunque el modelo produzca cajas.
5. Si el video defectuoso produce detecciones, persistir un hallazgo por defecto seguido y su evidencia local. La persona puede confirmar, descartar o corregir la categoria predicha.
6. Conservar hallazgos y revision humana incluso si la persona descarta una deteccion, para auditar falsos positivos. No convertir una prediccion en rechazo automatico.

### Requisitos industriales pendientes de validacion

Estos requisitos corresponden a una futura instalacion en planta. La version local con videos no los implementa ni permite afirmar que se cumplen; deben validarse con hardware, condiciones y metricas aprobadas.

1. Captura, procesamiento y diagnostico deben completarse antes de que la pieza termine su ciclo de traslado por la banda. La duracion exacta del ciclo aun no esta especificada.
2. La deteccion debe tolerar cambios graduales de iluminacion natural y artificial.
3. La captura debe integrarse sin detener la produccion existente.
4. El equipo de captura debe considerar el polvo y la humedad del taller.

La meta empresarial de reducir las devoluciones a menos del 1 % mensual tambien requiere una linea base, operacion real y un periodo de medicion; no es una metrica que el scaffold ni las pruebas locales puedan demostrar.

## Datos y operacion inicial

- El estado de `backend/data/` es local e ignorado por Git; debe inspeccionarse en cada ejecucion y no suponerse en un clon. Este documento no garantiza que una instalacion tenga anotaciones, videos o modelos. Un candidato experimental no equivale a checkpoint validado y nunca habilita la simulacion normal.
- Cada defecto visible en cada imagen de entrenamiento debe tener una caja y una de las siete categorias. Las etiquetas de carpeta no localizan defectos.
- Separar entrenamiento, validacion y prueba por pieza original; mantener juntos los cuadros/imagenes de una misma pieza para evitar fuga entre particiones.
- No generar, descargar ni etiquetar imagenes ficticias para aparentar un modelo entrenado.
- Cada clip debe mostrar una sola pieza suficientemente visible; puede tener varios defectos. El tracker debe asociar detecciones del mismo defecto entre cuadros y mostrar cajas sincronizadas durante la reproduccion.
- Se necesita variedad de piezas, artesanos, horarios y condiciones de iluminacion para reducir sesgos.
- Sin cajas reales no se entrena ni se muestran detecciones. El modo normal requiere un checkpoint con validacion independiente. Si las cajas existen pero no permiten un holdout fiable, solo con aprobacion explicita puede entrenarse un candidato sin validacion para la vista experimental; este no habilita la simulacion normal ni demuestra precision.

## Decisiones de implementacion aprobadas

- API backend en Python con FastAPI.
- Persistencia local en SQLite, con migraciones versionadas.
- Detector de objetos con PyTorch/torchvision, cajas COCO y siete categorias; el agente de Vision fija versiones compatibles y registra como se inicializan los pesos. No declarar el artefacto entrenado hasta validar anotaciones y generar un checkpoint real.
- Almacenamiento: persistir un hallazgo por defecto/track aceptado del video defectuoso, su categoria predicha, caja, evidencia y revision humana. Mostrar detecciones de control del video bueno, pero no guardar sus hallazgos ni evidencia, ni los videos originales.
- La categoria es una prediccion del detector que la persona puede corregir; la decision final siempre es humana.
- No se ha aprobado autenticacion. El servicio local no debe exponerse a una red publica.
- Contrato de endpoints y formatos: `docs/backend-contract.md`.
- Estructura, particiones y entrenamiento del dataset: `docs/vision-dataset.md`.

## Alcance y limites

Incluye deteccion y localizacion por cajas de defectos superficiales visibles en los videos locales, reproduccion secuencial de los clips bueno y defectuoso, y revision humana de cada defecto detectado.

Queda fuera:

- Rechazo o separacion automatica mediante robots.
- Evaluacion de resistencia o defectos estructurales internos.
- Redisenar las etapas previas de horno o moldeado.
- Tomar decisiones irreversibles sobre una pieza sin confirmacion humana.

## Enfoque de IA propuesto en el caso

El documento original propone una evolucion desde deteccion de anomalias con datos principalmente conformes hacia metodos supervisados cuando existan suficientes imagenes anotadas. Para esta implementacion se aprobo un detector supervisado local con cajas por instancia y categoria. La decision no valida su precision para produccion.

## Riesgos que deben reflejarse en el diseno

- Fatiga de inspeccion y resistencia del personal al cambio; presentar la IA como apoyo al trabajo humano.
- Sesgo ante estilos artesanales y variaciones de iluminacion.
- Falsas alarmas que generen revision innecesaria; ninguna alerta equivale por si sola a rechazo.
- Degradacion o descalibracion de camara y sensores por polvo y humedad.
- Caida de rendimiento del modelo no detectada, que podria aumentar las devoluciones.

## Decisiones pendientes

- Duracion real del ciclo de la banda y latencia maxima en milisegundos.
- Cantidad y diversidad suficientes de imagenes por clase, calidad de etiquetas y resultados minimos aceptables para autorizar uso operativo.
- Umbral final y estrategia de cuadros por video, a calibrar en un conjunto de validacion; el valor inicial del software no es un umbral productivo.
- La cantidad y diversidad de imagenes anotadas por categoria es insuficiente o no verificada; el dataset debe ampliarse antes de evaluar uso operativo. Las mascaras, defectos internos y camara real quedan fuera de esta version.
- Roles, permisos y necesidad de autenticacion para la aplicacion.
- Flujo de escalamiento para alertas que no puedan evaluarse.
- Metricas de aceptacion del modelo y proceso para medir la meta de devoluciones en planta.
- Hardware de produccion y operacion con camara real.

Estas decisiones no deben inventarse en los prompts ni en la interfaz. Deben marcarse como pendientes y elevarse al usuario o al responsable del proyecto.
