// English for the Arabic notes that rules.ts and medications.ts give the nutrition plan (keyed by the Arabic text).
const NOTES_EN: Record<string, string> = {
  'النشويات موزّعة على 6 وجبات صغيرة، ولا وجبة بدون بروتين.': 'Carbohydrates spread over 6 small meals, and no meal without protein.',
  'الفطور نشوياته 30 غ أو أقل وبدون فاكهة (السكر يرتفع الصبح أكثر).': 'Breakfast has 30 g of carbohydrate or less and no fruit (sugar rises more in the morning).',
  'وجبة خفيفة قبل النوم فيها بروتين حتى ما ينزل السكر بالليل.': 'A light bedtime snack with protein so your sugar doesn’t drop at night.',
  'فاكهة وحدة باليوم، ويا وجبة فيها بروتين، مو بالفطور ولا قبل النوم.': 'One fruit a day, with a meal that has protein, not at breakfast or before bed.',
  'بلا عصير ولا تمر ولا عسل ولا حلويات.': 'No juice, dates, honey or sweets.',
  'الخبز والرز الأسمر بدل الأبيض.': 'Wholemeal bread and brown rice instead of white.',
  'نفس كمية النشويات بنفس الأوقات كل يوم حتى تناسب جرعة الأنسولين، والجرعة تحددها الطبيبة فقط.': 'The same amount of carbohydrate at the same times every day to match your insulin dose; only your doctor sets the dose.',
  'خلّي وياكِ سكر سريع (عصير صغير أو حبات سكر) لهبوط السكر فقط.': 'Keep fast sugar with you (a small juice or glucose tablets), only for low sugar.',
  'وجبات منتظمة بدون ما تفوتين الفطور.': 'Regular meals, without skipping breakfast.',
  'نشويات كاملة الحبوب وبقوليات بدل الأبيض.': 'Wholegrain carbohydrates and pulses instead of white ones.',
  'قللي الحلويات والمشروبات المحلّاة.': 'Cut down on sweets and sweetened drinks.',
  'حبة الغدة على معدة فارغة، والفطور بعدها (تفاصيل الوقت بقسم الأدوية).': 'Thyroid tablet on an empty stomach, with breakfast after it (timing details in the medicines section).',
  'الملح المدعّم باليود كافي، بلا مكمّلات يود أو أعشاب بحرية بدون الطبيبة.': 'Iodised salt is enough; no iodine supplements or seaweed without your doctor.',
  'وجبات منتظمة وسناكات بينها إذا الشهية عالية.': 'Regular meals, with snacks between them if your appetite is high.',
  'بلا أعشاب بحرية ولا مكمّلات يود.': 'No seaweed or iodine supplements.',
  'قللي الكافيين لأنه يزيد الخفقان.': 'Cut down on caffeine because it adds to palpitations.',
  'وجبات منتظمة، ولا تأخرين أدوية الضغط بسبب الأكل.': 'Regular meals, and don’t delay blood pressure medicines because of food.',
  'قللي المخللات والمعلبات واللحوم المصنّعة والشيبس.': 'Cut down on pickles, canned food, processed meat and crisps.',
  'بدون حمية ملح قاسية إلا إذا الطبيبة طلبتها.': 'No strict low-salt diet unless your doctor asks for it.',
  'البروتين والبوتاسيوم والفسفور والسوائل تحددها أخصائية تغذية الكلى، فما نطلع خطة عامة.': 'Protein, potassium, phosphorus and fluids are set by a kidney dietitian, so we don’t show a general plan.',
  'وجبات منتظمة بكميات متوسطة.': 'Regular meals in moderate amounts.',
  'زيت زيتون ومكسرات وسمك بدل السمن والمقالي.': 'Olive oil, nuts and fish instead of ghee and fried food.',
  'قللي اللحوم المصنّعة والدهون المشبعة.': 'Cut down on processed meat and saturated fat.',
  'الشاي والقهوة بعد الأكل بساعة على الأقل، مو وياه.': 'Tea and coffee at least an hour after eating, not with it.',
  'لحم أحمر أو دجاج أو عدس أو سبانخ ويا شي بيه فيتامين C (برتقال، طماطة، فلفل).': 'Red meat, chicken, lentils or spinach with something rich in vitamin C (orange, tomato, pepper).',
  'ثلاث وجبات وسناكين بدل الأكل المتقطع طول اليوم.': 'Three meals and two snacks instead of grazing all day.',
  'ما ننقّص السعرات بالحمل؛ نختار أكل مشبع وقليل المقالي والحلو.': 'We don’t cut calories in pregnancy; we choose filling food with less fried and sweet food.',
  'لا تفوتين ولا وجبة، والسناكات ثابتة.': 'Don’t skip any meal, and keep the snacks.',
  'أضيفي سعرات صحية: مكسرات، زيت زيتون، أفوكادو، حليب كامل الدسم.': 'Add healthy calories: nuts, olive oil, avocado, full-fat milk.',
  'أوقات أكل ثابتة كل يوم.': 'Fixed meal times every day.',
  'الخطة تُتابع ويا الطبيبة أو المعالجة، وما نعرض أرقام سعرات.': 'The plan is followed with your doctor or therapist, and we don’t show calorie numbers.',
  'الخطة عامة؛ راجعيها ويا طبيبتكِ حسب حالتكِ.': 'This is a general plan; review it with your doctor for your condition.',
  'دواء فرط الغدة: بلا مكمّلات يود أو أعشاب بحرية بدون الطبيبة، وتحاليل الغدة بموعدها.': 'Overactive thyroid medicine: no iodine supplements or seaweed without your doctor, and thyroid tests on time.',
  'حبة الغدة على معدة فارغة ويا ماي، والفطور بعدها بـ30–60 دقيقة.': 'Thyroid tablet on an empty stomach with water, and breakfast 30–60 minutes later.',
  'الحديد ويا شي بيه فيتامين C، وبعيد عن الشاي والقهوة والحليب بساعتين تقريباً.': 'Iron with something rich in vitamin C, and about two hours away from tea, coffee and milk.',
  'الكالسيوم بوقت غير وقت الحديد.': 'Calcium at a different time from iron.',
  'دواء الحموضة بعيد عن الحديد بساعتين تقريباً.': 'Antacids about two hours away from iron.',
  'الأنسولين ويا الوجبات بنفس الأوقات كل يوم، ولا تفوتين وجبة بعد الإبرة.': 'Insulin with meals at the same times every day, and don’t skip a meal after the injection.',
  'خلّي وياكِ سكر سريع للهبوط.': 'Keep fast sugar with you for lows.',
  'الجرعة تغيّرها الطبيبة فقط حسب القراءات.': 'Only your doctor changes the dose, based on your readings.',
  'الميتفورمين ويا الأكل أو بعده حتى يقل ألم المعدة.': 'Metformin with or after food so it upsets your stomach less.',
  'ويا النيفيديبين: بلا جريب فروت ولا عصيره.': 'With nifedipine: no grapefruit or grapefruit juice.',
  'دواء الضغط بنفس الوقت كل يوم، وقللي المالح والمصنّع.': 'Blood pressure medicine at the same time every day, and cut down on salty and processed food.',
  'الأسبرين بالوقت اللي حددته الطبيبة، وويا الأكل إذا يتعب معدتكِ.': 'Aspirin at the time your doctor set, and with food if it upsets your stomach.',
  'الفيتامينات بنفس الوقت كل يوم.': 'Vitamins at the same time every day.',
  'حبة الغدة بعيدة 4 ساعات عن الحديد أو الكالسيوم أو الفيتامينات أو دواء الحموضة.': 'Keep the thyroid tablet 4 hours away from iron, calcium, vitamins or antacids.',
  'الحديد والكالسيوم مو سوية: واحد الصبح وواحد العصر مثلاً.': 'Iron and calcium not together: for example one in the morning and one in the afternoon.',
  'ما نغيّر أي دواء أو جرعة أو وقت؛ أي تغيير بالأكل أو الدواء يكون ويا طبيبتكِ أو أخصائية التغذية.': 'We never change any medicine, dose or time; any change to food or medicine is made with your doctor or dietitian.',
};

/** the English for a note from rules.ts or medications.ts; unknown notes are returned as they are */
export function noteEn(ar: string): string {
  if (NOTES_EN[ar]) return NOTES_EN[ar];
  const m = ar.match(/^ما تعرّفنا على: (.*)\. اسألي الصيدلانية إذا يتأثر بالأكل أو يحتاج وقت معيّن\.$/);
  if (m) return `We didn’t recognise: ${m[1].replace(/، /g, ', ')}. Ask your pharmacist if it’s affected by food or needs a set time.`;
  return ar;
}
