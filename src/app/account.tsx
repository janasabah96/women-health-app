import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';
import { Btn, Card, H2, Notice, P, Page } from '../components/ui';
import { backupNow, enter, getEmail, validEmail } from '../lib/account';
import { tr } from '../lib/i18n';
import { getItem, KEYS } from '../lib/storage';
import { C, F } from '../lib/theme';

/** Optional account: keeps her information and subscription safe if the phone is lost, the app deleted or the device changed. */
export default function Account() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState('');
  useEffect(() => { getEmail().then(e => { if (e) setDone(e); }); }, []);

  const save = async () => {
    if (busy) return;
    setErr('');
    if (!validEmail(email)) { setErr(tr('اكتبي إيميل صحيح', 'Please type a valid email')); return; }
    if (password.length < 6) { setErr(tr('الرمز السري لازم يكون 6 أحرف أو أكثر', 'The password needs at least 6 characters')); return; }
    setBusy(true);
    try {
      const r = await enter(email, password, (await getItem(KEYS.name)) || '');
      if (r.restored) { router.replace({ pathname: '/welcome', params: { hi: '1' } }); return; }
      await backupNow();
      setDone(email.trim().toLowerCase());
    } catch (e) {
      const code = (e as { code?: string }).code;
      setErr(code === 'wrong-password' ? tr('الرمز السري غلط لهذا الإيميل', 'Wrong password for this email') : tr('ماكو اتصال بالإنترنت، جربي مرة ثانية', 'No internet connection, try again'));
    }
    setBusy(false);
  };

  return (
    <Page title={tr('حفظ معلوماتي', 'Keep my information safe')} back="/settings">
      {done ? (
        <>
          <Notice tone="info" title={tr('معلوماتكِ محفوظة بحسابكِ 💜', 'Your information is saved to your account 💜')} body={tr(`الإيميل: ${done}. إذا ضاع الموبايل أو غيّرتيه، ادخلي بنفس الإيميل والرمز السري وترجع كل معلوماتكِ واشتراككِ.`, `Email: ${done}. If you lose or change your phone, sign in with the same email and password and everything comes back with your subscription.`)} />
          <Btn label={tr('رجوع لحسابي', 'Back to my account')} onPress={() => router.replace('/settings')} />
        </>
      ) : (
        <Card>
          <H2>{tr('احفظي معلوماتكِ واشتراككِ', 'Keep your information and subscription')}</H2>
          <P color={C.muted}>{tr('اختياري: ضيفي إيميل ورمز سري حتى تنحفظ معلوماتكِ واشتراككِ، فإذا ضاع الموبايل أو انمسح التطبيق أو غيّرتي الجهاز ترجع كلها. عندكِ حساب من قبل؟ اكتبي نفس الإيميل والرمز.', 'Optional: add an email and password so your information and subscription are kept; if you lose your phone, delete the app or change device, everything comes back. Already have an account? Type the same email and password.')}</P>
          <TextInput value={email} onChangeText={setEmail} placeholder="name@example.com" placeholderTextColor="#B3A8BA" autoComplete="email" textContentType="emailAddress" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} accessibilityLabel={tr('إيميلكِ', 'Your email')} maxLength={120} style={[styles.input, { textAlign: 'left', writingDirection: 'ltr' }]} />
          <TextInput value={password} onChangeText={setPassword} placeholder={tr('رمز سري (6 أحرف أو أكثر)', 'Password (6+ characters)')} placeholderTextColor="#B3A8BA" secureTextEntry autoComplete="password" textContentType="password" autoCapitalize="none" accessibilityLabel={tr('الرمز السري', 'Password')} maxLength={64} style={styles.input} returnKeyType="done" onSubmitEditing={save} />
          {err ? <P center color="#C2546A">{err}</P> : null}
          <Btn label={busy ? tr('لحظة…', 'One moment…') : tr('احفظي معلوماتي', 'Save my information')} onPress={save} />
        </Card>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  input: { minHeight: 50, borderRadius: 16, borderWidth: 1.5, borderColor: '#D9CFF0', backgroundColor: '#fff', paddingHorizontal: 14, fontFamily: F.body, fontSize: 15, color: C.ink },
});
