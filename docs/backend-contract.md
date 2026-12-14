# Contrato del backend de inspeccion

Este contrato enlaza la web React con el servicio local Python. Es la fuente de verdad para los agentes frontend y backend. Lee tambien `docs/requisitos-proyecto.md` y `docs/vision-dataset.md`.

## Limites aprobados

- Python + FastAPI, SQLite local y detector de cajas/categorias entrenado con datos anotados del proyecto.
- La simulacion analiza y reproduce los clips locales de `backend/data/videos/good/` y `backend/data/videos/defective/`, en ese orden, con el mismo detector. El clip `good` es un control: sus detecciones se devuelven para el overlay/QA, pero nunca se persisten como hallazgos ni evidencia, aunque sean falsos positivos. No copia ni elimina los videos originales.
- Cada clip muestra una pieza; el detector puede encontrar varias instancias de defectos en ella. El tracker temporal asocia las cajas del mismo defecto entre cuadros.
- Cada deteccion incluye una caja normalizada, categoria entre las siete aprobadas, score, timestamp y `track_id`. Categoria y ubicacion son sugerencias del modelo, no decisiones de rechazo.
- Se persiste un hallazgo por defecto/track aceptado del clip `defective`, no una fila por cuadro. El clip `good` nunca crea hallazgos ni evidencia. Un clip sin detecciones devuelve `no_findings`.
- La persona puede confirmar o descartar la deteccion y corregir su categoria. Los hallazgos se conservan para auditoria.
- Sin checkpoint validado, el servicio reporta `not_trained` y bloquea la simulacion normal. Si existe un candidato no validado, puede consultarse por el endpoint experimental, que nunca persiste hallazgos/evidencia ni cambia el estado normal del modelo.
- No hay autenticacion ni endpoints externos. Limitar el servicio a uso local.

## Configuracion y ejecucion

- API base local: `http://127.0.0.1:8000/api/v1`.
- Configuracion por variables de entorno documentadas en `.env.example`; no guardar secretos.
- SQLite: `backend/data/inspections.sqlite3`.
- Anotaciones COCO: `backend/data/annotations/instances.json`.
- Evidencia por defecto: `backend/data/evidence/`, referenciada relativamente en la base.
- Dataset, videos originales, modelo entrenado, base y evidencias son datos locales ignorados por Git. No borrar esos directorios al reconstruir el codigo.
- Los videos originales permanecen en sus carpetas locales. El analisis no crea copias; los cuadros de evidencia se conservan solo para tracks aceptados.

## Endpoints

### `GET /api/v1/health`

Devuelve salud de API y persistencia, no afirma disponibilidad del modelo.

```json
{
  "status": "ok",
  "database": "ok"
}
```

Errores de base de datos deben producir estado no exitoso; no devolver una respuesta con forma de exito.

### `GET /api/v1/model/status`

Campos: `status` (`ready`, `not_trained` o `unavailable`), `task` (constante `object_detection`), `model_version` (texto), `classes` (las siete categorias), `annotation_format` (constante `coco`), `trained` (booleano), `detail` (texto o nulo) y `experimental_candidate_available` (booleano).

Si faltan anotaciones suficientes o el checkpoint, devolver `status: "not_trained"`, `trained: false` y una explicacion. No cargar pesos aleatorios ni hacer pasar un stub de prueba por modelo. `POST /simulations/run` debe revisar este estado antes de producir detecciones.

Los valores de `status` son `ready`, `not_trained` o `unavailable`. `unavailable` indica un checkpoint incompatible o un error de carga; no equivale a API fuera de servicio.

`experimental_candidate_available` indica que existe un checkpoint candidato para la vista experimental; no cambia `status`, no habilita la simulacion normal y no implica validacion.

### `GET /api/v1/simulations/videos`

Devuelve el par de clips configurados y siempre en orden `good`, `defective`. Se requiere exactamente un video compatible por carpeta; si falta o hay mas de uno, explicar como resolverlo sin elegir uno silenciosamente.

La respuesta contiene `clips` en ese orden. Cada elemento incluye `kind`, el nombre real del archivo local y su `content_url`; el contrato no fija nombres de archivo de ejemplo.

### `GET /api/v1/simulations/videos/{kind}/content`

`kind` solo acepta `good` o `defective`. Transmite el archivo desde la carpeta local permitida, soporta solicitudes HTTP Range para reproduccion del navegador y no acepta rutas arbitrarias ni devuelve rutas del sistema.

### `POST /api/v1/simulations/run`

Inicia una simulacion explicita y analiza secuencialmente los clips `good` y luego `defective`. Muestrea cuadros con configuracion reproducible. Devuelve cada deteccion por cuadro para sincronizar las cajas con la reproduccion. Las detecciones del control `good`, incluidos posibles falsos positivos, son temporales y visibles en el resultado, pero no se convierten en hallazgos/evidencia persistidos. Solo los tracks aceptados del clip `defective` generan un hallazgo cada uno; nunca se guarda una fila por cuadro.

La respuesta contiene `status: "completed"`, `run_id` generado para la ejecucion y `clips` con los objetos `ClipResult` en orden `good`, `defective`. Cada clip incluye su estado, duracion, `frames` y `tracks`. Cada cuadro incluye timestamp y solo detecciones devueltas por el modelo; cada deteccion contiene `track_id`, categoria, score y caja normalizada. Cada track persistido del clip `defective` incluye los campos de `TrackResult` y una URL de evidencia. No hay cajas, categorias, puntuaciones, tracks ni resultados de clip fijos en este contrato: los valores solo pueden venir de la inferencia real.

