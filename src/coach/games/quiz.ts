// Health quiz: short questions on food, water, sleep and exercise, each with why the answer is right.
import type { Txt } from '../meals.ts';
export interface Q { q: Txt; options: Txt[]; answer: number; why: Txt }
const t = (ar: string, en: string): Txt => ({ ar, en });

export const QUESTIONS: Q[] = [
  { q: t('شكد مي يحتاج البالغ تقريباً باليوم؟', 'About how much water does an adult need a day?'), options: [t('نص لتر', 'Half a litre'), t('٢ إلى ٣ لتر', '2 to 3 litres'), t('٦ لتر', '6 litres')], answer: 1, why: t('حوالي ٣٠-٣٥ مل لكل كيلو من الوزن، وأكثر بالصيف ويا الرياضة.', 'About 30–35 ml per kg of body weight, more in summer and with exercise.') },
  { q: t('أي وحدة أكثر بروتين؟', 'Which has the most protein?'), options: [t('١٠٠غ صدر دجاج', '100 g chicken breast'), t('١٠٠غ تمن', '100 g rice'), t('١٠٠غ خيار', '100 g cucumber')], answer: 0, why: t('صدر الدجاج بيه حوالي ٣١غ بروتين، التمن ٣غ والخيار أقل من ١غ.', 'Chicken breast has about 31 g protein, rice 3 g, cucumber under 1 g.') },
  { q: t('غرام الدهون بيه شكد سعرة؟', 'How many calories in a gram of fat?'), options: [t('٤', '4'), t('٧', '7'), t('٩', '9')], answer: 2, why: t('الدهون ٩ سعرات بالغرام، والبروتين والكارب ٤ لكل غرام.', 'Fat has 9 kcal per gram; protein and carbs have 4.') },
  { q: t('شكد خطوة باليوم ينصحون بيها كهدف عام؟', 'What daily step goal is commonly advised?'), options: [t('١٠٠٠', '1,000'), t('٧٠٠٠-١٠٠٠٠', '7,000–10,000'), t('٣٠٠٠٠', '30,000')], answer: 1, why: t('بين ٧ و١٠ آلاف خطوة يقلل خطر أمراض القلب بشكل واضح.', 'Between 7 and 10 thousand steps clearly lowers heart-disease risk.') },
  { q: t('شكد ساعة نوم يحتاج البالغ؟', 'How much sleep does an adult need?'), options: [t('٤-٥ ساعات', '4–5 hours'), t('٧-٩ ساعات', '7–9 hours'), t('١٢ ساعة', '12 hours')], answer: 1, why: t('قلة النوم تزيد الجوع وهرمونات التوتر وتصعّب نزول الوزن.', 'Too little sleep raises hunger and stress hormones and makes weight loss harder.') },
  { q: t('شنو أحسن مشروب ويا الأكل؟', 'What is the best drink with meals?'), options: [t('عصير معلب', 'Boxed juice'), t('مي', 'Water'), t('مشروب غازي', 'Fizzy drink')], answer: 1, why: t('العلبة الغازية بيها حوالي ٧ ملاعق سكر، والعصير المعلب قريب منها.', 'A can of fizzy drink has about 7 teaspoons of sugar; boxed juice is close.') },
  { q: t('شنو يعني BMI ٢٧؟', 'What does a BMI of 27 mean?'), options: [t('وزن طبيعي', 'Normal weight'), t('وزن زايد', 'Overweight'), t('نحافة', 'Underweight')], answer: 1, why: t('الطبيعي ١٨.٥-٢٤.٩، ومن ٢٥ لـ ٢٩.٩ وزن زايد.', 'Normal is 18.5–24.9; 25 to 29.9 is overweight.') },
  { q: t('أي طريقة طبخ أخف؟', 'Which cooking method is lightest?'), options: [t('قلي بالزيت', 'Deep frying'), t('شوي', 'Grilling'), t('تحمير بالزبدة', 'Frying in butter')], answer: 1, why: t('الشوي ما يضيف دهون، والقلي ممكن يضاعف سعرات الأكلة.', 'Grilling adds no fat; frying can double a dish’s calories.') },
  { q: t('شنو فايدة الألياف؟', 'What does fibre do?'), options: [t('تشبّع وتنظم السكر', 'Keeps you full and steadies blood sugar'), t('تزيد العطش بس', 'Only makes you thirsty'), t('ما إلها فايدة', 'Nothing')], answer: 0, why: t('الخضرة والبقوليات والشوفان تبطئ الهضم وتطول الشبع.', 'Vegetables, beans and oats slow digestion and keep you full longer.') },
  { q: t('شكد دقيقة رياضة متوسطة بالأسبوع ينصحون؟', 'How many minutes of moderate exercise a week is advised?'), options: [t('٣٠', '30'), t('١٥٠', '150'), t('٦٠٠', '600')], answer: 1, why: t('١٥٠ دقيقة يعني ٣٠ دقيقة × ٥ أيام، ويا تمرين مقاومة يومين.', '150 minutes is 30 minutes × 5 days, plus strength training twice.') },
  { q: t('شنو أحسن سناك قبل التمرين بساعة؟', 'Best snack an hour before a workout?'), options: [t('موزة', 'A banana'), t('صحن دولمة', 'A plate of dolma'), t('ولا شي أبداً ولا مي', 'Nothing, not even water')], answer: 0, why: t('الموز كارب سهل الهضم يعطي طاقة بدون ثقل.', 'Bananas are easy carbs that give energy without weighing you down.') },
  { q: t('تمرين المقاومة يفيد بـ…', 'Strength training helps…'), options: [t('العضلات والعظام والحرق', 'Muscle, bones and metabolism'), t('بس الرجال', 'Only men'), t('يكبر الجسم بسرعة لكل الناس', 'Makes everyone bulky fast')], answer: 0, why: t('العضلة تحرق سعرات حتى وانت مرتاح، وتقوي العظام، ويفيد النساء والرجال.', 'Muscle burns calories even at rest and strengthens bones, for women and men.') },
];

export function round(n: number, rnd = Math.random): Q[] {
  const a = QUESTIONS.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}
