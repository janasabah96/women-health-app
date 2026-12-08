// Logged periods (start and optional end) and what they tell us: average cycle and period length.
// The home screen's predictions (CycleSettings) are kept in step with this list.
import { clampSettings, CycleSettings, daysBetween, DEFAULTS, fromKey } from './cycle.ts';

export interface Period { s: string; e?: string | null }

/** newest first, one entry per start day */
export function sortPeriods(list: Period[]): Period[] {
  const byStart = new Map<string, Period>();
  for (const p of list) if (p && p.s) byStart.set(p.s, p);
  return [...byStart.values()].sort((a, b) => (a.s < b.s ? 1 : -1));
}

/** average of the last 3 gaps between starts; gaps outside 15–60 days are skipped (a missed log) */
export function averageCycle(list: Period[]): number | null {
  const P = sortPeriods(list);
  const gaps: number[] = [];
  for (let i = 0; i + 1 < P.length && gaps.length < 3; i++) {
    const g = daysBetween(fromKey(P[i + 1].s), fromKey(P[i].s));
    if (g >= 15 && g <= 60) gaps.push(g);
  }
  return gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : null;
}

/** average length of the last 3 periods that have an end day */
export function averagePeriod(list: Period[]): number | null {
  const d = sortPeriods(list).filter(p => p.e).slice(0, 3).map(p => daysBetween(fromKey(p.s), fromKey(p.e as string)) + 1);
  return d.length ? Math.round(d.reduce((a, b) => a + b, 0) / d.length) : null;
}

/** settings the predictions use: newest start, measured lengths when there are enough logs, else the manual ones */
export function settingsFrom(list: Period[], manual: CycleSettings | null): CycleSettings | null {
  const P = sortPeriods(list);
  if (!P.length) return manual;
  return clampSettings({
    lastStart: P[0].s,
    cycleLen: averageCycle(P) ?? manual?.cycleLen ?? DEFAULTS.cycleLen,
    periodLen: averagePeriod(P) ?? manual?.periodLen ?? DEFAULTS.periodLen,
  });
}
