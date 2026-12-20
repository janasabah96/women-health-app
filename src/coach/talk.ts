// What «مدربي» says: praise, a firm nudge, daily reminders, and feedback on a meal she describes or photographs.
// Pure data and functions; the screen picks the language.
import type { DietType } from './engine.ts';
import type { Txt } from './meals.ts';

const t = (ar: string, en: string): Txt => ({ ar, en });
export const pickOne = <T,>(list: T[], seed = Date.now()) => list[Math.abs(Math.floor(seed)) % list.length];

export const PRAISE: Txt[] = [
  t('عاشت ايدج! 💪 هيج الالتزام ولا بلاش', 'Well done! 💪 That’s what commitment looks like'),
  t('بطلة! كل تمرين تسوينه يقربج خطوة من جسم أحلامج', 'Champion! Every workout brings you a step closer to your dream body'),
  t('فخورة بيج والله، كملي وراح تشوفين الفرق', 'So proud of you, keep going and you’ll see the difference'),
  t('هذا الشغل الصح! جسمج يشكرج هسه', 'That’s the way! Your body is thanking you right now'),
  t('يوم ورا يوم، تمرين ورا تمرين… وراح توصلين 🌟', 'Day by day, workout by workout… you will get there 🌟'),
  t('ما أحد يكدر يوكفج! باجر نكمل بنفس الحماس', 'Nobody can stop you! Same energy tomorrow'),
  t('النتيجة الحلوة تحتاج صبر، وانتِ عندج صبر 👏', 'Great results take patience, and you have it 👏'),
];

export const NUDGE: Txt[] = [
  t('لا لا لا… شنو هالحجي؟ 😤 جسم أحلامج ما يجي بالتمني. كومي هسه سوي ولو ١٠ دقايق', 'No no no… 😤 your dream body won’t come from wishing. Get up and do just 10 minutes now'),
  t('اليوم راح، بس الليلة بعدها. لا تنامين قبل ما تمشين ربع ساعة!', 'The day is gone, but the night isn’t. Don’t sleep before a 15-minute walk!'),
  t('عذر اليوم يصير عادة باجر. أني ما أقبل! باجر أول شي تسوينه التمرين', 'Today’s excuse becomes tomorrow’s habit. I won’t accept it! Tomorrow, the workout comes first'),
  t('صحتج الها حق عليج. وعدتي نفسج، فلا تخذلينها', 'Your health has a right over you. You made yourself a promise, don’t let her down'),
  t('زعلانة منج شوية 😒 بس أعرف تكدرين. ٣ تمارين بس، هسه، يلا!', 'I’m a bit upset 😒 but I know you can. Just 3 moves, right now, go!'),
  t('اللي يريد يوصل ما يكول "باجر". خلي اليوم يحسب', 'People who get there don’t say “tomorrow”. Make today count'),
];

/** the daily reminders; each gets one of its lines */
export const REMINDERS: { id: string; hour: number; minute: number; title: Txt; lines: Txt[] }[] = [
  { id: 'breakfast', hour: 9, minute: 0, title: t('صباح الخير 🌞', 'Good morning 🌞'), lines: [t('فطرتي؟ شنو اكلتي؟ دزيلي صورة فطورج', 'Had breakfast? What did you eat? Send me a photo'), t('يوم جديد، فرصة جديدة. ابدي بفطور صحي', 'A new day, a new chance. Start with a healthy breakfast')] },
  { id: 'water', hour: 12, minute: 30, title: t('وكت المي 💧', 'Water time 💧'), lines: [t('شربتي مي؟ اشربي كلاص هسه', 'Have you had water? Drink a glass now'), t('جسمج عطشان حتى لو ما حسيتي. كلاص مي هسه!', 'Your body is thirsty even if you don’t feel it. A glass now!')] },
  { id: 'move', hour: 17, minute: 30, title: t('لعبتي رياضة؟ 🏃‍♀️', 'Worked out yet? 🏃‍♀️'), lines: [t('جسم أحلامج بانتظارج! تمرين اليوم يستناج', 'Your dream body is waiting! Today’s workout is ready'), t('صحتج الها حق عليج، ٢٠ دقيقة بس', 'Your health has a right over you, just 20 minutes'), t('رفيقتج مشت أكثر منج اليوم؟ يلا نلحكها 👟', 'Did your buddy walk more than you today? Let’s catch up 👟')] },
  { id: 'night', hour: 21, minute: 30, title: t('شلون كان يومج؟ 🌙', 'How was your day? 🌙'), lines: [t('شنو اكلتي اليوم؟ خبريني وكوليلي سويتي تمارينج لو لا', 'What did you eat today? Tell me, and did you do your workout?'), t('كل يوم تلتزمين بيه يقربج لهدفج. سجّلي يومج', 'Every committed day brings you closer. Log your day')] },
];

