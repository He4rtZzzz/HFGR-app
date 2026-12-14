import { describe, expect, it } from 'vitest';
import { bboxStyle } from './format';

describe('bboxStyle', () => {
  it('positions a detection using normalized coordinates', () => {
    const style = bboxStyle({ x_min: 0.125, y_min: 0.25, x_max: 0.625, y_max: 0.75 });
    expect(style).toEqual({ left: '12.5%', top: '25%', width: '50%', height: '50%' });
  });

  it('covers the entire image for a full-frame detection', () => {
    expect(bboxStyle({ x_min: 0, y_min: 0, x_max: 1, y_max: 1 }))
      .toEqual({ left: '0%', top: '0%', width: '100%', height: '100%' });
  });
});
