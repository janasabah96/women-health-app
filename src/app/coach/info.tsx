import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Btn, Card, Chips, Field, Notice, ui } from '../../components/ui';
import { Grid } from '../../components/Grid';
import { useI18n } from '../../lib/i18n';
import { num } from '../../lib/store';
import { F } from '../../lib/theme';
import type { Activity, Condition, Equipment, Goal, Sex, Surgery } from '../../coach/engine';
import { ACTIVITIES, CONDITIONS, DIASTASIS, EQUIPMENT, GOALS, SEXES, SURGERIES } from '../../coach/labels';
import { today, useCoach } from '../../coach/store';
import { K } from '../../coach/theme';
import { CoachPage, cs } from '../../coach/ui';

const STEPS = 4;
const FEMALE_ONLY_C: Condition[] = ['pregnant', 'breastfeeding', 'pcos'];

/** Her information, in four short steps: body and goal, activity, health and surgeries, measurements. */
export default function CoachInfo() {
  const { t } = useI18n();
  const params = useLocalSearchParams<{ name?: string }>();
  const { profile, setProfile, loaded } = useCoach();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(params.name ?? '');
  const [age, setAge] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [target, setTarget] = useState('');
  const [goal, setGoal] = useState<Goal>('lose');
  const [sex, setSex] = useState<Sex>('f');
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [activity, setActivity] = useState<Activity>('light');
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [surgeries, setSurgeries] = useState<Surgery[]>([]);
  const [m, setM] = useState({ waist: '', hips: '', chest: '', underbust: '', arm: '' });
  const [err, setErr] = useState('');

  // editing: start from what she saved
  useEffect(() => {
    if (!loaded || !profile) return;
    setName(params.name || profile.name);
    setAge(String(profile.age)); setHeight(String(profile.heightCm)); setWeight(String(profile.weightKg));
    setTarget(profile.targetKg ? String(profile.targetKg) : '');
    setGoal(profile.goal); setSex(profile.sex ?? 'f'); setEquipment(profile.equipment ?? null); setActivity(profile.activity); setConditions(profile.conditions); setSurgeries(profile.surgeries);
    const s = (v?: number | null) => (v ? String(v) : '');
    setM({ waist: s(profile.measures.waist), hips: s(profile.measures.hips), chest: s(profile.measures.chest), underbust: s(profile.measures.underbust), arm: s(profile.measures.arm) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);

  const toggle = <T,>(list: T[], set: (v: T[]) => void, v: T) => set(list.includes(v) ? list.filter(x => x !== v) : [...list, v]);

  const check = (): string => {
    if (step === 0) {
      const a = num(age), h = num(height), w = num(weight), tg = num(target);
      if (!(a >= 13 && a <= 90)) return t('اكتبي عمرج (١٣-٩٠ سنة)', 'Enter your age (13–90)');
      if (!(h >= 120 && h <= 220)) return t('اكتبي طولج بالسنتيمتر (مثلاً ١٦٠)', 'Enter your height in cm (e.g. 160)');
      if (!(w >= 30 && w <= 300)) return t('اكتبي وزنج بالكيلو (مثلاً ٧٠)', 'Enter your weight in kg (e.g. 70)');
      if (target && !(tg >= 30 && tg <= 300)) return t('الوزن اللي تريدين توصليله لازم يكون بين ٣٠ و٣٠٠', 'Target weight must be between 30 and 300');
      if (target && goal === 'lose' && tg >= w) return t('الوزن الهدف لازم يكون أقل من وزنج الحالي', 'Target weight must be below your current weight');
      if (target && goal === 'gain' && tg <= w) return t('الوزن الهدف لازم يكون أكثر من وزنج الحالي', 'Target weight must be above your current weight');
    }
    if (step === 3) {
      for (const v of Object.values(m)) if (v && !(num(v) >= 15 && num(v) <= 250)) return t('القياسات بالسنتيمتر بين ١٥ و٢٥٠', 'Measurements in cm between 15 and 250');
    }
    return '';
  };

  const next = () => {
    const e = check();
    setErr(e);
    if (e) return;
    if (step < STEPS - 1) return setStep(step + 1);
    const mm = (v: string) => (v ? num(v) : null);
    setProfile({
      name: name || profile?.name || '',
      age: num(age), heightCm: num(height), weightKg: num(weight),
      targetKg: target ? num(target) : null,
      goal, activity, sex, equipment: equipment ?? (sex === 'm' ? 'heavy' : 'light'),
      conditions: sex === 'm' ? conditions.filter(c => !FEMALE_ONLY_C.includes(c)) : conditions,
      surgeries: sex === 'm' ? surgeries.filter(x => x !== 'csection') : surgeries,
      measures: { waist: mm(m.waist), hips: mm(m.hips), chest: mm(m.chest), underbust: mm(m.underbust), arm: mm(m.arm) },
      diet: profile?.diet ?? null,
      start: profile?.start ?? today(),
      seed: profile?.seed ?? Math.floor(Math.random() * 1e9),
    });
    router.replace('/coach/result');
  };

  const titles = [t('جسمج وهدفج', 'Your body and goal'), t('نشاطج اليومي', 'Your daily activity'), t('حالتج الصحية', 'Your health'), t('قياسات جسمج', 'Your measurements')];

  return (
    <CoachPage title={titles[step]} back={step ? undefined : '/coach/name'}>
      <View style={styles.dots} accessibilityLabel={t(`الخطوة ${step + 1} من ${STEPS}`, `Step ${step + 1} of ${STEPS}`)}>
        {Array.from({ length: STEPS }, (_, i) => <View key={i} style={[styles.dot, i === step && styles.dotOn, i < step && { backgroundColor: K.lilacDeep }]} />)}
      </View>
      {name ? <Text style={cs.p}>{t(`${name}، خبريني عنج حتى أسويلج خطة تناسبج بالضبط`, `${name}, tell me about you so I can make a plan that fits you exactly`)}</Text> : null}

      {step === 0 && (
        <>
          <Card>
            <View style={ui.rowWrap}>
              <Field label={t('العمر (سنة)', 'Age (years)')} value={age} onChangeText={setAge} keyboardType="number-pad" maxLength={3} />
              <Field label={t('الطول (سم)', 'Height (cm)')} value={height} onChangeText={setHeight} keyboardType="decimal-pad" maxLength={5} />
              <Field label={t('الوزن (كغ)', 'Weight (kg)')} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" maxLength={5} />
            </View>
          </Card>
          <Card>
            <Text style={cs.h}>{t('الجنس', 'Sex')}</Text>
            <Chips options={SEXES()} value={sex} onChange={setSex} />
            <Text style={cs.small}>{t('يغير حساب السعرات وأوزان التمارين', 'Changes the calorie maths and training loads')}</Text>
          </Card>
          <Card>
            <Text style={cs.h}>{t('شنو هدفج؟', 'What’s your goal?')}</Text>
            <Chips options={GOALS()} value={goal} onChange={setGoal} />
            {goal !== 'keep' ? <Field label={t('الوزن اللي تحلمين توصليله (اختياري)', 'Your dream weight (optional)')} value={target} onChangeText={setTarget} keyboardType="decimal-pad" maxLength={5} /> : null}
          </Card>
        </>
      )}

      {step === 1 && (
        <Grid minItem={260} max={2} gap={10}>
          {ACTIVITIES().map(([k, h, s]) => {
            const on = activity === k;
            return (
              <Pressable key={k} onPress={() => setActivity(k)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={[styles.opt, on && styles.optOn]}>
                <Text style={[cs.h, on && { color: K.white }]}>{h}</Text>
                <Text style={[cs.p, on && { color: K.white }]}>{s}</Text>
              </Pressable>
            );
          })}
        </Grid>
      )}
      {step === 1 && (
        <Card>
          <Text style={cs.h}>{t('تمارين المقاومة', 'Resistance training')}</Text>
          <Grid minItem={200} max={3} gap={8}>
            {EQUIPMENT().map(([k, h, s2]) => {
              const on = (equipment ?? (sex === 'm' ? 'heavy' : 'light')) === k;
              return (
                <Pressable key={k} onPress={() => setEquipment(k)} accessibilityRole="radio" accessibilityState={{ selected: on }} style={[styles.opt, on && styles.optOn]}>
                  <Text style={[cs.h, on && { color: K.white }]}>{h}</Text>
                  <Text style={[cs.p, on && { color: K.white }]}>{s2}</Text>
                </Pressable>
              );
            })}
          </Grid>
        </Card>
      )}

      {step === 2 && (
        <>
          <Card>
            <Text style={cs.h}>{t('عندج أي حالة صحية؟ (اختاري كل اللي ينطبق)', 'Any health conditions? (pick all that apply)')}</Text>
            <Chips multi options={CONDITIONS().filter(([k]) => sex === 'f' || !FEMALE_ONLY_C.includes(k))} value={conditions} onChange={k => toggle(conditions, setConditions, k)} />
            <Text style={cs.small}>{conditions.length ? '' : t('إذا ماكو، اتركيها فاضية', 'If none, leave it empty')}</Text>
          </Card>
          <Card>
            <Text style={cs.h}>{DIASTASIS()[0]}</Text>
            <Text style={cs.small}>{DIASTASIS()[1]}</Text>
            <Chips
              options={[['yes', t('عندي', 'I have it')], ['no', t('ما عندي / ما أعرف', 'No / not sure')]] as ['yes' | 'no', string][]}
              value={surgeries.includes('diastasis') ? 'yes' : 'no'}
              onChange={v => setSurgeries(v === 'yes' ? [...surgeries.filter(x => x !== 'diastasis'), 'diastasis'] : surgeries.filter(x => x !== 'diastasis'))}
            />
          </Card>
          <Card>
            <Text style={cs.h}>{t('سويتي أي عملية؟', 'Have you had any operations?')}</Text>
            <Chips multi options={SURGERIES().filter(([k]) => sex === 'f' || k !== 'csection')} value={surgeries} onChange={k => toggle(surgeries, setSurgeries, k)} />
            <Text style={cs.small}>{t('العمليات تغير التمارين المناسبة لج والأكل', 'Operations change which exercises and foods suit you')}</Text>
          </Card>
        </>
      )}

      {step === 3 && (
        <>
          <Card>
            <Text style={cs.p}>{t('قيسي بشريط القياس على الجلد، وانتِ واكفة ومرتاحة. كلها اختيارية بس الخصر والأرداف تفيدني هواية.', 'Measure with a tape on bare skin, standing relaxed. All optional, but waist and hips help me a lot.')}</Text>
            <View style={ui.rowWrap}>
              <Field label={t('الخصر (سم) – عند السرة', 'Waist (cm), at the belly button')} value={m.waist} onChangeText={v => setM({ ...m, waist: v })} keyboardType="decimal-pad" maxLength={5} />
              <Field label={t('الأرداف (سم) – أعرض مكان', 'Hips (cm), widest point')} value={m.hips} onChangeText={v => setM({ ...m, hips: v })} keyboardType="decimal-pad" maxLength={5} />
              <Field label={t('الصدر (سم)', 'Chest (cm)')} value={m.chest} onChangeText={v => setM({ ...m, chest: v })} keyboardType="decimal-pad" maxLength={5} />
              <Field label={t('أسفل الصدر (سم)', 'Under the bust (cm)')} value={m.underbust} onChangeText={v => setM({ ...m, underbust: v })} keyboardType="decimal-pad" maxLength={5} />
              <Field label={t('الزند (سم) – أعرض مكان', 'Upper arm (cm), widest point')} value={m.arm} onChangeText={v => setM({ ...m, arm: v })} keyboardType="decimal-pad" maxLength={5} />
            </View>
          </Card>
        </>
      )}

      {err ? <Notice tone="warn" title={err} /> : null}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {step > 0 ? <Btn kind="ghost" label={t('رجوع', 'Back')} onPress={() => { setErr(''); setStep(step - 1); }} style={{ flex: 1 }} /> : null}
        <Btn label={step === STEPS - 1 ? t('احسبيلي', 'Work it out') : t('التالي', 'Next')} onPress={next} color={K.indigo} style={{ flex: 2 }} />
      </View>
    </CoachPage>
  );
}

const styles = StyleSheet.create({
  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(116,106,143,0.22)' },
  dotOn: { width: 24, backgroundColor: K.indigo },
  opt: { flex: 1, minHeight: 84, borderRadius: 20, padding: 14, backgroundColor: 'rgba(255,255,255,0.85)', borderWidth: 2, borderColor: 'transparent', gap: 2 },
  optOn: { backgroundColor: K.indigo, borderColor: K.indigo },
  h: { fontFamily: F.bodySemi },
});
