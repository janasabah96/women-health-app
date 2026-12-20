// Foods (per 100 g, cooked weight where it applies; USDA FoodData Central rounded) and the meals built from them.
// buildPlan() makes 30 days of meals and scales the protein, carb and fat parts of each day so the day meets its macros.
import type { DietType, Targets } from './engine.ts';

export type Txt = { ar: string; en: string };
type Role = 'p' | 'c' | 'f' | 'v'; // protein, carb, fat, vegetables (kept as they are)

export interface Food {
  name: Txt;
  kcal: number;
  p: number;
  c: number;
  f: number;
  fiber: number;
  role: Role;
  /** counted in pieces (an egg, a date, a slice): grams of one piece */
  unit?: { g: number; name: Txt };
}

const t = (ar: string, en: string): Txt => ({ ar, en });

export const FOODS = {
  egg: { name: t('بيض', 'Eggs'), kcal: 143, p: 12.6, c: 0.7, f: 9.5, fiber: 0, role: 'p', unit: { g: 50, name: t('بيضة', 'egg') } },
  chicken: { name: t('صدر دجاج مشوي', 'Grilled chicken breast'), kcal: 165, p: 31, c: 0, f: 3.6, fiber: 0, role: 'p' },
  beef: { name: t('لحم مشوي (تكة)', 'Grilled lean beef'), kcal: 217, p: 26, c: 0, f: 12, fiber: 0, role: 'p' },
  kebab: { name: t('كباب مشوي', 'Grilled kebab'), kcal: 250, p: 20, c: 3, f: 18, fiber: 0, role: 'p' },
  fish: { name: t('سمك مشوي', 'Grilled fish'), kcal: 128, p: 26, c: 0, f: 2.7, fiber: 0, role: 'p' },
  lamb: { name: t('ريش غنم مشوية', 'Grilled lamb chops'), kcal: 282, p: 25, c: 0, f: 20, fiber: 0, role: 'p' },
  shrimp: { name: t('روبيان', 'Shrimp'), kcal: 99, p: 24, c: 0.2, f: 0.3, fiber: 0, role: 'p' },
  salmon: { name: t('سلمون', 'Salmon'), kcal: 208, p: 20, c: 0, f: 13, fiber: 0, role: 'p' },
  tuna: { name: t('تونة بالماء', 'Tuna in water'), kcal: 116, p: 26, c: 0, f: 1, fiber: 0, role: 'p' },
  greek: { name: t('زبادي يوناني', 'Greek yogurt'), kcal: 73, p: 10, c: 3.9, f: 2, fiber: 0, role: 'p' },
  laban: { name: t('لبن', 'Yogurt'), kcal: 61, p: 3.5, c: 4.7, f: 3.3, fiber: 0, role: 'p' },
  cheese: { name: t('جبن أبيض', 'White cheese'), kcal: 264, p: 14, c: 4, f: 21, fiber: 0, role: 'p' },
  halloumi: { name: t('جبن حلوم', 'Halloumi'), kcal: 321, p: 22, c: 2, f: 25, fiber: 0, role: 'p' },
  milk: { name: t('حليب قليل الدسم', 'Low-fat milk'), kcal: 42, p: 3.4, c: 5, f: 1, fiber: 0, role: 'c' },
  rice: { name: t('تمن مطبوخ', 'Cooked rice'), kcal: 130, p: 2.7, c: 28, f: 0.3, fiber: 0.4, role: 'c' },
  bulgur: { name: t('برغل مطبوخ', 'Cooked bulgur'), kcal: 83, p: 3.1, c: 18.6, f: 0.2, fiber: 4.5, role: 'c' },
  bread: { name: t('توست أسمر', 'Brown toast'), kcal: 250, p: 13, c: 41, f: 3.4, fiber: 7, role: 'c', unit: { g: 30, name: t('شريحة', 'slice') } },
  oats: { name: t('شوفان', 'Oats'), kcal: 379, p: 13, c: 68, f: 6.5, fiber: 10, role: 'c' },
  potato: { name: t('بطاطا مسلوقة', 'Boiled potato'), kcal: 87, p: 1.9, c: 20, f: 0.1, fiber: 1.8, role: 'c' },
  sweetpotato: { name: t('بطاطا حلوة', 'Sweet potato'), kcal: 86, p: 1.6, c: 20, f: 0.1, fiber: 3, role: 'c' },
  pasta: { name: t('معكرونة مطبوخة', 'Cooked pasta'), kcal: 158, p: 5.8, c: 31, f: 0.9, fiber: 1.8, role: 'c' },
  lentils: { name: t('عدس مطبوخ', 'Cooked lentils'), kcal: 116, p: 9, c: 20, f: 0.4, fiber: 8, role: 'c' },
  chickpeas: { name: t('حمص حب', 'Chickpeas'), kcal: 164, p: 8.9, c: 27, f: 2.6, fiber: 7.6, role: 'c' },
  hummus: { name: t('حمص بطحينة', 'Hummus'), kcal: 166, p: 7.9, c: 14, f: 9.6, fiber: 6, role: 'c' },
  foul: { name: t('باقلاء (فول)', 'Fava beans'), kcal: 110, p: 7.6, c: 19.6, f: 0.4, fiber: 5.4, role: 'c' },
  dates: { name: t('تمر', 'Dates'), kcal: 282, p: 2.5, c: 75, f: 0.4, fiber: 8, role: 'c', unit: { g: 8, name: t('تمرة', 'date') } },
  banana: { name: t('موز', 'Banana'), kcal: 89, p: 1.1, c: 23, f: 0.3, fiber: 2.6, role: 'c' },
  apple: { name: t('تفاح', 'Apple'), kcal: 52, p: 0.3, c: 14, f: 0.2, fiber: 2.4, role: 'c' },
  orange: { name: t('برتقال', 'Orange'), kcal: 47, p: 0.9, c: 12, f: 0.1, fiber: 2.4, role: 'c' },
  berries: { name: t('توت أو فراولة', 'Berries'), kcal: 32, p: 0.7, c: 7.7, f: 0.3, fiber: 2, role: 'c' },
  salad: { name: t('سلطة خيار وطماطة وخس', 'Cucumber, tomato and lettuce salad'), kcal: 18, p: 0.9, c: 3.5, f: 0.2, fiber: 1.3, role: 'v' },
  veg: { name: t('خضار مطبوخة (شجر، باذنجان، فاصوليا)', 'Cooked vegetables'), kcal: 35, p: 1.5, c: 7, f: 0.3, fiber: 2.5, role: 'v' },
  spinach: { name: t('سبانخ', 'Spinach'), kcal: 23, p: 2.9, c: 3.6, f: 0.4, fiber: 2.2, role: 'v' },
  cauli: { name: t('قرنابيط', 'Cauliflower'), kcal: 25, p: 1.9, c: 5, f: 0.3, fiber: 2, role: 'v' },
  olives: { name: t('زيتون', 'Olives'), kcal: 115, p: 0.8, c: 6, f: 11, fiber: 3.2, role: 'f' },
  avocado: { name: t('أفوكادو', 'Avocado'), kcal: 160, p: 2, c: 8.5, f: 14.7, fiber: 6.7, role: 'f' },
  oil: { name: t('زيت زيتون', 'Olive oil'), kcal: 884, p: 0, c: 0, f: 100, fiber: 0, role: 'f' },
  almonds: { name: t('لوز', 'Almonds'), kcal: 579, p: 21, c: 22, f: 50, fiber: 12.5, role: 'f' },
  walnuts: { name: t('جوز', 'Walnuts'), kcal: 654, p: 15, c: 14, f: 65, fiber: 6.7, role: 'f' },
  pbutter: { name: t('زبدة فول سوداني', 'Peanut butter'), kcal: 588, p: 25, c: 20, f: 50, fiber: 6, role: 'f' },
  tahini: { name: t('طحينة', 'Tahini'), kcal: 595, p: 17, c: 21, f: 54, fiber: 9, role: 'f' },
  butter: { name: t('زبدة', 'Butter'), kcal: 717, p: 0.9, c: 0.1, f: 81, fiber: 0, role: 'f' },
} satisfies Record<string, Food>;