// ---- meal feedback ----

export type FoodTag = 'protein' | 'veg' | 'carb' | 'fried' | 'sugar' | 'drink' | 'fruit' | 'fat' | 'dairy' | 'water';

const WORDS: [FoodTag, string[], string[]][] = [
  ['protein', ['دجاج', 'لحم', 'تكه', 'تكة', 'كباب', 'سمك', 'تونه', 'تونة', 'بيض', 'مشوي', 'قيمه', 'قيمة', 'كص', 'شاورما', 'شاورمة'], ['chicken', 'meat', 'beef', 'kebab', 'fish', 'tuna', 'egg', 'grill', 'shawarma', 'turkey', 'salmon']],
  ['veg', ['سلطه', 'سلطة', 'خضار', 'خيار', 'طماطه', 'طماطة', 'خس', 'شجر', 'باذنجان', 'فاصوليا', 'بامية', 'بامية', 'سبانخ', 'جزر', 'فلفل', 'تبولة', 'فتوش'], ['salad', 'vegetable', 'veggie', 'cucumber', 'tomato', 'lettuce', 'spinach', 'carrot', 'zucchini', 'okra', 'beans', 'tabbouleh', 'fattoush']],
  ['carb', ['تمن', 'رز', 'خبز', 'صمون', 'معكرونه', 'معكرونة', 'بطاطا', 'برغل', 'برياني', 'دولمه', 'دولمة', 'كبه', 'كبة', 'باجه', 'باجة', 'بيتزا', 'سندويش', 'ساندويش', 'شوفان', 'عدس', 'حمص'], ['rice', 'bread', 'pasta', 'potato', 'bulgur', 'biryani', 'dolma', 'kibbeh', 'pizza', 'sandwich', 'burger', 'oats', 'lentil', 'hummus', 'noodle']],
  ['fried', ['مقلي', 'مقليه', 'مقلية', 'فلافل', 'جبس', 'جيبس', 'جبسات', 'شيبس', 'جبس', 'بطاطا مقلية', 'سمبوسه', 'سمبوسة', 'كبة حلب', 'زلابية'], ['fried', 'fries', 'chips', 'falafel', 'samosa', 'nugget', 'crispy']],
  ['sugar', ['حلويات', 'حلو', 'كيك', 'كيكة', 'بقلاوه', 'بقلاوة', 'كنافه', 'كنافة', 'شوكولا', 'جكليت', 'آيس', 'ايس كريم', 'دونات', 'كليجه', 'كليجة', 'زلابيه'], ['cake', 'sweet', 'dessert', 'chocolate', 'candy', 'baklava', 'kunafa', 'ice cream', 'donut', 'cookie', 'biscuit']],
  ['drink', ['بيبسي', 'كولا', 'غازي', 'غازية', 'عصير', 'شربت', 'سفن', 'ميراندا', 'طاقة', 'شاي بشكر', 'نسكافيه'], ['soda', 'cola', 'pepsi', 'juice', 'energy drink', 'soft drink', 'frappe', 'milkshake']],
  ['fruit', ['تفاح', 'موز', 'برتقال', 'فراوله', 'فراولة', 'رمان', 'عنب', 'بطيخ', 'رقي', 'تمر', 'فواكه', 'فاكهة'], ['apple', 'banana', 'orange', 'strawberr', 'berries', 'pomegranate', 'grape', 'melon', 'date', 'fruit']],
  ['fat', ['زيت', 'دهن', 'زبده', 'زبدة', 'جوز', 'لوز', 'فستق', 'مكسرات', 'افوكادو', 'أفوكادو', 'طحينه', 'طحينة', 'كيمر', 'قيمر'], ['oil', 'butter', 'nuts', 'almond', 'walnut', 'avocado', 'tahini', 'cream']],
  ['dairy', ['لبن', 'زبادي', 'جبن', 'حليب', 'لبنه', 'لبنة'], ['yogurt', 'yoghurt', 'cheese', 'milk', 'labneh']],
  ['water', ['مي', 'ماي', 'ماء'], ['water']],
];

