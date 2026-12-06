// Pregnancy Nutrition Engine
// Pure functions only: no UI text, no storage. Every number below comes from a named reference (see SOURCES).
// It never produces a calorie deficit or a weight-loss target in pregnancy.
// Condition effects (carb share, meal pattern, flags) come from rules.ts: edit them there.

import { resolve } from './rules.ts';

export type Phase = 'preg' | 'post';
export type Feeding = 'exclusive' | 'mixed' | 'formula';
export type Condition =
  | 'gdm' | 'dm' | 't1dm' | 't2dm' | 'pcos' | 'hypothyroid' | 'hyperthyroid' | 'htn'
  | 'ckd' | 'cvd' | 'anemia' | 'obesity' | 'underweight' | 'eating' | 'other';

export interface Profile {
  phase: Phase;
  age?: number | null;
  heightCm?: number | null;
  prePregnancyKg?: number | null; // needed in pregnancy
  currentKg?: number | null;
  gaWeeks?: number | null; // gestational age, pregnancy only
  gaDays?: number | null;
  fetuses?: number | null; // 1 = singleton, 2 = twins, 3 = triplets or more
  activity?: number | null; // 0 sedentary, 1 lightly, 2 moderately, 3 very active
  feeding?: Feeding | null; // after birth only
  conditions?: Condition[];
}

export type Flag = { level: 'stop' | 'review' | 'info'; code: string };
export type BmiClass = 'under' | 'normal' | 'over' | 'obese';
export type MealKey = 'breakfast' | 'snack1' | 'lunch' | 'snack2' | 'dinner' | 'bedtime';
export interface MealTarget { key: MealKey; kcal: number; protein: number; carbs: number; fat: number; fiber: number }

export interface Result {
  ok: boolean;
  missing: string[]; // fields to complete before any number is shown
  stopPlan: boolean; // true: no general plan, refer to a specialist (e.g. kidney disease)
  provisional: boolean; // true: estimate that needs specialist review (twins, adolescents, ...)
  flags: Flag[];
  bmi: number | null;
  bmiClass: BmiClass | null;
  trimester: 1 | 2 | 3 | null;
  energy: { equation: 'adult' | 'adolescent'; baseKcal: number; addKcal: number; kcal: number } | null;
  protein: { g: number; referenceG: number; pct: number } | null;
  carbs: { g: number; minimumG: number; pct: number } | null;
  fat: { g: number; pct: number } | null;
  fiberG: number | null;
  water: { totalL: number; drinksL: number; cups: number } | null;
  macroCheck: { kcalFromMacros: number; diff: number } | null;
  weightGain: {
    gainKg: number;
    totalRangeKg: [number, number] | null; // whole pregnancy
    expectedNowKg: [number, number] | null; // for the current gestational age (singletons)
    status: 'below' | 'within' | 'above' | 'unknown';
  } | null;
  meals: MealTarget[];
}

// IOM/NASEM 2005 EER equations. Physical activity coefficients per category.
const PA_ADULT = [1.0, 1.12, 1.27, 1.45];
const PA_TEEN = [1.0, 1.16, 1.31, 1.56];
// extra energy per trimester (NASEM/IOM 2005): +0, +340, +452 kcal/day
const PREG_ADD = [0, 340, 452];
// lactation, first 6 months: +500 kcal milk energy - 170 kcal from weight loss = +330 kcal/day
const LACT_ADD = 330;

// IOM 2009 gestational weight gain, singleton: total range and 2nd/3rd trimester weekly rate (kg)
const GWG_SINGLE: Record<BmiClass, { total: [number, number]; rate: [number, number] }> = {
  under: { total: [12.5, 18], rate: [0.44, 0.58] },
  normal: { total: [11.5, 16], rate: [0.35, 0.5] },
  over: { total: [7, 11.5], rate: [0.23, 0.33] },
  obese: { total: [5, 9], rate: [0.17, 0.27] },
};
// IOM 2009 provisional ranges for twins (no recommendation for underweight)
const GWG_TWINS: Record<BmiClass, [number, number] | null> = {
  under: null, normal: [17, 25], over: [14, 23], obese: [11, 19],
};
const T1_GAIN: [number, number] = [0.5, 2]; // total gain in the first trimester

