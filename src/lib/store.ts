// Small JSON store on top of AsyncStorage, shared by every screen.
// Keys are the same names the design prototype used, so saved data means the same thing everywhere.
import { useCallback, useEffect, useState } from 'react';
import { getItem, setItem } from './storage';

export const DATA = {
  periods: 'cyclePeriods', // [{ s: 'YYYY-MM-DD', e?: 'YYYY-MM-DD' }], newest first
  height: 'userHeight', // cm
  weight: 'userWeight', // kg, latest
  weightLog: 'weightLog', // [{ day, kg }]
  bpLog: 'bpLog', // [{ t, sys, dia }]
  sugarLog: 'sugarLog', // [{ t, v, kind }]
  pulseLog: 'pulseLog', // [{ t, v }]
  symptoms: 'symptomLog', // { 'YYYY-MM-DD': string[] }
  nutri: 'nutriProfile', // nutrition profile
  kicks: 'kickLog', // [timestamp]
  baby: 'baby', // { name, sex: 'm' | 'f', date }
  bag: 'hospitalBag', // string[] of checked items
  birthPlan: 'birthPlan', // chosen birth type
  sub: 'subscription', // { plan, since }
  prefs: 'prefs', // settings toggles
  feeds: 'feedLog', // [timestamp]
  mood: 'postMood', // { day, i }
} as const;

export async function readJSON<T>(key: string, fallback: T): Promise<T> {
  const raw = await getItem(key);
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJSON(key: string, value: unknown) {
  return setItem(key, JSON.stringify(value));
}

/** State that survives restarts. `loaded` is false until the saved value has been read. */
export function useStored<T>(key: string, initial: T): [T, (v: T | ((old: T) => T)) => void, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let alive = true;
    readJSON<T>(key, initial).then(v => {
      if (alive) {
        setValue(v);
        setLoaded(true);
      }
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const set = useCallback(
    (v: T | ((old: T) => T)) =>
      setValue(old => {
        const next = typeof v === 'function' ? (v as (o: T) => T)(old) : v;
        writeJSON(key, next);
        return next;
      }),
    [key],
  );
  return [value, set, loaded];
}

/** "21/12 14:05" */
export function shortWhen(iso: string | number): string {
  const x = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(x.getDate())}/${p(x.getMonth() + 1)} ${p(x.getHours())}:${p(x.getMinutes())}`;
}

/** Arabic counting words after a number: 1 يوم, 2 يومين, 3–10 أيام, 11+ يوم */
export function count(n: number, one: string, two: string, few: string, many = one): string {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${n} ${few}`;
  return `${n} ${many}`;
}

/** parse a number typed with either Arabic or Latin digits */
export function num(text: string | number | null | undefined): number {
  if (typeof text === 'number') return text;
  const latin = String(text ?? '').replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[,٫]/g, '.');
  return parseFloat(latin);
}
