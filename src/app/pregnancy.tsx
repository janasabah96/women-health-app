import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { PREG_TABS, TabBar } from '../components/ui';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Grid } from '../components/Grid';
import { MonthCalendar } from '../components/MonthCalendar';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { BABY_FACT, FRUIT, MYTH_FACT, SIZE, STAGE } from '../content/pregnancy';
import { AR_MONTHS, fromKey, toKey } from '../lib/cycle';
import { TOUCH, useLayout } from '../lib/layout';
import { gestation, lmpFromDue, PregnancySettings, TERM_DAYS, weekIndex } from '../lib/pregnancy';
import { getItem, KEYS, setItem } from '../lib/storage';
import { C, F, shadow } from '../lib/theme';

const FETUS: Record<number, number> = {
  4: require('../../assets/images/fetus/f4.webp'),
  5: require('../../assets/images/fetus/f5.webp'),
  6: require('../../assets/images/fetus/f6.webp'),
  7: require('../../assets/images/fetus/f7.webp'),
  8: require('../../assets/images/fetus/f8.webp'),
  9: require('../../assets/images/fetus/f9.webp'),
  10: require('../../assets/images/fetus/f10.webp'),
  11: require('../../assets/images/fetus/f11.webp'),
  12: require('../../assets/images/fetus/f12.webp'),
  13: require('../../assets/images/fetus/f13.webp'),
  14: require('../../assets/images/fetus/f14.webp'),
  15: require('../../assets/images/fetus/f15.webp'),
  16: require('../../assets/images/fetus/f16.webp'),
  17: require('../../assets/images/fetus/f17.webp'),
  18: require('../../assets/images/fetus/f18.webp'),
};
const FRUIT_SPRITE = require('../../assets/images/fruit-sprite.webp'); // 8 × 5 cells, one per week 4–40
const MF_BG = require('../../assets/images/mf-bg.webp');
const TRI = ['الأول', 'الثاني', 'الثالث'];
const dayWord = (n: number) => (n >= 2 && n <= 10 ? 'أيام' : 'يوم');