export type FoodId = keyof typeof FOODS;
export type Slot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Meal {
  id: string;
  slot: Slot;
  name: Txt;
  diets: DietType[];
  photo?: string; // key into src/nutrition/photos (optional)
  items: [FoodId, number][]; // grams
}

const ALL: DietType[] = ['keto', 'lowcarb', 'calorie'];
const ALLC: DietType[] = ['keto', 'lowcarb', 'calorie', 'carnivore'];
const CARN: DietType[] = ['carnivore'];
const LC: DietType[] = ['keto', 'lowcarb'];
const LCC: DietType[] = ['lowcarb', 'calorie'];
const CAL: DietType[] = ['calorie'];
const KETO: DietType[] = ['keto'];

export const MEALS: Meal[] = [
  // breakfast
  { id: 'b1', slot: 'breakfast', name: t('بيض مسلوق مع توست أسمر وخضرة', 'Boiled eggs, brown toast and greens'), diets: CAL, items: [['egg', 100], ['bread', 60], ['salad', 150], ['olives', 15], ['oil', 5]] },
  { id: 'b2', slot: 'breakfast', name: t('شوفان بالحليب والموز', 'Oats with milk and banana'), diets: CAL, items: [['oats', 45], ['milk', 200], ['banana', 60], ['walnuts', 10]] },
  { id: 'b3', slot: 'breakfast', name: t('جبن أبيض وزيتون وتوست أسمر', 'White cheese, olives and brown toast'), diets: CAL, items: [['cheese', 50], ['bread', 60], ['salad', 150], ['olives', 20]] },
  { id: 'b4', slot: 'breakfast', name: t('باقلاء بالزيت مع توست أسمر', 'Fava beans with olive oil and brown toast'), diets: CAL, items: [['foul', 150], ['bread', 60], ['oil', 7], ['salad', 100], ['egg', 50]] },
  { id: 'b5', slot: 'breakfast', name: t('عجة خضار بالجبن', 'Vegetable omelette with cheese'), diets: ALL, items: [['egg', 150], ['cheese', 25], ['spinach', 80], ['oil', 5]] },
  { id: 'b6', slot: 'breakfast', name: t('زبادي يوناني بالتوت واللوز', 'Greek yogurt with berries and almonds'), diets: LCC, items: [['greek', 200], ['berries', 80], ['almonds', 15]] },
  { id: 'b7', slot: 'breakfast', name: t('بيض بالطماطة مع أفوكادو', 'Eggs in tomato with avocado'), diets: LC, items: [['egg', 150], ['veg', 120], ['avocado', 60], ['oil', 5]] },
  { id: 'b8', slot: 'breakfast', name: t('حلوم مشوي وبيض وخيار', 'Grilled halloumi, eggs and cucumber'), diets: KETO, items: [['halloumi', 50], ['egg', 100], ['salad', 120], ['olives', 20]] },
  { id: 'cb1', slot: 'breakfast', name: t('بيض بالزبدة وجبن', 'Eggs in butter with cheese'), diets: CARN, items: [['egg', 150], ['butter', 15], ['cheese', 30]] },
  { id: 'cb2', slot: 'breakfast', name: t('بيض وحلوم مشوي', 'Eggs and grilled halloumi'), diets: CARN, items: [['egg', 100], ['halloumi', 50]] },
  { id: 'cb3', slot: 'breakfast', name: t('زبادي يوناني وبيض مسلوق', 'Greek yogurt and boiled eggs'), diets: CARN, items: [['greek', 150], ['egg', 100]] },
  { id: 'cb4', slot: 'breakfast', name: t('بيض وتكة لحم', 'Eggs and beef tikka'), diets: CARN, items: [['egg', 100], ['beef', 70], ['butter', 15]] },
  { id: 'b9', slot: 'breakfast', name: t('شوفان بزبدة الفول السوداني', 'Oats with peanut butter'), diets: CAL, items: [['oats', 50], ['milk', 250], ['pbutter', 15], ['banana', 60]] },
  { id: 'b10', slot: 'breakfast', name: t('بيض مقلي بالزبدة مع سبانخ', 'Eggs in butter with spinach'), diets: KETO, items: [['egg', 150], ['butter', 8], ['spinach', 100], ['avocado', 50]] },
  { id: 'b11', slot: 'breakfast', name: t('لبنة خفيفة (زبادي يوناني) وتوست أسمر وخضرة', 'Light labneh, brown toast and greens'), diets: LCC, items: [['greek', 150], ['bread', 30], ['salad', 150], ['oil', 5], ['egg', 50]] },

  // lunch
  { id: 'l1', slot: 'lunch', name: t('تمن ودجاج مشوي ومرق خضار', 'Rice, grilled chicken and vegetable stew'), diets: CAL, items: [['rice', 150], ['chicken', 120], ['veg', 200], ['oil', 7]] },
  { id: 'l2', slot: 'lunch', name: t('برغل وتكة لحم وسلطة', 'Bulgur, grilled beef and salad'), diets: CAL, items: [['bulgur', 180], ['beef', 110], ['salad', 200], ['oil', 5]] },
  { id: 'l3', slot: 'lunch', name: t('سمك مشوي وبطاطا مسلوقة وسلطة', 'Grilled fish, boiled potato and salad'), diets: CAL, items: [['fish', 160], ['potato', 200], ['salad', 200], ['oil', 7]] },
  { id: 'l4', slot: 'lunch', name: t('شوربة عدس مع توست أسمر وسلطة', 'Lentil soup with brown toast and salad'), diets: CAL, items: [['lentils', 250], ['bread', 30], ['salad', 200], ['oil', 7], ['laban', 100]] },
  { id: 'l5', slot: 'lunch', name: t('دجاج مشوي وسلطة كبيرة بالأفوكادو', 'Grilled chicken, big salad with avocado'), diets: LC, items: [['chicken', 150], ['salad', 250], ['avocado', 70], ['oil', 10]] },
  { id: 'l6', slot: 'lunch', name: t('تكة لحم وخضار مشوية ولبن', 'Grilled beef, roast vegetables and yogurt'), diets: LC, items: [['beef', 150], ['veg', 200], ['laban', 100], ['oil', 8]] },
  { id: 'l7', slot: 'lunch', name: t('سلمون مع قرنابيط بالزيت', 'Salmon with cauliflower in olive oil'), diets: LC, items: [['salmon', 150], ['cauli', 200], ['oil', 8], ['salad', 100]] },
  { id: 'l8', slot: 'lunch', name: t('دجاج وتمن قليل وخضار كثيرة', 'Chicken, a little rice, lots of vegetables'), diets: ['lowcarb'], items: [['chicken', 150], ['rice', 80], ['veg', 250], ['oil', 7]] },
  { id: 'l9', slot: 'lunch', name: t('سمك مع برغل قليل وسلطة', 'Fish with a little bulgur and salad'), diets: ['lowcarb'], items: [['fish', 180], ['bulgur', 100], ['salad', 200], ['oil', 8]] },
  { id: 'l10', slot: 'lunch', name: t('كباب مشوي وتوست أسمر وسلطة', 'Grilled kebab, brown toast and salad'), diets: CAL, items: [['kebab', 120], ['bread', 60], ['salad', 200], ['hummus', 50], ['oil', 5]] },
  { id: 'l11', slot: 'lunch', name: t('معكرونة بالدجاج والخضار', 'Pasta with chicken and vegetables'), diets: CAL, items: [['pasta', 160], ['chicken', 110], ['veg', 150], ['oil', 7]] },
  { id: 'l12', slot: 'lunch', name: t('كباب بالسلطة والطحينة', 'Kebab with salad and tahini'), diets: KETO, items: [['kebab', 150], ['salad', 250], ['tahini', 15], ['olives', 20]] },
  { id: 'cl1', slot: 'lunch', name: t('ستيك لحم بالزبدة', 'Beef steak in butter'), diets: CARN, items: [['beef', 180], ['butter', 15]] },
  { id: 'cl2', slot: 'lunch', name: t('ريش غنم مشوية', 'Grilled lamb chops'), diets: CARN, items: [['lamb', 170], ['butter', 10]] },
  { id: 'cl3', slot: 'lunch', name: t('سلمون بالزبدة', 'Salmon in butter'), diets: CARN, items: [['salmon', 170], ['butter', 15]] },
  { id: 'cl4', slot: 'lunch', name: t('دجاج مشوي بالجبن', 'Grilled chicken with cheese'), diets: CARN, items: [['chicken', 160], ['cheese', 30], ['butter', 15]] },
  { id: 'cl5', slot: 'lunch', name: t('كباب مشوي', 'Grilled kebab'), diets: CARN, items: [['kebab', 170], ['butter', 10]] },
  { id: 'l13', slot: 'lunch', name: t('دجاج مع بطاطا حلوة وسبانخ', 'Chicken with sweet potato and spinach'), diets: LCC, items: [['chicken', 140], ['sweetpotato', 130], ['spinach', 150], ['oil', 7]] },

  // dinner
  { id: 'd1', slot: 'dinner', name: t('لبن وبيض وتوست أسمر وخيار', 'Yogurt, eggs, brown toast and cucumber'), diets: CAL, items: [['laban', 200], ['egg', 100], ['bread', 30], ['salad', 120]] },
  { id: 'd2', slot: 'dinner', name: t('سلطة تونة بالحمص', 'Tuna and chickpea salad'), diets: CAL, items: [['tuna', 100], ['chickpeas', 80], ['salad', 200], ['oil', 7]] },
  { id: 'd3', slot: 'dinner', name: t('زبادي يوناني بالشوفان والفاكهة', 'Greek yogurt with oats and fruit'), diets: CAL, items: [['greek', 200], ['oats', 25], ['apple', 100]] },
  { id: 'd4', slot: 'dinner', name: t('تونة وسلطة بزيت الزيتون', 'Tuna salad with olive oil'), diets: LC, items: [['tuna', 120], ['salad', 250], ['oil', 10], ['olives', 20]] },
  { id: 'd5', slot: 'dinner', name: t('جبن أبيض وخضرة وجوز', 'White cheese, greens and walnuts'), diets: LC, items: [['cheese', 60], ['salad', 200], ['walnuts', 15], ['egg', 50]] },
  { id: 'd6', slot: 'dinner', name: t('عجة سبانخ', 'Spinach omelette'), diets: ALL, items: [['egg', 150], ['spinach', 120], ['oil', 5], ['cheese', 20]] },
  { id: 'd7', slot: 'dinner', name: t('حمص بطحينة مع خضار وتوست أسمر', 'Hummus with vegetables and brown toast'), diets: CAL, items: [['hummus', 100], ['salad', 200], ['bread', 30], ['egg', 50]] },
  { id: 'd8', slot: 'dinner', name: t('دجاج بارد وسلطة', 'Cold chicken and salad'), diets: LCC, items: [['chicken', 120], ['salad', 250], ['oil', 7], ['laban', 100]] },
  { id: 'd9', slot: 'dinner', name: t('سلمون مع سلطة أفوكادو', 'Salmon with avocado salad'), diets: KETO, items: [['salmon', 120], ['avocado', 60], ['salad', 150], ['oil', 5]] },
  { id: 'cd1', slot: 'dinner', name: t('سمك مشوي وبيض', 'Grilled fish and eggs'), diets: CARN, items: [['fish', 160], ['egg', 50], ['butter', 15]] },
  { id: 'cd2', slot: 'dinner', name: t('تونة وبيض مسلوق', 'Tuna and boiled eggs'), diets: CARN, items: [['tuna', 120], ['egg', 100], ['butter', 15]] },
  { id: 'cd3', slot: 'dinner', name: t('روبيان بالزبدة', 'Shrimp in butter'), diets: CARN, items: [['shrimp', 180], ['butter', 15]] },
  { id: 'cd4', slot: 'dinner', name: t('دجاج مشوي ولبن', 'Grilled chicken and yogurt'), diets: CARN, items: [['chicken', 140], ['laban', 150], ['butter', 10]] },

  // snacks
  { id: 's1', slot: 'snack', name: t('تفاحة ولوز', 'An apple and almonds'), diets: LCC, items: [['apple', 150], ['almonds', 15]] },
  { id: 's2', slot: 'snack', name: t('تمرتين ولبن', 'Two dates and yogurt'), diets: CAL, items: [['dates', 16], ['laban', 200]] },
  { id: 's3', slot: 'snack', name: t('زبادي يوناني', 'Greek yogurt'), diets: ALLC, items: [['greek', 170]] },
  { id: 's4', slot: 'snack', name: t('جوز وجبن', 'Walnuts and cheese'), diets: KETO, items: [['walnuts', 15], ['cheese', 30]] },
  { id: 's5', slot: 'snack', name: t('موز بزبدة الفول السوداني', 'Banana with peanut butter'), diets: CAL, items: [['banana', 120], ['pbutter', 15]] },
  { id: 's6', slot: 'snack', name: t('خيار وجزر مع حمص', 'Vegetable sticks with hummus'), diets: LCC, items: [['salad', 150], ['hummus', 50]] },
  { id: 's7', slot: 'snack', name: t('بيضتين مسلوقة', 'Two boiled eggs'), diets: ALLC, items: [['egg', 100]] },
  { id: 's8', slot: 'snack', name: t('برتقالة وجوز', 'An orange and walnuts'), diets: CAL, items: [['orange', 150], ['walnuts', 10]] },
  { id: 's9', slot: 'snack', name: t('زيتون وجبن حلوم', 'Olives and halloumi'), diets: KETO, items: [['olives', 30], ['halloumi', 30]] },
  { id: 'cs1', slot: 'snack', name: t('جبن حلوم مشوي', 'Grilled halloumi'), diets: CARN, items: [['halloumi', 45]] },
  { id: 'cs2', slot: 'snack', name: t('شرائح لحم باردة', 'Cold beef slices'), diets: CARN, items: [['beef', 70], ['butter', 10]] },
  { id: 'cs3', slot: 'snack', name: t('جبن أبيض', 'White cheese'), diets: CARN, items: [['cheese', 40]] },
];

