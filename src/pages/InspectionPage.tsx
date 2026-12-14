import { useEffect, useMemo, useRef, useState } from 'react';
import { api, ApiError } from '../infrastructure/api/client';
import type { ClipResult, ExperimentalPreviewResponse, FrameDetection, ModelStatusResponse, SimulationRunResponse, VideoClip } from '../domain/types';
import { PageHeader, StatusChip, Notice } from '../components/ui/Primitives';
import { categoryLabel, formatMs } from '../application/format';

interface ActiveBox extends FrameDetection { kind: 'good' | 'defective'; }

export function InspectionPage() {
  const [model, setModel] = useState<ModelStatusResponse | null>(null);
  const [modelError, setModelError] = useState<string | null>(null);
  const [videos, setVideos] = useState<VideoClip[]>([]);
  const [videosError, setVideosError] = useState<string | null>(null);
  const [run, setRun] = useState<SimulationRunResponse | null>(null);
  const [runError, setRunError] = useState<string | null>(null);
  const [preview, setPreview] = useState<ExperimentalPreviewResponse | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeKind, setActiveKind] = useState<'good' | 'defective'>('good');
  const [currentMs, setCurrentMs] = useState(0);
  const [videoDurationMs, setVideoDurationMs] = useState(0);
  const autoplayAfterLoad = useRef(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    let alive = true;
    async function load() {
      setLoading(true);
      const [m, v] = await Promise.allSettled([api.modelStatus(), api.videos()]);
      if (!alive) return;
      if (m.status === 'fulfilled') setModel(m.value); else setModelError(m.reason instanceof ApiError ? m.reason.message : 'No se pudo consultar el estado del modelo.');
      if (v.status === 'fulfilled') setVideos(v.value.clips); else setVideosError(v.reason instanceof ApiError ? v.reason.message : 'No se pudieron cargar los videos.');
      setLoading(false);
    }
    load();
    return () => { alive = false; };
  }, []);

  const goodClip = videos.find(v => v.kind === 'good') || null;
  const defectiveClip = videos.find(v => v.kind === 'defective') || null;
  const currentVideo = activeKind === 'good' ? goodClip : defectiveClip;
  const currentResult: ClipResult | null = run?.clips.find(c => c.kind === activeKind) || null;
  const currentPreview = preview?.clips.find(c => c.kind === activeKind) || null;

  const activeBoxes: ActiveBox[] = useMemo(() => {
    const frames = currentPreview?.frames || currentResult?.frames;
    if (!frames) return [];
    // find detections for frame with closest captured_at_ms <= currentMs
    let chosen: FrameDetection[] = [];
    let best = -1;
    for (const frame of frames) {
      if (frame.captured_at_ms <= currentMs && frame.captured_at_ms >= best) {
        best = frame.captured_at_ms;
        chosen = frame.detections;
      }
    }
    return chosen.map(d => ({ ...d, kind: activeKind }));
  }, [currentPreview, currentResult, currentMs, activeKind]);

  const canRun = !!model && model.status === 'ready' && !!goodClip && !!defectiveClip && !running && !previewing;
  const canPreview = !!model?.experimental_candidate_available && !!goodClip && !!defectiveClip && !running && !previewing;

  async function handleRun() {
    setRunError(null);
    setPreviewError(null);
    setRunning(true);
    setRun(null);
    setPreview(null);
    autoplayAfterLoad.current = false;
    videoRef.current?.pause();
    if (videoRef.current) videoRef.current.currentTime = 0;
    try {
      const result = await api.runSimulation();
      setRun(result);
      setActiveKind('good');
      setCurrentMs(0);
    } catch (e) {
      setRunError(e instanceof ApiError ? e.message : 'No se pudo ejecutar la simulación.');
    } finally {
      setRunning(false);
    }
  }

  async function handlePreview() {
    setPreviewError(null);
    setRunError(null);
    setPreviewing(true);
    setRun(null);
    setPreview(null);
    autoplayAfterLoad.current = false;
    videoRef.current?.pause();
    if (videoRef.current) videoRef.current.currentTime = 0;
    try {
      const result = await api.previewCandidate();
      setPreview(result);
      setActiveKind('good');
      setCurrentMs(0);
    } catch (e) {
      setPreviewError(e instanceof ApiError ? e.message : 'No se pudo ejecutar la vista experimental.');
    } finally {
      setPreviewing(false);
    }
  }

  function handleLoadedMetadata() {
    setVideoError(null);
    const v = videoRef.current;
    if (!v) return;
    setVideoDurationMs(Math.floor(v.duration * 1000));
    if (autoplayAfterLoad.current) {
      autoplayAfterLoad.current = false;
      const playPromise = v.play();
      if (playPromise) playPromise.catch(() => setVideoError('El navegador bloqueó el cambio automático de clip. Usa «Reproducir» para continuar.'));
    }
  }
  function handleTimeUpdate() {
    const v = videoRef.current;
    if (!v) return;
    setCurrentMs(Math.floor(v.currentTime * 1000));
  }
  function handleEnded() {
    if (activeKind === 'good' && defectiveClip) {
      autoplayAfterLoad.current = true;
      setActiveKind('defective');
      setCurrentMs(0);
    }
  }
  function selectClip(kind: 'good' | 'defective') {
    autoplayAfterLoad.current = false;
    setVideoError(null);
    videoRef.current?.pause();
    if (kind === activeKind && videoRef.current) videoRef.current.currentTime = 0;
    setActiveKind(kind);
    setCurrentMs(0);
  }
  function handlePlay() {
    const v = videoRef.current; if (!v) return;
    const p = v.play();
    if (p) p.catch(() => setVideoError('El navegador no pudo iniciar la reproducción. Comprueba el formato del video y vuelve a intentarlo.'));
  }
  function handlePause() { videoRef.current?.pause(); }
  function handleRestart() { const v = videoRef.current; if (!v) return; v.currentTime = 0; setCurrentMs(0); }
  function handleVideoError() {
    setVideoError('No se pudo leer el video local. Comprueba el archivo MP4 y que la API siga disponible.');
  }

  const sourceUrl = currentVideo ? api.videoUrl(currentVideo.kind) : '';
  const apiUnavailable = !!modelError && modelError === videosError;

  return (
    <div>
      <PageHeader
        eyebrow="Simulación de inspección"
        title="Reproducción secuencial y detecciones"
        summary="La simulación procesa y reproduce primero el clip bueno (control) y después el defectuoso. Las cajas se sincronizan por timestamp. La decisión final es humana."
        actions={
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {model?.experimental_candidate_available ? (
              <button className="btn btn-tonal" onClick={handlePreview} disabled={!canPreview} title="Vista temporal; no guarda hallazgos ni evidencias">
                <span className="material-symbols-outlined icon" aria-hidden="true">{previewing ? 'progress_activity' : 'science'}</span>
                {previewing ? 'Probando candidato…' : 'Probar candidato (experimental)'}
              </button>
            ) : null}
            <button className="btn btn-filled" onClick={handleRun} disabled={!canRun} title={!canRun && model?.status !== 'ready' ? 'Requiere modelo entrenado y videos configurados' : undefined}>
              <span className="material-symbols-outlined icon" aria-hidden="true">{running ? 'progress_activity' : 'play_circle'}</span>
              {running ? 'Analizando…' : 'Iniciar simulación'}
            </button>
          </div>
        }
      />

      {apiUnavailable ? <div style={{ marginBottom: 16 }}><Notice tone="error" title="API local no disponible">{modelError}</Notice></div> : null}
      {!apiUnavailable && modelError ? <div style={{ marginBottom: 16 }}><Notice tone="error" title="Error al consultar modelo">{modelError}</Notice></div> : null}
      {!apiUnavailable && videosError ? <div style={{ marginBottom: 16 }}><Notice tone="error" title="No se pudieron cargar los videos">{videosError}</Notice></div> : null}
      {runError ? <div style={{ marginBottom: 16 }}><Notice tone="error" title="La simulación no se completó">{runError}</Notice></div> : null}
      {previewError ? <div style={{ marginBottom: 16 }}><Notice tone="error" title="La vista experimental no se completó">{previewError}</Notice></div> : null}
      {preview ? (
        <div style={{ marginBottom: 16 }}>
          <Notice tone="warning" title="Vista experimental: candidato no validado">
            <p>{preview.warning}</p>
            <p>Vista rápida: una muestra cada {preview.sample_interval_ms} ms. No representa una inspección completa ni validada.</p>
            <p>Checkpoint: <strong>{preview.candidate_filename}</strong>. Los resultados solo se muestran en esta pantalla; la simulación normal permanece bloqueada y la decisión final es humana.</p>
          </Notice>
        </div>
      ) : null}
      {videoError ? <div style={{ marginBottom: 16 }}><Notice tone="error" title="No se pudo reproducir el video">{videoError}</Notice></div> : null}

      {model && model.status === 'not_trained' ? (
        <div style={{ marginBottom: 16 }}>
          <Notice tone="warning" title="Modelo no entrenado: análisis bloqueado">
            <p>{model.detail || 'No hay un checkpoint validado. Los videos se pueden reproducir, pero no se ejecutará detección ni se mostrarán cajas.'}</p>
            <p>La simulación normal requiere un checkpoint con validación aprobada. Puedes probar el candidato disponible en modo experimental: sus cajas pueden ser erróneas y no se guardan.</p>
            <p>Esta vista no modifica las anotaciones ni los modelos locales. La prueba experimental no valida el detector ni guarda hallazgos o evidencias.</p>
          </Notice>
        </div>
      ) : null}
      {model && model.status === 'unavailable' ? (
        <div style={{ marginBottom: 16 }}><Notice tone="error" title="Modelo no disponible">{model.detail || 'El checkpoint no pudo cargarse.'}</Notice></div>
      ) : null}

      <div className="inspection-grid">
        <section className="panel">
          <div className="section-row">
            <div>
              <h2 className="panel-title">Reproductor de inspección</h2>
              <p className="panel-sub">Área neutral para no alterar la percepción del esmalte. Las cajas solo aparecen cuando provienen del API.</p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <StatusChip tone={activeKind === 'good' ? 'info' : 'neutral'} icon="science">Control: good</StatusChip>
              <StatusChip tone={activeKind === 'defective' ? 'clay' : 'neutral'} icon="warning">Defectuoso</StatusChip>
            </div>
          </div>

          <div className="video-frame" aria-label="Video de inspección">
            {currentVideo ? (
              <video
                key={activeKind}
                ref={videoRef}
                src={sourceUrl}
                onLoadedMetadata={handleLoadedMetadata}
                onError={handleVideoError}
                onTimeUpdate={handleTimeUpdate}
                onEnded={handleEnded}
                controls={false}
                playsInline
                preload="metadata"
              />
            ) : (
              <div style={{ color: '#D7DDDE', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', padding: 24, textAlign: 'center' }}>
                <p className="meta-line" style={{ color: '#D7DDDE' }}>
                  {loading
                    ? 'Conectando con la API local para cargar los videos…'
                    : videosError
                      ? 'La vista previa estará disponible cuando la API local esté encendida.'
                      : 'No hay video configurado. Verifica que exista exactamente un archivo en cada carpeta local.'}
                </p>
              </div>
            )}
            <div className="video-overlay" aria-hidden="true">
              {activeBoxes.map((box, i) => {
                const left = box.bbox.x_min * 100;
                const top = box.bbox.y_min * 100;
                const width = (box.bbox.x_max - box.bbox.x_min) * 100;
                const height = (box.bbox.y_max - box.bbox.y_min) * 100;
                return (
                  <div key={`${box.track_id}-${i}`} className="bbox" style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%`, borderColor: box.kind === 'good' ? '#8FB7C0' : 'var(--md-sys-color-clay)' }}>
                    <span className="bbox-label">
                      {box.kind === 'good' ? 'Control' : 'Defecto'} · {categoryLabel(box.category)} · {box.score.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <p className="video-caption">
            {currentVideo ? <><strong>{activeKind === 'good' ? 'Clip de control (good)' : 'Clip defectuoso'}</strong> · {currentVideo.filename} · {formatMs(currentMs)} / {formatMs(videoDurationMs || currentResult?.duration_ms || currentPreview?.duration_ms || 0)}</> : 'Sin clip cargado.'}
            {activeKind === 'good' && <span> — Las detecciones aquí son control/posibles falsos positivos y no se guardan.</span>}
          </p>

          <div className="controls-row">
            <div className="control-group">
              <button className="btn btn-tonal btn-sm" onClick={handlePlay} disabled={!currentVideo}><span className="material-symbols-outlined icon" aria-hidden="true">play_arrow</span>Reproducir</button>
              <button className="btn btn-outlined btn-sm" onClick={handlePause} disabled={!currentVideo}><span className="material-symbols-outlined icon" aria-hidden="true">pause</span>Pausar</button>
              <button className="btn btn-outlined btn-sm" onClick={handleRestart} disabled={!currentVideo}><span className="material-symbols-outlined icon" aria-hidden="true">restart_alt</span>Reiniciar clip</button>
            </div>
            <div className="control-group">
              <button className={`btn btn-sm ${activeKind === 'good' ? 'btn-filled' : 'btn-outlined'}`} onClick={() => selectClip('good')} disabled={!goodClip}>Ver control</button>
              <button className={`btn btn-sm ${activeKind === 'defective' ? 'btn-filled' : 'btn-outlined'}`} onClick={() => selectClip('defective')} disabled={!defectiveClip}>Ver defectuoso</button>
            </div>
          </div>
        </section>

        <div className="stack">
          <section className="panel-muted">
            <h2 className="panel-title">Estado del análisis</h2>
            <p className="panel-sub">{preview ? 'Predicciones experimentales; no validadas ni persistidas.' : 'Resultado real de la última simulación.'}</p>
            {preview ? (
              <div className="list-rows">
                {preview.clips.map((clip) => (
                  <div className="list-row" key={clip.kind}>
                    <div className="list-main">
                      <p className="list-title">{clip.kind === 'good' ? 'Clip control (good)' : 'Clip defectuoso'}</p>
                      <p className="list-meta">{clip.detection_count} cajas mostradas · no guardadas</p>
                    </div>
                    <StatusChip tone="warning" icon="science">No validado</StatusChip>
                  </div>
                ))}
              </div>
            ) : !run ? (
              <p className="meta-line">{model?.status === 'ready' ? 'Aún no se ejecuta una simulación en esta sesión.' : 'La simulación está bloqueada hasta que exista un modelo entrenado y validado.'}</p>
            ) : (
              <div className="list-rows">
                {run.clips.map((c) => (
                  <div className="list-row" key={c.kind}>
                    <div className="list-main">
                      <p className="list-title">{c.kind === 'good' ? 'Clip control (good)' : 'Clip defectuoso'}</p>
                      <p className="list-meta">
                        {c.status === 'no_findings' && 'Sin detecciones.'}
                        {c.status === 'control_detections' && `Detecciones de control visibles: ${c.frames.reduce((a,f)=>a+f.detections.length,0)} (no persistidas).`}
                        {c.status === 'findings' && `Tracks persistidos: ${c.tracks.length}.`}
                      </p>
                    </div>
                    <StatusChip tone={c.status === 'findings' ? 'warning' : c.status === 'control_detections' ? 'info' : 'success'} icon={c.status === 'findings' ? 'track_changes' : c.status === 'control_detections' ? 'visibility' : 'check'}>
                      {c.status === 'findings' ? 'Con hallazgos' : c.status === 'control_detections' ? 'Control con detección' : 'Sin detecciones'}
                    </StatusChip>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel">
            <div className="section-row">
              <div>
                <h2 className="panel-title">Detecciones en el cuadro actual</h2>
                <p className="panel-sub">Se muestran solo detecciones recibidas del API para el timestamp actual.</p>
              </div>
              <StatusChip tone={activeBoxes.length > 0 ? (activeKind === 'good' ? 'info' : 'warning') : 'neutral'} icon="filter_center_focus">
                {activeBoxes.length} {activeBoxes.length === 1 ? 'caja' : 'cajas'}
              </StatusChip>
            </div>
            {activeBoxes.length === 0 ? (
              <p className="meta-line">No hay detecciones para este momento.</p>
            ) : (
              <div className="detection-list">
                {activeBoxes.map((d, i) => (
                  <div className="detection-item" key={`${d.track_id}-${i}`}>
                    <strong>{categoryLabel(d.category)}</strong>
                    <p className="meta-line">Track {d.track_id} · score {d.score.toFixed(2)} (score de detección, no validado como precisión)</p>
                    <p className="meta-line">Caja: [{d.bbox.x_min.toFixed(3)}, {d.bbox.y_min.toFixed(3)}, {d.bbox.x_max.toFixed(3)}, {d.bbox.y_max.toFixed(3)}]</p>
                    {d.kind === 'good' ? <p className="meta-line" style={{ color: 'var(--md-sys-color-secondary)', marginTop: 4 }}>Control: posible falso positivo. No se persiste.</p> : null}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
