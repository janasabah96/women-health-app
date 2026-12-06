// Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeNutrition } from './engine.ts';
import { resolve, CONDITION_RULES } from './rules.ts';
import { parseAllergies, checkDish, pickDay, tagsOf } from './foods.ts';
import { medicationAlerts } from './medications.ts';
import { buildPlan, rebalance, totals } from './plan.ts';

const base = { phase: 'preg', age: 30, heightCm: 160, prePregnancyKg: 60, currentKg: 66, gaWeeks: 22, gaDays: 0, fetuses: 1, activity: 0, conditions: [] };
const noAllergy = { allergens: [], words: [] };

test('every condition has a complete rule', () => {
  for (const [id, r] of Object.entries(CONDITION_RULES)) {
    assert.equal(r.id, id);
    assert.ok(['stop', 'review', 'info'].includes(r.level), id);
    assert.ok(Array.isArray(r.avoid) && Array.isArray(r.limit) && Array.isArray(r.timing) && Array.isArray(r.foodNotes), id);
  }
});

test('combining conditions takes the strictest of each', () => {
  const r = resolve(['gdm', 'htn', 'anemia']);
  assert.equal(r.carbShare, 0.4);
  assert.equal(r.meals, 'sixWithBedtime');
  assert.equal(r.level, 'review');
  assert.equal(r.fruitPerDay, 1);
  assert.ok(r.avoid.includes('sweet') && r.limit.includes('highSodium'));
  assert.ok(r.timing.some(t => t.includes('الشاي')), 'anemia timing kept');
  assert.equal(resolve(['gdm', 'ckd']).stopPlan, true, 'stop wins');
  assert.equal(resolve(['gdm', 't2dm']).flags.filter(f => f.code === 'diabetes').length, 1, 'one diabetes flag');
  assert.equal(resolve(['eating', 'gdm']).hideNumbers, true);
  assert.deepEqual(resolve(['t1dm', 't2dm']).conflicts, [['t1dm', 't2dm']]);
  assert.equal(resolve([]).carbShare, 0.5);
});

test('conditions change the plan, never below needs', () => {
  const plain = computeNutrition(base);
  for (const c of Object.keys(CONDITION_RULES)) {
    const r = computeNutrition({ ...base, conditions: [c] });
    if (c === 'ckd') { assert.equal(r.stopPlan, true); assert.equal(r.energy, null); continue; }
    assert.equal(r.energy.kcal, plain.energy.kcal, c + ': calories never cut for a condition');
    assert.equal(r.macroCheck.diff, 0, c);
  }
  const gdm = computeNutrition({ ...base, conditions: ['gdm', 'htn'] });
  assert.equal(gdm.meals.length, 6);
  assert.ok(gdm.meals[0].key === 'breakfast' && gdm.meals[0].carbs <= 30, 'breakfast carbs capped at 30 g');
  assert.equal(gdm.meals.reduce((a, m) => a + m.carbs, 0), gdm.carbs.g, 'moved carbs keep the day total');
  for (const ga of [10, 24, 36]) assert.ok(computeNutrition({ ...base, gaWeeks: ga, conditions: ['t1dm'] }).meals[0].carbs <= 30);
  assert.ok(plain.meals[0].carbs > 30, 'no cap without diabetes');
  assert.ok(gdm.carbs.g < plain.carbs.g);
  assert.ok(computeNutrition({ ...base, conditions: ['hyperthyroid'] }).provisional);
  assert.ok(computeNutrition({ ...base, conditions: ['obesity', 'underweight'] }).flags.some(f => f.code === 'conflict'));
});