export interface Totals { kcal: number; p: number; c: number; f: number; fiber: number }
export interface PlanItem { food: FoodId; g: number }
export interface PlanMeal { slot: Slot; meal: Meal; items: PlanItem[]; totals: Totals }
export interface PlanDay { day: number; meals: PlanMeal[]; totals: Totals }

export function itemTotals(food: FoodId, g: number): Totals {
  const x = FOODS[food] as Food;
  const k = g / 100;
  return { kcal: x.kcal * k, p: x.p * k, c: x.c * k, f: x.f * k, fiber: x.fiber * k };
}

function sum(list: Totals[]): Totals {
  const s = { kcal: 0, p: 0, c: 0, f: 0, fiber: 0 };
  for (const x of list) { s.kcal += x.kcal; s.p += x.p; s.c += x.c; s.f += x.f; s.fiber += x.fiber; }
  return s;
}

const roundTotals = (x: Totals): Totals => ({ kcal: Math.round(x.kcal), p: Math.round(x.p), c: Math.round(x.c), f: Math.round(x.f), fiber: Math.round(x.fiber) });

/** rounds grams sensibly: whole pieces for counted foods, 5 g steps otherwise, 1 g for oil and butter */
function roundGrams(food: FoodId, g: number): number {
  const x = FOODS[food] as Food;
  if (x.unit) return Math.max(x.unit.g, Math.round(g / x.unit.g) * x.unit.g);
  if (food === 'oil' || food === 'butter') return Math.max(3, Math.round(g));
  return Math.max(10, Math.round(g / 5) * 5);
}

