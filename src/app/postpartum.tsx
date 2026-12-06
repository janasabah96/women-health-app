import { router, useLocalSearchParams } from 'expo-router';
import { type ReactNode, useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Bullets, Btn, Card, Chips, Dialog, H2, Icon, ICON, Notice, P, Page } from '../components/ui';
import { MonthCalendar } from '../components/MonthCalendar';
import { AR_MONTHS, fromKey, toKey } from '../lib/cycle';
import { startNoise, stopNoise } from '../lib/noise';
import { getItem, KEYS, setItem } from '../lib/storage';
import { DATA, useStored } from '../lib/store';
import { C, F } from '../lib/theme';

type Baby = { name: string; sex: 'm' | 'f'; date: string };
const DAY = 864e5;
const MOODS = ['ممتازة', 'جيدة', 'متعبة', 'حزينة', 'قلقة'];
const TIPS = [
  'كوب ماي ويه كل رضعة، جسمكِ يحتاجه 💧',
  'شوربة عدس دافية تنطيكِ حديد وراحة.',
  'تمرتين ويه الفطور، طاقة لطيفة لصباحكِ.',
  'خلي سناك صغير جنبكِ وقت الرضاعة: مكسرات أو فاكهة.',
  'بيضة مسلوقة، بروتين سهل يساعد جسمكِ يتعافى.',
  'لبن أو حليب باليوم، كالسيوم إلكِ ولعظامكِ.',
  'خضرة ورقية بوجبتكِ، مثل السبانخ، تعوّض الحديد.',
  'كلي على مهلكِ، حتى لو وجبة صغيرة، المهم لا تفوّتيها.',
  'الشوفان بالصبح يشبعكِ ويريح معدتكِ.',
  'فاكهة ملونة باليوم، فيتامينات تساعد على شفاء الجروح 🍊',
];
const NOISES = ['صوت المطر 🌧️', 'أمواج البحر 🌊', 'صوت المروحة', 'نبض القلب 💗', 'شششش الهادئة'];

const dw = (n: number) => (n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? `${n} أيام` : `${n} يوم`);
const ww = (n: number) => (n === 1 ? 'أسبوع' : n === 2 ? 'أسبوعين' : n <= 10 ? `${n} أسابيع` : `${n} أسبوع`);
const mw = (n: number) => (n === 1 ? 'شهر' : n === 2 ? 'شهرين' : n <= 10 ? `${n} أشهر` : `${n} شهر`);

