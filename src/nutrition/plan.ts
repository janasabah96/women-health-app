// Adaptive plan: one call that joins «معلوماتي» + «حالتي الصحية» + «حساسية الأكل» + «أدويتكِ الحالية»,
// and recomputes the day exactly whenever a meal is eaten, swapped or a condition changes.

import { computeNutrition, splitExact, type Profile, type Result, type MealKey, type MealTarget } from './engine.ts';
import { resolve, type Resolved } from './rules.ts';
import { parseAllergies, pickDay, type AllergyProfile, type DishVerdict } from './foods.ts';
import { medicationAlerts, type MedAlerts } from './medications.ts';

export interface PlanInput {
  profile: Profile; // conditions inside profile.conditions
  allergies?: string[]; // chips: 'gluten', 'lactose', ...
  allergyText?: string; // «حساسية ثانية»
  medsText?: string; // «أدويتكِ الحالية»
  dishOptions?: Partial<Record<MealKey, string[]>>; // candidate dishes per meal, best first
}

export interface AdaptivePlan {
  nutrition: Result;
  rules: Resolved;
  allergy: AllergyProfile;
  meds: MedAlerts;
  dishes: Record<string, DishVerdict | null>; // chosen dish per meal (null: nothing safe in the options)
}

export function buildPlan(input: PlanInput): AdaptivePlan {
  const rules = resolve(input.profile.conditions || []);
  const nutrition = computeNutrition(input.profile);
  const allergy = parseAllergies(input.allergies, input.allergyText);
  const meals = nutrition.meals.map(m => m.key);
  return {
    nutrition, rules, allergy,
    meds: medicationAlerts(input.medsText),
    dishes: input.dishOptions && meals.length ? pickDay(input.dishOptions, meals, allergy, rules) : {},
  };
}

export type Macros = { kcal: number; protein: number; carbs: number; fat: number };
const ZERO: Macros = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
const K = ['protein', 'carbs', 'fat'] as const;
const kcalOf = (m: Omit<Macros, 'kcal'>) => 4 * m.protein + 4 * m.carbs + 9 * m.fat;

export function totals(items: Partial<Macros>[]): Macros {
  const t = items.reduce<Macros>((a, m) => ({
    kcal: 0, protein: a.protein + (m.protein || 0), carbs: a.carbs + (m.carbs || 0), fat: a.fat + (m.fat || 0),
  }), { ...ZERO });
  return { ...t, kcal: kcalOf(t) };
}

export interface Rebalanced {
  eaten: Macros; // what was logged
  left: Macros; // day target minus eaten, never below 0
  over: { protein: number; carbs: number; fat: number }; // grams above the day target (0 if none)
  meals: (MealTarget & { done: boolean })[]; // remaining meals get the remaining grams by their original weight
}

// eaten: the real macros of each meal already logged (from the dish or the user's entry).
// Remaining meals share what is left of each macro in proportion to their original targets, in whole grams,
// so the day still adds up exactly. Nothing is pushed below 0 and no meal is removed.
export function rebalance(day: Result, eaten: Partial<Record<MealKey, Partial<Macros>>>): Rebalanced {
  const target = { protein: day.protein?.g || 0, carbs: day.carbs?.g || 0, fat: day.fat?.g || 0 };
  const ate = totals(Object.values(eaten).filter(Boolean) as Partial<Macros>[]);
  const open = day.meals.filter(m => !eaten[m.key]);
  const left = { protein: 0, carbs: 0, fat: 0 };
  const over = { protein: 0, carbs: 0, fat: 0 };
  for (const k of K) { left[k] = Math.max(0, target[k] - ate[k]); over[k] = Math.max(0, ate[k] - target[k]); }
  const parts: Record<string, number[]> = {};
  for (const k of K) {
    const w = open.map(m => m[k]);
    const sum = w.reduce((a, b) => a + b, 0);
    parts[k] = open.length ? splitExact(left[k], sum ? w.map(x => x / sum) : w.map(() => 1 / open.length)) : [];
  }
  const meals = day.meals.map(m => {
    const i = open.indexOf(m);
    if (i < 0) {
      const e = eaten[m.key] as Partial<Macros>;
      const g = { protein: e.protein || 0, carbs: e.carbs || 0, fat: e.fat || 0 };
      return { ...m, ...g, kcal: kcalOf(g), done: true };
    }
    const g = { protein: parts.protein[i], carbs: parts.carbs[i], fat: parts.fat[i] };
    return { ...m, ...g, kcal: kcalOf(g), done: false };
  });
  return { eaten: ate, left: { ...left, kcal: kcalOf(left) }, over, meals };
}