/** small deterministic random so the same profile always gets the same month */
function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function slotsFor(meals: number): Slot[] {
  if (meals >= 6) return ['breakfast', 'snack', 'lunch', 'snack', 'dinner', 'snack'];
  if (meals === 5) return ['breakfast', 'snack', 'lunch', 'snack', 'dinner'];
  return ['breakfast', 'lunch', 'snack', 'dinner'];
}

type Tg = Pick<Targets, 'kcal' | 'protein' | 'carbs' | 'fat' | 'meals'>;

/** carb cycling: odd days are low-carb, even days are higher-carb */
export const highCarbDay = (day: number) => day % 2 === 0;
/** which meals a day draws from: carb cycling uses the low-carb meals on low days and the balanced ones on high days */
export function dayDiet(diet: DietType, day: number): DietType {
  if (diet !== 'carbcycle') return diet;
  return highCarbDay(day) ? 'calorie' : 'lowcarb';
}
/** the targets of one day: the same as every day, except carb cycling, which moves carbs and fat between days */
export function dayTargets<T extends Tg & Partial<Pick<Targets, 'cycle'>>>(tg: T, day: number): T {
  if (!tg.cycle) return tg;
  return { ...tg, ...(highCarbDay(day) ? tg.cycle.high : tg.cycle.low) };
}
type Chosen = { slot: Slot; meal: Meal }[];
const SHARE: Record<Slot, number> = { breakfast: 0.25, lunch: 0.35, dinner: 0.25, snack: 0.12 };
/** no food is served at more than this many times the amount written in its recipe */
const MAX_X = 2.4;

