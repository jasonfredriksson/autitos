import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateTerrainSegment, getTerrainHeightAt, type TerrainPoint } from './terrain';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('getTerrainHeightAt', () => {
  const terrain: TerrainPoint[] = [
    { x: 0, y: 100 },
    { x: 100, y: 200 },
    { x: 200, y: 150 },
  ];

  it('returns the exact height at a terrain vertex', () => {
    expect(getTerrainHeightAt(0, terrain)).toBe(100);
    expect(getTerrainHeightAt(100, terrain)).toBe(200);
    expect(getTerrainHeightAt(200, terrain)).toBe(150);
  });

  it('linearly interpolates between neighboring points', () => {
    expect(getTerrainHeightAt(50, terrain)).toBe(150);
    expect(getTerrainHeightAt(150, terrain)).toBe(175);
  });

  it('returns 0 when x is outside the sampled range', () => {
    expect(getTerrainHeightAt(-1, terrain)).toBe(0);
    expect(getTerrainHeightAt(201, terrain)).toBe(0);
  });

  it('returns 0 for empty or single-point terrain', () => {
    expect(getTerrainHeightAt(0, [])).toBe(0);
    expect(getTerrainHeightAt(0, [{ x: 0, y: 120 }])).toBe(0);
  });
});

describe('generateTerrainSegment', () => {
  it('covers the requested x range with evenly spaced samples', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const points = generateTerrainSegment(0, 1000, 50, 600);

    expect(points[0].x).toBe(0);
    expect(points[points.length - 1].x).toBe(1000);
    expect(points.length).toBe(51);

    for (let i = 1; i < points.length; i++) {
      expect(points[i].x).toBeGreaterThan(points[i - 1].x);
    }
  });

  it('starts from the previous segment endpoint when one is provided', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.4);
    const previous = { x: 1000, y: 280 };
    const points = generateTerrainSegment(1000, 2000, 50, 600, previous);

    expect(points[0]).toEqual(previous);
    expect(points[points.length - 1].x).toBe(2000);
  });

  it('keeps generated heights inside the playable band', () => {
    const randomValues = [0.05, 0.95, 0.15, 0.85, 0.33, 0.67, 0.5];
    let index = 0;
    vi.spyOn(Math, 'random').mockImplementation(() => {
      const value = randomValues[index % randomValues.length];
      index += 1;
      return value;
    });

    const points = generateTerrainSegment(0, 400, 50, 600);
    for (const point of points) {
      expect(point.y).toBeGreaterThanOrEqual(100);
      expect(point.y).toBeLessThanOrEqual(500);
    }
  });

  it('limits height change between samples unless a drop or rise is active', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    const previous = { x: 0, y: 200 };
    const points = generateTerrainSegment(0, 200, 50, 600, previous);

    for (let i = 1; i < points.length; i++) {
      expect(Math.abs(points[i].y - points[i - 1].y)).toBeLessThanOrEqual(25);
    }
  });

  it('can continue interpolating across a generated segment', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const points = generateTerrainSegment(0, 100, 50, 600);
    const midX = (points[1].x + points[2].x) / 2;
    const expected = (points[1].y + points[2].y) / 2;
    expect(getTerrainHeightAt(midX, points)).toBeCloseTo(expected);
  });
});
