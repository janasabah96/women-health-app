// Words for the coach's codes (conditions, surgeries, diets, warnings), in Arabic and English.
import { tr } from '../lib/i18n';
import type { Activity, BmiClass, Condition, DietType, Equipment, Goal, Sex, Surgery } from './engine';

export const GOALS = (): [Goal, string][] => [
  ['lose', tr('أنزّل وزني', 'Lose weight')],
  ['gain', tr('أزيد وزني', 'Gain weight')],
  ['keep', tr('أثبّت وزني وأشد جسمي', 'Keep my weight, tone up')],
];

export const ACTIVITIES = (): [Activity, string, string][] => [
  ['sedentary', tr('قليل جداً', 'Very little'), tr('أغلب يومي كاعدة، ما أتمرن', 'Mostly sitting, no exercise')],
  ['light', tr('خفيف', 'Light'), tr('أمشي شوية أو أتمرن ١-٢ مرة بالأسبوع', 'Some walking or exercise 1–2 times a week')],
  ['moderate', tr('متوسط', 'Moderate'), tr('أتمرن ٣-٥ مرات بالأسبوع', 'Exercise 3–5 times a week')],
  ['active', tr('عالي', 'High'), tr('أتمرن ٦-٧ مرات أو شغلي بيه حركة هواية', 'Exercise 6–7 times a week or an active job')],
  ['athlete', tr('رياضية', 'Athlete'), tr('تمرين قوي مرتين باليوم', 'Hard training twice a day')],
];

export const CONDITIONS = (): [Condition, string][] => [
  ['prediabetes', tr('مقاومة إنسولين / ما قبل السكري', 'Insulin resistance / prediabetes')],
  ['diabetes2', tr('سكري نوع ٢', 'Type 2 diabetes')],
  ['diabetes1', tr('سكري نوع ١', 'Type 1 diabetes')],
  ['pcos', tr('تكيس المبايض', 'PCOS')],
  ['hypothyroid', tr('خمول الغدة', 'Underactive thyroid')],
  ['hypertension', tr('ضغط الدم', 'High blood pressure')],
  ['heart', tr('أمراض القلب', 'Heart disease')],
  ['kidney', tr('أمراض الكلى', 'Kidney disease')],
  ['liver', tr('أمراض الكبد', 'Liver disease')],
  ['gout', tr('النقرس', 'Gout')],
  ['anemia', tr('فقر الدم', 'Anaemia')],
  ['pregnant', tr('حامل', 'Pregnant')],
  ['breastfeeding', tr('مرضعة', 'Breastfeeding')],
  ['eating', tr('اضطراب أكل (حالي أو سابق)', 'Eating disorder (now or before)')],
];

export const SEXES = (): [Sex, string][] => [
  ['f', tr('أنثى', 'Female')],
  ['m', tr('ذكر', 'Male')],
];

export const EQUIPMENT = (): [Equipment, string, string][] => [
  ['none', tr('بدون أدوات', 'No equipment'), tr('تمارين بوزن الجسم بالبيت', 'Body-weight moves at home')],
  ['light', tr('أثقال خفيفة', 'Light weights'), tr('دمبلز ١-٨ كغ بالبيت', 'Dumbbells 1–8 kg at home')],
  ['heavy', tr('أثقال قوية (جيم)', 'Heavy weights (gym)'), tr('بار وأجهزة وأوزان عالية', 'Barbell, machines and heavy loads')],
];

/** Shown as its own question: it changes the core work a lot. */
export const DIASTASIS = () => [tr('انفصال عضلات البطن', 'Abdominal muscle separation (diastasis recti)'), tr('فراغ بالنص فوك أو تحت السرة، يبين كأنه انتفاخ من تكومين من النوم، وهواية بعد الولادة', 'A gap down the middle above or below the belly button; it bulges when you sit up from lying, common after birth')] as const;

export const SURGERIES = (): [Surgery, string][] => [
  ['sleeve', tr('تكميم المعدة', 'Gastric sleeve')],
  ['bypass', tr('تحويل مسار / بالون', 'Gastric bypass / balloon')],
  ['gallbladder', tr('شيل المرارة', 'Gallbladder removed')],
  ['csection', tr('ولادة قيصرية خلال آخر ٣ أشهر', 'C-section in the last 3 months')],
  ['recent', tr('أي عملية خلال آخر ٣ أشهر', 'Any operation in the last 3 months')],
  ['knee', tr('عملية أو مشكلة بالركبة', 'Knee surgery or problem')],
  ['back', tr('عملية أو ديسك بالظهر', 'Back surgery or slipped disc')],
  ['shoulder', tr('عملية أو مشكلة بالكتف', 'Shoulder surgery or problem')],
  ['hernia', tr('فتق', 'Hernia')],
];

export const DIET_NAME: () => Record<DietType, string> = () => ({
  keto: tr('كيتو', 'Keto'),
  lowcarb: tr('لو كارب (قليل النشويات)', 'Low carb'),
  calorie: tr('نظام السعرات (متوازن)', 'Calorie counting (balanced)'),
  carbcycle: tr('كارب سايكل (تدوير النشويات)', 'Carb cycling'),
  carnivore: tr('كارنيفور (لحوم فقط)', 'Carnivore (animal foods only)'),
});

