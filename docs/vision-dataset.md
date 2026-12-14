# Dataset y entrenamiento del detector con tracker temporal

Lee `docs/requisitos-proyecto.md` y `docs/backend-contract.md`. El detector localiza cada defecto visible con una caja y una categoria. Un tracker temporal asocia las detecciones del mismo defecto entre cuadros; no es seguimiento de varias piezas.

## Estado y modos de entrenamiento

El contenido de `backend/data/` es local e ignorado por Git; su estado puede cambiar entre ejecuciones. Los agentes deben inspeccionar los archivos reales cada vez y no asumir que videos, anotaciones, evidencias o modelos están presentes en un clon nuevo.

- El modo normal necesita una particion de evaluacion independiente, y solo habilita la simulacion si precision y recall por categoria alcanzan los umbrales configurados.
- No inventes cajas, etiquetas, checkpoints ni metricas para sortear un bloqueo.
- Si existen cajas reales para las siete categorias pero los grupos/tiempos no permiten una validacion independiente, unicamente con aprobacion explicita del propietario se permite `--experimental-no-validation`. Ese modo ajusta un candidato con todas las imagenes seleccionadas, no calcula metricas de validacion, nunca instala el checkpoint de produccion y solo puede probarse desde la vista experimental.
- Identificar el candidato como experimental, mantener el estado normal en `not_trained` y conservar la decision final humana.
- Al recrear el proyecto desde GitHub, los agentes deben reconstruir el pipeline de anotacion, entrenamiento, deteccion, tracker y vista experimental; si no se aportan datos/checkpoints reales, informar que la inferencia real permanece bloqueada.

## Estructura de datos

Las imagenes y videos de prueba pueden estar en `backend/data/`; inspecciona el directorio en cada entorno. Los datos no se versionan en Git.

```text
backend/data/
  images/
    good/
    defective/
  annotations/
    instances.json          # COCO: una caja y categoria por defecto visible
  videos/
    good/
    defective/
  splits/                 # manifiestos COCO; referencian originales sin copiarlos
    instances_train.json
    instances_validation.json
    instances_test.json
  evidence/
  models/
```

Cuando existan imagenes originales en `backend/data/images/good/` y `backend/data/images/defective/`, conserva esos originales. Anota en `backend/data/annotations/instances.json` cada defecto visible como caja rectangular COCO `[x, y, width, height]` en pixeles de la imagen original y una categoria; `file_name` es relativo a `backend/data/`. Una imagen buena tiene cero anotaciones; cada defecto visible de una imagen defectuosa requiere su propia caja. No inventes cajas ni categorias a partir del nombre de carpeta. Usa una herramienta de anotacion local que exporte COCO; no subas las imagenes a servicios externos.

Categorias COCO cerradas: `crack`, `surface_bubbles`, `discoloration`, `glazing_defect`, `missing_paint`, `deformation`, `broken_piece`. Se requiere cobertura anotada de las siete para entrenar el alcance completo. Si una categoria no tiene ejemplos suficientes para una particion de evaluacion, bloquea la declaracion de modelo validado y reporta que datos faltan. La cobertura de una sola pieza/video no demuestra generalizacion.

Usa IDs COCO estables: `1 crack`, `2 surface_bubbles`, `3 discoloration`, `4 glazing_defect`, `5 missing_paint`, `6 deformation`, `7 broken_piece`. El JSON debe incluir `images` (ID, ruta relativa, ancho y alto), `annotations` (ID, `image_id`, `category_id`, `bbox`, `area`, `iscrowd: 0`) y `categories`. Cada caja debe rodear una sola instancia de defecto visible.

Si hay varias imagenes de una misma pieza, usa un identificador comun en sus nombres para que todas queden en una sola particion. Genera particiones reproducibles en `backend/data/splits/` como manifiestos COCO que referencian originales, sin copiarlos, moverlos ni sobrescribir anotaciones. Los dos videos en `videos/good/` y `videos/defective/` se reproducen y procesan en ese orden; sirven como smoke test, no bastan para medir rendimiento generalizable. Si esos clips se usan para desarrollo/entrenamiento, no los presentes como evaluacion independiente ni evidencia de generalizacion; la validacion para el modo normal requiere datos independientes. Reporta conteos por categoria, imagenes sin cajas, archivos ignorados y particiones. Anotaciones ausentes, corruptas o insuficientes bloquean entrenamiento con error claro.

Para un prototipo exploratorio, si el propietario aprueba prescindir de la validacion independiente, el modo explicito es:

```powershell
.\backend\.venv\Scripts\python.exe backend\scripts\train_detector.py --data-dir backend\data --annotations backend\data\annotations\instances.json --training-scope video --experimental-no-validation --epochs 20
```

Este comando entrena con todos los cuadros seleccionados y crea un candidato fechado. No calcula ni finge precision/recall, no modifica el checkpoint de produccion y no debe usarse como evidencia de calidad o generalizacion.

## Entrenamiento

- Implementar entrenamiento supervisado de deteccion de objetos con PyTorch/torchvision, cajas COCO y siete clases mas background. Fijar y documentar versiones compatibles de Python y dependencias.
- Registrar semilla, transformaciones, dimensiones, hiperparametros, fecha, hash/listado del dataset y particiones usadas.
- Separar transformaciones de entrenamiento y evaluacion; no aplicar aumentos aleatorios a validacion/prueba.
- El pipeline de entrenamiento debe ser un comando explicito, reproducible y seguro de volver a ejecutar. No entrenar automaticamente en cada arranque del servidor.
- Documentar el comando exacto desde la raiz del proyecto y permitir configurar rutas del dataset y del modelo mediante argumentos o variables de entorno.
- Guardar checkpoint y metadatos de entrenamiento bajo `backend/data/models/` o el directorio configurado, ignorado por Git.
- Reportar metricas de deteccion por categoria y particion, incluyendo precision/recall y AP si la cantidad de datos lo permite; advertir cuando el conjunto sea demasiado pequeno. No declarar aptitud productiva sin criterios aprobados.
- Elegir umbral de score con validacion y guardar valor, clases y formato de cajas en metadatos. Un umbral inicial no esta calibrado.
- Un checkpoint solo es utilizable si contiene las siete clases, metadatos compatibles, pesos cargables y un resultado de evaluacion no bloqueado.

## Analisis de video

- Espera una pieza suficientemente visible por clip, pero permite multiples defectos. Procesa cuadros con stride configurable, conserva timestamps y aplica el preprocesamiento del entrenamiento.
- Ejecuta el mismo detector en ambos clips; `good` es el control y se espera cero detecciones, pero nunca suprimas cajas por conocer el nombre/carpeta del video. Cualquier falso positivo debe quedar visible para revision y QA.
- Emite todas las detecciones por cuadro con caja, categoria, score y `track_id`. Asocia detecciones consecutivas por clase/IoU para seguir cada defecto sin crear un hallazgo por cuadro.
- En el control `good`, conserva detecciones/tracks solo en la respuesta temporal para el overlay y QA; no crees hallazgos ni evidencia, incluso ante posibles falsos positivos. En `defective`, crea un hallazgo persistente por cada track que supera el umbral y guarda como evidencia el cuadro de mayor score y su caja. El resultado temporal conserva las cajas por cuadro para sincronizar el overlay con el video.
- Los videos se procesan y reproducen en orden fijo: primero el clip de `good`, despues el de `defective`. Un clip sin detecciones devuelve `no_findings` y no persiste pieza, hallazgo ni evidencia.
- Videos ilegibles, codec/formato no soportado, ausencia de cuadros y cancelaciones deben producir errores explicitos y limpiar temporales.
- El tracker asocia defectos visibles en una sola pieza; no sigue varias piezas ni afirma rendimiento en tiempo real.
- Para reducir la espera, la vista experimental muestrea cada 2000 ms como minimo, usa CUDA cuando esta disponible y reutiliza el adaptador cargado mientras el checkpoint no cambie. Una accion explicita permite guardar las predicciones del clip defectuoso identificadas como experimentales; la vista previa no guarda. La simulacion normal conserva su cadencia configurada; el muestreo rapido no representa un analisis completo.

## Recoleccion y privacidad

- No registrar imagenes de personas ni datos personales si no son necesarios para inspeccionar la pieza.
- No enviar imagenes, videos, modelos o codigo a servicios externos.
- No copiar el dataset suministrado ni escribirlo en Git; ignorar `backend/data/`, la base, evidencias, videos y pesos.
- Persistir un hallazgo por defecto seguido, su caja/evidencia y revision humana, conforme al contrato backend. Nunca persistir filas por cuadro o ejecuciones limpias.

## Revision humana

El detector sugiere una de las siete categorias y una caja por instancia. La persona puede confirmar, descartar o corregir la categoria; no se automatiza rechazo/separacion de piezas. Conserva la prediccion original y la decision humana para auditoria.
