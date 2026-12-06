// Food tagging, allergy substitution and dish filtering.
// A dish is plain Arabic text ("توست أسمر + بيض + خيار"). Tags are found by keyword, so new dishes need no setup.

import type { MealKey } from './engine.ts';
import type { Resolved } from './rules.ts';

export type Allergen = 'gluten' | 'lactose' | 'egg' | 'peanut' | 'treeNut' | 'fish' | 'shellfish' | 'soy' | 'sesame';
export type FoodTag =
  | Allergen
  | 'fruit' | 'sweet' | 'juice' | 'refined' | 'fried' | 'processedMeat' | 'highSodium' | 'caffeine' | 'seaweed' | 'grapefruit';

// keyword patterns. Lookbehinds keep "بيض" out of "تين" and similar overlaps.
export const TAG_PATTERNS: Record<FoodTag, RegExp> = {
  gluten: /تورتيلا(?! ذرة)|خبز|توست|صمون|كعك(?!ة رز)|بسكويت(?! رز)|معكرون|باستا|شعيرية|برغل|فريكة|قمح|شوفان|غرانولا|طحين(?!ة|ية)|معجنات|فطيرة|كرواسون|بيتزا|سميد|كسكس|كيك|شعير/,
  lactose: /حليب(?! صويا| لوز| شوفان| جوز الهند)|لبن|زبادي|(?<![\u0600-\u06FF])روب|لبنة|جبن|جبنة|قيمر|قشطة|كريمة|(?<!بدون |بلا )زبدة(?! (ال)?فول)|آيس كريم|مثلجات|بشاميل/,
  egg: /بيض|أومليت|عجة|مايونيز/,
  peanut: /فول سوداني|فستق عبيد|زبدة الفول/,
  treeNut: /مكسرات|لوز|جوز|كاجو|فستق(?! عبيد)|بندق|عين الجمل/,
  fish: /سمك|سلمون|تونة|سردين|هامور|بلطي/,
  shellfish: /روبيان|جمبري|ربيان|كاليماري|محار|سلطعون/,
  soy: /صويا|توفو|إدامامي/,
  sesame: /سمسم|طحينة|طحينية|حلاوة طحينية/,
  fruit: /تفاح|برتقال|جوافة|أناناس|مشمش|كرز|بابايا|برقوق|فراولة|فاكهة|فواكه|رمان|توت|عنب|كمثرى|بطيخ|شمّام|خوخ|مانجو|كيوي|موز|(?<![\u0600-\u06FF])تين|تمر/,
  sweet: /تمر|عسل|دبس|مربى|غرانولا|شوكولاتة|آيس كريم|حلاو|كعك(?!ة رز)|بسكويت|كيك|(?<!بدون |بلا )سكر(?!ي)|مجفف|زبيب|كنافة|بقلاوة/,
  juice: /عصير|سموذي/,
  refined: /خبز أبيض|صمون|رز أبيض|توست أبيض|معكرونة بيضاء/,
  fried: /مقلي|مقلية|فلافل|بطاطا مقلية|شيبس|سمبوسة|كبة مقلية/,
  processedMeat: /نقانق|سجق|مرتديلا|سلامي|لانشون|بسطرمة|هوت دوغ/,
  highSodium: /مخلل|طرشي|زيتون مملح|معلب|شوربة جاهزة|شيبس|جبنة مالحة|بسطرمة|مرتديلا|لانشون|مكعب مرق/,
  caffeine: /قهوة|نسكافيه|شاي|كولا|مشروب طاقة/,
  seaweed: /أعشاب بحرية|طحالب|نوري|كلب البحر/,
  grapefruit: /جريب ?فروت|ليمون هندي/,
};

export const ALLERGENS: Allergen[] = ['gluten', 'lactose', 'egg', 'peanut', 'treeNut', 'fish', 'shellfish', 'soy', 'sesame'];

// gluten and lactose have everyday swaps; the other allergens are removed (no safe generic swap for them)
const SWAPS: Partial<Record<Allergen, [RegExp, string][]>> = {
  gluten: [
    [/(توست|خبز|صمون)( (أسمر|أبيض|بر))?(?! (مكتوب عليه )?خال)/g, 'خبز خالي من الغلوتين'],
    [/(معكرون(ة|ه)?|باستا)(?! (مكتوب عليه )?خال)/g, 'معكرونة خالية من الغلوتين'],
    [/برغل|فريكة|كسكس/g, 'كينوا'],
    [/تورتيلا( قمح كامل)?/g, 'تورتيلا ذرة'],
    [/شوفان(?! (مكتوب عليه )?خال)/g, 'شوفان مكتوب عليه خالي من الغلوتين'],
  ],
  lactose: [
    [/حليب(?! خال| صويا)/g, 'حليب خالي من اللاكتوز'],
    [/لبنة(?! خال)/g, 'لبنة خالية من اللاكتوز'],
    [/(زبادي|لبن(?!ة)|روب)(?! خال)/g, 'زبادي خالي من اللاكتوز'],
    [/جبنة?(?! خال)/g, 'جبن خالي من اللاكتوز'],
  ],
};

