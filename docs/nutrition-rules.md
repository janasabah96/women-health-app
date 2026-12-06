# Nutrition logic: conditions, allergies, medications

Code: `src/nutrition/` — `engine.ts` (numbers), `rules.ts` (one rule per condition + `resolve()`),
`foods.ts` (food tags, allergy swaps, dish filter), `medications.ts` (timing notes), `plan.ts` (`buildPlan`, `rebalance`).
Tests: `npm test`. Playground: `node tools/nutrition-playground/build.cjs` → `tools/nutrition-playground/index.html`.

## Engine
Energy = IOM/NASEM EER (pre-pregnancy weight in pregnancy) + 0/340/452 kcal by trimester, or +330 when breastfeeding.
Never a deficit in pregnancy or lactation. Protein ≥ RDA, carbs ≥ RDA (175/210/130 g), fat 20–35%,
and 4·P + 4·C + 9·F equals the calories exactly. Meals split in whole grams that add up to the day.

## Conditions (rules.ts)
| Condition | Level | Calories | Carbs / meals | Avoid (removed) | Limit (1×/day) |
|---|---|---|---|---|---|
| gdm, dm, t1dm, t2dm | review | standard | 40%, 6 meals with bedtime, breakfast ≤30 g carbs, 1 fruit (not breakfast/bedtime) | sweet, juice | refined |
| pcos | info | no deficit | 50% | – | sweet, refined |
| hypothyroid | info | standard | 50% | – | – |
| hyperthyroid | review, provisional | specialist sets it | 50% | seaweed | caffeine |
| htn | review | standard | 50% | – | highSodium, processedMeat |
| ckd | stop | no plan, refer | – | – | – |
| cvd | review | standard | 50% | – | fried, processedMeat, highSodium |
| anemia | info | standard | 50% (tea away from meals) | – | – |
| obesity | info | no deficit | 50% | – | fried, sweet |
| underweight | info | no reduction | 50% | – | – |
| eating | review | no reduction, numbers hidden | 50% | – | – |
| other | review | standard | 50% | – | – |

Combining: strictest of each — stop > review > info; lowest carb share; six meals if any rule needs it;
lowest fruit count; union of avoid/limit (avoid wins); provisional/hidden numbers if any. Impossible pairs
(t1dm+t2dm, hypo+hyper, obesity+underweight) add a `conflict` flag.

## Allergies (foods.ts)
Gluten and lactose: the dish is swapped (gluten-free bread/pasta, quinoa for bulgur, lactose-free milk/yogurt/cheese).
Egg, peanut, tree nuts, fish, shellfish, soy, sesame: the dish is removed. Free text is mapped to these;
an unknown word removes every dish that contains it.

## Medications (medications.ts)
Keyword match on the free text → timing notes only (levothyroxine, antithyroid, iron, calcium, antacid, insulin,
metformin, nifedipine, other BP drugs, aspirin, vitamins), gap notes for pairs (thyroid pill vs iron/calcium/antacid;
iron vs calcium), "ask the pharmacist" for unknown names, and always: no dose or timing change without the doctor.
