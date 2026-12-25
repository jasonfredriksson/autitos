import { describe, expect, it } from 'vitest';
import { PhysicsManager } from './physics';

describe('PhysicsManager', () => {
  const physics = new PhysicsManager();

  it('returns baseline air control and gravity when the truck is slow and level', () => {
    expect(
      physics.calculatePhysics({ x: 0, y: 0 }, 0, true, false)
    ).toEqual({
      upwardForce: 0,
      airControl: 0.3,
      gravityScale: 1,
    });
  });

  it('adds upward force when moving forward and pointing up', () => {
    const result = physics.calculatePhysics(
      { x: 200, y: 0 },
      -Math.PI / 8,
      false,
      false
    );

    expect(result.upwardForce).toBeCloseTo(0.1);
    expect(result.airControl).toBe(0.3);
    expect(result.gravityScale).toBe(1);
  });

  it('does not add lift when the truck is pointing down', () => {
    const result = physics.calculatePhysics(
      { x: 200, y: 0 },
      Math.PI / 8,
      false,
      false
    );
    expect(result.upwardForce).toBe(0);
  });

  it('uses absolute horizontal speed so reversing still generates lift', () => {
    const forward = physics.calculatePhysics(
      { x: 200, y: 0 },
      -Math.PI / 8,
      false,
      false
    );
    const reverse = physics.calculatePhysics(
      { x: -200, y: 0 },
      -Math.PI / 8,
      false,
      false
    );
    expect(reverse.upwardForce).toBeCloseTo(forward.upwardForce);
  });

  it('boosts lift, air control, and reduces gravity while nitro is active', () => {
    const base = physics.calculatePhysics(
      { x: 200, y: 0 },
      -Math.PI / 8,
      false,
      false
    );
    const nitro = physics.calculatePhysics(
      { x: 200, y: 0 },
      -Math.PI / 8,
      false,
      true
    );

    expect(nitro.upwardForce).toBeCloseTo(base.upwardForce * 1.5);
    expect(nitro.airControl).toBeCloseTo(0.42);
    expect(nitro.gravityScale).toBeCloseTo(0.6);
  });

  it('adds extra lift and reduces gravity above 300 speed', () => {
    const result = physics.calculatePhysics(
      { x: 350, y: 0 },
      -Math.PI / 8,
      false,
      false
    );

    const speedFactor = 350 / 400;
    const rotationFactor = Math.max(0, -(-Math.PI / 8) / (Math.PI / 4));
    expect(result.upwardForce).toBeCloseTo(speedFactor * rotationFactor * 0.4 * 1.2);
    expect(result.gravityScale).toBeCloseTo(0.85);
  });

  it('stacks nitro and high-speed modifiers', () => {
    const result = physics.calculatePhysics(
      { x: 350, y: 0 },
      -Math.PI / 8,
      false,
      true
    );

    expect(result.upwardForce).toBeCloseTo(0.315);
    expect(result.airControl).toBeCloseTo(0.42);
    expect(result.gravityScale).toBeCloseTo(0.51);
  });

  it('scales gravity from the 980 base value', () => {
    expect(physics.getGravity(1)).toBe(980);
    expect(physics.getGravity(0.6)).toBeCloseTo(588);
    expect(physics.getGravity(0)).toBe(0);
  });
});
