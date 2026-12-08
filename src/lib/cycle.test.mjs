// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { today, monthGrid, clampSettings, daysBetween } from './cycle.ts';

const s = { lastStart: '2026-12-01', cycleLen: 28, periodLen: 5 };
const on = (d) => new Date(2026, 11, d);

test('phase through one 28-day cycle', () => {
  assert.equal(today(s, on(1)).phase, 'period');
  assert.equal(today(s, on(5)).phase, 'period');
  assert.equal(today(s, on(6)).phase, 'normal');
  assert.equal(today(s, on(15)).phase, 'ovulation', 'day 15 = 28 - 14 + 1');
  assert.equal(today(s, on(10)).phase, 'fertile', '5 days before ovulation');
  assert.equal(today(s, on(16)).phase, 'fertile', 'the day after ovulation');
  assert.equal(today(s, on(17)).phase, 'normal');
  assert.equal(today(s, on(24)).phase, 'pms');
  assert.equal(today(s, on(1)).daysToNext, 28);
  assert.equal(today(s, on(28)).daysToNext, 1);
});

test('due and late', () => {
  const due = today(s, on(29));
  assert.equal(due.daysToNext, 0);
  assert.equal(due.late, 0);
  assert.equal(today(s, on(31)).late, 2);
  assert.equal(today(s, on(1 - 1)), null, 'a start in the future');
});

test('month grid starts on Saturday and predicts the next period', () => {
  const g = monthGrid(s, 2026, 11, on(9));
  // 1 Dec 2026 is a Tuesday: Sat, Sun, Mon empty
  assert.equal(g.slice(0, 3).every(c => c === null), true);
  assert.equal(g[3].n, 1);
  assert.equal(g.length % 7, 0);
  const byN = Object.fromEntries(g.filter(Boolean).map(c => [c.n, c]));
  assert.equal(byN[1].kind, 'period');
  assert.equal(byN[29].kind, 'predicted');
  assert.equal(byN[9].isToday, true);
  const jan = monthGrid(s, 2027, 0).filter(Boolean);
  assert.equal(jan.find(c => c.n === 26).kind, 'predicted', 'second predicted period: 1 Dec + 56 days');
  assert.equal(monthGrid(s, 2026, 10).filter(Boolean).every(c => c.kind === null), true, 'nothing before the logged period');
});

test('settings are kept in range', () => {
  assert.deepEqual(clampSettings({ lastStart: 'x', cycleLen: 60, periodLen: 20 }), { lastStart: 'x', cycleLen: 45, periodLen: 10 });
  assert.equal(clampSettings({ lastStart: 'x', cycleLen: 21, periodLen: 9 }).periodLen, 7, 'period ends before the fertile days');
  assert.equal(daysBetween(new Date(2026, 2, 28), new Date(2026, 2, 30)), 2, 'DST change still counts days');
});
