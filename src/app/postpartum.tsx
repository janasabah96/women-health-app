import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { type ReactNode, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Bullets, Btn, Card, Chips, Dialog, H2, Icon, ICON, Notice, P, Page } from '../components/ui';
import { MonthCalendar } from '../components/MonthCalendar';
import { fromKey, monthName, toKey } from '../lib/cycle';
import { startNoise, stopNoise } from '../lib/noise';
import { getItem, KEYS, setItem } from '../lib/storage';
import { DATA, useStored } from '../lib/store';
import { currentLang, plural, tr } from '../lib/i18n';
import { C, F } from '../lib/theme';
import { MAX_WIDTH, useLayout } from '../lib/layout';

const MOTHER = require('../../assets/images/postpartum/mother.webp');
const BASSINET = require('../../assets/images/postpartum/bassinet.webp');
const CREAM = '#FDF9EF';
const PAGE_BG = '#F7F5FB';

/** A mother holding her baby, at the top of the after-birth page. The window is tall enough to show both faces,
 *  and centred on the baby (about 42% down the picture) whatever the screen width; only its lower edge melts into the page. */
const MOTHER_RATIO = 1308 / 736;
function Hero({ children }: { children?: ReactNode }) {
  const L = useLayout();
  const w = Math.min(L.width, MAX_WIDTH.reading); // the page column; on tablets it is narrower than the screen
  const boxed = w < L.width;
  const h = Math.round(Math.min(boxed ? 520 : 420, Math.max(280, w * 0.98)));
  const imgH = w * MOTHER_RATIO;
  const spare = Math.max(1, imgH - h);
  const top = Math.min(100, Math.max(0, ((imgH * 0.42 - h / 2) / spare) * 100));
  return (
    <>
      <View style={[styles.hero, { height: h, marginHorizontal: -L.gutter }, boxed && { borderRadius: 28 }]}>
        <Image source={MOTHER} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition={{ top: `${Math.round(top)}%` }} accessibilityLabel={tr('أم تحضن طفلها', 'A mother holding her baby')} />
        <LinearGradient colors={['rgba(247,245,251,0.35)', 'rgba(247,245,251,0)', 'rgba(247,245,251,0)', PAGE_BG]} locations={[0, 0.1, 0.84, 1]} style={StyleSheet.absoluteFill} />
      </View>
      {children ? <View style={styles.heroText}>{children}</View> : null}
    </>
  );
}

type Baby = { name: string; sex: 'm' | 'f'; date: string };
const DAY = 864e5;
const MOODS = [tr('ممتازة', 'Great'), tr('جيدة', 'Good'), tr('متعبة', 'Tired'), tr('حزينة', 'Sad'), tr('قلقة', 'Anxious')];
const TIPS = [
  tr('كوب ماي ويه كل رضعة، جسمكِ يحتاجه 💧', 'A glass of water with every feed; your body needs it 💧'),
  tr('شوربة عدس دافية تنطيكِ حديد وراحة.', 'Warm lentil soup gives you iron and comfort.'),
  tr('تمرتين ويه الفطور، طاقة لطيفة لصباحكِ.', 'Two dates with breakfast, gentle energy for your morning.'),
  tr('خلي سناك صغير جنبكِ وقت الرضاعة: مكسرات أو فاكهة.', 'Keep a small snack beside you while feeding: nuts or fruit.'),
  tr('بيضة مسلوقة، بروتين سهل يساعد جسمكِ يتعافى.', 'A boiled egg: easy protein that helps your body recover.'),
  tr('لبن أو حليب باليوم، كالسيوم إلكِ ولعظامكِ.', 'Yoghurt or milk every day: calcium for you and your bones.'),
  tr('خضرة ورقية بوجبتكِ، مثل السبانخ، تعوّض الحديد.', 'Leafy greens like spinach in your meal help restore iron.'),
  tr('كلي على مهلكِ، حتى لو وجبة صغيرة، المهم لا تفوّتيها.', 'Eat slowly, even a small meal; just don\'t skip it.'),
  tr('الشوفان بالصبح يشبعكِ ويريح معدتكِ.', 'Oats in the morning fill you up and are kind to your stomach.'),
  tr('فاكهة ملونة باليوم، فيتامينات تساعد على شفاء الجروح 🍊', 'Colourful fruit every day: vitamins that help healing 🍊'),
];
const NOISES = [tr('صوت المطر 🌧️', 'Rain 🌧️'), tr('أمواج البحر 🌊', 'Sea waves 🌊'), tr('صوت المروحة', 'Fan'), tr('نبض القلب 💗', 'Heartbeat 💗'), tr('شششش الهادئة', 'Gentle shushing')];

