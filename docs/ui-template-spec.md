# Especificación de la aplicación de inspección

Contrato común de agentes frontend y backend para «Ejecuta los agentes» o `/ejecuta-agentes`. Se lee junto con `docs/requisitos-proyecto.md`, `docs/design-system.md`, `docs/backend-contract.md` y `docs/vision-dataset.md`.

## Alcance

Crear o reconstruir una aplicación local funcional para simular una inspección secuencial de videos y marcar defectos con un detector local de cajas/categorías, con API Python y base SQLite.

- No afirmar que el modelo está entrenado, que funciona con precisión conocida ni que hay cámara real. El modelo solo está disponible cuando se proporciona y valida el dataset y existe un checkpoint de entrenamiento.
- La simulación reproduce primero el video local de `good` y, al terminar, el de `defective`; la aplicación no se conecta a una cámara real.
- La IA devuelve una caja, categoría entre las siete aprobadas, score y seguimiento temporal por cada defecto visible. La persona puede confirmar, descartar o corregir cada detección.
- El video bueno se analiza como control con el mismo detector. Muestra las cajas reales que produzca como posibles falsos positivos, pero nunca crea registros ni evidencia. El video defectuoso conserva un hallazgo por defecto seguido, su evidencia y revisión humana, incluso si se descarta.
- No añadir login, roles o permisos. Mantener el servicio ligado a `127.0.0.1`; no exponerlo a redes públicas.
- No rechazar ni separar piezas automáticamente.
- Indicar claramente si el modelo falta, no está entrenado o no puede procesar el video; no presentar resultados ficticios como reales.

## Páginas

Implementar exactamente:

| Ruta | Vista | Funcionalidad mínima |
|---|---|---|
| `/dashboard` | Resumen | Conteos derivados únicamente de hallazgos reales persistidos y estado del modelo/backend. |
| `/inspeccion` | Inspección | Iniciar la secuencia de clips `good` y `defective`; reproducirlos en ese orden y sincronizar las cajas detectadas con el video. |
| `/revisiones` | Revisión humana | Consultar defectos pendientes con caja/evidencia; confirmar, descartar o corregir la categoría predicha. |
| `/historial` | Historial | Buscar y filtrar hallazgos y decisiones humanas guardados en SQLite. |

`/` redirige a `/dashboard`; las demás rutas muestran una página 404 con regreso al resumen.

## Datos e interacciones

- Usa exclusivamente el API definido en `docs/backend-contract.md` para análisis, estado del modelo y hallazgos; no mantengas colecciones ficticias paralelas.
- No siembres hallazgos ficticios al iniciar la base. Tests pueden usar fixtures aislados y explícitamente mockeados.
- El detector produce cajas y una categoría entre `crack`, `surface_bubbles`, `discoloration`, `glazing_defect`, `missing_paint`, `deformation` y `broken_piece`; cada score es una sugerencia, no precisión validada.
- La reproducción sigue siempre el orden bueno y después defectuoso, y el detector analiza ambos clips. El overlay solo dibuja detecciones/cajas recibidas del API y se sincroniza por timestamp; etiqueta las del clip bueno como control/posibles falsos positivos.
- Las detecciones del video bueno son visibles durante la simulación pero nunca se guardan. Un clip sin detecciones devuelve «sin detecciones»; cada defecto seguido del clip defectuoso crea un hallazgo con cuadro de evidencia. No guardar copias de los videos originales.
- La categoría predicha se conserva separada de la decisión/revisión humana; la persona puede confirmarla, corregirla o descartar el hallazgo.
- Acciones: «Defecto confirmado» y «No se confirma defecto». Ambas registran decision humana y fecha; descartar una alerta no elimina el hallazgo de auditoría.
- Si faltan anotaciones o checkpoint validado, mantener bloqueada la simulacion normal. Los clips pueden reproducirse como vista previa sin cajas. Si existe un candidato experimental y el usuario elige probarlo, mostrar sus cajas reales solo en la vista experimental, con advertencia visible, cadencia de muestreo indicada, sin persistir resultados y sin habilitar la simulacion normal. Nunca fingir resultados. Revisiones e historial comunican errores sin success-shaped fallbacks.
- Mostrar score solo si procede del detector real, con etiqueta «score de detección, no validado como precisión»; nunca inventar cajas, categorías, porcentajes o rendimiento.
- Dashboard y métricas se calculan solo de la base local real; no insertar datos de producción inventados.

