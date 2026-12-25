import { describe, expect, it } from 'vitest';
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  SEGMENT_WIDTH,
  SEGMENTS_TO_KEEP,
} from './constants';

describe('game constants', () => {
  it('uses a landscape canvas sized for the side-scroller', () => {
    expect(CANVAS_WIDTH).toBe(800);
    expect(CANVAS_HEIGHT).toBe(600);
    expect(CANVAS_WIDTH).toBeGreaterThan(CANVAS_HEIGHT);
  });

  it('keeps a small rolling window of terrain segments', () => {
    expect(SEGMENT_WIDTH).toBe(1000);
    expect(SEGMENTS_TO_KEEP).toBe(3);
    expect(SEGMENT_WIDTH).toBeGreaterThan(CANVAS_WIDTH);
  });
});
