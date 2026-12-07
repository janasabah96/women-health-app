import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Bullets, Btn, Card, Chips, Disclaimer, Field, H2, Notice, P, Page, ui } from '../components/ui';
import { trimesterOf, type Condition, type Feeding, type MealKey, type Phase } from '../nutrition/engine';
import { checkDish, parseAllergies, tagsOf } from '../nutrition/foods';
import { medicationAlerts } from '../nutrition/medications';
import { menu } from '../nutrition/menu';
import { menuEn } from '../nutrition/menu.en';
import { noteEn } from '../nutrition/notes.en';
import { currentLang, tr } from '../lib/i18n';
import { foodPhoto } from '../nutrition/photos';
import { Image } from 'expo-image';
import { computeNutrition } from '../nutrition/engine';
import { rebalance } from '../nutrition/plan';
import { resolve } from '../nutrition/rules';
import { getItem, KEYS, setItem } from '../lib/storage';
import { DATA, readJSON, useStored, writeJSON } from '../lib/store';
import { C, F } from '../lib/theme';

interface NutriProfile {
  phase: Phase;
  age: number | null;
  heightCm: number | null;
  prePregnancyKg: number | null;
  currentKg: number | null;
  gaWeeks: number | null;
  gaDays: number | null;
  fetuses: number | null;
  activity: number | null;
  feeding: Feeding | null;
  conditions: Condition[];
  allergies: string[];
  meds: string;
  otherAllergies: string;
  doctorNotes: string;
  hb: string;
  ferritin: string;
}

const EMPTY: NutriProfile = {
  phase: 'preg', age: null, heightCm: null, prePregnancyKg: null, currentKg: null, gaWeeks: null, gaDays: 0,
  fetuses: null, activity: null, feeding: null, conditions: [], allergies: [], meds: '', otherAllergies: '', doctorNotes: '', hb: '', ferritin: '',
};
const START: Partial<Record<keyof NutriProfile, number>> = { heightCm: 160, age: 30, prePregnancyKg: 60, currentKg: 60, gaWeeks: 12, gaDays: 0 };
const {
  ACT_LIST, ALLERGY_LIST, BMI_AR, CARE, carbFit, COND_LIST, CUI, FEED_LIST, FETUS_LIST, fill20, FLAG_AR, FLAG_POST,
  foodIcons, GLUTEN, LACT, LANG_CUI, MEAL_AR, MISSING_AR, POOL_B, POOL_D, POOL_L, POOL_S, qty, recipeFor, recipeIndex,
} = menu;
const isEn = currentLang() === 'en';
const EN = menuEn;
/** labels in the app language; the engine always runs on the Arabic data */
const cuiName = (k: string) => (isEn ? EN.CUI_EN[k] ?? CUI[k][0] : CUI[k][0]);
const L_COND = isEn ? COND_LIST.map(([k]: [string, string]) => [k, EN.COND_EN[k]]) : COND_LIST;
const L_ALLERGY = isEn ? ALLERGY_LIST.map(([k]: [string, string]) => [k, EN.ALLERGY_EN[k]]) : ALLERGY_LIST;
const L_FEED = isEn ? FEED_LIST.map(([k]: [string, string]) => [k, EN.FEED_EN[k]]) : FEED_LIST;
const L_CARE: [string, string][] = isEn ? EN.CARE_EN : CARE;
const enDish = (template: string, ar: string, allergic: (k: string) => boolean) => {
  let x: string = EN.dishEn(template, ar);
  if (allergic('gluten')) for (const [r, v] of EN.GLUTEN_EN) x = x.replace(r, v);
  if (allergic('lactose')) for (const [r, v] of EN.LACT_EN) x = x.replace(r, v);
  return x;
};
const TRIAL_DAYS = 1; // one day to see the plan as an example; then the yearly $10 subscription (plan + «اسأليني»)
const DAY = 864e5;
const today = () => new Date().toISOString().slice(0, 10);
const r1 = (v: number) => Math.round(v * 10) / 10;
const LOOK = { stop: ['#FDECEE', '#8E2236', '⛔'], review: ['#FFF7E6', '#8A5A12', '⚠️'], info: ['#EEF6F2', '#2F5F50', 'ℹ️'] } as const;

