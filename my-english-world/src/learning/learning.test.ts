import { describe, expect, it } from 'vitest';
import { buildQuestion, availableKinds } from './questions';
import { review, effectiveTier, tierForAge, dueWords, isLearned, levelFromXp, BOX_INTERVALS } from './srs';
import { WORDS, getWord, arDefinite } from './vocabulary';
import { makeDaily } from '../game/store';

function rng(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('vocabulary', () => {
  it('has unique ids', () => {
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(WORDS.length);
  });
  it('builds Arabic definite forms', () => {
    expect(arDefinite(getWord('apple'))).toBe('التفاحة');
    expect(arDefinite(getWord('goldfish'))).toBe('السمكة الذهبية');
  });
});

describe('questions', () => {
  it('asks the apple colour in Arabic and English, expecting red', () => {
    const q = buildQuestion({ wordId: 'apple', kinds: ['color'] }, 1, rng());
    expect(q.promptAr).toBe('ما لون التفاحة؟');
    expect(q.promptEn).toBe('What color is the apple?');
    expect(q.accepted).toContain('red');
    expect(q.choices.some((c) => c.id === 'red')).toBe(true);
    expect(q.choices).toHaveLength(3);
  });
  it('gives fewer choices to the youngest', () => {
    const q = buildQuestion({ wordId: 'apple', kinds: ['color'] }, 0, rng());
    expect(q.choices).toHaveLength(2);
  });
  it('builds counting questions with plurals', () => {
    const q = buildQuestion({ wordId: 'egg', count: 3, kinds: ['count'] }, 2, rng());
    expect(q.promptEn).toBe('How many eggs?');
    expect(q.accepted).toContain('three');
    expect(q.hintEn).toBe('Three eggs.');
    expect(q.showCount).toBe(3);
  });
  it('only offers "where" from age 7', () => {
    const w = getWord('egg');
    expect(availableKinds(w, { wordId: 'egg', where: 'nest' }, 1)).not.toContain('where');
    expect(availableKinds(w, { wordId: 'egg', where: 'nest' }, 2)).toContain('where');
  });
  it('every word can make a question at every tier', () => {
    for (const w of WORDS) for (const t of [0, 1, 2, 3] as const) {
      const q = buildQuestion({ wordId: w.id }, t, rng(7));
      expect(q.accepted.length).toBeGreaterThan(0);
      expect(q.choices.some((c) => c.id === q.correctId)).toBe(true);
    }
  });
});

describe('spaced repetition', () => {
  it('moves up on spoken success and schedules a review', () => {
    const p = review(undefined, 'spoken', true, 1000);
    expect(p.box).toBe(1);
    expect(p.due).toBe(1000 + BOX_INTERVALS[1]);
  });
  it('never lowers the box for a missed spoken answer', () => {
    let p = review(undefined, 'spoken', true, 0);
    p = review(p, 'spoken', true, 0);
    const after = review(p, 'spoken', false, 0);
    expect(after.box).toBe(2);
  });
  it('needs speaking to reach "learned"', () => {
    let p = review(undefined, 'choice', true, 0);
    for (let i = 0; i < 5; i++) p = review(p, 'choice', true, 0);
    expect(isLearned(p)).toBe(false);
    for (let i = 0; i < 3; i++) p = review(p, 'spoken', true, 0);
    expect(isLearned(p)).toBe(true);
  });
  it('lists due words, most overdue first', () => {
    const now = 10_000_000;
    const words = {
      a: { ...review(undefined, 'spoken', true, 0), due: now - 10 },
      b: { ...review(undefined, 'spoken', true, 0), due: now - 1000 },
      c: { ...review(undefined, 'spoken', true, 0), due: now + 1000 },
    };
    expect(dueWords(words, now)).toEqual(['b', 'a']);
  });
});

describe('adaptive tier', () => {
  it('maps ages', () => {
    expect([3, 4, 5, 6, 7, 8, 9, 10].map(tierForAge)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });
  it('moves up after many right answers and down after many misses', () => {
    expect(effectiveTier(5, Array(8).fill(true))).toBe(2);
    expect(effectiveTier(5, Array(8).fill(false))).toBe(0);
    expect(effectiveTier(5, [true, false])).toBe(1);
  });
  it('respects a parent override', () => {
    expect(effectiveTier(9, Array(8).fill(true), 0)).toBe(0);
  });
});

describe('levels and missions', () => {
  it('computes levels', () => {
    expect(levelFromXp(0).level).toBe(1);
    expect(levelFromXp(60).level).toBe(2);
    expect(levelFromXp(140).level).toBe(3);
  });
  it('makes 3 daily missions, always with one speaking mission, same for the same day', () => {
    const a = makeDaily('2026-12-13', 'kid');
    const b = makeDaily('2026-12-13', 'kid');
    expect(a.missions).toHaveLength(3);
    expect(a.missions.some((m) => m.kind === 'speakOk')).toBe(true);
    expect(a.missions.map((m) => m.kind)).toEqual(b.missions.map((m) => m.kind));
  });
});