export const DIET_DESC: () => Record<DietType, string> = () => ({
  keto: tr('نشويات قليلة جداً (≈٣٠ غ صافي باليوم) ودهون صحية أكثر. ينزل الوزن أسرع بالبداية، بس يحتاج التزام ومي هواية، وما يناسب كل الحالات.', 'Very few carbs (about 30 g net a day) and more healthy fat. Faster loss at first, but it needs strict commitment and lots of water, and it doesn’t suit everyone.'),
  lowcarb: tr('نشويات معتدلة (٩٠-١٣٠ غ) وبروتين أعلى. ممتاز لمقاومة الإنسولين وتكيس المبايض ودهون البطن، وأسهل بالالتزام من الكيتو.', 'Moderate carbs (90–130 g) and more protein. Great for insulin resistance, PCOS and belly fat, and easier to keep up than keto.'),
  calorie: tr('كل الأكل مسموح بكميات محسوبة: نص نشويات وربع بروتين وربع دهون تقريباً. أسهل نظام وأكثر واحد يدوم.', 'All foods allowed in measured amounts: about half carbs, a quarter protein and a quarter fat. The easiest plan and the one that lasts longest.'),
  carbcycle: tr('يوم نشويات قليلة ويوم نشويات أعلى بالتناوب، بنفس السعرات. يحافظ على الطاقة للتمرين ويكسر الثبات.', 'A low-carb day and a higher-carb day in turn, same calories. Keeps energy up for training and breaks plateaus.'),
  carnivore: tr('لحم ودجاج وسمك وبيض وألبان بس، بدون نشويات ولا خضار. نظام صارم؛ الأحسن تسوين تحاليل قبله وتسألين طبيبج.', 'Only meat, chicken, fish, eggs and dairy: no starches or vegetables. A strict plan; get blood tests and ask your doctor first.'),
});

export const REASON: () => Record<string, string> = () => ({
  insulin: tr('عندج مقاومة إنسولين أو سكري أو تكيس، فتقليل النشويات يفيدج أكثر من الحرمان.', 'You have insulin resistance, diabetes or PCOS, so cutting carbs helps you more than starving.'),
  belly: tr('قياس خصرج يبين دهون بطن أعلى من الطبيعي، واللو كارب ينزّلها أحسن.', 'Your waist measurement shows more belly fat than normal; low carb brings it down better.'),
  obese: tr('وزنج يسمح ببداية سريعة بالكيتو لأول شهر، وبعدين ننتقل للو كارب.', 'Your weight allows a fast keto start for the first month, then we move to low carb.'),
  balanced: tr('وزنج قريب من الطبيعي، فالأحسن نظام سعرات متوازن تكدرين تكملين عليه.', 'Your weight is close to normal, so a balanced calorie plan you can keep is best.'),
  gain: tr('حتى تزيدين وزن بصحة تحتاجين سعرات أكثر ونشويات كافية مع بروتين.', 'To gain healthily you need more calories, enough carbs and protein.'),
  keep: tr('للتثبيت وشد الجسم: سعرات بقدر حاجتج وبروتين كافي مع التمارين.', 'To maintain and tone: calories that match your needs and enough protein with training.'),
  gentle: tr('حالتج تحتاج نظام لطيف ومتوازن، بدون حرمان.', 'Your situation needs a gentle, balanced plan without deprivation.'),
  meds: tr('مع أدوية السكري، تقليل النشويات ممكن ينزّل السكر: راجعي طبيبج قبل ما تبدين حتى يعدّل الجرعات.', 'With diabetes medicine, cutting carbs can drop your sugar: see your doctor before you start so they can adjust doses.'),
});

export const KETO_BLOCK: () => Record<string, string> = () => ({
  goal: tr('الكيتو للتنزيل بس', 'keto is only for losing weight'),
  bmi: tr('وزنج طبيعي', 'your weight is normal'),
  age: tr('عمرج أقل من ١٨', 'you are under 18'),
  diabetes1: tr('سكري نوع ١', 'type 1 diabetes'),
  kidney: tr('أمراض الكلى', 'kidney disease'),
  liver: tr('أمراض الكبد', 'liver disease'),
  heart: tr('أمراض القلب', 'heart disease'),
  gout: tr('النقرس', 'gout'),
  pregnant: tr('الحمل', 'pregnancy'),
  breastfeeding: tr('الرضاعة', 'breastfeeding'),
  eating: tr('اضطراب الأكل', 'an eating disorder'),
  sleeve: tr('عملية التكميم', 'gastric sleeve'),
  bypass: tr('تحويل المسار', 'gastric bypass'),
  gallbladder: tr('شيل المرارة', 'gallbladder removal'),
});

