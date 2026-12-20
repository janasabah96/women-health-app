import { PHOTO_CREDITS } from '../nutrition/photos';
import { clearImages } from '../lib/recordImages';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Platform, Pressable, Share, StyleSheet, Switch, Text, View } from 'react-native';
import { Btn, Card, CYCLE_TABS, Dialog, Disclaimer, Field, H2, P, Page } from '../components/ui';
import { findLang } from '../lib/languages';
import { allItems, clearAll, getItem, KEYS, setItem } from '../lib/storage';
import { C, F } from '../lib/theme';
import { tr } from '../lib/i18n';
import { backupNow, deleteAccount, getEmail, signOut } from '../lib/account';

/** «حسابي»: name, account (email), what to follow, language, voice, and the user's data (export or delete). */
export default function Settings() {
  const [name, setName] = useState('');
  const [saved, setSaved] = useState('');
  const [lang, setLang] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [credits, setCredits] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [sources, setSources] = useState(false);
  const [note, setNote] = useState('');
  const [email, setEmail] = useState<string | null>(null);
  const [confirmAcc, setConfirmAcc] = useState(false);
  const [accNote, setAccNote] = useState('');

  useEffect(() => {
    Promise.all([getItem(KEYS.name), getItem(KEYS.lang), getItem(KEYS.muted)]).then(([n, l, m]) => {
      setName(n || ''); setSaved(n || ''); setLang(l); setMuted(m === '1');
    });
    getEmail().then(setEmail);
  }, []);

  const saveName = async () => { await setItem(KEYS.name, name.trim()); setSaved(name.trim()); };
  const exportData = async () => {
    const text = JSON.stringify(await allItems(), null, 2);
    if (Platform.OS === 'web') {
      const blob = new Blob([text], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'girlycare-data.json';
      a.click();
      setNote(tr('نزّلنا ملف بياناتكِ 💜', 'Your data file is downloaded 💜'));
    } else {
      await Share.share({ message: text, title: tr('بياناتي', 'My data') });
    }
  };
  // this device only: her account keeps its copy, and signing in again brings it back
  const wipe = async () => { await signOut(); await clearAll(); await clearImages(); setConfirm(false); router.replace('/'); };
  const out = async () => { await signOut(); await clearAll(); await clearImages(); router.replace('/'); };
  const removeAccount = async () => {
    setAccNote('');
    if (!(await deleteAccount())) { setAccNote(tr('ماكو اتصال، جربي بعد شوية', 'No connection, try again shortly')); return; }
    await clearAll(); await clearImages(); setConfirmAcc(false); router.replace('/');
  };
  const syncNow = async () => setAccNote((await backupNow()) ? tr('انحفظت بحسابكِ ✓', 'Saved to your account ✓') : tr('ماكو اتصال، جربي بعد شوية', 'No connection, try again shortly'));

  return (
    <Page title={tr('حسابي', 'My account')} back="/cycle" tabs={CYCLE_TABS} active="me"
      overlay={confirmAcc ? (
        <Dialog onDismiss={() => setConfirmAcc(false)}>
          <H2>{tr('حذف حسابي؟', 'Delete my account?')}</H2>
          <P>{tr('راح ينحذف حسابكِ وكل بياناتكِ المحفوظة بيه وبهذا الجهاز، والاشتراك المدفوع هم. ما نگدر نرجّعها بعدين.', 'Your account, everything saved in it and on this device, and any paid subscription will be deleted. It can\'t be brought back.')}</P>
          {accNote ? <P center color="#C2546A">{accNote}</P> : null}
          <Btn kind="danger" label={tr('نعم، احذفي حسابي', 'Yes, delete my account')} onPress={removeAccount} />
          <Btn kind="ghost" label={tr('رجوع', 'Back')} onPress={() => setConfirmAcc(false)} />
        </Dialog>
      ) : confirm ? (
        <Dialog onDismiss={() => setConfirm(false)}>
          <H2>{tr('حذف كل بياناتي؟', 'Delete all my data?')}</H2>
          <P>{tr('راح ينمسح كل شي محفوظ بهذا الجهاز. نسخة حسابكِ تبقى، وترجع إذا دخلتي بنفس الإيميل. حتى تنحذف من كل مكان استعملي «حذف حسابي».', 'Everything saved on this device will be erased. Your account keeps its copy, which comes back when you sign in with the same email. To erase it everywhere, use “Delete my account”.')}</P>
          <Btn kind="danger" label={tr('نعم، احذفي كل شي', 'Yes, delete everything')} onPress={wipe} />
          <Btn kind="ghost" label={tr('رجوع', 'Back')} onPress={() => setConfirm(false)} />
        </Dialog>
      ) : undefined}>
      <Card>
        <H2>{tr('اسمكِ', 'Your name')}</H2>
        <Field label={tr('الاسم اللي نناديكِ بيه', 'The name we call you')} value={name} onChangeText={setName} maxLength={24} />
        <Btn kind="soft" label={saved === name.trim() ? tr('محفوظ ✓', 'Saved ✓') : tr('حفظ الاسم', 'Save name')} disabled={saved === name.trim()} onPress={saveName} />
      </Card>

      <Card>
        <H2>{tr('حسابي', 'My account')}</H2>
        <P color={C.muted}>{email ? tr(`داخلة بإيميل: ${email}`, `Signed in as: ${email}`) : tr('معلوماتكِ هسه على هذا الجهاز بس.', 'Your information is on this device only for now.')}</P>
        <P size={12} color={C.muted}>{email ? tr('بياناتكِ تنحفظ بحسابكِ تلقائياً، فإذا غيّرتي الموبايل ادخلي بنفس الإيميل وترجع كلها ويا اشتراككِ.', 'Your data is saved to your account automatically: on a new phone, sign in with the same email and everything comes back with your subscription.') : tr('اختياري: ضيفي إيميل حتى تنحفظ معلوماتكِ واشتراككِ في حال ضاع الموبايل أو انمسح التطبيق أو غيّرتي الجهاز.', 'Optional: add an email to keep your information and subscription in case you lose your phone, delete the app or change device.')}</P>
        {email ? <Btn kind="soft" label={tr('احفظي بحسابي هسه', 'Save to my account now')} onPress={syncNow} /> : null}
        {accNote && !confirmAcc ? <P center color="#2F5F50">{accNote}</P> : null}
        {email ? <Btn kind="ghost" label={tr('تسجيل خروج', 'Sign out')} onPress={out} /> : <Btn kind="soft" label={tr('احفظي معلوماتي بإيميل', 'Save my information with an email')} onPress={() => router.push('/account')} />}
        {email ? <Btn kind="ghost" color="#C2546A" label={tr('حذف حسابي', 'Delete my account')} onPress={() => { setAccNote(''); setConfirmAcc(true); }} /> : null}
      </Card>

      <Card>
        <H2>{tr('وضع المتابعة', 'Tracking mode')}</H2>
        <View style={styles.modes}>
          {([['/cycle', tr('الدورة', 'Cycle')], ['/pregnancy', tr('الحمل', 'Pregnancy')], ['/postpartum', tr('بعد الولادة', 'After birth')]] as const).map(([href, l]) => (
            <Pressable key={href} onPress={() => { setItem(KEYS.mode, href === '/cycle' ? 'cycle' : href === '/pregnancy' ? 'pregnant' : 'postpartum'); router.replace(href); }} accessibilityRole="button" style={styles.mode}><Text style={styles.modeText}>{l}</Text></Pressable>
          ))}
        </View>
      </Card>

      <Card>
        <Pressable onPress={() => router.push({ pathname: '/', params: { lang: '1' } })} accessibilityRole="button" style={styles.row}>
          <Text style={styles.rowText}>{tr('اللغة', 'Language')}</Text>
          <Text style={styles.rowSub}>{findLang(lang).name}</Text>
        </Pressable>
        <View style={styles.row}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.rowText}>{tr('صوت الترحيب', 'Welcome voice')}</Text>
            <Text style={styles.rowSub}>{tr('الأفاتار يحچي أول ما تفتحين الترحيب', 'The avatar speaks when the welcome opens')}</Text>
          </View>
          <Switch value={!muted} onValueChange={v => { setMuted(!v); setItem(KEYS.muted, v ? '0' : '1'); }} accessibilityLabel={tr('صوت الترحيب', 'Welcome voice')} trackColor={{ true: '#8D7CC4', false: '#D9D2E3' }} />
        </View>
      </Card>

      <Card>
        <H2>{tr('بياناتي', 'My data')}</H2>
        <P color={C.muted}>{tr('معلوماتكِ محفوظة على جهازكِ ونسخة منها بحسابكِ بس، وما نشاركها ويا أي أحد.', 'Your information is kept on your device with a copy in your account only, and we never share it with anyone.')}</P>
        <Btn kind="soft" label={tr('تصدير كل بياناتي', 'Export all my data')} onPress={exportData} />
        {note ? <P center color="#2F5F50">{note}</P> : null}
        <Btn kind="ghost" color="#C2546A" label={tr('حذف كل بياناتي من هذا الجهاز', 'Delete all my data from this device')} onPress={() => setConfirm(true)} />
      </Card>
      <Disclaimer />
      <Pressable onPress={() => setPrivacy(v => !v)} accessibilityRole="button" accessibilityState={{ expanded: privacy }} style={{ alignSelf: 'center', padding: 8 }}>
        <Text style={styles.rowSub}>{tr('سياسة الخصوصية', 'Privacy policy')} {privacy ? '▴' : '▾'}</Text>
      </Pressable>
      {privacy ? (
        <Card>
          <H2>{tr('سياسة الخصوصية', 'Privacy policy')}</H2>
          {PRIVACY.map((p, i) => <P key={i} size={13}>{p}</P>)}
        </Card>
      ) : null}
      <Pressable onPress={() => setSources(v => !v)} accessibilityRole="button" accessibilityState={{ expanded: sources }} style={{ alignSelf: 'center', padding: 8 }}>
        <Text style={styles.rowSub}>{tr('المصادر الطبية', 'Medical sources')} {sources ? '▴' : '▾'}</Text>
      </Pressable>
      {sources ? (
        <Card>
          <H2>{tr('المصادر الطبية', 'Medical sources')}</H2>
          <P size={13}>{tr('معلومات التطبيق ونصائح «اسأليني» والخطة الغذائية مكتوبة اعتماداً على إرشادات هاي الجهات، وتنراجع بشكل دوري:', 'The app\'s information, the “Ask me” advice and the nutrition plan are written from the guidance of these organisations, and are reviewed regularly:')}</P>
          {SOURCES.map(([n, u]) => (
            <Text key={u} style={styles.source} accessibilityRole="link" onPress={() => Linking.openURL(u)}>• {n}</Text>
          ))}
          <P size={12.5} color={C.muted}>{tr('التطبيق ما يشخّص وما يوصف أدوية. أي عرَض يقلقكِ راجعي طبيبتكِ، وبالحالات الطارئة روحي للمستشفى مباشرة.', 'The app does not diagnose or prescribe. See your doctor about any symptom that worries you, and in an emergency go straight to hospital.')}</P>
        </Card>
      ) : null}
      <Pressable onPress={() => setCredits(v => !v)} accessibilityRole="button" accessibilityState={{ expanded: credits }} style={{ alignSelf: 'center', padding: 8 }}>
        <Text style={styles.rowSub}>{tr('حقوق الصور', 'Image credits')} {credits ? '▴' : '▾'}</Text>
      </Pressable>
      {credits ? PHOTO_CREDITS.map(c => (
        <Text key={c.page} style={styles.credit} accessibilityRole="link" onPress={() => Linking.openURL(c.page)}>
          {c.title.replace(/\.(jpe?g|png|webp)$/i, '')} — {c.artist} · {c.license}
        </Text>
      )) : null}
    </Page>
  );
}

