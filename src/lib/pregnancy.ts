// Gestational age from the first day of the last period (LMP), or from a known due date.
// Naegele's rule: due date = LMP + 280 days (40 weeks). Trimesters: 1 = weeks 0–13, 2 = 14–27, 3 = 28+.
import { daysBetween, fromKey, toKey } from './cycle.ts';

export const TERM_DAYS = 280;

export interface PregnancySettings {
  lmp: string; // YYYY-MM-DD; a due date entered by the user is stored as LMP = due − 280
}

export function lmpFromDue(dueKey: string): string {
  const d = fromKey(dueKey);
  return toKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - TERM_DAYS));
}

export interface Gestation {
  days: number; // since LMP
  week: number; // completed weeks
  dayOfWeek: number; // 0–6
  trimester: 1 | 2 | 3;
  pct: number; // of 280 days, 0–100
  due: Date;
  daysLeft: number; // may be negative after the due date
}

export function gestation(s: PregnancySettings, now = new Date()): Gestation | null {
  const lmp = fromKey(s.lmp);
  const days = daysBetween(lmp, now);
  if (days < 0 || days > 44 * 7) return null; // future LMP, or long past any pregnancy
  const week = Math.floor(days / 7);
  const due = new Date(lmp.getFullYear(), lmp.getMonth(), lmp.getDate() + TERM_DAYS);
  return {
    days, week, dayOfWeek: days % 7,
    trimester: week <= 13 ? 1 : week <= 27 ? 2 : 3,
    pct: Math.min(100, Math.round((days / TERM_DAYS) * 100)),
    due,
    daysLeft: daysBetween(now, due),
  };
}

/** index into the week tables (week 4 → 0 … week 40 → 36) */
export const weekIndex = (week: number) => Math.max(0, Math.min(36, week - 4));