const dw = (n: number) => currentLang() === 'en' ? plural(n, 'day', 'days') : (n === 1 ? 'يوم' : n === 2 ? 'يومين' : n <= 10 ? `${n} أيام` : `${n} يوم`);
const ww = (n: number) => currentLang() === 'en' ? plural(n, 'week', 'weeks') : (n === 1 ? 'أسبوع' : n === 2 ? 'أسبوعين' : n <= 10 ? `${n} أسابيع` : `${n} أسبوع`);
const mw = (n: number) => currentLang() === 'en' ? plural(n, 'month', 'months') : (n === 1 ? 'شهر' : n === 2 ? 'شهرين' : n <= 10 ? `${n} أشهر` : `${n} شهر`);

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
    <Page title={baby ? tr(`مبروك يا ${mom || 'حبيبتي'}!`, `Congratulations, ${mom || 'lovely'}!`) : tr('بعد الولادة', 'After birth')} back="/menu"
      right={<Pressable onPress={() => router.push('/settings')} accessibilityRole="button" accessibilityLabel={tr('الإعدادات', 'Settings')} style={styles.round}><Icon d={ICON.settings} size={20} /></Pressable>}
      overlay={asking ? <BabyForm initial={baby} todayKey={todayKey} since={since} onCancel={baby ? () => setAsking(false) : undefined}
        onSave={b => { setBaby(b); setItem(KEYS.mode, 'postpartum'); setAsking(false); }} /> : undefined}>
      {body}
    </Page>
  );
  if (!baby) return page(<><Hero /><P center color={C.muted}>{tr('خبّرينا عن طفلكِ حتى نتابع عمره ونصائحه 💚', 'Tell us about your baby so we can follow their age and tips 💚')}</P></>);

  const bn = baby.name || tr('طفلكِ', 'your baby'), girl = baby.sex === 'f';
  const g = (m: string, f: string) => (girl ? f : m);
  const age = Math.max(0, since(baby.date));
  const bd = fromKey(baby.date);
  let months = (todayD.getFullYear() - bd.getFullYear()) * 12 + todayD.getMonth() - bd.getMonth();
  if (todayD.getDate() < bd.getDate()) months--;
  const A = g(tr('عمره ', 'Age '), tr('عمرها ', 'Age '));
  const ageLabel = age === 0 ? g(tr('وُلد اليوم', 'Born today'), tr('وُلدت اليوم', 'Born today')) : age < 14 ? A + dw(age) : age < 61 ? A + ww(Math.floor(age / 7)) : A + mw(months);
  const BT: [string, string] = age < 7 ? [tr(`أول أيام ${bn}`, `${bn}'s first days`), g(tr(`${bn} ينام أغلب اليوم ويصحى حتى يرضع. حضنه جلد لجلد يهدّيه ويقوّي الرضاعة 💚`, `${bn} sleeps most of the day and wakes to feed. Skin-to-skin cuddles calm him and help feeding 💚`), tr(`${bn} تنام أغلب اليوم وتصحى حتى ترضع. حضنها جلد لجلد يهدّيها ويقوّي الرضاعة 💚`, `${bn} sleeps most of the day and wakes to feed. Skin-to-skin cuddles calm her and help feeding 💚`))]
    : age < 14 ? [tr('السرّة', 'Umbilical cord'), tr('الحبل السري يجف ويسقط غالباً بأول أسبوعين. خليه نظيف وناشف، وراجعي إذا شفتي احمرار أو ريحة.', 'The cord stump usually dries and falls off in the first two weeks. Keep it clean and dry, and get it checked if you see redness or a smell.')]
    : age < 42 ? [tr('البكاء طبيعي', 'Crying is normal'), g(tr(`ممكن يزيد بكاء ${bn} بهالأسابيع، وهذا شائع. الحضن والهز الهادئ يريحونه، وأنتِ هم ارتاحي.`, `${bn} may cry more in these weeks, and that's common. Cuddles and gentle rocking soothe him, and you rest too.`), tr(`ممكن يزيد بكاء ${bn} بهالأسابيع، وهذا شائع. الحضن والهز الهادئ يريحونها، وأنتِ هم ارتاحي.`, `${bn} may cry more in these weeks, and that's common. Cuddles and gentle rocking soothe her, and you rest too.`))]
    : age < 61 ? [tr('أول ابتسامة 😊', 'First smile 😊'), g(tr(`بهالعمر ممكن تشوفين أول ابتسامة من ${bn}. احچي وياه وابتسمي، يتعلم منكِ. ولا تنسين مواعيد فحصه وتطعيماته.`, `Around this age you may see ${bn}'s first smile. Talk and smile with him; he learns from you. Don't forget his check-ups and vaccinations.`), tr(`بهالعمر ممكن تشوفين أول ابتسامة من ${bn}. احچي وياها وابتسمي، تتعلم منكِ. ولا تنسين مواعيد فحصها وتطعيماتها.`, `Around this age you may see ${bn}'s first smile. Talk and smile with her; she learns from you. Don't forget her check-ups and vaccinations.`))]
    : months < 4 ? [tr('وقت البطن', 'Tummy time'), g(tr(`خلي ${bn} على بطنه دقايق قليلة وهو صاحي وتحت عينكِ، يقوّي رقبته وظهره.`, `Put ${bn} on his tummy for a few minutes while awake and watched; it strengthens his neck and back.`), tr(`خلي ${bn} على بطنها دقايق قليلة وهي صاحية وتحت عينكِ، يقوّي رقبتها وظهرها.`, `Put ${bn} on her tummy for a few minutes while awake and watched; it strengthens her neck and back.`))]
    : months < 6 ? [tr('يمسك ويضحك', 'Grabbing and laughing'), g(tr(`${bn} يبدأ يمسك الأشياء ويضحك بصوت. الرضاعة تكفيه لحد ما طبيبته تقرر وقت الأكل.`, `${bn} starts grabbing things and laughing out loud. Milk is enough until his doctor says it's time for food.`), tr(`${bn} تبدأ تمسك الأشياء وتضحك بصوت. الرضاعة تكفيها لحد ما طبيبتها تقرر وقت الأكل.`, `${bn} starts grabbing things and laughing out loud. Milk is enough until her doctor says it's time for food.`))]
    : [tr('أول أكلة', 'First foods'), g(tr(`صار وقت تعرّفين ${bn} على أكل مهروس ناعم، بعد ما تتأكدين ويا طبيبته. شوية شوية وبصبر 💚`, `It's time to introduce ${bn} to smooth mashed food, after checking with his doctor. Little by little, with patience 💚`), tr(`صار وقت تعرّفين ${bn} على أكل مهروس ناعم، بعد ما تتأكدين ويا طبيبتها. شوية شوية وبصبر 💚`, `It's time to introduce ${bn} to smooth mashed food, after checking with her doctor. Little by little, with patience 💚`))];
  const sleep = [
    g(tr(`نوّمي ${bn} على ظهره، على فرشة مستوية وثابتة، وراسه مايل على أحد الجانبين لتجنّب خطر الاختناق إذا رجّع. بدّلي الجانب كل مرة، وبدون مخدة أو أداة تثبّت راسه.`, `Put ${bn} to sleep on his back, on a flat, firm mattress, with his head turned to one side to avoid choking if he spits up. Switch sides each time, with no pillow or head-positioning device.`), tr(`نوّمي ${bn} على ظهرها، على فرشة مستوية وثابتة، وراسها مايل على أحد الجانبين لتجنّب خطر الاختناق إذا رجّعت. بدّلي الجانب كل مرة، وبدون مخدة أو أداة تثبّت راسها.`, `Put ${bn} to sleep on her back, on a flat, firm mattress, with her head turned to one side to avoid choking if she spits up. Switch sides each time, with no pillow or head-positioning device.`)),
    g(tr('خلي سريره بغرفتكِ، بدون مخدات أو ألعاب أو أغطية ثقيلة.', 'Keep his cot in your room, with no pillows, toys or heavy covers.'), tr('خلي سريرها بغرفتكِ، بدون مخدات أو ألعاب أو أغطية ثقيلة.', 'Keep her cot in your room, with no pillows, toys or heavy covers.')),
    g(tr('لا تدفّيه زيادة؛ قطعة ملابس وحدة أكثر منكِ تكفي.', 'Don\'t overheat him; one more layer than you is enough.'), tr('لا تدفّيها زيادة؛ قطعة ملابس وحدة أكثر منكِ تكفي.', 'Don\'t overheat her; one more layer than you is enough.')),
    g(tr('بالنهار ضوء وحركة، وبالليل إضاءة خافتة وهدوء، حتى يتعلم الفرق.', 'Light and activity by day, dim light and quiet at night, so he learns the difference.'), tr('بالنهار ضوء وحركة، وبالليل إضاءة خافتة وهدوء، حتى تتعلم الفرق.', 'Light and activity by day, dim light and quiet at night, so she learns the difference.')),
    months < 4 ? tr('بهالعمر الطفل ينام تقريباً 14–17 ساعة باليوم، بفترات قصيرة.', 'At this age babies sleep about 14–17 hours a day, in short stretches.') : tr('بهالعمر الطفل ينام تقريباً 12–15 ساعة باليوم، بين الليل والقيلولات.', 'At this age babies sleep about 12–15 hours a day, between night and naps.'),
  ];

  const todays = feeds.filter(t => toKey(new Date(t)) === todayKey);
  const last = todays.length ? todays[todays.length - 1] : null;
  const mins = last ? Math.round((now - last) / 60000) : 0;
  const lastText = !last ? '' : mins < 1 ? tr('هسه', 'just now') : mins < 60 ? tr(`قبل ${mins} د`, `${mins} min ago`) : tr(`قبل ${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')} س`, `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')} h ago`);
  const moodToday = mood?.day === todayKey ? mood.i : -1;

  return page(
    <>
      <Hero>
        <Text style={styles.day}>{age === 0 ? tr('يوم الولادة 💚', 'Birth day 💚') : tr(`اليوم ${age} بعد الولادة`, `Day ${age} after birth`)}</Text>
      </Hero>
      <View style={styles.babyRow}>
        <Text style={styles.babyText}>{bn} · {ageLabel} · {bd.getDate()} {monthName(bd.getMonth())}</Text>
        <Btn kind="soft" label={tr('تعديل', 'Edit')} onPress={() => setAsking(true)} />
      </View>

      <Card tone="#EEF6F2">
        <H2 color="#2F5E4E">👶 {BT[0]}</H2>
        <P color="#2F5E4E">{BT[1]}</P>
      </Card>

      <Card>
        <H2>{tr('كيف حالكِ النفسية اليوم؟', 'How are you feeling today?')}</H2>
        <Chips options={MOODS.map((l, i) => [String(i), l] as [string, string])} value={String(moodToday)} onChange={k => setMood({ day: todayKey, i: Number(k) })} />
        {moodToday >= 3 ? (
          <Notice tone="note" title={tr('مشاعركِ مهمة 💜', 'Your feelings matter 💜')} body={tr('مشاعر الحزن والبكاء شائعة بأول أسبوعين. إذا استمرت أكثر من أسبوعين أو صارت ثقيلة، احچي ويا طبيبتكِ؛ هذا قوة مو ضعف.', 'Feeling low and tearful is common in the first two weeks. If it lasts more than two weeks or feels heavy, talk to your doctor; that\'s strength, not weakness.')} />
        ) : null}
      </Card>

      <Card tone="#FFF7E6">
        <H2 color="#8A5A12">{tr('🥣 نصيحة اليوم', '🥣 Today\'s tip')}</H2>
        <P color="#8A5A12">{TIPS[Math.floor(now / DAY) % TIPS.length]}</P>
      </Card>

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <H2>{tr('رضعات', 'Feeds for')} {bn} {tr('اليوم', 'today')}</H2>
            <P size={12.5} color={C.muted}>{todays.length >= 8 ? tr('أحسنتِ، ماشية زين 💚', 'Well done, you\'re doing great 💚') : tr('اضغطي + بعد كل رضعة', 'Tap + after every feed')}</P>
          </View>
          <Pressable onPress={() => setFeeds(f => { const i = f.lastIndexOf(last as number); return last ? f.filter((_, k) => k !== i) : f; })} disabled={!last} accessibilityRole="button" accessibilityLabel={tr('نقص رضعة', 'Remove a feed')} style={[styles.step, !last && { opacity: 0.4 }]}><Text style={styles.sign}>−</Text></Pressable>
          <Text style={styles.feedN} accessibilityLiveRegion="polite">{todays.length}</Text>
          <Pressable onPress={() => { const t = Date.now(); setNow(t); setFeeds(f => [...f.filter(x => t - x < 7 * DAY), t]); }} accessibilityRole="button" accessibilityLabel={tr('أضيفي رضعة', 'Add a feed')} style={[styles.step, { backgroundColor: '#7FB8A2' }]}><Text style={[styles.sign, { color: C.white }]}>+</Text></Pressable>
        </View>
        <View style={styles.dots}>{Array.from({ length: 12 }, (_, i) => <View key={i} style={[styles.dot, { backgroundColor: i < todays.length ? '#7FB8A2' : '#E2EFE8' }]} />)}</View>
        <P size={12} color={C.muted}>{last ? tr(`آخر رضعة ${lastText} · `, `Last feed ${lastText} · `) : ''}{tr('حديث الولادة يرضع عادةً 8–12 مرة باليوم', 'Newborns usually feed 8–12 times a day')}</P>
      </Card>

      <Card>
        <H2>{tr('🌙 نوم', '🌙 Sleep')} {bn}</H2>
        <Bullets items={sleep} />
        {(
          <>
            <Text style={styles.label}>{tr('الضوضاء البيضاء 🎧', 'White noise 🎧')}</Text>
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
            <P size={12} color={C.muted}>{tr('اضغطي على الصوت يشتغل، واضغطي مرة ثانية يوقف. يوقف لحاله بعد 30 دقيقة. خلي الصوت واطي والتلفون بعيد عن', 'Tap a sound to play it, and tap again to stop. It stops by itself after 30 minutes. Keep the volume low and the phone away from')} {g(tr('سريره', 'his cot'), tr('سريرها', 'her cot'))}.</P>
          </>
        )}
      </Card>

      <Card>
        <H2>{tr('مراجعة النفاس', 'Postnatal check-up')}</H2>
        <P>{tr('راجعي طبيبتكِ بعد الولادة بـ 6–8 أسابيع، حتى لو تحسين نفسكِ زينة. نزف النفاس يخف تدريجياً خلال أسابيع.', 'See your doctor 6–8 weeks after the birth, even if you feel well. Bleeding after birth eases gradually over a few weeks.')}</P>
      </Card>

      <View style={styles.urgent} accessibilityRole="alert">
        <Text style={styles.urgentTitle}>{tr('اطلبي مساعدة عاجلة إذا لاحظتِ:', 'Get urgent help if you notice:')}</Text>
        <Bullets color="#8E2236" items={[tr('نزف غزير (فوطة كل ساعة)', 'Heavy bleeding (a pad every hour)'), tr('حرارة 38° فأكثر', 'A temperature of 38° or more'), tr('ألم أو تورّم بربلة الساق', 'Pain or swelling in your calf'), tr('ألم صدر أو ضيق نفس', 'Chest pain or shortness of breath'), tr('صداع شديد ويّا زغللة', 'Severe headache with blurred vision'), tr('أفكار بإيذاء نفسكِ أو طفلكِ', 'Thoughts of harming yourself or your baby')]} />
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
  const err = days < 0 ? tr('التاريخ لازم يكون اليوم أو قبله', 'The date must be today or earlier') : days > 730 ? tr('التاريخ بعيد هواي، تأكدي منه', 'That date is very far back, please check it') : '';
  const ok = !!name.trim() && !err;
  return (
    <Dialog onDismiss={onCancel} tone={CREAM} background={<>
      <Image source={BASSINET} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="bottom" accessibilityLabel={tr('طفل نايم بالحاضنة', 'A baby asleep in a hospital cot')} />
      <LinearGradient colors={['rgba(253,249,237,0.96)', 'rgba(253,249,237,0.9)', 'rgba(253,249,237,0.55)', 'rgba(253,249,237,0.15)']} locations={[0, 0.42, 0.72, 1]} style={StyleSheet.absoluteFill} />
    </>}>
      <Text style={{ fontSize: 34, textAlign: 'center' }}>🎉</Text>
      <H2>{tr('ألف مبروك! نوّرتِ الدنيا', 'Congratulations! Welcome, little one')}</H2>
      <P color={C.muted}>{tr('خبّرينا عن طفلكِ حتى نتابع عمره ونصائحه', 'Tell us about your baby so we can follow their age and tips')}</P>
      <Text style={styles.label}>{tr('اسم الطفل', 'Baby\'s name')}</Text>
      <TextInput value={name} onChangeText={setName} maxLength={24} placeholder={tr('مثلاً: ليلى', 'e.g. Layla')} placeholderTextColor="#B5ACBD" accessibilityLabel={tr('اسم الطفل', 'Baby\'s name')} style={styles.input} />
      <Chips options={[['m', tr('ولد 💙', 'Boy 💙')], ['f', tr('بنت 💗', 'Girl 💗')]]} value={sex} onChange={k => setSex(k as 'm' | 'f')} />
      <Text style={styles.label}>{tr('تاريخ الولادة:', 'Birth date:')} {d0.getDate()} {monthName(d0.getMonth())} {d0.getFullYear()}</Text>
      <View style={styles.calCard}>
        <MonthCalendar year={ym.y} month={ym.m} onMonth={dm => setYm(({ y, m }) => ({ y: y + Math.floor((m + dm) / 12), m: (m + dm + 12) % 12 }))}
          settings={null} selected={date} onPick={setDate} minKey={minKey} maxKey={todayKey} />
      </View>
      {err ? <P color="#8E2236">{err}</P> : null}
      <Btn label={tr('حفظ', 'Save')} disabled={!ok} onPress={() => onSave({ name: name.trim(), sex, date })} />
      {onCancel ? <Btn kind="ghost" label={tr('رجوع', 'Back')} onPress={onCancel} /> : null}
      <View style={styles.cotSpace} />
    </Dialog>
  );
}

const START = currentLang() === 'en' ? 'left' : 'right';
const styles = StyleSheet.create({
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  day: { fontFamily: F.titleBold, fontSize: 20, color: '#2F5E4E' },
  hero: { overflow: 'hidden', marginTop: -4, justifyContent: 'flex-end' },
  heroText: { paddingHorizontal: 4, marginTop: -6 },
  cotSpace: { height: 170 },
  calCard: { backgroundColor: 'rgba(255,255,255,0.62)', borderRadius: 20, padding: 8 },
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
  input: { minHeight: 48, borderRadius: 16, borderWidth: 1.5, borderColor: '#E2D9F4', backgroundColor: C.white, paddingHorizontal: 14, fontFamily: F.body, fontSize: 16, color: C.ink, textAlign: START },
});