const norm = (x: string) => x.toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي');

export function tagsOf(text: string): FoodTag[] {
  const n = ` ${norm(text)} `;
  const found = new Set<FoodTag>();
  for (const [tag, ar, en] of WORDS) if ([...ar, ...en].some(w => n.includes(norm(w)))) found.add(tag);
  return [...found];
}

export interface MealFeedback { good: Txt[]; wrong: Txt[]; add: Txt[]; less: Txt[]; summary: Txt }

/** honest, simple feedback on what she ate, by her diet type */
export function mealFeedback(tags: FoodTag[], diet: DietType): MealFeedback {
  const has = (x: FoodTag) => tags.includes(x);
  const good: Txt[] = [], wrong: Txt[] = [], add: Txt[] = [], less: Txt[] = [];
  if (has('protein') || has('dairy')) good.push(t('بيها بروتين، ممتاز يشبعج ويحافظ على عضلاتج', 'It has protein: it keeps you full and protects your muscles'));
  if (has('veg')) good.push(t('حلو انو بيها خضار، أليافها تفيدج', 'Nice that it has vegetables, the fibre helps'));
  if (has('water')) good.push(t('عاشت ايدج على المي 💧', 'Well done on the water 💧'));
  if (has('fried')) { wrong.push(t('المقلي يضاعف السعرات بدون ما تحسين', 'Fried food doubles the calories without you noticing')); less.push(t('بدّلي المقلي بمشوي أو بالفرن (إير فراير)', 'Swap fried for grilled or air-fried')); }
  if (has('sugar')) { wrong.push(t('الحلويات ترفع السكر بسرعة وترجعج جوعانة', 'Sweets spike your sugar and leave you hungry again')); less.push(t('خليها قطعة صغيرة، مرة بالأسبوع، بعد الأكل مو بين الوجبات', 'Keep it a small piece, once a week, after a meal not between')); }
  if (has('drink')) { wrong.push(t('المشروبات الغازية والعصائر بيها سكر هواية', 'Soft drinks and juices are full of sugar')); less.push(t('بدليها بمي، أو مي بليمون ونعناع', 'Swap for water, or water with lemon and mint')); }
  if (!has('protein') && !has('dairy')) add.push(t('زيدي بروتين: بيض، دجاج، سمك، لبن أو زبادي', 'Add protein: eggs, chicken, fish, yogurt'));
  if (!has('veg') && diet !== 'carnivore') add.push(t('زيدي صحن سلطة أو خضار، يملي معدتج بسعرات قليلة', 'Add a salad or vegetables: they fill you up for few calories'));
  if (diet === 'keto') {
    if (has('carb')) { wrong.push(t('انتِ على كيتو: التمن والخبز والبطاطا تطلعج من الكيتوزس', 'You’re on keto: rice, bread and potatoes knock you out of ketosis')); less.push(t('بدّلي النشويات بقرنابيط أو خضار ورقية', 'Swap starches for cauliflower or leafy greens')); }
    if (has('fruit')) less.push(t('الفواكه بالكيتو قليلة جداً: توت بس وبكمية صغيرة', 'Fruit on keto is very limited: a few berries only'));
    if (!has('fat') && has('protein')) add.push(t('بالكيتو تحتاجين دهون صحية: زيت زيتون، أفوكادو، مكسرات', 'Keto needs healthy fats: olive oil, avocado, nuts'));
  } else if (diet === 'carnivore') {
    if (has('carb') || has('fruit') || has('sugar')) { wrong.push(t('انتِ على كارنيفور: النشويات والفواكه مو من النظام', 'You’re on carnivore: starches and fruit aren’t part of it')); less.push(t('بدليها لحم أو بيض أو سمك', 'Swap them for meat, eggs or fish')); }
    if (!has('protein')) add.push(t('بالكارنيفور كل وجبة لازم بيها لحم أو سمك أو بيض', 'On carnivore every meal needs meat, fish or eggs'));
  } else if (diet === 'carbcycle') {
    if (has('carb')) less.push(t('النشويات خليها لأيام النشويات العالية، وبالأيام القليلة ربع صحن بس', 'Save starches for your high-carb days; on low days keep them to a quarter plate'));
  } else if (diet === 'lowcarb') {
    if (has('carb')) less.push(t('النشويات خليها ربع الصحن بس (مثلاً ٣ ملاعق تمن)', 'Keep starches to a quarter of the plate (about 3 spoons of rice)'));
  } else if (has('carb') && !has('veg')) {
    less.push(t('خلي النشويات ربع الصحن، والنص خضار', 'Make starches a quarter of the plate and half of it vegetables'));
  }
  if (has('fat') && diet !== 'keto' && diet !== 'carnivore') less.push(t('الزيت والمكسرات صحية بس سعراتها عالية: ملعقة أو حفنة صغيرة تكفي', 'Oil and nuts are healthy but calorie-dense: a spoon or a small handful is enough'));

  const score = good.length - wrong.length;
  const summary = score >= 1 && !wrong.length
    ? t('وجبة حلوة ومتوازنة 👌', 'A lovely, balanced meal 👌')
    : wrong.length >= 2
      ? t('هالوجبة تحتاج تعديل، بس مو مشكلة، نتعلم سوا', 'This meal needs some changes, no problem, we learn together')
      : t('مو بطالة، بس نكدر نحسنها شوية', 'Not bad, but we can make it a bit better');
  return { good, wrong, add, less, summary };
}

