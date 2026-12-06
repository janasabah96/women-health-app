import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Grid } from '../components/Grid';
import { DAY_STYLE, MonthCalendar } from '../components/MonthCalendar';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { CYCLE_TABS, TabBar } from '../components/ui';
import { Period, settingsFrom, sortPeriods } from '../lib/periods';
import { DATA, readJSON, writeJSON } from '../lib/store';
import { AR_MONTHS, AR_WEEKDAYS, clampSettings, CycleSettings, DayKind, DEFAULTS, fromKey, LIMITS, Phase, toKey, today } from '../lib/cycle';
import { TOUCH, useLayout } from '../lib/layout';
import { getItem, KEYS, setItem } from '../lib/storage';
import { C, F, shadow } from '../lib/theme';

const FRIEND = require('../../assets/images/friend-cutout.webp');

const PHASE: Record<Phase, { name: string; bg: string; ink: string; msg: string; tip: string }> = {
  period: { name: 'أيام الدورة', bg: '#FBDDE5', ink: '#7C69B5', msg: 'متعبة شوي.. قربة ماء دافئة وبطانية وكوب مشروب دافئ', tip: 'اشربي سوائل دافئة، ارتاحي، وتناولي أطعمة غنية بالحديد.' },
  normal: { name: 'فترة متوازنة', bg: '#FBEFE6', ink: C.plum, msg: 'مزاجي متوازن ومرتاحة اليوم', tip: 'حافظي على 8 أكواب ماء ونوم كافٍ.' },
  fertile: { name: 'فترة الخصوبة', bg: '#EEE8F8', ink: '#6A5C99', msg: 'طاقتي حلوة هالأيام!', tip: 'هاي الأيام احتمال الحمل بيها أعلى، خذيها بالحسبان.' },
  ovulation: { name: 'يوم التبويض المتوقع', bg: '#E7DFF6', ink: '#6A5C99', msg: 'طاقتي عالية اليوم وأحس بإشراقة!', tip: 'يوم مثالي لرياضة خفيفة أو نشاط تحبّينه.' },
  pms: { name: 'ما قبل الدورة', bg: '#F9DDD2', ink: '#9A4B26', msg: 'أحس بشوية نعاس وتقلّب مزاج اليوم.. خلينا نرتاح سوا', tip: 'قلّلي الملح والكافيين، وجرّبي مشياً هادئاً 15 دقيقة.' },
};

// after a written number: 1 يوم, 2–10 أيام, 11+ يوم
const dayWord = (n: number) => (n >= 2 && n <= 10 ? 'أيام' : 'يوم');

const LEGEND: Exclude<DayKind, 'normal'>[] = ['period', 'predicted', 'fertile', 'ovulation', 'pms'];