// a swapped dish must not be re-tagged by the word that was swapped in
const SAFE_WORDS = /\S+ (مكتوب عليه )?خالي(ة)? من (ال[غگ]لوتين|اللاكتوز)/g;

export function tagsOf(text: string): FoodTag[] {
  const clean = text.replace(SAFE_WORDS, '');
  return (Object.keys(TAG_PATTERNS) as FoodTag[]).filter(t => TAG_PATTERNS[t].test(clean));
}

// free text from «حساسية ثانية» → known allergens + leftover words that are matched literally
const FREE_TEXT: [RegExp, Allergen][] = [
  [/غلوتين|گلوتين|جلوتين|قمح|سيلياك|gluten|wheat|celiac/i, 'gluten'],
  [/لاكتوز|حليب|ألبان|البان|lactose|dairy|milk/i, 'lactose'],
  [/بيض|egg/i, 'egg'],
  [/فول سوداني|فستق عبيد|peanut/i, 'peanut'],
  [/مكسرات|لوز|جوز|كاجو|بندق|nut/i, 'treeNut'],
  [/سمك|fish/i, 'fish'],
  [/روبيان|جمبري|ربيان|محار|قشريات|shellfish|shrimp/i, 'shellfish'],
  [/صويا|soy/i, 'soy'],
  [/سمسم|طحينة|sesame/i, 'sesame'],
];

export interface AllergyProfile { allergens: Allergen[]; words: string[] }

export function parseAllergies(chips: readonly string[] = [], freeText = ''): AllergyProfile {
  const allergens = new Set<Allergen>(chips.filter((c): c is Allergen => (ALLERGENS as string[]).includes(c)));
  const words: string[] = [];
  for (const part of freeText.split(/[،,؛;\n]+| و /).map(s => s.trim()).filter(Boolean)) {
    const hit = FREE_TEXT.find(([re]) => re.test(part));
    if (hit) allergens.add(hit[1]);
    else if (part.length >= 2) words.push(part); // unknown food: excluded wherever the word appears
  }
  return { allergens: [...allergens], words };
}

export interface DishVerdict {
  ok: boolean;
  text: string; // possibly with swaps applied
  swapped: Allergen[];
  removedFor: string[]; // allergen, tag or word that removed the dish
  limited: FoodTag[]; // tags from the "limit" list (kept, marked)
}

// one dish for one meal, against allergies and the combined condition rules
export function checkDish(text: string, slot: MealKey, allergy: AllergyProfile, rules: Resolved): DishVerdict {
  let out = text;
  const swapped: Allergen[] = [];
  for (const a of allergy.allergens) {
    if (!tagsOf(out).includes(a)) continue;
    const swaps = SWAPS[a];
    if (swaps) {
      for (const [re, to] of swaps) out = out.replace(re, to);
      swapped.push(a);
    }
  }
  const tags = tagsOf(out);
  const removedFor: string[] = [];
  for (const a of allergy.allergens) if (tags.includes(a)) removedFor.push(a); // still there: no swap possible
  for (const w of allergy.words) if (out.includes(w)) removedFor.push(w);
  for (const t of rules.avoid) if (tags.includes(t)) removedFor.push(t);
  if (tags.includes('fruit') && rules.fruitNotAt.includes(slot)) removedFor.push('fruit@' + slot);
  return { ok: removedFor.length === 0, text: out, swapped, removedFor, limited: rules.limit.filter(t => tags.includes(t)) };
}

// choose the dishes for a whole day: options per meal → the first option that passes, keeping
// the daily caps (fruit count, one "limit" dish a day). Returns null for a meal with nothing left.
export function pickDay(
  options: Partial<Record<MealKey, string[]>>, meals: MealKey[], allergy: AllergyProfile, rules: Resolved,
): Record<string, DishVerdict | null> {
  const day: Record<string, DishVerdict | null> = {};
  let fruit = 0, limited = 0;
  for (const slot of meals) {
    day[slot] = null;
    for (const text of options[slot] || []) {
      const v = checkDish(text, slot, allergy, rules);
      if (!v.ok) continue;
      const isFruit = tagsOf(v.text).includes('fruit');
      if (isFruit && rules.fruitPerDay !== null && fruit >= rules.fruitPerDay) continue;
      if (v.limited.length && limited >= 1) continue;
      fruit += isFruit ? 1 : 0; limited += v.limited.length ? 1 : 0;
      day[slot] = v;
      break;
    }
  }
  return day;
}
