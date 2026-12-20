// Run: npm test   (node's built-in test runner loads the .ts files with type stripping)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeTargets, adviseDiet, bmi } from './engine.ts';
import { buildPlan } from './meals.ts';

const base = { age: 30, heightCm: 162, weightKg: 82, targetKg: 65, goal: 'lose', activity: 'light', conditions: [], surgeries: [], measures: {} };
const run = over => computeTargets({ ...base, ...over });

function checkTargets(t, label) {
  assert.equal(t.protein * 4 + t.carbs * 4 + t.fat * 9, t.kcal, label + ': macros add up to the calories');
  assert.ok(t.fat * 9 >= t.kcal * 0.2 - 9, label + ': fat at least 20 %');
  assert.ok(t.kcal >= 1200, label + ': never under 1200 kcal');
}

function checkPlan(t, label) {
  const plan = buildPlan(t, 7);
  assert.equal(plan.length, 30);
  for (const d of plan) {
    const off = Math.abs(d.totals.kcal - t.kcal) / t.kcal;
    assert.ok(off < 0.1, `${label} day ${d.day}: kcal ${d.totals.kcal} vs ${t.kcal}`);
    // protein may run a little over (bread and pulses carry some), never short
    assert.ok(d.totals.p >= t.protein * 0.9 && d.totals.p <= t.protein * 1.3, `${label} day ${d.day}: protein ${d.totals.p} vs ${t.protein}`);
    if (t.diet === 'keto') assert.ok(d.totals.c - d.totals.fiber <= 40, `${label} day ${d.day}: keto net carbs ${d.totals.c - d.totals.fiber}`);
    for (let i = 1; i < plan.length; i++) {
      const a = plan[i - 1].meals.find(m => m.slot === 'lunch').meal.id;
      const b = plan[i].meals.find(m => m.slot === 'lunch').meal.id;
      assert.notEqual(a, b, label + ': lunch changes from one day to the next');
    }
  }
  return plan;
}

test('BMI', () => {
  assert.equal(bmi(82, 162), 31.2);
});

test('losing, obese, no conditions → keto offered and recommended', () => {
  const t = run({});
  checkTargets(t, 'obese');
  assert.equal(t.diet, 'keto');
  assert.ok(t.kcal < t.tdee);
  assert.ok(t.weeklyKg < 0 && t.weeklyKg >= -0.75);
  assert.ok(t.weeks > 0);
  checkPlan(t, 'keto');
});

test('PCOS → low carb', () => {
  const t = run({ conditions: ['pcos'] });
  assert.equal(t.diet, 'lowcarb');
  checkTargets(t, 'pcos');
  checkPlan(t, 'lowcarb');
});

test('big waist → low carb', () => {
  const t = run({ weightKg: 70, measures: { waist: 92, hips: 100 } });
  assert.equal(t.diet, 'lowcarb');
});

test('kidney disease, type 1 diabetes, pregnancy and bariatric surgery block keto', () => {
  for (const c of ['kidney', 'diabetes1', 'pregnant', 'breastfeeding']) assert.ok(!adviseDiet({ ...base, conditions: [c] }).allowed.includes('keto'), c);
  for (const s of ['sleeve', 'bypass', 'gallbladder']) assert.ok(!adviseDiet({ ...base, surgeries: [s] }).allowed.includes('keto'), s);
});

test('pregnancy: no deficit', () => {
  const t = run({ conditions: ['pregnant'] });
  assert.equal(t.kcal >= t.tdee - 10, true);
  assert.equal(t.ok, false);
});

test('underweight asking to lose gets a gain plan', () => {
  const t = run({ weightKg: 45, targetKg: 42 });
  assert.equal(t.ok, false);
  assert.ok(t.kcal > t.tdee);
});

test('gaining → calorie plan with a surplus', () => {
  const t = run({ weightKg: 48, goal: 'gain', targetKg: 55 });
  checkTargets(t, 'gain');
  assert.equal(t.diet, 'calorie');
  assert.ok(t.weeklyKg > 0);
  checkPlan(t, 'gain');
});

