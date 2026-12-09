// The app's language as plain state, with no React, so pure helpers (dates, counting) and their tests can use it.
// i18n.tsx sets it at start-up and when the language changes.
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
/** the phone's or browser's own language: Arabic stays Arabic, anything else opens in English */
export const fromDevice = (code: string | null | undefined): AppLang => ((code || '').toLowerCase().startsWith('ar') ? 'ar' : 'en');
const webDevice = (): AppLang => {
  try {
    return fromDevice(typeof navigator !== 'undefined' ? navigator.language : null);
  } catch {
    return 'ar';
  }
};
const saved = webSaved();
let current: AppLang = saved ? toAppLang(saved) : webDevice();
export const setCurrentLang = (l: AppLang) => { current = l; };
/** for code outside React components (date words, counting) */
export const currentLang = () => current;
export const tr = (ar: string, en: string) => (current === 'en' ? en : ar);
/** English count: «1 day», «3 days» */
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
