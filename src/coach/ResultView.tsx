// Her numbers and the coach's advice: BMI, body ratios, which diet and why, calories and macros, how fast and how long.
// Used right after the info steps (with the "make my plan" button) and as the «ملفي» tab.
import { ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Grid } from '../components/Grid';
import { Notice } from '../components/ui';
import { useI18n } from '../lib/i18n';
import { TOUCH } from '../lib/layout';
import { F } from '../lib/theme';
import { DIETS, type DietType } from './engine';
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
  const [open, setOpen] = useState(false);
  const change = tg.weeklyKg === 0 ? t('ثابت', 'steady') : `${tg.weeklyKg > 0 ? '+' : '−'}${n(Math.abs(tg.weeklyKg))} ${t('كغ', 'kg')}`;

  return (
    <View style={{ gap: 12 }}>
      {tg.flags.filter(f => f.level !== 'info').map(f => {
        const [title, body] = FLAG()[f.code] ?? [f.code, ''];
        return <Notice key={f.code} tone={f.level === 'stop' ? 'warn' : 'note'} title={title} body={body} />;
      })}

      <Grid minItem={260} max={3} gap={10}>
        <View style={[cs.card, styles.compact]}>
          <View style={cs.row}>
            <Text style={[cs.small, { flex: 1 }]}>{t('مؤشر كتلة الجسم', 'BMI')}</Text>
            <Text style={styles.big}>{n(tg.bmi)}</Text>
          </View>
          <View style={styles.scale} accessibilityElementsHidden>
            {BANDS.map(([w, c], i) => <View key={i} style={{ flex: w, backgroundColor: c }} />)}
            <View style={[styles.marker, { [lang === 'ar' ? 'right' : 'left']: `${bmiPos * 100}%` }]} />
          </View>
          <Text style={cs.small}>{BMI_NAME()[tg.bmiClass]} · {t(`الصحي: ${n(tg.healthy[0])}–${n(tg.healthy[1])} كغ`, `Healthy: ${tg.healthy[0]}–${tg.healthy[1]} kg`)}</Text>
        </View>

        <View style={[cs.card, styles.compact]}>
          <Text style={cs.small}>{t('شكل الجسم ودهون البطن', 'Body shape and belly fat')}</Text>
          {r.whr == null && r.whtr == null ? (
            <Text style={cs.small}>{t('ضيفي قياس الخصر والأرداف حتى أحسبها.', 'Add waist and hips to work it out.')}</Text>
          ) : (
            <View style={cs.wrap}>
              {r.whr != null ? <Ratio label={t('خصر ÷ أرداف', 'Waist ÷ hips')} value={n(r.whr)} risk={!!r.whrRisk} /> : null}
              {r.whtr != null ? <Ratio label={t('خصر ÷ طول', 'Waist ÷ height')} value={n(r.whtr)} risk={!!r.whtrRisk} /> : null}
            </View>
          )}
        </View>

        <View style={[cs.card, styles.compact, { backgroundColor: K.vanilla }]}>
          <View style={cs.row}>
            <Text style={[cs.small, { flex: 1 }]}>{t('الحمية اللي تناسبج أكثر', 'The diet that suits you best')}</Text>
            <Text style={styles.diet}>{dn[tg.advice.recommended]} ⭐</Text>
          </View>
          {tg.advice.reasons.slice(0, 2).map(x => <Text key={x} style={cs.small}>• {REASON()[x]}</Text>)}
        </View>
      </Grid>

      <View style={{ gap: 6 }}>
        <Text style={cs.h}>{t('اختاري نظامج', 'Choose your plan')}</Text>
        <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }}
          accessibilityLabel={t(`النظام: ${dn[tg.diet]}`, `Plan: ${dn[tg.diet]}`)} style={styles.select}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={cs.h}>{dn[tg.diet]}{tg.diet === tg.advice.recommended ? ' ⭐' : ''}</Text>
            <Text style={cs.small}>{DIET_DESC()[tg.diet]}</Text>
          </View>
          <Text style={styles.caret}>{open ? '▴' : '▾'}</Text>
        </Pressable>
        {open ? (
          <View style={styles.menu}>
            {DIETS.map(d => {
              const allowed = tg.advice.allowed.includes(d);
              const on = tg.diet === d;
              const why = d === 'keto' ? tg.advice.ketoBlocked : d === 'carnivore' ? tg.advice.carnivoreBlocked : [];
              const whyText = why.map(k => KETO_BLOCK()[k]).filter(Boolean).join(t('، ', ', '));
              return (
                <Pressable key={d} disabled={!allowed} onPress={() => { setOpen(false); onDiet(d); }} accessibilityRole="radio"
                  accessibilityState={{ selected: on, disabled: !allowed }} style={[styles.item, on && styles.itemOn, !allowed && { opacity: 0.5 }]}>
                  <Text style={[cs.h, { flex: 1 }, on && { color: K.white }]}>{dn[d]}{d === tg.advice.recommended ? ' ⭐' : ''}</Text>
                  {!allowed ? <Text style={[cs.small, { flexShrink: 1 }]}>{whyText ? t(`ما يناسب: ${whyText}`, `Not for you: ${whyText}`) : t('ما يناسب حالتج', 'Not suitable for you')}</Text> : on ? <Text style={[cs.h, { color: K.white }]}>✓</Text> : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}
        {tg.diet === 'carbcycle' && tg.cycle ? (
          <Text style={cs.small}>{t(`الأيام الفردية نشويات قليلة (${tg.cycle.low.carbs} غ) والزوجية أعلى (${tg.cycle.high.carbs} غ).`, `Odd days low carb (${tg.cycle.low.carbs} g), even days higher (${tg.cycle.high.carbs} g).`)}</Text>
        ) : null}
      </View>

      <View style={cs.card}>
        <Text style={cs.h}>{t('سعراتج اليومية', 'Your daily calories')}</Text>
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <Stat label={t('حاجتج الحالية', 'What you burn')} value={n(tg.tdee)} sub={t('سعرة', 'kcal')} tone={K.lilacSoft} />
          <Stat label={t('هدفج اليومي', 'Your daily target')} value={n(tg.kcal)} sub={t('سعرة', 'kcal')} tone={K.vanilla} />
          <Stat label={t('بالأسبوع', 'Per week')} value={change} sub={tg.weeks ? t(`توصلين هدفج بحدود ${n(tg.weeks)} أسبوع`, `You reach your goal in about ${tg.weeks} weeks`) : undefined} tone={K.lilacSoft} />
        </View>
        <Macro label={t('بروتين', 'Protein')} g={tg.protein} kcal={tg.kcal} per={4} color={K.indigo} />
        <Macro label={tg.diet === 'keto' || tg.diet === 'carnivore' ? t('كارب صافي', 'Net carbs') : tg.diet === 'carbcycle' ? t('كارب (معدل)', 'Carbs (average)') : t('كاربوهيدرات', 'Carbs')} g={tg.carbs} kcal={tg.kcal} per={4} color={K.butter} />
        <Macro label={t('دهون', 'Fat')} g={tg.fat} kcal={tg.kcal} per={9} color={K.lilacDeep} />
        <Text style={cs.small}>{t(`خطوات: ${n(tg.steps)} باليوم · ${tg.meals} وجبات`, `Steps: ${tg.steps} a day · ${tg.meals} meals`)}</Text>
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

function Ratio({ label, value, risk }: { label: string; value: string; risk: boolean }) {
  const { t } = useI18n();
  return (
    <View style={[styles.ratio, { backgroundColor: risk ? '#F9E1E4' : '#E6F2E4' }]}>
      <Text style={cs.small}>{label}</Text>
      <Text style={styles.strong}>{value} {risk ? t('· دهون بطن', '· belly fat') : t('· ممتاز', '· good')}</Text>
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
  big: { fontFamily: F.title, fontSize: 26, lineHeight: 36, color: K.ink },
  compact: { padding: 12, gap: 6, borderRadius: 20 },
  ratio: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, flexShrink: 1 },
  select: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: TOUCH.min, borderRadius: 18, padding: 12, backgroundColor: 'rgba(255,255,255,0.9)', borderWidth: 1.5, borderColor: K.lilac },
  caret: { fontSize: 20, color: K.indigo },
  menu: { borderRadius: 18, padding: 6, gap: 4, backgroundColor: 'rgba(255,255,255,0.95)' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: TOUCH.min, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6, flexWrap: 'wrap' },
  itemOn: { backgroundColor: K.indigo },
  strong: { fontFamily: F.bodySemi, color: K.ink },
  diet: { fontFamily: F.bodySemi, fontSize: 15, lineHeight: 22, color: K.ink, flexShrink: 1 },
  scale: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden' },
  marker: { position: 'absolute', top: -3, width: 4, height: 18, marginHorizontal: -2, borderRadius: 2, backgroundColor: K.ink },
});
