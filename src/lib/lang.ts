// The app's language as plain state, with no React, so pure helpers (dates, counting) and their tests can use it.
// i18n.tsx sets it at start-up and when the language changes.
import { gx } from './gender.ts';

export type AppLang = 'ar' | 'en';
export const toAppLang = (code: string | null | undefined): AppLang => (code === 'en' ? 'en' : 'ar');

// On the web the choice is read at start-up, before any screen file runs, so text kept in constants is in the right language too.
const webSaved = (): string | null => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem('appLang') : null;
  } catch {
    return null;
  }
};
let current: AppLang = toAppLang(webSaved());
export const setCurrentLang = (l: AppLang) => { current = l; };
/** for code outside React components (date words, counting) */
export const currentLang = () => current;
export const tr = (ar: string, en: string) => (current === 'en' ? en : gx(ar));
/** English count: «1 day», «3 days» */
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
