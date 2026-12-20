// Daily Coach engine: BMI, body-shape ratios, energy needs, diet type advice and macros.
// Pure functions only: no UI text, no storage, so node's test runner can load it (see engine.test.mjs).
// References:
//  - BMI classes: WHO.  Waist-to-hip risk (women > 0.85) WHO 2008.  Waist-to-height > 0.5: Ashwell 2012.
//  - Resting energy: Mifflin–St Jeor (10·kg + 6.25·cm − 5·age, then −161 for women, +5 for men).
//  - Activity factors 1.2 / 1.375 / 1.55 / 1.725 / 1.9.
//  - Deficit ≈ 20 % of needs, at most 750 kcal, never under 1200 kcal (women) / 1500 kcal (men); surplus 10–15 %, ≤ 400 kcal.
//  - Waist risk: women > 88 cm, men > 102 cm; waist-to-hip: women > 0.85, men > 0.90.
//  - 1 kg of body weight ≈ 7700 kcal.
//  - Protein 1.6 g/kg (losing), 1.8 g/kg (gaining), 1.2 g/kg (keeping) of reference weight; 0.8 with kidney disease.

export type Goal = 'lose' | 'gain' | 'keep';
export type Sex = 'f' | 'm';
/** what she or he trains with: body weight, light dumbbells, or a gym with heavy weights */
export type Equipment = 'none' | 'light' | 'heavy';
export type Activity = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete';
export type DietType = 'keto' | 'lowcarb' | 'calorie' | 'carbcycle' | 'carnivore';
/** the order the diets are listed in */
export const DIETS: DietType[] = ['keto', 'lowcarb', 'calorie', 'carbcycle', 'carnivore'];
export type Condition =
  | 'prediabetes' | 'diabetes1' | 'diabetes2' | 'pcos' | 'hypothyroid' | 'hypertension' | 'heart'
  | 'kidney' | 'liver' | 'gout' | 'anemia' | 'pregnant' | 'breastfeeding' | 'eating';
export type Surgery =
  | 'sleeve' | 'bypass' | 'gallbladder' | 'csection' | 'knee' | 'back' | 'shoulder' | 'hernia' | 'recent' | 'diastasis';

export interface Measures {
  waist?: number | null;
  hips?: number | null;
  chest?: number | null;
  underbust?: number | null;
  arm?: number | null;
}

export interface Profile {
  sex?: Sex; // missing in profiles saved before men were added: female
  equipment?: Equipment;
  age: number;
  heightCm: number;
  weightKg: number;
  targetKg?: number | null;
  goal: Goal;
  activity: Activity;
  conditions: Condition[];
  surgeries: Surgery[];
  measures: Measures;
  diet?: DietType | null; // her own choice; falls back to the advice
}

export type BmiClass = 'under' | 'normal' | 'over' | 'obese1' | 'obese2' | 'obese3';
export type Flag = { level: 'stop' | 'review' | 'info'; code: string };

export const ACTIVITY_FACTOR: Record<Activity, number> = { sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, athlete: 1.9 };
export const STEP_GOAL: Record<Activity, number> = { sedentary: 6000, light: 7000, moderate: 8000, active: 10000, athlete: 12000 };
const KCAL_PER_KG = 7700;
const MIN_KCAL = { f: 1200, m: 1500 };

export const round = (n: number, step = 1) => Math.round(n / step) * step;

export function bmi(kg: number, cm: number): number {
  const m = cm / 100;
  return Math.round((kg / (m * m)) * 10) / 10;
}

export function bmiClass(b: number): BmiClass {
  if (b < 18.5) return 'under';
  if (b < 25) return 'normal';
  if (b < 30) return 'over';
  if (b < 35) return 'obese1';
  if (b < 40) return 'obese2';
  return 'obese3';
}

/** healthy weight range for her height (BMI 18.5–24.9) */
export function healthyRange(cm: number): [number, number] {
  const m2 = (cm / 100) ** 2;
  return [Math.round(18.5 * m2), Math.round(24.9 * m2)];
}