export default function PregnancyHome() {
  const L = useLayout();
  const now = new Date();
  const [loaded, setLoaded] = useState(false);
  const [settings, setSettings] = useState<PregnancySettings | null>(null);
  // «أنا حامل» always asks for the first day of the last period
  const params = useLocalSearchParams<{ ask?: string }>();
  const [editing, setEditing] = useState(params.ask === '1');
  const [name, setName] = useState('');
  const [viewWeek, setViewWeek] = useState<number | null>(null); // browsing other weeks
  const [tab, setTab] = useState<'body' | 'tip'>('body');
  const [answer, setAnswer] = useState<{ day: number; pick: boolean } | null>(null);

  useEffect(() => {
    Promise.all([getItem(KEYS.pregnancy), getItem(KEYS.name)]).then(([v, n]) => {
      if (v) try { setSettings(JSON.parse(v)); } catch { /* ask again */ }
      if (n) setName(n);
      setLoaded(true);
    });
  }, []);

  const save = async (s: PregnancySettings) => {
    setSettings(s);
    setEditing(false);
    setViewWeek(null);
    await setItem(KEYS.pregnancy, JSON.stringify(s));
  };

  if (!loaded) return <Screen><View /></Screen>;
  const g = settings ? gestation(settings, now) : null;
  if (!settings || !g || editing) {
    return <Setup initial={settings} invalid={!!settings && !g} onSave={save} onCancel={settings && g ? () => setEditing(false) : undefined} />;
  }

  setItem('pregWeek', String(Math.max(4, Math.min(40, g.week))));
  const two = L.columns(320, 2) > 1;
  const week = viewWeek ?? Math.max(4, Math.min(40, g.week));
  const i = weekIndex(week);
  const stage = STAGE.reduce((a, r) => (week >= r[0] ? r : a), STAGE[0]);
  const tri = g.trimester;

  // one myth-or-fact card a day, from the current trimester's list
  const mf = MYTH_FACT[tri - 1];
  const card = mf[(g.days - [28, 98, 196][tri - 1] + mf.length * 10) % mf.length];
  const picked = answer && answer.day === g.days ? answer.pick : null;

  const babyCard = (
    <View style={[styles.card, styles.glass, two && { flex: 1 }]}>
      <BabyImage week={week} onPrev={week > 4 ? () => setViewWeek(week - 1) : undefined} onNext={week < 40 ? () => setViewWeek(week + 1) : undefined} />
      {viewWeek !== null && viewWeek !== Math.max(4, Math.min(40, g.week)) ? (
        <Pressable onPress={() => setViewWeek(null)} accessibilityRole="button" style={styles.backNow}>
          <Text style={styles.backNowText}>رجوع لأسبوعي ({g.week})</Text>
        </Pressable>
      ) : null}
      <View style={styles.sizeRow}>
        <FruitIcon index={i} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.small}>طفلكِ بحجم</Text>
          <Text style={styles.fruit}>{FRUIT[i]}</Text>
          <View style={styles.sizeChips}>
            <Text style={styles.sizeChip}>الطول ≈ {SIZE[i][0]}</Text>
            <Text style={styles.sizeChip}>الوزن ≈ {SIZE[i][1]}</Text>
          </View>
        </View>
      </View>
      <View style={styles.factBox}>
        <Text style={styles.factTitle}>معلومة الأسبوع {week}</Text>
        <Text style={styles.body}>{BABY_FACT[i]}</Text>
      </View>
      {week === 16 ? (
        <View style={styles.note}>
          <Text style={styles.noteTitle}>نوت صغيرة: ولد لو بنت؟</Text>
          <Text style={styles.body}>من الأسبوع 16 تقريباً ممكن يبين جنس طفلكِ بالسونار، ويكون أوضح بسونار الأسبوع 18 إلى 22. إذا الطفل مستحي ومغطي نفسه، المفاجأة تتأجل شوية بس.</Text>
        </View>
      ) : null}
    </View>
  );

  const sideCards = (
    <View style={[{ gap: 12 }, two && { flex: 1 }]}>
      <View style={[styles.card, styles.glass]}>
        <View style={styles.tabs} accessibilityRole="tablist">
          {([['body', 'جسمكِ'], ['tip', 'نصيحة الأسبوع']] as const).map(([k, l]) => (
            <Pressable key={k} onPress={() => setTab(k)} accessibilityRole="tab" accessibilityState={{ selected: tab === k }} style={[styles.tab, tab === k && styles.tabOn]}>
              <Text style={[styles.tabText, tab === k && { color: C.white }]}>{l}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={[styles.body, { marginTop: 10 }]}>{tab === 'body' ? stage[1] : stage[2]}</Text>
      </View>

      <View style={[styles.card, styles.mfCard]}>
        <Image source={MF_BG} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="left center" accessible={false} />
        <View style={styles.mfText}>
          <Text style={styles.h2} accessibilityRole="header">خرافة أم حقيقة؟</Text>
          <Text style={styles.small}>بطاقة اليوم {g.days} من حملكِ</Text>
          <Text style={styles.quote}>«{card[0]}»</Text>
        </View>
        {picked === null ? (
          <View style={styles.mfBtns}>
            <Pressable onPress={() => setAnswer({ day: g.days, pick: false })} accessibilityRole="button" style={[styles.mfBtn, { backgroundColor: '#FBE3E7' }]}>
              <Text style={[styles.mfBtnText, { color: '#A8475C' }]}>خرافة</Text>
            </Pressable>
            <Pressable onPress={() => setAnswer({ day: g.days, pick: true })} accessibilityRole="button" style={[styles.mfBtn, { backgroundColor: '#E3F2EA' }]}>
              <Text style={[styles.mfBtnText, { color: '#3F7D5C' }]}>حقيقة</Text>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.mfResult, { backgroundColor: card[1] ? '#EAF5EE' : '#FDF0F2' }]} accessibilityLiveRegion="polite">
            <Text style={[styles.mfVerdict, { color: card[1] ? '#3F7D5C' : '#A8475C' }]}>
              {picked === card[1] ? 'أحسنتِ! ' : 'قريبة! '}
              {card[1] ? 'حقيقة ✓' : 'خرافة ✗'}
            </Text>
            <Text style={styles.body}>{card[2]}</Text>
            <Text style={styles.small}>بطاقة جديدة تنتظركِ باجر.</Text>
          </View>
        )}
      </View>
    </View>
  );

  return (
    <Screen maxWidth="wide">
      <View style={[styles.header, { paddingHorizontal: L.gutter }]}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.hello}>أهلاً{name ? ` ${name}` : ''} · الثلث {TRI[tri - 1]}</Text>
          <Text style={styles.weekTitle}>
            الأسبوع {g.week}
            {g.dayOfWeek ? ` + ${g.dayOfWeek} ${g.dayOfWeek === 1 ? 'يوم' : dayWord(g.dayOfWeek)}` : ''}
          </Text>
        </View>
        <IconBtn label="تعديل موعد الحمل" onPress={() => setEditing(true)} path="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />
        <IconBtn label="تغيير حالتي" onPress={() => router.replace('/status')} path="M4 7h13l-3-3M20 17H7l3 3" />
      </View>
      <View style={{ paddingHorizontal: L.gutter, paddingBottom: 8 }}>
        <View style={styles.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: g.pct }}>
          <View style={[styles.fill, { width: `${g.pct}%` }]} />
        </View>
        <View style={styles.progressRow}>
          <Text style={styles.small}>{g.pct}% من الرحلة</Text>
          <Text style={styles.small}>
            الموعد المتوقع: <Text style={{ color: '#5C4F86', fontFamily: F.bodySemi }}>{g.due.getDate()} {AR_MONTHS[g.due.getMonth()]} {g.due.getFullYear()}</Text>
          </Text>
        </View>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: L.gutter, paddingBottom: 24, gap: 12 }} showsVerticalScrollIndicator={false}>
        {g.daysLeft < 0 ? (
          <View style={[styles.card, { backgroundColor: '#FFF1D6' }]}>
            <Text style={[styles.body, { color: '#8A5A12' }]}>تجاوزتِ الموعد المتوقع بـ {-g.daysLeft} {dayWord(-g.daysLeft)}. هذا شائع، بس خلي طبيبتكِ تتابعكِ وتقرر الخطوة الجاية.</Text>
          </View>
        ) : null}
        {two ? (
          <Grid minItem={320} max={2} gap={16}>
            {babyCard}
            {sideCards}
          </Grid>
        ) : (
          <>
            {babyCard}
            {sideCards}
          </>
        )}
        <Text style={styles.disclaimer}>التطبيق للتوعية والمتابعة، وما يغني عن طبيبتكِ.</Text>
      </ScrollView>
      <TabBar tabs={PREG_TABS} active="baby" />
    </Screen>
  );
}

