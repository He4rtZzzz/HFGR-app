import { useEffect, useMemo, useState } from 'react';
import { api, ApiError } from '../infrastructure/api/client';
import type { Category, Finding } from '../domain/types';
import { CATEGORIES } from '../domain/types';
import { PageHeader, StatusChip, Notice } from '../components/ui/Primitives';
import { categoryLabel, shortId } from '../application/format';

export function ReviewsPage() {
  const [items, setItems] = useState<Finding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decision, setDecision] = useState<'defect_confirmed' | 'not_confirmed'>('defect_confirmed');
  const [humanCategory, setHumanCategory] = useState<Category>('crack');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveOk, setSaveOk] = useState<string | null>(null);

  async function load(selectId?: string | null) {
    setLoading(true);
    setError(null);
    try {
      const res = await api.listFindings();
      setItems(res.items);
      const nextId = selectId ?? (res.items.find(i => i.review_status === 'pending')?.id || res.items[0]?.id || null);
      void selectId;
      setSelectedId(nextId);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudieron cargar los hallazgos.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const selected = useMemo(() => items.find(i => i.id === selectedId) || null, [items, selectedId]);

  useEffect(() => {
    if (!selected) return;
    setDecision(selected.human_decision || 'defect_confirmed');
    setHumanCategory((selected.human_category || selected.predicted_category) as Category);
    setSaveError(null);
    setSaveOk(null);
  }, [selected?.id]);

  async function handleSave() {
    if (!selected) return;
    setSaving(true);
    setSaveError(null);
    setSaveOk(null);
    try {
      const payload = decision === 'defect_confirmed'
        ? { human_decision: decision, human_category: humanCategory }
        : { human_decision: decision, human_category: null };
      const updated = await api.reviewFinding(selected.id, payload);
      setItems(prev => prev.map(i => i.id === updated.id ? updated : i));
      setSaveOk('Revisión guardada en la base local.');
    } catch (e) {
      setSaveError(e instanceof ApiError ? e.message : 'No se pudo guardar la revisión.');
    } finally {
      setSaving(false);
    }
  }

  const pendingCount = items.filter(i => i.review_status === 'pending').length;

  return (
    <div>
      <PageHeader
        eyebrow="Revisión humana"
        title="Confirmar o descartar detecciones"
        summary="Cada hallazgo proviene del clip defectuoso. La categoría predicha es una sugerencia; la persona puede confirmarla, corregirla o descartar el hallazgo. Los hallazgos se conservan para auditoría."
      />

      {error ? <div style={{ marginBottom: 16 }}><Notice tone="error" title="No se pudo cargar la cola">{error}</Notice></div> : null}

      <div className="reviews-grid">
        <section className="panel">
          <div className="section-row">
            <div>
              <h2 className="panel-title">Cola de hallazgos</h2>
              <p className="panel-sub">Selecciona un hallazgo para revisar su evidencia y decisión.</p>
            </div>
            <StatusChip tone={pendingCount > 0 ? 'warning' : 'success'} icon={pendingCount > 0 ? 'pending_actions' : 'check_circle'}>
              {pendingCount} pendiente{pendingCount === 1 ? '' : 's'}
            </StatusChip>
          </div>
          {loading ? <p className="meta-line">Cargando hallazgos…</p> : null}
          {!loading && items.length === 0 ? <div className="empty-state"><p>No hay hallazgos persistidos. Cuando una simulación detecte defectos en el clip defectuoso, aparecerán aquí para revisión.</p></div> : null}
          <div className="queue-list" aria-label="Lista de hallazgos">
            {items.map((item) => (
              <button
                key={item.id}
                className={`queue-item ${selectedId === item.id ? 'selected' : ''}`}
                onClick={() => setSelectedId(item.id)}
              >
                <div className="queue-item-top">
                  <p className="queue-title">{categoryLabel(item.predicted_category)}</p>
                  <StatusChip tone={item.review_status === 'pending' ? 'warning' : (item.human_decision === 'defect_confirmed' ? 'error' : 'neutral')}>
                    {item.review_status === 'pending' ? 'Pendiente' : (item.human_decision === 'defect_confirmed' ? 'Confirmado' : 'No confirmado')}
                  </StatusChip>
                </div>
                <p className="queue-meta">ID {shortId(item.id)} · track {item.track_id} · score {item.model_score.toFixed(2)}</p>
              </button>
            ))}
          </div>
        </section>

        <section className="panel" aria-live="polite">
          {!selected ? (
            <div className="empty-state"><p>Selecciona un hallazgo para ver el detalle.</p></div>
          ) : (
            <div key={selected.id} className="animate__animated animate__fadeInRight detail-enter" style={{ ['--animate-duration' as any]: 'var(--motion-detail)' }}>
              <div className="section-row">
                <div>
                  <h2 className="panel-title">Detalle del hallazgo</h2>
                  <p className="panel-sub">Evidencia y decisión humana. La predicción original se conserva.</p>
                </div>
                <StatusChip tone="info" icon="smart_toy">Sugerencia IA</StatusChip>
              </div>

              <div className="detail-layout">
                <div>
                  <div className="evidence-box">
                    <img src={api.evidenceUrl(selected.id)} alt={`Evidencia del hallazgo ${selected.id}`} />
                  </div>
                  <p className="video-caption">Cuadro de evidencia guardado para el track. No es una copia del video original.</p>
                </div>

                <div className="detail-fields">
                  <dl className="kv">
                    <dt>ID</dt><dd>{selected.id}</dd>
                    <dt>Track</dt><dd>{selected.track_id}</dd>
                    <dt>Clip</dt><dd>Defectuoso (único clip que persiste hallazgos)</dd>
                    <dt>Tiempo</dt><dd>{selected.captured_at_ms} ms</dd>
                    <dt>Categoría predicha</dt><dd>{categoryLabel(selected.predicted_category)}</dd>
                    <dt>Score</dt><dd>{selected.model_score.toFixed(2)} <span className="meta-line">(score de detección, no validado como precisión)</span></dd>
                    <dt>Modelo</dt><dd>{selected.model_version}</dd>
                    <dt>Estado</dt><dd>{selected.review_status === 'pending' ? 'Pendiente' : 'Revisado'}</dd>
                  </dl>

                  <div className="divider" />

                  <div className="field">
                    <label className="field-label" htmlFor="decision">Decisión humana</label>
                    <select id="decision" className="field-select" value={decision} onChange={(e) => setDecision(e.target.value as any)}>
                      <option value="defect_confirmed">Defecto confirmado</option>
                      <option value="not_confirmed">No se confirma defecto</option>
                    </select>
                  </div>

                  <div className="field">
                    <label className="field-label" htmlFor="humanCategory">Categoría final (humana)</label>
                    <select
                      id="humanCategory"
                      className="field-select"
                      value={humanCategory}
                      onChange={(e) => setHumanCategory(e.target.value as Category)}
                      disabled={decision === 'not_confirmed'}
                    >
                      {CATEGORIES.map((c) => <option key={c} value={c}>{categoryLabel(c)}</option>)}
                    </select>
                    <p className="meta-line">{decision === 'not_confirmed' ? 'Al no confirmar, no se guarda categoría humana.' : 'Puedes repetir la categoría predicha o corregirla.'}</p>
                  </div>

                  {saveError ? <Notice tone="error" title="No se pudo guardar">{saveError}</Notice> : null}
                  {saveOk ? <div className="animate__animated animate__fadeInUp confirm-enter" style={{ ['--animate-duration' as any]: 'var(--motion-confirm)' }}><Notice tone="success" title="Revisión guardada">{saveOk}</Notice></div> : null}

                  <div className="action-row">
                    <button className="btn btn-filled" onClick={handleSave} disabled={saving}>
                      <span className="material-symbols-outlined icon" aria-hidden="true">save</span>
                      {saving ? 'Guardando…' : 'Guardar revisión'}
                    </button>
                    <button className="btn btn-outlined" onClick={() => load(selected.id)} disabled={saving}>Recargar</button>
                  </div>
                  <p className="meta-line">Guardar no rechaza piezas automáticamente. La decisión queda registrada para auditoría.</p>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
