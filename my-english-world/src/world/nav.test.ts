import { describe, expect, it } from 'vitest';
import { planPath, roomAt } from './nav';

describe('house navigation', () => {
  it('knows the rooms', () => {
    expect(roomAt(0, 0)).toBe('outside');
    expect(roomAt(-4, -6)).toBe('living');
    expect(roomAt(4, -6)).toBe('kitchen');
    expect(roomAt(-6, -14)).toBe('bedroom');
    expect(roomAt(6, -14)).toBe('bathroom');
  });
  it('walks straight inside one room', () => {
    expect(planPath({ x: 0, z: 0 }, { x: 10, z: 2 })).toEqual([{ x: 10, z: 2 }]);
  });
  it('goes through the front door and the bedroom doorway to reach the bed', () => {
    const path = planPath({ x: 0, z: 0 }, { x: -4.2, z: -13.5 });
    expect(path.map((p) => [p.x, p.z])).toEqual([
      [-2.2, -2.6],
      [-2.2, -5.4],
      [-4, -8.9],
      [-4, -11.1],
      [-4.2, -13.5],
    ]);
  });
  it('reaches the bathroom from outside', () => {
    const path = planPath({ x: 5, z: 2 }, { x: 6.2, z: -12.4 });
    expect(path.length).toBe(7);
    expect(path[path.length - 1]).toEqual({ x: 6.2, z: -12.4 });
  });
});
