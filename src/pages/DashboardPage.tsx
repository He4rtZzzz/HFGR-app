import { useEffect, useState } from 'react';
import { api, ApiError } from '../infrastructure/api/client';
import type { Finding, ModelStatusResponse } from '../domain/types';
import { PageHeader, StatusChip, Notice } from '../components/ui/Primitives';
import { categoryLabel, formatDate, shortId } from '../application/format';
import { Link } from 'react-router-dom';

export function DashboardPage() {
  const [model, setModel] = useState<ModelStatusResponse | null>(null);
  const [modelError, setModelError] = useState<string | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [findingsError, setFindingsError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    async function load() {
      setLoading(true);
      const [m, f] = await Promise.allSettled([api.modelStatus(), api.listFindings()]);
      if (!alive) return;
      if (m.status === 'fulfilled') setModel(m.value); else setModelError(m.reason instanceof ApiError ? m.reason.message : 'No se pudo consultar el estado del modelo.');
      if (f.status === 'fulfilled') setFindings(f.value.items); else setFindingsError(f.reason instanceof ApiError ? f.reason.message : 'No se pudo consultar hallazgos.');
      setLoading(false);
    }
    load();
    return () => { alive = false; };
  }, []);

  const total = findings.length;
  const pending = findings.filter(f => f.review_status === 'pending').length;
  const reviewed = findings.filter(f => f.review_status === 'reviewed').length;
  const confirmed = findings.filter(f => f.human_decision === 'defect_confirmed').length;
  const recent = findings.slice(0, 5);
  const apiUnavailable = !!modelError && modelError === findingsError;

  return (
    <div>
      <PageHeader
        eyebrow="Resumen operativo"
        title="Estado de inspección"
        summary="Vista general basada únicamente en hallazgos persistidos y estado real del modelo/API. No hay cámara ni métricas de producción inventadas."
        actions={<Link className="btn btn-filled" to="/inspeccion"><span className="material-symbols-outlined icon" aria-hidden="true">play_arrow</span>Ir a inspección</Link>}
      />

      {apiUnavailable ? <div style={{ marginBottom: 16 }}><Notice tone="error" title="API local no disponible">{modelError}</Notice></div> : null}
      {!apiUnavailable && modelError ? <div style={{ marginBottom: 16 }}><Notice tone="error" title="No se pudo consultar el modelo">{modelError}</Notice></div> : null}
      {!apiUnavailable && findingsError ? <div style={{ marginBottom: 16 }}><Notice tone="error" title="No se pudieron cargar hallazgos">{findingsError}</Notice></div> : null}

      <div className="metrics-strip" aria-label="Indicadores de hallazgos">
        <div className="metric">
          <p className="metric-label">Hallazgos persistidos</p>
          <p className="metric-value">{loading ? '—' : total}</p>
          <p className="metric-meta">Solo clip defectuoso</p>
        </div>
        <div className="metric">
          <p className="metric-label">Pendientes de revisión</p>
          <p className="metric-value">{loading ? '—' : pending}</p>
          <p className="metric-meta">Requieren decisión humana</p>
        </div>
        <div className="metric">
          <p className="metric-label">Revisados</p>
          <p className="metric-value">{loading ? '—' : reviewed}</p>
          <p className="metric-meta">Con decisión registrada</p>
        </div>
        <div className="metric">
          <p className="metric-label">Defectos confirmados</p>
          <p className="metric-value">{loading ? '—' : confirmed}</p>
          <p className="metric-meta">Confirmación humana</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="section-row">
            <div>
              <h2 className="panel-title">Cola de revisión reciente</h2>
              <p className="panel-sub">Hallazgos reales guardados en SQLite. La categoría es una sugerencia del detector.</p>
            </div>
            <Link className="btn btn-outlined btn-sm" to="/revisiones">Abrir revisiones</Link>
          </div>
          {loading ? <p className="meta-line">Cargando datos…</p> : null}
          {!loading && recent.length === 0 ? (
            <div className="empty-state">
              <p>No hay hallazgos persistidos todavía. En inspección puedes analizar y guardar los resultados del candidato experimental.</p>
            </div>
          ) : null}
          <div className="list-rows">
            {recent.map((f) => (
              <div className="list-row" key={f.id}>
                <div className="list-main">
                  <p className="list-title">{categoryLabel(f.predicted_category)} <span style={{ color: 'var(--md-sys-color-ink-muted)', fontWeight: 500 }}>· {shortId(f.id)}</span></p>
                  <p className="list-meta">Track {f.track_id} · score {f.model_score.toFixed(2)} · {f.model_version.includes('-experimental:') ? 'experimental · ' : ''}{formatDate(f.reviewed_at) !== '—' ? `revisado ${formatDate(f.reviewed_at)}` : 'sin revisión'}</p>
                </div>
                <StatusChip tone={f.review_status === 'pending' ? 'warning' : (f.human_decision === 'defect_confirmed' ? 'error' : 'neutral')} icon={f.review_status === 'pending' ? 'schedule' : 'task_alt'}>
                  {f.review_status === 'pending' ? 'Pendiente' : (f.human_decision === 'defect_confirmed' ? 'Confirmado' : 'No confirmado')}
                </StatusChip>
              </div>
            ))}
          </div>
        </section>

        <div className="stack">
          <section className="panel-muted">
            <h2 className="panel-title">Estado del detector</h2>
            <p className="panel-sub">Estado real reportado por la API local.</p>
            {model ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <StatusChip
                    tone={model.status === 'ready' ? 'success' : model.status === 'not_trained' ? 'warning' : 'error'}
                    icon={model.status === 'ready' ? 'check_circle' : model.status === 'not_trained' ? 'hourglass_empty' : 'error'}
                  >
                    {model.status === 'ready' ? 'Listo' : model.status === 'not_trained' ? 'Modo normal no disponible' : 'No disponible'}
                  </StatusChip>
                </div>
                <dl className="kv">
                  <dt>Versión</dt><dd>{model.model_version}</dd>
                  <dt>Tarea</dt><dd>Detección de objetos (cajas/categorías)</dd>
                  <dt>Modelo normal disponible</dt><dd>{model.trained ? 'Sí' : 'No'}</dd>
                  <dt>Clases</dt><dd>{model.classes.length} categorías aprobadas</dd>
                </dl>
                {model.detail ? <p className="meta-line" style={{ marginTop: 4 }}>{model.detail}</p> : null}
              </div>
            ) : !modelError ? <p className="meta-line">Consultando estado…</p> : null}
          </section>

          <section className="panel">
            <h2 className="panel-title">Límites claros</h2>
            <p className="panel-sub">Contexto operativo de esta herramienta.</p>
            <div className="list-rows">
              <div className="list-row"><div className="list-main"><p className="list-title">Sin cámara real</p><p className="list-meta">La inspección usa videos locales en secuencia.</p></div></div>
              <div className="list-row"><div className="list-main"><p className="list-title">Control good no se guarda</p><p className="list-meta">Las detecciones del clip bueno se muestran solo para QA/falsos positivos.</p></div></div>
              <div className="list-row"><div className="list-main"><p className="list-title">Decisión humana</p><p className="list-meta">Ninguna detección rechaza una pieza automáticamente.</p></div></div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