test('gluten and lactose are swapped, other allergens removed', () => {
  const a = parseAllergies(['gluten', 'lactose'], 'فول سوداني، كيوي');
  assert.deepEqual(a.allergens.sort(), ['gluten', 'lactose', 'peanut'].sort());
  assert.deepEqual(a.words, ['كيوي']);
  const rules = resolve([]);
  const v = checkDish('توست أسمر + لبنة + خيار', 'breakfast', a, rules);
  assert.ok(v.ok, v.removedFor.join());
  assert.ok(!tagsOf(v.text).includes('gluten') && !tagsOf(v.text).includes('lactose'), v.text);
  assert.equal(checkDish('سلطة فواكه بالكيوي', 'snack1', a, rules).ok, false);
  assert.equal(checkDish('توست بزبدة الفول السوداني', 'snack1', a, rules).ok, false);
  assert.equal(checkDish('سلطة خضار + سمك', 'lunch', parseAllergies([], 'سمك'), rules).ok, false);
});

test('diabetes: no sweets, one fruit, not at breakfast or bedtime', () => {
  const rules = resolve(['gdm']);
  assert.equal(checkDish('شوفان بالتمر', 'breakfast', noAllergy, rules).ok, false);
  assert.equal(checkDish('عصير برتقال', 'snack1', noAllergy, rules).ok, false);
  assert.equal(checkDish('تفاحة + لوز', 'breakfast', noAllergy, rules).ok, false);
  assert.equal(checkDish('تفاحة + لوز', 'snack2', noAllergy, rules).ok, true);
  const day = pickDay({
    breakfast: ['موز + حليب', 'بيض + خبز أسمر'], snack1: ['تفاحة + جبن', 'لبن + خيار'],
    lunch: ['رز + دجاج + سلطة'], snack2: ['برتقالة + لوز', 'حمص + جزر'], dinner: ['عدس + خبز'], bedtime: ['حليب + لوز'],
  }, ['breakfast', 'snack1', 'lunch', 'snack2', 'dinner', 'bedtime'], noAllergy, rules);
  const fruits = Object.values(day).filter(d => d && tagsOf(d.text).includes('fruit')).length;
  assert.equal(day.breakfast.text, 'بيض + خبز أسمر');
  assert.equal(fruits, 1);
});

test('medication alerts: timing only, pairs, unknown names', () => {
  const m = medicationAlerts('يوثيروكس الصبح، حديد، دواء غريب');
  assert.deepEqual(m.found, ['levothyroxine', 'iron']);
  assert.ok(m.notes.some(n => n.includes('4 ساعات')));
  assert.deepEqual(m.unknown, ['دواء غريب']);
  assert.ok(m.followUp.includes('ما نغيّر'));
  assert.ok(!m.notes.join(' ').match(/\d+\s*(ملغ|mg|وحدة|unit)/), 'never a dose');
  assert.deepEqual(medicationAlerts('').found, []);
  assert.deepEqual(medicationAlerts('كاربيمازول لفرط الغدة').found, ['antithyroid']);
});

test('rebalance keeps the day exact after a meal is logged', () => {
  const day = computeNutrition({ ...base, conditions: ['gdm'] });
  const r = rebalance(day, { breakfast: { protein: 30, carbs: 50, fat: 20 } });
  for (const k of ['protein', 'carbs', 'fat']) {
    assert.equal(r.meals.reduce((a, m) => a + m[k], 0), day[k].g, k + ' still adds up to the day');
  }
  assert.equal(r.meals[0].done, true);
  const all = rebalance(day, Object.fromEntries(day.meals.map(m => [m.key, { protein: 100, carbs: 100, fat: 100 }])));
  assert.ok(all.over.protein > 0 && all.left.protein === 0, 'never negative');
  assert.equal(totals([{ protein: 10, carbs: 10, fat: 10 }]).kcal, 170);
});

test('buildPlan joins everything', () => {
  const p = buildPlan({
    profile: { ...base, conditions: ['gdm', 'anemia'] }, allergies: ['gluten'], medsText: 'حديد، أنسولين',
    dishOptions: { breakfast: ['توست + بيض'], lunch: ['معكرونة + دجاج'] },
  });
  assert.equal(p.nutrition.carbs.pct <= 41, true);
  assert.ok(p.dishes.breakfast.text.includes('خالي من الغلوتين'));
  assert.ok(p.meds.found.includes('insulin'));
  assert.equal(p.dishes.bedtime, null, 'no option given');
});