/** After birth: the baby's real age and tips by age, the mother's mood, feeds today, safe sleep, warning signs. */
export default function Postpartum() {
  const params = useLocalSearchParams<{ ask?: string }>();
  const [baby, setBaby, loaded] = useStored<Baby | null>(DATA.baby, null);
  const [feeds, setFeeds] = useStored<number[]>(DATA.feeds, []);
  const [mood, setMood] = useStored<{ day: string; i: number } | null>(DATA.mood, null);
  const [mom, setMom] = useState('');
  const [asking, setAsking] = useState(false);
  const [noise, setNoise] = useState(-1);
  const [now, setNow] = useState(Date.now());

  useEffect(() => { getItem(KEYS.name).then(n => setMom((n || '').trim())); }, []);
  useEffect(() => { if (loaded && (params.ask === '1' || !baby)) setAsking(true); }, [loaded]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60000); return () => { clearInterval(t); stopNoise(); }; }, []);

  const todayD = new Date(now);
  const todayKey = toKey(todayD);
  const since = (k: string) => Math.round((Date.UTC(todayD.getFullYear(), todayD.getMonth(), todayD.getDate()) - (d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))(fromKey(k))) / DAY);

  const page = (body: ReactNode) => (
    <Page title={baby ? `مبروك يا ${mom || 'حبيبتي'}!` : 'بعد الولادة'} back="/menu"
      right={<Pressable onPress={() => router.push('/settings')} accessibilityRole="button" accessibilityLabel="الإعدادات" style={styles.round}><Icon d={ICON.settings} size={20} /></Pressable>}
      overlay={asking ? <BabyForm initial={baby} todayKey={todayKey} since={since} onCancel={baby ? () => setAsking(false) : undefined}
        onSave={b => { setBaby(b); setItem(KEYS.mode, 'postpartum'); setAsking(false); }} /> : undefined}>
      {body}
    </Page>
  );
  if (!baby) return page(<P center color={C.muted}>خبّرينا عن طفلكِ حتى نتابع عمره ونصائحه 💚</P>);

  const bn = baby.name || 'طفلكِ', girl = baby.sex === 'f';
  const g = (m: string, f: string) => (girl ? f : m);
  const age = Math.max(0, since(baby.date));
  const bd = fromKey(baby.date);
  let months = (todayD.getFullYear() - bd.getFullYear()) * 12 + todayD.getMonth() - bd.getMonth();
  if (todayD.getDate() < bd.getDate()) months--;
  const A = g('عمره ', 'عمرها ');
  const ageLabel = age === 0 ? g('وُلد اليوم', 'وُلدت اليوم') : age < 14 ? A + dw(age) : age < 61 ? A + ww(Math.floor(age / 7)) : A + mw(months);
  const BT: [string, string] = age < 7 ? [`أول أيام ${bn}`, g(`${bn} ينام أغلب اليوم ويصحى حتى يرضع. حضنه جلد لجلد يهدّيه ويقوّي الرضاعة 💚`, `${bn} تنام أغلب اليوم وتصحى حتى ترضع. حضنها جلد لجلد يهدّيها ويقوّي الرضاعة 💚`)]
    : age < 14 ? ['السرّة', 'الحبل السري يجف ويسقط غالباً بأول أسبوعين. خليه نظيف وناشف، وراجعي إذا شفتي احمرار أو ريحة.']
    : age < 42 ? ['البكاء طبيعي', g(`ممكن يزيد بكاء ${bn} بهالأسابيع، وهذا شائع. الحضن والهز الهادئ يريحونه، وأنتِ هم ارتاحي.`, `ممكن يزيد بكاء ${bn} بهالأسابيع، وهذا شائع. الحضن والهز الهادئ يريحونها، وأنتِ هم ارتاحي.`)]
    : age < 61 ? ['أول ابتسامة 😊', g(`بهالعمر ممكن تشوفين أول ابتسامة من ${bn}. احچي وياه وابتسمي، يتعلم منكِ. ولا تنسين مواعيد فحصه وتطعيماته.`, `بهالعمر ممكن تشوفين أول ابتسامة من ${bn}. احچي وياها وابتسمي، تتعلم منكِ. ولا تنسين مواعيد فحصها وتطعيماتها.`)]
    : months < 4 ? ['وقت البطن', g(`خلي ${bn} على بطنه دقايق قليلة وهو صاحي وتحت عينكِ، يقوّي رقبته وظهره.`, `خلي ${bn} على بطنها دقايق قليلة وهي صاحية وتحت عينكِ، يقوّي رقبتها وظهرها.`)]
    : months < 6 ? ['يمسك ويضحك', g(`${bn} يبدأ يمسك الأشياء ويضحك بصوت. الرضاعة تكفيه لحد ما طبيبته تقرر وقت الأكل.`, `${bn} تبدأ تمسك الأشياء وتضحك بصوت. الرضاعة تكفيها لحد ما طبيبتها تقرر وقت الأكل.`)]
    : ['أول أكلة', g(`صار وقت تعرّفين ${bn} على أكل مهروس ناعم، بعد ما تتأكدين ويا طبيبته. شوية شوية وبصبر 💚`, `صار وقت تعرّفين ${bn} على أكل مهروس ناعم، بعد ما تتأكدين ويا طبيبتها. شوية شوية وبصبر 💚`)];
  const sleep = [
    g(`نوّمي ${bn} على ظهره، على فرشة مستوية وثابتة، وراسه مايل على أحد الجانبين لتجنّب خطر الاختناق إذا رجّع. بدّلي الجانب كل مرة، وبدون مخدة أو أداة تثبّت راسه.`, `نوّمي ${bn} على ظهرها، على فرشة مستوية وثابتة، وراسها مايل على أحد الجانبين لتجنّب خطر الاختناق إذا رجّعت. بدّلي الجانب كل مرة، وبدون مخدة أو أداة تثبّت راسها.`),
    g('خلي سريره بغرفتكِ، بدون مخدات أو ألعاب أو أغطية ثقيلة.', 'خلي سريرها بغرفتكِ، بدون مخدات أو ألعاب أو أغطية ثقيلة.'),
    g('لا تدفّيه زيادة؛ قطعة ملابس وحدة أكثر منكِ تكفي.', 'لا تدفّيها زيادة؛ قطعة ملابس وحدة أكثر منكِ تكفي.'),
    g('بالنهار ضوء وحركة، وبالليل إضاءة خافتة وهدوء، حتى يتعلم الفرق.', 'بالنهار ضوء وحركة، وبالليل إضاءة خافتة وهدوء، حتى تتعلم الفرق.'),
    months < 4 ? 'بهالعمر الطفل ينام تقريباً 14–17 ساعة باليوم، بفترات قصيرة.' : 'بهالعمر الطفل ينام تقريباً 12–15 ساعة باليوم، بين الليل والقيلولات.',
  ];

  const todays = feeds.filter(t => toKey(new Date(t)) === todayKey);
  const last = todays.length ? todays[todays.length - 1] : null;
  const mins = last ? Math.round((now - last) / 60000) : 0;
  const lastText = !last ? '' : mins < 1 ? 'هسه' : mins < 60 ? `قبل ${mins} د` : `قبل ${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')} س`;
  const moodToday = mood?.day === todayKey ? mood.i : -1;
  const webAudio = Platform.OS === 'web';

  return page(
    <>
      <Text style={styles.day}>{age === 0 ? 'يوم الولادة 💚' : `اليوم ${age} بعد الولادة`}</Text>
      <View style={styles.babyRow}>
        <Text style={styles.babyText}>{bn} · {ageLabel} · {bd.getDate()} {AR_MONTHS[bd.getMonth()]}</Text>
        <Btn kind="soft" label="تعديل" onPress={() => setAsking(true)} />
      </View>

      <Card tone="#EEF6F2">
        <H2 color="#2F5E4E">👶 {BT[0]}</H2>
        <P color="#2F5E4E">{BT[1]}</P>
      </Card>

      <Card>
        <H2>كيف حالكِ النفسية اليوم؟</H2>
        <Chips options={MOODS.map((l, i) => [String(i), l] as [string, string])} value={String(moodToday)} onChange={k => setMood({ day: todayKey, i: Number(k) })} />
        {moodToday >= 3 ? (
          <Notice tone="note" title="مشاعركِ مهمة 💜" body="مشاعر الحزن والبكاء شائعة بأول أسبوعين. إذا استمرت أكثر من أسبوعين أو صارت ثقيلة، احچي ويا طبيبتكِ؛ هذا قوة مو ضعف." />
        ) : null}
      </Card>

      <Card tone="#FFF7E6">
        <H2 color="#8A5A12">🥣 نصيحة اليوم</H2>
        <P color="#8A5A12">{TIPS[Math.floor(now / DAY) % TIPS.length]}</P>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <H2>رضعات {bn} اليوم</H2>
            <P size={12.5} color={C.muted}>{todays.length >= 8 ? 'أحسنتِ، ماشية زين 💚' : 'اضغطي + بعد كل رضعة'}</P>
          </View>
          <Pressable onPress={() => setFeeds(f => { const i = f.lastIndexOf(last as number); return last ? f.filter((_, k) => k !== i) : f; })} disabled={!last} accessibilityRole="button" accessibilityLabel="نقص رضعة" style={[styles.step, !last && { opacity: 0.4 }]}><Text style={styles.sign}>−</Text></Pressable>
          <Text style={styles.feedN} accessibilityLiveRegion="polite">{todays.length}</Text>
          <Pressable onPress={() => { const t = Date.now(); setNow(t); setFeeds(f => [...f.filter(x => t - x < 7 * DAY), t]); }} accessibilityRole="button" accessibilityLabel="أضيفي رضعة" style={[styles.step, { backgroundColor: '#7FB8A2' }]}><Text style={[styles.sign, { color: C.white }]}>+</Text></Pressable>
        </View>
        <View style={styles.dots}>{Array.from({ length: 12 }, (_, i) => <View key={i} style={[styles.dot, { backgroundColor: i < todays.length ? '#7FB8A2' : '#E2EFE8' }]} />)}</View>
        <P size={12} color={C.muted}>{last ? `آخر رضعة ${lastText} · ` : ''}حديث الولادة يرضع عادةً 8–12 مرة باليوم</P>
      </Card>

      <Card>
        <H2>🌙 نوم {bn}</H2>
        <Bullets items={sleep} />
        {webAudio ? (
          <>
            <Text style={styles.label}>الضوضاء البيضاء 🎧</Text>
            <View style={styles.noises}>
              {NOISES.map((l, i) => {
                const on = noise === i;
                return (
                  <Pressable key={i} accessibilityRole="button" accessibilityState={{ selected: on }}
                    onPress={() => { if (on) { stopNoise(); setNoise(-1); } else { startNoise(i, () => setNoise(-1)); setNoise(i); } }}
                    style={[styles.noise, on && { backgroundColor: '#DDEFE7', borderColor: '#5E9682' }]}>
                    <Text style={styles.noiseText}>{on ? '⏸ ' : '▶ '}{l}</Text>
                  </Pressable>
                );
              })}
            </View>
            <P size={12} color={C.muted}>اضغطي على الصوت يشتغل، واضغطي مرة ثانية يوقف. يوقف لحاله بعد 30 دقيقة. خلي الصوت واطي والتلفون بعيد عن {g('سريره', 'سريرها')}.</P>
          </>
        ) : null}
      </Card>

      <Card>
        <H2>مراجعة النفاس</H2>
        <P>راجعي طبيبتكِ بعد الولادة بـ 6–8 أسابيع، حتى لو تحسين نفسكِ زينة. نزف النفاس يخف تدريجياً خلال أسابيع.</P>
      </Card>

      <View style={styles.urgent} accessibilityRole="alert">
        <Text style={styles.urgentTitle}>اطلبي مساعدة عاجلة إذا لاحظتِ:</Text>
        <Bullets color="#8E2236" items={['نزف غزير (فوطة كل ساعة)', 'حرارة 38° فأكثر', 'ألم أو تورّم بربلة الساق', 'ألم صدر أو ضيق نفس', 'صداع شديد ويّا زغللة', 'أفكار بإيذاء نفسكِ أو طفلكِ']} />
      </View>
    </>,
  );
}

