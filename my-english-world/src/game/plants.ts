/**
 * Planting shelves: pure growth rules (no React), so they are easy to test.
 *
 * A pot holds one plant. Each watering lets it grow one stage after GROW_MS, then it is thirsty
 * again. Stages: 0 seed · 1 sprout · 2 small plant · 3 flower · 4 ready to pick.
 * Time is real time, so plants keep growing while the game is closed.
 */

export interface Pot {
  plant: string | null;
  stage: number;
  /** watered and waiting to grow */
  watered: boolean;
  wateredAt: number;
}

export const POT_COUNT = 6;
export const RIPE = 4;
export const GROW_MS = 20_000;

/** Seeds the child can plant, unlocked by learning tier. Ids are vocabulary word ids. */
export const SEEDS: { id: string; tier: number }[] = [
  { id: 'tomato', tier: 0 },
  { id: 'carrot', tier: 0 },
  { id: 'sunflower', tier: 0 },
  { id: 'strawberry', tier: 0 },
  { id: 'corn', tier: 1 },
  { id: 'potato', tier: 1 },
  { id: 'pepper', tier: 2 },
  { id: 'cucumber', tier: 2 },
  { id: 'lettuce', tier: 2 },
];

export const STAGE_AR = ['بذرة', 'برعم صغير', 'نبتة صغيرة', 'زهرة', 'جاهزة للقطف'];
export const STAGE_EN = ['seed', 'sprout', 'small plant', 'flower', 'ready'];

export const emptyPot = (): Pot => ({ plant: null, stage: 0, watered: false, wateredAt: 0 });
export const emptyPots = (): Pot[] => Array.from({ length: POT_COUNT }, emptyPot);

/** What the pot looks like at `now` (growth that has happened since the last watering). */
export function potNow(p: Pot, now: number): Pot & { thirsty: boolean; progress: number } {
  if (!p.plant) return { ...p, thirsty: false, progress: 0 };
  if (p.stage >= RIPE) return { ...p, watered: false, thirsty: false, progress: 1 };
  if (p.watered) {
    const t = (now - p.wateredAt) / GROW_MS;
    if (t >= 1) return { ...p, stage: p.stage + 1, watered: false, thirsty: p.stage + 1 < RIPE, progress: 0 };
    return { ...p, thirsty: false, progress: Math.max(0, t) };
  }
  return { ...p, thirsty: true, progress: 0 };
}

export function plantSeed(p: Pot, seed: string): Pot {
  if (p.plant) return p;
  return { plant: seed, stage: 0, watered: false, wateredAt: 0 };
}

/** Returns null when watering does nothing (empty, already watered, or ripe). */
export function waterPot(p: Pot, now: number): Pot | null {
  const cur = potNow(p, now);
  if (!cur.plant || !cur.thirsty) return null;
  return { plant: cur.plant, stage: cur.stage, watered: true, wateredAt: now };
}

/** How many vegetables a ripe plant gives: always the same for a plant, so no luck involved. */
export function harvestCount(seed: string): number {
  return (
    { tomato: 3, carrot: 2, sunflower: 1, strawberry: 3, corn: 2, potato: 3, pepper: 2, cucumber: 2, lettuce: 1 }[
      seed
    ] ?? 2
  );
}