/** The week's illustration with a slow "breathing" motion (off when the system asks for reduced motion). */
function BabyImage({ week, onPrev, onNext }: { week: number; onPrev?: () => void; onNext?: () => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    AccessibilityInfo.isReduceMotionEnabled().then(reduce => {
      if (reduce) return;
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.02, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      );
      loop.start();
    });
    return () => loop?.stop();
  }, [scale]);
  const src = FETUS[Math.min(18, Math.max(4, week))];
  return (
    <View style={styles.stage}>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ scale }] }]}>
        <Image source={src} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel={`صورة توضيحية للجنين في الأسبوع ${week}`} />
      </Animated.View>
      <View style={styles.weekBadge}>
        <View style={styles.beat} />
        <Text style={styles.weekBadgeText}>الأسبوع {week}</Text>
      </View>
      <View style={styles.arrows}>
        <Arrow label="الأسبوع السابق" path="M9 6l6 6-6 6" onPress={onPrev} />
        <Arrow label="الأسبوع التالي" path="M15 6l-6 6 6 6" onPress={onNext} />
      </View>
    </View>
  );
}

function FruitIcon({ index }: { index: number }) {
  const cell = 64;
  return (
    <View style={styles.fruitBox}>
      <View style={{ width: cell, height: cell, overflow: 'hidden' }}>
        <Image source={FRUIT_SPRITE} style={{ position: 'absolute', width: cell * 8, height: cell * 5, left: -(index % 8) * cell, top: -Math.floor(index / 8) * cell }} contentFit="fill" accessibilityLabel={FRUIT[index]} />
      </View>
    </View>
  );
}