function pickMeals(diet: DietType, slots: Slot[], pick: () => number, last: Record<Slot, string[]>): Chosen {
  const chosen: Chosen = [];
  for (const slot of slots) {
    const pool = MEALS.filter(m => m.slot === slot && m.diets.includes(diet));
    const usedToday = chosen.map(c => c.meal.id);
    const fresh = pool.filter(m => !last[slot].includes(m.id) && !usedToday.includes(m.id));
    const from = fresh.length ? fresh : pool.filter(m => !usedToday.includes(m.id));
    chosen.push({ slot, meal: from[Math.floor(pick() * from.length)] ?? pool[0] });
  }
  return chosen;
}

/** sizes the chosen meals: each to its share of the energy, then protein / carb / fat parts nudged to meet the macros */
function fit(diet: DietType, tg: Tg, chosen: Chosen) {
  const shareSum = chosen.reduce((a, c) => a + SHARE[c.slot], 0);
  const mealK = chosen.map(c => {
    const base = sum(c.meal.items.map(([food, g]) => itemTotals(food, g))).kcal;
    return Math.min(2.2, Math.max(0.5, ((SHARE[c.slot] / shareSum) * tg.kcal) / base));
  });
  // vegetables stay as written; keto counts net carbs (carbs minus fibre)
  const k: Record<Role, number> = { p: 1, c: 1, f: 1, v: 1 };
  const grams = (mi: number, food: FoodId, g: number) => {
    const role = (FOODS[food] as Food).role;
    if (role === 'v') return g;
    return g * Math.min(MAX_X, Math.max(0.3, mealK[mi] * k[role]));
  };
  const carbsOf = (x: Totals) => (diet === 'keto' || diet === 'carnivore' ? x.c - x.fiber : x.c);
  for (let i = 0; i < 60; i++) {
    const tot = sum(chosen.flatMap((c, mi) => c.meal.items.map(([food, g]) => itemTotals(food, grams(mi, food, g)))));
    // when the day's meals cannot carry all the carbs, fat makes up the missing energy
    const carbGap = Math.max(0, tg.carbs - carbsOf(tot));
    const fatTarget = tg.fat + (carbGap * 4) / 9;
    const adj = (cur: number, target: number) => Math.pow(target / Math.max(1, cur), 0.6);
    k.p = Math.min(2.5, Math.max(0.2, k.p * adj(tot.p, tg.protein)));
    k.c = Math.min(2.5, Math.max(0.3, k.c * adj(carbsOf(tot), tg.carbs)));
    k.f = Math.min(3, Math.max(0.3, k.f * adj(tot.f, fatTarget)));
  }
  const meals: PlanMeal[] = chosen.map(({ slot, meal }, mi) => {
    const items = meal.items.map(([food, g]) => ({ food, g: roundGrams(food, grams(mi, food, g)) }));
    return { slot, meal, items, totals: roundTotals(sum(items.map(x => itemTotals(x.food, x.g)))) };
  });
  const totals = roundTotals(sum(meals.flatMap(m => m.items.map(x => itemTotals(x.food, x.g)))));
  const err = (a: number, b: number) => Math.abs(a - b) / Math.max(1, b);
  const pOver = Math.max(0, totals.p - tg.protein * 1.15) / tg.protein;
  const score = 3 * err(totals.kcal, tg.kcal) + err(Math.min(totals.p, tg.protein), tg.protein) + pOver + 0.5 * err(carbsOf(totals), tg.carbs) + 0.5 * err(totals.f, tg.fat);
  return { meals, totals, score };
}

