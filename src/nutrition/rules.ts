// Chronic Conditions Ruleset
// One independent rule per condition chosen in «حالتي الصحية». The engine never reads a condition directly:
// it asks resolve() for the combined effect, so a condition is added or changed here only.
//
// Numbers: only where a named reference gives one (diabetes carb share, see engine SOURCES). Where no
// reference gives a number the rule changes *how* the plan is built (meals, food choice, review) and
// never invents a calorie change. Pregnancy and breastfeeding never get a calorie deficit.

import type { Condition, MealKey } from './engine.ts';
import type { FoodTag } from './foods.ts';

export type Level = 'stop' | 'review' | 'info';

// effect on calories, in words the UI can show
//  standard   : own needs + stage extra (engine default)
//  noDeficit  : same as standard, and the UI must not offer weight loss
//  noReduction: same as standard, portions are never shrunk
//  specialist : the number is an estimate only; the specialist sets the real target
//  none       : no plan is computed (refer)
export type EnergyEffect = 'standard' | 'noDeficit' | 'noReduction' | 'specialist' | 'none';

export interface ConditionRule {
  id: Condition;
  flag: string; // flag code the UI translates (several conditions can share one, e.g. the diabetes group)
  level: Level;
  provisional?: boolean; // numbers shown as an estimate
  energy: EnergyEffect;
  carbShare?: number; // share of energy from carbs (the lowest one wins; never under the carb RDA)
  meals?: 'standard' | 'sixWithBedtime';
  fruitPerDay?: number; // the lowest one wins
  fruitNotAt?: MealKey[]; // meals where fruit is not placed
  breakfastCarbMaxG?: number; // carbs at breakfast capped; the rest moves to the other meals (the lowest cap wins)
  hideNumbers?: boolean; // show portions, not calories (eating disorders)
  avoid: FoodTag[]; // dishes carrying these tags are removed from meals and swaps
  limit: FoodTag[]; // kept, but at most one such dish a day and marked in the UI
  timing: string[]; // meal timing notes (Arabic, shown as is)
  foodNotes: string[]; // what to reduce or prefer (Arabic, shown as is)
}

const DIABETES_RULE = (id: Condition): ConditionRule => ({
  id, flag: 'diabetes', level: 'review', energy: 'standard',
  carbShare: 0.4, meals: 'sixWithBedtime', fruitPerDay: 1, fruitNotAt: ['breakfast', 'bedtime'], breakfastCarbMaxG: 30,
  avoid: ['sweet', 'juice'], limit: ['refined'],
  timing: [
    'النشويات موزّعة على 6 وجبات صغيرة، ولا وجبة بدون بروتين.',
    'الفطور نشوياته 30 غ أو أقل وبدون فاكهة (السكر يرتفع الصبح أكثر).',
    'وجبة خفيفة قبل النوم فيها بروتين حتى ما ينزل السكر بالليل.',
    'فاكهة وحدة باليوم، ويا وجبة فيها بروتين، مو بالفطور ولا قبل النوم.',
  ],
  foodNotes: ['بلا عصير ولا تمر ولا عسل ولا حلويات.', 'الخبز والرز الأسمر بدل الأبيض.'],
});

