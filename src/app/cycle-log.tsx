import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Card, CYCLE_TABS, Field, H2, P, Page, ui } from '../components/ui';
import { clampSettings, CycleSettings, daysBetween, DEFAULTS, fromKey, LIMITS, monthName } from '../lib/cycle';
import { TOUCH } from '../lib/layout';
import { averageCycle, averagePeriod, Period, sortPeriods } from '../lib/periods';
import { getItem, KEYS, setItem } from '../lib/storage';
import { currentLang, plural, tr } from '../lib/i18n';
import { count, DATA, num, readJSON, useStored, writeJSON } from '../lib/store';
import { C, F } from '../lib/theme';

const nice = (k: string) => { const d = fromKey(k); return `${d.getDate()} ${monthName(d.getMonth())}`; };
const days = (n: number) => (currentLang() === 'en' ? plural(n, 'day', 'days') : count(n, 'يوم', 'يومين', 'أيام'));

export default function CycleLog() {
  const [periods, setPeriods] = useState<Period[]>([]);
  const [manual, setManual] = useState<CycleSettings | null>(null);
  const [open, setOpen] = useState(false);
  const [h, setH] = useStored<string>(DATA.height, '');
  const [w, setW] = useStored<string>(DATA.weight, '');

  useEffect(() => {
    readJSON<Period[]>(DATA.periods, []).then(l => setPeriods(sortPeriods(l)));
    getItem(KEYS.cycle).then(v => { if (v) try { setManual(clampSettings(JSON.parse(v))); } catch { /* none */ } });
  }, []);

  const auto = averageCycle(periods);
  const len = auto ?? manual?.cycleLen ?? DEFAULTS.cycleLen;
  const pLen = averagePeriod(periods);
  const setLen = (v: number) => {
    const c = clampSettings({ lastStart: manual?.lastStart ?? periods[0]?.s ?? '', cycleLen: v, periodLen: manual?.periodLen ?? DEFAULTS.periodLen });
    setManual(c);
    setItem(KEYS.cycle, JSON.stringify(c));
  };
  const remove = (p: Period) => {
    const list = periods.filter(x => x !== p);
    setPeriods(list);
    writeJSON(DATA.periods, list);
  };

  const hm = num(h) / 100, kg = num(w);
  const bmi = hm > 0 && kg > 0 ? kg / (hm * hm) : 0;
  const bmiLabel = !bmi ? '—' : bmi < 18.5 ? tr('أقل من المعدل', 'Below average') : bmi < 25 ? tr('ضمن المعدل', 'Within average') : bmi < 30 ? tr('أعلى من المعدل', 'Above average') : tr('أعلى بكثير من المعدل', 'Well above average');
  const shown = open ? periods : periods.slice(0, 1);

  return (
    <Page title={tr('سجلّ دورتي', 'My period log')} tabs={CYCLE_TABS} active="log">
      <Card>
        <View style={styles.headRow}>
          <H2>{tr('الدورات السابقة', 'Past periods')}</H2>
          <Btn label={tr('+ إضافة دورة', '+ Add period')} kind="soft" onPress={() => router.push({ pathname: '/cycle', params: { add: '1' } })} />
        </View>
        {!periods.length ? <P>{tr('ما سجّلتِ أي دورة لهسه. اضغطي «+ إضافة دورة» واختاري تاريخ البداية.', 'You haven\'t logged a period yet. Tap “+ Add period” and pick the start date.')}</P> : null}
        {shown.map((p, i) => {
          const n = p.e ? daysBetween(fromKey(p.s), fromKey(p.e)) + 1 : null;
          return (
            <View key={p.s} style={styles.period}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.range}>{nice(p.s)}{p.e ? ` ← ${nice(p.e)}` : ''}</Text>
                <Text style={styles.sub}>{n ? days(n) : tr('بدون نهاية', 'No end date')}{i === 0 ? tr(' · آخر دورة', ' · Latest period') : ''}</Text>
              </View>
              <Pressable onPress={() => remove(p)} accessibilityRole="button" accessibilityLabel={tr(`حذف دورة ${nice(p.s)}`, `Delete period ${nice(p.s)}`)} style={styles.del}>
                <Text style={styles.delText}>×</Text>
              </Pressable>
            </View>
          );
        })}
        {periods.length > 1 ? (
          <Btn kind="ghost" label={open ? tr('إخفاء الدورات الأقدم', 'Hide older periods') : tr(`عرض كل الدورات (${periods.length})`, `Show all periods (${periods.length})`)} onPress={() => setOpen(!open)} />
        ) : null}
        <View style={styles.lenRow}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.range}>{tr('متوسط طول الدورة', 'Average cycle length')}</Text>
            <Text style={styles.sub}>{auto ? tr('محسوب تلقائياً من دوراتكِ المسجّلة', 'Worked out from your logged periods') : tr('سجّلي دورتين أو أكثر حتى ينحسب تلقائياً', 'Log two or more periods to work it out automatically')}</Text>
          </View>
          {auto ? null : <Step sign="−" label={tr('إنقاص', 'Decrease')} disabled={len <= LIMITS.cycle.min} onPress={() => setLen(len - 1)} />}
          <Text style={styles.len}>{days(len)}</Text>
          {auto ? null : <Step sign="+" label={tr('زيادة', 'Increase')} disabled={len >= LIMITS.cycle.max} onPress={() => setLen(len + 1)} />}
        </View>
        {pLen ? <P size={12.5} color={C.muted}>{tr('متوسط أيام النزول:', 'Average period length:')} {days(pLen)}</P> : null}
      </Card>

      <Card>
        <H2>{tr('الطول والوزن', 'Height and weight')}</H2>
        <View style={ui.rowWrap}>
          <Field label={tr('الطول (سم)', 'Height (cm)')} value={h} onChangeText={setH} keyboardType="number-pad" placeholder="162" />
          <Field label={tr('الوزن (كغ)', 'Weight (kg)')} value={w} onChangeText={setW} keyboardType="decimal-pad" placeholder="58" />
        </View>
        <View style={styles.bmi}>
          <Text style={styles.bmiNum}>{bmi ? bmi.toFixed(1) : '—'}</Text>
          <Text style={styles.sub}>{tr('مؤشر كتلة الجسم:', 'Body mass index:')} <Text style={{ fontFamily: F.bodySemi }}>{bmiLabel}</Text></Text>
        </View>
      </Card>
    </Page>
  );
}

function Step({ sign, label, disabled, onPress }: { sign: string; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} style={[styles.step, disabled && { opacity: 0.4 }]}>
      <Text style={styles.stepText}>{sign}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  period: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8, paddingEnd: 4, borderRadius: 16, backgroundColor: '#FBEFF1' },
  range: { fontFamily: F.bodySemi, fontSize: 14, color: C.ink },
  sub: { fontFamily: F.body, fontSize: 12.5, lineHeight: 20, color: C.muted },
  del: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, alignItems: 'center', justifyContent: 'center' },
  delText: { fontSize: 22, color: '#A8475C' },
  lenRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, padding: 10, borderRadius: 16, backgroundColor: '#ECE6F8', flexWrap: 'wrap' },
  len: { fontFamily: F.title, fontSize: 18, color: C.plum, minWidth: 64, textAlign: 'center' },
  step: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: F.bodySemi, fontSize: 22, color: C.plum },
  bmi: { flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' },
  bmiNum: { fontFamily: F.title, fontSize: 30, color: C.plum },
});
