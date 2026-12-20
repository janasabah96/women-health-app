import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { Bullets, Btn, Card, H2, Notice, P, Page } from '../components/ui';
import { DATA, useStored } from '../lib/store';
import { PAID, Sub, subActive } from '../lib/sub';
import { C, F } from '../lib/theme';
import { tr } from '../lib/i18n';
import { authHeader, getEmail } from '../lib/account';

/**
 * The «غذائي» offer: a free week with the plan and «اسأليني», then $10 a year for the nutrition plan and «اسأليني» together.
 * No payment is taken in the app yet: the button says so plainly instead of pretending to charge.
 */
export default function Subscribe() {
  const [start, setStart] = useStored<number>('trialWeekStart', 0);
  const [sub, setSub] = useStored<Sub | null>(DATA.sub, null);
  const [pending, setPending] = useStored<string>('payRef', '');
  const [msg, setMsg] = useState<null | { tone: 'info' | 'note'; title: string; body?: string }>(null);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const active = subActive(sub) && sub?.plan !== 'free';
  const [acc, setAcc] = useState<string | null>('');
  useEffect(() => { getEmail().then(setAcc); }, []);

  // WAYL sends her back here with ?referenceId=…; a saved pending code is checked too (and «رمز الاشتراك» on another device)
  const check = async (ref: string, quiet = false) => {
    ref = ref.trim().toUpperCase();
    if (!/^GC-[A-Z0-9-]{6,40}$/.test(ref)) { if (!quiet) setMsg({ tone: 'note', title: tr('الرمز غير صحيح', 'That code is not valid') }); return; }
    setBusy(true);
    try {
      const r = await fetch('/api/pay/' + ref, { headers: await authHeader() });
      const d = await r.json();
      if (d.paid) {
        setSub({ plan: 'year', since: d.since || new Date().toISOString(), ref });
        setPending('');
        setMsg({ tone: 'info', title: tr('تم الاشتراك 💜', 'You\'re subscribed 💜'), body: tr(`اشتراككِ فعّال لمدة سنة ومربوط بحسابكِ، فيشتغل على أي جهاز تدخلين بيه بنفس الإيميل. رمز الاشتراك: ${ref}`, `Your subscription is active for a year and linked to your account, so it works on any device you sign in to with the same email. Code: ${ref}`) });
      } else if (!quiet) {
        setMsg({ tone: 'note', title: tr('الدفع ما اكتمل بعد', 'The payment isn\'t complete yet'), body: tr('إذا دفعتِ هسه، انتظري دقيقة وجربي مرة ثانية.', 'If you just paid, wait a minute and try again.') });
      }
    } catch { if (!quiet) setMsg({ tone: 'note', title: tr('تعذّر الاتصال، جربي بعد شوية', 'Couldn\'t connect, try again shortly') }); }
    setBusy(false);
  };
  useEffect(() => {
    if (!PAID || typeof window === 'undefined') return;
    const ref = new URLSearchParams(window.location.search).get('referenceId');
    if (ref) check(ref);
    else if (pending) check(pending, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  const pay = async () => {
    setBusy(true); setMsg(null);
    try {
      const r = await fetch('/api/pay', { method: 'POST', headers: await authHeader() });
      const d = await r.json();
      if (r.ok && d.url) { setPending(d.ref); window.location.href = d.url; return; }
      setMsg({ tone: 'info', title: tr('الدفع راح يتفعّل قريباً', 'Payment is coming soon'), body: tr('هسه تگدرين تستعملين الأسبوع المجاني.', 'For now you can use the free week.') });
    } catch { setMsg({ tone: 'note', title: tr('تعذّر الاتصال، جربي بعد شوية', 'Couldn\'t connect, try again shortly') }); }
    setBusy(false);
  };
  const startTrial = () => { if (!start) setStart(Date.now()); router.replace('/nutrition-plan'); };

  return (
    <Page title={tr('خطة غذائي', 'My nutrition plan')} back="/nutrition">
      <Card tone="#F4EFFB">
        <H2>{tr('تغذية جيدة ومفيدة لكِ ولطفلكِ', 'Good, nourishing food for you and your baby')}</H2>
        <P color={C.muted}>{tr('كل اللي تحتاجينه حتى تاكلين صح طول الحمل والرضاعة', 'Everything you need to eat well through pregnancy and breastfeeding')}</P>
        <Bullets items={[
          tr('خطة وجبات يومية بأكل عربي مألوف ومتنوّع وبديل لكل وجبة', 'A daily meal plan with familiar, varied dishes and a swap for every meal'),
          tr('حساب البروتين والكربوهيدرات والدهون والسعرات حسب احتياجكِ وحالتكِ الصحية', 'Protein, carbs, fat and calories worked out for your needs and health'),
          tr('متابعة زيادة وزن صحية أثناء الحمل', 'Tracking healthy weight gain in pregnancy'),
          tr('«اسأليني» لأسئلتكِ أثناء الحمل وبعد الولادة', '“Ask me” for your questions in pregnancy and after birth'),
          tr('خطة للرضاعة وما بعد الولادة', 'A plan for breastfeeding and after birth'),
        ]} />
      </Card>

      <Card>
        <View style={styles.price}>
          <View style={{ flex: 1 }}><Text style={styles.pTitle}>{tr('أسبوع تجربة', 'Trial week')}</Text><Text style={styles.pSub}>{tr('غذائي + اسأليني', 'My food + Ask me')}</Text></View>
          <Text style={styles.pVal}>{tr('مجاناً', 'Free')}</Text>
        </View>
        <View style={styles.price}>
          <View style={{ flex: 1 }}><Text style={styles.pTitle}>{tr('اشتراك سنوي', 'Yearly subscription')}</Text><Text style={styles.pSub}>{tr('غذائي + اسأليني', 'My food + Ask me')}</Text></View>
          <Text style={styles.pVal}>{tr('10 دولار بالسنة', '$10 / year')}</Text>
        </View>
      </Card>

      <Notice tone="note" title={tr('ملاحظة: الـ 10 دولار تشمل اشتراك سنة كاملة بـ«غذائي» (الخطة الغذائية) و«اسأليني» سوا.', 'Note: the $10 covers a full year of both “My food” (the nutrition plan) and “Ask me”.')} />

      <Btn label={start ? tr('كمّلي أسبوعكِ المجاني', 'Continue your free week') : tr('جرّبي أسبوع مجاني', 'Try a free week')} onPress={startTrial} />
      {active ? (
        <Notice tone="info" title={tr('اشتراككِ فعّال 💜', 'Your subscription is active 💜')} body={tr(`رمز اشتراككِ: ${sub?.ref ?? ''}`, `Your code: ${sub?.ref ?? ''}`)} />
      ) : PAID && Platform.OS === 'web' ? (
        <>
          <Btn kind="ghost" label={busy ? tr('لحظة…', 'One moment…') : tr('اشتركي بـ 10 دولار للسنة (WAYL)', 'Subscribe for $10 a year (WAYL)')} onPress={busy ? () => {} : pay} />
          <P center size={12} color={C.muted}>{tr('الدفع آمن عن طريق WAYL: بطاقة، زين كاش، كي كارد وغيرها. ينحسب بالدينار العراقي.', 'Secure payment through WAYL: card, ZainCash, Qi Card and more. Charged in Iraqi dinars.')}</P>
          <View style={styles.restore}>
            <TextInput value={code} onChangeText={setCode} placeholder={tr('عندكِ رمز اشتراك؟ GC-…', 'Have a code? GC-…')} autoCapitalize="characters" style={styles.input} placeholderTextColor={C.muted} />
            <Btn kind="ghost" label={tr('تفعيل', 'Activate')} onPress={() => check(code)} />
          </View>
        </>
      ) : null}
      {msg ? <Notice tone={msg.tone} title={msg.title} body={msg.body} /> : null}
      {PAID && acc === null ? (
        <>
          <Notice tone="note" title={tr('احفظي اشتراككِ بإيميل', 'Keep your subscription with an email')} body={tr('حتى يبقى اشتراككِ وياكِ إذا ضاع الموبايل أو غيّرتي الجهاز (اختياري).', 'So your subscription stays with you if you lose or change your phone (optional).')} />
          <Btn kind="soft" label={tr('ضيفي إيميل', 'Add an email')} onPress={() => router.push('/account')} />
        </>
      ) : null}
      <P center size={12} color={C.muted}>{tr('الأسبوع المجاني ما يحتاج بطاقة، وما ينسحب منكِ أي مبلغ تلقائياً.', 'The free week needs no card, and nothing is ever charged automatically.')}</P>
    </Page>
  );
}

const styles = StyleSheet.create({
  price: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, borderBottomWidth: 1, borderBottomColor: '#F2ECF7' },
  pTitle: { fontFamily: F.bodySemi, fontSize: 14.5, color: C.ink },
  pSub: { fontFamily: F.body, fontSize: 12, color: C.muted },
  restore: { gap: 8 },
  input: { borderWidth: 1, borderColor: '#E6DDF1', borderRadius: 14, paddingHorizontal: 14, minHeight: 48, fontFamily: F.body, fontSize: 14, color: C.ink, backgroundColor: '#fff', textAlign: 'center' },
  pVal: { fontFamily: F.titleBold, fontSize: 20, color: '#3E8C7A' },
});
