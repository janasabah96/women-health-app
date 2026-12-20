import { Redirect, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Grid } from '../../components/Grid';
import { Icon, ICON } from '../../components/ui';
import { TOUCH } from '../../lib/layout';
import { useI18n } from '../../lib/i18n';
import { readJSON, useStored } from '../../lib/store';
import { F } from '../../lib/theme';
import { DIET_NAME, SLOT_NAME } from '../../coach/labels';
import { alternatives, amount, dayTargets, FOODS, highCarbDay, itemTotals, MEALS, withSwaps } from '../../coach/meals';
import { scheduleReminders } from '../../coach/notify';
import { useAutoBackup } from '../../coach/account';
import { CK, useCoach } from '../../coach/store';
import { K } from '../../coach/theme';
import { Bar, CICON, CoachPage, cs, Pill } from '../../coach/ui';

let remindersScheduled = false;

/** «خطتي»: the day's meals with exact amounts and how they add up against her targets; each finished day gets a ✓. */
export default function CoachPlan() {
  const { t, lang } = useI18n();
  const { profile, targets, plan, day, loaded } = useCoach();
  const [sel, setSel] = useState<number | null>(null);
  const [done, setDone] = useStored<Record<string, boolean>>(CK.done, {});
  const [swaps, setSwaps] = useStored<Record<string, Record<number, string>>>(CK.swaps, {});
  const [openVals, setOpenVals] = useState<string | null>(null);
  const chips = useRef<any>(null);
  useAutoBackup();

  useEffect(() => {
    if (remindersScheduled || !profile) return;
    remindersScheduled = true;
    readJSON<boolean>(CK.reminders, true).then(on => { if (on) scheduleReminders(lang); });
  }, [profile, lang]);

  if (!loaded) return null;
  if (!profile || !targets || !plan || !day) return <Redirect href="/coach" />;

  const d = sel ?? day;
  const pd = withSwaps(plan[d - 1], swaps[d], targets);
  const mealsDone = pd.meals.filter((_, i) => done[`m${d}-${i}`]).length;
  const sn = SLOT_NAME();
  const net = targets.diet === 'keto' || targets.diet === 'carnivore';
  const carbsLabel = net ? t('كارب صافي', 'Net carbs') : t('كارب', 'Carbs');
  const dayCarbs = net ? pd.totals.c - pd.totals.fiber : pd.totals.c;
  const dt = dayTargets(targets, d);
  const dayDone = pd.meals.every((_, i) => done[`m${d}-${i}`]);
  const markDay = () => {
    const next = { ...done };
    pd.meals.forEach((_, i) => { next[`m${d}-${i}`] = !dayDone; });
    setDone(next);
  };
  const r1 = (n: number) => Math.round(n * 10) / 10;

  // «اختيارات أخرى»: the next meal for this time of day on her diet; the day is re-sized to stay on target
  const swap = (i: number) => {
    const alts = alternatives(pd, i, targets.diet);
    if (!alts.length) return;
    const order = (id: string) => MEALS.findIndex(x => x.id === id);
    const cur = order(pd.meals[i].meal.id);
    const next = alts.slice().sort((a, b) => ((order(a.id) - cur + MEALS.length) % MEALS.length) - ((order(b.id) - cur + MEALS.length) % MEALS.length))[0];
    setSwaps({ ...swaps, [d]: { ...(swaps[d] ?? {}), [i]: next.id } });
    if (done[`m${d}-${i}`]) setDone({ ...done, [`m${d}-${i}`]: false });
  };
  const unswap = (i: number) => {
    const rest = { ...(swaps[d] ?? {}) };
    delete rest[i];
    setSwaps({ ...swaps, [d]: rest });
  };

  return (
    <CoachPage title={t(`أهلاً ${profile.name} 🌸`, `Hi ${profile.name} 🌸`)} active="plan" width="wide">
      <View style={[cs.row, { flexWrap: 'wrap' }]}>
        <Pill text={DIET_NAME()[targets.diet]} bg={K.vanilla} />
        <Pill text={t(`${targets.kcal} سعرة باليوم`, `${targets.kcal} kcal a day`)} bg={K.white} />
        <Pill text={t(`اليوم ${day} من ٣٠`, `Day ${day} of 30`)} bg={K.white} />
      </View>

      <ScrollView ref={chips} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 6, paddingHorizontal: 4 }}
        onLayout={() => chips.current?.scrollTo({ x: Math.max(0, (day - 3) * 56), animated: false })}>
        {plan.map(p => {
          const on = p.day === d;
          const allDone = p.meals.every((_, i) => done[`m${p.day}-${i}`]);
          return (
            <Pressable key={p.day} onPress={() => setSel(p.day)} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={t(`اليوم ${p.day}`, `Day ${p.day}`)}
              style={[styles.dayChip, allDone && styles.dayDone, on && styles.dayOn, p.day === day && !on && { borderColor: K.indigo }]}>
              <Text style={[styles.dayN, allDone && !on && { color: K.white }, on && { color: K.white }]}>{p.day}</Text>
              <Text style={[styles.dayL, allDone && { color: K.white, fontSize: 14 }, on && { color: K.white }]}>{allDone ? '✓' : p.day === day ? t('اليوم', 'today') : t('يوم', 'day')}</Text>
              {allDone ? <View style={styles.tick}><Text style={styles.tickT}>✓</Text></View> : null}
            </Pressable>
          );
        })}
      </ScrollView>

      <Grid minItem={320} max={2} gap={12}>
        <View style={cs.card}>
          <Text style={cs.h}>{t(`مجموع اليوم ${d}`, `Day ${d} totals`)}</Text>
          {([
            [t('سعرات', 'Calories'), pd.totals.kcal, targets.kcal, K.indigo, ''],
            [t('بروتين', 'Protein'), pd.totals.p, targets.protein, K.lilacDeep, t('غ', 'g')],
            [carbsLabel, dayCarbs, dt.carbs, K.butter, t('غ', 'g')],
            [t('دهون', 'Fat'), pd.totals.f, dt.fat, '#E3A0B1', t('غ', 'g')],
          ] as [string, number, number, string, string][]).map(([l, v, max, c, u]) => (
            <View key={l} style={{ gap: 3 }}>
              <View style={cs.row}>
                <Text style={[cs.p, { flex: 1 }]}>{l}</Text>
                <Text style={styles.num}>{v}{u} / {max}{u}</Text>
              </View>
              <Bar value={v} max={max} color={c} height={8} />
            </View>
          ))}
          <Text style={cs.small}>{t(`خلصتي ${mealsDone} من ${pd.meals.length} وجبات`, `${mealsDone} of ${pd.meals.length} meals done`)}{targets.diet === 'carbcycle' ? (highCarbDay(d) ? t(' · يوم نشويات عالية', ' · high-carb day') : t(' · يوم نشويات قليلة', ' · low-carb day')) : ''}</Text>
          <Pressable onPress={markDay} accessibilityRole="checkbox" accessibilityState={{ checked: dayDone }}
            style={[styles.dayBtn, dayDone && { backgroundColor: K.ok, borderColor: K.ok }]}>
            <Text style={[styles.dayBtnT, dayDone && { color: K.white }]}>{dayDone ? t(`✓ كملتي اليوم ${d}`, `✓ Day ${d} complete`) : t(`كملت اليوم ${d} ✓`, `Mark day ${d} complete ✓`)}</Text>
          </Pressable>
        </View>

      </Grid>

      <Grid minItem={320} max={3} gap={12}>
        {pd.meals.map((m, i) => {
          const key = `m${d}-${i}`;
          const ok = !!done[key];
          return (
            <View key={key} style={[cs.card, ok && { backgroundColor: '#F1F7EC' }]}>
              <View style={cs.row}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={cs.small}>{sn[m.slot]} · {m.totals.kcal} {t('سعرة', 'kcal')}</Text>
                  <Text style={cs.h}>{m.meal.name[lang]}</Text>
                </View>
                <Pressable onPress={() => setDone({ ...done, [key]: !ok })} accessibilityRole="checkbox" accessibilityState={{ checked: ok }} accessibilityLabel={t('أكلتها', 'I ate it')}
                  style={[styles.check, ok && { backgroundColor: K.ok, borderColor: K.ok }]}>
                  {ok ? <Icon d={ICON.check} color={K.white} size={20} width={2.6} /> : null}
                </Pressable>
              </View>
              {m.items.map(x => (
                <View key={x.food} style={cs.row}>
                  <View style={styles.bullet} />
                  <Text style={[cs.p, { flex: 1 }]}>{FOODS[x.food].name[lang]}</Text>
                  <Text style={styles.amount}>{amount(x.food, x.g, lang)}</Text>
                </View>
              ))}
              <View style={[cs.row, { flexWrap: 'wrap', gap: 8 }]}>
                <Pressable onPress={() => swap(i)} accessibilityRole="button" accessibilityLabel={t(`اختيارات أخرى بدل ${m.meal.name.ar}`, `Other options instead of ${m.meal.name.en}`)}
                  hitSlop={TOUCH.slop(36)} style={[styles.mini, { backgroundColor: K.vanilla }]}>
                  <Text style={styles.miniT}>⇄ {t('اختيارات أخرى', 'Other options')}</Text>
                </Pressable>
                {swaps[d]?.[i] ? (
                  <Pressable onPress={() => unswap(i)} accessibilityRole="button" hitSlop={TOUCH.slop(36)} style={[styles.mini, { backgroundColor: 'rgba(255,255,255,0.7)' }]}>
                    <Text style={styles.miniT}>↺ {t('الأصلية', 'Original')}</Text>
                  </Pressable>
                ) : null}
                <View style={{ flex: 1 }} />
                <Pressable onPress={() => setOpenVals(openVals === key ? null : key)} accessibilityRole="button" accessibilityState={{ expanded: openVals === key }}
                  hitSlop={TOUCH.slop(36)} style={[styles.mini, { backgroundColor: 'transparent', paddingHorizontal: 4 }]}>
                  <Text style={[styles.miniT, { color: K.indigo }]}>{t('عرض القيم', 'Show values')} {openVals === key ? '▴' : '▾'}</Text>
                </Pressable>
              </View>
              {openVals === key ? (
                <View style={styles.vals}>
                  <View style={styles.valRow}>
                    <Text style={[styles.valH, { flex: 1 }]}>{t('المكون', 'Item')}</Text>
                    {[t('سعرة', 'kcal'), t('بروتين', 'Prot.'), t('كارب', 'Carbs'), t('دهون', 'Fat')].map(h => <Text key={h} style={styles.valH}>{h}</Text>)}
                  </View>
                  {m.items.map(x => {
                    const v = itemTotals(x.food, x.g);
                    return (
                      <View key={x.food} style={styles.valRow}>
                        <Text style={[styles.valT, { flex: 1 }]} numberOfLines={2}>{FOODS[x.food].name[lang]}</Text>
                        {[Math.round(v.kcal), r1(v.p), r1(v.c), r1(v.f)].map((n, j) => <Text key={j} style={styles.valN}>{n}</Text>)}
                      </View>
                    );
                  })}
                  <View style={[styles.valRow, { borderTopWidth: 1, borderTopColor: 'rgba(156,147,181,0.35)', paddingTop: 4 }]}>
                    <Text style={[styles.valH, { flex: 1 }]}>{t('المجموع', 'Total')}</Text>
                    {[m.totals.kcal, m.totals.p, m.totals.c, m.totals.f].map((n, j) => <Text key={j} style={[styles.valN, { fontFamily: F.bodySemi }]}>{n}</Text>)}
                  </View>
                  <Text style={cs.small}>{t(`ألياف ${m.totals.fiber}غ · القيم بالغرام`, `Fibre ${m.totals.fiber}g · values in grams`)}</Text>
                </View>
              ) : null}
            </View>
          );
        })}
      </Grid>

      <Pressable onPress={() => router.push('/coach/trainer')} accessibilityRole="button" style={[cs.card, cs.row, { backgroundColor: K.vanilla }]}>
        <Icon d={CICON.camera} color={K.indigo} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={cs.h}>{t('أكلتي شي ثاني؟', 'Ate something else?')}</Text>
          <Text style={cs.p}>{t('دزي صورته لمدربي وأكلج شنو الزين وشنو تغيرين', 'Send a photo to your coach and I’ll tell you what’s good and what to change')}</Text>
        </View>
      </Pressable>
      <Text style={[cs.small, { textAlign: 'center' }]}>{t('الكميات مطبوخة. «اختيارات أخرى» تبدل الوجبة بغيرها وأعدل الكميات حتى يبقى يومج مضبوط. القيم من USDA وتقريبية.', 'Amounts are cooked weights. «Other options» swaps a meal and I re-size the day so it stays on target. Values from USDA, approximate.')}</Text>
    </CoachPage>
  );
}

