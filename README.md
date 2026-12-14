# HFGR-app local

Aplicacion local de inspeccion de ceramica. Para ver los videos hay que mantener encendida tanto la API como la interfaz; ejecutar solo Vite no inicia el backend.

## Iniciar en Windows

Abre dos terminales en la raiz del proyecto.

Terminal 1, iniciar la API:

```powershell
.\backend\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

Terminal 2, iniciar la interfaz:

```powershell
npm run dev -- --host 127.0.0.1
```

Abre la URL que muestre Vite, normalmente `http://127.0.0.1:5173`. La API permite tambien el origen `http://localhost:5173`.

Si no existe `backend\.venv`, crea el entorno e instala las dependencias:

```powershell
python -m venv backend\.venv
.\backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

## Videos, anotaciones y detector

La API sirve los videos originales desde `backend\data\videos\good\` y `backend\data\videos\defective\`. Debe haber exactamente un video compatible en cada carpeta. En `/inspeccion`, «Probar candidato» no guarda resultados; «Analizar y guardar · experimental» guarda los hallazgos del clip defectuoso y su evidencia para revision humana. Cada ejecucion crea nuevos registros; el control `good` nunca se guarda. Para reemplazar el clip defectuoso, coloca un solo archivo `.mp4`, `.mov`, `.avi`, `.mkv` o `.webm` en `backend\data\videos\defective\`; archiva el anterior fuera de la carpeta activa, no lo elimines.

En `/revisiones`, selecciona un hallazgo y observa su caja sobre la imagen de evidencia. Elige la decision y, cuando corresponda, la categoria final; despues pulsa «Guardar revision». El estado y la fecha se actualizan en `/historial`, desde donde tambien puedes abrir cada hallazgo con «Revisar». La cola tiene desplazamiento propio para facilitar la seleccion cuando hay muchos registros.

Las carpetas `backend\data\images\good\` y `backend\data\images\defective\` solo clasifican la imagen completa; no indican la ubicacion ni el tipo de cada defecto. Por eso el detector necesita anotaciones COCO dibujadas por una persona antes del entrenamiento.

1. Instala PyTorch y torchvision en el entorno local:

```powershell
.\backend\.venv\Scripts\python.exe -m pip install -r backend\requirements-ml.txt
```

Para entrenar con una GPU NVIDIA en Windows, instala la compilacion CUDA probada en este proyecto:

```powershell
.\backend\.venv\Scripts\python.exe -m pip install --index-url https://download.pytorch.org/whl/cu128 "torch==2.11.0+cu128" "torchvision==0.26.0+cu128"
.\backend\.venv\Scripts\python.exe -c "import torch; print(torch.cuda.is_available(), torch.version.cuda, torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'CPU')"
```

El entrenamiento activa precision mixta automaticamente cuando CUDA esta disponible; en CPU conserva precision completa.

2. Extrae cuadros de ambos videos. Los archivos nuevos se guardan en `backend\data\frames\`; los originales no se modifican y los cuadros existentes se omiten:

```powershell
.\backend\.venv\Scripts\python.exe backend\scripts\extract_video_frames.py --data-dir backend\data
```

3. Abre el anotador local en modo rapido: muestra solo cuadros de los videos, cada segundo, que aun no estan anotados. Dibuja una caja por defecto visible y guarda; en el video bueno, marca los cuadros revisados sin cajas. Las anotaciones existentes se conservan:

```powershell
.\backend\.venv\Scripts\python.exe backend\scripts\annotate_coco.py --data-dir backend\data --video-only --video-interval-ms 1000 --unreviewed-only
```

El archivo COCO queda en `backend\data\annotations\instances.json`; si ya existe, el script conserva un respaldo antes de actualizarlo. No dibujes cajas para defectos dudosos: anota solo lo que se vea claramente. La simulacion normal requiere datos suficientes para una evaluacion independiente por categoria; no anotes datos inventados.

4. Entrena y valida el detector local. Por defecto utiliza solo cuadros de los dos videos de la simulacion, separando el entrenamiento y la validacion por tiempo en el segundo 5. Las fotos externas del dataset se conservan, pero no se mezclan en este modo:

```powershell
.\backend\.venv\Scripts\python.exe backend\scripts\train_detector.py --data-dir backend\data
```

El tamaño de lote predeterminado es 1 para ajustarse a la RTX 3050 de 4 GB probada. Por defecto, el entrenamiento ajusta el detector a partir de pesos COCO oficiales de Torchvision; se descargan una vez y quedan en la cache local. Las imagenes del proyecto no se envian. El modo predeterminado valida el caso de uso de estos videos, no la generalizacion a piezas nuevas; usa `--training-scope all` para volver a la division por grupos de todas las imagenes. Para un entrenamiento sin descarga de pesos, usa `--initialization scratch`. El checkpoint que habilita la simulacion solo se escribe si precision y recall superan el 50% para cada categoria en el conjunto reservado de validacion. Si no pasa, se conserva un archivo candidato separado y la inferencia permanece bloqueada; no se generan cajas ficticias. Para reemplazar un checkpoint existente se requiere `--overwrite`, que crea un respaldo primero.

Si las cajas reales ya cubren las siete categorias pero no se puede formar una validacion independiente, solo con aprobacion explicita del propietario se permite un entrenamiento exploratorio sin mas anotaciones:

```powershell
.\backend\.venv\Scripts\python.exe backend\scripts\train_detector.py --data-dir backend\data --annotations backend\data\annotations\instances.json --training-scope video --experimental-no-validation --epochs 20
```

Este modo ajusta un candidato con todos los cuadros seleccionados, no calcula metricas de evaluacion y nunca reemplaza `detector.pt`. Se usa desde las acciones experimentales de inspeccion y requiere revision humana; no habilita la simulacion normal. En un clon sin los datos locales y el candidato, ese modo no estara disponible.

Cuando exista un checkpoint que cumpla los criterios de evaluacion, reinicia la API y vuelve a cargar `/inspeccion`. El boton «Iniciar simulacion» procesara `good` y luego `defective`; solo los tracks del video defectuoso se guardan como hallazgos.

### Agregar fotos nuevas a un conjunto aislado

Las fotos nuevas se anotan en un archivo COCO nuevo bajo `backend\data\annotations\`; el COCO original y las fotos antiguas no se modifican. Guarda las fotos bajo `backend\data\session-input\`, en una subcarpeta por pieza fisica. Si tomas varias vistas de la misma pieza, colocalas en la misma subcarpeta para que no se separen entre entrenamiento y validacion:

```text
backend\data\session-input\pieza-001\frente.jpg
backend\data\session-input\pieza-001\detalle.jpg
backend\data\session-input\pieza-002\frente.jpg
```

Inicia el anotador limitado a esa carpeta. Elige la categoria de cada defecto visible, dibuja sus cajas y guarda cada imagen; `--unreviewed-only` omite las fotos que ya se guardaron:

```powershell
New-Item -ItemType Directory -Force backend\data\session-input
.\backend\.venv\Scripts\python.exe backend\scripts\annotate_coco.py --data-dir backend\data --input-dir session-input --output backend\data\annotations\instances.session-only.json --unreviewed-only
```

Para validar las siete categorias con `--training-scope all`, cada categoria debe aparecer en al menos dos grupos de piezas independientes. Agrega solo las muestras reales que falten; una pieza puede mostrar varias categorias. Luego valida y entrena solo con el archivo aislado:

```powershell
.\backend\.venv\Scripts\python.exe backend\scripts\validate_annotations.py --data-dir backend\data --annotations backend\data\annotations\instances.session-only.json
.\backend\.venv\Scripts\python.exe backend\scripts\train_detector.py --data-dir backend\data --annotations backend\data\annotations\instances.session-only.json --training-scope all
```

Si faltan categorias o grupos independientes, el pipeline bloqueara el entrenamiento; no inventes etiquetas para hacerlo pasar.

## Base de datos local

SQLite se crea al iniciar la API en:

```text
backend\data\inspections.sqlite3
```

No elimines este archivo ni el contenido de `backend\data\`; ahi tambien viven las imagenes, videos, evidencias y futuros modelos. La ruta se puede cambiar con `DATABASE_URL` en `backend\.env`.

## Pruebas

```powershell
$env:PYTHONPATH='.'
.\backend\.venv\Scripts\python.exe -m pytest -q backend\tests
npm run build
```