export const CONDITION_RULES: Record<Condition, ConditionRule> = {
  gdm: DIABETES_RULE('gdm'),
  dm: DIABETES_RULE('dm'),
  t1dm: {
    ...DIABETES_RULE('t1dm'),
    timing: [
      ...DIABETES_RULE('t1dm').timing,
      'نفس كمية النشويات بنفس الأوقات كل يوم حتى تناسب جرعة الأنسولين، والجرعة تحددها الطبيبة فقط.',
      'خلّي وياكِ سكر سريع (عصير صغير أو حبات سكر) لهبوط السكر فقط.',
    ],
  },
  t2dm: DIABETES_RULE('t2dm'),
  pcos: {
    id: 'pcos', flag: 'pcos', level: 'info', energy: 'noDeficit',
    avoid: [], limit: ['sweet', 'refined'],
    timing: ['وجبات منتظمة بدون ما تفوتين الفطور.'],
    foodNotes: ['نشويات كاملة الحبوب وبقوليات بدل الأبيض.', 'قللي الحلويات والمشروبات المحلّاة.'],
  },
  hypothyroid: {
    id: 'hypothyroid', flag: 'hypothyroid', level: 'info', energy: 'standard',
    avoid: [], limit: [],
    timing: ['حبة الغدة على معدة فارغة، والفطور بعدها (تفاصيل الوقت بقسم الأدوية).'],
    foodNotes: ['الملح المدعّم باليود كافي، بلا مكمّلات يود أو أعشاب بحرية بدون الطبيبة.'],
  },
  hyperthyroid: {
    id: 'hyperthyroid', flag: 'hyperthyroid', level: 'review', provisional: true, energy: 'specialist',
    avoid: ['seaweed'], limit: ['caffeine'],
    timing: ['وجبات منتظمة وسناكات بينها إذا الشهية عالية.'],
    foodNotes: ['بلا أعشاب بحرية ولا مكمّلات يود.', 'قللي الكافيين لأنه يزيد الخفقان.'],
  },
  htn: {
    id: 'htn', flag: 'htn', level: 'review', energy: 'standard',
    avoid: [], limit: ['highSodium', 'processedMeat'],
    timing: ['وجبات منتظمة، ولا تأخرين أدوية الضغط بسبب الأكل.'],
    foodNotes: ['قللي المخللات والمعلبات واللحوم المصنّعة والشيبس.', 'بدون حمية ملح قاسية إلا إذا الطبيبة طلبتها.'],
  },
  ckd: {
    id: 'ckd', flag: 'ckd', level: 'stop', energy: 'none',
    avoid: [], limit: [],
    timing: [],
    foodNotes: ['البروتين والبوتاسيوم والفسفور والسوائل تحددها أخصائية تغذية الكلى، فما نطلع خطة عامة.'],
  },
  cvd: {
    id: 'cvd', flag: 'cvd', level: 'review', energy: 'standard',
    avoid: [], limit: ['fried', 'processedMeat', 'highSodium'],
    timing: ['وجبات منتظمة بكميات متوسطة.'],
    foodNotes: ['زيت زيتون ومكسرات وسمك بدل السمن والمقالي.', 'قللي اللحوم المصنّعة والدهون المشبعة.'],
  },
  anemia: {
    id: 'anemia', flag: 'anemia', level: 'info', energy: 'standard',
    avoid: [], limit: [],
    timing: ['الشاي والقهوة بعد الأكل بساعة على الأقل، مو وياه.'],
    foodNotes: ['لحم أحمر أو دجاج أو عدس أو سبانخ ويا شي بيه فيتامين C (برتقال، طماطة، فلفل).'],
  },
  obesity: {
    id: 'obesity', flag: 'no_weight_loss', level: 'info', energy: 'noDeficit',
    avoid: [], limit: ['fried', 'sweet'],
    timing: ['ثلاث وجبات وسناكين بدل الأكل المتقطع طول اليوم.'],
    foodNotes: ['ما ننقّص السعرات بالحمل؛ نختار أكل مشبع وقليل المقالي والحلو.'],
  },
  underweight: {
    id: 'underweight', flag: 'underweight', level: 'info', energy: 'noReduction',
    avoid: [], limit: [],
    timing: ['لا تفوتين ولا وجبة، والسناكات ثابتة.'],
    foodNotes: ['أضيفي سعرات صحية: مكسرات، زيت زيتون، أفوكادو، حليب كامل الدسم.'],
  },
  eating: {
    id: 'eating', flag: 'eating', level: 'review', energy: 'noReduction', hideNumbers: true,
    avoid: [], limit: [],
    timing: ['أوقات أكل ثابتة كل يوم.'],
    foodNotes: ['الخطة تُتابع ويا الطبيبة أو المعالجة، وما نعرض أرقام سعرات.'],
  },
  other: {
    id: 'other', flag: 'other', level: 'review', energy: 'standard',
    avoid: [], limit: [],
    timing: [],
    foodNotes: ['الخطة عامة؛ راجعيها ويا طبيبتكِ حسب حالتكِ.'],
  },
};

