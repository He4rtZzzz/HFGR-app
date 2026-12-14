import type {
  Category, Finding, FindingsListResponse, HealthResponse, ModelStatusResponse,
  ExperimentalPreviewResponse, ReviewPayload, SimulationRunResponse, VideosResponse
} from '../../domain/types';

const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
      ...init,
    });
  } catch {
    throw new ApiError(0, 'network_error', 'No se pudo conectar con la API local. Verifica que el backend esté encendido en 127.0.0.1:8000.');
  }
  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const body = isJson ? await res.json().catch(() => null) : null;
  if (!res.ok) {
    const code = body?.code || `http_${res.status}`;
    const message = body?.message || 'La solicitud falló.';
    throw new ApiError(res.status, code, message);
  }
  return body as T;
}

export const api = {
  baseUrl: API_BASE,
  health: () => request<HealthResponse>('/health'),
  modelStatus: () => request<ModelStatusResponse>('/model/status'),
  videos: () => request<VideosResponse>('/simulations/videos'),
  runSimulation: () => request<SimulationRunResponse>('/simulations/run', { method: 'POST' }),
  previewCandidate: (saveFindings = false) => request<ExperimentalPreviewResponse>(`/simulations/preview-candidate${saveFindings ? '?save_findings=true' : ''}`, { method: 'POST' }),
  listFindings: (params?: { review_status?: string; predicted_category?: Category | '' }) => {
    const qs = new URLSearchParams();
    if (params?.review_status) qs.set('review_status', params.review_status);
    if (params?.predicted_category) qs.set('predicted_category', params.predicted_category);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<FindingsListResponse>(`/findings${suffix}`);
  },
  getFinding: (id: string) => request<Finding>(`/findings/${id}`),
  reviewFinding: (id: string, payload: ReviewPayload) => request<Finding>(`/findings/${id}/review`, { method: 'PATCH', body: JSON.stringify(payload) }),
  evidenceUrl: (findingId: string) => `${API_BASE}/findings/${findingId}/evidence`,
  videoUrl: (kind: 'good' | 'defective') => `${API_BASE}/simulations/videos/${kind}/content`,
};
