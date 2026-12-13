/**
 * Tiny room-graph navigation for the house: tapping a spot in another room walks the child
 * through the doorways instead of into a wall. Outside the house everything is open ground.
 */
export type Room = 'outside' | 'living' | 'kitchen' | 'bedroom' | 'bathroom';
type P = { x: number; z: number };

export function roomAt(x: number, z: number): Room {
  if (x < -8 || x > 8 || z < -16 || z > -4) return 'outside';
  if (z > -10) return x < 0 ? 'living' : 'kitchen';
  return x < 0 ? 'bedroom' : 'bathroom';
}

/** doorway between two rooms: a point on each side */
const DOORS: { a: Room; b: Room; pa: P; pb: P }[] = [
  { a: 'outside', b: 'living', pa: { x: -2.2, z: -2.6 }, pb: { x: -2.2, z: -5.4 } },
  { a: 'living', b: 'bedroom', pa: { x: -4, z: -8.9 }, pb: { x: -4, z: -11.1 } },
  { a: 'living', b: 'kitchen', pa: { x: -1.1, z: -7 }, pb: { x: 1.1, z: -7 } },
  { a: 'kitchen', b: 'bathroom', pa: { x: 4, z: -8.9 }, pb: { x: 4, z: -11.1 } },
  { a: 'bedroom', b: 'bathroom', pa: { x: -1.1, z: -13 }, pb: { x: 1.1, z: -13 } },
];

export function planPath(from: P, to: P): P[] {
  const start = roomAt(from.x, from.z);
  const goal = roomAt(to.x, to.z);
  if (start === goal) return [to];
  // breadth-first search over rooms
  const prev = new Map<Room, { room: Room; via: P[] }>();
  const queue: Room[] = [start];
  const seen = new Set<Room>([start]);
  while (queue.length) {
    const r = queue.shift()!;
    if (r === goal) break;
    for (const d of DOORS) {
      let next: Room | null = null;
      let via: P[] = [];
      if (d.a === r) {
        next = d.b;
        via = [d.pa, d.pb];
      } else if (d.b === r) {
        next = d.a;
        via = [d.pb, d.pa];
      }
      if (next && !seen.has(next)) {
        seen.add(next);
        prev.set(next, { room: r, via });
        queue.push(next);
      }
    }
  }
  if (!prev.has(goal)) return [to];
  const legs: P[][] = [];
  let cur: Room = goal;
  while (cur !== start) {
    const step = prev.get(cur)!;
    legs.unshift(step.via);
    cur = step.room;
  }
  return [...legs.flat(), to];
}
