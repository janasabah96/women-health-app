import { Image } from 'expo-image';
import { Avatar } from '../components/Avatar';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Grid } from '../components/Grid';
import { DAY_STYLE, MonthCalendar } from '../components/MonthCalendar';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { CYCLE_TABS, TabBar } from '../components/ui';
import { Period, settingsFrom, sortPeriods } from '../lib/periods';
import { DATA, readJSON, writeJSON } from '../lib/store';
import { clampSettings, CycleSettings, DayKind, DEFAULTS, fromKey, LIMITS, monthName, Phase, today, toKey, weekdayName } from '../lib/cycle';
import { TOUCH, useLayout } from '../lib/layout';
import { gestation } from '../lib/pregnancy';
import { getItem, KEYS, setItem } from '../lib/storage';
import { C, F, shadow } from '../lib/theme';
import { tr, currentLang } from '../lib/i18n';


const PHASE: Record<Phase, { name: string; bg: string; ink: string; msg: string; tip: string }> = {
  period: { name: tr('أيام الدورة', 'Period days'), bg: '#FBDDE5', ink: '#7C69B5', msg: tr('متعبة شوي.. قربة ماء دافئة وبطانية وكوب مشروب دافئ', 'A bit tired.. a hot water bottle, a blanket and a warm drink'), tip: tr('اشربي سوائل دافئة، ارتاحي، وتناولي أطعمة غنية بالحديد.', 'Drink warm fluids, rest, and eat iron-rich foods.') },
  normal: { name: tr('فترة متوازنة', 'Balanced phase'), bg: '#FBEFE6', ink: C.plum, msg: tr('مزاجي متوازن ومرتاحة اليوم', 'My mood is balanced and I feel good today'), tip: tr('حافظي على 8 أكواب ماء ونوم كافٍ.', 'Keep up 8 glasses of water and enough sleep.') },
  fertile: { name: tr('فترة الخصوبة', 'Fertile window'), bg: '#EEE8F8', ink: '#6A5C99', msg: tr('طاقتي حلوة هالأيام!', 'My energy is lovely these days!'), tip: tr('هاي الأيام احتمال الحمل بيها أعلى، خذيها بالحسبان.', 'Pregnancy is more likely on these days, keep that in mind.') },
  ovulation: { name: tr('يوم التبويض المتوقع', 'Expected ovulation day'), bg: '#E7DFF6', ink: '#6A5C99', msg: tr('طاقتي عالية اليوم وأحس بإشراقة!', 'My energy is high today and I feel radiant!'), tip: tr('يوم مثالي لرياضة خفيفة أو نشاط تحبّينه.', 'A perfect day for light exercise or something you love.') },
  pms: { name: tr('ما قبل الدورة', 'Before your period'), bg: '#F9DDD2', ink: '#9A4B26', msg: tr('أحس بشوية نعاس وتقلّب مزاج اليوم.. خلينا نرتاح سوا', 'I feel a bit sleepy and moody today.. let\'s rest together'), tip: tr('قلّلي الملح والكافيين، وجرّبي مشياً هادئاً 15 دقيقة.', 'Cut down on salt and caffeine, and try a calm 15-minute walk.') },
};

// after a written number: 1 يوم, 2–10 أيام, 11+ يوم
const dayWord = (n: number) => (n >= 2 && n <= 10 ? tr('أيام', 'days') : tr('يوم', 'day'));

const LEGEND: Exclude<DayKind, 'normal'>[] = ['period', 'predicted', 'fertile', 'ovulation', 'pms'];

