import { describe, expect, it } from 'vitest';
import { emptyPot, plantSeed, potNow, waterPot, GROW_MS, RIPE, SEEDS } from './plants';
import { getWord } from '../learning/vocabulary';

describe('planting shelves', () => {
  it('every seed is a vocabulary word', () => {
    for (const s of SEEDS) expect(getWord(s.id)).toBeTruthy();
  });
  it('a planted seed is thirsty until watered', () => {
    const p = plantSeed(emptyPot(), 'tomato');
    expect(potNow(p, 0).thirsty).toBe(true);
    expect(potNow(p, 0).stage).toBe(0);
  });
  it('grows one stage per watering, after GROW_MS', () => {
    let p = plantSeed(emptyPot(), 'carrot');
    p = waterPot(p, 1000)!;
    expect(potNow(p, 1000 + GROW_MS - 1).stage).toBe(0);
    expect(potNow(p, 1000 + GROW_MS).stage).toBe(1);
    // waiting longer without water does not grow more
    expect(potNow(p, 1000 + GROW_MS * 10).stage).toBe(1);
    expect(waterPot(p, 1000 + 1)).toBeNull(); // still growing: no double watering
  });
  it('reaches ripe and stops needing water', () => {
    let p = plantSeed(emptyPot(), 'corn');
    let t = 0;
    for (let i = 0; i < RIPE; i++) {
      p = waterPot(p, t)!;
      t += GROW_MS;
    }
    const now = potNow(p, t);
    expect(now.stage).toBe(RIPE);
    expect(now.thirsty).toBe(false);
    expect(waterPot(p, t)).toBeNull();
  });
  it('cannot plant into a full pot', () => {
    const p = plantSeed(emptyPot(), 'tomato');
    expect(plantSeed(p, 'carrot').plant).toBe('tomato');
  });
});