## Territorios de archivos

No amplíes tu territorio sin acuerdo del Orquestador:

| Agente | Territorio |
|---|---|
| Arquitectura frontend | `package.json`, lockfile, configuración, `index.html`, `src/main.tsx`, `src/domain/**`, `src/application/**` |
| Diseño UI | `src/styles/**`, `src/components/ui/**` |
| Navegación | `src/App.tsx`, `src/app/**`, `src/components/layout/**` |
| CRUD | `src/features/**`, `src/pages/**` |
| Integración API frontend | `src/infrastructure/api/**` y adaptador acordado con Arquitectura |
| Arquitectura/CRUD backend | `backend/app/domain/**`, `backend/app/application/**`, `backend/app/infrastructure/**`, `backend/app/api/**` según acuerdo |
| Persistencia backend | `backend/app/infrastructure/db/**`, `backend/alembic/**` |
| Tracker de visión | `backend/app/vision/**`, `backend/scripts/train_detector.py`, pruebas de visión |
| Integración backend | Ensamblado de `backend/app/` y configuración compartida, solo tras acuerdo |
| QA frontend/backend | Solo lectura y comandos de validación |
| Autenticación | Sin cambios; fuera del alcance aprobado |
| Despliegue | `backend/Dockerfile`, scripts locales, `.env.example`, `.gitignore` |

Si un archivo no encaja en el mapa, el Orquestador lo asigna antes de editar. No permitas que dos agentes modifiquen un mismo archivo en paralelo. Las carpetas de datos, base, evidencia, videos y pesos del modelo no pertenecen a los territorios de código y nunca se borran al reconstruir la app.

## Contrato visual

Sigue `docs/design-system.md` y carga las skills `ceramic-inspection-ui` y `motion-design` con la herramienta `skill`.

- Conserva la dirección visual «archivo de taller y laboratorio de esmalte»: base cálida, superficies de trabajo limpias, grafito/azul petróleo, terracota y cobalto discretos.
- Antes de implementar vistas, entrega al Orquestador una dirección visual breve con jerarquía, composición/wireframe por ruta, tokens M3 que usarás, motivo artesanal discreto y los tres momentos de movimiento. No empieces a codificar pantallas hasta acordar esta composición; no crees documentos de plan nuevos.
- Las cuatro rutas deben compartir tipografía, tokens y motivo, pero no una plantilla repetida: dashboard centrado en cola/estado del modelo y hallazgos; inspección con video neutral dominante y decisión humana clara; revisiones centrada en tarea; historial optimizado para lectura y filtros.
- Usa composiciones con jerarquía y asimetría intencionales cuando ayuden a la tarea. Evita tarjetas con la misma sombra/radio para cada bloque y decoración sin función.
- Implementa Material Design 3 como sistema visual: tokens CSS semánticos, roles de color y pares accesibles, escala tipográfica, espaciado, forma, elevación, variantes/estados de componentes y layouts adaptables según `docs/design-system.md`. No basta con citar M3 ni instalar una biblioteca M3.
- Sigue las composiciones de ruta y reglas anti-solapamiento de `docs/design-system.md`. En escritorio/tablet, títulos y acciones relacionadas se alinean en filas/grupos; en móvil se reorganizan con orden deliberado. Nunca superpongas texto y botones, cortes etiquetas esenciales ni uses una pila vertical improvisada como layout.
- Centraliza tokens; no uses estilos sueltos para recrear componentes ya existentes.
- Mantén imágenes sobre fondo neutro y sin filtros.
- Usa menú adaptable; en móvil, listas o tarjetas en lugar de tablas anchas.
- Comunica estados con texto e icono, no solo color.
- Revisa foco, teclado, contraste y `prefers-reduced-motion`.
- Implementa Animate.css `4.1.1` con clases v4 y duraciones locales breves en tres eventos reales: entrada de ruta, cambio de ID del detalle seleccionado y confirmación solo tras guardar revisión con éxito. Respeta `prefers-reduced-motion`; no cuentes hover como animación funcional.
- QA inspecciona las cuatro rutas a 1440x900, 1024x768 y 390x844, comprueba controles/texto sin solaparse ni desbordar, y valida movimiento normal/reducido. Si no hay navegador, marca cada inspección visual como no verificada en vez de afirmar que cumple.

