import type { Category } from '../domain/types';
import { CATEGORY_LABELS } from '../domain/types';

export function categoryLabel(cat: Category | string | null | undefined) {
  if (!cat) return '—';
  return CATEGORY_LABELS[cat as Category] || cat;
}

export function formatMs(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' });
}

export function shortId(id: string) {
  return id.slice(0, 8);
}