/** one day: tries several meal combinations and keeps the one that meets the targets best */
function makeDay(day: number, diet: DietType, tg: Tg, pick: () => number, last: Record<Slot, string[]>): PlanDay {
  const slots = slotsFor(tg.meals);
  let best: ReturnType<typeof fit> | null = null;
  let bestChosen: Chosen = [];
  for (let attempt = 0; attempt < 16; attempt++) {
    const chosen = pickMeals(diet, slots, pick, last);
    const r = fit(diet, tg, chosen);
    if (!best || r.score < best.score) { best = r; bestChosen = chosen; }
  }
  for (const { slot, meal } of bestChosen) {
    const pool = MEALS.filter(m => m.slot === slot && m.diets.includes(diet)).length;
    last[slot].push(meal.id);
    while (last[slot].length > Math.max(1, pool - 2)) last[slot].shift();
  }
  return { day, meals: best!.meals, totals: best!.totals };
}

export function buildPlan(tg: Pick<Targets, 'kcal' | 'protein' | 'carbs' | 'fat' | 'meals' | 'diet'> & Partial<Pick<Targets, 'cycle'>>, seed = 1, days = 30): PlanDay[] {
  const pick = rng(seed);
  const last: Record<Slot, string[]> = { breakfast: [], lunch: [], dinner: [], snack: [] };
  return Array.from({ length: days }, (_, i) => makeDay(i + 1, dayDiet(tg.diet, i + 1), dayTargets(tg, i + 1), pick, last));
}