// share of the day's targets per meal; with diabetes (rules: meals 'sixWithBedtime') carbs are spread over 6 eating times
const SHARES_STANDARD: [MealKey, number][] = [['breakfast', 0.25], ['snack1', 0.1], ['lunch', 0.3], ['snack2', 0.1], ['dinner', 0.25]];
const SHARES_DIABETES: [MealKey, number][] = [['breakfast', 0.2], ['snack1', 0.1], ['lunch', 0.25], ['snack2', 0.1], ['dinner', 0.25], ['bedtime', 0.1]];

const inRange = (v: number | null | undefined, lo: number, hi: number) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;

export function bmiOf(kg: number, cm: number): number {
  return Math.round((kg / Math.pow(cm / 100, 2)) * 10) / 10;
}

export function bmiClassOf(bmi: number): BmiClass {
  if (bmi < 18.5) return 'under';
  if (bmi < 25) return 'normal';
  if (bmi < 30) return 'over';
  return 'obese';
}

export function trimesterOf(weeks: number): 1 | 2 | 3 {
  return weeks < 14 ? 1 : weeks < 28 ? 2 : 3;
}

export function eer(age: number, kg: number, cm: number, activity: number): { kcal: number; equation: 'adult' | 'adolescent' } {
  const m = cm / 100;
  if (age < 19) return { kcal: 135.3 - 30.8 * age + PA_TEEN[activity] * (10.0 * kg + 934 * m) + 25, equation: 'adolescent' };
  return { kcal: 354 - 6.91 * age + PA_ADULT[activity] * (9.36 * kg + 726 * m), equation: 'adult' };
}

// split a whole number total over shares so the parts add up exactly (largest remainder)
export function splitExact(total: number, shares: number[]): number[] {
  const raw = shares.map(s => total * s);
  const out = raw.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - Math.floor(r), i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; left > 0; k = (k + 1) % order.length, left--) out[order[k][1]]++;
  return out;
}

