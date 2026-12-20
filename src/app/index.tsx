import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Flower } from '../components/Flower';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { TOUCH, useLayout } from '../lib/layout';
import { DOTS, findLang, LANGS } from '../lib/languages';
import { currentLang, READY, useI18n } from '../lib/i18n';
import { getItem, KEYS, setItem } from '../lib/storage';
import { AUTH, enter, validEmail } from '../lib/account';
import { C, F, shadow } from '../lib/theme';

/** First screen: greeting, language, her name and her account (email + password). Once she has set everything up, later visits skip to the avatar's hello. */
export default function LanguageScreen() {
  const [picked, setPicked] = useState<string>(currentLang());
  const [open, setOpen] = useState(false);
  const L = useLayout();
  const { setLang } = useI18n();
  const { lang } = useLocalSearchParams<{ lang?: string }>();
  const [checked, setChecked] = useState(lang === '1'); // opened from Settings to change the language
  const [name, setName] = useState('');
  const [mode, setMode] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signedIn, setSignedIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  // first visit: language → greeting → «أنا حامل / لستُ حاملاً»; later visits: the avatar says hello, then her own screen
  useEffect(() => {
    Promise.all([getItem(KEYS.welcomed), getItem(KEYS.mode), getItem(KEYS.name), getItem(KEYS.afterRestart), getItem(AUTH.token), getItem(AUTH.email)]).then(([w, m, n, next, token, em]) => {
      if (n) setName(n);
      if (em) setEmail(em);
      setSignedIn(!!token);
      // the phone restarted the app to turn the layout around for a new language: carry on where she was going
      if (next) { setItem(KEYS.afterRestart, ''); router.replace(next as never); return; }
      setMode(m);
      if (lang !== '1' && w === '1' && m && n) router.replace({ pathname: '/welcome', params: { hi: '1' } });
      else setChecked(true);
    });
  }, [lang]);

  const cur = findLang(picked);
  const isReady = (code: string) => (READY as string[]).includes(code);

  const pick = (code: string) => {
    if (!isReady(code)) return;
    setPicked(code);
    setOpen(false);
  };

  // the whole app opens in the language she picked
  const en = picked === 'en';
  const go = async () => {
    if (busy) return;
    setErr('');
    // her account first (not needed again when she only changes the language)
    // the account is optional: only when she typed an email
    if (!signedIn && email.trim()) {
      if (!validEmail(email)) { setErr(en ? 'Please type a valid email' : 'اكتبي إيميل صحيح'); return; }
      if (password.length < 6) { setErr(en ? 'The password needs at least 6 characters' : 'الرمز السري لازم يكون 6 أحرف أو أكثر'); return; }
      setBusy(true);
      try {
        const r = await enter(email, password, name);
        setSignedIn(true);
        if (r.restored) {
          // her saved data is back: straight to her own screen in the language she picked
          const [w, m] = await Promise.all([getItem(KEYS.welcomed), getItem(KEYS.mode)]);
          if (r.name && !name.trim()) setName(r.name);
          if (w === '1' && m) {
            await setLang(picked, '/welcome?hi=1');
            router.replace({ pathname: '/welcome', params: { hi: '1' } });
            setBusy(false);
            return;
          }
        }
      } catch (e) {
        const code = (e as { code?: string }).code;
        if (code === 'wrong-password' || code === 'bad-email' || code === 'bad-password') {
          setErr(code === 'wrong-password' ? (en ? 'Wrong password for this email' : 'الرمز السري غلط لهذا الإيميل')
            : code === 'bad-email' ? (en ? 'Please type a valid email' : 'اكتبي إيميل صحيح')
            : (en ? 'The password needs at least 6 characters' : 'الرمز السري لازم يكون 6 أحرف أو أكثر'));
          setBusy(false);
          return;
        }
        // no internet or the server is busy: she carries on, and the app asks for her account again next time
      }
      setBusy(false);
    }
    await setItem(KEYS.name, name.trim());
    // changing the language later (from «حسابي»): just the short hello, then back to her screen
    // the short hello only in a language she has already heard the full greeting in
    const greeted = ((await getItem(KEYS.greeted)) || currentLang()).split(',');
    const hi = lang === '1' && !!mode && greeted.includes(picked);
    await setLang(picked, hi ? '/welcome?hi=1' : '/welcome');
    router.replace(hi ? { pathname: '/welcome', params: { hi: '1' } } : '/welcome');
  };

  if (!checked) return <Screen><View /></Screen>;
  return (
    <Screen maxWidth={L.landscape ? 'content' : 'reading'}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'web' ? undefined : 'padding'}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={[{ flex: 1 }, L.landscape && { flexDirection: 'row', alignItems: L.isTablet ? 'center' : 'stretch' }, L.isTablet && !L.landscape && { justifyContent: 'center' }]}>
      <View style={[styles.hero, L.landscape && { flex: 1, justifyContent: 'center' }]}>
        <Flower />
        <Text style={[styles.greeting, { writingDirection: cur.rtl ? 'rtl' : 'ltr' }]}>{cur.greeting}</Text>
        <Text style={styles.sub}>{picked === 'en' ? 'Your gentle companion for your cycle and pregnancy' : 'رفيقتكِ اللطيفة لمتابعة الدورة والحمل'}</Text>
      </View>

      <View style={[styles.sheet, L.landscape && { marginTop: 12 }, L.isTablet && { flex: 0, flexGrow: 0, flexBasis: 'auto', borderRadius: 28, paddingBottom: 8 }, L.isTablet && L.landscape && { flex: 1 }]}>
        <Text style={styles.h2}>اختاري لغتكِ · Choose your language</Text>
        <Pressable
          onPress={() => setOpen(o => !o)}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          style={styles.current}
        >
          <View style={styles.codeBadge}>
            <Text style={styles.codeBadgeText}>{cur.code.toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.curName}>{cur.name}</Text>
            <Text style={styles.curNote}>{picked === 'en' ? 'Tap to change the language' : 'اضغطي لتغيير اللغة'}</Text>
          </View>
          <Svg width={20} height={20} viewBox="0 0 24 24" style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
            <Path d="M6 9l6 6 6-6" stroke={C.lilac} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </Svg>
        </Pressable>

        {open && (
          // a plain list (only the ready languages, two for now): a ScrollView here sized itself to nothing on iPad,
          // where the card has no fixed height, so tapping «Choose your language» looked like it did nothing
          <View style={[styles.list, { padding: 6 }]}>
            {LANGS.filter(l => isReady(l.code)).map((l, i) => {
              const sel = l.code === picked;
              const ok = isReady(l.code);
              return (
                <Pressable
                  key={l.code}
                  onPress={() => pick(l.code)}
                  disabled={!ok}
                  accessibilityRole="button"
                  accessibilityState={{ selected: sel, disabled: !ok }}
                  style={({ pressed }) => [styles.opt, (sel || pressed) && { backgroundColor: '#F3EFFB' }, !ok && { opacity: 0.5 }]}
                >
                  <View style={[styles.dot, { backgroundColor: DOTS[i % 4] }]}>
                    <Text style={styles.dotText}>{l.code.toUpperCase()}</Text>
                  </View>
                  <Text style={styles.optName}>{l.name}</Text>
                  {!ok && <Text style={styles.optNote}>{picked === 'en' ? 'Coming soon' : 'قريباً'}</Text>}
                  {sel && (
                    <Svg width={16} height={16} viewBox="0 0 24 24">
                      <Path d="M5 12l5 5 9-10" stroke={C.lilac} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </Svg>
                  )}
                </Pressable>
              );
            })}
          </View>
        )}
        <Text style={[styles.h2, { marginTop: 16 }]} nativeID="nameLabel">{picked === 'en' ? 'What\'s your name?' : 'شنو اسمكِ؟'}</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder={picked === 'en' ? 'Type your name here' : 'اكتبي اسمكِ هنا'}
          placeholderTextColor="#B3A8BA"
          autoComplete="given-name"
          textContentType="givenName"
          accessibilityLabelledBy="nameLabel"
          accessibilityLabel={picked === 'en' ? 'Your name' : 'اسمكِ'}
          maxLength={24}
          style={[styles.nameInput, { textAlign: cur.rtl ? 'right' : 'left', writingDirection: cur.rtl ? 'rtl' : 'ltr' }]}
          returnKeyType="done"
          onSubmitEditing={go}
        />
        {!signedIn && (
          <>
            <Text style={[styles.h2, { marginTop: 16, marginBottom: 4 }]} nativeID="emailLabel">{en ? 'Your email (optional)' : 'إيميلكِ (اختياري)'}</Text>
            <Text style={styles.hint2}>{en ? 'Add it if you want your information and subscription kept safe in case you lose your phone, delete the app or change device. You can also add it later from “My account”.' : 'ضيفيه إذا تريدين تنحفظ معلوماتكِ واشتراككِ في حال ضاع الموبايل أو انمسح التطبيق أو غيّرتي الجهاز. وتگدرين تضيفينه بعدين من «حسابي».'}</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="name@example.com"
              placeholderTextColor="#B3A8BA"
              autoComplete="email"
              textContentType="emailAddress"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              accessibilityLabelledBy="emailLabel"
              accessibilityLabel={en ? 'Your email' : 'إيميلكِ'}
              maxLength={120}
              style={[styles.nameInput, { textAlign: 'left', writingDirection: 'ltr' }]}
            />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder={en ? 'Password (6+ characters)' : 'رمز سري (6 أحرف أو أكثر)'}
              placeholderTextColor="#B3A8BA"
              secureTextEntry
              autoComplete="password"
              textContentType="password"
              autoCapitalize="none"
              accessibilityLabel={en ? 'Password' : 'الرمز السري'}
              maxLength={64}
              style={[styles.nameInput, { marginTop: 8, textAlign: cur.rtl ? 'right' : 'left' }]}
              returnKeyType="done"
              onSubmitEditing={go}
            />
            <Text style={styles.hint2}>{en ? 'Already have an account? Type the same email and password and everything comes back.' : 'عندكِ حساب؟ اكتبي نفس الإيميل والرمز وترجع كل بياناتكِ.'}</Text>
          </>
        )}
        {err ? <Text style={styles.err}>{err}</Text> : null}
        <View style={L.isTablet ? { height: 24 } : { flex: 1 }} />
        <View style={styles.footer}>
          <PrimaryButton label={busy ? (en ? 'One moment…' : 'لحظة…') : cur.cta} onPress={go} />
          <Text style={styles.hint}>{picked === 'en' ? 'You can change the language later in Settings' : 'يمكنكِ تغيير اللغة لاحقاً من الإعدادات'}</Text>
        </View>
      </View>
      </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  nameInput: { minHeight: 50, borderRadius: 18, borderWidth: 1.5, borderColor: '#D9CFF0', backgroundColor: 'rgba(255,255,255,0.9)', paddingHorizontal: 16, fontFamily: F.body, fontSize: 16, color: C.ink },
  hero: { alignItems: 'center', paddingTop: 24, paddingHorizontal: 24, paddingBottom: 12, gap: 4 },
  greeting: { marginTop: 6, fontFamily: F.title, fontSize: 26, lineHeight: 36, textAlign: 'center', color: C.plum },
  sub: { fontFamily: F.body, fontSize: 14, color: C.soft, textAlign: 'center' },
  sheet: { flex: 1, minWidth: 0, marginTop: 8, marginHorizontal: 16, backgroundColor: 'rgba(255,255,255,0.78)', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 18, paddingHorizontal: 16, ...shadow('#8B78CE', 0.08, 24, -6) },
  h2: { fontFamily: F.bodySemi, fontSize: 16, color: C.ink, marginBottom: 10, textAlign: 'left' },
  current: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, minHeight: TOUCH.min, borderRadius: 18, borderWidth: 2, borderColor: '#9884D2', backgroundColor: 'rgba(255,255,255,0.62)' },
  codeBadge: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#9B88D9', alignItems: 'center', justifyContent: 'center' },
  codeBadgeText: { color: C.white, fontFamily: F.bodySemi, fontSize: 12 },
  curName: { fontFamily: F.bodySemi, fontSize: 15, color: C.ink, textAlign: 'left' },
  curNote: { fontFamily: F.body, fontSize: 12, color: C.muted, textAlign: 'left' },
  list: { marginTop: 6, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.92)', ...shadow('#8B78CE', 0.18, 28, 10) },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: TOUCH.min, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 12 },
  dot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  dotText: { fontSize: 10, fontFamily: F.bodySemi, color: C.ink },
  optName: { flex: 1, fontFamily: F.bodyMedium, fontSize: 14, color: C.ink, textAlign: 'left' },
  optNote: { fontFamily: F.body, fontSize: 11, color: C.muted },
  footer: { paddingTop: 10, paddingBottom: 16, gap: 8 },
  hint2: { fontFamily: F.body, fontSize: 12, lineHeight: 18, color: C.soft, marginTop: 6, marginBottom: 6, textAlign: 'left' },
  err: { fontFamily: F.bodySemi, fontSize: 13, color: '#C2546A', textAlign: 'center', marginTop: 10 },
  hint: { fontFamily: F.body, fontSize: 11.5, color: C.soft, textAlign: 'center' },
});
