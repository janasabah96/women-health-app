import { currentLang } from './lang.ts';
// Cycle maths for the cycle home: today's phase, days to the next period, and the month calendar.
// Calendar method only (an estimate): ovulation about 14 days before the next period, a fertile
// window of the 5 days before ovulation plus that day and the next (ACOG / NHS), and the 5 days
// before the period shown as "before your period". Real cycles vary; the UI says these are estimates.

export type Phase = 'period' | 'normal' | 'fertile' | 'ovulation' | 'pms';
export type DayKind = Phase | 'predicted';

export interface CycleSettings {
  lastStart: string; // first day of the last period, YYYY-MM-DD (local date)
  cycleLen: number; // days from one period start to the next
  periodLen: number; // bleeding days
}

export const LIMITS = { cycle: { min: 21, max: 45, normalMax: 35 }, period: { min: 2, max: 10 } };
export const DEFAULTS = { cycleLen: 28, periodLen: 5 };

const DAY = 86400000;

export function toKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// whole days between two local dates (DST-safe: counts calendar days, not hours)
export function daysBetween(a: Date, b: Date): number {
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY);
}

export function clampSettings(s: CycleSettings): CycleSettings {
  const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(n)));
  const cycleLen = clamp(s.cycleLen || DEFAULTS.cycleLen, LIMITS.cycle.min, LIMITS.cycle.max);
  return {
    lastStart: s.lastStart,
    cycleLen,
    periodLen: clamp(s.periodLen || DEFAULTS.periodLen, LIMITS.period.min, Math.min(LIMITS.period.max, cycleLen - 14)),
  };
}

// the kind of one day counted from a cycle start (0 = first day of a period)
function kindAt(dayInCycle: number, s: CycleSettings): Phase {
  const ovu = s.cycleLen - 14;
  if (dayInCycle < s.periodLen) return 'period';
  if (dayInCycle === ovu) return 'ovulation';
  if (dayInCycle >= ovu - 5 && dayInCycle <= ovu + 1) return 'fertile';
  if (dayInCycle >= s.cycleLen - 5) return 'pms';
  return 'normal';
}

export interface Today {
  phase: Phase;
  dayInCycle: number; // 1-based
  daysToNext: number; // 0 = the period is due today
  nextStart: Date;
  late: number; // days past the expected start with no new period logged (0 if not late)
}

export function today(settings: CycleSettings, now = new Date()): Today | null {
  const s = clampSettings(settings);
  const start = fromKey(s.lastStart);
  const since = daysBetween(start, now);
  if (since < 0) return null; // a start date in the future
  const nextStart = new Date(start.getFullYear(), start.getMonth(), start.getDate() + s.cycleLen);
  // the due day is "today"; past it with no new period logged we count late days instead of rolling into a new cycle
  if (since >= s.cycleLen) {
    return { phase: 'pms', dayInCycle: since + 1, daysToNext: 0, nextStart, late: since - s.cycleLen };
  }
  return { phase: kindAt(since, s), dayInCycle: since + 1, daysToNext: daysBetween(now, nextStart), nextStart, late: 0 };
}

export interface CalDay {
  key: string;
  n: number; // day of month
  kind: DayKind | null; // null: before the logged period, or nothing to show
  isToday: boolean;
}

// One month as weeks starting Saturday (Iraq). Days before the first of the month are null.
export function monthGrid(settings: CycleSettings | null, year: number, month: number, now = new Date()): (CalDay | null)[] {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 1) % 7; // Saturday = 0
  const count = new Date(year, month + 1, 0).getDate();
  const s = settings ? clampSettings(settings) : null;
  const start = s ? fromKey(s.lastStart) : null;
  const out: (CalDay | null)[] = Array(lead).fill(null);
  for (let n = 1; n <= count; n++) {
    const d = new Date(year, month, n);
    let kind: DayKind | null = null;
    if (s && start) {
      const since = daysBetween(start, d);
      if (since >= 0) {
        const k = kindAt(since % s.cycleLen, s);
        // the logged period is real; later periods are predictions
        kind = k === 'period' && since >= s.cycleLen ? 'predicted' : k;
      }
    }
    out.push({ key: toKey(d), n, kind, isToday: daysBetween(d, now) === 0 });
  }
  while (out.length % 7) out.push(null);
  return out;
}

export const AR_MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
export const AR_WEEKDAYS_SHORT = ['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج']; // Saturday first
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const EN_WEEKDAYS_SHORT = ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr']; // Saturday first, like the grid
const EN_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const AR_WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']; // Date.getDay() order

// names in the app's language
export const monthName = (m: number) => (currentLang() === 'en' ? EN_MONTHS : AR_MONTHS)[m];
export const weekdaysShort = () => (currentLang() === 'en' ? EN_WEEKDAYS_SHORT : AR_WEEKDAYS_SHORT);
export const weekdayName = (d: number) => (currentLang() === 'en' ? EN_WEEKDAYS : AR_WEEKDAYS)[d];
