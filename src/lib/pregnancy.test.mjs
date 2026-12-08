// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gestation, lmpFromDue, weekIndex } from './pregnancy.ts';
import { FRUIT, SIZE, BABY_FACT, MYTH_FACT, STAGE } from '../content/pregnancy.ts';

test('weeks, trimester and due date from LMP', () => {
  const g = gestation({ lmp: '2026-07-01' }, new Date(2026, 11, 6));
  assert.equal(g.days, 158);
  assert.equal(g.week, 22);
  assert.equal(g.dayOfWeek, 4);
  assert.equal(g.trimester, 2);
  assert.equal(g.due.getFullYear(), 2027);
  assert.equal(g.due.getMonth(), 3); // 7 April 2027
  assert.equal(g.due.getDate(), 7);
});

test('trimester edges', () => {
  const at = (days) => gestation({ lmp: '2026-01-01' }, new Date(2026, 0, 1 + days));
  assert.equal(at(13 * 7 + 6).trimester, 1);
  assert.equal(at(14 * 7).trimester, 2);
  assert.equal(at(27 * 7 + 6).trimester, 2);
  assert.equal(at(28 * 7).trimester, 3);
  assert.equal(at(-1), null);
});

test('due date round trip', () => {
  const lmp = lmpFromDue('2027-04-07');
  assert.equal(lmp, '2026-07-01');
});

test('content tables line up with weeks 4–40', () => {
  for (const t of [FRUIT, SIZE, BABY_FACT]) assert.equal(t.length, 37);
  assert.equal(weekIndex(2), 0);
  assert.equal(weekIndex(45), 36);
  assert.equal(MYTH_FACT.length, 3);
  assert.equal(STAGE[0][0], 4);
});