const PRIVACY = [
  tr('تدخلين لـ Girly Care بإيميل ورمز سري. نحفظ إيميلكِ ورمزكِ السري (مشفّر) ونسخة من بياناتكِ بحسابكِ، حتى ترجع إذا غيّرتي أو مسحتي الموبايل.', 'You sign in to Girly Care with an email and password. We keep your email, your password (hashed) and a copy of your data in your account, so it comes back if you change or wipe your phone.'),
  tr('اللي تكتبينه (الاسم، الدورة، الحمل، القياسات والملاحظات) ينحفظ على جهازكِ ونسخة منه بحسابكِ على سيرفرنا الآمن (Cloudflare). صور الملف الطبي تبقى على جهازكِ بس.', 'What you enter (name, cycle, pregnancy, measurements and notes) is stored on your device with a copy in your account on our secure server (Cloudflare). Medical-file photos stay on your device only.'),
  tr('ما نستخدم إعلانات، وما نتتبّعكِ، وما نبيع أو نشارك أي بيانات ويا أي جهة.', 'There are no ads, no tracking, and no data is sold or shared with anyone.'),
  tr('الكاميرا والصور تنطلب بس لمّا تضيفين صورة للملف الطبي، والصورة تبقى داخل التطبيق.', 'The camera and photos are only requested when you add a picture to your medical file, and the picture stays inside the app.'),
  tr('تگدرين تصدّرين بياناتكِ بأي وقت، وتحذفين حسابكِ وكل نسخته من «حذف حسابي» بهاي الصفحة.', 'You can export your data at any time, and delete your account with its whole copy from “Delete my account” on this page.'),
  tr('لأي سؤال راسلينا عن طريق موقعنا girlycare.vorqia.net', 'For any question, contact us through our website girlycare.vorqia.net'),
];
const SOURCES: [string, string][] = [
  ['World Health Organization (WHO)', 'https://www.who.int/health-topics/maternal-health'],
  ['NICE – National Institute for Health and Care Excellence', 'https://www.nice.org.uk/guidance/conditions-and-diseases/fertility-pregnancy-and-childbirth'],
  ['NHS – Pregnancy and baby', 'https://www.nhs.uk/pregnancy/'],
  ['RCOG – Royal College of Obstetricians and Gynaecologists', 'https://www.rcog.org.uk/for-the-public/'],
  ['ACOG – American College of Obstetricians and Gynecologists', 'https://www.acog.org/womens-health'],
  ['UNICEF – Breastfeeding', 'https://www.unicef.org/nutrition/breastfeeding'],
  ['American Academy of Pediatrics (AAP)', 'https://www.healthychildren.org/'],
  ['CDC – Pregnancy', 'https://www.cdc.gov/pregnancy/'],
];

const styles = StyleSheet.create({
  source: { fontFamily: F.body, fontSize: 13, lineHeight: 24, color: C.plum, textAlign: 'left', writingDirection: 'ltr', textDecorationLine: 'underline' },
  credit: { fontFamily: F.body, fontSize: 10.5, lineHeight: 16, color: C.muted, textAlign: 'left', writingDirection: 'ltr' },
  modes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  mode: { flexGrow: 1, minHeight: 48, borderRadius: 24, backgroundColor: '#EEE8F8', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  modeText: { fontFamily: F.bodySemi, fontSize: 14, color: C.plum },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, borderBottomWidth: 1, borderBottomColor: '#F2ECF7' },
  rowText: { flex: 1, fontFamily: F.bodyMedium, fontSize: 14.5, color: C.ink },
  rowSub: { fontFamily: F.body, fontSize: 12, color: C.muted },
});