export const FLAG: () => Record<string, [string, string]> = () => ({
  pregnant: [tr('بالحمل ما نسوي تنزيل وزن', 'No weight loss during pregnancy'), tr('خليت خطتج تثبيت بسعرات كافية. تابعي قسم الحمل بالتطبيق وطبيبتج.', 'I set your plan to maintain with enough calories. Follow the pregnancy section and your doctor.')],
  eating: [tr('صحتج النفسية أول', 'Your mental health comes first'), tr('مع اضطراب الأكل ما نسوي حمية أو عدّ سعرات. خطتج تثبيت ونصيحتي تكونين ويا مختصة.', 'With an eating disorder we don’t diet or count calories. Your plan is set to maintain; please work with a specialist.')],
  underweight: [tr('وزنج أقل من الطبيعي', 'Your weight is below normal'), tr('ما أكدر أنزّلج أكثر. حولت خطتج لزيادة وزن صحية.', 'I can’t help you lose more. I switched your plan to healthy weight gain.')],
  lowNormal: [tr('وزنج طبيعي ونحيف شوية', 'Your weight is normal and on the slim side'), tr('ركزي على شد الجسم والتمارين أكثر من نزول الرقم.', 'Focus on toning and training more than on the number.')],
  teen: [tr('عمرج أقل من ١٨', 'You are under 18'), tr('جسمج بعده يكبر. الخطة لطيفة، والأحسن تكون بمتابعة أهلج وطبيب.', 'Your body is still growing. The plan is gentle; best followed with your family and a doctor.')],
  diabetesMeds: [tr('السكري والأدوية', 'Diabetes and medicine'), tr('قيسي السكر أكثر بأول أسبوعين وراجعي طبيبج لتعديل الجرعات.', 'Check your sugar more in the first two weeks and see your doctor about doses.')],
  kidney: [tr('أمراض الكلى', 'Kidney disease'), tr('البروتين خليته قليل. لازم أخصائية تغذية كلى تراجع الخطة.', 'I kept protein low. A kidney dietitian must review the plan.')],
  heart: [tr('القلب والضغط', 'Heart and blood pressure'), tr('قللي الملح والمخللات، وتمارينج بدون قفز، ووكفي إذا حسيتي دوخة أو ألم صدر.', 'Cut salt and pickles; no jumping exercises; stop if you feel dizzy or chest pain.')],
  thyroid: [tr('الغدة', 'Thyroid'), tr('خذي حباية الغدة على الريق وأجلي الحليب والقهوة ساعة بعدها.', 'Take your thyroid pill on an empty stomach and wait an hour before milk or coffee.')],
  anemia: [tr('فقر الدم', 'Anaemia'), tr('ركزي على اللحم والعدس والسبانخ مع شي بيه فيتامين C، والشاي بعد الأكل بساعة.', 'Focus on meat, lentils and spinach with vitamin C; tea an hour after meals.')],
  bariatric: [tr('بعد عملية السمنة', 'After weight-loss surgery'), tr('وجبات صغيرة (٦ باليوم) وبروتين أول، والمي بين الوجبات. اتبعي فريق العملية أولاً.', 'Small meals (6 a day), protein first, drinks between meals. Follow your surgery team first.')],
  recentSurgery: [tr('عملية حديثة', 'Recent surgery'), tr('أول ٣ أشهر: مشي وحركة خفيفة بس لحد ما طبيبج يسمحلج.', 'For the first 3 months: walking and gentle moves only until your doctor clears you.')],
  diastasis: [tr('انفصال عضلات البطن', 'Muscle separation'), tr('شلت الكرنش والبلانك والقفز. تمارين البطن صارت تمارين تسكير الفراغ: تنفس عميق وسحب السرة لجوة. إذا الفراغ أكثر من إصبعين راجعي أخصائية علاج طبيعي.', 'I removed crunches, planks and jumps. Your core work is now gap-closing: deep breathing and drawing the belly button in. If the gap is wider than two fingers, see a physiotherapist.')],
  noRoom: [tr('سعراتج قليلة أصلاً', 'Your calories are already low'), tr('الأحسن نزيد الحركة بدل ما نقلل الأكل أكثر.', 'Better to move more than to eat even less.')],
});

export const BMI_NAME: () => Record<BmiClass, string> = () => ({
  under: tr('نحافة', 'Underweight'),
  normal: tr('وزن طبيعي', 'Healthy weight'),
  over: tr('زيادة وزن', 'Overweight'),
  obese1: tr('سمنة درجة ١', 'Obesity class 1'),
  obese2: tr('سمنة درجة ٢', 'Obesity class 2'),
  obese3: tr('سمنة درجة ٣', 'Obesity class 3'),
});

export const SLOT_NAME = () => ({ breakfast: tr('الفطور', 'Breakfast'), lunch: tr('الغدا', 'Lunch'), dinner: tr('العشا', 'Dinner'), snack: tr('سناك', 'Snack') });

export const DAY_TYPE = () => ({
  full: tr('تمرين الجسم كامل', 'Full body'),
  lower: tr('الأرداف والرجلين', 'Glutes and legs'),
  upper: tr('الزنود والصدر والظهر', 'Arms, chest and back'),
  core: tr('تقوية البطن (الكور)', 'Core strength'),
  cardio: tr('كارديو وحرق', 'Cardio'),
  rest: tr('راحة نشيطة', 'Active rest'),
  gentle: tr('حركة لطيفة', 'Gentle movement'),
});
