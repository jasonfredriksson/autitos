import { afterEach, describe, expect, it, vi } from 'vitest';
import { SkyManager } from './sky';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SkyManager', () => {
  it('creates 100 stars in the upper sky', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.8);
    const sky = new SkyManager();
    sky.update(300);
    const stars = sky.getStars();

    expect(stars).toHaveLength(100);
    for (const star of stars) {
      expect(star.x).toBeGreaterThanOrEqual(0);
      expect(star.x).toBeLessThanOrEqual(1);
      expect(star.y).toBeGreaterThanOrEqual(0);
      expect(star.y).toBeLessThan(0.7);
      expect(star.brightness).toBeGreaterThanOrEqual(0.5);
      expect(star.brightness).toBeLessThanOrEqual(1);
    }
  });

  it('starts halfway through the day-progress sine wave', () => {
    const sky = new SkyManager();
    expect(sky.getDayProgress()).toBeCloseTo(0.5);
  });

  it('reaches peak and trough progress a quarter and three-quarter cycle later', () => {
    const sky = new SkyManager();
    sky.update(300);
    expect(sky.getDayProgress()).toBeCloseTo(1);

    sky.update(600);
    expect(sky.getDayProgress()).toBeCloseTo(0);
  });

  it('wraps time after a full 20-minute cycle', () => {
    const sky = new SkyManager();
    sky.update(1200);
    expect(sky.getDayProgress()).toBeCloseTo(0.5);
  });

  it('returns night colors at the progress peak and trough', () => {
    const sky = new SkyManager();
    sky.update(300);
    expect(sky.getSkyGradient()).toEqual({
      top: '#0a0a2c',
      bottom: '#1a1b4b',
    });

    sky.update(600);
    expect(sky.getSkyGradient()).toEqual({
      top: '#0a0a2c',
      bottom: '#1a1b4b',
    });
  });

  it('returns a daytime-leaning gradient at the starting midpoint', () => {
    const sky = new SkyManager();
    const gradient = sky.getSkyGradient();
    expect(gradient.top).toMatch(/^#[0-9a-f]{6}$/);
    expect(gradient.bottom).toBe('#87ceeb');
  });

  it('hides stars during the daytime progress band', () => {
    const sky = new SkyManager();
    const stars = sky.getStars();
    expect(stars.every((star) => star.brightness === 0)).toBe(true);
  });

  it('shows stars at night progress values', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.8);
    const sky = new SkyManager();
    sky.update(300);

    const stars = sky.getStars();
    expect(stars).toHaveLength(100);
    expect(stars[0].brightness).toBeGreaterThan(0);
  });

  it('returns independent star copies so callers cannot mutate internals', () => {
    const sky = new SkyManager();
    sky.update(300);
    const stars = sky.getStars();
    stars[0].brightness = 0;
    expect(sky.getStars()[0].brightness).toBeGreaterThan(0);
  });
});