test('normal weight, calorie counting', () => {
  const t = run({ weightKg: 63, targetKg: 58, activity: 'moderate' });
  checkTargets(t, 'normal');
  assert.equal(t.diet, 'calorie');
  checkPlan(t, 'calorie');
});

test('her own choice is used when it is allowed', () => {
  assert.equal(run({ diet: 'calorie' }).diet, 'calorie');
  assert.equal(run({ weightKg: 60, diet: 'keto' }).diet, 'calorie'); // keto not allowed at BMI < 25
});

import { buildWorkouts, limitsFor, byId } from './exercises.ts';

test('workouts leave out what her surgery makes unsafe', () => {
  const knee = buildWorkouts({ goal: 'lose', activity: 'light', limits: limitsFor([], ['knee'], 28) });
  assert.equal(knee.length, 30);
  for (const d of knee) for (const m of d.main) assert.ok(!byId(m.id).tags.includes('knee'), 'no knee-heavy move: ' + m.id);
  const csec = buildWorkouts({ goal: 'lose', activity: 'moderate', limits: limitsFor([], ['csection'], 28) });
  for (const d of csec) assert.equal(d.type, 'gentle');
  const fit = buildWorkouts({ goal: 'gain', activity: 'active', limits: limitsFor([], [], 22) });
  assert.ok(fit.filter(d => d.type === 'rest').length >= 4);
  assert.ok(fit.every(d => d.type === 'rest' || d.main.length > 0));
  assert.ok(fit.some(d => d.type === 'core'), 'a core day each week');
});

test('muscle separation: only gap-safe core work', () => {
  const dr = buildWorkouts({ goal: 'lose', activity: 'active', limits: limitsFor([], ['diastasis'], 26), equipment: 'light' });
  for (const d of dr) for (const m of d.main) {
    const tags = byId(m.id).tags;
    assert.ok(!tags.includes('dr') && !tags.includes('jump'), 'unsafe with separation: ' + m.id);
  }
  const core = dr.filter(d => d.type === 'core');
  assert.ok(core.length >= 4 && core.every(d => d.main.length >= 3));
  assert.ok(core.some(d => d.main.some(m => m.id === 'breath' || m.id === 'tilt' || m.id === 'heelslide')));
});

test('weights: light dumbbells 3 × 12–15, heavy lifts 4 × 6–10, body weight fills the gaps', () => {
  const light = buildWorkouts({ goal: 'keep', activity: 'moderate', limits: limitsFor([], [], 23), equipment: 'light' });
  const lm = light.flatMap(d => d.main).filter(m => byId(m.id).load === 'light');
  assert.ok(lm.length > 10);
  for (const m of lm) assert.ok(m.sets === 3 && m.amount >= 12 && m.amount <= 15);
  const heavy = buildWorkouts({ goal: 'gain', activity: 'active', limits: limitsFor([], [], 24), equipment: 'heavy' });
  const hm = heavy.flatMap(d => d.main).filter(m => byId(m.id).load === 'heavy');
  assert.ok(hm.some(m => m.id === 'deadlift') && hm.some(m => m.id === 'bench'));
  for (const m of hm) assert.ok(m.sets === 4 && m.amount >= 6 && m.amount <= 10);
  // a bad back takes the heavy back lifts out, the rest of the day still fills
  const back = buildWorkouts({ goal: 'gain', activity: 'active', limits: limitsFor([], ['back'], 24), equipment: 'heavy' });
  for (const d of back) if (d.type !== 'rest' && d.type !== 'cardio') assert.ok(d.main.length >= 3);
  assert.ok(!back.flatMap(d => d.main).some(m => m.id === 'deadlift'));
  // every exercise has two poses and its words in both languages
  for (const id of ['goblet', 'bench', 'pulldown', 'sideplank', 'breath']) {
    const e = byId(id);
    assert.equal(e.poses.length, 2);
    assert.ok(e.name.ar && e.name.en && e.how.length === 3);
  }
});