export function bodyRatios(p: Profile) {
  const { waist, hips } = p.measures;
  const male = p.sex === 'm';
  const whr = waist && hips ? Math.round((waist / hips) * 100) / 100 : null;
  const whtr = waist ? Math.round((waist / p.heightCm) * 100) / 100 : null;
  return {
    whr,
    whtr,
    whrRisk: whr != null && whr > (male ? 0.9 : 0.85),
    whtrRisk: whtr != null && whtr > 0.5,
    waistRisk: waist != null && waist > (male ? 102 : 88), // WHO
  };
}

export function bmr(p: Pick<Profile, 'weightKg' | 'heightCm' | 'age' | 'sex'>): number {
  return Math.round(10 * p.weightKg + 6.25 * p.heightCm - 5 * p.age + (p.sex === 'm' ? 5 : -161));
}

/** reference weight for protein: with obesity, ideal weight (BMI 25) plus a quarter of the excess */
export function referenceKg(p: Profile): number {
  const ideal = 25 * (p.heightCm / 100) ** 2;
  return p.weightKg > ideal ? Math.round(ideal + 0.25 * (p.weightKg - ideal)) : p.weightKg;
}

const has = <T extends string>(list: T[], ...items: T[]) => items.some(i => list.includes(i));

export interface DietAdvice {
  recommended: DietType;
  allowed: DietType[];
  /** reason codes, the screen turns them into words */
  reasons: string[];
  /** why keto is not offered, when it is not */
  ketoBlocked: string[];
  /** why the meat-only diet is not offered, when it is not */
  carnivoreBlocked: string[];
}

export function adviseDiet(p: Profile): DietAdvice {
  const b = bmi(p.weightKg, p.heightCm);
  const r = bodyRatios(p);
  const ketoBlocked: string[] = [];
  if (p.goal !== 'lose') ketoBlocked.push('goal');
  if (b < 25) ketoBlocked.push('bmi');
  if (p.age < 18) ketoBlocked.push('age');
  for (const c of ['diabetes1', 'kidney', 'liver', 'heart', 'gout', 'pregnant', 'breastfeeding', 'eating'] as Condition[]) if (p.conditions.includes(c)) ketoBlocked.push(c);
  for (const s of ['sleeve', 'bypass', 'gallbladder'] as Surgery[]) if (p.surgeries.includes(s)) ketoBlocked.push(s);

  const lowcarbBlocked = has(p.conditions, 'pregnant', 'eating', 'kidney') || p.goal === 'gain' || p.age < 18;
  // carb cycling: low-carb days with higher-carb days between; fine for gaining too
  const cycleBlocked = has(p.conditions, 'pregnant', 'eating', 'kidney', 'diabetes1') || p.age < 18;
  // carnivore (meat, fish, eggs, dairy): the same medical limits as keto, plus high cholesterol risk with the heart
  const carnivoreBlocked = ketoBlocked.filter(k => k !== 'goal' && k !== 'bmi');
  if (has(p.conditions, 'hypertension') && !carnivoreBlocked.includes('heart')) carnivoreBlocked.push('heart');
  const allowed: DietType[] = ['calorie'];
  if (!lowcarbBlocked) allowed.unshift('lowcarb');
  if (!ketoBlocked.length) allowed.unshift('keto');
  if (!cycleBlocked) allowed.push('carbcycle');
  if (!carnivoreBlocked.length) allowed.push('carnivore');

  const reasons: string[] = [];
  let recommended: DietType = 'calorie';
  const insulin = has(p.conditions, 'prediabetes', 'diabetes2', 'pcos');
  if (p.goal === 'gain') reasons.push('gain');
  else if (p.goal === 'keep') reasons.push('keep');
  else if (has(p.conditions, 'pregnant', 'breastfeeding', 'eating') || has(p.surgeries, 'sleeve', 'bypass')) reasons.push('gentle');
  else if (insulin && allowed.includes('lowcarb')) {
    recommended = 'lowcarb';
    reasons.push('insulin');
  } else if ((r.whtrRisk || r.whrRisk || r.waistRisk) && allowed.includes('lowcarb')) {
    recommended = 'lowcarb';
    reasons.push('belly');
  } else if (b >= 30 && allowed.includes('keto')) {
    recommended = 'keto';
    reasons.push('obese');
  } else {
    reasons.push('balanced');
  }
  if (has(p.conditions, 'diabetes1', 'diabetes2') && recommended !== 'calorie') reasons.push('meds');
  return { recommended, allowed, reasons, ketoBlocked, carnivoreBlocked };
}