export default function CycleHome() {
  const L = useLayout();
  const now = new Date();
  const [loaded, setLoaded] = useState(false);
  const [settings, setSettings] = useState<CycleSettings | null>(null);
  const [editing, setEditing] = useState(false);
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [show, setShow] = useState<Partial<Record<DayKind, boolean>>>({});
  const params = useLocalSearchParams<{ add?: string; d?: string }>();
  // «إضافة دورة» is its own window (pushed with ?add=1), so «رجوع» brings her back to the calendar
  const adding = params.add === '1';
  const addFrom = params.d ?? null;
  const closeAdd = () => (router.canGoBack() ? router.back() : router.replace('/cycle'));
  const [manual, setManual] = useState<CycleSettings | null>(null);
  const [periods, setPeriods] = useState<Period[]>([]);

  // reload whenever the calendar shows again (e.g. after adding a period in its own window)
  useFocusEffect(useCallback(() => {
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
  }, []));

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
        initial={addFrom}
        onSave={async (s, e) => {
          // keep every logged period; the newest one drives the predictions
          const list = sortPeriods([...periods.filter(p => p.s !== s), { s, e }]);
          setPeriods(list);
          await writeJSON(DATA.periods, list);
          setSettings(settingsFrom(list, manual));
          closeAdd();
        }}
        onCancel={closeAdd}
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
          <Text style={[styles.pill, { color: ph.ink }]}>{t?.late ? tr('الدورة متأخرة', 'Period is late') : ph.name}</Text>
          {t ? (
            <View style={styles.bigRow}>
              <Text style={[styles.big, { color: ph.ink }]}>{t.late ? t.late : t.phase === 'period' ? t.dayInCycle : t.daysToNext}</Text>
              <Text style={[styles.bigLabel, { color: ph.ink }]}>
                {t.late ? tr(`${dayWord(t.late)} تأخير`, `${dayWord(t.late)} late`) : t.phase === 'period' ? tr('اليوم من الدورة', 'day of your period') : t.daysToNext === 0 ? tr('الدورة متوقعة اليوم', 'Period expected today') : tr(`${dayWord(t.daysToNext)} على الدورة الجاية`, `${dayWord(t.daysToNext)} until your next period`)}
              </Text>
            </View>
          ) : null}
          <View style={styles.bubble}>
            <Text style={styles.msg}>{t?.late ? tr('تأخرت الدورة شوي.. إذا بدأت سجّليها هنا حتى أحسب الجاية صح.', 'Your period is a little late.. when it starts, log it here so I can work out the next one.') : ph.msg}</Text>
          </View>
        </View>
        <Avatar kind="cutout" width={92} height={132} accessibilityLabel={tr('صديقتكِ في التطبيق', 'Your friend in the app')} />
      </View>
      <View style={styles.tipRow}>
        <Drop color={ph.ink} />
        <Text style={styles.tip}>
          {t && t.late >= 7 ? tr('إذا تأخرت أكثر من أسبوع، سوّي فحص حمل أو راجعي طبيبتكِ.', 'If it\'s more than a week late, take a pregnancy test or see your doctor.') : ph.tip}
        </Text>
      </View>
      <Pressable onPress={() => router.push({ pathname: '/cycle', params: { add: '1' } })} accessibilityRole="button" style={styles.logBtn}>
        <Text style={[styles.logText, { color: ph.ink }]}>{tr('+ إضافة دورة', '+ Add period')}</Text>
      </Pressable>
    </View>
  );

  const calendarCard = (
    <View style={[styles.card, styles.glass, two && { flex: 1 }]}>
      <MonthCalendar year={ym.y} month={ym.m} onMonth={moveMonth} settings={settings} show={show} logged={isLogged}
        onDayPress={k => router.push({ pathname: '/cycle', params: k <= toKey(now) ? { add: '1', d: k } : { add: '1' } })} />
      <Text style={styles.note}>{tr('اضغطي على أي يوم حتى تسجّلين دورة، أو إذا صرتِ حامل 🤰', 'Tap any day to log a period, or if you\'re pregnant 🤰')}</Text>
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
              <Text style={styles.chipText}>{tr(st.label, st.en)}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.note}>{tr('المواعيد تقديرية حسب طول دورتكِ، وكل جسم يختلف شوي.', 'Dates are estimates based on your cycle length, and every body is a little different.')}</Text>
    </View>
  );

  return (
    <Screen maxWidth="wide">
      <View style={[styles.header, { paddingHorizontal: L.gutter }]}>
        <Text style={styles.date}>{weekdayName(now.getDay())}{tr('،', ',')} {now.getDate()} {monthName(now.getMonth())}</Text>
        <View style={styles.headBtns}>
          <IconBtn label={tr('تعديل معلومات الدورة', 'Edit cycle details')} onPress={() => setEditing(true)} path="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />
          <IconBtn label={tr('تغيير حالتي', 'Change my status')} onPress={() => router.push('/status')} path="M4 7h13l-3-3M20 17H7l3 3" />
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
          <Fact label={tr('طول الدورة', 'Cycle length')} value={`${settings.cycleLen} ${dayWord(settings.cycleLen)}`} />
          <Fact label={tr('أيام النزول', 'Period length')} value={`${settings.periodLen} ${dayWord(settings.periodLen)}`} />
          {t ? <Fact label={tr('الدورة الجاية', 'Next period')} value={`${t.nextStart.getDate()} ${monthName(t.nextStart.getMonth())}`} /> : null}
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
      <Text style={styles.q}>{tr('شوكت بدأت آخر دورة؟', 'When did your last period start?')}</Text>
      <Text style={styles.hint}>{tr('اختاري أول يوم نزلت بيه.', 'Pick the first day of bleeding.')}</Text>
      <MonthCalendar year={ym.y} month={ym.m} onMonth={moveMonth} settings={null} selected={picked} onPick={setPicked} maxKey={toKey(now)} />
    </View>
  );
  const lengthsCard = (
    <View style={[styles.card, styles.glass, { gap: 16 }, two && { flex: 1 }]}>
      <Stepper label={tr('كم يوم تطول دورتكِ عادةً؟', 'How long is your cycle usually?')} hint={tr('من أول يوم نزول لأول يوم بالدورة الجاية', 'From the first day of one period to the first day of the next')} value={cycleLen} unit={tr('يوم', 'days')} min={LIMITS.cycle.min} max={LIMITS.cycle.max} onChange={setCycleLen} />
      {cycleLen > LIMITS.cycle.normalMax ? <Text style={styles.warn}>{tr('الدورة الأطول من 35 يوم تستاهل مراجعة طبيبتكِ.', 'A cycle longer than 35 days is worth checking with your doctor.')}</Text> : null}
      <Stepper label={tr('كم يوم يستمر النزول؟', 'How many days does bleeding last?')} value={periodLen} unit={tr('أيام', 'days')} min={LIMITS.period.min} max={LIMITS.period.max} onChange={setPeriodLen} />
      <Text style={styles.hint}>{tr('ما تعرفين بالضبط؟ خليها 28 و5، وتكدرين تعدلينها بعدين.', 'Not sure? Leave it at 28 and 5, you can change it later.')}</Text>
    </View>
  );

  return (
    <Screen maxWidth={two ? 'content' : 'reading'}>
      <ScrollView contentContainerStyle={[{ padding: L.gutter, gap: 14, flexGrow: 1 }, L.isTablet && { justifyContent: 'center' }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.setupTitle} accessibilityRole="header">{tr('خلينا نتعرف على دورتكِ', 'Let\'s get to know your cycle')}</Text>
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
            <PrimaryButton label={picked ? tr('حفظ', 'Save') : tr('اختاري تاريخ آخر دورة', 'Pick the date of your last period')} onPress={() => picked && onSave({ lastStart: picked, cycleLen, periodLen })} />
          </View>
          {onCancel ? (
            <Pressable onPress={onCancel} accessibilityRole="button" style={styles.cancel}>
              <Text style={styles.cancelText}>{tr('إلغاء', 'Cancel')}</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}

/** Log a period: tap the first day, then (optionally) the last day. Opens on today. */
function AddPeriod({ logged, initial, onSave, onCancel }: { logged: (k: string) => boolean; initial?: string | null; onSave: (s: string, e: string | null) => void; onCancel: () => void }) {
  const L = useLayout();
  const now = new Date();
  const first = initial ? fromKey(initial) : now;
  const [ym, setYm] = useState({ y: first.getFullYear(), m: first.getMonth() });
  const [start, setStart] = useState<string | null>(initial ?? null);
  const [end, setEnd] = useState<string | null>(null);
  // «أنا حامل»: the same calendar now asks for the first day of her last period
  const [preg, setPreg] = useState(false);
  const [lmp, setLmp] = useState<string | null>(null);
  const lmpOk = !!lmp && !!gestation({ lmp }, now);
  const startPregnancy = async () => {
    if (!lmp || !lmpOk) return;
    await setItem(KEYS.pregnancy, JSON.stringify({ lmp }));
    await setItem(KEYS.mode, 'pregnant');
    router.replace('/pregnancy');
  };
  const moveMonth = (d: number) => setYm(({ y, m }) => ({ y: y + Math.floor((m + d) / 12), m: (m + d + 12) % 12 }));
  const nice = (k: string) => { const p = fromKey(k); return `${p.getDate()} ${monthName(p.getMonth())}`; };
  const pick = (k: string) => {
    if (!start || end || k < start) { setStart(k); setEnd(null); }
    else if (k === start) setEnd(null);
    else setEnd(k);
  };
  return (
    <Screen maxWidth="reading">
      <ScrollView contentContainerStyle={[{ padding: L.gutter, gap: 14, flexGrow: 1 }, L.isTablet && { justifyContent: 'center' }]} showsVerticalScrollIndicator={false}>
        {preg ? (
          <>
            <View style={styles.congrats}>
              <Text style={styles.congratsBig}>🎉🤰💜</Text>
              <Text style={styles.setupTitle} accessibilityRole="header">{tr('مبروك يا حلوة!', 'Congratulations!')}</Text>
              <Text style={styles.hint}>{tr('ألف مبروك، الله يتمّم عليكِ بخير. خلّينا نحسب حملكِ بالأسابيع.', 'Many congratulations! Let\'s work out your pregnancy in weeks.')}</Text>
            </View>
            <View style={[styles.card, styles.glass]}>
              <Text style={styles.q}>{tr('دخّلي أول يوم بآخر دورة', 'Enter the first day of your last period')}</Text>
              <Text style={styles.hint}>{tr('من هذا اليوم يبدأ حساب أسابيع الحمل 🌸', 'Your pregnancy weeks are counted from this day 🌸')}</Text>
              <MonthCalendar year={ym.y} month={ym.m} onMonth={moveMonth} settings={null} selected={lmp} onPick={setLmp} maxKey={toKey(now)} logged={logged} />
              {lmp && !lmpOk ? <Text style={styles.warn}>{tr('هذا التاريخ بعيد كلش، تأكدي منه.', 'That date is too long ago, please check it.')}</Text> : null}
            </View>
            <View style={{ opacity: lmpOk ? 1 : 0.5 }} pointerEvents={lmpOk ? 'auto' : 'none'}>
              <PrimaryButton label={lmp ? tr(`احسبي حملي من ${nice(lmp)}`, `Count my pregnancy from ${nice(lmp)}`) : tr('اختاري أول يوم بآخر دورة', 'Pick the first day of your last period')} onPress={startPregnancy} />
            </View>
            <Pressable onPress={() => setPreg(false)} accessibilityRole="button" style={styles.cancel}>
              <Text style={styles.cancelText}>{tr('رجوع', 'Back')}</Text>
            </Pressable>
          </>
        ) : (<>
        <Text style={styles.setupTitle} accessibilityRole="header">{tr('إضافة دورة', 'Add period')}</Text>
        <Pressable onPress={() => { setPreg(true); setLmp(start); }} accessibilityRole="button" style={styles.pregBtn}>
          <Text style={styles.pregIcon}>🤰</Text>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.pregTitle}>{tr('أنا حامل', 'I\'m pregnant')}</Text>
            <Text style={styles.pregSub}>{tr('اضغطي هنا إذا صرتِ حامل، وأحوّلكِ لمتابعة الحمل', 'Tap here if you\'re pregnant and I\'ll switch you to pregnancy tracking')}</Text>
          </View>
        </Pressable>
        <View style={[styles.card, styles.glass]}>
          <Text style={styles.q}>{!start ? tr('شوكت بدأت الدورة؟', 'When did your period start?') : tr('وشوكت خلصت؟', 'And when did it end?')}</Text>
          <Text style={styles.hint}>{!start ? tr('اضغطي على أول يوم نزلت بيه 🌸', 'Tap the first day of bleeding 🌸') : tr('اضغطي على آخر يوم، أو احفظي بدونه إذا بعدها مستمرة.', 'Tap the last day, or save without it if it\'s still going.')}</Text>
          <MonthCalendar year={ym.y} month={ym.m} onMonth={moveMonth} settings={null} selected={start} selectedEnd={end} onPick={pick} maxKey={toKey(now)} logged={logged} />
          {start && logged(start) ? <Text style={styles.warn}>{tr('هذا اليوم ضمن دورة مسجّلة، راح تتحدّث.', 'This day is inside a logged period; it will be updated.')}</Text> : null}
        </View>
        <View style={{ opacity: start ? 1 : 0.5 }} pointerEvents={start ? 'auto' : 'none'}>
          <PrimaryButton label={start ? tr(`حفظ: ${nice(start)}${end ? ' ← ' + nice(end) : ''}`, `Save: ${nice(start)}${end ? ' → ' + nice(end) : ''}`) : tr('اختاري تاريخ البداية', 'Pick the start date')} onPress={() => start && onSave(start, end)} />
        </View>
        <Pressable onPress={onCancel} accessibilityRole="button" style={styles.cancel}>
          <Text style={styles.cancelText}>{tr('إلغاء', 'Cancel')}</Text>
        </Pressable>
        </>)}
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
        <StepBtn label={tr(`زيادة ${label}`, `Increase ${label}`)} sign="+" disabled={value >= max} onPress={() => onChange(Math.min(max, value + 1))} />
        <Text style={styles.stepVal} accessibilityLiveRegion="polite">
          {value} <Text style={styles.stepUnit}>{unit}</Text>
        </Text>
        <StepBtn label={tr(`نقصان ${label}`, `Decrease ${label}`)} sign="−" disabled={value <= min} onPress={() => onChange(Math.max(min, value - 1))} />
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
  pregBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 22, backgroundColor: '#FDEFF4', borderWidth: 1.5, borderColor: '#F3C6D6' },
  pregIcon: { fontSize: 30 },
  pregTitle: { fontFamily: F.title, fontSize: 18, color: '#A8476E', textAlign: 'left' },
  pregSub: { fontFamily: F.body, fontSize: 12.5, color: '#8A5A72', textAlign: 'left' },
  congrats: { alignItems: 'center', gap: 4, paddingTop: 8 },
  congratsBig: { fontSize: 40 },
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
  stepper: { flexDirection: currentLang() === 'en' ? 'row-reverse' : 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.white, borderRadius: 24, padding: 4, borderWidth: 1.5, borderColor: C.lilacLight },
  stepBtn: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, backgroundColor: C.lilacBg, alignItems: 'center', justifyContent: 'center' },
  stepSign: { fontFamily: F.bodySemi, fontSize: 22, color: C.plum, lineHeight: 26 },
  stepVal: { fontFamily: F.title, fontSize: 24, color: C.plum },
  stepUnit: { fontFamily: F.body, fontSize: 14, color: C.soft },
  cancel: { minHeight: TOUCH.min, alignItems: 'center', justifyContent: 'center' },
  cancelText: { fontFamily: F.bodySemi, fontSize: 15, color: C.lilac },
});
