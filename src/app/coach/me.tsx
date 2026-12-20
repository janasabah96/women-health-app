import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Switch, Text, View } from 'react-native';
import { Btn, Dialog, Field, Notice, P, ui } from '../../components/ui';
import { useI18n } from '../../lib/i18n';
import { F } from '../../lib/theme';
import { getItem, KEYS } from '../../lib/storage';
import { num, useStored } from '../../lib/store';
import { scheduleReminders, stopReminders } from '../../coach/notify';
import { ResultView } from '../../coach/ResultView';
import { CK, today, useCoach } from '../../coach/store';
import { K } from '../../coach/theme';
import { CoachPage, cs } from '../../coach/ui';
import { createAccount, loadAccount, logIn, logOut, saveNow, useAutoBackup, type Account } from '../../coach/account';
import { loadRecord, type Record_ } from '../../coach/api';
import { MyCode } from '../../coach/MyCode';
import { myCode } from '../../coach/social';

/** «ملفي»: her numbers, weight log, reminders, edit, start the month again. */
export default function CoachMe() {
  const { t, lang } = useI18n();
  const { profile, setProfile, targets, loaded } = useCoach();
  const [weights, setWeights] = useStored<{ day: string; kg: number }[]>(CK.weights, []);
  const [reminders, setReminders] = useStored<boolean>(CK.reminders, true);
  const [kg, setKg] = useState('');
  const [note, setNote] = useState('');
  const [restart, setRestart] = useState(false);
  const [mode, setMode] = useState<string | null>(null);
  useEffect(() => { getItem(KEYS.mode).then(setMode); }, []);
  const [record, setRecord] = useState<Record_ | null | 'offline'>(null);
  const refreshRecord = (code?: string) => {
    (code ? Promise.resolve(code) : myCode()).then(loadRecord).then(setRecord).catch(() => setRecord('offline'));
  };
  useEffect(() => { refreshRecord(); }, []);
  const [account, setAccount] = useState<Account | null>(null);
  useEffect(() => { loadAccount().then(setAccount); }, []);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accBusy, setAccBusy] = useState(false);
  const [accMsg, setAccMsg] = useState<{ tone: 'warn' | 'ok'; text: string } | null>(null);
  useAutoBackup();

  if (!loaded) return null;
  if (!profile || !targets) return <Redirect href="/coach" />;

  const logWeight = () => {
    const w = num(kg);
    if (!(w >= 30 && w <= 300)) return setNote(t('اكتبي وزن صحيح بالكيلو', 'Enter a valid weight in kg'));
    const first = weights[0]?.kg ?? profile.weightKg;
    setWeights([...weights.filter(x => x.day !== today()), { day: today(), kg: w }]);
    setProfile({ ...profile, weightKg: w });
    setKg('');
    const diff = Math.round((w - first) * 10) / 10;
    const good = profile.goal === 'gain' ? diff > 0 : diff < 0;
    setNote(diff === 0 ? t('ثابتة، كملي وراح يتحرك 💜', 'Steady; keep going and it will move 💜') : good ? t(`عاشت ايدج! ${Math.abs(diff)} كغ من البداية 🎉 حدثت سعراتج`, `Well done! ${Math.abs(diff)} kg since the start 🎉 Your calories are updated`) : t('لا تزعلين، الوزن يتذبذب بالمي والدورة. التزمي أسبوع وشوفي', 'Don’t worry, weight swings with water and your cycle. Commit for a week and see'));
  };

  const toggleReminders = async (v: boolean) => {
    setReminders(v);
    if (!v) return stopReminders();
    const r = await scheduleReminders(lang);
    if (r === 'denied') setNote(t('الإشعارات مسكرة من إعدادات الجهاز', 'Notifications are off in your phone settings'));
    if (r === 'unsupported') setNote(t('الإشعارات تشتغل بتطبيق الموبايل بس', 'Reminders work in the phone app only'));
  };

  const accError = (e: unknown) => {
    const m = String((e as Error).message);
    const text = m === 'email taken' ? t('هذا الإيميل عنده حساب، سجلي دخول بداله', 'That email already has an account; sign in instead')
      : m === 'wrong email or password' ? t('الإيميل أو الرمز غلط', 'Wrong email or password')
      : m === 'locked' ? t('محاولات هواية، جربي بعد ١٥ دقيقة', 'Too many tries; try again in 15 minutes')
      : m === 'bad email' ? t('اكتبي إيميل صحيح', 'Enter a valid email')
      : m === 'weak password' ? t('الرمز لازم ٨ أحرف أو أكثر', 'The password needs 8 characters or more')
      : t('ما كدرت أوصل للسيرفر، تأكدي من الإنترنت', 'Couldn’t reach the server; check your internet');
    setAccMsg({ tone: 'warn', text });
  };
  const accRun = async (fn: () => Promise<void>) => {
    setAccBusy(true);
    setAccMsg(null);
    try { await fn(); } catch (e) { accError(e); } finally { setAccBusy(false); }
  };
  const register = () => accRun(async () => {
    if (password.length < 8) throw new Error('weak password');
    setAccount(await createAccount(email, password));
    setPassword('');
    setAccMsg({ tone: 'ok', text: t('تم! معلوماتج محفوظة بحسابج 💜', 'Done! Your data is saved to your account 💜') });
  });
  const signin = () => accRun(async () => {
    setAccount(await logIn(email, password));
    setPassword('');
    // her saved data is back on the phone: open the coach again so every screen reads it
    router.replace('/coach');
  });
  const when = (ms: number) => new Date(ms).toLocaleString(lang === 'ar' ? 'ar-IQ' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <CoachPage title={t('ملفي', 'My profile')} active="me" width="content"
      overlay={restart ? (
        <Dialog onDismiss={() => setRestart(false)}>
          <P bold>{t('نبدي الشهر من جديد من اليوم؟', 'Start the month again from today?')}</P>
          <P>{t('راح تنمسح علامات اليوم المخلص وتنعمل خطة أكل جديدة.', 'Ticks are cleared and you get a fresh meal plan.')}</P>
          <Btn label={t('إي، من جديد', 'Yes, start again')} color={K.indigo} onPress={() => { setProfile({ ...profile, start: today(), seed: Math.floor(Math.random() * 1e9) }); setRestart(false); }} />
          <Btn kind="ghost" label={t('لا', 'No')} onPress={() => setRestart(false)} />
        </Dialog>
      ) : null}>
      <View style={cs.card}>
        <View style={cs.row}>
          <View style={styles.avatar}><Text style={styles.avatarT}>{profile.name.slice(0, 1)}</Text></View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={cs.h}>{profile.name}</Text>
            <Text style={cs.small}>{t(`معنا من ${profile.start}`, `With us since ${profile.start}`)}</Text>
          </View>
        </View>
        <View style={[cs.row, { flexWrap: 'wrap' }]}>
          {([
            ['🏆', t('مسابقات فزتي بيها', 'Competitions won'), record && record !== 'offline' ? String(record.won) : '—'],
            ['👟', t('مسابقات شاركتي بيها', 'Competitions played'), record && record !== 'offline' ? String(record.played) : '—'],
            ['⏱️', t('شغالة هسه', 'Running now'), record && record !== 'offline' ? String(record.live) : '—'],
          ] as const).map(([icon, label, value]) => (
            <View key={label} style={styles.stat}>
              <Text style={styles.statV}>{icon} {value}</Text>
              <Text style={cs.small}>{label}</Text>
            </View>
          ))}
        </View>
        {record === 'offline' ? <Text style={cs.small}>{t('النتائج تبين من يكون عندج إنترنت.', 'Results show when you are online.')}</Text> : null}
        <MyCode onChange={c => refreshRecord(c)} />
      </View>

      <View style={cs.card}>
        <Text style={cs.h}>{t('حسابي بالإيميل', 'My email account')}</Text>
        {account ? (
          <>
            <Text style={cs.p}>{account.email}</Text>
            <Text style={cs.small}>{t(`آخر حفظ: ${when(account.backedUp)}. ينحفظ تلقائياً كل كم ساعة.`, `Last saved: ${when(account.backedUp)}. Saves on its own every few hours.`)}</Text>
            <View style={ui.rowWrap}>
              <Btn label={accBusy ? '…' : t('احفظ هسه', 'Save now')} color={K.indigo} disabled={accBusy} onPress={() => accRun(async () => { const a = await saveNow(); if (a) setAccount(a); setAccMsg({ tone: 'ok', text: t('انحفظ ✓', 'Saved ✓') }); })} />
              <Btn kind="ghost" label={t('تسجيل خروج', 'Sign out')} onPress={() => { logOut(); setAccount(null); }} />
            </View>
          </>
        ) : (
          <>
            <Text style={cs.small}>{t('اربطي التطبيق بإيميلج حتى تنحفظ معلوماتج وخطتج ومعرفج؛ إذا بدلتي الموبايل تسجلين دخول وترجع كلها.', 'Link the app to your email so your data, plan and ID are saved; on a new phone, sign in and it all comes back.')}</Text>
            <View style={ui.rowWrap}>
              <Field label={t('الإيميل', 'Email')} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" />
              <Field label={t('الرمز (٨ أحرف أو أكثر)', 'Password (8+ characters)')} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete="password" textContentType="password" />
            </View>
            <View style={ui.rowWrap}>
              <Btn label={accBusy ? '…' : t('إنشاء حساب', 'Create account')} color={K.indigo} disabled={accBusy} onPress={register} />
              <Btn kind="soft" label={t('عندي حساب: دخول', 'I have one: sign in')} disabled={accBusy} onPress={signin} />
            </View>
            <Text style={cs.small}>{t('تسجيل الدخول يرجع المعلومات المحفوظة بالحساب بدل اللي على هذا الموبايل.', 'Signing in brings back the data saved in the account in place of what is on this phone.')}</Text>
          </>
        )}
        {accMsg ? <Notice tone={accMsg.tone} title={accMsg.text} /> : null}
      </View>

      <View style={cs.card}>
        <Text style={cs.h}>{t('سجلي وزنج (مرة بالأسبوع، الصبح على الريق)', 'Log your weight (weekly, in the morning before eating)')}</Text>
        <View style={ui.rowWrap}>
          <Field label={t('وزنج اليوم (كغ)', 'Today’s weight (kg)')} value={kg} onChangeText={setKg} keyboardType="decimal-pad" maxLength={5} />
          <Btn label={t('حفظ', 'Save')} color={K.indigo} onPress={logWeight} style={{ minWidth: 100 }} />
        </View>
        {weights.length ? <Text style={cs.small}>{weights.slice(-6).map(w => `${w.day.slice(5)}: ${w.kg}`).join('  ·  ')}</Text> : null}
        {note ? <Notice tone="info" title={note} /> : null}
      </View>

      <View style={[cs.card, cs.row]}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={cs.h}>{t('تذكيرات مدربي اليومية', 'Daily reminders from my coach')}</Text>
          <Text style={cs.small}>{t('الفطور ٩، المي ١٢:٣٠، الرياضة ٥:٣٠، وسؤال آخر الليل', 'Breakfast 9, water 12:30, workout 5:30, and an evening check-in')}{Platform.OS === 'web' ? t(' (بالموبايل بس)', ' (phone app only)') : ''}</Text>
        </View>
        <Switch value={reminders} onValueChange={toggleReminders} trackColor={{ true: K.indigo, false: '#E3D6DA' }} accessibilityLabel={t('تذكيرات مدربي اليومية', 'Daily reminders from my coach')} />
      </View>

      <ResultView profile={profile} targets={targets} onDiet={d => setProfile({ ...profile, diet: d, seed: profile.seed + 1 })} />

      <Btn kind="soft" label={t('تعديل معلوماتي وقياساتي', 'Edit my information and measurements')} onPress={() => router.push({ pathname: '/coach/info', params: { name: profile.name } })} />
      <Btn kind="ghost" label={t('أبدي الشهر من جديد', 'Start the month again')} onPress={() => setRestart(true)} />
      <Btn kind="ghost" label={t('رجوع لـ Girly Care', 'Back to Girly Care')} onPress={() => router.replace(mode === 'pregnant' ? '/menu' : mode === 'cycle' ? '/cycle' : '/status')} />
    </CoachPage>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: K.lilac, alignItems: 'center', justifyContent: 'center' },
  avatarT: { fontFamily: F.title, fontSize: 24, lineHeight: 34, color: K.white },
  stat: { flexGrow: 1, flexBasis: 90, minWidth: 0, borderRadius: 16, padding: 10, backgroundColor: 'rgba(255,255,255,0.75)', alignItems: 'center' },
  statV: { fontFamily: F.title, fontSize: 20, lineHeight: 30, color: K.ink },
});