function BabyForm({ initial, todayKey, since, onSave, onCancel }: {
  initial: Baby | null; todayKey: string; since: (k: string) => number; onSave: (b: Baby) => void; onCancel?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [sex, setSex] = useState<'m' | 'f'>(initial?.sex ?? 'f');
  const [date, setDate] = useState(initial?.date ?? todayKey);
  const d0 = fromKey(date);
  const [ym, setYm] = useState({ y: d0.getFullYear(), m: d0.getMonth() });
  const t = fromKey(todayKey);
  const minKey = toKey(new Date(t.getFullYear(), t.getMonth(), t.getDate() - 730));
  const days = since(date);
  const err = days < 0 ? 'التاريخ لازم يكون اليوم أو قبله' : days > 730 ? 'التاريخ بعيد هواي، تأكدي منه' : '';
  const ok = !!name.trim() && !err;
  return (
    <Dialog onDismiss={onCancel}>
      <Text style={{ fontSize: 34, textAlign: 'center' }}>🎉</Text>
      <H2>ألف مبروك! نوّرتِ الدنيا</H2>
      <P color={C.muted}>خبّرينا عن طفلكِ حتى نتابع عمره ونصائحه</P>
      <Text style={styles.label}>اسم الطفل</Text>
      <TextInput value={name} onChangeText={setName} maxLength={24} placeholder="مثلاً: ليلى" placeholderTextColor="#B5ACBD" accessibilityLabel="اسم الطفل" style={styles.input} />
      <Chips options={[['m', 'ولد 💙'], ['f', 'بنت 💗']]} value={sex} onChange={k => setSex(k as 'm' | 'f')} />
      <Text style={styles.label}>تاريخ الولادة: {d0.getDate()} {AR_MONTHS[d0.getMonth()]} {d0.getFullYear()}</Text>
      <MonthCalendar year={ym.y} month={ym.m} onMonth={dm => setYm(({ y, m }) => ({ y: y + Math.floor((m + dm) / 12), m: (m + dm + 12) % 12 }))}
        settings={null} selected={date} onPick={setDate} minKey={minKey} maxKey={todayKey} />
      {err ? <P color="#8E2236">{err}</P> : null}
      <Btn label="حفظ" disabled={!ok} onPress={() => onSave({ name: name.trim(), sex, date })} />
      {onCancel ? <Btn kind="ghost" label="رجوع" onPress={onCancel} /> : null}
    </Dialog>
  );
}

const styles = StyleSheet.create({
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  day: { fontFamily: F.titleBold, fontSize: 20, color: '#2F5E4E' },
  babyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  babyText: { flex: 1, minWidth: 180, fontFamily: F.bodySemi, fontSize: 14, color: C.plum },
  step: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#EEF6F2', alignItems: 'center', justifyContent: 'center' },
  sign: { fontFamily: F.bodySemi, fontSize: 22, color: '#2F5E4E' },
  feedN: { fontFamily: F.titleBold, fontSize: 24, color: '#2F5E4E', minWidth: 32, textAlign: 'center' },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  label: { fontFamily: F.bodyMedium, fontSize: 12.5, color: C.muted },
  noises: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  noise: { minHeight: 48, paddingHorizontal: 14, borderRadius: 24, borderWidth: 1.5, borderColor: '#DCEBE4', backgroundColor: C.white, justifyContent: 'center' },
  noiseText: { fontFamily: F.bodyMedium, fontSize: 13.5, color: C.ink },
  urgent: { backgroundColor: '#FDECEE', borderRadius: 20, padding: 14, gap: 6 },
  urgentTitle: { fontFamily: F.bodySemi, fontSize: 15, color: '#8E2236' },
  input: { minHeight: 48, borderRadius: 16, borderWidth: 1.5, borderColor: '#E2D9F4', backgroundColor: C.white, paddingHorizontal: 14, fontFamily: F.body, fontSize: 16, color: C.ink, textAlign: 'right' },
});
