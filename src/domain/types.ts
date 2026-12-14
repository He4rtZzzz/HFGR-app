export type Category =
  | 'crack'
  | 'surface_bubbles'
  | 'discoloration'
  | 'glazing_defect'
  | 'missing_paint'
  | 'deformation'
  | 'broken_piece';

export type ReviewStatus = 'pending' | 'reviewed';
export type HumanDecision = 'defect_confirmed' | 'not_confirmed';
export type ClipKind = 'good' | 'defective';
export type ModelStateStatus = 'ready' | 'not_trained' | 'unavailable';

export interface BBox { x_min: number; y_min: number; x_max: number; y_max: number; }
export interface FrameDetection { track_id: string; category: Category; score: number; bbox: BBox; }
export interface FrameResult { captured_at_ms: number; detections: FrameDetection[]; }

export interface TrackResult {
  id: string;
  track_id: string;
  predicted_category: Category;
  model_score: number;
  captured_at_ms: number;
  bbox: BBox;
  review_status: ReviewStatus;
  human_decision: HumanDecision | null;
  human_category: Category | null;
  evidence_url: string;
}

export interface ClipResult {
  kind: ClipKind;
  status: 'no_findings' | 'control_detections' | 'findings';
  duration_ms: number;
  frames: FrameResult[];
  tracks: TrackResult[];
}

export interface SimulationRunResponse {
  status: 'completed';
  run_id: string;
  clips: ClipResult[];
}

export interface ExperimentalPreviewClip {
  kind: ClipKind;
  duration_ms: number;
  frames: FrameResult[];
  detection_count: number;
  findings_saved: number;
}

export interface ExperimentalPreviewResponse {
  mode: 'experimental';
  validated: false;
  persisted: boolean;
  candidate_filename: string;
  sample_interval_ms: number;
  warning: string;
  clips: ExperimentalPreviewClip[];
}

export interface ModelStatusResponse {
  status: ModelStateStatus;
  task: 'object_detection';
  model_version: string;
  classes: Category[];
  annotation_format: 'coco';
  trained: boolean;
  detail?: string | null;
  experimental_candidate_available: boolean;
}

export interface VideoClip { kind: ClipKind; filename: string; content_url: string; }
export interface VideosResponse { clips: VideoClip[]; }
export interface HealthResponse { status: 'ok'; database: 'ok'; }

export interface Finding {
  id: string;
  run_id: string;
  clip_kind: 'defective';
  track_id: string;
  captured_at_ms: number;
  predicted_category: Category;
  model_score: number;
  bbox: BBox;
  model_version: string;
  evidence_url: string;
  review_status: ReviewStatus;
  human_decision: HumanDecision | null;
  human_category: Category | null;
  reviewed_at: string | null;
}
export interface FindingsListResponse { items: Finding[]; total: number; }

export interface ReviewPayload { human_decision: HumanDecision; human_category?: Category | null; }

export const CATEGORY_LABELS: Record<Category, string> = {
  crack: 'Grieta',
  surface_bubbles: 'Burbujas superficiales',
  discoloration: 'Decoloración',
  glazing_defect: 'Defecto de esmaltado',
  missing_paint: 'Falta de pintura',
  deformation: 'Deformación visible',
  broken_piece: 'Pieza rota',
};

export const CATEGORIES: Category[] = [
  'crack', 'surface_bubbles', 'discoloration', 'glazing_defect', 'missing_paint', 'deformation', 'broken_piece'
];
