import { useEffect, useMemo, useState } from 'react';
import { api, ApiError } from '../infrastructure/api/client';
import type { Category, Finding } from '../domain/types';
import { CATEGORIES } from '../domain/types';
import { PageHeader, StatusChip, Notice } from '../components/ui/Primitives';
import { categoryLabel, formatDate, shortId } from '../application/format';
import { Link } from 'react-router-dom';

export function HistoryPage() {
  const [items, setItems] = useState<Finding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [reviewStatus, setReviewStatus] = useState('');
  const [category, setCategory] = useState('');

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await api.listFindings({
        review_status: reviewStatus || undefined,
        predicted_category: (category as Category) || undefined,
      });
      setItems(res.items);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo cargar el historial.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [reviewStatus, category]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(i =>
      i.id.toLowerCase().includes(q) ||
      i.track_id.toLowerCase().includes(q) ||
      categoryLabel(i.predicted_category).toLowerCase().includes(q) ||
      (i.human_category ? categoryLabel(i.human_category).toLowerCase().includes(q) : false)
    );
  }, [items, query]);

  return (
    <div>
      <PageHeader
        eyebrow="Historial"
        title="Hallazgos y decisiones guardadas"
        summary="Historial basado en SQLite. Incluye hallazgos persistidos del clip defectuoso y su revisión humana. No incluye detecciones del control good."
      />

      {error ? <div style={{ marginBottom: 16 }}><Notice tone="error" title="No se pudo cargar el historial">{error}</Notice></div> : null}

      <section className="panel">
        <div className="section-row">
          <div>
            <h2 className="panel-title">Registros</h2>
            <p className="panel-sub">Busca por ID/track y filtra por estado o categoría predicha.</p>
          </div>
          <button className="btn btn-outlined btn-sm" onClick={load}><span className="material-symbols-outlined icon" aria-hidden="true">refresh</span>Actualizar</button>
        </div>

        <div className="filters-bar">
          <div className="field">
            <label className="field-label" htmlFor="q">Buscar</label>
            <input id="q" className="field-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ID, track o categoría" />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="fstatus">Estado de revisión</label>
            <select id="fstatus" className="field-select" value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)}>
              <option value="">Todos</option>
              <option value="pending">Pendiente</option>
              <option value="reviewed">Revisado</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="fcat">Categoría predicha</label>
            <select id="fcat" className="field-select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Todas</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{categoryLabel(c)}</option>)}
            </select>
          </div>
          <div className="field">
            <span className="field-label" aria-hidden="true">Resultados</span>
            <div style={{ minHeight: 44, display: 'flex', alignItems: 'center' }}>
              <StatusChip tone="neutral" icon="list">{filtered.length} registro{filtered.length === 1 ? '' : 's'}</StatusChip>
            </div>
          </div>
        </div>

        {loading ? <p className="meta-line">Cargando historial…</p> : null}
        {!loading && filtered.length === 0 ? <div className="empty-state"><p>No hay registros que coincidan con los filtros actuales.</p></div> : null}

        {filtered.length > 0 ? (
          <>
            <div className="table-wrap">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Hallazgo</th>
                    <th>Predicción</th>
                    <th>Score</th>
                    <th>Estado</th>
                    <th>Decisión humana</th>
                    <th>Categoría final</th>
                    <th>Revisado</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((f) => (
                    <tr key={f.id}>
                      <td><span style={{ fontWeight: 600 }}>{shortId(f.id)}</span><div className="meta-line">Track {f.track_id}</div></td>
                      <td>{categoryLabel(f.predicted_category)}{f.model_version.includes('-experimental:') ? <div className="meta-line">Experimental</div> : null}</td>
                      <td>{f.model_score.toFixed(2)}</td>
                      <td>
                        <StatusChip tone={f.review_status === 'pending' ? 'warning' : 'success'}>
                          {f.review_status === 'pending' ? 'Pendiente' : 'Revisado'}
                        </StatusChip>
                      </td>
                      <td>{f.human_decision === 'defect_confirmed' ? 'Confirmado' : f.human_decision === 'not_confirmed' ? 'No confirmado' : '—'}</td>
                      <td>{categoryLabel(f.human_category)}</td>
                      <td>{formatDate(f.reviewed_at)}</td>
                      <td><Link className="btn btn-outlined btn-sm" to={`/revisiones?hallazgo=${encodeURIComponent(f.id)}`} aria-label={`Revisar hallazgo ${shortId(f.id)}`}>Revisar</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="history-list-mobile" aria-label="Historial en lista">
              {filtered.map((f) => (
                <article className="history-card" key={f.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <p className="list-title">{categoryLabel(f.predicted_category)}</p>
                      <p className="list-meta">ID {shortId(f.id)} · track {f.track_id}{f.model_version.includes('-experimental:') ? ' · experimental' : ''}</p>
                    </div>
                    <StatusChip tone={f.review_status === 'pending' ? 'warning' : 'success'}>{f.review_status === 'pending' ? 'Pendiente' : 'Revisado'}</StatusChip>
                  </div>
                  <dl className="kv">
                    <dt>Score</dt><dd>{f.model_score.toFixed(2)}</dd>
                    <dt>Decisión</dt><dd>{f.human_decision === 'defect_confirmed' ? 'Confirmado' : f.human_decision === 'not_confirmed' ? 'No confirmado' : '—'}</dd>
                    <dt>Cat. final</dt><dd>{categoryLabel(f.human_category)}</dd>
                    <dt>Revisado</dt><dd>{formatDate(f.reviewed_at)}</dd>
                  </dl>
                  <Link className="btn btn-outlined btn-sm" to={`/revisiones?hallazgo=${encodeURIComponent(f.id)}`} aria-label={`Revisar hallazgo ${shortId(f.id)}`}>Revisar hallazgo</Link>
                </article>
              ))}
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}
