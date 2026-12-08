// Run: npm test   (node's built-in test runner; engine.ts is loaded with node's type stripping)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeNutrition, eer } from './engine.ts';

const base = { phase: 'preg', age: 30, heightCm: 160, prePregnancyKg: 60, currentKg: 66, gaWeeks: 22, gaDays: 0, fetuses: 1, activity: 1, conditions: [] };
const run = over => computeNutrition({ ...base, ...over });

// rules every computed plan must keep
function checkPlan(r, label) {
  assert.ok(r.ok, label + ': ok');
  assert.equal(r.macroCheck.diff, 0, label + ': protein*4 + carbs*4 + fat*9 must equal the calories exactly');
  assert.ok(r.energy.kcal >= r.energy.baseKcal + r.energy.addKcal, label + ': no calorie deficit below own needs');
  assert.ok(r.energy.addKcal >= 0, label + ': nothing is subtracted');
  assert.ok(r.carbs.g >= r.carbs.minimumG, label + ': carbs not under the RDA minimum');
  assert.ok(r.protein.g >= r.protein.referenceG, label + ': protein not under the RDA');
  assert.ok(r.fat.pct >= 20 && r.fat.pct <= 35, label + ': fat 20-35% (got ' + r.fat.pct + ')');
  const sum = k => r.meals.reduce((a, m) => a + m[k], 0);
  assert.equal(sum('protein'), r.protein.g, label + ': meals add up to the day (protein)');
  assert.equal(sum('carbs'), r.carbs.g, label + ': meals add up to the day (carbs)');
  assert.equal(sum('fat'), r.fat.g, label + ': meals add up to the day (fat)');
  assert.equal(sum('fiber'), r.fiberG, label + ': meals add up to the day (fiber)');
  assert.equal(sum('kcal'), r.macroCheck.kcalFromMacros, label + ': meal calories add up');
}

test('normal weight singleton, second trimester', () => {
  const r = run({});
  checkPlan(r, 'normal');
  assert.equal(r.bmiClass, 'normal');
  assert.equal(r.trimester, 2);
  assert.equal(r.energy.addKcal, 340);
  assert.deepEqual(r.weightGain.totalRangeKg, [11.5, 16]);
  assert.equal(r.fiberG, 28);
  assert.equal(r.water.cups, 10);
});

test('trimester extras: +0, +340, +452 on the same own needs', () => {
  const a = run({ gaWeeks: 10 }), b = run({ gaWeeks: 20 }), c = run({ gaWeeks: 32 });
  assert.equal(a.energy.addKcal, 0); assert.equal(b.energy.addKcal, 340); assert.equal(c.energy.addKcal, 452);
  assert.equal(a.energy.baseKcal, b.energy.baseKcal);
  [a, b, c].forEach((r, i) => checkPlan(r, 'trimester ' + (i + 1)));
});

test('obesity: no weight-loss plan, gain target 5-9 kg', () => {
  const r = run({ prePregnancyKg: 95, currentKg: 99 });
  checkPlan(r, 'obese');
  assert.equal(r.bmiClass, 'obese');
  assert.deepEqual(r.weightGain.totalRangeKg, [5, 9]);
  assert.ok(r.flags.some(f => f.code === 'no_weight_loss'));
  assert.ok(r.energy.kcal >= r.energy.baseKcal, 'energy is not cut');
  assert.ok(r.energy.kcal > 1400, 'no fixed low target');
});

test('underweight: gain target 12.5-18 kg', () => {
  const r = run({ prePregnancyKg: 45, currentKg: 49 });
  checkPlan(r, 'underweight');
  assert.equal(r.bmiClass, 'under');
  assert.deepEqual(r.weightGain.totalRangeKg, [12.5, 18]);
});

test('gestational diabetes: 6 eating times, carbs >= 175 g, calories not cut', () => {
  const plain = run({}), r = run({ conditions: ['gdm'] });
  checkPlan(r, 'gdm');
  assert.equal(r.meals.length, 6);
  assert.equal(r.meals[5].key, 'bedtime');
  assert.ok(r.carbs.g >= 175);
  assert.equal(r.energy.kcal, plain.energy.kcal);
  assert.ok(r.flags.some(f => f.code === 'diabetes' && f.level === 'review'));
  assert.ok(r.carbs.pct <= 41, 'diabetes carbs about 40% (got ' + r.carbs.pct + ')');
  assert.ok(r.carbs.g < plain.carbs.g, 'fewer carbs than without diabetes');
});

test('hypertension: plan kept, review flag, calories unchanged', () => {
  const r = run({ conditions: ['htn'] });
  checkPlan(r, 'htn');
  assert.equal(r.energy.kcal, run({}).energy.kcal);
  assert.ok(r.flags.some(f => f.code === 'htn'));
});

test('kidney disease: no general plan and no standard protein', () => {
  const r = run({ conditions: ['ckd'] });
  assert.ok(r.stopPlan);
  assert.equal(r.protein, null);
  assert.equal(r.energy, null);
  assert.equal(r.meals.length, 0);
  assert.ok(r.flags.some(f => f.code === 'ckd' && f.level === 'stop'));
});

test('twins: provisional estimate, twin gain range, needs review', () => {
  const r = run({ fetuses: 2 });
  checkPlan(r, 'twins');
  assert.ok(r.provisional);
  assert.deepEqual(r.weightGain.totalRangeKg, [17, 25]);
  assert.equal(r.weightGain.expectedNowKg, null);
  assert.ok(r.flags.some(f => f.code === 'multiples'));
});

test('missing data: nothing is guessed', () => {
  const r = run({ prePregnancyKg: null });
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing, ['prePregnancyKg']);
  assert.equal(r.energy, null);
});

test('weight gain status follows gestational age', () => {
  assert.equal(run({ currentKg: 66, gaWeeks: 22 }).weightGain.status, 'within');
  assert.equal(run({ currentKg: 61, gaWeeks: 30 }).weightGain.status, 'below');
  assert.equal(run({ currentKg: 80, gaWeeks: 22 }).weightGain.status, 'above');
});

test('after birth: breastfeeding +330, formula +0', () => {
  const bf = computeNutrition({ phase: 'post', age: 30, heightCm: 160, currentKg: 64, activity: 1, feeding: 'exclusive' });
  const ff = computeNutrition({ phase: 'post', age: 30, heightCm: 160, currentKg: 64, activity: 1, feeding: 'formula' });
  checkPlan(bf, 'breastfeeding'); checkPlan(ff, 'formula');
  assert.equal(bf.energy.addKcal, 330); assert.equal(ff.energy.addKcal, 0);
  assert.equal(bf.carbs.minimumG, 210);
});

test('every activity level, age and BMI keeps the rules', () => {
  for (const activity of [0, 1, 2, 3]) for (const age of [17, 22, 35, 45]) for (const kg of [45, 60, 80, 110]) for (const gaWeeks of [8, 20, 34]) {
    for (const conditions of [[], ['gdm']]) checkPlan(run({ activity, age, prePregnancyKg: kg, currentKg: kg + 5, gaWeeks, conditions }), [activity, age, kg, gaWeeks, conditions].join('/'));
  }
});

test('EER equation matches the published formula', () => {
  // adult: 354 - 6.91*30 + 1.12*(9.36*60 + 726*1.6) = 2076.7
  assert.ok(Math.abs(eer(30, 60, 160, 1).kcal - 2076.7) < 0.2);
});