import { computeTargets as ct, bmr as bmrOf } from './engine.ts';

test('men: higher calorie floor, BMR +5, women-only conditions ignored', () => {
  const base = { age: 30, heightCm: 178, weightKg: 90, targetKg: null, goal: 'lose', activity: 'moderate', conditions: ['pregnant'], surgeries: [], measures: {}, diet: null };
  const m = ct({ ...base, sex: 'm' });
  const f = ct({ ...base, sex: 'f' });
  assert.ok(m.kcal >= 1500);
  assert.ok(m.weeklyKg < 0, 'pregnancy is not applied to a man');
  assert.equal(f.weeklyKg, 0, 'a pregnant woman maintains');
  assert.equal(Math.round(bmrOf({ ...base, sex: 'm' }) - bmrOf({ ...base, sex: 'f' })), 166);
});

import { start, play, draw, aiMove, canPlay, top, newDeck } from './games/cards.ts';
import { move, startRace, cell } from './games/ladder.ts';

test('colour cards: deck, legal plays, and a whole game against the computer ends', () => {
  assert.equal(newDeck().length, 100);
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let g = start(rnd);
  assert.equal(g.hands[0].length, 7);
  for (let i = 0; i < 2000 && g.winner === null; i++) {
    if (g.turn === 0) {
      const c = g.hands[0].find(x => canPlay(g, x));
      g = c ? play(g, 0, c.id, 'mint') : draw(g, 0);
      if (g.drew && g.turn === 0) { const d = g.hands[0][g.hands[0].length - 1]; g = play(g, 0, d.id, 'rose'); }
    } else g = aiMove(g);
    const total = g.deck.length + g.pile.length + g.hands[0].length + g.hands[1].length;
    assert.equal(total, 100, 'no card lost or doubled');
  }
  assert.notEqual(g.winner, null);
  assert.ok(top(g));
});

test('snakes and ladders: ladders, snakes, bounce and win', () => {
  let r = move(startRace(), 4);
  assert.equal(r.pos[0], 14);
  r = { ...startRace(), pos: [96, 0] };
  r = move(r, 6); // 102 → bounces to 98
  assert.equal(r.pos[0], 98);
  r = { ...startRace(), pos: [97, 0] };
  r = move(r, 3);
  assert.equal(r.winner, 0);
  r = { ...startRace(), pos: [12, 0] };
  assert.equal(move(r, 5).pos[0], 7);
  assert.deepEqual(cell(1), { row: 9, col: 0 });
  assert.deepEqual(cell(11), { row: 8, col: 9 });
  assert.deepEqual(cell(100), { row: 0, col: 0 });
});

import { alternatives, withSwaps, buildPlan as bp } from './meals.ts';

test('meal swap: a different meal, and the day still meets its calories', () => {
  const tg = { kcal: 1700, protein: 110, carbs: 160, fat: 60, meals: 4, diet: 'lowcarb' };
  const day = bp(tg, 7, 1)[0];
  const alts = alternatives(day, 0, 'lowcarb');
  assert.ok(alts.length >= 2);
  const sw = withSwaps(day, { 0: alts[0].id }, tg);
  assert.equal(sw.meals[0].meal.id, alts[0].id);
  assert.ok(Math.abs(sw.totals.kcal - tg.kcal) / tg.kcal < 0.12, 'kcal ' + sw.totals.kcal);
  assert.equal(withSwaps(day, {}, tg), day);
});

import { winner as xoWin, aiMove as xoAi } from './games/xo.ts';
import { empty as e4, drop as d4, winLine as w4, aiColumn as ai4, canDrop as cd4, full as f4 } from './games/four.ts';
import { QUESTIONS, round as qRound } from './games/quiz.ts';