/** «خطتي الغذائية»: the profile form, then the day's plan computed by src/nutrition (no guessing, no diet in pregnancy). */
export default function NutritionPlan() {
  const [p, setP0, loaded] = useStored<NutriProfile | null>(DATA.nutri, null);
  const [done, setDone] = useStored<boolean>('nutriDone', false);
  const [sub] = useStored<{ plan: string; since: string } | null>(DATA.sub, null);
  const [start, setStart, startLoaded] = useStored<number>('nutriStart', 0);
  const [ateLog, setAteLog] = useStored<{ day: string; list: number[] }>('nutriAte', { day: '', list: [] });
  const [waterLog, setWaterLog] = useStored<{ day: string; n: number }>('nutriWater', { day: '', n: 0 });
  const [lang, setLang] = useState<string>(currentLang());
  const [editing, setEditing] = useState(false);
  const [cui, setCui] = useState<string | null>(null);
  const [alt, setAlt] = useState([0, 0, 0, 0, 0, 0]);
  const [open, setOpen] = useState(-1);
  const [swapLock, setSwapLock] = useState(-1); // trial day: «بديل» explains it opens with the subscription
  const [show, setShow] = useState({ rules: false, avoid: false, care: false });
  const [reads, setReads] = useState<{ bp: { sys: number; dia: number; t: number } | null; sugar: { v: number; kind: string; t: number } | null }>({ bp: null, sugar: null });

  // first visit: start from what the app already knows (height, weight, week); nothing is guessed
  useEffect(() => {
    if (!loaded) return;
    (async () => {
      const [h, w, wk, l, bp, sugar] = await Promise.all([
        readJSON<number | null>(DATA.height, null), readJSON<number | null>(DATA.weight, null), getItem('pregWeek'), getItem(KEYS.lang),
        readJSON<any[]>(DATA.bpLog, []), readJSON<any[]>(DATA.sugarLog, []),
      ]);
      if (l) setLang(l);
      setReads({ bp: bp[bp.length - 1] ?? null, sugar: sugar[sugar.length - 1] ?? null });
      const shared: Partial<NutriProfile> = {};
      if (Number(h) >= 130 && Number(h) <= 200) shared.heightCm = Number(h);
      if (Number(w) >= 35 && Number(w) <= 200) shared.currentKg = Number(w);
      if (Number(wk) >= 4 && Number(wk) <= 42) shared.gaWeeks = Number(wk);
      setP0(old => ({ ...EMPTY, ...(old ?? {}), ...shared }));
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);
  useEffect(() => { if (startLoaded && !start) setStart(Date.now()); }, [startLoaded, start, setStart]);

  const pr = p ?? EMPTY;
  const set = (patch: Partial<NutriProfile>) => {
    setP0(old => ({ ...EMPTY, ...(old ?? {}), ...patch }));
    if (patch.heightCm != null) writeJSON(DATA.height, patch.heightCm);
    if (patch.currentKg != null) writeJSON(DATA.weight, patch.currentKg);
    if (patch.gaWeeks != null) setItem('pregWeek', String(patch.gaWeeks));
  };
  const preg = pr.phase === 'preg';
  const R = useMemo(() => computeNutrition(pr), [pr]);
  const RS = useMemo(() => resolve(pr.conditions), [pr.conditions]);
  const AL = useMemo(() => parseAllergies(pr.allergies, pr.otherAllergies), [pr.allergies, pr.otherAllergies]);
  const MED = useMemo(() => medicationAlerts(pr.meds), [pr.meds]);
  const has = (k: Condition) => pr.conditions.includes(k);
  const allergic = (k: string) => pr.allergies.includes(k);
  const diab = RS.meals === 'sixWithBedtime';
  const hide = RS.hideNumbers;
  const showForm = editing || !done || !R.ok;
  const showPlan = R.ok && !R.stopPlan;

  const daysLeft = Math.max(0, TRIAL_DAYS - Math.floor((Date.now() - (start || Date.now())) / DAY));
  if (!sub && startLoaded && start && daysLeft <= 0) {
    return (
      <Page title={tr('خطتي الغذائية', 'My nutrition plan')} back="/nutrition">
        <Card tone="#F4EFFB">
          <H2>{tr('خلص يوم التجربة 💜', 'Your trial day is over 💜')}</H2>
          <P>{tr('الخطة الغذائية الكاملة جزء من اشتراك «غذائي» السنوي: 10 دولار للسنة، ويشمل الخطة و«اسأليني» طول الحمل والرضاعة. معلوماتكِ محفوظة وترجع وياكِ أول ما تشتركين.', 'The full nutrition plan is part of the yearly “My food” subscription: $10 a year, covering the plan and “Ask me” through pregnancy and breastfeeding. Your details are saved and come back as soon as you subscribe.')}</P>
          <Btn label={tr('اشتركي وكمّلي', 'Subscribe and continue')} onPress={() => router.push('/subscribe')} />
        </Card>
      </Page>
    );
  }

  const fix = (t: string) => {
    let x = t;
    if (allergic('gluten')) for (const [r, v] of GLUTEN) x = x.replace(r, v);
    if (allergic('lactose')) for (const [r, v] of LACT) x = x.replace(r, v);
    return x;
  };

  const ate = R.meals.map((_, i) => (ateLog.day === today() && ateLog.list[i] ? 1 : 0));
  const water = waterLog.day === today() ? waterLog.n : 0;
  const lc = LANG_CUI[lang] ? lang : 'ar';
  const ck: string = cui ?? LANG_CUI[lc];

  // meals: each target from the engine, dishes scaled to it, rebalanced after a meal is marked eaten
  let meals: { slot: string; bg: string; head: string; dish: string; icon: string; photo: number | null; ings: string; steps: string; macro: string }[] = [];
  if (showPlan) {
    const own = CUI[ck][1];
    const pools: Record<MealKey, any[]> = {
      breakfast: fill20(own[0], POOL_B, 0), snack1: fill20(own[1], POOL_S, 0), lunch: fill20(own[2], POOL_L, 0),
      snack2: fill20(own[3], POOL_S, 10), dinner: fill20(own[4], POOL_D, 0), bedtime: fill20(own[3], POOL_S, 5),
    };
    const eatenMap: Record<string, { protein: number; carbs: number; fat: number }> = {};
    R.meals.forEach((t, i) => { if (ate[i]) eatenMap[t.key] = { protein: t.protein, carbs: t.carbs, fat: t.fat }; });
    const RB = rebalance(R, eatenMap);
    let fruitN = 0, limitN = 0;
    const used = new Set<string>();
    meals = R.meals.map((base, i) => {
      const t = RB.meals[i];
      const [slot0, bg] = MEAL_AR[t.key];
      const slot: string = isEn ? EN.MEAL_EN[t.key] : slot0;
      const head = hide ? slot : tr(`${slot} · ${t.kcal} سعرة${!ate[i] && t.kcal !== base.kcal ? ' (معدّلة)' : ''}`, `${slot} · ${t.kcal} kcal${!ate[i] && t.kcal !== base.kcal ? ' (adjusted)' : ''}`);
      const ok = pools[t.key]
        .map(o => ({ o, v: checkDish(fix(o[0]), t.key, AL, RS) }))
        .filter(x => x.v.ok && !used.has(x.o[0])
          && !(RS.fruitPerDay !== null && fruitN >= RS.fruitPerDay && tagsOf(x.v.text).includes('fruit'))
          && !(x.v.limited.length && limitN >= 1)
          && !(isEn && AL.words.some(w => EN.dishEn(x.o[0], x.o[0]).toLowerCase().includes(w.toLowerCase()))))
        .sort((a, b) => (foodPhoto(b.o[0]) ? 1 : 0) - (foodPhoto(a.o[0]) ? 1 : 0));
      if (!ok.length) return { slot, bg, head, dish: tr('ماكو أكلة بهالمطبخ تناسب حساسيتكِ وحالتكِ؛ جربي مطبخ ثاني.', 'No dish in this cuisine suits your allergies and condition; try another cuisine.'), icon: '🍽️', photo: null, ings: '', steps: '', macro: '' };
      const pick = ok[alt[i] % ok.length], o = pick.o;
      if (tagsOf(pick.v.text).includes('fruit')) fruitN++;
      if (pick.v.limited.length) limitN++;
      used.add(o[0]);
      const snack = /snack|bedtime/.test(t.key), main = t.key === 'lunch' || t.key === 'dinner';
      let dish: string = checkDish(fix(qty(o[0], Math.max(t.kcal, base.kcal * 0.25) / o[1], false, snack)), t.key, AL, RS).text;
      let carbNote = '';
      if (t.key === 'breakfast' && RS.breakfastCarbMaxG != null) {
        const f = carbFit(dish, RS.breakfastCarbMaxG);
        dish = f.dish; carbNote = tr(` · نشويات الأكلة حوالي ${f.carbs} غ`, ` · carbs in this meal about ${f.carbs} g`);
      }
      if (diab && main) dish += ' + خضار زيادة';
      const arDish = dish;
      if (isEn) dish = enDish(o[0], arDish, allergic);
      const note = (pick.v.swapped.length ? (isEn ? `\n(${pick.v.swapped.join(' and ')}-free swap)` : `\n(بديل بدون ${pick.v.swapped.map((a: string) => (a === 'gluten' ? 'گلوتين' : 'لاكتوز')).join(' و')})`) : '')
        + (pick.v.limited.length ? (isEn ? '\n(once a day, for your condition)' : '\n(مرة وحدة باليوم حسب حالتكِ)') : '');
      return {
        slot, bg, head, dish, icon: foodIcons(arDish)[0] || '🍽️', photo: foodPhoto(arDish),
        ings: dish.replace(/^[^:]+:\s*/, '').split(' + ').map(x => '• ' + x.replace(/مفتوح(ة)?/, tr('براحتكِ', 'as much as you like')).trim()).join('\n') + note,
        steps: (isEn ? EN.RECIPES_EN[recipeIndex(arDish)] ?? [] : recipeFor(arDish)).map((x: string, k: number) => `${k + 1}. ${x}`).join('\n'),
        macro: hide ? tr('حصة متوازنة: بروتين ونشويات وخضار.', 'A balanced plate: protein, starch and vegetables.')
          : tr(`${ate[i] ? 'أكلتِ' : 'هدف الوجبة'}: ${t.kcal} سعرة · بروتين ${t.protein} غ · كربوهيدرات ${t.carbs} غ · دهون ${t.fat} غ · ألياف ${base.fiber} غ${carbNote}`, `${ate[i] ? 'You ate' : 'Meal target'}: ${t.kcal} kcal · protein ${t.protein} g · carbs ${t.carbs} g · fat ${t.fat} g · fibre ${base.fiber} g${carbNote}`),
      };
    });
  }
  const eatenKcal = R.meals.reduce((a, m, i) => a + (ate[i] ? m.kcal : 0), 0);
  const toggleAte = (i: number) => {
    const list = R.meals.map((_, k) => (k === i ? (ate[k] ? 0 : 1) : ate[k]));
    setAteLog({ day: today(), list });
  };

  const flags = R.flags
    .filter(f => f.code !== 'no_weight_loss' && f.code !== 'diabetes' && FLAG_AR[f.code])
    .map(f => {
      const post = !preg && FLAG_POST[f.code];
      const t = isEn ? (post ? EN.FLAG_POST_EN[f.code] : EN.FLAG_EN[f.code]) ?? (post ? FLAG_POST[f.code] : FLAG_AR[f.code]) : post ? FLAG_POST[f.code] : FLAG_AR[f.code];
      return { level: f.level, t };
    });
  const careNotes: string[] = [...RS.timing, ...RS.foodNotes].map(x => (isEn ? noteEn(x) : x));
  const medNotes: string[] = isEn ? MED.notes.map(noteEn) : MED.notes;
  const medFollow: string = isEn && MED.followUp ? noteEn(MED.followUp) : MED.followUp;

  const readRows: { label: string; val: string; tone: 'ok' | 'warn' | 'danger' | 'low' | 'info'; note: string }[] = [];
  if (diab) {
    const r = reads.sugar;
    const K: Record<string, [string, number | null]> = { fast: [tr('صائم', 'fasting'), 95], h1: [tr('بعد الأكل بساعة', '1 hour after eating'), 140], h2: [tr('بعد الأكل بساعتين', '2 hours after eating'), 120], bed: [tr('قبل النوم', 'before bed'), null], rand: [tr('وقت ثاني', 'other time'), null] };
    if (!r) readRows.push({ label: tr('السكر', 'Sugar'), val: tr('ما مسجّل', 'not logged'), tone: 'info', note: tr('سجّلي قراءاتكِ بـ«قياساتي» حتى تتابعين الخطة ويا السكر.', 'Log your readings in “My measurements” to follow the plan with your sugar.') });
    else {
      const k = K[r.kind] ?? K.rand;
      const lv = r.v < 70 ? 'low' : k[1] != null && r.v >= k[1] ? 'warn' : 'ok';
      readRows.push({ label: tr(`السكر · ${k[0]}`, `Sugar · ${k[0]}`), val: tr(`${r.v} ملغ/دل`, `${r.v} mg/dL`), tone: lv, note: lv === 'low' ? tr('واطية: كلي أو اشربي شي بيه سكر سريع وأعيدي القياس بعد 15 دقيقة، وبلّغي طبيبتكِ.', 'Low: eat or drink something with fast sugar, recheck after 15 minutes, and tell your doctor.') : lv === 'warn' ? tr('أعلى من الهدف: شوفي الوجبة اللي قبلها، وإذا تكررت راجعي طبيبتكِ.', 'Above target: look at the meal before it, and if it keeps happening see your doctor.') : tr('ضمن الهدف.', 'Within target.') });
    }
  }
  if ((['htn', 'ckd', 'cvd'] as Condition[]).some(has)) {
    const r = reads.bp;
    if (!r) readRows.push({ label: tr('الضغط', 'Blood pressure'), val: tr('ما مسجّل', 'not logged'), tone: 'info', note: tr('سجّلي ضغطكِ بـ«قياساتي».', 'Log your blood pressure in “My measurements”.') });
    else {
      const lv = r.sys >= 160 || r.dia >= 110 ? 'danger' : r.sys >= 140 || r.dia >= 90 ? 'warn' : r.sys < 90 || r.dia < 60 ? 'low' : 'ok';
      readRows.push({ label: tr('الضغط', 'Blood pressure'), val: `${r.sys}/${r.dia}`, tone: lv, note: { danger: tr('مرتفع جداً: روحي للطوارئ أو اتصلي بطبيبتكِ هسه.', 'Very high: go to the emergency department or call your doctor now.'), warn: tr('مرتفع: ارتاحي 15 دقيقة وأعيدي القياس؛ إذا بقى مرتفع كلمي طبيبتكِ اليوم.', 'High: rest 15 minutes and measure again; if it stays high, call your doctor today.'), low: tr('واطي: اشربي ماي واقعدي.', 'Low: drink water and sit down.'), ok: tr('ضمن الطبيعي.', 'Normal.') }[lv] });
    }
  }

  const stepper = (label: string, k: keyof NutriProfile, d: number, lo: number, hi: number) => {
    const v = pr[k] as number | null;
    const go = (dir: number) => set({ [k]: Math.max(lo, Math.min(hi, v == null ? START[k] ?? lo : r1(v + dir * d))) } as Partial<NutriProfile>);
    return <Stepper key={k} label={label} value={v} onDec={() => go(-1)} onInc={() => go(1)} />;
  };

  const G = R.weightGain;
  const E = R.energy;

  return (
    <Page title={tr('خطتي الغذائية', 'My nutrition plan')} back="/nutrition">
      {!sub ? <Notice tone="note" title={tr('🎁 يوم تجربة مجاني: شوفي خطتكِ كمثال', '🎁 Free trial day: see your plan as an example')} body={tr('بعدها الخطة و«اسأليني» يكملون ويّا الاشتراك السنوي بـ 10 دولار.', 'After that, the plan and “Ask me” continue with the $10 yearly subscription.')} /> : null}
      <Chips options={[['preg', tr('أثناء الحمل', 'During pregnancy')], ['post', tr('بعد الولادة', 'After birth')]]} value={pr.phase} onChange={k => set({ phase: k as Phase })} />

      {showForm ? (
        <>
          <Card>
            <H2>{tr('معلوماتي', 'My details')}</H2>
            <View style={styles.steppers}>
              {stepper(tr('الطول (سم)', 'Height (cm)'), 'heightCm', 1, 130, 200)}
              {stepper(tr('العمر', 'Age'), 'age', 1, 14, 55)}
              {preg ? stepper(tr('الوزن قبل الحمل', 'Weight before pregnancy'), 'prePregnancyKg', 0.5, 35, 200) : null}
              {stepper(tr('الوزن الحالي', 'Current weight'), 'currentKg', 0.5, 35, 200)}
              {preg ? stepper(tr('أسبوع الحمل', 'Pregnancy week'), 'gaWeeks', 1, 4, 42) : null}
              {preg ? stepper(tr('+ أيام', '+ days'), 'gaDays', 1, 0, 6) : null}
            </View>
            <P color={C.muted}>
              {R.bmi ? tr(`BMI ${preg ? 'قبل الحمل ' : ''}${R.bmi} · ${isEn ? EN.BMI_EN[R.bmiClass as string] : BMI_AR[R.bmiClass as string]}`, `BMI ${preg ? 'before pregnancy ' : ''}${R.bmi} · ${isEn ? EN.BMI_EN[R.bmiClass as string] : BMI_AR[R.bmiClass as string]}`) : tr('BMI: نحتاج الطول والوزن', 'BMI: we need height and weight')}
              {preg && pr.gaWeeks ? (isEn ? ` · ${['first', 'second', 'third'][trimesterOf(pr.gaWeeks) - 1]} trimester` : ` · الثلث ${['الأول', 'الثاني', 'الثالث'][trimesterOf(pr.gaWeeks) - 1]}`) : ''}
            </P>
            {preg ? (
              <>
                <Text style={styles.label}>{tr('عدد الأجنّة', 'Number of babies')}</Text>
                <Chips options={FETUS_LIST.map(([n, name]: [number, string]) => [String(n), isEn ? EN.FETUS_EN[n] : name] as [string, string])} value={String(pr.fetuses ?? '')} onChange={k => set({ fetuses: Number(k) })} />
              </>
            ) : (
              <>
                <Text style={styles.label}>{tr('طريقة رضاعة طفلكِ', 'How you feed your baby')}</Text>
                <Chips options={L_FEED} value={pr.feeding ?? ''} onChange={k => set({ feeding: k as Feeding })} />
              </>
            )}
            <Text style={styles.label}>{tr('نشاطكِ اليومي', 'Your daily activity')}</Text>
            <Chips options={ACT_LIST.map(([n, s]: [string, string], i: number) => [String(i), isEn ? EN.ACT_EN[n] : `${n} · ${s}`] as [string, string])} value={String(pr.activity ?? '')} onChange={k => set({ activity: Number(k) })} />
          </Card>
          <Card>
            <H2>{tr('حالتي الصحية', 'My health')}</H2>
            <Chips multi options={L_COND} value={pr.conditions} onChange={k => set({ conditions: has(k as Condition) ? pr.conditions.filter(c => c !== k) : [...pr.conditions, k as Condition] })} />
            <Text style={styles.label}>{tr('حساسية من الأكل', 'Food allergies')}</Text>
            <Chips multi options={L_ALLERGY} value={pr.allergies} onChange={k => set({ allergies: allergic(k) ? pr.allergies.filter(c => c !== k) : [...pr.allergies, k] })} />
            {has('anemia') ? (
              <View style={ui.rowWrap}>
                <Field label={tr('الهيموگلوبين Hb (من تحليلكِ)', 'Haemoglobin Hb (from your test)')} value={pr.hb} onChangeText={t => set({ hb: t })} keyboardType="decimal-pad" placeholder={tr('غ/دل', 'g/dL')} />
                <Field label={tr('الفيريتين (من تحليلكِ)', 'Ferritin (from your test)')} value={pr.ferritin} onChangeText={t => set({ ferritin: t })} keyboardType="decimal-pad" placeholder={tr('نانوغرام/مل', 'ng/mL')} />
              </View>
            ) : null}
            <Field label={tr('أدويتكِ الحالية', 'Your current medicines')} value={pr.meds} onChangeText={t => set({ meds: t })} placeholder={tr('مثلاً: دواء الغدة، الحديد…', 'e.g. thyroid medicine, iron…')} />
            <Field label={tr('حساسية ثانية', 'Other allergies')} value={pr.otherAllergies} onChangeText={t => set({ otherAllergies: t })} placeholder={tr('مثلاً: فول سوداني، سمك…', 'e.g. peanuts, fish…')} />
            <Field label={tr('ملاحظات طبيبتكِ', 'Your doctor\'s notes')} value={pr.doctorNotes} onChangeText={t => set({ doctorNotes: t })} placeholder={tr('اكتبي شنو گالتلكِ الطبيبة', 'Write what your doctor told you')} multiline />
            <P size={12} color={C.muted}>{tr('الأدوية والملاحظات تنحفظ لكِ وتشوفها طبيبتكِ؛ الخطة ما تغيّر أي دواء أو جرعة.', 'Medicines and notes are saved for you and your doctor; the plan never changes any medicine or dose.')}</P>
          </Card>
          <Btn label={R.ok ? tr('حفظ المعلومات', 'Save details') : tr('كمّلي المعلومات أولاً', 'Complete your details first')} disabled={!R.ok} onPress={() => { setDone(true); setEditing(false); }} />
        </>
      ) : null}

      {flags.map((f, i) => {
        const L = LOOK[f.level];
        return (
          <View key={i} style={[styles.flag, { backgroundColor: L[0] }]} accessibilityRole={f.level === 'stop' ? 'alert' : undefined}>
            <Text style={[styles.flagTitle, { color: L[1] }]}>{L[2]} {f.t[0]}</Text>
            <P color={L[1]}>{f.t[1]}</P>
          </View>
        );
      })}

      {readRows.length ? (
        <Card>
          <H2>{tr('آخر قراءاتكِ', 'Your latest readings')}</H2>
          {readRows.map((r, i) => <Notice key={i} tone={r.tone} title={`${r.label}: ${r.val}`} body={r.note} />)}
          <Btn kind="soft" label={tr('قياساتي', 'My measurements')} onPress={() => router.push('/measures')} />
        </Card>
      ) : null}

      {!R.ok && R.missing.length ? (
        <Notice tone="info" title={tr('نحتاج معلومات قبل الحساب', 'We need some details first')} body={tr(`ما نخمّن أرقامكِ. كمّلي: ${R.missing.map(k => (isEn ? EN.MISSING_EN[k] : MISSING_AR[k])).join('، ')}`, `We don't guess your numbers. Please add: ${R.missing.map(k => (isEn ? EN.MISSING_EN[k] : MISSING_AR[k])).join(', ')}`)} />
      ) : null}

      {showPlan && E && R.protein && R.carbs && R.fat && R.water ? (
        <>
          <Card tone="#EEF6F2">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <View style={styles.ring}>
                <Text style={styles.ringBig}>{hide ? `${ate.filter(Boolean).length}/${R.meals.length}` : E.kcal}</Text>
                <Text style={styles.ringSub}>{hide ? tr('وجبات اليوم', 'meals today') : tr('سعرة باليوم', 'kcal a day')}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 180, gap: 4 }}>
                {!hide ? <P bold color="#2F5F50">{tr('أكلتِ', 'You ate')} {eatenKcal} {tr('من', 'of')} {E.kcal} {tr('سعرة اليوم', 'kcal today')}</P> : null}
                {!hide ? <P size={12.5} color="#2F5F50">{tr('بروتين', 'Protein')} {R.protein.g} {tr('غ · كربوهيدرات', 'g · carbs')} {R.carbs.g} {tr('غ · دهون', 'g · fat')} {R.fat.g} {tr('غ · ألياف', 'g · fibre')} {R.fiberG} {tr('غ', 'g')}</P> : null}
                <P size={12.5} color="#2F5F50">💧 {Math.min(water, R.water.cups)} {tr('من', 'of')} {R.water.cups} {tr('أكواب ماء', 'cups of water')}</P>
                {R.provisional ? <P size={12} color="#8A5A12">{tr('تقدير مبدئي، يحتاج مراجعة أخصائية', 'A first estimate; needs review by a dietitian')}</P> : null}
              </View>
            </View>
            <View style={styles.cups}>
              {Array.from({ length: R.water.cups }, (_, i) => {
                const on = i < water;
                return (
                  <Pressable key={i} onPress={() => setWaterLog({ day: today(), n: on && i === water - 1 ? i : i + 1 })} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={tr(`كوب ${i + 1}`, `Cup ${i + 1}`)} style={[styles.cup, on && { backgroundColor: '#BFE0F3' }]}>
                    <Text style={{ fontSize: 16 }}>💧</Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          {G && preg ? (
            <Card>
              <H2>{tr('زيادة الوزن الصحية', 'Healthy weight gain')}</H2>
              <P>
                {G.gainKg >= 0 ? tr(`زاد وزنكِ ${G.gainKg} كغ`, `You've gained ${G.gainKg} kg`) : tr(`نقص وزنكِ ${Math.abs(G.gainKg)} كغ`, `You've lost ${Math.abs(G.gainKg)} kg`)} {tr('لحد الأسبوع', 'by week')} {pr.gaWeeks}.
                {G.expectedNowKg ? tr(` المتوقع هسه بين ${G.expectedNowKg[0]} و${G.expectedNowKg[1]} كغ.`, ` Expected by now: ${G.expectedNowKg[0]}–${G.expectedNowKg[1]} kg.`) : ''}
                {G.totalRangeKg ? tr(` لكل الحمل: ${G.totalRangeKg[0]}–${G.totalRangeKg[1]} كغ حسب وزنكِ قبل الحمل.`, ` For the whole pregnancy: ${G.totalRangeKg[0]}–${G.totalRangeKg[1]} kg, based on your weight before pregnancy.`) : ''}
              </P>
              <Notice tone={G.status === 'within' ? 'ok' : G.status === 'unknown' ? 'info' : 'note'} title={{ within: tr('ضمن المتوقع', 'Within expected'), below: tr('أقل من المتوقع', 'Below expected'), above: tr('أعلى من المتوقع', 'Above expected'), unknown: tr('يحتاج متابعة', 'Needs follow-up') }[G.status]} />
            </Card>
          ) : null}

          <Card>
            <H2>{tr('مطبخ خطتكِ', 'Your plan\'s cuisine')}</H2>
            <Chips options={Object.keys(CUI).map(k => [k, cuiName(k) + (k === LANG_CUI[lc] ? ' ★' : '')] as [string, string])} value={ck} onChange={k => setCui(k)} />
          </Card>

          <H2>{tr('خطة اليوم ·', 'Today\'s plan ·')} {cuiName(ck)}</H2>
          {meals.map((m, i) => (
            <Card key={i}>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                {m.photo ? (
                  <Image source={m.photo} style={styles.mealPhoto} contentFit="cover" accessibilityLabel={m.dish} />
                ) : (
                  <View style={[styles.mealIcon, { backgroundColor: m.bg }]}><Text style={{ fontSize: 26 }}>{m.icon}</Text></View>
                )}
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.mealHead}>{m.head}</Text>
                  <P>{m.dish}</P>
                </View>
              </View>
              <View style={ui.rowWrap}>
                <Btn kind="soft" label={sub ? tr('بديل', 'Swap') : tr('🔒 بديل', '🔒 Swap')} onPress={() => (sub ? setAlt(a => a.map((x, k) => (k === i ? x + 1 : x))) : setSwapLock(swapLock === i ? -1 : i))} style={{ flexGrow: 1 }} />
                <Btn kind={ate[i] ? 'primary' : 'ghost'} color="#3E8C7A" label={ate[i] ? tr('✓ أكلتها', '✓ Eaten') : tr('أكلتها؟', 'Eaten?')} onPress={() => toggleAte(i)} style={{ flexGrow: 1 }} />
                {m.ings ? <Btn kind="ghost" label={open === i ? tr('إخفاء الطريقة ▴', 'Hide recipe ▴') : tr('المكونات والطريقة ▾', 'Ingredients & recipe ▾')} onPress={() => setOpen(open === i ? -1 : i)} style={{ flexGrow: 1 }} /> : null}
              </View>
              {!sub && swapLock === i ? (
                <Notice tone="note" title={tr('يتم التفعيل بعد الاشتراك', 'Available after you subscribe')} body={tr('زر «بديل» يتفعّل بعد الاشتراك، حتى تختارين بين أكلات متنوعة لكل وجبة باليوم الواحد.', 'The “Swap” button opens after you subscribe, so you can choose from a variety of dishes for each meal of the day.')} />
              ) : null}
              {open === i ? (
                <View style={{ gap: 6 }}>
                  <Text style={styles.label}>{tr('المكونات (محسوبة لوجبتكِ)', 'Ingredients (sized for your meal)')}</Text>
                  <P>{m.ings}</P>
                  <Text style={styles.label}>{tr('طريقة التحضير', 'How to make it')}</Text>
                  <P>{m.steps}</P>
                  <P size={12} color="#2F5F50">{m.macro}</P>
                </View>
              ) : null}
            </Card>
          ))}
          <P size={12} color={C.muted}>{tr('الخضار والسلطة «مفتوحة» يعني كلي منها براحتكِ. علّمي «أكلتها» بعد كل وجبة، والوجبات الباقية تتعدّل لحالها.', 'Vegetables and salad are “open”: eat as much as you like. Tap “Eaten” after each meal and the remaining meals adjust by themselves.')}</P>
        </>
      ) : null}

      {careNotes.length || medNotes.length ? (
        <Card>
          <Pressable onPress={() => setShow(s => ({ ...s, rules: !s.rules }))} accessibilityRole="button" accessibilityState={{ expanded: show.rules }} style={styles.fold}>
            <H2>{tr('⏰ توقيت الأكل وأدويتكِ', '⏰ Meal timing and your medicines')} {show.rules ? '▴' : '▾'}</H2>
          </Pressable>
          {show.rules ? (
            <>
              {careNotes.length ? <Bullets items={careNotes} /> : null}
              {medNotes.length ? (<><Text style={styles.label}>{tr('💊 أدويتكِ', '💊 Your medicines')}</Text><Bullets items={medNotes} /><P size={12} color={C.muted}>{medFollow}</P></>) : null}
            </>
          ) : null}
        </Card>
      ) : null}

      <Card>
        <Pressable onPress={() => setShow(s => ({ ...s, avoid: !s.avoid }))} accessibilityRole="button" accessibilityState={{ expanded: show.avoid }} style={styles.fold}>
          <H2>{tr('تجنّبي أثناء الحمل', 'Avoid during pregnancy')} {show.avoid ? '▴' : '▾'}</H2>
        </Pressable>
        {show.avoid ? (
          <>
            <Bullets items={[tr('الأجبان والحليب غير المبستر', 'Unpasteurised cheese and milk'), tr('اللحوم والبيض النيء أو قليل الطهي', 'Raw or undercooked meat and eggs'), tr('السمك النيء والأسماك عالية الزئبق (القرش، أبو سيف)', 'Raw fish and high-mercury fish (shark, swordfish)'), tr('الكبدة', 'Liver'), tr('الكافيين فوق 200 ملغ يومياً (حوالي كوبين قهوة)', 'Caffeine over 200 mg a day (about two cups of coffee)')]} />
            <Pressable onPress={() => setShow(s => ({ ...s, care: !s.care }))} accessibilityRole="button" accessibilityState={{ expanded: show.care }} style={styles.fold}>
              <P bold color="#8A5A12">{tr('⚠️ أكلات مفيدة بس الإكثار منها مو زين', '⚠️ Good foods that are not good in large amounts')} {show.care ? '▴' : '▾'}</P>
            </Pressable>
            {show.care ? L_CARE.map(([name, text]: [string, string]) => <P key={name}><Text style={{ fontFamily: F.bodySemi }}>{name}: </Text>{text}</P>) : null}
          </>
        ) : null}
      </Card>

      {!showForm ? <Btn kind="ghost" label={tr('تعديل المعلومات', 'Edit details')} onPress={() => setEditing(true)} /> : null}
      <Disclaimer text={tr('الخطة للتوعية وما تغني عن طبيبتكِ وأخصائية التغذية.', 'This plan is for awareness and does not replace your doctor or dietitian.')} />
    </Page>
  );
}

function Stepper({ label, value, onDec, onInc }: { label: string; value: number | null; onDec: () => void; onInc: () => void }) {
  return (
    <View style={styles.stepper}>
      <Text style={styles.label} numberOfLines={2}>{label}</Text>
      <View style={styles.stepRow}>
        <Pressable onPress={onDec} accessibilityRole="button" accessibilityLabel={tr(`${label} أقل`, `Decrease ${label}`)} style={styles.stepBtn}><Text style={styles.stepSign}>−</Text></Pressable>
        <Text style={[styles.stepVal, value == null && { color: '#C0841A' }]}>{value == null ? '—' : value}</Text>
        <Pressable onPress={onInc} accessibilityRole="button" accessibilityLabel={tr(`${label} أكثر`, `Increase ${label}`)} style={styles.stepBtn}><Text style={styles.stepSign}>+</Text></Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  steppers: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stepper: { flexGrow: 1, flexBasis: 150, gap: 4, backgroundColor: '#F7F4FC', borderRadius: 16, padding: 10 },
  stepRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  stepSign: { fontFamily: F.bodySemi, fontSize: 22, color: C.plum },
  stepVal: { fontFamily: F.bodySemi, fontSize: 17, color: '#2F5F50' },
  label: { fontFamily: F.bodyMedium, fontSize: 12.5, color: C.muted },
  flag: { borderRadius: 18, padding: 12, gap: 4 },
  flagTitle: { fontFamily: F.bodySemi, fontSize: 14 },
  ring: { width: 104, height: 104, borderRadius: 52, borderWidth: 8, borderColor: '#9FD3BF', alignItems: 'center', justifyContent: 'center', backgroundColor: C.white },
  ringBig: { fontFamily: F.titleBold, fontSize: 22, color: '#2F5F50' },
  ringSub: { fontFamily: F.body, fontSize: 11, color: '#5F7F73' },
  cups: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cup: { width: 48, height: 48, borderRadius: 12, borderWidth: 1.5, borderColor: '#BFE0F3', backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  mealPhoto: { width: 76, height: 76, borderRadius: 18 },
  mealIcon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  mealHead: { fontFamily: F.bodySemi, fontSize: 13, color: '#4E8270' },
  fold: { minHeight: 48, justifyContent: 'center' },
});