const LEVEL_RANK: Record<Level, number> = { info: 0, review: 1, stop: 2 };
const ENERGY_RANK: Record<EnergyEffect, number> = { standard: 0, noDeficit: 1, noReduction: 2, specialist: 3, none: 4 };

// pairs that cannot both be true: the plan still runs, the UI asks to check «حالتي الصحية»
const CONFLICTS: [Condition, Condition][] = [
  ['t1dm', 't2dm'], ['hypothyroid', 'hyperthyroid'], ['obesity', 'underweight'],
];

export interface Resolved {
  conditions: Condition[];
  level: Level | null; // strongest level among the chosen conditions
  stopPlan: boolean;
  provisional: boolean;
  energy: EnergyEffect;
  carbShare: number; // default 0.5
  meals: 'standard' | 'sixWithBedtime';
  fruitPerDay: number | null; // null: no limit from conditions
  fruitNotAt: MealKey[];
  breakfastCarbMaxG: number | null;
  hideNumbers: boolean;
  avoid: FoodTag[];
  limit: FoodTag[];
  flags: { level: Level; code: string }[];
  conflicts: [Condition, Condition][];
  timing: string[];
  foodNotes: string[];
}

export const DEFAULT_CARB_SHARE = 0.5;

// Combine any number of conditions. Every rule is a restriction, so the combination is the strictest of each:
//  level: stop > review > info            carbs: lowest share          meals: six if any rule needs six
//  energy: strongest effect (none > specialist > noReduction > noDeficit > standard)
//  fruit: lowest daily count, union of excluded meals        avoid/limit: union (avoid wins over limit)
//  notes: each text once, in the order of the conditions     flags: one per flag code
export function resolve(conditions: readonly Condition[] = []): Resolved {
  const ids = [...new Set(conditions)].filter(c => c in CONDITION_RULES);
  const rules = ids.map(c => CONDITION_RULES[c]);
  const uniq = <T>(xs: T[]) => [...new Set(xs)];
  const avoid = uniq(rules.flatMap(r => r.avoid));
  const fruitCaps = rules.map(r => r.fruitPerDay).filter((n): n is number => typeof n === 'number');
  const flags: Resolved['flags'] = [];
  for (const r of rules) if (!flags.some(f => f.code === r.flag)) flags.push({ level: r.level, code: r.flag });
  const level = rules.reduce<Level | null>((a, r) => (a === null || LEVEL_RANK[r.level] > LEVEL_RANK[a] ? r.level : a), null);
  return {
    conditions: ids,
    level,
    stopPlan: level === 'stop',
    provisional: rules.some(r => r.provisional),
    energy: rules.reduce<EnergyEffect>((a, r) => (ENERGY_RANK[r.energy] > ENERGY_RANK[a] ? r.energy : a), 'standard'),
    carbShare: Math.min(DEFAULT_CARB_SHARE, ...rules.map(r => r.carbShare ?? DEFAULT_CARB_SHARE)),
    meals: rules.some(r => r.meals === 'sixWithBedtime') ? 'sixWithBedtime' : 'standard',
    fruitPerDay: fruitCaps.length ? Math.min(...fruitCaps) : null,
    fruitNotAt: uniq(rules.flatMap(r => r.fruitNotAt || [])),
    breakfastCarbMaxG: rules.some(r => r.breakfastCarbMaxG != null) ? Math.min(...rules.map(r => r.breakfastCarbMaxG ?? Infinity)) : null,
    hideNumbers: rules.some(r => r.hideNumbers),
    avoid,
    limit: uniq(rules.flatMap(r => r.limit)).filter(t => !avoid.includes(t)),
    flags,
    conflicts: CONFLICTS.filter(([a, b]) => ids.includes(a) && ids.includes(b)),
    timing: uniq(rules.flatMap(r => r.timing)),
    foodNotes: uniq(rules.flatMap(r => r.foodNotes)),
  };
}