export interface Targets {
  ok: boolean;
  flags: Flag[];
  bmi: number;
  bmiClass: BmiClass;
  healthy: [number, number];
  bmr: number;
  tdee: number;
  kcal: number;
  diet: DietType;
  advice: DietAdvice;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  /** carb cycling only: the carbs and fat of a high-carb day and of a low-carb day (same calories and protein) */
  cycle?: { high: { carbs: number; fat: number }; low: { carbs: number; fat: number } };
  waterMl: number;
  steps: number;
  /** expected change per week in kg (negative when losing) */
  weeklyKg: number;
  /** weeks to reach the target weight, when she gave one */
  weeks: number | null;
  ratios: ReturnType<typeof bodyRatios>;
  meals: number;
}

export function computeTargets(p: Profile): Targets {
  const flags: Flag[] = [];
  const b = bmi(p.weightKg, p.heightCm);
  const cls = bmiClass(b);
  const base = bmr(p);
  const tdee = Math.round(base * ACTIVITY_FACTOR[p.activity]);
  let goal = p.goal;

  const male = p.sex === 'm';
  // pregnancy and breastfeeding only apply to women
  if (male) p = { ...p, conditions: p.conditions.filter(c => c !== 'pregnant' && c !== 'breastfeeding' && c !== 'pcos'), surgeries: p.surgeries.filter(s => s !== 'csection') };
  if (p.conditions.includes('pregnant')) {
    if (goal !== 'keep') flags.push({ level: 'stop', code: 'pregnant' });
    goal = 'keep';
  }
  if (p.conditions.includes('eating')) {
    flags.push({ level: 'stop', code: 'eating' });
    goal = 'keep';
  }
  if (goal === 'lose' && cls === 'under') {
    flags.push({ level: 'stop', code: 'underweight' });
    goal = 'gain';
  }
  if (goal === 'lose' && cls === 'normal' && b < 20) flags.push({ level: 'review', code: 'lowNormal' });
  if (p.age < 18) flags.push({ level: 'review', code: 'teen' });
  if (has(p.conditions, 'diabetes1', 'diabetes2')) flags.push({ level: 'review', code: 'diabetesMeds' });
  if (p.conditions.includes('kidney')) flags.push({ level: 'review', code: 'kidney' });
  if (has(p.conditions, 'heart', 'hypertension')) flags.push({ level: 'info', code: 'heart' });
  if (p.conditions.includes('hypothyroid')) flags.push({ level: 'info', code: 'thyroid' });
  if (p.conditions.includes('anemia')) flags.push({ level: 'info', code: 'anemia' });
  if (has(p.surgeries, 'sleeve', 'bypass')) flags.push({ level: 'review', code: 'bariatric' });
  if (has(p.surgeries, 'recent', 'csection')) flags.push({ level: 'review', code: 'recentSurgery' });
  if (p.surgeries.includes('diastasis')) flags.push({ level: 'info', code: 'diastasis' });

  let kcal = tdee;
  if (goal === 'lose') {
    let deficit = Math.min(750, Math.round(tdee * 0.2));
    if (p.conditions.includes('breastfeeding')) deficit = Math.min(deficit, 300);
    kcal = Math.max(tdee - deficit, p.conditions.includes('breastfeeding') ? 1800 : MIN_KCAL[p.sex ?? 'f']);
  } else if (goal === 'gain') {
    kcal = tdee + Math.min(400, Math.max(250, Math.round(tdee * 0.12)));
  }
  kcal = round(kcal, 10);
  if (goal === 'lose' && kcal >= tdee) flags.push({ level: 'info', code: 'noRoom' });

  const advice = adviseDiet({ ...p, goal });
  const diet: DietType = p.diet && advice.allowed.includes(p.diet) ? p.diet : advice.recommended;

  // protein first (protects muscle), then carbs by diet type, fat fills the rest
  const refKg = referenceKg(p);
  const lifting = p.equipment === 'heavy' || p.equipment === 'light';
  const perKg = p.conditions.includes('kidney') ? 0.8 : goal === 'gain' ? (male && lifting ? 2 : 1.8) : goal === 'lose' ? 1.6 : lifting ? 1.6 : 1.2;
  let protein = Math.round(refKg * perKg);
  if (has(p.surgeries, 'sleeve', 'bypass')) protein = Math.max(protein, 70);
  protein = Math.min(protein, Math.round((kcal * 0.35) / 4));
  // carnivore: animal foods carry protein with their fat, so the day is protein-heavy by nature
  if (diet === 'carnivore') protein = Math.max(protein, Math.round((kcal * 0.3) / 4));

  let carbs: number;
  const lowCarbs = Math.min(130, Math.max(90, Math.round((kcal * 0.25) / 4)));
  const highCarbs = Math.round((kcal * (goal === 'gain' ? 0.5 : 0.45)) / 4);
  if (diet === 'keto') carbs = 30;
  else if (diet === 'carnivore') carbs = 15; // only what eggs and dairy carry
  else if (diet === 'lowcarb') carbs = lowCarbs;
  else if (diet === 'carbcycle') carbs = Math.round((lowCarbs + highCarbs) / 2);
  else carbs = highCarbs;

  let fat = Math.round((kcal - protein * 4 - carbs * 4) / 9);
  // fat stays at least 20 % of the day: take the room from carbs
  const minFat = Math.ceil((kcal * 0.2) / 9);
  if (fat < minFat) {
    fat = minFat;
    carbs = Math.round((kcal - protein * 4 - fat * 9) / 4);
  }
  kcal = protein * 4 + carbs * 4 + fat * 9; // exact sum, so the plan adds up
  let cycle: Targets['cycle'];
  if (diet === 'carbcycle') {
    const day = (c: number) => {
      const f = Math.max(minFat, Math.round((kcal - protein * 4 - c * 4) / 9));
      return { carbs: Math.round((kcal - protein * 4 - f * 9) / 4), fat: f };
    };
    cycle = { high: day(Math.min(highCarbs, carbs * 2 - lowCarbs)), low: day(lowCarbs) };
  }

  const weeklyKg = Math.round(((kcal - tdee) * 7 / KCAL_PER_KG) * 100) / 100;
  let weeks: number | null = null;
  if (p.targetKg && weeklyKg !== 0) {
    const diff = p.targetKg - p.weightKg;
    if (Math.sign(diff) === Math.sign(weeklyKg)) weeks = Math.ceil(diff / weeklyKg);
  }

  const meals = has(p.surgeries, 'sleeve', 'bypass') ? 6 : kcal >= 2000 ? 5 : 4;
  return {
    ok: !flags.some(f => f.level === 'stop'),
    flags,
    bmi: b,
    bmiClass: cls,
    healthy: healthyRange(p.heightCm),
    bmr: base,
    tdee,
    kcal,
    diet,
    advice,
    protein,
    carbs,
    fat,
    fiber: diet === 'carnivore' ? 0 : diet === 'keto' ? 20 : 25,
    cycle,
    waterMl: round(Math.min(3500, Math.max(2000, p.weightKg * 35)), 250),
    steps: STEP_GOAL[p.activity],
    weeklyKg,
    weeks,
    ratios: bodyRatios(p),
    meals,
  };
}
