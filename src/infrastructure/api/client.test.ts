import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from './client';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('local model API', () => {
  it('returns the blocked state until the server has a trained model', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      status: 'not_trained',
      task: 'object_detection',
      model_version: 'ceramic-defect-detector-v1',
      classes: ['crack', 'surface_bubbles', 'discoloration', 'glazing_defect', 'missing_paint', 'deformation', 'broken_piece'],
      annotation_format: 'coco',
      trained: false,
      detail: 'No checkpoint found.',
    }), { headers: { 'content-type': 'application/json' } })));

    await expect(api.modelStatus()).resolves.toMatchObject({
      status: 'not_trained',
      trained: false,
      annotation_format: 'coco',
    });
  });

  it('preserves the server error when simulation is blocked', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      code: 'model_not_trained',
      message: 'A validated detector is required.',
    }), {
      status: 503,
      headers: { 'content-type': 'application/json' },
    })));

    await expect(api.runSimulation()).rejects.toMatchObject({
      status: 503,
      code: 'model_not_trained',
      message: 'A validated detector is required.',
    });
  });

  it('requests an explicitly experimental, non-persisted candidate preview', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      mode: 'experimental',
      validated: false,
      persisted: false,
      candidate_filename: 'detector.candidate-test.pt',
      sample_interval_ms: 2000,
      warning: 'Predictions may be wrong.',
      clips: [],
    }), { headers: { 'content-type': 'application/json' } })));

    await expect(api.previewCandidate()).resolves.toMatchObject({
      mode: 'experimental',
      validated: false,
      persisted: false,
      candidate_filename: 'detector.candidate-test.pt',
    });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/simulations/preview-candidate'),
      expect.objectContaining({ method: 'POST' }),
    );
  });

  it('explicitly requests saving experimental findings', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({
      mode: 'experimental',
      validated: false,
      persisted: true,
      clips: [],
    }), { headers: { 'content-type': 'application/json' } })));

    await expect(api.previewCandidate(true)).resolves.toMatchObject({ validated: false, persisted: true });
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/simulations/preview-candidate?save_findings=true'),
      expect.objectContaining({ method: 'POST' }),
    );
  });
});