Si el detector produce cajas en el clip `good`, devuelve el estado `control_detections` y esas cajas en `frames[].detections` para mostrarlas como posibles falsos positivos; `tracks` permanece vacio y no se escribe evidencia ni hallazgo. Si no produce cajas, usa `no_findings`. En ambos casos se analiza el clip con el detector y no se filtran resultados por el nombre de la carpeta.

`bbox` usa coordenadas normalizadas de la imagen original entre 0 y 1. `score` es confianza bruta de deteccion, no precision validada. Un clip sin detecciones devuelve `no_findings` y no crea filas ni evidencia. Cada track aceptado del clip `defective` crea como maximo un hallazgo; la respuesta conserva las cajas por cuadro para el overlay.

Errores:

- `404`, `code: "video_not_found"`: el clip permitido no existe.
- `409`, `code: "videos_not_configured"`: falta un video compatible o hay mas de uno en una carpeta.
- `415`, `code: "unsupported_video"`: formato no admitido o contenido que no es video.
- `422`, `code: "invalid_video"`: video ilegible, vacio o sin cuadros procesables.
- `503`, `code: "model_not_trained"`: faltan anotaciones suficientes o un checkpoint entrenado.
- `503`, `code: "model_unavailable"`: el checkpoint es incompatible o no puede cargarse.
- `500`, `code: "internal_error"`: error inesperado, con detalle seguro y registro local de diagnostico.

### `POST /api/v1/simulations/preview-candidate`

Prueba el candidato mas reciente en ambos clips, en orden `good` y `defective`, con un muestreo rapido de al menos 2000 ms entre cuadros. No recibe cuerpo. Solo se puede usar como vista experimental: cada caja procede del checkpoint candidato, pero puede ser incorrecta. La respuesta incluye `sample_interval_ms` para indicar la cadencia real; no crea hallazgos, no guarda evidencia, no modifica SQLite y no desbloquea `POST /simulations/run`.

La respuesta contiene `mode` (constante `experimental`), `validated` y `persisted` (ambos constantes `false`), `candidate_filename` y `warning` como texto, y `clips`. Cada clip tiene `kind`, `duration_ms`, `detection_count` y `frames`, que usan el esquema `FrameResult` definido para la simulacion normal. Los valores deben corresponder al checkpoint y videos disponibles; no hay resultados de ejemplo que deban copiarse como datos reales.

Errores adicionales:

- `404`, `code: "candidate_not_found"`: no hay un candidato experimental disponible.
- `500`, `code: "experimental_preview_failed"`: el candidato no pudo cargarse o la inferencia experimental fallo.

Los errores `video_not_found` y `videos_not_configured` aplican tambien a esta ruta.

### `GET /api/v1/findings`

Devuelve solo hallazgos persistidos, ordenados por fecha de creacion descendente:

```json
{
  "items": [],
  "total": 0
}
```

Cada elemento usa el esquema de un track persistido. Admite filtros `review_status` (`pending` o `reviewed`) y `predicted_category`.

### `GET /api/v1/findings/{finding_id}`

Devuelve un objeto de track con categoria predicha, score, caja, evidencia, version de modelo y revision humana, si existe. `404` cuando no exista.

### `GET /api/v1/findings/{finding_id}/evidence`

Devuelve el cuadro de evidencia asociado. No devolver rutas locales del sistema de archivos. `404` si el hallazgo o evidencia ya no existe.

### `PATCH /api/v1/findings/{finding_id}/review`

Registra o actualiza una revision humana:

```json
{
  "human_decision": "defect_confirmed",
  "human_category": "crack"
}
```

Valores permitidos de `human_decision`: `defect_confirmed`, `not_confirmed`.

Valores permitidos de `human_category`: `crack`, `surface_bubbles`, `discoloration`, `glazing_defect`, `missing_paint`, `deformation`, `broken_piece`. Si la decision es `defect_confirmed`, se requiere repetir la categoria predicha o corregirla; para `not_confirmed` debe ser `null` u omitirse. La categoria predicha se conserva por separado.

Guardar decision, correccion humana (cuando aplica) y hora de revision. Mantener el hallazgo incluso si no se confirma defecto.

La respuesta es el hallazgo actualizado con `review_status: "reviewed"` y los campos humanos guardados.

## Esquema persistido minimo

Cada hallazgo contiene ID, `run_id`, clip de origen (`defective`), `track_id`, instante UTC y desplazamiento en ms, categoria predicha, score, caja normalizada, version del checkpoint, evidencia relativa y campos de revision humana. No almacenar filas del clip bueno, una fila por cuadro, datos personales, rutas absolutas ni copias del video original.

## Compatibilidad y errores

- Documentar el contrato OpenAPI generado por FastAPI y mantener este contrato alineado con el cliente.
- Validar tipos, enums, longitud de campos y existencia de recursos antes de acceder a la base.
- Usar errores estructurados con `code`, `message` y `request_id`; no filtrar trazas, datos locales ni contenido del video.
- Mantener ese formato para errores de validacion, recurso ausente, videos no configurados, modelo no entrenado y fallos internos.
- CORS limitado a origen local de desarrollo configurado. No usar `*` por defecto.
- Ningun endpoint acepta ordenes de rechazo, separacion automatica o control de equipos.