test('XO: the computer takes a win and blocks hers', () => {
  assert.equal(xoAi(['o', 'o', null, 'x', 'x', null, null, null, null], 'o', () => 0.5), 2);
  assert.equal(xoAi(['x', 'x', null, null, 'o', null, null, null, null], 'o', () => 0.5), 2);
  assert.deepEqual(xoWin(['x', 'x', 'x', null, null, null, null, null, null]), { who: 'x', line: [0, 1, 2] });
  assert.equal(xoWin(['x', 'o', 'x', 'x', 'o', 'o', 'o', 'x', 'x']), 'draw');
});

test('four in a row: lines in every direction, and a whole game ends', () => {
  let b = e4();
  for (const c of [0, 1, 2, 3]) b = d4(b, c, 1);
  assert.equal(w4(b).who, 1);
  b = e4();
  for (let i = 0; i < 4; i++) b = d4(b, 5, 2);
  assert.equal(w4(b).who, 2);
  let seed = 9; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  b = e4(); let who = 1, turns = 0;
  while (!w4(b) && !f4(b) && turns < 42) {
    const c = who === 2 ? ai4(b, rnd) : [0, 1, 2, 3, 4, 5, 6].filter(x => cd4(b, x))[Math.floor(rnd() * 7) % [0, 1, 2, 3, 4, 5, 6].filter(x => cd4(b, x)).length];
    b = d4(b, c, who); who = who === 1 ? 2 : 1; turns++;
  }
  assert.ok(w4(b) || f4(b));
});

test('quiz: every question has its answer among the options, in both languages', () => {
  assert.ok(QUESTIONS.length >= 10);
  for (const q of QUESTIONS) {
    assert.ok(q.answer >= 0 && q.answer < q.options.length);
    assert.ok(q.q.ar && q.q.en && q.why.ar && q.why.en);
  }
  assert.equal(new Set(qRound(5).map(q => q.q.en)).size, 5);
});

test('carb cycling: high and low days, same calories', () => {
  const t = run({ diet: 'carbcycle' });
  checkTargets(t, 'cycle');
  assert.equal(t.diet, 'carbcycle');
  assert.ok(t.cycle.high.carbs > t.cycle.low.carbs, 'high days carry more carbs');
  for (const x of [t.cycle.high, t.cycle.low]) assert.ok(Math.abs(t.protein * 4 + x.carbs * 4 + x.fat * 9 - t.kcal) <= 9);
  const plan = buildPlan(t, 3);
  assert.ok(plan[1].totals.c > plan[0].totals.c, 'day 2 (high) has more carbs than day 1 (low)');
  for (const d of plan) assert.ok(Math.abs(d.totals.kcal - t.kcal) / t.kcal < 0.12, `cycle day ${d.day}: kcal ${d.totals.kcal}`);
});

test('carnivore: animal foods only, almost no carbs, blocked with kidney or gout', () => {
  const t = run({ diet: 'carnivore' });
  assert.equal(t.diet, 'carnivore');
  checkTargets(t, 'carnivore');
  const plan = buildPlan(t, 5);
  const plants = ['rice', 'bread', 'oats', 'salad', 'veg', 'spinach', 'oil', 'olives', 'avocado', 'banana', 'apple', 'hummus'];
  for (const d of plan) {
    assert.ok(d.totals.c - d.totals.fiber <= 30, `carnivore day ${d.day}: carbs ${d.totals.c}`);
    assert.ok(Math.abs(d.totals.kcal - t.kcal) / t.kcal < 0.12, `carnivore day ${d.day}: kcal ${d.totals.kcal} vs ${t.kcal}`);
    for (const m of d.meals) for (const x of m.items) assert.ok(!plants.includes(x.food), `carnivore meal has ${x.food}`);
  }
  assert.ok(!run({ conditions: ['kidney'] }).advice.allowed.includes('carnivore'));
  assert.ok(!run({ conditions: ['gout'] }).advice.allowed.includes('carnivore'));
  assert.equal(run({ conditions: ['gout'], diet: 'carnivore' }).diet === 'carnivore', false);
});