function Arrow({ label, path, onPress }: { label: string; path: string; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !onPress }} style={[styles.arrow, !onPress && { opacity: 0.35 }]}>
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="#5C4F86" strokeWidth={2.4} strokeLinecap="round">
        <Path d={path} />
      </Svg>
    </Pressable>
  );
}

function IconBtn({ label, path, onPress }: { label: string; path: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={styles.iconBtn}>
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={C.plum} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <Path d={path} />
      </Svg>
    </Pressable>
  );
}

/** Asks for the first day of the last period, or the due date if she knows it. */
function Setup({ initial, invalid, onSave, onCancel }: { initial: PregnancySettings | null; invalid: boolean; onSave: (s: PregnancySettings) => void; onCancel?: () => void }) {
  const L = useLayout();
  const now = new Date();
  const [by, setBy] = useState<'lmp' | 'due'>('lmp');
  const [picked, setPicked] = useState<string | null>(null);
  const start = initial && !invalid ? fromKey(initial.lmp) : now;
  const [ym, setYm] = useState({ y: start.getFullYear(), m: start.getMonth() });
  const moveMonth = (d: number) => setYm(({ y, m }) => ({ y: y + Math.floor((m + d) / 12), m: (m + d + 12) % 12 }));
  const today = toKey(now);
  const far = (days: number) => toKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
  const switchBy = (b: 'lmp' | 'due') => {
    setBy(b);
    setPicked(null);
    const d = b === 'due' ? new Date(now.getFullYear(), now.getMonth() + 4, 1) : now;
    setYm({ y: d.getFullYear(), m: d.getMonth() });
  };

  return (
    <Screen maxWidth="reading">
      <ScrollView contentContainerStyle={[{ padding: L.gutter, gap: 14, flexGrow: 1 }, L.isTablet && { justifyContent: 'center' }]} showsVerticalScrollIndicator={false}>
        <Text style={styles.setupTitle} accessibilityRole="header">مبروك! خلينا نحسب أسبوعكِ</Text>
        {invalid ? <Text style={[styles.body, { textAlign: 'center', color: '#8A5A12' }]}>التاريخ المحفوظ ما يطابق حمل حالي، اختاريه من جديد.</Text> : null}
        <View style={styles.tabs} accessibilityRole="tablist">
          {([['lmp', 'أول يوم من آخر دورة'], ['due', 'أعرف موعد الولادة']] as const).map(([k, l]) => (
            <Pressable key={k} onPress={() => switchBy(k)} accessibilityRole="tab" accessibilityState={{ selected: by === k }} style={[styles.tab, by === k && styles.tabOn]}>
              <Text style={[styles.tabText, by === k && { color: C.white }]}>{l}</Text>
            </Pressable>
          ))}
        </View>
        <View style={[styles.card, styles.glass]}>
          <Text style={[styles.h2, { marginBottom: 8 }]}>{by === 'lmp' ? 'شوكت بدأت آخر دورة قبل الحمل؟' : 'شنو الموعد اللي كالتلج عليه الطبيبة؟'}</Text>
          <MonthCalendar
            year={ym.y}
            month={ym.m}
            onMonth={moveMonth}
            settings={null}
            selected={picked}
            onPick={setPicked}
            minKey={by === 'lmp' ? far(-43 * 7) : today}
            maxKey={by === 'lmp' ? today : far(TERM_DAYS)}
          />
        </View>
        <View style={{ gap: 10 }}>
          <View style={{ opacity: picked ? 1 : 0.5 }} pointerEvents={picked ? 'auto' : 'none'}>
            <PrimaryButton label={picked ? 'حفظ' : 'اختاري التاريخ'} onPress={() => picked && onSave({ lmp: by === 'lmp' ? picked : lmpFromDue(picked) })} />
          </View>
          {onCancel ? (
            <Pressable onPress={onCancel} accessibilityRole="button" style={styles.cancel}>
              <Text style={styles.cancelText}>إلغاء</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 12, paddingBottom: 8 },
  hello: { fontFamily: F.body, fontSize: 13, color: C.muted },
  weekTitle: { fontFamily: F.title, fontSize: 24, color: C.plum },
  iconBtn: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...shadow('#8B78CE', 0.1, 8, 2) },
  track: { height: 8, borderRadius: 4, backgroundColor: '#EAE3F7', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: '#8D7CC4' },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  card: { borderRadius: 26, padding: 12 },
  glass: { backgroundColor: 'rgba(255,255,255,0.72)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.95)', ...shadow('#6E56A8', 0.08, 18, 5) },
  stage: { width: '100%', aspectRatio: 666 / 320, borderRadius: 22, overflow: 'hidden', backgroundColor: '#2E1B17' },
  weekBadge: { position: 'absolute', top: 10, right: 10, flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4, paddingHorizontal: 12, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.9)' },
  beat: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E07A8E' },
  weekBadgeText: { fontFamily: F.title, fontSize: 15, color: '#5C4F86' },
  arrows: { position: 'absolute', bottom: 8, left: 8, right: 8, flexDirection: 'row', justifyContent: 'space-between' },
  arrow: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' },
  backNow: { alignSelf: 'center', minHeight: TOUCH.min, justifyContent: 'center', paddingHorizontal: 14 },
  backNowText: { fontFamily: F.bodySemi, fontSize: 13, color: C.lilac },
  sizeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10, paddingHorizontal: 4 },
  fruitBox: { width: 76, height: 76, borderRadius: 38, backgroundColor: '#F6F1FC', alignItems: 'center', justifyContent: 'center' },
  small: { fontFamily: F.body, fontSize: 12, color: C.muted },
  fruit: { fontFamily: F.title, fontSize: 22, color: C.plum },
  sizeChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  sizeChip: { fontFamily: F.bodyMedium, fontSize: 12, color: '#5C4F86', backgroundColor: '#F3EEFB', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, overflow: 'hidden' },
  factBox: { marginTop: 10, padding: 12, borderRadius: 18, backgroundColor: '#FFF7EE', gap: 4 },
  factTitle: { fontFamily: F.bodySemi, fontSize: 13, color: '#9A6A2A' },
  body: { fontFamily: F.body, fontSize: 13.5, lineHeight: 23, color: C.ink },
  note: { marginTop: 10, padding: 12, borderRadius: 18, backgroundColor: '#FDF0F5', gap: 4 },
  noteTitle: { fontFamily: F.bodySemi, fontSize: 13, color: '#A8475C' },
  tabs: { flexDirection: 'row', gap: 8 },
  tab: { flex: 1, minHeight: TOUCH.min, borderRadius: 24, backgroundColor: '#EAE3F7', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  tabOn: { backgroundColor: '#8D7CC4' },
  tabText: { fontFamily: F.bodySemi, fontSize: 13.5, color: '#5C4F86', textAlign: 'center' },
  h2: { fontFamily: F.titleBold, fontSize: 18, color: C.plum },
  quote: { fontFamily: F.bodySemi, fontSize: 15, lineHeight: 25, color: C.ink, marginVertical: 10 },
  mfBtns: { flexDirection: 'row', gap: 10 },
  mfCard: { backgroundColor: '#FDF3EA', overflow: 'hidden', minHeight: 250, justifyContent: 'space-between', ...shadow('#6E56A8', 0.1, 18, 5) },
  mfText: { marginEnd: '46%', minHeight: 150, backgroundColor: 'rgba(253,243,234,0.82)', borderRadius: 16, padding: 8 },
  mfBtn: { flex: 1, minHeight: TOUCH.min, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  mfBtnText: { fontFamily: F.bodySemi, fontSize: 15 },
  mfResult: { borderRadius: 18, padding: 12, gap: 6 },
  mfVerdict: { fontFamily: F.bodySemi, fontSize: 15 },
  disclaimer: { fontFamily: F.body, fontSize: 11.5, color: C.muted, textAlign: 'center', marginTop: 4 },
  setupTitle: { fontFamily: F.title, fontSize: 24, color: C.plum, textAlign: 'center', marginTop: 8 },
  cancel: { minHeight: TOUCH.min, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontFamily: F.bodySemi, fontSize: 15, color: C.lilac },
});