/** what the coach answers to a free message */
export function replyTo(text: string): 'done' | 'missed' | 'food' | 'hungry' | 'tired' | 'other' {
  const n = norm(text);
  if (/(ما سويت|ماسويت|ما لعبت|ما تمرنت|كسلت|كسلانه|كسلانة|كسلان|didn.?t|skipped|missed|lazy)/.test(n)) return 'missed';
  if (/(سويت|خلصت|تمرنت|لعبت|مشيت|done|finished|worked out|did my)/.test(n)) return 'done';
  if (/(جوعانه|جوعانة|جوعان|hungry|craving|اشتهي)/.test(n)) return 'hungry';
  if (/(تعبانه|تعبانة|تعبان|تعبت|tired|exhausted|sore|توجعني|يوجعني)/.test(n)) return 'tired';
  if (tagsOf(text).length) return 'food';
  return 'other';
}

export const HUNGRY: Txt[] = [
  t('اشربي كلاص مي أول، أحياناً العطش يبين جوع. إذا بعدج جوعانة: زبادي أو خيار أو بيضة مسلوقة', 'Drink a glass of water first; thirst can feel like hunger. Still hungry? Yogurt, cucumber or a boiled egg'),
  t('الجوع الحقيقي يتحمل أي أكل صحي. إذا تشتهين حلو بس، هذا ملل مو جوع 😉', 'Real hunger accepts any healthy food. If you only crave sweets, that’s boredom, not hunger 😉'),
];
export const TIRED: Txt[] = [
  t('التعب الخفيف طبيعي. اليوم سوي تمارين الإطالة وامشي هادئ، ونامي ٧-٨ ساعات', 'Mild tiredness is normal. Today do the stretches and an easy walk, and sleep 7–8 hours'),
  t('إذا الوجع حاد أو بالمفصل، وكّفي التمرين وراجعي طبيبج. الألم العضلي الخفيف يروح بيومين', 'If the pain is sharp or in a joint, stop and see your doctor. Mild muscle soreness goes in two days'),
];
export const OTHER: Txt[] = [
  t('أني وياج 💜 دزيلي صورة أكلتج أو كوليلي سويتي تمارينج لو لا', 'I’m with you 💜 send me a photo of your meal, or tell me whether you did your workout'),
  t('احجيلي شنو اكلتي اليوم، وأكلج شنو الزين وشنو تحتاجين تغيرين', 'Tell me what you ate today and I’ll tell you what’s good and what to change'),
];