## Stack y repetibilidad

- Usa Node `22.20.0` y npm `10.9.3`, disponibles en el entorno del proyecto.
- React `19.3.1`, React DOM `19.3.1`, Vite `8.4.0` y React Router DOM `7.18.7`.
- Tailwind CSS `4.3.5`, `@tailwindcss/vite` `4.3.5`, Animate.css `4.1.1` y `@vitejs/plugin-react` `6.3.1`.
- TypeScript `7.0.2`, `@types/react` `19.3.3` y `@types/react-dom` `19.3.0`.
- Plus Jakarta Sans y Material Symbols mediante Google Fonts.
- No agregues dependencias adicionales sin aprobación. Usa las versiones exactas anteriores.
- Conserva `package-lock.json`; contiene las versiones transitivas instaladas. Si se elimina también ese archivo, no se puede prometer un árbol de dependencias idéntico.
- Si una versión requerida no está disponible, informa el bloqueo; no la sustituyas silenciosamente.
- Backend: Python + FastAPI + SQLAlchemy + SQLite + Alembic + PyTorch/torchvision + OpenCV; fija versiones compatibles en `backend/requirements.txt` después de comprobar el entorno y documenta la versión de Python.
- Conserva `backend/data/`, el checkpoint, SQLite y evidencias entre reconstrucciones; exclúyelos de Git.
- No instales dependencias en este workspace sin actualizar el manifiesto apropiado y reportar versiones y verificación.

## Aceptación

- [ ] Funcionan las cuatro rutas y la navegación entre ellas.
- [ ] La web consulta la API real local, presenta salud y estado de modelo, y maneja respuestas/error/loading.
- [ ] La secuencia reproduce el video bueno primero y el defectuoso después, o informa que falta configurar alguno.
- [ ] El detector analiza ambos videos; las detecciones del clip bueno son visibles para QA pero no crean filas ni evidencia. Cada defecto seguido del clip defectuoso tiene una caja/categoría sincronizada y un hallazgo persistente.
- [ ] Un modelo no entrenado o anotaciones COCO ausentes bloquean la inferencia, pero permiten vista previa secuencial sin cajas/datos inventados.
- [ ] La revisión humana permite confirmar, descartar o corregir cada categoría predicha y se guarda en SQLite.
- [ ] No se simulan como reales cámara, entrenamiento, inferencia, precisión, cuentas o telemetría.
- [ ] La interfaz funciona en escritorio, tablet y móvil y es navegable con teclado.
- [ ] La identidad visual es específica del taller y las cuatro vistas no repiten una misma cuadrícula genérica.
- [ ] No hay texto, botones, etiquetas ni overlays operativos superpuestos o cortados; la disposición sigue la retícula por ruta y se verifica en los tres tamaños especificados.
- [ ] Material Design 3 está implementado mediante tokens y componentes/estados consistentes, no solo citado como referencia.
- [ ] Se distinguen las tres interacciones animadas definidas y funcionan sin movimiento reducido.
- [ ] Los estados de carga, vacío, error y 404 se manejan cuando corresponda.
- [ ] Backend migrations, API tests, frontend build/typecheck y pruebas disponibles pasan; QA informa comandos realmente ejecutados y bloqueos.