export default function CycleHome() {
  const L = useLayout();
  const now = new Date();
  const [loaded, setLoaded] = useState(false);
  const [settings, setSettings] = useState<CycleSettings | null>(null);
  const [editing, setEditing] = useState(false);
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [show, setShow] = useState<Partial<Record<DayKind, boolean>>>({});
  const params = useLocalSearchParams<{ add?: string }>();
  const [adding, setAdding] = useState(params.add === '1');
  const [manual, setManual] = useState<CycleSettings | null>(null);
  const [periods, setPeriods] = useState<Period[]>([]);

  useEffect(() => {
    (async () => {
      let m: CycleSettings | null = null;
      const v = await getItem(KEYS.cycle);
      if (v) try { m = clampSettings(JSON.parse(v)); } catch { /* bad value: ask again */ }
      let list = await readJSON<Period[]>(DATA.periods, []);
      // older versions kept only start days
      const old = await readJSON<string[]>(KEYS.periods, []);
      if (old.length || (m && !list.length)) {
        list = sortPeriods([...list, ...old.map(s => ({ s })), ...(m ? [{ s: m.lastStart }] : [])]);
        await writeJSON(DATA.periods, list);
        await setItem(KEYS.periods, '[]');
      }
      setManual(m);
      setPeriods(list);
      setSettings(settingsFrom(list, m));
      setLoaded(true);
    })();
  }, []);

  const save = async (s: CycleSettings) => {
    const c = clampSettings(s);
    setManual(c);
    setEditing(false);
    setYm({ y: now.getFullYear(), m: now.getMonth() });
    await setItem(KEYS.cycle, JSON.stringify(c));
    // the setup's start day is a logged period too
    const list = sortPeriods([...periods.filter(p => p.s !== c.lastStart), { s: c.lastStart, e: periods.find(p => p.s === c.lastStart)?.e ?? null }]);
    setPeriods(list);
    await writeJSON(DATA.periods, list);
    setSettings(settingsFrom(list, c));
  };
  const isLogged = (k: string) => periods.some(p => k >= p.s && k <= (p.e || p.s));
  const moveMonth = (d: number) => setYm(({ y, m }) => ({ y: y + Math.floor((m + d) / 12), m: (m + d + 12) % 12 }));

  if (!loaded) return <Screen><View /></Screen>;
  if (settings && adding) {
    return (
      <AddPeriod
        logged={isLogged}
        onSave={async (s, e) => {
          // keep every logged period; the newest one drives the predictions
          const list = sortPeriods([...periods.filter(p => p.s !== s), { s, e }]);
          setPeriods(list);
          await writeJSON(DATA.periods, list);
          setSettings(settingsFrom(list, manual));
          setAdding(false);
          setYm({ y: now.getFullYear(), m: now.getMonth() });
        }}
        onCancel={() => setAdding(false)}
      />
    );
  }
  if (!settings || editing) {
    return <Setup initial={manual ?? settings} onSave={save} onCancel={settings ? () => setEditing(false) : undefined} />;
  }

  const t = today(settings, now);
  const ph = PHASE[t?.phase ?? 'normal'];
  const two = L.columns(320, 2) > 1;
  const phaseCard = (
    <View style={[styles.card, { backgroundColor: ph.bg }, two && { flex: 1 }]}>
      <View style={styles.phaseRow}>
        <View style={styles.phaseText}>
          <Text style={[styles.pill, { color: ph.ink }]}>{t?.late ? 'الدورة متأخرة' : ph.name}</Text>
          {t ? (
            <View style={styles.bigRow}>
              <Text style={[styles.big, { color: ph.ink }]}>{t.late ? t.late : t.phase === 'period' ? t.dayInCycle : t.daysToNext}</Text>
              <Text style={[styles.bigLabel, { color: ph.ink }]}>
                {t.late ? `${dayWord(t.late)} تأخير` : t.phase === 'period' ? 'اليوم من الدورة' : t.daysToNext === 0 ? 'الدورة متوقعة اليوم' : `${dayWord(t.daysToNext)} على الدورة الجاية`}
              </Text>
            </View>
          ) : null}
          <View style={styles.bubble}>
            <Text style={styles.msg}>{t?.late ? 'تأخرت الدورة شوي.. إذا بدأت سجّليها هنا حتى أحسب الجاية صح.' : ph.msg}</Text>
          </View>
        </View>
        <Image source={FRIEND} style={{ width: 92, height: 132 }} contentFit="contain" accessibilityLabel="صديقتكِ في التطبيق" />
      </View>
      <View style={styles.tipRow}>
        <Drop color={ph.ink} />
        <Text style={styles.tip}>
          {t && t.late >= 7 ? 'إذا تأخرت أكثر من أسبوع، سوّي فحص حمل أو راجعي طبيبتكِ.' : ph.tip}
        </Text>
      </View>
      <Pressable onPress={() => setAdding(true)} accessibilityRole="button" style={styles.logBtn}>
        <Text style={[styles.logText, { color: ph.ink }]}>+ إضافة دورة</Text>
      </Pressable>
    </View>
  );

  const calendarCard = (
    <View style={[styles.card, styles.glass, two && { flex: 1 }]}>
      <MonthCalendar year={ym.y} month={ym.m} onMonth={moveMonth} settings={settings} show={show} logged={isLogged} />
      <View style={styles.legend}>
        {LEGEND.map(k => {
          const on = show[k] ?? true;
          const st = DAY_STYLE[k];
          return (
            <Pressable
              key={k}
              onPress={() => setShow({ ...show, [k]: !on })}
              accessibilityRole="switch"
              accessibilityState={{ checked: on }}
              style={[styles.chip, on && styles.chipOn]}>
              <View style={[styles.swatch, { backgroundColor: st.bg }, st.border ? { borderWidth: 1.5, borderStyle: 'dashed', borderColor: st.border } : null]} />
              <Text style={styles.chipText}>{st.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.note}>المواعيد تقديرية حسب طول دورتكِ، وكل جسم يختلف شوي.</Text>
    </View>
  );

  return (
    <Screen maxWidth="wide">
      <View style={[styles.header, { paddingHorizontal: L.gutter }]}>
        <Text style={styles.date}>{AR_WEEKDAYS[now.getDay()]}، {now.getDate()} {AR_MONTHS[now.getMonth()]}</Text>
        <View style={styles.headBtns}>
          <IconBtn label="تعديل معلومات الدورة" onPress={() => setEditing(true)} path="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />
          <IconBtn label="تغيير حالتي" onPress={() => router.replace('/status')} path="M4 7h13l-3-3M20 17H7l3 3" />
        </View>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: L.gutter, paddingBottom: 24, gap: 12 }} showsVerticalScrollIndicator={false}>
        {two ? (
          <Grid minItem={320} max={2} gap={16}>
            {phaseCard}
            {calendarCard}
          </Grid>
        ) : (
          <>
            {phaseCard}
            {calendarCard}
          </>
        )}
        <View style={[styles.card, styles.glass, styles.facts]}>
          <Fact label="طول الدورة" value={`${settings.cycleLen} ${dayWord(settings.cycleLen)}`} />
          <Fact label="أيام النزول" value={`${settings.periodLen} ${dayWord(settings.periodLen)}`} />
          {t ? <Fact label="الدورة الجاية" value={`${t.nextStart.getDate()} ${AR_MONTHS[t.nextStart.getMonth()]}`} /> : null}
        </View>
      </ScrollView>
      <TabBar tabs={CYCLE_TABS} active="home" />
    </Screen>
  );
}

/** First run (or edit): the first day of the last period, cycle length and period length. */
function Setup({ initial, onSave, onCancel }: { initial: CycleSettings | null; onSave: (s: CycleSettings) => void; onCancel?: () => void }) {
  const L = useLayout();
  const now = new Date();
  const start = initial ? fromKey(initial.lastStart) : now;
  const [ym, setYm] = useState({ y: start.getFullYear(), m: start.getMonth() });
  const [picked, setPicked] = useState<string | null>(initial?.lastStart ?? null);
  const [cycleLen, setCycleLen] = useState(initial?.cycleLen ?? DEFAULTS.cycleLen);
  const [periodLen, setPeriodLen] = useState(initial?.periodLen ?? DEFAULTS.periodLen);
  const two = L.columns(320, 2) > 1;
  const moveMonth = (d: number) => setYm(({ y, m }) => ({ y: y + Math.floor((m + d) / 12), m: (m + d + 12) % 12 }));

  const dateCard = (
    <View style={[styles.card, styles.glass, two && { flex: 1 }]}>
      <Text style={styles.q}>شوكت بدأت آخر دورة؟</Text>
      <Text style={styles.hint}>اختاري أول يوم نزلت بيه.</Text>
      <MonthCalendar year={ym.y} month={ym.m} onMonth={moveMonth} settings={null} selected={picked} onPick={setPicked} maxKey={toKey(now)} />
    </View>
  );
  const lengthsCard = (
    <View style={[styles.card, styles.glass, { gap: 16 }, two && { flex: 1 }]}>
      <Stepper label="كم يوم تطول دورتكِ عادةً؟" hint="من أول يوم نزول لأول يوم بالدورة الجاية" value={cycleLen} unit="يوم" min={LIMITS.cycle.min} max={LIMITS.cycle.max} onChange={setCycleLen} />
      {cycleLen > LIMITS.cycle.normalMax ? <Text style={styles.warn}>الدورة الأطول من 35 يوم تستاهل مراجعة طبيبتكِ.</Text> : null}
      <Stepper label="كم يوم يستمر النزول؟" value={periodLen} unit="أيام" min={LIMITS.period.min} max={LIMITS.period.max} onChange={setPeriodLen} />
      <Text style={styles.hint}>ما تعرفين بالضبط؟ خليها 28 و5، وتكدرين تعدلينها بعدين.</Text>
    </View>
  );

  return (
    <Screen maxWidth={two ? 'content' : 'reading'}>
      <ScrollView contentContainerStyle={[{ padding: L.gutter, gap: 14, flexGrow: 1 }, L.isTablet && { justifyContent: 'center' }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.setupTitle} accessibilityRole="header">خلينا نتعرف على دورتكِ</Text>
        {two ? (
          <Grid minItem={320} max={2} gap={16}>
            {dateCard}
            {lengthsCard}
          </Grid>
        ) : (
          <>
            {dateCard}
            {lengthsCard}
          </>
        )}
        <View style={{ gap: 10, marginTop: 4 }}>
          <View style={{ opacity: picked ? 1 : 0.5 }} pointerEvents={picked ? 'auto' : 'none'}>
            <PrimaryButton label={picked ? 'حفظ' : 'اختاري تاريخ آخر دورة'} onPress={() => picked && onSave({ lastStart: picked, cycleLen, periodLen })} />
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

/** Log a period: tap the first day, then (optionally) the last day. Opens on today. */
function AddPeriod({ logged, onSave, onCancel }: { logged: (k: string) => boolean; onSave: (s: string, e: string | null) => void; onCancel: () => void }) {
  const L = useLayout();
  const now = new Date();
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const moveMonth = (d: number) => setYm(({ y, m }) => ({ y: y + Math.floor((m + d) / 12), m: (m + d + 12) % 12 }));
  const nice = (k: string) => { const p = fromKey(k); return `${p.getDate()} ${AR_MONTHS[p.getMonth()]}`; };
  const pick = (k: string) => {
    if (!start || end || k < start) { setStart(k); setEnd(null); }
    else if (k === start) setEnd(null);
    else setEnd(k);
  };
  return (
    <Screen maxWidth="reading">
      <ScrollView contentContainerStyle={[{ padding: L.gutter, gap: 14, flexGrow: 1 }, L.isTablet && { justifyContent: 'center' }]} showsVerticalScrollIndicator={false}>
        <Text style={styles.setupTitle} accessibilityRole="header">إضافة دورة</Text>
        <View style={[styles.card, styles.glass]}>
          <Text style={styles.q}>{!start ? 'شوكت بدأت الدورة؟' : 'وشوكت خلصت؟'}</Text>
          <Text style={styles.hint}>{!start ? 'اضغطي على أول يوم نزلت بيه 🌸' : 'اضغطي على آخر يوم، أو احفظي بدونه إذا بعدها مستمرة.'}</Text>
          <MonthCalendar year={ym.y} month={ym.m} onMonth={moveMonth} settings={null} selected={start} selectedEnd={end} onPick={pick} maxKey={toKey(now)} logged={logged} />
          {start && logged(start) ? <Text style={styles.warn}>هذا اليوم ضمن دورة مسجّلة، راح تتحدّث.</Text> : null}
        </View>
        <View style={{ opacity: start ? 1 : 0.5 }} pointerEvents={start ? 'auto' : 'none'}>
          <PrimaryButton label={start ? `حفظ: ${nice(start)}${end ? ' ← ' + nice(end) : ''}` : 'اختاري تاريخ البداية'} onPress={() => start && onSave(start, end)} />
        </View>
        <Pressable onPress={onCancel} accessibilityRole="button" style={styles.cancel}>
          <Text style={styles.cancelText}>إلغاء</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

function Stepper({ label, hint, value, unit, min, max, onChange }: { label: string; hint?: string; value: number; unit: string; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.q}>{label}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <View style={styles.stepper}>
        <StepBtn label={`زيادة ${label}`} sign="+" disabled={value >= max} onPress={() => onChange(Math.min(max, value + 1))} />
        <Text style={styles.stepVal} accessibilityLiveRegion="polite">
          {value} <Text style={styles.stepUnit}>{unit}</Text>
        </Text>
        <StepBtn label={`نقصان ${label}`} sign="−" disabled={value <= min} onPress={() => onChange(Math.max(min, value - 1))} />
      </View>
    </View>
  );
}

function StepBtn({ label, sign, disabled, onPress }: { label: string; sign: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} style={[styles.stepBtn, disabled && { opacity: 0.4 }]}>
      <Text style={styles.stepSign}>{sign}</Text>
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

function Drop({ color }: { color: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" style={{ marginTop: 3 }}>
      <Path d="M12 3c3 4 5 6.5 5 9.5a5 5 0 0 1-10 0C7 9.5 9 7 12 3z" />
    </Svg>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12, paddingBottom: 8, gap: 8 },
  date: { flexShrink: 1, fontFamily: F.titleBold, fontSize: 18, color: C.plum },
  headBtns: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...shadow('#8B78CE', 0.1, 8, 2) },
  card: { borderRadius: 26, padding: 14 },
  glass: { backgroundColor: 'rgba(255,255,255,0.72)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.95)', ...shadow('#8B78CE', 0.07, 16, 4) },
  phaseRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  phaseText: { flex: 1, minWidth: 0, gap: 6 },
  pill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.75)', fontFamily: F.bodySemi, fontSize: 12, overflow: 'hidden' },
  bigRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' },
  big: { fontFamily: F.title, fontSize: 48, lineHeight: 60 },
  bigLabel: { flexShrink: 1, fontFamily: F.bodySemi, fontSize: 14 },
  bubble: { backgroundColor: 'rgba(255,255,255,0.65)', borderRadius: 16, borderBottomLeftRadius: 4, paddingHorizontal: 10, paddingVertical: 8 },
  msg: { fontFamily: F.body, fontSize: 13, lineHeight: 21, color: C.ink },
  tipRow: { flexDirection: 'row', gap: 6, alignItems: 'flex-start', marginTop: 10 },
  tip: { flex: 1, fontFamily: F.body, fontSize: 12.5, lineHeight: 20, color: '#5A4E5E' },
  logBtn: { marginTop: 12, minHeight: TOUCH.min, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  logText: { fontFamily: F.bodySemi, fontSize: 14 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 36, paddingHorizontal: 10, borderRadius: 18, borderWidth: 1, borderColor: 'rgba(152,132,210,0.35)' },
  chipOn: { backgroundColor: '#F3EFFB', borderColor: '#9884D2' },
  swatch: { width: 12, height: 12, borderRadius: 4 },
  chipText: { fontFamily: F.body, fontSize: 12, color: '#5A4E5E' },
  note: { marginTop: 8, fontFamily: F.body, fontSize: 11.5, lineHeight: 18, color: C.muted },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fact: { flexGrow: 1, flexBasis: 90, minWidth: 0, alignItems: 'center', paddingVertical: 4 },
  factLabel: { fontFamily: F.body, fontSize: 12, color: C.muted },
  factValue: { fontFamily: F.bodySemi, fontSize: 15, color: C.ink, textAlign: 'center' },
  setupTitle: { fontFamily: F.title, fontSize: 24, color: C.plum, textAlign: 'center', marginTop: 8 },
  q: { fontFamily: F.bodySemi, fontSize: 15, color: C.ink },
  hint: { fontFamily: F.body, fontSize: 12.5, lineHeight: 20, color: C.muted, marginBottom: 6 },
  warn: { fontFamily: F.body, fontSize: 12.5, lineHeight: 20, color: '#9A4B26' },
  stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.white, borderRadius: 24, padding: 4, borderWidth: 1.5, borderColor: C.lilacLight },
  stepBtn: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, backgroundColor: C.lilacBg, alignItems: 'center', justifyContent: 'center' },
  stepSign: { fontFamily: F.bodySemi, fontSize: 22, color: C.plum, lineHeight: 26 },
  stepVal: { fontFamily: F.title, fontSize: 24, color: C.plum },
  stepUnit: { fontFamily: F.body, fontSize: 14, color: C.soft },
  cancel: { minHeight: TOUCH.min, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontFamily: F.bodySemi, fontSize: 15, color: C.lilac },
});
