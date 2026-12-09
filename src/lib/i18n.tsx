// The app's language: Arabic (right-to-left) or English (left-to-right).
// Every screen writes its text as t('عربي', 'English'); the choice from the first screen is saved and used everywhere.
import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { I18nManager, Platform } from 'react-native';
import * as Updates from 'expo-updates';
import { getLocales } from 'expo-localization';
import { getItem, KEYS, setItem } from './storage';

import { currentLang, fromDevice, setCurrentLang, toAppLang, type AppLang } from './lang';

/** first launch, nothing chosen yet: the phone's own language (Arabic → Arabic, otherwise English) */
function deviceLang(): AppLang {
  try {
    return fromDevice(getLocales()[0]?.languageCode);
  } catch {
    return 'ar';
  }
}

export { currentLang, plural, toAppLang, tr, type AppLang } from './lang';
/** languages with the whole app translated; the others in the list are shown as coming soon */
export const READY: AppLang[] = ['ar', 'en'];
if (Platform.OS === 'web' && typeof document !== 'undefined') {
  document.documentElement.dir = currentLang() === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = currentLang();
}

/** sets the layout direction; on phones returns true when the app must restart to apply it */
function applyDirection(lang: AppLang): boolean {
  const rtl = lang === 'ar';
  if (Platform.OS === 'web' && typeof document !== 'undefined') {
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  } else if (I18nManager.isRTL !== rtl) {
    // on phones the layout direction changes from the next launch of the app
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
    return true;
  }
  return false;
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
    getItem(KEYS.lang).then(async v => {
      const l = v ? toAppLang(v) : deviceLang();
      setCurrentLang(l);
      // the saved language's direction differs from this launch's: restart once in the right direction
      if (applyDirection(l)) {
        // restart at most once per language, so a phone that keeps its own direction never loops
        const done = await getItem('dirRestart');
        if (done !== l) { await setItem('dirRestart', l); Updates.reloadAsync().catch(() => setReady(true)); setLangS(l); return; }
      }
      setLangS(l);
      setReady(true);
    });
  }, []);
  const setLang = useCallback(async (code: string, then?: string) => {
    const l = toAppLang(code);
    const changed = l !== currentLang();
    await setItem(KEYS.lang, l);
    if (changed && Platform.OS === 'web' && typeof window !== 'undefined') {
      window.location.replace(then ?? window.location.pathname);
      return;
    }
    setCurrentLang(l);
    setLangS(l);
    // on phones a new direction needs a restart; the app opens again in the chosen language
    if (applyDirection(l)) { await setItem('dirRestart', l); if (then) await setItem(KEYS.afterRestart, then); Updates.reloadAsync().catch(() => setItem(KEYS.afterRestart, '')); }
  }, []);
  if (!ready) return null;
  const isAr = lang === 'ar';
  return (
    <Ctx.Provider value={{ lang, isAr, rtl: isAr, t: (ar, en) => (isAr ? ar : en), setLang }}>
      {children}
    </Ctx.Provider>
  );
}

export const useI18n = () => useContext(Ctx);
