import { describe, expect, it } from 'vitest';
import { ScoreManager } from './scoring';

const velocity = { x: 120, y: 0 };

describe('ScoreManager', () => {
  it('starts with a zeroed score snapshot', () => {
    const manager = new ScoreManager();
    expect(manager.getScore()).toEqual({
      totalScore: 0,
      airTime: 0,
      lastTrickScore: 0,
    });
  });

  it('returns a copy so callers cannot mutate internal state', () => {
    const manager = new ScoreManager();
    const snapshot = manager.getScore();
    snapshot.totalScore = 999;
    expect(manager.getScore().totalScore).toBe(0);
  });

  it('accumulates air time and trick score while airborne', () => {
    const manager = new ScoreManager();
    manager.update(0.1, false, velocity, 0);
    manager.update(0.25, false, velocity, 0);

    expect(manager.getScore()).toEqual({
      totalScore: 0,
      airTime: 0.35,
      lastTrickScore: 350,
    });
  });

  it('floors trick score to whole points', () => {
    const manager = new ScoreManager();
    manager.update(0.333, false, velocity, 0);
    expect(manager.getScore().lastTrickScore).toBe(333);
  });

  it('banks points when landing after more than 0.2s of air time', () => {
    const manager = new ScoreManager();
    manager.update(0.3, false, velocity, 0);
    manager.update(0.016, true, velocity, 0);

    expect(manager.getScore()).toEqual({
      totalScore: 300,
      airTime: 0,
      lastTrickScore: 0,
    });
  });

  it('does not bank points when air time is at or below the 0.2s threshold', () => {
    const manager = new ScoreManager();
    manager.update(0.2, false, velocity, 0);
    manager.update(0.016, true, velocity, 0);

    expect(manager.getScore().totalScore).toBe(0);
    expect(manager.getScore().airTime).toBe(0);
    expect(manager.getScore().lastTrickScore).toBe(0);
  });

  it('resets air time when leaving the ground for a new jump', () => {
    const manager = new ScoreManager();
    manager.update(0.4, false, velocity, 0);
    manager.update(0.016, true, velocity, 0);
    manager.update(0.1, false, velocity, 0);

    expect(manager.getScore()).toEqual({
      totalScore: 400,
      airTime: 0.1,
      lastTrickScore: 100,
    });
  });

  it('adds successive landed jumps into the total score', () => {
    const manager = new ScoreManager();

    manager.update(0.5, false, velocity, 0);
    manager.update(0.016, true, velocity, 0);
    manager.update(0.25, false, velocity, 0);
    manager.update(0.016, true, velocity, 0);

    expect(manager.getScore().totalScore).toBe(750);
  });

  it('ignores grounded updates when the truck never left the ground', () => {
    const manager = new ScoreManager();
    manager.update(0.5, true, velocity, 0);
    expect(manager.getScore()).toEqual({
      totalScore: 0,
      airTime: 0,
      lastTrickScore: 0,
    });
  });

  it('clears banked points and air time on reset', () => {
    const manager = new ScoreManager();
    manager.update(0.4, false, velocity, 0);
    manager.update(0.016, true, velocity, 0);
    manager.reset();

    expect(manager.getScore()).toEqual({
      totalScore: 0,
      airTime: 0,
      lastTrickScore: 0,
    });
  });
});