export function computeNutrition(p: Profile): Result {
  const conds = new Set(p.conditions || []);
  const preg = p.phase === 'preg';
  const empty: Result = {
    ok: false, missing: [], stopPlan: false, provisional: false, flags: [], bmi: null, bmiClass: null, trimester: null,
    energy: null, protein: null, carbs: null, fat: null, fiberG: null, water: null, macroCheck: null, weightGain: null, meals: [],
  };

  // 1. data completeness: never guess
  const missing: string[] = [];
  if (!inRange(p.age, 14, 55)) missing.push('age');
  if (!inRange(p.heightCm, 130, 200)) missing.push('heightCm');
  if (!inRange(p.currentKg, 35, 200)) missing.push('currentKg');
  if (!inRange(p.activity, 0, 3)) missing.push('activity');
  if (preg) {
    if (!inRange(p.prePregnancyKg, 35, 200)) missing.push('prePregnancyKg');
    if (!inRange(p.gaWeeks, 4, 42)) missing.push('gaWeeks');
    if (p.gaDays != null && !inRange(p.gaDays, 0, 6)) missing.push('gaDays');
    if (!inRange(p.fetuses, 1, 8)) missing.push('fetuses');
  } else if (!p.feeding) missing.push('feeding');
  if (missing.length) return { ...empty, missing };

  const age = p.age as number, cm = p.heightCm as number, nowKg = p.currentKg as number, act = p.activity as number;
  const flags: Flag[] = [];
  let provisional = false;

  // 2. BMI: before pregnancy in pregnancy, current after birth
  const refKg = preg ? (p.prePregnancyKg as number) : nowKg;
  const bmi = bmiOf(refKg, cm);
  const bmiClass = bmiClassOf(bmi);
  const trimester = preg ? trimesterOf(p.gaWeeks as number) : null;
  const multiples = preg && (p.fetuses as number) > 1;
  const rules = resolve(p.conditions || []);

  // 3. safety flags
  for (const f of rules.flags) if (f.level === 'stop') flags.push(f);
  if (multiples) { flags.push({ level: 'review', code: 'multiples' }); provisional = true; }
  if (age < 19) { flags.push({ level: 'review', code: 'adolescent' }); provisional = true; }
  if (rules.provisional) provisional = true;
  for (const f of rules.flags) if (f.level !== 'stop' && f.code !== 'no_weight_loss' && f.code !== 'underweight') flags.push(f);
  if (bmiClass === 'over' || bmiClass === 'obese' || conds.has('obesity')) flags.push({ level: 'info', code: 'no_weight_loss' });
  if (bmiClass === 'under' || conds.has('underweight')) flags.push({ level: 'info', code: 'underweight' });
  if (rules.conflicts.length) flags.push({ level: 'review', code: 'conflict' });
  if (!preg && p.feeding === 'mixed') { flags.push({ level: 'review', code: 'mixed_feeding' }); provisional = true; }

  // 4. weight gain monitoring (pregnancy)
  let weightGain: Result['weightGain'] = null;
  if (preg) {
    const gain = Math.round((nowKg - (p.prePregnancyKg as number)) * 10) / 10;
    const ga = (p.gaWeeks as number) + ((p.gaDays || 0) / 7);
    let total: [number, number] | null = null;
    let now: [number, number] | null = null;
    if ((p.fetuses as number) === 1) {
      const g = GWG_SINGLE[bmiClass];
      total = g.total;
      now = ga <= 13 ? [0, T1_GAIN[1]] : [
        Math.round((T1_GAIN[0] + g.rate[0] * (ga - 13)) * 10) / 10,
        Math.round((T1_GAIN[1] + g.rate[1] * (ga - 13)) * 10) / 10,
      ];
    } else if ((p.fetuses as number) === 2) total = GWG_TWINS[bmiClass];
    const status = now ? (gain < now[0] && ga > 13 ? 'below' : gain > now[1] ? 'above' : 'within') : 'unknown';
    weightGain = { gainKg: gain, totalRangeKg: total, expectedNowKg: now, status };
    if (status === 'below' || status === 'above') flags.push({ level: 'review', code: 'gain_' + status });
  }

  const stopPlan = rules.stopPlan;
  if (stopPlan) return { ...empty, ok: true, stopPlan, provisional, flags, bmi, bmiClass, trimester, weightGain };

  // 5. energy: own needs (pre-pregnancy weight in pregnancy) + stage extra. Never subtracted.
  const base = eer(age, refKg, cm, act);
  const add = preg ? PREG_ADD[(trimester as number) - 1] : p.feeding === 'formula' ? 0 : LACT_ADD;
  const kcal = Math.ceil((base.kcal + add) / 10) * 10; // rounded up, never below own needs

  // 6. macros
  const lact = !preg && p.feeding !== 'formula';
  // protein RDA: pregnancy 1.1 g/kg (71 g minimum), lactation 1.3 g/kg (71 g), otherwise 0.8 g/kg (46 g)
  const proteinRef = Math.round(preg ? Math.max(71, 1.1 * refKg) : lact ? Math.max(71, 1.3 * nowKg) : Math.max(46, 0.8 * nowKg));
  // carbohydrate RDA (minimum): pregnancy 175 g, lactation 210 g, otherwise 130 g
  const carbMin = preg ? 175 : lact ? 210 : 130;
  // carbs: share from rules (50% default; diabetes 40%, ADA: no single ideal share, individualised), never under the RDA minimum
  let P = proteinRef;
  let C = Math.max(carbMin, Math.round((kcal * rules.carbShare) / 4));
  let F = (kcal - 4 * P - 4 * C) / 9;
  // keep fat inside the AMDR (20-35%)
  if (9 * F > 0.35 * kcal) {
    let extra = 9 * F - 0.35 * kcal;
    const toP = Math.min(extra, Math.max(0, 0.25 * kcal - 4 * P)); // protein up to 25% of energy
    P += toP / 4; extra -= toP;
    C += extra / 4;
  } else if (9 * F < 0.2 * kcal) {
    let short = 0.2 * kcal - 9 * F;
    const fromC = Math.min(short, 4 * (C - carbMin)); C -= fromC / 4; short -= fromC;
    const fromP = Math.min(short, 4 * (P - proteinRef)); P -= fromP / 4;
  }
  P = Math.round(P); C = Math.round(C);
  // whole grams that add up to the calories exactly: move carbs by the fewest grams (gcd(4, 9) = 1, so 8 g at most)
  // while carbs stay at or over the RDA and fat stays inside 20-35%
  const fits = (c: number) => { const f = (kcal - 4 * P - 4 * c) / 9; return Number.isInteger(f) && c >= carbMin && 9 * f >= 0.2 * kcal && 9 * f <= 0.35 * kcal; };
  for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8]) if (fits(C + k)) { C += k; break; }
  F = Math.round((kcal - 4 * P - 4 * C) / 9);
  const kcalFromMacros = 4 * P + 4 * C + 9 * F;

  const fiberG = preg ? 28 : lact ? 29 : 25; // adequate intake
  const water = preg ? { totalL: 3.0, drinksL: 2.3 } : lact ? { totalL: 3.8, drinksL: 3.1 } : { totalL: 2.7, drinksL: 2.2 };

  // 7. per-meal targets that add up exactly to the day
  const shares = rules.meals === 'sixWithBedtime' ? SHARES_DIABETES : SHARES_STANDARD;
  const s = shares.map(x => x[1]);
  const mp = splitExact(P, s), mc = splitExact(C, s), mf = splitExact(F, s), mfib = splitExact(fiberG, s);
  // breakfast carb cap (diabetes: 30 g): the grams above it move to the other meals in proportion to their carbs
  const b = shares.findIndex(x => x[0] === 'breakfast');
  const over = rules.breakfastCarbMaxG == null || b < 0 ? 0 : mc[b] - rules.breakfastCarbMaxG;
  if (over > 0) {
    mc[b] -= over;
    const rest = mc.reduce((a, c, i) => a + (i === b ? 0 : c), 0);
    splitExact(over, mc.map((c, i) => (i === b ? 0 : c / rest))).forEach((g, i) => { mc[i] += g; });
  }
  const meals: MealTarget[] = shares.map(([key], i) => ({
    key, protein: mp[i], carbs: mc[i], fat: mf[i], fiber: mfib[i], kcal: 4 * mp[i] + 4 * mc[i] + 9 * mf[i],
  }));

  return {
    ok: true, missing: [], stopPlan, provisional, flags, bmi, bmiClass, trimester,
    energy: { equation: base.equation, baseKcal: Math.round(base.kcal), addKcal: add, kcal },
    protein: { g: P, referenceG: proteinRef, pct: Math.round((400 * P) / kcal) },
    carbs: { g: C, minimumG: carbMin, pct: Math.round((400 * C) / kcal) },
    fat: { g: F, pct: Math.round((900 * F) / kcal) },
    fiberG,
    water: { ...water, cups: Math.round(water.drinksL / 0.24) },
    macroCheck: { kcalFromMacros, diff: kcalFromMacros - kcal },
    weightGain,
    meals,
  };
}

