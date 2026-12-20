// The app's language: Arabic (right-to-left) or English (left-to-right).
// Every screen writes its text as t('عربي', 'English'); the choice from the first screen is saved and used everywhere.
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { I18nManager, Platform } from 'react-native';
import { getItem, KEYS, setItem } from './storage';
import { gx } from './gender';

import { currentLang, setCurrentLang, toAppLang, type AppLang } from './lang';

export { currentLang, plural, toAppLang, tr, type AppLang } from './lang';
/** languages with the whole app translated; the others in the list are shown as coming soon */
export const READY: AppLang[] = ['ar', 'en'];
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.documentElement.dir = currentLang() === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = currentLang();
}

function applyDirection(lang: AppLang) {
  const rtl = lang === 'ar';
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  } else if (I18nManager.isRTL !== rtl) {
    // on phones the layout direction changes from the next launch of the app
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
  }
}

interface I18n {
  lang: AppLang;
  isAr: boolean;
  rtl: boolean;
  t: (ar: string, en: string) => string;
  /** saves the language; when it changes, the app restarts in it (the web page reloads at `then`) */
  setLang: (code: string, then?: string) => void;
}

const Ctx = createContext<I18n>({ lang: 'ar', isAr: true, rtl: true, t: a => a, setLang: () => {} });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangS] = useState<AppLang>(currentLang());
  const [ready, setReady] = useState(Platform.OS === 'web');
  useEffect(() => {
    if (Platform.OS === 'web') return;
    getItem(KEYS.lang).then(v => {
      const l = toAppLang(v);
      setCurrentLang(l);
      applyDirection(l);
      setLangS(l);
      setReady(true);
    });
  }, []);
  const setLang = useCallback(async (code: string, then?: string) => {
    const l = toAppLang(code);
    const changed = l !== currentLang();
    await setItem(KEYS.lang, l);
    if (changed && Platform.OS === 'web' && typeof window !== 'undefined') {
      window.location.assign(then ?? window.location.pathname);
      return;
    }
    setCurrentLang(l);
    applyDirection(l);
    setLangS(l);
  }, []);
  if (!ready) return null;
  const isAr = lang === 'ar';
  return (
    <Ctx.Provider value={{ lang, isAr, rtl: isAr, t: (ar, en) => (isAr ? gx(ar) : en), setLang }}>
      {children}
    </Ctx.Provider>
  );
}

export const useI18n = () => useContext(Ctx);
