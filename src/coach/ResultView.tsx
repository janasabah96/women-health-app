// Her numbers and the coach's advice: BMI, body ratios, which diet and why, calories and macros, how fast and how long.
// Used right after the info steps (with the "make my plan" button) and as the «ملفي» tab.
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Grid } from '../components/Grid';
import { Notice } from '../components/ui';
import { useI18n } from '../lib/i18n';
import { F } from '../lib/theme';
import type { DietType } from './engine';
import { BMI_NAME, DIET_DESC, DIET_NAME, FLAG, KETO_BLOCK, REASON } from './labels';
import type { CoachProfile } from './store';
import { K } from './theme';
import { Bar, cs, Stat } from './ui';
import type { Targets } from './engine';

// scale runs from BMI 15 to 45; each band's width is its share of that range
const BANDS: [number, string][] = [[3.5, '#BFD9F2'], [6.5, '#BFE6D4'], [5, '#F7EBB0'], [5, '#F9D8C4'], [10, '#F6C9D3']];

export function ResultView({ profile, targets, onDiet, footer }: { profile: CoachProfile; targets: Targets; onDiet: (d: DietType) => void; footer?: ReactNode }) {
  const { t, lang } = useI18n();
  const tg = targets;
  const n = (x: number) => x.toLocaleString(lang === 'ar' ? 'ar-IQ' : 'en-US');
  const bmiPos = Math.max(0, Math.min(1, (tg.bmi - 15) / 30));
  const r = tg.ratios;
  const dn = DIET_NAME();
  const change = tg.weeklyKg === 0 ? t('ثابت', 'steady') : `${tg.weeklyKg > 0 ? '+' : '−'}${n(Math.abs(tg.weeklyKg))} ${t('كغ', 'kg')}`;

  return (
    <View style={{ gap: 12 }}>
      {tg.flags.filter(f => f.level !== 'info').map(f => {
        const [title, body] = FLAG()[f.code] ?? [f.code, ''];
        return <Notice key={f.code} tone={f.level === 'stop' ? 'warn' : 'note'} title={title} body={body} />;
      })}

      <Grid minItem={300} max={2} gap={12}>
        <View style={cs.card}>
          <Text style={cs.h}>{t('مؤشر كتلة الجسم (BMI)', 'Body mass index (BMI)')}</Text>
          <View style={cs.row}>
            <Text style={styles.big}>{n(tg.bmi)}</Text>
            <Text style={[cs.p, { flex: 1 }]}>{BMI_NAME()[tg.bmiClass]}</Text>
          </View>
          <View style={styles.scale} accessibilityElementsHidden>
            {BANDS.map(([w, c], i) => <View key={i} style={{ flex: w, backgroundColor: c }} />)}
            <View style={[styles.marker, { [lang === 'ar' ? 'right' : 'left']: `${bmiPos * 100}%` }]} />
          </View>
          <Text style={cs.small}>{t(`الوزن الصحي لطولج: ${n(tg.healthy[0])}–${n(tg.healthy[1])} كغ`, `Healthy weight for your height: ${tg.healthy[0]}–${tg.healthy[1]} kg`)}</Text>
        </View>

        <View style={cs.card}>
          <Text style={cs.h}>{t('شكل الجسم ودهون البطن', 'Body shape and belly fat')}</Text>
          {r.whr == null && r.whtr == null ? (
            <Text style={cs.p}>{t('ضيفي قياس الخصر والأرداف حتى أحسبلج نسبة دهون البطن.', 'Add your waist and hip measurements and I’ll work out your belly-fat ratio.')}</Text>
          ) : (
            <>
              {r.whr != null ? <Text style={cs.p}>{t('الخصر ÷ الأرداف: ', 'Waist ÷ hips: ')}<Text style={styles.strong}>{n(r.whr)}</Text>{r.whrRisk ? t(' (أعلى من ٠٫٨٥: دهون بطن)', ' (above 0.85: belly fat)') : t(' (ممتاز)', ' (good)')}</Text> : null}
              {r.whtr != null ? <Text style={cs.p}>{t('الخصر ÷ الطول: ', 'Waist ÷ height: ')}<Text style={styles.strong}>{n(r.whtr)}</Text>{r.whtrRisk ? t(' (أعلى من ٠٫٥: نركز على البطن)', ' (above 0.5: we’ll target the belly)') : t(' (ممتاز)', ' (good)')}</Text> : null}
            </>
          )}
          {profile.measures.chest || profile.measures.arm ? (
            <Text style={cs.small}>{t('سجلت قياساتج؛ عيدي القياس كل أسبوعين من «ملفي» حتى نشوف الفرق.', 'Your measurements are saved; measure again every two weeks from Profile to see the change.')}</Text>
          ) : null}
        </View>
      </Grid>

      <View style={[cs.card, { backgroundColor: K.vanilla }]}>
        <Text style={cs.small}>{t('الحمية اللي تناسبج أكثر', 'The diet that suits you best')}</Text>
        <Text style={styles.diet}>{dn[tg.advice.recommended]}</Text>
        {tg.advice.reasons.map(x => <Text key={x} style={cs.p}>• {REASON()[x]}</Text>)}
        {tg.advice.ketoBlocked.length && profile.goal === 'lose' ? (
          <Text style={cs.small}>{t('ما أنصحج بالكيتو بسبب: ', 'I don’t advise keto because of: ')}{tg.advice.ketoBlocked.map(k => KETO_BLOCK()[k]).filter(Boolean).join(t('، ', ', '))}</Text>
        ) : null}
      </View>

      <Text style={cs.h}>{t('اختاري نظامج', 'Choose your plan')}</Text>
      <Grid minItem={240} max={3} gap={10}>
        {(['keto', 'lowcarb', 'calorie'] as DietType[]).map(d => {
          const allowed = tg.advice.allowed.includes(d);
          const on = tg.diet === d;
          return (
            <Pressable key={d} disabled={!allowed} onPress={() => onDiet(d)} accessibilityRole="radio" accessibilityState={{ selected: on, disabled: !allowed }} style={[styles.opt, on && styles.optOn, !allowed && { opacity: 0.45 }]}>
              <Text style={[cs.h, on && { color: K.white }]}>{dn[d]}{d === tg.advice.recommended ? ' ⭐' : ''}</Text>
              <Text style={[cs.small, on && { color: K.white }]}>{allowed ? DIET_DESC()[d] : t('ما يناسب حالتج', 'Not suitable for you')}</Text>
            </Pressable>
          );
        })}
      </Grid>

      <View style={cs.card}>
        <Text style={cs.h}>{t('سعراتج اليومية', 'Your daily calories')}</Text>
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <Stat label={t('حاجتج الحالية', 'What you burn')} value={n(tg.tdee)} sub={t('سعرة', 'kcal')} tone={K.lilacSoft} />
          <Stat label={t('هدفج اليومي', 'Your daily target')} value={n(tg.kcal)} sub={t('سعرة', 'kcal')} tone={K.vanilla} />
          <Stat label={t('بالأسبوع', 'Per week')} value={change} sub={tg.weeks ? t(`توصلين هدفج بحدود ${n(tg.weeks)} أسبوع`, `You reach your goal in about ${tg.weeks} weeks`) : undefined} tone={K.lilacSoft} />
        </View>
        <Macro label={t('بروتين', 'Protein')} g={tg.protein} kcal={tg.kcal} per={4} color={K.indigo} />
        <Macro label={tg.diet === 'keto' ? t('كارب صافي', 'Net carbs') : t('كاربوهيدرات', 'Carbs')} g={tg.carbs} kcal={tg.kcal} per={4} color={K.butter} />
        <Macro label={t('دهون', 'Fat')} g={tg.fat} kcal={tg.kcal} per={9} color={K.lilacDeep} />
        <Text style={cs.small}>{t(`مي: ${n(tg.waterMl / 1000)} لتر باليوم · خطوات: ${n(tg.steps)} · ${tg.meals} وجبات`, `Water: ${tg.waterMl / 1000} L a day · Steps: ${tg.steps} · ${tg.meals} meals`)}</Text>
      </View>

      {tg.flags.filter(f => f.level === 'info').map(f => {
        const [title, body] = FLAG()[f.code] ?? [f.code, ''];
        return <Notice key={f.code} tone="info" title={title} body={body} />;
      })}
      {footer}
      <Text style={[cs.small, { textAlign: 'center' }]}>{t('الحسابات: BMI منظمة الصحة العالمية، معادلة Mifflin-St Jeor. تقديرية وما تغني عن الطبيب.', 'Based on WHO BMI and the Mifflin-St Jeor equation. Estimates only; not a substitute for your doctor.')}</Text>
    </View>
  );
}

function Macro({ label, g, kcal, per, color }: { label: string; g: number; kcal: number; per: number; color: string }) {
  const { t } = useI18n();
  const pct = Math.round(((g * per) / kcal) * 100);
  return (
    <View style={{ gap: 4 }}>
      <View style={cs.row}>
        <Text style={[cs.p, { flex: 1 }]}>{label}</Text>
        <Text style={styles.strong}>{g} {t('غ', 'g')}</Text>
        <Text style={cs.small}>{pct}%</Text>
      </View>
      <Bar value={pct} max={100} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  big: { fontFamily: F.title, fontSize: 40, lineHeight: 54, color: K.ink },
  strong: { fontFamily: F.bodySemi, color: K.ink },
  diet: { fontFamily: F.title, fontSize: 26, lineHeight: 38, color: K.ink },
  scale: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden' },
  marker: { position: 'absolute', top: -3, width: 4, height: 18, marginHorizontal: -2, borderRadius: 2, backgroundColor: K.ink },
  opt: { flex: 1, minHeight: 100, borderRadius: 20, padding: 14, backgroundColor: 'rgba(255,255,255,0.85)', gap: 4 },
  optOn: { backgroundColor: K.indigo },
});