export const SOURCES = {
  energy: { name: 'NASEM (IOM) – Dietary Reference Intakes: Energy, Carbohydrate, Fiber, Fat, Protein', edition: '2005', url: 'https://nap.nationalacademies.org/catalog/10490' },
  water: { name: 'NASEM (IOM) – Dietary Reference Intakes: Water, Potassium, Sodium', edition: '2005', url: 'https://nap.nationalacademies.org/catalog/10925' },
  weightGain: { name: 'NASEM (IOM) – Weight Gain During Pregnancy', edition: '2009', url: 'https://nap.nationalacademies.org/catalog/12584' },
  acogWeight: { name: 'ACOG – Weight Gain During Pregnancy (Committee Opinion 548)', edition: '2013', url: 'https://www.acog.org/clinical/clinical-guidance/committee-opinion/articles/2013/01/weight-gain-during-pregnancy' },
  cdcWeight: { name: 'CDC – Weight Gain During Pregnancy', edition: '', url: 'https://www.cdc.gov/maternal-infant-health/pregnancy-weight/' },
  diabetes: { name: 'ADA – Standards of Care in Diabetes, Management of Diabetes in Pregnancy', edition: '2025', url: 'https://diabetesjournals.org/care/issue/48/Supplement_1' },
  niceDiabetes: { name: 'NICE NG3 – Diabetes in pregnancy', edition: '', url: 'https://www.nice.org.uk/guidance/ng3' },
  hypertension: { name: 'NICE NG133 – Hypertension in pregnancy', edition: '', url: 'https://www.nice.org.uk/guidance/ng133' },
  who: { name: 'WHO – Antenatal care for a positive pregnancy experience', edition: '2016', url: 'https://www.who.int/publications/i/item/9789241549912' },
};