/** "2 بيضة" / "150 غ" style amount */
export function amount(food: FoodId, g: number, lang: 'ar' | 'en'): string {
  const x = FOODS[food] as Food;
  if (food === 'bread') {
    const n = Math.max(1, Math.round(g / (x.unit?.g ?? 30)));
    return lang === 'ar' ? `عدد ${n}` : `${n} slice${n === 1 ? '' : 's'}`;
  }
  if (x.unit) {
    const n = Math.round(g / x.unit.g);
    return `${n} ${x.unit.name[lang]}${lang === 'en' && n !== 1 ? 's' : ''}`;
  }
  if (food === 'oil' || food === 'butter') {
    const tsp = Math.max(1, Math.round(g / 4.5));
    return lang === 'ar' ? `${tsp} ملعقة صغيرة` : `${tsp} tsp`;
  }
  return lang === 'ar' ? `${g} غ` : `${g} g`;
}

/** the other meals she could eat in this slot instead, on her diet, not already on today's plan */
export function alternatives(day: PlanDay, index: number, diet: DietType): Meal[] {
  const cur = day.meals[index];
  const others = day.meals.filter((_, i) => i !== index).map(m => m.meal.id);
  const dd = dayDiet(diet, day.day);
  return MEALS.filter(m => m.slot === cur.slot && m.diets.includes(dd) && m.id !== cur.meal.id && !others.includes(m.id));
}

/** today's meals with her swaps in, re-sized so the day still meets her calories and macros */
export function withSwaps(day: PlanDay, swaps: Record<number, string> | undefined, tg: Tg & { diet: DietType } & Partial<Pick<Targets, 'cycle'>>): PlanDay {
  if (!swaps || !Object.keys(swaps).length) return day;
  const chosen: Chosen = day.meals.map((m, i) => {
    const id = swaps[i];
    const meal = id ? MEALS.find(x => x.id === id && x.slot === m.slot) : undefined;
    return { slot: m.slot, meal: meal ?? m.meal };
  });
  const r = fit(dayDiet(tg.diet, day.day), dayTargets(tg, day.day), chosen);
  return { day: day.day, meals: r.meals, totals: r.totals };
}