const styles = StyleSheet.create({
  dayChip: { width: 48, minHeight: 56, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  dayOn: { backgroundColor: K.indigo },
  dayN: { fontFamily: F.title, fontSize: 18, lineHeight: 24, color: K.ink },
  dayL: { fontFamily: F.body, fontSize: 10, color: K.muted },
  num: { fontFamily: F.bodySemi, fontSize: 13, color: K.ink },
  dayDone: { backgroundColor: '#8DBF8A' },
  tick: { position: 'absolute', top: -4, right: -4, width: 18, height: 18, borderRadius: 9, backgroundColor: K.ok, borderWidth: 2, borderColor: K.white, alignItems: 'center', justifyContent: 'center' },
  tickT: { color: K.white, fontSize: 10, lineHeight: 12, fontWeight: '700' },
  dayBtn: { minHeight: TOUCH.min, borderRadius: TOUCH.min / 2, borderWidth: 2, borderColor: K.ok, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  dayBtnT: { fontFamily: F.bodySemi, fontSize: 14, color: K.ink },  check: { width: TOUCH.min, height: TOUCH.min, borderRadius: TOUCH.min / 2, borderWidth: 2, borderColor: K.lilacDeep, alignItems: 'center', justifyContent: 'center', backgroundColor: K.white },
  bullet: { width: 8, height: 8, borderRadius: 4, backgroundColor: K.butter },
  amount: { fontFamily: F.bodySemi, fontSize: 13, color: K.ink, flexShrink: 0 },
  mini: { minHeight: 36, paddingHorizontal: 12, borderRadius: 18, justifyContent: 'center' },
  miniT: { fontFamily: F.bodySemi, fontSize: 13, color: K.ink },
  vals: { gap: 4, padding: 10, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.65)' },
  valRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  valH: { fontFamily: F.bodySemi, fontSize: 11, color: K.muted, width: 44, textAlign: 'center' },
  valT: { fontFamily: F.body, fontSize: 12, color: K.text, minWidth: 0 },
  valN: { fontFamily: F.body, fontSize: 12, color: K.ink, width: 44, textAlign: 'center' },
});
