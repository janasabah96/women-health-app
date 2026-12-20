// Medical reference library for Ask Me. References stay internal (never shown to users).
/* eslint-disable */
// Medical reference library for «اسأليني».
// Two modes: preg (during pregnancy, answers follow the pregnancy week) and post (after birth: the mother, and the baby by age in days).
// Topic: keywords that open it, the first node, and the internal references (for the medical reviewer only, never shown).
// Nodes:  q = follow-up question [label, next];  w = route by pregnancy week [[max week, next], ...];
//         d = route by baby age in days [[max days, next], ...];  otherwise an answer card with a level.
// Levels: 0 green (mild), 1 orange (needs follow-up), 2 red (needs a prompt visit).
// Rules: gentle wording; no medicines, doses or prescriptions: treatment is always the specialist's decision.
import { PF_NODES, PF_TOPICS } from './pregFood';
import { PT_NODES, PT_TOPICS } from './pregTopics';
import { PT2_INFO, PT2_KEYWORDS, PT2_NODES, PT2_TOPICS } from './pregTopics2';
import { BF_NODES, BF_TOPICS } from './postBF';

export const LIBRARY: any = {
  disclaimer: 'هذه النصائح والإرشادات لا تغني عن الفحص الدوري ومراجعة الطبيبة المختصة.',

  topics: [
    // ===================== أثناء الحمل =====================
    { mode: 'preg', id: 'keto', name: 'دايت الكيتو', start: 'keto_preg',
      k: ['كيتو', 'كيتوجينك', 'كيتونيه', 'keto'],
      refs: ['NASEM DRI: carbohydrate RDA in pregnancy 175 g/day', 'Desrosiers TA et al. Low carbohydrate diets and neural tube defects. Birth Defects Res 2018', 'ACOG Committee Opinion 548'] },
    { mode: 'preg', id: 'smoke', name: 'التدخين', start: 'smoke_preg',
      k: ['تدخين', 'ادخن', 'يدخن', 'تدخن', 'مدخن', 'دخان', 'مدخنه', 'سكاير', 'سكائر', 'جكاير', 'جگاير', 'سيجاره', 'سجاير', 'ارگيله', 'اركيله', 'نركيله', 'شيشه', 'فيب', 'نيكوتين'],
      refs: ['WHO recommendations for the prevention and management of tobacco use and second-hand smoke exposure in pregnancy (2013)', 'NICE NG209 Tobacco: preventing uptake, promoting quitting (2021)', 'ACOG Committee Opinion 807 (2020)'] },
    { mode: 'preg', id: 'diet', name: 'دايت السعرات والرجيم', start: 'diet_preg',
      k: ['رجيم', 'ريجيم', 'دايت', 'سعرات', 'انحف', 'اخس', 'تنحيف', 'حميه', 'انزل وزن', 'انزل وزني', 'اقلل اكل'],
      refs: ['NASEM: Weight Gain During Pregnancy (2009)', 'ACOG Committee Opinion 548', 'NICE PH27 Weight management before, during and after pregnancy'] },
    { mode: 'preg', id: 'crave', name: 'الوحام', start: 'wh1',
      k: ['وحام', 'وحم', 'متوحمه', 'اتوحم', 'اشتهي', 'اشتهاء', 'نفور', 'طين', 'ثلج'],
      refs: ['NHS: Food cravings in pregnancy', 'ACOG FAQ: Nutrition during pregnancy', 'Fawcett EJ et al. Pica in pregnancy, meta-analysis. Int J Gynaecol Obstet 2016'] },
    { mode: 'preg', id: 'pray', name: 'الدوخة بالصلاة أو بعد السجود', start: 'pr1',
      k: ['صلاه', 'اصلي', 'سجود', 'اسجد', 'ركوع', 'اركع', 'السجده'],
      refs: ['NHS: Feeling faint in pregnancy', 'NICE NG201 Antenatal care (2021)'] },
    { mode: 'preg', id: 'palp', name: 'الخفقان', start: 'palp1',
      k: ['خفقان', 'ضربات قلبي', 'دقات قلبي', 'قلبي يدك', 'قلبي يدق', 'قلبي سريع', 'نبضي سريع', 'تسارع نبض', 'تسارع ضربات', 'تسارع القلب'],
      refs: ['ACOG Practice Bulletin 212 Pregnancy and heart disease (2019)', 'NHS: Heart palpitations', 'Physiology: plasma volume rises ~40–50% in pregnancy'] },
    { mode: 'preg', id: 'anemia', name: 'فقر الدم', start: 'anemia1',
      k: ['فقر الدم', 'فقر دم', 'فقر', 'انيميا', 'حديد', 'هيموغلوبين', 'الهيموغلوبين', 'خضاب', 'شحوب', 'شاحبه'],
      refs: ['BSH: UK guidelines on the management of iron deficiency in pregnancy (Pavord et al., 2020)', 'WHO: Antenatal care for a positive pregnancy experience (2016)', 'NICE NG201 Antenatal care (2021)', 'NHS: Foods to avoid in pregnancy (liver)'] },
    { mode: 'preg', id: 'scar', name: 'ألم مكان العملية السابقة', start: 'scar1',
      k: ['مكان العمليه', 'العمليه', 'عمليه', 'قيصريه', 'قيصري', 'الجرح', 'جرح', 'الخياطه', 'خياطه', 'الندبه', 'ندبه'],
      refs: ['RCOG GTG 45: Birth after previous caesarean birth (2015)', 'NICE NG192 Caesarean birth (2021, updated 2024)'] },
    { mode: 'preg', id: 'pressure', name: 'الضغط على الحوض قريب الولادة', start: 'press1',
      test: (t: string) => /(ضغط|ثقل|نازل|نزل)/.test(t) && /(حوض|تحت|مهبل|الطفل|راس)/.test(t),
      k: ['ثقل بالحوض', 'ضغط على الحوض', 'ضغط بالحوض', 'الطفل نازل', 'نزل الطفل'],
      refs: ['NICE NG235 Intrapartum care (2023)', 'NICE NG25 Preterm labour and birth (2015, updated 2022)', 'NHS: Signs that labour has begun'] },
    { mode: 'preg', id: 'vision', name: 'غواش العين', start: 'vis1',
      k: ['غواش', 'غباش', 'زغلله', 'زغلل', 'ضباب', 'نظري', 'النظر', 'عيوني', 'عيني', 'رؤيه', 'ما اشوف', 'اضواء', 'نجوم'],
      refs: ['NICE NG133 Hypertension in pregnancy (2019, updated 2023)', 'NICE NG3 Diabetes in pregnancy (2015, updated 2020)', 'ACOG Practice Bulletin 222 (2020)'] },
    { mode: 'preg', id: 'head', name: 'الصداع', start: 'head1',
      k: ['صداع', 'راسي', 'الراس', 'شقيقه'],
      refs: ['NICE NG133 Hypertension in pregnancy (2019, updated 2023)', 'NICE CG150 Headaches in over 12s (2012, updated 2021)'] },
    { mode: 'preg', id: 'bleed', name: 'النزف', start: 'bleed1',
      k: ['نزيف', 'نزف', 'دم', 'تبقيع', 'تنقيط', 'نقاط دم'],
      refs: ['RCOG GTG 63 Antepartum haemorrhage (2011)', 'NICE NG126 Ectopic pregnancy and miscarriage (2019, updated 2023)', 'NHS: Vaginal bleeding in pregnancy'] },
    { mode: 'preg', id: 'move', name: 'قلة حركة الطفل', start: 'move1',
      k: ['حركه', 'حركته', 'يتحرك', 'ما يتحرك', 'ركلات', 'ركل', 'رفس', 'يرفس', 'تحركات'],
      refs: ['RCOG GTG 57 Reduced fetal movements (2011)', 'NHS England Saving Babies\' Lives Care Bundle v3 (2023)', 'NHS: Your baby\'s movements'] },
    { mode: 'preg', id: 'water', name: 'نزول ماء', start: 'dis_water',
      k: ['ماء ينزل', 'ماي ينزل', 'مي ينزل', 'نزل ماي', 'نزل ماء', 'نزل مي', 'كيس الماء', 'كيس الماي', 'ماء الراس'],
      refs: ['NICE NG207 Inducing labour (2021)', 'NICE NG25 Preterm labour and birth (2015, updated 2022)'] },
    { mode: 'preg', id: 'discharge', name: 'الإفرازات النسائية', start: 'dis1',
      k: ['افرازات', 'افراز', 'سيلان', 'مهبل', 'المهبل', 'ريحه كريهه', 'رائحه'],
      refs: ['NICE NG201 Antenatal care (2021)', 'BASHH: Vulvovaginal candidiasis (2019)', 'BASHH: Bacterial vaginosis (2012)', 'BASHH: Trichomonas vaginalis (2021)', 'NICE NG207 Inducing labour (2021)'] },
    { mode: 'preg', id: 'itch', name: 'الحكة', start: 'itch1',
      k: ['حكه', 'حكاك', 'يحكني', 'تحكني', 'تحكك', 'اتحكك', 'حكيت'],
      refs: ['RCOG GTG 43 Intrahepatic cholestasis of pregnancy (2022)', 'NICE CG188 Gallstone disease (2014)', 'DermNet: Polymorphic eruption of pregnancy', 'BAD: Pemphigoid gestationis'] },
    { mode: 'preg', id: 'stretch', name: 'علامات التمدد', start: 'str1',
      k: ['تمدد', 'التمدد', 'تشققات', 'تشقق', 'خطوط', 'سترتش'],
      refs: ['Cochrane: Topical preparations for preventing stretch marks in pregnancy (Brennan 2012)', 'NHS: Stretch marks', 'IOM: Weight gain during pregnancy (2009)'] },
    { mode: 'preg', id: 'nausea', name: 'الغثيان والترجيع', start: 'nau0',
      k: ['غثيان', 'ترجيع', 'استفراغ', 'تقيؤ', 'لوعه', 'اطرش', 'اطلع'],
      refs: ['RCOG GTG 69 Nausea and vomiting of pregnancy and hyperemesis gravidarum (2016, updated 2024)', 'NICE NG201 Antenatal care (2021)'] },
    { mode: 'preg', id: 'urine', name: 'التبول والتهاب المجاري', start: 'uri1',
      k: ['تبول', 'بول', 'التهاب مجاري', 'مجاري', 'حرقه بول', 'اتبول', 'الحمام كثير'],
      refs: ['NICE NG109 Urinary tract infection (lower) (2018)', 'NICE NG111 Pyelonephritis (2018)', 'NICE NG201 Antenatal care (2021)'] },
    { mode: 'preg', id: 'heartburn', name: 'الحموضة', start: 'hb0',
      k: ['حموضه', 'حرقه بالمعده', 'حرقه بصدري', 'ارتجاع', 'حرقه', 'حرگه'],
      refs: ['NICE NG201 Antenatal care (2021)', 'NICE NG133 (epigastric pain as a pre-eclampsia symptom)'] },
    { mode: 'preg', id: 'cramp', name: 'شد عضلات الرجل والدوالي', start: 'cr1',
      k: ['شد عضلي', 'شد بالرجل', 'شد برجلي', 'تشنج', 'شده', 'دوالي', 'عروق', 'ساقي', 'سماني'],
      refs: ['NICE NG201 Antenatal care (2021)', 'RCOG GTG 37a Reducing the risk of venous thromboembolism (2015)', 'NHS: Leg cramps in pregnancy'] },
    { mode: 'preg', id: 'swell', name: 'التورّم', start: 'sw1',
      k: ['تورم', 'انتفاخ', 'منتفخ', 'متورم', 'وارم', 'ورم', 'رجلي', 'قدمي'],
      refs: ['NICE NG133 Hypertension in pregnancy (2019, updated 2023)', 'RCOG GTG 37a/37b Venous thromboembolism (2015)', 'NHS: Swollen ankles, feet and fingers in pregnancy'] },
    { mode: 'preg', id: 'const', name: 'الإمساك والبواسير', start: 'con1',
      k: ['امساك', 'قبض', 'بواسير', 'بواسير', 'الخروج صعب', 'ما اطلع'],
      refs: ['NICE NG201 Antenatal care (2021)', 'NHS: Piles (haemorrhoids) in pregnancy'] },
    { mode: 'preg', id: 'back', name: 'ألم الظهر', start: 'back1',
      k: ['ظهر', 'ظهري', 'عرق النسا', 'اسفل الظهر'],
      refs: ['NICE NG201 Antenatal care (2021)', 'NHS: Back pain in pregnancy'] },
    { mode: 'preg', id: 'dizzy', name: 'الدوخة والإغماء', start: 'dz1',
      k: ['دوخه', 'دايخه', 'ادوخ', 'اغماء', 'اغمى', 'دوار', 'يدور راسي'],
      refs: ['NICE NG201 Antenatal care (2021)', 'NHS: Feeling faint in pregnancy'] },
    { mode: 'preg', id: 'breath', name: 'ضيق النفس', start: 'br1',
      k: ['ضيق نفس', 'ضيقه نفس', 'تنفس', 'اتنفس', 'الهث', 'لهاث', 'خنكه', 'مخنوكه', 'انخنق', 'اختناق', 'نهجان', 'تسارع النفس', 'تسارع نفس', 'نفسي سريع', 'سرعه التنفس'],
      refs: ['RCOG GTG 37b Thromboembolic disease: acute management (2015)', 'NHS: Breathlessness in pregnancy'] },
    { mode: 'preg', id: 'fever', name: 'الحرارة', start: 'fv1',
      k: ['حراره', 'حمى', 'سخونه', 'رجفه', 'مسخنه'],
      refs: ['RCOG GTG 64a Bacterial sepsis in pregnancy (2012)', 'NICE NG51 Sepsis (2016, updated 2024)'] },
    { mode: 'preg', id: 'sleep', name: 'النوم والأرق', start: 'sl1',
      k: ['نوم', 'انام', 'ارق', 'نومه', 'وضعيه النوم', 'وضعيه'],
      refs: ['NHS: Sleep and tiredness in pregnancy', 'Tommy\'s / NHS England Saving Babies\' Lives v3: going to sleep on side from 28 weeks'] },
    { mode: 'preg', id: 'skin', name: 'تصبّغ الجلد والكلف', start: 'sk1',
      k: ['كلف', 'تصبغ', 'بقع', 'خط اسود', 'اسمرار', 'غمق جلدي'],
      refs: ['NHS: Skin changes in pregnancy', 'DermNet: Melasma'] },
    { mode: 'preg', id: 'nose', name: 'نزيف الأنف واللثة', start: 'ns1',
      k: ['خشمي', 'الخشم', 'انفي', 'رعاف', 'لثه', 'اللثه', 'سناني'],
      refs: ['NHS: Nosebleeds / Teeth and gums in pregnancy'] },
    { mode: 'preg', id: 'hand', name: 'تنميل اليدين', start: 'hd1',
      k: ['تنميل', 'خدر', 'نمنمه', 'ايدي', 'اصابعي', 'رسغ'],
      refs: ['NHS: Carpal tunnel syndrome (pregnancy)'] },
    { mode: 'preg', id: 'tired', name: 'التعب', start: 'tr1',
      k: ['تعب', 'تعبانه', 'ارهاق', 'خموله', 'نعسانه'],
      refs: ['NHS: Tiredness in pregnancy', 'BSH iron deficiency in pregnancy (2020)'] },
    { mode: 'preg', id: 'pelvic', name: 'ألم الحوض والبطن', start: 'pel1',
      k: ['الحوض', 'حوض', 'العانه', 'عانه', 'اسفل البطن', 'اسفل بطني', 'مغص', 'تقلصات', 'طلق', 'الم', 'وجع', 'بطني'],
      refs: ['RCOG: Pelvic girdle pain and pregnancy (2015)', 'NICE NG201 Antenatal care (2021)', 'NICE NG25 Preterm labour and birth (2015, updated 2022)'] },

    // ===================== بعد الولادة: الطفل =====================
    { mode: 'post', id: 'keto_post', name: 'دايت الكيتو والرضاعة', start: 'keto_post',
      k: ['كيتو', 'كيتوجينك', 'كيتونيه', 'keto'],
      refs: ['Case reports: lactation ketoacidosis with low-carbohydrate diets (e.g. Al Alawi AM et al. Case Rep Endocrinol 2020)', 'NASEM DRI: carbohydrate RDA in lactation 210 g/day'] },
    { mode: 'post', id: 'smoke_post', name: 'التدخين والرضاعة', start: 'smoke_post',
      k: ['تدخين', 'ادخن', 'يدخن', 'تدخن', 'مدخن', 'دخان', 'مدخنه', 'سكاير', 'سكائر', 'جكاير', 'جگاير', 'سيجاره', 'سجاير', 'ارگيله', 'اركيله', 'نركيله', 'شيشه', 'فيب', 'نيكوتين'],
      refs: ['CDC: Breastfeeding and tobacco and e-cigarettes', 'AAP Safe sleep policy (2022)', 'NICE NG209 (2021)'] },
    { mode: 'post', id: 'diet_post', name: 'الرجيم بعد الولادة', start: 'diet_post',
      k: ['رجيم', 'ريجيم', 'دايت', 'سعرات', 'انحف', 'اخس', 'تنحيف', 'حميه', 'انزل وزن', 'انزل وزني', 'اقلل اكل'],
      refs: ['ACOG Committee Opinion 736 Optimizing postpartum care (2018)', 'Academy of Nutrition and Dietetics: breastfeeding and weight loss', 'NICE PH27'] },
    { mode: 'post', id: 'pray_post', name: 'الدوخة بالصلاة أو بعد السجود', start: 'pr1',
      k: ['صلاه', 'اصلي', 'سجود', 'اسجد', 'ركوع', 'اركع', 'السجده'],
      refs: ['NICE NG194 Postnatal care (2021)'] },
    { mode: 'post', id: 'm_wound', name: 'علامات التهاب الجرح والسوائل', start: 'wi1',
      test: (t: string) => /(جرح|خياطه|القيصريه|العجان|القص)/.test(t) && /(التهاب|سائل|افراز|قيح|احمر|ريحه|انفتح|مفتوح|حار|ورم)/.test(t),
      k: ['التهاب الجرح', 'قيح', 'صديد'],
      refs: ['NICE NG125 Surgical site infections (2019, updated 2020)', 'NICE NG194 Postnatal care (2021)', 'RCOG GTG 23 Management of third- and fourth-degree perineal tears (2015)'] },
    { mode: 'post', id: 'm_breast', name: 'ألم الثدي واحتقانه', start: 'bre1',
      k: ['ثدي', 'الثدي', 'ثديي', 'صدري متحجر', 'تحجر', 'احتقان', 'متورم صدري'],
      refs: ['NICE CKS Mastitis and breast abscess (2023)', 'ABM Clinical Protocol #36: The mastitis spectrum (2022)', 'UNICEF UK Baby Friendly Initiative'] },
    { mode: 'post', id: 'b_cord', name: 'العناية بسرّة الطفل', start: 'cord1',
      k: ['سره', 'السره', 'سرته', 'سرتها', 'الحبل السري', 'صره', 'الصره', 'صرته'],
      refs: ['WHO: Recommendations on postnatal care of the mother and newborn (2022): dry cord care', 'NICE NG194 Postnatal care (2021)', 'AAP: Umbilical cord care'] },
    { mode: 'post', id: 'b_stool', name: 'لون خروج الطفل', start: 'st1',
      k: ['خروجه', 'خروج', 'براز', 'برازه', 'كاكا', 'لون الخروج', 'حفاضه وسخه', 'اسهال'],
      test: (t: string) => /(خروج|براز|كاكا)/.test(t) && !/(ما طلع|ما يطلع|يومين|ايام|امساك)/.test(t),
      refs: ['NICE NG194 Postnatal care (2021)', 'NHS: Baby poo – what\'s normal', 'Yellow Alert / Children\'s Liver Disease Foundation stool colour chart', 'NICE NG98 Jaundice in newborn babies (2010, updated 2023)'] },
    { mode: 'post', id: 'b_constip', name: 'الطفل ما خرج', start: 'bc1',
      test: (t: string) => /(ما طلع|ما يطلع|ما سوى|ما يسوي|ما خرج|امساك|قبض)/.test(t) && /(بطن|خروج|براز|كاكا|طفل|امساك|قبض|يومين|ايام)/.test(t),
      k: ['امساك', 'ما طلعت بطنه', 'ما طلع خروجه'],
      refs: ['NICE CG99 Constipation in children and young people (2010, updated 2017)', 'NICE NG194 Postnatal care (2021)', 'NHS: Constipation in babies'] },
    { mode: 'post', id: 'b_vomit', name: 'ترجيع الطفل', start: 'bv1',
      k: ['ترجيع', 'يرجع', 'استفراغ', 'يستفرغ', 'يطلع الحليب', 'قلس', 'يقلس', 'ترجع'],
      refs: ['NICE NG1 Gastro-oesophageal reflux disease in children (2015, updated 2019)', 'NICE NG143 Fever in under 5s (2019, updated 2021)', 'NHS: Reflux in babies'] },
    { mode: 'post', id: 'b_colic', name: 'المغص والغازات', start: 'col1',
      k: ['مغص', 'غازات', 'غازه', 'يبكي', 'يصيح', 'بكاء', 'نفخه'],
      refs: ['NICE CKS Infantile colic (2023)', 'NHS: Colic', 'WHO: Exclusive breastfeeding to 6 months (no water or herbal drinks)'] },
    { mode: 'post', id: 'b_urine', name: 'إدرار الطفل', start: 'ur1',
      k: ['ادرار', 'ادراره', 'بول', 'بوله', 'يبول', 'يبوّل', 'حفاظات مبلله', 'تبول'],
      refs: ['UNICEF UK Baby Friendly Initiative: Breastfeeding assessment tool', 'NICE NG194 Postnatal care (2021)', 'NHS: Signs your baby is getting enough milk'] },
    { mode: 'post', id: 'b_full', name: 'شبع الطفل', start: 'full1',
      k: ['يشبع', 'شبعان', 'جوعان', 'ما يشبع', 'حليبي قليل', 'حليبي ما يكفي', 'يكفيه', 'حليب'],
      refs: ['UNICEF UK Baby Friendly Initiative', 'NICE NG194 Postnatal care (2021)', 'WHO/UNICEF: Ten steps to successful breastfeeding (2018)'] },
    { mode: 'post', id: 'b_latch', name: 'الالتقام الصحيح', start: 'lat1',
      k: ['يرضع', 'رضاعه', 'الرضاعه', 'صدري', 'التقام', 'يلقم', 'ما ياخذ', 'الحلمه', 'حلمتي', 'تشققات'],
      refs: ['UNICEF UK Baby Friendly Initiative: Positioning and attachment', 'WHO: Infant and young child feeding counselling (2018)', 'NICE NG194 Postnatal care (2021)'] },
    { mode: 'post', id: 'b_sleep', name: 'نوم الطفل', start: 'bs1',
      k: ['ينام', 'نومه', 'نوم', 'يسهر', 'يصحى', 'ما ينام', 'سهران'],
      refs: ['NHS: Helping your baby to sleep', 'The Lullaby Trust: Safer sleep for babies', 'AAP: Safe sleep (2022)'] },
    { mode: 'post', id: 'b_rash', name: 'طفح الحفاظ', start: 'nr1',
      k: ['طفح', 'التهاب الحفاظ', 'احمرار الحفاظ', 'تسلخ', 'تسلخات', 'سلخ', 'حبوب الحفاظ', 'محمر'],
      refs: ['NICE CKS Nappy rash (2022)', 'NHS: Nappy rash'] },
    { mode: 'post', id: 'b_jaundice', name: 'صفار الطفل', start: 'jd1',
      k: ['صفار', 'مصفر', 'اصفر', 'اصفرار', 'ابو صفار', 'يرقان'],
      refs: ['NICE NG98 Jaundice in newborn babies under 28 days (2010, updated 2023)', 'Children\'s Liver Disease Foundation: Yellow Alert'] },

    // ===================== بعد الولادة: الأم =====================
    // ----- جديد: منع الحمل بعد الولادة والرضاعة -----
    { mode: 'post', id: 'm_contra', name: 'منع الحمل بعد الولادة والرضاعة', start: 'ct1',
      pri: ['منع الحمل', 'لمنع الحمل', 'منع حمل', 'لمنع حمل', 'مانع حمل', 'موانع', 'وسائل منع', 'لولب', 'اللولب', 'غرسه', 'حبوب منع', 'ابره منع', 'حقنه منع'],
      k: ['منع الحمل', 'لمنع الحمل', 'منع حمل', 'لمنع حمل', 'وسائل منع', 'مانع حمل', 'موانع', 'لولب', 'اللولب', 'غرسه', 'زرعه', 'عازل', 'واقي', 'حبوب منع', 'ابره منع', 'حقنه منع', 'ما احمل', 'لا احمل', 'احمل مره', 'حمل جديد', 'تبويض'],
      refs: ['WHO Medical eligibility criteria for contraceptive use, 5th ed. (2015) and Family Planning: A Global Handbook (2022)', 'UKMEC (FSRH, 2016, amended 2019)', 'FSRH Clinical Guideline: Contraception After Pregnancy (2017, amended 2020)', 'CDC US MEC (2024) and Trussell J, Contraceptive failure in the United States (typical-use first-year rates)'] },
    { mode: 'post', id: 'm_cs', name: 'العناية بجرح القيصرية', start: 'cs1',
      k: ['قيصريه', 'القيصريه', 'جرح العمليه', 'جرح القيصريه', 'العمليه'],
      refs: ['NICE NG192 Caesarean birth (2021, updated 2024)', 'NICE NG125 Surgical site infections (2019)', 'RCOG patient info: Recovering well from a caesarean section'] },
    { mode: 'post', id: 'm_peri', name: 'العناية بجرح قص العجان', start: 'pe1',
      k: ['العجان', 'عجان', 'قص', 'الخياطه تحت', 'خياطه', 'الشق', 'تمزق'],
      refs: ['RCOG patient info: Perineal tears and episiotomies in childbirth (2016)', 'NICE NG194 Postnatal care (2021)'] },
    { mode: 'post', id: 'm_lochia', name: 'النفاس والنزف بعد الولادة', start: 'lo1',
      k: ['نفاس', 'النفاس', 'نزيف', 'نزف', 'دم', 'كتل', 'الدوره'],
      refs: ['NICE NG194 Postnatal care (2021)', 'RCOG GTG 52 Postpartum haemorrhage (2016)', 'WHO postnatal care recommendations (2022)'] },
    // ----- جديد: الارتباط بالطفل، الإرهاق، وصورة الجسد -----
    { mode: 'post', id: 'm_bond', name: 'الارتباط بالطفل والإرهاق وصورة الجسد', start: 'bd1',
      pri: ['ذنب', 'بالذنب', 'ام سيئه', 'ام فاشله', 'مقصره', 'المرايه', 'مرايه', 'ما احس بحب', 'الحب الفوري', 'ارتباط'],
      k: ['ذنب', 'مذنبه', 'ام سيئه', 'ام فاشله', 'ما احس بحب', 'ما حبيته', 'ما احبه', 'ارتباط', 'تعلق', 'مقصره', 'تقصير', 'مرايه', 'المرايه', 'شكلي', 'جسمي تغير', 'كرشي', 'منهكه', 'ارهاق', 'مرهقه'],
      refs: ['NICE NG194 Postnatal care (2021): emotional attachment and wellbeing', 'NHS: Bonding with your baby', 'WHO recommendations on maternal and newborn care for a positive postnatal experience (2022)'] },
    // ----- جديد: العلاقة الزوجية والدعم الأسري -----
    { mode: 'post', id: 'm_couple', name: 'العلاقة الزوجية والدعم بعد الولادة', start: 'cp1',
      pri: ['العلاقه الزوجيه', 'علاقه زوجيه', 'جماع', 'بعيده عنه'],
      k: ['زوجي', 'الزوج', 'رجلي', 'العلاقه الزوجيه', 'علاقه زوجيه', 'العلاقه', 'جماع', 'رغبه', 'بعيده عنه', 'ما الي خلك', 'ما الي خلگ'],
      refs: ['NICE NG194 Postnatal care (2021): resuming sexual activity, dyspareunia, partner support', 'NHS: Sex and contraception after birth', 'WHO postnatal care recommendations (2022)'] },
    { mode: 'post', id: 'm_mood', name: 'المزاج بعد الولادة', start: 'md1',
      pri: ['اكتئاب', 'مكتئبه', 'كابه', 'وسواس', 'افكار', 'هلوسه', 'اوهام', 'مساعده عاجله', 'المساعده الطبيه العاجله', 'طوارئ نفسيه'],
      k: ['حزن', 'حزينه', 'ابكي', 'مكتئبه', 'اكتئاب', 'قلق', 'خايفه', 'متضايقه', 'مزاجي', 'وحده', 'كابه', 'افكار', 'وسواس', 'مخيفه', 'اوهام', 'هلوسه', 'ما انام', 'توتر', 'متوتره', 'طوارئ'],
      refs: ['NICE CG192 Antenatal and postnatal mental health (2014, updated 2020)', 'RCOG/RCPsych: Postpartum psychosis; Perinatal OCD (Maternal Mental Health Alliance)', 'NICE CG192 Antenatal and postnatal mental health (2014, updated 2020)', 'NHS: Baby blues and postnatal depression'] },
    { mode: 'post', id: 'fever_who', name: 'الحرارة', start: 'fw1',
      k: ['حراره', 'حمى', 'سخونه', 'مسخن', 'رجفه'],
      refs: ['NICE NG143 Fever in under 5s (2019, updated 2021)', 'NICE NG194 Postnatal care (2021)', 'RCOG GTG 64b Bacterial sepsis following pregnancy (2012)'] }
  ],

  nodes: {
    // ---------- فقر الدم ----------
    anemia1: { q: 1, bold: 'شنو تحبين نعرف عن فقر الدم؟', opts: [['عندي تعب أو دوخة أو خفقان أو شحوب', 'anemia_sym'], ['أريد نصائح أكل يرفع الحديد', 'anemia_food'], ['ضيق نفس شديد أو إغماء', 'anemia_red']] },
    anemia_sym: { level: 1, title: 'ممكن تكون علامات فقر دم', body: 'فقر الدم شائع بالحمل لأن حاجة الجسم للحديد تزيد، خصوصاً بالثلث الثاني والثالث.', causes: 'نقص الحديد (الأكثر شيوعاً)، أو نقص فيتامين B12 أو الفوليك.', advice: 'اطلبي من طبيبتكِ تحليل صورة دم كاملة (CBC). إذا تحتاجين علاج، الطبيبة هي اللي تحدده، فلا تبدئين أي مكمّل من نفسكِ. وبنفس الوقت ركّزي على أكل غني بالحديد.' },
    anemia_food: { level: 0, title: 'نصائح أكل ترفع الحديد', body: 'الحديد من اللحوم يمتصه الجسم أسهل، والحديد النباتي يمتص أكثر إذا أكلتيه ويه فيتامين C.', causes: 'مصادر الحديد: اللحم الأحمر، الدجاج، السمك، البيض، العدس، الحمص، الفاصوليا، السبانخ والورقيات، التمر والمشمش المجفف، والحبوب المدعّمة.', advice: 'كلي ويه الوجبة شي بيه فيتامين C (برتقال، ليمون، طماطة، فلفل). خلي الشاي والقهوة بعيد عن الأكل بساعة، والحليب والأجبان بعيد عن وجبة الحديد. تجنّبي الكبدة أثناء الحمل لأن بيها فيتامين A عالي.' },
    anemia_red: { level: 2, title: 'هاي الأعراض تحتاج فحص سريع', body: 'ضيق النفس الشديد أو الإغماء أو تسارع ضربات القلب وإنتِ مرتاحة يحتاج تقييم من الطبيبة اليوم.', causes: 'فقر دم شديد، أو سبب ثاني بالقلب أو الرئة لازم نطمئن منه.', advice: 'روحي للمستشفى ويه أحد من أهلكِ حتى يطمئنون عليكِ.' },

    // ---------- ألم مكان العملية السابقة ----------
    scar1: { q: 1, ask: 'سلامتكِ. ', bold: 'شكد شدة الألم بمكان العملية من 10؟', opts: [['خفيف (1–3): شد أو وخز يروح', 'scar_mild_q'], ['متوسط (4–6): يتكرر', 'scar_mid'], ['شديد (7–10) أو مستمر', 'scar_red']] },
    scar_mild_q: { q: 1, bold: 'هل معه شي من هذني: تقلصات منتظمة، نزيف، قلة حركة الطفل، أو احمرار وإفرازات من الجرح؟', opts: [['لا، بس الشد', 'scar_mild'], ['نعم', 'scar_red']] },
    scar_mild: { level: 0, title: 'شد بسيط بمكان العملية', body: 'الشد أو الوخز الخفيف بمكان القيصرية السابقة شائع ويه كبر الرحم وتمدّد الجلد.', causes: 'تمدّد أنسجة الندبة والأعصاب حولها.', advice: 'ارتاحي وغيّري وضعيتكِ، واذكري الألم بموعدكِ الجاي حتى تقيّم الطبيبة مكان العملية. إذا زادت شدته أو صار مستمر، راجعي.' },
    scar_mid: { level: 1, title: 'ألم متوسط يحتاج تقييم', body: 'الألم المتكرر بمكان القيصرية السابقة الأفضل تشوفه الطبيبة.', causes: 'غالباً شد الندبة، بس الطبيبة تحب تطمئن على مكان العملية بالرحم.', advice: 'راجعي طبيبتكِ خلال يوم، ولاحظي إذا صار معه تقلصات أو نزيف أو قلة حركة.' },
    scar_red: { level: 2, title: 'ألم شديد بمكان العملية يحتاج مراجعة سريعة', body: 'الألم الشديد أو المستمر بمكان القيصرية السابقة، خصوصاً ويه تقلصات أو نزيف أو قلة حركة الطفل، يحتاج تقييم اليوم.', causes: 'الطبيبة تحتاج تطمئن على سلامة مكان العملية بالرحم، أو تستبعد التهاب.', advice: 'روحي للمستشفى ويه أحد من أهلكِ، وخذي ملفكِ الطبي وتقرير العملية السابقة إذا عندكِ.' },

    // ---------- الضغط على الحوض ----------
    press1: { w: [[36, 'press_pre_q'], [99, 'press_term_q']] },
    press_pre_q: { q: 1, bold: 'هل معه شي من هذني: تقلصات منتظمة، ألم ظهر يجي ويروح، نزول ماء، نزيف، أو قلة حركة الطفل؟', opts: [['لا، بس ضغط أو ثقل', 'press_pre'], ['نعم', 'press_red_pre']] },
    press_term_q: { q: 1, bold: 'هل معه شي من هذني: تقلصات منتظمة، نزول ماء، نزيف، أو قلة حركة الطفل؟', opts: [['لا، بس ضغط أو ثقل', 'press_term'], ['نعم', 'press_red_term']] },
    press_pre: { level: 1, title: 'ضغط على الحوض قبل الأسبوع 37', body: 'بأسبوعكِ {w}، الضغط أو الثقل بالحوض الأفضل تشوفه الطبيبة حتى لو ما معه أعراض ثانية.', causes: 'غالباً ثقل الرحم وارتخاء الأربطة، والطبيبة تطمئن على عنق الرحم.', advice: 'ارتاحي واشربي ماي، وراجعي طبيبتكِ خلال يوم. إذا صار تقلصات منتظمة أو نزول ماء أو نزيف، روحي للمستشفى.' },
    press_term: { level: 0, title: 'نزول رأس الطفل للحوض', body: 'بأسبوعكِ {w}، الطفل ينزل للحوض استعداداً للولادة، فتحسّين بثقل تحت، وأحياناً تتنفسين أسهل.', causes: 'تثبّت رأس الطفل بالحوض، وارتخاء أربطة الحوض.', advice: 'ارتاحي على جنبكِ، تمشّي بهدوء، والدش الدافي يريح. تعرّفي على علامات الولادة: تقلصات منتظمة تقوى، نزول ماء، أو سدادة مخاطية بيها خيوط دم.' },
    press_red_pre: { level: 2, title: 'نحتاج نطمئن من الولادة المبكرة', body: 'بأسبوعكِ {w}، الضغط على الحوض ويه تقلصات أو نزول ماء أو نزيف يحتاج تقييم اليوم.', causes: 'الطبيبة تستبعد الولادة المبكرة أو نزول ماء الطفل.', advice: 'روحي لقسم الولادة ويه أحد من أهلكِ حتى يطمئنون عليكِ وعلى طفلكِ.' },
    press_red_term: { level: 2, title: 'ممكن تكون بداية الولادة', body: 'بأسبوعكِ {w}، الضغط ويه تقلصات منتظمة أو نزول ماء أو نزيف أو قلة حركة يعني وقت تروحين للمستشفى.', causes: 'بداية الولادة أو نزول ماء الطفل. النزيف وقلة الحركة يحتاجن فحص اليوم.', advice: 'روحي لقسم الولادة، وخذي ملفكِ الطبي وحقيبة الولادة.' },

    // ---------- غواش العين ----------
    vis1: { w: [[19, 'vis_early'], [99, 'vis_q']] },
    vis_q: { q: 1, bold: 'هل الغواش جديد ومفاجئ، أو معه صداع، أضواء أو نقاط تلمع، أو تورّم بالوجه أو اليدين؟', opts: [['نعم', 'vis_red'], ['لا', 'vis2']] },
    vis_early: { q: 1, bold: 'هل عندكِ سكري أو ضغط، أو الغواش مستمر وما يروح بالراحة؟', opts: [['نعم', 'vis_mid'], ['لا، خفيف ويجي ويه التعب', 'vis_mild']] },
    vis2: { q: 1, bold: 'هل عندكِ سكري أو ضغط، أو الغواش مستمر وما يروح بالراحة؟', opts: [['نعم', 'vis_mid'], ['لا، خفيف ويجي ويه التعب', 'vis_mild']] },
    vis_red: { level: 2, title: 'نحتاج نطمئن على ضغطكِ', body: 'بأسبوعكِ {w}، الغواش أو الأضواء المفاجئة، خصوصاً ويه صداع أو تورّم، ممكن تكون علامة ارتفاع ضغط الحمل.', causes: 'ارتفاع ضغط الدم المرتبط بالحمل (تسمم الحمل)، والطبيبة تحتاج تستبعده.', advice: 'إذا عندكِ جهاز ضغط قيسي وسجّلي القراءة، وروحي للمستشفى ويه أحد من أهلكِ.' },
    vis_mid: { level: 1, title: 'غواش يحتاج تقييم', body: 'الغواش المستمر، أو ويه السكري أو الضغط، الأفضل تشوفه الطبيبة.', causes: 'تغيّرات بشبكية العين ويه السكري، أو تغيّر بالضغط، أو جفاف العين.', advice: 'راجعي طبيبتكِ خلال يوم أو يومين وقيسي ضغطكِ. إذا عندكِ سكري، اسألي عن فحص قاع العين.' },
    vis_mild: { level: 0, title: 'غواش خفيف شائع بالحمل', body: 'بعض الحوامل يلاحظن غواش خفيف أو جفاف بالعين.', causes: 'هرمونات الحمل تغيّر كمية السوائل بالقرنية وتقلّل الدموع.', advice: 'ريّحي عيونكِ من الشاشات واشربي ماي كافي. إذا العدسات تزعجكِ استعملي النظارة، والأفضل تأجّلين قياس نظارة جديدة لبعد الولادة.' },

    // ---------- الصداع ----------
    head1: { w: [[19, 'head2'], [99, 'head_q']] },
    head_q: { q: 1, ask: 'سلامتكِ. ', bold: 'هل الصداع معه زغللة أو أضواء بالنظر، تورّم مفاجئ بالوجه أو اليدين، أو ألم أعلى البطن؟', opts: [['نعم', 'head_red'], ['لا', 'head2']] },
    head2: { q: 1, bold: 'شلون الصداع؟', opts: [['خفيف ويروح بالراحة والأكل والماي', 'head_mild'], ['مستمر أو يرجع كل يوم', 'head_mid_r'], ['شديد ومفاجئ، أقوى صداع مرّ عليّ', 'head_red2']] },
    head_mid_r: { w: [[19, 'head_mid_early'], [99, 'head_mid']] },
    head_mild: { level: 0, title: 'صداع خفيف', body: 'الصداع الخفيف شائع بالحمل، خصوصاً بالأشهر الأولى.', causes: 'تغيّر الهرمونات، قلة النوم، الجوع، قلة شرب الماي، أو التوتر.', advice: 'اشربي ماي، كلي وجبات صغيرة منتظمة، نامي زين وارتاحي بمكان هادئ. لا تأخذين أي دواء بدون سؤال طبيبتكِ.' },
    head_mid_early: { level: 1, title: 'صداع متكرر يحتاج متابعة', body: 'بأسبوعكِ {w}، الصداع المتكرر غالباً سببه الهرمونات والتعب، بس الأفضل تذكرينه للطبيبة.', causes: 'تغيّر الهرمونات، الجفاف، قلة النوم، أو التوتر.', advice: 'سجّلي وقت الصداع وشنو يخففه، وراجعي طبيبتكِ خلال يوم أو يومين.' },
    head_mid: { level: 1, title: 'صداع مستمر يحتاج متابعة', body: 'بأسبوعكِ {w} (بعد الأسبوع 20)، الصداع المستمر نحب نطمئن بيه على الضغط.', causes: 'أسباب بسيطة مثل التعب والجفاف، بس لازم نطمئن إن الضغط طبيعي.', advice: 'قيسي ضغطكِ إن أمكن وسجّليه في «قياساتي»، وراجعي طبيبتكِ خلال يوم.' },
    head_red: { level: 2, title: 'نحتاج نطمئن على ضغطكِ', body: 'بأسبوعكِ {w}، الصداع ويه زغللة أو تورّم مفاجئ أو ألم أعلى البطن ممكن يكون علامة ارتفاع ضغط الحمل.', causes: 'ارتفاع ضغط الدم المرتبط بالحمل (تسمم الحمل)، والطبيبة تحتاج تستبعده.', advice: 'روحي للمستشفى ويه أحد من أهلكِ، وخذي ملفكِ الطبي.' },
    head_red2: { level: 2, title: 'الصداع الشديد المفاجئ يحتاج تقييم', body: 'الصداع القوي المفاجئ اللي ما متعودة عليه الأفضل يشوفه الطبيب اليوم.', causes: 'الطبيبة تحتاج تستبعد ارتفاع الضغط أو أسباب ثانية.', advice: 'روحي للمستشفى ويه أحد من أهلكِ.' },

    // ---------- النزف ----------
    bleed1: { q: 1, ask: 'سلامتكِ. ', bold: 'شكد كمية الدم؟', opts: [['تبقيع خفيف (نقاط)', 'bleed2'], ['نزيف واضح مثل الدورة أو أكثر، أو كتل', 'bleed_red_r']] },
    bleed2: { q: 1, bold: 'هل معه شي من هذني: ألم بالبطن أو أعلى الكتف، دوخة، تقلصات، أو نزول ماء؟', opts: [['لا', 'bleed_mid_r'], ['نعم', 'bleed_red_r']] },
    bleed_mid_r: { w: [[13, 'bleed_mid_early'], [99, 'bleed_mid_late']] },
    bleed_red_r: { w: [[13, 'bleed_red_early'], [99, 'bleed_red_late']] },
    bleed_mid_early: { level: 1, title: 'تبقيع خفيف بالأشهر الأولى', body: 'بأسبوعكِ {w}، التبقيع الخفيف يصير عند كثير من الحوامل، وأغلبه يمر بسلام، بس الأفضل تبلّغين الطبيبة.', causes: 'انغراس الحمل، أو تغيّرات بعنق الرحم، أو بعد الجماع أو الفحص. الطبيبة تطمئن بالسونار على مكان الحمل ونبضه.', advice: 'راجعي طبيبتكِ خلال يوم، واستعملي فوطة حتى تلاحظين الكمية واللون. إذا زاد الدم أو صار معه ألم، روحي للمستشفى.' },
    bleed_mid_late: { level: 1, title: 'تبقيع خفيف يحتاج تقييم', body: 'بأسبوعكِ {w}، أي دم حتى لو نقاط الأفضل تبلّغين عنه الطبيبة.', causes: 'أحياناً من عنق الرحم أو بعد الجماع أو الفحص، والطبيبة تطمئن على المشيمة.', advice: 'راجعي طبيبتكِ خلال يوم، استعملي فوطة (مو سدادة)، وارتاحي. إذا زاد الدم أو صار معه ألم أو قلّت الحركة، روحي للمستشفى.' },
    bleed_red_early: { level: 2, title: 'النزيف يحتاج مراجعة سريعة', body: 'بأسبوعكِ {w}، النزيف الواضح أو ويه ألم أو دوخة يحتاج تقييم اليوم.', causes: 'الطبيبة تطمئن على الحمل ومكانه بالسونار، وتستبعد الإجهاض أو الحمل خارج الرحم.', advice: 'روحي للمستشفى ويه أحد من أهلكِ، وخذي ملفكِ الطبي.' },
    bleed_red_late: { level: 2, title: 'النزيف يحتاج مراجعة سريعة', body: 'بأسبوعكِ {w}، النزيف الواضح أو ويه ألم أو دوخة يحتاج تقييم اليوم حتى نطمئن عليكِ وعلى طفلكِ.', causes: 'الطبيبة تطمئن على المشيمة ونبض الطفل.', advice: 'روحي للمستشفى ويه أحد من أهلكِ، استلقي على جنبكِ بالطريق، وخذي ملفكِ الطبي.' },

    // ---------- قلة حركة الطفل ----------
    move1: { w: [[15, 'move_tooearly'], [23, 'move2'], [99, 'move_red']] },
    move2: { q: 1, bold: 'هل كنتِ تحسّين بحركته بانتظام وهسه قلّت أو وقفت؟', opts: [['لسه ما أحس بحركته بوضوح', 'move_early'], ['نعم، كان يتحرك وقلّت', 'move_mid']] },
    move_tooearly: { level: 0, title: 'لسه وكت الحركة', body: 'بأسبوعكِ {w}، الطفل بعده صغير، والأغلب يحسّن بحركته بين الأسبوع 16 و24.', causes: 'حجم الطفل الصغير، وبالحمل الأول الإحساس يتأخر شوية.', advice: 'ما يحتاج تقلقين. الطبيبة تطمئن على نبضه بالسونار بموعدكِ.' },
    move_early: { level: 0, title: 'طبيعي بهذا الوقت', body: 'بأسبوعكِ {w}، كثير من الحوامل بعدهن ما يحسّن بالحركة بوضوح، خصوصاً بالحمل الأول.', causes: 'الطفل بعده صغير، ومكان المشيمة ممكن يخفّف الإحساس بالحركة.', advice: 'لاحظي الحركة وإنتِ مرتاحة ومستلقية على جنبكِ. إذا وصلتي للأسبوع 24 وما حسّيتِ بأي حركة، راجعي طبيبتكِ.' },
    move_mid: { level: 1, title: 'قلة حركة تحتاج تقييم', body: 'بأسبوعكِ {w}، إذا كنتِ تحسّين بحركته وقلّت، الأفضل الطبيبة تسمع نبضه.', causes: 'أحياناً تغيّر طبيعي بهذا العمر، بس نحب نطمئن عليه.', advice: 'راجعي طبيبتكِ خلال يوم. لا تعتمدين على جهاز سماع النبض بالبيت.' },
    move_red: { level: 2, title: 'قلة الحركة تحتاج مراجعة نفس اليوم', body: 'بأسبوعكِ {w}، إذا قلّت حركة طفلكِ أو تغيّر نمطها، الأفضل تراجعين نفس اليوم ولا تأجّلين لباجر.', causes: 'أحياناً الطفل نايم، بس قلة الحركة ممكن تكون أول علامة إنه يحتاج فحص.', advice: 'روحي لقسم الولادة حتى يسمعون نبضه ويطمنوكِ. لا تعتمدين على عدّ الركلات أو جهاز النبض بالبيت.' },

    // ---------- الإفرازات ----------
    dis1: { q: 1, bold: 'شلون لون الإفرازات وريحتها؟', opts: [['بيضاء أو شفافة، خفيفة، بدون ريحة', 'dis_normal'], ['بيضاء خاثرة مثل اللبن ويّاها حكة', 'dis_thrush'], ['رمادية أو صفراء أو خضراء، أو ريحتها كريهة', 'dis2'], ['ماء شفاف ينزل باستمرار', 'dis_water'], ['وردية أو بنية أو بيها دم', 'bleed1']] },
    dis2: { q: 1, bold: 'هل معها حرارة أو ألم أسفل البطن؟', opts: [['لا', 'dis_infect'], ['نعم', 'dis_red']] },
    dis_normal: { level: 0, title: 'إفرازات طبيعية بالحمل', body: 'زيادة الإفرازات البيضاء أو الشفافة بدون ريحة طبيعية جداً أثناء الحمل.', causes: 'زيادة الهرمونات وتدفّق الدم للمنطقة، وهي تحمي من الالتهابات.', advice: 'ملابس داخلية قطنية، ولا تستعملين الدش المهبلي أو الغسولات المعطّرة. إذا تغيّر اللون أو الريحة، أو صار ويّاها حكة أو ألم، راجعي طبيبتكِ.' },
    dis_thrush: { level: 1, title: 'ممكن تكون فطريات', body: 'الإفرازات البيضاء الخاثرة ويه الحكة غالباً فطريات، وهي شائعة بالحمل.', causes: 'التهاب فطري (مونيليا) يزيد بالحمل بسبب الهرمونات.', advice: 'راجعي طبيبتكِ حتى تحدد العلاج المناسب للحمل، ولا تستعملين شي من نفسكِ. ملابس قطنية واسعة، وجففي المنطقة زين.' },
    dis_infect: { level: 1, title: 'ممكن يكون التهاب يحتاج علاج', body: 'الإفرازات الرمادية أو الصفراء أو الخضراء، أو الريحة الكريهة، الأفضل تنفحص.', causes: 'التهاب بكتيري (ريحة مثل السمك) أو عدوى ثانية، وعلاجها مهم بالحمل.', advice: 'راجعي طبيبتكِ خلال يوم أو يومين لأخذ مسحة، والطبيبة تحدد العلاج المناسب.' },
    dis_red: { level: 2, title: 'إفرازات ويه حرارة أو ألم', body: 'الإفرازات غير الطبيعية ويه حرارة أو ألم أسفل البطن تحتاج تقييم اليوم.', causes: 'الطبيبة تحتاج تستبعد التهاب أعمق أو التهاب بالأغشية حول الطفل.', advice: 'روحي لقسم الولادة أو الطبيبة اليوم.' },
    dis_water: { w: [[36, 'water_pre'], [99, 'water_term']] },
    water_pre: { level: 2, title: 'ممكن يكون نزول ماء الطفل', body: 'بأسبوعكِ {w}، نزول ماء شفاف باستمرار ممكن يعني تمزّق كيس الماء قبل وقته، ويحتاج تقييم اليوم.', causes: 'تمزّق الأغشية، أو أحياناً تسرّب بول أو إفرازات، والطبيبة تفرّق بينهم.', advice: 'استعملي فوطة ولاحظي اللون والريحة، وروحي لقسم الولادة.' },
    water_term: { level: 2, title: 'ممكن يكون نزول ماء الطفل', body: 'بأسبوعكِ {w}، نزول الماء ممكن يكون بداية الولادة.', causes: 'تمزّق كيس الماء، أو أحياناً تسرّب بول، والطبيبة تفرّق بينهم.', advice: 'استعملي فوطة ولاحظي اللون، وروحي لقسم الولادة وخذي حقيبتكِ. إذا لونه أخضر أو بني، لا تتأخرين.' },

    // ---------- الحكة ----------
    itch1: { q: 1, ask: 'سلامتكِ. الحكة بالحمل أسبابها كثيرة، فخليني أسألكِ حتى أوجّهكِ صح: ', bold: 'وين تحسّين الحكة أكثر شي؟', opts: [['كفوف اليدين وباطن القدمين', 'itch_palms'], ['البطن وعلامات التمدد', 'itch_belly'], ['حبوب أو طفح بالجلد', 'itch_rash'], ['بالمنطقة الحساسة ويّاها إفرازات', 'dis1']] },
    itch_palms: { q: 1, bold: 'هل عندكِ شي من هذني: بول غامق، براز فاتح، اصفرار بالعين أو الجلد، أو ألم يمين أعلى البطن؟', opts: [['لا، بس الحكة (تزيد بالليل)', 'itch_chol'], ['نعم، واحد منها أو أكثر', 'itch_liver']] },
    itch_belly: { q: 1, bold: 'هل الجلد ناشف أو مشدود، وما بيه حبوب، والحكة ما وصلت للكفوف والقدمين؟', opts: [['نعم، ناشف وبدون حبوب', 'itch_dry'], ['لا، صارت بالكفوف أو كل الجسم', 'itch_palms']] },
    itch_rash: { q: 1, bold: 'وين بدت الحبوب؟', opts: [['داخل خطوط التمدد بالبطن، بعيد عن السرة', 'itch_pep'], ['حول السرة أو بيها فقاعات مائية', 'itch_pg']] },
    itch_chol: { level: 1, title: 'نحتاج نطمئن على الكبد', body: 'بأسبوعكِ {w}، الحكة بالكفوف وباطن القدمين بدون طفح، خصوصاً بالليل، ممكن يكون سببها تجمّع الأحماض الصفراوية بالدم (ركود صفراوي حملي)، وهو أشيع بعد الأسبوع 25.', causes: 'ركود الصفراء الحملي، أو تغيّر الهرمونات وجفاف الجلد. التشخيص يحتاج تحليل دم.', advice: 'راجعي طبيبتكِ خلال يوم أو يومين لتحليل وظائف الكبد والأحماض الصفراوية. الكمادات الباردة والملابس القطنية تخفّف الحكة. إذا قلّت حركة طفلكِ، راجعي نفس اليوم.' },
    itch_liver: { level: 2, title: 'نحتاج فحص للكبد والمرارة اليوم', body: 'الحكة ويه اصفرار، أو بول غامق، أو براز فاتح، أو ألم يمين أعلى البطن الأفضل تنفحص اليوم.', causes: 'ركود صفراوي حملي، حصوة أو التهاب بالمرارة، أو مشكلة بالكبد.', advice: 'روحي للطبيبة أو المستشفى اليوم ويه أحد من أهلكِ.' },
    itch_dry: { level: 0, title: 'حكة من جفاف وتمدّد الجلد', body: 'حكة البطن ويه جفاف الجلد شائعة ويه تمدّده ونمو الطفل.', causes: 'تمدّد الجلد وعلامات التمدد، تغيّر الهرمونات، وقلة شرب الماي.', advice: 'مرطّب بدون عطر مرتين باليوم، دش فاتر مو حار، ملابس قطنية واسعة، واشربي ماي كافي. إذا انتقلت الحكة للكفوف والقدمين أو صارت تزيد بالليل، راجعي طبيبتكِ.' },
    itch_pep: { level: 1, title: 'ممكن يكون طفح الحمل', body: 'حبوب حمراء تحكّ وتبدي داخل خطوط التمدد، غالباً بالثلث الأخير.', causes: 'طفح جلدي خاص بالحمل، ما يأذي الطفل ويروح بعد الولادة عادة.', advice: 'كمادات باردة ومرطّب بدون عطر، وراجعي طبيبتكِ خلال أيام حتى تأكد التشخيص.' },
    itch_pg: { level: 1, title: 'طفح يحتاج فحص', body: 'الحبوب أو الفقاعات اللي تبدي حول السرة الأفضل تشوفها الطبيبة، وأحياناً طبيبة جلدية.', causes: 'ممكن يكون نوع نادر من أمراض الجلد الخاصة بالحمل، أو عدوى جلدية.', advice: 'راجعي طبيبتكِ خلال يوم، لا تفتحين الفقاعات، وصوّري الطفح إذا تغيّر.' },

    // ---------- علامات التمدد ----------
    str1: { q: 1, bold: 'شنو تحبين تعرفين عن علامات التمدد؟', opts: [['شلون أتجنبها أو أقللها', 'str_info'], ['عندي حكة بمكانها', 'itch_belly']] },
    str_info: { level: 0, title: 'علامات التمدد وكيف تقلّلينها', body: 'علامات التمدد شائعة جداً بالحمل، وتطلع بالبطن والثديين والفخذين. بالبداية وردية أو بنفسجية، وبعد الولادة تفتح وتصير فضية.', causes: 'تمدّد الجلد السريع، الوراثة، وزيادة الوزن السريعة.', advice: 'خلي زيادة وزنكِ تدريجية وحسب نصيحة طبيبتكِ، اشربي ماي كافي، ورطّبي الجلد يومياً حتى تخف الحكة والجفاف. ما أكو كريم مثبت إنه يمنعها تماماً، وتجنّبي أي كريم بيه ريتينول أو ريتينويد أثناء الحمل والرضاعة.' },

    // ---------- الغثيان ----------
    nau0: { w: [[16, 'nau1'], [99, 'nau_late']] },
    nau1: { q: 1, bold: 'تكدرين تشربين وتحتفظين بالسوائل؟', opts: [['نعم، أشرب عادي', 'nau_ok'], ['لا، أرجّع كل شي، أو بولي قليل وغامق', 'nau_bad'], ['بالترجيع دم', 'nau_red']] },
    nau_late: { q: 1, bold: 'هل الغثيان بدا جديد بعد ما چان خفيف، ويّاه صداع أو ألم أعلى البطن أو زغللة؟', opts: [['لا، مستمر من أول الحمل', 'nau1'], ['نعم', 'head_red']] },
    nau_ok: { level: 0, title: 'غثيان الحمل', body: 'بأسبوعكِ {w}، الغثيان شائع جداً، وغالباً يخف بين الأسبوع 12 و16.', causes: 'هرمونات الحمل، خصوصاً هرمون الحمل (hCG).', advice: 'وجبات صغيرة كل ساعتين، بسكت ناشف قبل ما تكومين من الفراش، الزنجبيل، وتجنّبي الروائح القوية والأكل الدسم. اشربي رشفات ماي بين الوجبات.' },
    nau_bad: { level: 1, title: 'نخاف عليكِ من الجفاف', body: 'إذا ما تكدرين تحتفظين بالسوائل أو بولكِ قليل وغامق، ممكن تحتاجين تقييم.', causes: 'قيء الحمل الشديد، وأحياناً يحتاج سوائل بالوريد.', advice: 'اشربي رشفات صغيرة كل دقائق، وراجعي طبيبتكِ اليوم أو باجر. إذا صرتِ دايخة كثير أو ما بلتي من ساعات طويلة، روحي للمستشفى.' },
    nau_red: { level: 2, title: 'الدم بالترجيع يحتاج تقييم', body: 'وجود دم بالترجيع الأفضل يشوفه الطبيب اليوم.', causes: 'أحياناً من تهيّج المريء بسبب كثرة الترجيع، والطبيبة تطمئن.', advice: 'روحي للطبيبة أو المستشفى اليوم ويه أحد من أهلكِ.' },

    // ---------- الحموضة ----------
    hb0: { w: [[19, 'hb_ok'], [99, 'hb_q']] },
    hb_q: { q: 1, bold: 'هل الألم بأعلى البطن أو تحت الأضلاع يمين، ويّاه صداع أو زغللة؟', opts: [['لا، حرقة بالصدر بعد الأكل', 'hb_ok'], ['نعم', 'head_red']] },
    hb_ok: { level: 0, title: 'حموضة الحمل', body: 'الحموضة شائعة، وتزيد بالنصف الثاني من الحمل.', causes: 'الهرمونات ترخّي صمام المعدة، والرحم يضغط عليها.', advice: 'وجبات صغيرة، لا تستلقين بعد الأكل مباشرة، ارفعي راسكِ بمخدة زيادة، وقلّلي الأكل الحار والدسم والقهوة. إذا ما خفّت، اسألي طبيبتكِ.' },

    // ---------- التبول ----------
    uri1: { q: 1, bold: 'شنو اللي تحسّين بيه؟', opts: [['أتبول كثير بس بدون حرقة', 'uri_freq'], ['حرقة أو ألم ويه التبول', 'uri2']] },
    uri2: { q: 1, bold: 'هل ويّاها حرارة أو رجفة، أو ألم بالخاصرة أو الظهر؟', opts: [['لا', 'uri_uti'], ['نعم', 'uri_red']] },
    uri_freq: { level: 0, title: 'كثرة التبول طبيعية بالحمل', body: 'كثرة التبول تصير بالأشهر الأولى، وترجع بالأشهر الأخيرة لما يكبر الطفل.', causes: 'زيادة تدفق الدم للكلى، وضغط الرحم على المثانة.', advice: 'لا تقللين الماي، بس قللي الشرب قبل النوم بساعتين. إذا صار حرقة أو ريحة قوية أو دم، راجعي طبيبتكِ.' },
    uri_uti: { level: 1, title: 'ممكن يكون التهاب مجاري', body: 'الحرقة ويه التبول أشيع بالحمل، ولازم تنعالج حتى ما توصل للكلى.', causes: 'التهاب المجاري البولية.', advice: 'راجعي طبيبتكِ خلال يوم وسوّي تحليل بول، والطبيبة تحدد العلاج. اشربي ماي كثير.' },
    uri_red: { level: 2, title: 'نحتاج نطمئن على الكلى', body: 'الحرقة ويه حرارة أو رجفة أو ألم بالخاصرة ممكن تعني الالتهاب وصل للكلى.', causes: 'التهاب الكلى، ويحتاج علاج اليوم.', advice: 'روحي للطبيبة أو المستشفى اليوم.' },

    // ---------- شد الرجل والدوالي ----------
    cr1: { q: 1, bold: 'شنو تحسّين؟', opts: [['شد بعضلة الرجل خصوصاً بالليل', 'cr_ok'], ['عروق بارزة (دوالي)', 'cr_vein'], ['رجل وحدة متورمة وحمرة ومؤلمة', 'cr_red']] },
    cr_ok: { level: 0, title: 'شد عضلات الرجل', body: 'الشد العضلي بالليل شائع بالثلث الثاني والثالث.', causes: 'تغيّرات الدورة الدموية وتعب العضلات، وسببه الدقيق غير معروف.', advice: 'مدّي رجلكِ وارفعي أصابع القدم باتجاهكِ، دلّكي العضلة، تمشّي يومياً، واشربي ماي كافي. لا تأخذين مكملات بدون سؤال طبيبتكِ.' },
    cr_vein: { level: 0, title: 'الدوالي بالحمل', body: 'الدوالي شائعة بالحمل، وغالباً تتحسن بعد الولادة.', causes: 'الهرمونات ترخّي جدار العروق، والرحم يضغط على أوردة الحوض.', advice: 'ارفعي رجليكِ وقت الراحة، لا تقفين أو تقعدين فترة طويلة، تمشّي، وتجنّبي تقاطع الرجلين. اسألي طبيبتكِ عن الجوارب الضاغطة.' },
    cr_red: { level: 2, title: 'نحتاج نطمئن على عروق الرجل', body: 'تورّم رجل وحدة ويه احمرار وألم بالسمانة ممكن يكون جلطة بالوريد، والحمل يزيد احتمالها.', causes: 'جلطة الأوردة العميقة، وتحتاج فحص اليوم.', advice: 'لا تدلّكين الرجل، وروحي للمستشفى اليوم. إذا صار ضيق نفس أو ألم بالصدر، لا تتأخرين.' },

    // ---------- التورّم ----------
    sw1: { q: 1, bold: 'وين التورّم؟', opts: [['بالقدمين آخر النهار', 'sw_feet'], ['مفاجئ بالوجه أو اليدين', 'sw_face_r'], ['رجل وحدة أكثر من الثانية، ويّاها ألم أو احمرار', 'cr_red']] },
    sw_face_r: { w: [[19, 'sw_face_early'], [99, 'head_q']] },
    sw_feet: { level: 0, title: 'تورّم القدمين', body: 'تورّم القدمين آخر النهار شائع، خصوصاً بالثلث الأخير.', causes: 'احتباس السوائل الطبيعي بالحمل وضغط الرحم على الأوردة.', advice: 'ارفعي رجليكِ وقت الراحة، قلّلي الوقوف الطويل، واشربي ماي كافي. إذا صار التورّم مفاجئ أو بالوجه واليدين، راجعي طبيبتكِ.' },
    sw_face_early: { level: 1, title: 'تورّم يحتاج تقييم', body: 'بأسبوعكِ {w}، التورّم المفاجئ بالوجه أو اليدين مو شائع، والأفضل تشوفه الطبيبة.', causes: 'أسباب متعددة منها حساسية أو مشاكل بالكلى أو الغدة.', advice: 'راجعي طبيبتكِ خلال يوم أو يومين.' },

    // ---------- الإمساك والبواسير ----------
    con1: { q: 1, bold: 'شنو اللي تحسّين بيه؟', opts: [['إمساك', 'con_ok'], ['بواسير أو ألم بالخروج', 'con_piles'], ['دم كثير ويه الخروج أو خروج أسود', 'con_red']] },
    con_ok: { level: 0, title: 'الإمساك بالحمل', body: 'الإمساك من أكثر الأعراض شيوعاً بالحمل.', causes: 'هرمون البروجسترون يبطّئ الأمعاء، وأحياناً حبوب الحديد تزيده.', advice: 'زيدي الماي والألياف (خضار، فواكه، شوفان، بقوليات، تمر)، وتمشّي يومياً. إذا استمر، اسألي طبيبتكِ.' },
    con_piles: { level: 0, title: 'البواسير بالحمل', body: 'البواسير شائعة بالحمل وبعد الولادة.', causes: 'ضغط الرحم على أوردة الحوض، والإمساك.', advice: 'عالجي الإمساك بالماي والألياف، لا تحزقين بقوة، ونظّفي بماي فاتر. إذا صار ألم قوي أو نزيف، راجعي طبيبتكِ.' },
    con_red: { level: 1, title: 'الدم ويه الخروج يحتاج فحص', body: 'الدم الكثير ويه الخروج أو الخروج الأسود الأفضل تشوفه الطبيبة.', causes: 'غالباً بواسير أو شق، بس الطبيبة تحب تطمئن.', advice: 'راجعي طبيبتكِ خلال يوم. إذا صرتِ دايخة أو الدم كثير، روحي للمستشفى.' },

    // ---------- الظهر ----------
    back1: { q: 1, bold: 'شلون ألم الظهر؟', opts: [['ألم عادي يزيد ويه الوقوف أو آخر النهار', 'back_ok'], ['يجي ويروح بانتظام مثل الطلق', 'pel_red2_r'], ['ويّاه حرارة أو حرقة بول', 'uri_red']] },
    back_ok: { level: 0, title: 'ألم الظهر بالحمل', body: 'ألم الظهر شائع ويزيد ويه تقدّم الحمل.', causes: 'تغيّر مركز الثقل وارتخاء الأربطة.', advice: 'حذاء مريح بدون كعب، اثني ركبتيكِ وقت ترفعين شي، مخدة بين الركبتين بالنوم، والسباحة أو تمارين الحمل تساعد. إذا صار شديد، اسألي طبيبتكِ عن العلاج الطبيعي.' },

    // ---------- الدوخة ----------
    dz1: { q: 1, bold: 'شلون الدوخة؟', opts: [['خفيفة لما أكوم بسرعة أو أجوع', 'dz_ok'], ['أغمى عليّ، أو ويّاها نزيف أو ألم بالبطن', 'dz_red'], ['ويّاها خفقان أو ضيق نفس', 'anemia_sym']] },
    dz_ok: { level: 0, title: 'دوخة بسيطة', body: 'الدوخة الخفيفة شائعة بالحمل.', causes: 'الهرمونات توسّع العروق فينزل الضغط شوية، والجوع أو الحر يزيدها.', advice: 'كومي بهدوء، كلي وجبات صغيرة منتظمة، اشربي ماي، وإذا دختي اقعدي أو استلقي على جنبكِ الأيسر.' },
    dz_red: { level: 2, title: 'الإغماء يحتاج تقييم اليوم', body: 'الإغماء، أو الدوخة ويه نزيف أو ألم بالبطن، الأفضل يشوفه الطبيب اليوم.', causes: 'الطبيبة تستبعد النزيف الداخلي أو هبوط الضغط الشديد.', advice: 'روحي للمستشفى ويه أحد من أهلكِ.' },

    // ---------- الكيتو ----------
    keto_preg: { level: 1, title: 'دايت الكيتو ما يُنصح بيه أثناء الحمل', body: 'الكيتو يقلّل النشويات لدرجة إن الجسم يصير يحرق الدهون ويطلّع مواد اسمها الكيتونات. أثناء الحمل ما ننصح بيه.', causes: 'الطفل يعتمد على سكر الجلوكوز كمصدر طاقة أساسي لنمو دماغه، والحامل تحتاج 175 غرام نشويات باليوم كحد أدنى حسب المراجع الغذائية. تقليل النشويات بقوة يقلّل الفولات والألياف، ودراسات ربطت قلة النشويات حول بداية الحمل بزيادة خطر عيوب الأنبوب العصبي، وما عدنا دراسات تثبت إن الكيتو آمن للطفل.', advice: 'لا تبدين كيتو أو أي دايت قاسي وإنتِ حامل. إذا عندكِ سكري حمل أو وزن زايد، الأفضل نشويات معتدلة ومن نوع جيد (حبوب كاملة، بقوليات، خضار) موزّعة على الوجبات، بإشراف طبيبتكِ وأخصائية التغذية. وإذا كنتِ على كيتو وعرفتِ إنكِ حامل، خبري طبيبتكِ.' },
    keto_post: { level: 1, title: 'الكيتو والرضاعة: انتبهي', body: 'تقليل النشويات بقوة أثناء الرضاعة ممكن يسبب حالة نادرة بس خطيرة اسمها الحماض الكيتوني عند المرضع.', causes: 'الرضاعة تصرف طاقة وسكر كثير حتى يتكوّن الحليب، فإذا النشويات قليلة جداً تزيد الكيتونات بالدم. المرضع تحتاج 210 غرام نشويات باليوم كحد أدنى حسب المراجع الغذائية.', advice: 'إذا تريدين تنزلين وزن، خليه تدريجي ومتوازن مو كيتو. روحي للمستشفى فوراً إذا صار عندكِ غثيان وترجيع شديد، تعب كبير، نفس سريع، أو ريحة نفس مثل الأسيتون.' },

    // ---------- التدخين ----------
    smoke_preg: { level: 1, title: 'التدخين أثناء الحمل', body: 'التدخين بكل أنواعه (سكائر، أرگيلة، سكائر إلكترونية) يأثر على طفلكِ، وأحسن قرار توقفينه هسه، وبأي أسبوع يفيد.', causes: 'النيكوتين وغاز أول أكسيد الكربون يقلّلون الأكسجين الواصل للطفل. التدخين يزيد خطر الإجهاض، والولادة المبكرة، وقلة وزن الطفل، ومشاكل المشيمة، والموت المفاجئ للرضيع. الأرگيلة مو أخف من السكائر، والسكائر الإلكترونية بيها نيكوتين هم. ودخان الغير (التدخين السلبي) يضر هم.', advice: 'خبري طبيبتكِ؛ عدها طرق آمنة تساعدكِ تتركين، ولا تستعملين أي بديل نيكوتين بدون رأيها. خلي البيت والسيارة بدون تدخين، واطلبي من أهلكِ ما يدخنون جنبكِ.' },
    smoke_post: { level: 1, title: 'التدخين والرضاعة', body: 'التدخين قريب من الطفل يضره، والنيكوتين يوصل للحليب. أحسن شي تتركينه.', causes: 'دخان السكائر يزيد خطر الموت المفاجئ للرضيع، والتهابات الصدر والأذن والربو عند الطفل. ومع هذا، الرضاعة الطبيعية تبقى مفيدة لطفلكِ حتى لو بعدكِ تدخنين.', advice: 'لا تدخنين جوه البيت أو السيارة أو والطفل بحضنكِ. لا تنامين ويّا الطفل بنفس الفراش إذا تدخنين. اطلبي من طبيبتكِ مساعدة حتى تتركين.' },

    // ---------- الرجيم ----------
    diet_preg: { level: 1, title: 'دايت السعرات (الرجيم) أثناء الحمل', body: 'الحمل مو وقت إنقاص وزن. ما ننصح بحساب سعرات بهدف النزول بالوزن، حتى لو وزنكِ قبل الحمل زايد.', causes: 'جسمكِ يحتاج طاقة إضافية بالثلث الثاني والثالث حتى ينمو الطفل والمشيمة. تقليل الأكل بقوة يرتبط بقلة وزن الطفل ونقص الحديد والفولات. المهم زيادة وزن صحية حسب وزنكِ قبل الحمل، مو نزول.', advice: 'ركّزي على نوعية الأكل: خضار، بروتين، حبوب كاملة، وقلّلي السكريات والمقالي. الخطة الغذائية بالتطبيق تحسب احتياجكِ وما تطرح سعرات أبداً. إذا وزنكِ يزيد أسرع من المتوقع، احچي ويا طبيبتكِ.' },
    diet_post: { level: 0, title: 'الرجيم بعد الولادة', body: 'تگدرين تنزلين وزن بعد الولادة، بس بهدوء وبدون رجيم قاسي.', causes: 'جسمكِ يتعافى، والرضاعة تحتاج أكل كافي. الرجيم القاسي يتعبكِ وممكن يأثر على طاقتكِ.', advice: 'ابدي بعد ما تتعافين وتراجعين مراجعة النفاس. خلي النزول تدريجي (حوالي نص كيلو بالأسبوع كحد أعلى إذا ترضعين)، كلي وجبات متوازنة، امشي يومياً، ولا تاخذين حبوب تنحيف أو أعشاب بدون طبيبتكِ.' },

    // ---------- الوحام ----------
    wh1: { q: 1, bold: 'شنو نوع الوحام؟', opts: [['أشتهي أكلات معيّنة (حامض، حلو، مالح) أو أنفر من أكلات', 'wh_ok'], ['أشتهي أشياء مو أكل: طين، تراب، ثلج كثير، نشا', 'wh_pica'], ['ترجيع كثير وما أگدر أشرب', 'nau_bad']] },
    wh_ok: { level: 0, title: 'الوحام', body: 'الوحام (اشتهاء أكلات معيّنة أو النفور منها) شائع جداً، خصوصاً بالثلث الأول.', causes: 'السبب مو معروف بالضبط؛ تغيّر الهرمونات والإحساس بالشم والطعم يلعب دور. الوحام ما يأثر على شكل الطفل أو جنسه، وما يعني إن جسمكِ ناقصه شي بالضرورة.', advice: 'عادي تاكلين اللي تشتهينه بكميات معتدلة، وخلي أغلب أكلكِ متوازن. انتبهي للحلو والمالح الزايد خصوصاً إذا عندكِ سكري أو ضغط. إذا تنفرين من أكلة مفيدة، جرّبي بديل بنفس الفائدة.' },
    wh_pica: { level: 1, title: 'اشتهاء أشياء مو أكل (البيكا)', body: 'اشتهاء الطين أو التراب أو الثلج بكثرة أو النشا اسمه البيكا، ولازم تخبرين طبيبتكِ.', causes: 'مرتبط أحياناً بنقص الحديد. وأكل الطين أو التراب ممكن ينقل جراثيم وطفيليات أو معادن ثقيلة مثل الرصاص.', advice: 'لا تاكلين أشياء مو أكل. خبري طبيبتكِ حتى تفحص الحديد، ولا تبدين مكمّل من نفسكِ. جرّبي بديل آمن مثل علك بدون سكر أو فاكهة باردة.' },

    // ---------- الدوخة بالصلاة ----------
    pr1: { q: 1, bold: 'شلون الدوخة وقت الصلاة؟', opts: [['لحظات لما أكوم من السجود أو الركوع وتروح', 'pray_ok'], ['أغمى عليّ أو كدت، أو ويّاها نزيف أو ألم بالبطن', 'dz_red'], ['ويّاها خفقان أو تعب وشحوب', 'anemia_sym']] },
    pray_ok: { level: 0, title: 'الدوخة بعد السجود', body: 'الدوخة الخفيفة لما تكومين من السجود أو من الگعدة شائعة، خصوصاً بالحمل وبعد الولادة، واسمها هبوط الضغط مع الوقوف.', causes: 'العروق تتوسّع والضغط ينزل شوية. لما ينزل راسكِ للسجود وبعدين توگفين بسرعة، الدم يحتاج ثواني حتى يوصل للدماغ. الجوع، قلة الماي، الحر، وفقر الدم يزيدونها.', advice: 'كومي من السجود على مهل، ووگفي لحظة قبل ما تكمّلين. اشربي ماي كافي، وكلي شي خفيف قبل الصلاة إذا جوعانة. إذا الدوخة تتكرر وتخافين تطيحين، الصلاة على كرسي أسلم إلكِ. وخبري طبيبتكِ حتى تفحص الضغط والدم.' },

    // ---------- الخفقان ----------
    palp1: { q: 1, bold: 'شلون الخفقان؟', opts: [['يجي ويروح، خفيف، بدون أعراض ثانية', 'palp_ok'], ['ويّاه ضيق نفس، ألم بالصدر، أو إغماء', 'palp_red'], ['مستمر أو سريع جداً وإنتِ مرتاحة', 'palp_red'], ['ويّاه تعب وشحوب', 'anemia_sym']] },
    palp_ok: { level: 0, title: 'خفقان الحمل', body: 'الإحساس بضربات القلب شائع بالحمل.', causes: 'كمية الدم تزيد تقريباً 40–50% بالحمل، والقلب يدق أسرع شوية حتى يوصّل الدم للطفل. القهوة، القلق، قلة الماي، فقر الدم، أو الغدة الدرقية ممكن يزيدونه.', advice: 'اقعدي وتنفّسي بهدوء، اشربي ماي، قلّلي الكافيين، وخبري طبيبتكِ بالزيارة الجاية حتى تقرر إذا تحتاجين تحليل دم أو غدة أو تخطيط قلب.' },
    palp_red: { level: 2, title: 'الخفقان هذا يحتاج تقييم اليوم', body: 'الخفقان ويه ضيق نفس أو ألم بالصدر أو إغماء، أو الخفقان المستمر وإنتِ مرتاحة، يحتاج فحص اليوم.', causes: 'الطبيبة تتأكد من نظم القلب وتستبعد جلطة بالرئة أو مشاكل بالقلب أو الغدة.', advice: 'روحي للمستشفى ويه أحد من أهلكِ.' },

    // ---------- ضيق النفس ----------
    br1: { q: 1, bold: 'شلون ضيق النفس؟', opts: [['خفيف ويه المجهود أو الدرج', 'br_ok'], ['وإنتِ مرتاحة، أو ويّاه ألم بالصدر أو كحة بيها دم', 'br_red'], ['نفسي سريع أو أحس بخنكة وأنا قاعدة أو نايمة', 'br_red'], ['خنكة ويه خوف أو توتر، وتروح لما أهدأ', 'br_anx']] },
    br_ok: { level: 0, title: 'ضيق نفس خفيف', body: 'ضيق النفس الخفيف ويه المجهود شائع، خصوصاً بالأشهر الأخيرة.', causes: 'الهرمونات تزيد سرعة التنفس، والرحم يضغط على الحجاب الحاجز.', advice: 'خففي سرعتكِ، اقعدي باستقامة، ونامي على مخدتين. إذا صار وإنتِ مرتاحة، راجعي.' },
    br_anx: { level: 1, title: 'الخنكة ويه التوتر', body: 'الإحساس بالخنكة أو النفس السريع وقت الخوف أو التوتر شائع، وممكن يصير ويّاه تنميل بالأصابع.', causes: 'التوتر يخلي التنفس سريع وسطحي، وهرمونات الحمل تزيد الإحساس بضيق النفس.', advice: 'اقعدي، وطلّعي نفسكِ على مهل أطول من الشهيق، وكرّري دقائق. إذا تكرر كثير، احچي ويا طبيبتكِ. وإذا ما راح لما هدأتِ، أو ويّاه ألم صدر أو شفايف زرگة، روحي للمستشفى.' },
    br_red: { level: 2, title: 'ضيق النفس هذا يحتاج تقييم اليوم', body: 'ضيق النفس وإنتِ مرتاحة، أو ويه ألم بالصدر أو كحة بيها دم، يحتاج فحص اليوم.', causes: 'الطبيبة تستبعد جلطة بالرئة أو مشاكل بالقلب أو فقر دم شديد.', advice: 'روحي للمستشفى ويه أحد من أهلكِ.' },

    // ---------- الحرارة (حمل) ----------
    fv1: { q: 1, bold: 'شكد الحرارة، وشنو ويّاها؟', opts: [['أقل من 38 ويّاها زكام خفيف', 'fv_ok'], ['38 أو أكثر', 'fv_mid'], ['ويّاها رجفة أو ألم بالبطن أو نزول ماء', 'fv_red']] },
    fv_ok: { level: 0, title: 'زكام خفيف', body: 'الزكام شائع وغالباً يمر بسلام.', causes: 'عدوى فيروسية بسيطة.', advice: 'سوائل دافية، راحة، وأكل خفيف. لا تأخذين أي دواء بدون سؤال طبيبتكِ. إذا وصلت الحرارة 38 أو أكثر، بلّغي طبيبتكِ.' },
    fv_mid: { level: 1, title: 'الحرارة تحتاج متابعة', body: 'الحرارة 38 أو أكثر أثناء الحمل الأفضل تبلّغين عنها الطبيبة.', causes: 'غالباً عدوى بسيطة، وأحياناً التهاب مجاري أو عدوى تحتاج علاج.', advice: 'اشربي سوائل كثيرة وارتاحي، وراجعي طبيبتكِ اليوم أو باجر. لا تأخذين أي دواء بدون سؤالها.' },
    fv_red: { level: 2, title: 'الحرارة ويه هاي الأعراض تحتاج تقييم اليوم', body: 'الحرارة ويه رجفة أو ألم بالبطن أو نزول ماء الأفضل تنفحص اليوم.', causes: 'الطبيبة تستبعد التهاب بالرحم أو الأغشية أو الكلى.', advice: 'روحي لقسم الولادة ويه أحد من أهلكِ.' },

    // ---------- النوم ----------
    sl1: { w: [[27, 'sl_early'], [99, 'sl_late']] },
    sl_early: { level: 0, title: 'النوم بالحمل', body: 'بأسبوعكِ {w}، تكدرين تنامين بالوضعية اللي تريحكِ.', causes: 'التعب والهرمونات وكثرة التبول تأثر على النوم.', advice: 'روتين نوم ثابت، قللي الشاشات والقهوة بالمساء، وغفوة قصيرة بالنهار تساعد.' },
    sl_late: { level: 0, title: 'نامي على جنبكِ', body: 'بأسبوعكِ {w}، من الأسبوع 28 الأفضل تنامين على جنبكِ، الأيسر أو الأيمن.', causes: 'النوم على الظهر بآخر الحمل يقلّل تدفّق الدم للطفل.', advice: 'مخدة بين الركبتين وخلف الظهر تساعد. إذا صحيتي على ظهركِ لا تقلقين، ارجعي على جنبكِ.' },

    // ---------- الجلد ----------
    sk1: { level: 0, title: 'تصبّغ الجلد بالحمل', body: 'الكلف بالوجه، والخط الغامق بالبطن، وغمقان الحلمة شائعة بالحمل.', causes: 'الهرمونات تزيد صبغة الميلانين.', advice: 'واقي شمس وقبعة لما تطلعين، ولا تستعملين كريمات تفتيح أو مقشرات قوية بالحمل. أغلبها يخف بعد الولادة.' },

    // ---------- الأنف واللثة ----------
    ns1: { q: 1, bold: 'شلون النزيف؟', opts: [['خفيف ويوقف', 'ns_ok'], ['ما يوقف بعد 20 دقيقة ضغط', 'ns_red']] },
    ns_ok: { level: 0, title: 'نزيف الأنف واللثة', body: 'نزيف الأنف أو اللثة الخفيف شائع بالحمل.', causes: 'زيادة الدم وتورّم الأغشية المخاطية بسبب الهرمونات.', advice: 'للأنف: اقعدي ومّيلي راسكِ لقدام، واضغطي على طرف الخشم 10 دقائق. للثة: فرشاة ناعمة، ومراجعة طبيب الأسنان آمنة بالحمل.' },
    ns_red: { level: 1, title: 'نزيف أنف يحتاج تقييم', body: 'نزيف الأنف اللي ما يوقف بعد 20 دقيقة ضغط يحتاج مراجعة.', causes: 'أحياناً من عرق مكشوف، والطبيب يوقفه.', advice: 'روحي للطوارئ أو طبيب الأنف اليوم.' },

    // ---------- تنميل اليدين ----------
    hd1: { level: 0, title: 'تنميل اليدين', body: 'التنميل أو الخدر بالأصابع، خصوصاً بالليل، شائع بالحمل.', causes: 'تجمّع السوائل يضغط على العصب بالرسغ (متلازمة النفق الرسغي).', advice: 'حرّكي أصابعكِ ورسغكِ، ارفعي إيدكِ على مخدة بالنوم. إذا صار ضعف بالقبضة، اسألي طبيبتكِ. غالباً يروح بعد الولادة.' },

    // ---------- التعب ----------
    tr1: { q: 1, bold: 'التعب ويّاه شي ثاني؟', opts: [['لا، تعب عادي', 'tr_ok'], ['دوخة أو خفقان أو شحوب', 'anemia_sym']] },
    tr_ok: { level: 0, title: 'التعب بالحمل', body: 'بأسبوعكِ {w}، التعب طبيعي، خصوصاً بالأشهر الأولى والأخيرة.', causes: 'الهرمونات، وزيادة حاجة الجسم، وقلة النوم.', advice: 'ارتاحي متى ما تكدرين، كلي وجبات متوازنة، وتمشّي شوية يومياً. إذا التعب قوي وما يخف، اطلبي تحليل دم.' },

    // ---------- ألم الحوض والبطن ----------
    pel1: { q: 1, ask: 'سلامتكِ. ', bold: 'شلون الألم؟', opts: [['بعظم العانة أو الحوض، يزيد بالمشي أو الدرج أو التقلّب بالفراش', 'pel_pgp'], ['أسفل البطن، يجي ويروح', 'pel2'], ['شديد ومستمر، أو ويّاه نزيف أو حرارة', 'pel_red'], ['ويّاه حرقة أو ألم بالتبول', 'uri2']] },
    pel2: { q: 1, bold: 'شلون يجي الألم؟', opts: [['خفيف ويروح بالراحة', 'pel_mild'], ['منتظم ويزيد ويه الوقت', 'pel_red2_r']] },
    pel_red2_r: { w: [[36, 'pel_red2'], [99, 'press_red_term']] },
    pel_pgp: { level: 0, title: 'ألم مفاصل الحوض', body: 'ألم عظم العانة والحوض شائع بالحمل، ويزيد بالمشي أو الدرج أو التقلّب بالفراش.', causes: 'ارتخاء أربطة الحوض بسبب الهرمونات، وزيادة الوزن.', advice: 'خلي ركبتيكِ سوا وقت تنزلين من الفراش أو السيارة، لا توقفين على رجل وحدة، خطوات صغيرة، وارتاحي. إذا صار يصعّب المشي، اطلبي تحويل للعلاج الطبيعي.' },
    pel_mild: { level: 0, title: 'ألم خفيف أسفل البطن', body: 'بأسبوعكِ {w}، الشد الخفيف اللي يروح بالراحة شائع ويه كبر الرحم.', causes: 'تمدّد أربطة الرحم، الغازات أو الإمساك، أو تقلصات تدريبية.', advice: 'ارتاحي، اشربي ماي، وغيّري وضعيتكِ. إذا صار شديد أو منتظم أو ويّاه نزيف أو حرارة، راجعي.' },
    pel_red: { level: 2, title: 'الألم الشديد يحتاج تقييم اليوم', body: 'الألم الشديد أو المستمر، أو ويّاه نزيف أو حرارة، الأفضل ينفحص اليوم.', causes: 'الطبيبة تحتاج تطمئن على المشيمة والرحم، وتستبعد الالتهاب.', advice: 'روحي للمستشفى ويه أحد من أهلكِ.' },
    pel_red2: { level: 2, title: 'نحتاج نطمئن من الولادة المبكرة', body: 'بأسبوعكِ {w}، الألم المنتظم اللي يزيد ممكن يكون طلق مبكر.', causes: 'بداية ولادة قبل وقتها، والطبيبة تفحص عنق الرحم.', advice: 'روحي لقسم الولادة ويه أحد من أهلكِ، وخذي ملفكِ الطبي.' },

    // ===================== بعد الولادة: الطفل =====================
    // ---------- السرّة ----------
    cord1: { q: 1, bold: 'شنو تحبين تعرفين عن سرّة طفلكِ؟', opts: [['طريقة العناية الصحيحة', 'cord_care'], ['طلعت منها نقاط دم', 'cord_blood'], ['طلع منها سائل أصفر أو أخضر أو ريحة', 'cord_pus'], ['طاحت وباقي مكانها رطب أو كتلة وردية', 'cord_gran']] },
    cord_care: { level: 0, title: 'العناية بالسرّة', body: 'بقية الحبل السري تنشف وتطيح بين اليوم 5 و15 تقريباً.', causes: 'الطريقة العلمية الحالية (منظمة الصحة العالمية) هي "العناية الجافة": نخليها نظيفة ونشفانة، بدون مواد عليها.', advice: 'نظّفي إيدكِ قبل ما تلمسيها. خلي الحفاظ مطوي تحت السرّة حتى تتهوّى. إذا توسخت، امسحيها بماي نظيف ونشّفيها. لا تحطين كحل أو زيت أو بودرة أو أي خلطة عليها، ولا تشدّينها حتى لو معلّقة.' },
    cord_blood: { q: 1, bold: 'شكد الدم؟', opts: [['نقاط قليلة توقف لما أضغط بشاش نظيف', 'cord_blood_ok'], ['ينزف باستمرار وما يوقف', 'cord_blood_red']] },
    cord_blood_ok: { level: 0, title: 'نقاط دم بسيطة', body: 'نقاط الدم القليلة وقت تطيح السرّة أو قبلها بيوم طبيعية.', causes: 'انفصال بقية الحبل عن الجلد.', advice: 'اضغطي بشاش نظيف دقيقتين، وخليها نشفانة. إذا رجع الدم كثير، راجعي.' },
    cord_blood_red: { level: 2, title: 'النزيف المستمر يحتاج تقييم اليوم', body: 'إذا الدم مستمر من السرّة وما يوقف بالضغط، الطفل يحتاج فحص اليوم.', causes: 'الطبيب يتأكد من السرّة ومن تخثّر الدم عند الطفل.', advice: 'اضغطي بشاش نظيف وروحي لطبيب الأطفال أو المستشفى.' },
    cord_pus: { q: 1, bold: 'هل الاحمرار حول السرّة ينتشر على البطن، أو عنده حرارة، أو صار خامل وما يرضع زين؟', opts: [['لا', 'cord_pus_mid'], ['نعم', 'cord_pus_red']] },
    cord_pus_mid: { level: 1, title: 'السرّة تحتاج فحص', body: 'السائل الأصفر أو الأخضر أو الريحة ممكن تعني بداية التهاب بالسرّة.', causes: 'التهاب بكتيري بسيط بمكان السرّة.', advice: 'نظّفي بماي ونشّفي زين، وخلّي طبيب الأطفال يشوفها اليوم أو باجر. لا تحطين أي مادة عليها.' },
    cord_pus_red: { level: 2, title: 'ممكن يكون التهاب بالسرّة', body: 'الاحمرار اللي ينتشر حول السرّة، أو الحرارة، أو الخمول، يحتاج فحص اليوم.', causes: 'التهاب السرّة، ويحتاج علاج من الطبيب.', advice: 'روحي لطبيب الأطفال أو المستشفى اليوم.' },
    cord_gran: { level: 1, title: 'ممكن تكون لحمية بسيطة', body: 'أحياناً بعد ما تطيح السرّة يبقى نسيج وردي رطب صغير.', causes: 'نمو نسيج بسيط بمكان السرّة (حبيبوم سرّي)، وعادة غير خطير.', advice: 'خليها نظيفة ونشفانة، وخلّي طبيب الأطفال يشوفها لأن أحياناً تحتاج علاج بسيط بالعيادة.' },

    // ---------- لون الخروج ----------
    st1: { q: 1, bold: 'شلون لون خروج طفلكِ؟', opts: [['أسود أو أخضر غامق ولزج', 'st_black_r'], ['أصفر أو خردلي بيه حبيبات', 'st_yellow'], ['أخضر', 'st_green'], ['أبيض أو رمادي أو فاتح كلش', 'st_white'], ['بيه دم أحمر، أو مائي وكثير', 'st_blood']] },
    st_black_r: { d: [[3, 'st_mec'], [999, 'st_black_late']] },
    st_mec: { level: 0, title: 'هذا العقي (أول خروج)', body: 'بعمره {d}، الخروج الأسود اللزج طبيعي، اسمه العقي.', causes: 'العقي يتكوّن ببطن الأم، ويطلع بأول يومين، وبعدين يتحوّل لأخضر بني باليوم 3–4، وأصفر باليوم 5 تقريباً.', advice: 'إذا ما طلع العقي أبد خلال أول 24 ساعة، بلّغي الطبيب. إذا الخروج بقى أسود بعد اليوم 4، راجعي.' },
    st_black_late: { level: 2, title: 'الخروج الأسود بهذا العمر يحتاج تقييم', body: 'بعمره {d}، الخروج المفروض صار أصفر أو أخضر. الأسود بعد أول أيام يحتاج فحص اليوم.', causes: 'ممكن دم مهضوم، وأحياناً دم بلعه الطفل من حلمة متشققة. الطبيب يفرّق.', advice: 'خلي صورة للحفاظ أو خذيه وياكِ، وروحي لطبيب الأطفال اليوم.' },
    st_yellow: { level: 0, title: 'لون طبيعي', body: 'الأصفر أو الخردلي بيه حبيبات هو اللون الطبيعي لخروج الطفل الرضيع طبيعياً، وبالحليب الصناعي يكون أفتح وأثخن.', causes: 'هضم الحليب الطبيعي.', advice: 'عدد مرات الخروج يختلف: بالأسابيع الأولى غالباً 3 مرات أو أكثر يومياً، وبعد 6 أسابيع ممكن يقل.' },
    st_green: { level: 0, title: 'الأخضر غالباً طبيعي', body: 'الخروج الأخضر يصير أحياناً وغالباً طبيعي إذا الطفل مرتاح ويرضع ويزيد وزن.', causes: 'أسرع مرور للحليب، أو أكثر من الحليب الأول بالرضعة، أو حليب صناعي معيّن.', advice: 'خلّيه يكمل الرضعة من ثدي قبل ما تبدلين. إذا صار مائي وكثير، أو عنده حرارة أو خمول، راجعي.' },
    st_white: { level: 2, title: 'الخروج الفاتح كلش يحتاج فحص اليوم', body: 'الخروج الأبيض أو الرمادي أو الفاتح جداً (لون الطين) مو طبيعي ويحتاج تقييم سريع، خصوصاً إذا الطفل مصفر أو بوله غامق.', causes: 'ممكن يكون انسداد بقنوات الصفراء، والتشخيص المبكر مهم كلش.', advice: 'صوّري الحفاظ وروحي لطبيب الأطفال اليوم.' },
    st_blood: { q: 1, bold: 'الطفل شلون حالته؟', opts: [['مرتاح ويرضع زين، بس خيط دم أو شوية', 'st_blood_mid'], ['خامل، أو عنده حرارة، أو ما يرضع، أو حفاظاته ناشفة', 'st_blood_red']] },
    st_blood_mid: { level: 1, title: 'الدم بالخروج يحتاج فحص', body: 'خيط الدم ويه خروج طفل مرتاح غالباً بسيط، بس الأفضل يشوفه الطبيب.', causes: 'شق صغير بفتحة الشرج من الإمساك، أو حساسية بروتين الحليب.', advice: 'صوّري الحفاظ وراجعي طبيب الأطفال خلال يوم.' },
    st_blood_red: { level: 2, title: 'الطفل يحتاج فحص اليوم', body: 'الدم أو الإسهال ويه خمول أو حرارة أو قلة رضاعة أو جفاف يحتاج تقييم اليوم.', causes: 'التهاب بالأمعاء أو جفاف، والطبيب يحدد.', advice: 'روحي لطبيب الأطفال أو المستشفى اليوم، واستمري بالرضاعة.' },

    // ---------- الطفل ما خرج ----------
    bc1: { q: 1, bold: 'هل بطنه منتفخ وقاسي، أو يرجّع أخضر، أو ما يرضع زين؟', opts: [['لا، مرتاح ويرضع', 'bc2'], ['نعم', 'bc_red']] },
    bc2: { q: 1, bold: 'شنو رضاعته؟', opts: [['طبيعية بس', 'bc_breast_r'], ['حليب صناعي أو مختلط', 'bc_formula']] },
    bc_breast_r: { d: [[42, 'bc_breast_young'], [999, 'bc_breast_old']] },
    bc_breast_young: { level: 1, title: 'نحتاج نطمئن إنه يرضع كفاية', body: 'بعمره {d}، الطفل الرضيع طبيعياً عادة يخرج 2–3 مرات أو أكثر يومياً. قلة الخروج بالأسابيع الأولى ممكن تعني إنه ما ياخذ حليب كافي.', causes: 'رضاعة غير كافية أو التقام مو صحيح، ونادراً سبب بالأمعاء.', advice: 'عدّي الحفاظات المبللة، رضّعيه 8–12 مرة باليوم، وتأكدي من الالتقام. راجعي الطبيب أو استشارية الرضاعة خلال يوم حتى يوزنون الطفل.' },
    bc_breast_old: { level: 0, title: 'طبيعي عند الرضيع طبيعياً', body: 'بعمره {d}، الطفل اللي يرضع طبيعياً ممكن يقعد يومين أو أكثر بدون خروج، وهذا طبيعي إذا لما يطلع يكون طري، والطفل مرتاح ويرضع.', causes: 'حليب الأم يُمتص تقريباً كله فيبقى فضلات قليلة.', advice: 'تمرين الدراجة لرجليه، تدليك بطنه باتجاه عقارب الساعة، وحمّام دافي. لا تعطينه ماي أو أعشاب أو تحاميل بدون سؤال الطبيب. إذا صار الخروج قاسي مثل الحبوب، أو بيه دم، راجعي.' },
    bc_formula: { level: 0, title: 'الإمساك ويه الحليب الصناعي', body: 'الحليب الصناعي ممكن يخلي الخروج أثخن وأقل.', causes: 'نوع الحليب، أو تحضيره مركّز أكثر من اللازم.', advice: 'حضّري الحليب بالضبط حسب تعليمات العلبة (لا تزيدين البودرة)، تمرين الدراجة وتدليك البطن. لا تبدلين الحليب أو تعطين شي ثاني بدون سؤال الطبيب. إذا الخروج قاسي وبيه دم أو استمر، راجعي.' },
    bc_red: { level: 2, title: 'الطفل يحتاج فحص اليوم', body: 'قلة الخروج ويه انتفاخ وقسوة البطن، أو ترجيع أخضر، أو قلة رضاعة يحتاج تقييم اليوم.', causes: 'الطبيب يستبعد انسداد بالأمعاء.', advice: 'روحي لطبيب الأطفال أو المستشفى اليوم.' },

    // ---------- ترجيع الطفل ----------
    bv1: { q: 1, bold: 'شلون الترجيع؟', opts: [['كمية قليلة بعد الرضعة والطفل مرتاح ويزيد وزن', 'bv_ok'], ['قوي يطير لمسافة، وبعد كل رضعة', 'bv_proj'], ['لونه أخضر أو أصفر غامق، أو بيه دم', 'bv_bile'], ['ويّاه حرارة أو خمول أو حفاظات ناشفة', 'bv_red'], ['يبكي ويقوّس ظهره ويرفض الرضعة', 'bv_gerd']] },
    bv_ok: { level: 0, title: 'ترجيع طبيعي (قلس)', body: 'رجوع كمية قليلة من الحليب بعد الرضعة شائع كلش، وأكثر من نص الأطفال الرضّع يسوونه.', causes: 'صمام المعدة بعده ضعيف، ويتحسن ويه العمر، وأغلبه يروح بعمر سنة.', advice: 'طلّعي الغازات خلال الرضعة، خلّيه بوضع عمودي 20–30 دقيقة بعدها، ورضعات أصغر وأكثر. ينام دائماً على ظهره حتى لو يرجّع.' },
    bv_proj: { level: 2, title: 'الترجيع القوي المتكرر يحتاج فحص اليوم', body: 'الترجيع القوي اللي يطير بعد كل رضعة، خصوصاً بعمر 2–8 أسابيع، يحتاج تقييم اليوم.', causes: 'الطبيب يستبعد تضيّق فتحة المعدة (تضيّق البواب)، وعلاجه سهل إذا انكشف مبكر.', advice: 'روحي لطبيب الأطفال اليوم.' },
    bv_bile: { level: 2, title: 'الترجيع الأخضر يحتاج مراجعة بسرعة', body: 'الترجيع الأخضر أو الأصفر الغامق أو اللي بيه دم مو طبيعي عند الرضيع.', causes: 'الترجيع الأخضر ممكن يعني انسداد بالأمعاء ويحتاج تقييم سريع.', advice: 'روحي للمستشفى هسه حتى يطمئنون عليه.' },
    bv_red: { level: 2, title: 'الطفل يحتاج فحص اليوم', body: 'الترجيع ويه حرارة أو خمول أو قلة الحفاظات المبللة يحتاج تقييم اليوم.', causes: 'عدوى أو جفاف، والطبيب يحدد.', advice: 'روحي لطبيب الأطفال أو المستشفى اليوم.' },
    bv_gerd: { level: 1, title: 'ممكن يكون ارتجاع مزعج', body: 'إذا الطفل يبكي ويقوّس ظهره ويرفض الرضعة ويه الترجيع، الأفضل يشوفه الطبيب.', causes: 'ارتجاع يسبب إزعاج، أو أحياناً حساسية بروتين حليب البقر.', advice: 'راجعي طبيب الأطفال خلال يوم أو يومين، وسجّلي وزنه ومتى يصير.' },

    // ---------- المغص ----------
    col1: { q: 1, bold: 'هل ويه البكاء شي من هذني: حرارة، ترجيع أخضر، بطن منتفخ وقاسي، رفض الرضاعة، أو بكاء حاد ما يشبه بكاه؟', opts: [['لا، يبكي بس وباقي وقته زين', 'col_ok'], ['نعم', 'col_red']] },
    col_ok: { level: 0, title: 'المغص والغازات', body: 'بعمره {d}، المغص شائع: بكاء أكثر من 3 ساعات باليوم، غالباً بالمساء، عند طفل صحي ويرضع ويزيد وزن. يبدي بعمر أسبوعين، أقواه بعمر 6 أسابيع، ويروح بعمر 3–4 أشهر.', causes: 'سببه الدقيق مو معروف: جهاز الهضم بعده يتطور، والغازات من بلع الهوا.', advice: 'شيليه عمودي وطلّعي الغازات خلال الرضعة، دلّكي بطنه باتجاه عقارب الساعة، حرّكي رجليه مثل الدراجة، الهزّ الهادئ وصوت "ششش" يريحه. تأكدي من الالتقام حتى يقل بلع الهوا. لا تعطينه ماي أو يانسون أو أعشاب قبل 6 أشهر. وإذا تعبتي، خليه بسريره بأمان وارتاحي دقائق، ولا تهزّينه بقوة أبد.' },
    col_red: { level: 2, title: 'هذا البكاء يحتاج فحص اليوم', body: 'البكاء ويه حرارة أو ترجيع أخضر أو بطن قاسي أو رفض الرضاعة مو مغص عادي.', causes: 'الطبيب يستبعد عدوى أو انسداد أو فتق.', advice: 'روحي لطبيب الأطفال أو المستشفى اليوم.' },

    // ---------- الإدرار ----------
    ur1: { q: 1, bold: 'كم حفاظ مبلل يسوي باليوم؟', opts: [['حسب عمره أو أكثر', 'ur_ok'], ['أقل من المتوقع لعمره', 'ur2']] },
    ur2: { q: 1, bold: 'هل عنده شي من هذني: فم ناشف، يافوخ غاطس، بول غامق، نعسان كثير، أو بلورات برتقالية بالحفاظ بعد اليوم الثالث؟', opts: [['لا', 'ur_mid'], ['نعم', 'ur_red']] },
    ur_ok: { level: 0, title: 'الإدرار طبيعي', body: 'بعمره {d}: اليوم الأول حفاظ واحد على الأقل، الثاني 2، الثالث 3، الرابع 4، ومن اليوم الخامس 6 حفاظات ثقيلة أو أكثر.', causes: 'كثرة الحفاظات المبللة من أفضل العلامات إنه يرضع كفاية.', advice: 'استمري بالرضاعة حسب طلبه. البول المفروض يكون فاتح وبدون ريحة قوية.' },
    ur_mid: { level: 1, title: 'نحتاج نطمئن إنه يرضع كفاية', body: 'بعمره {d}، قلة الحفاظات المبللة عن المتوقع ممكن تعني إنه ما ياخذ حليب كافي.', causes: 'رضاعة قليلة، أو التقام غير فعّال.', advice: 'رضّعيه 8–12 مرة باليوم، صحّيه للرضعة إذا نام أكثر من 3 ساعات بالأسابيع الأولى، وراجعي الطبيب أو استشارية الرضاعة اليوم أو باجر حتى يوزنونه.' },
    ur_red: { level: 2, title: 'ممكن يكون عنده جفاف', body: 'قلة البول ويه فم ناشف أو يافوخ غاطس أو نعاس شديد ممكن تعني جفاف.', causes: 'قلة الحليب، أو ترجيع أو إسهال، أو حرارة.', advice: 'روحي لطبيب الأطفال أو المستشفى اليوم، واستمري بالرضاعة بالطريق.' },

    // ---------- الشبع ----------
    full1: { q: 1, bold: 'هل حفاظاته المبللة حسب عمره، ووزنه يزيد؟', opts: [['نعم، بس أحسه يريد يرضع كثير', 'full_ok'], ['لا، أو ما أعرف', 'full_mid']] },
    full_ok: { level: 0, title: 'علامات إن طفلكِ شبعان', body: 'علامات الشبع: يترك الثدي بنفسه، إيدينه مرخيات ومفتوحات، يبين مرتاح أو ينعس، تسمعين بلعه خلال الرضعة، الحفاظات المبللة حسب عمره، الخروج أصفر من اليوم الخامس، ويرجع لوزن الولادة بعمر أسبوعين تقريباً.', causes: 'كثرة الرضاعة أحياناً طبيعية: الطفل يمر بطفرات نمو (بعمر 2–3 أسابيع، 6 أسابيع، و3 أشهر) يرضع بيها أكثر حتى يزيد الحليب.', advice: 'رضّعيه حسب طلبه 8–12 مرة باليوم، خليه يكمل الثدي الأول قبل الثاني، تلامس الجلد للجلد يزيد الحليب، واشربي وكلي زين. الرضاعة المتكررة تزيد إنتاج الحليب.' },
    full_mid: { level: 1, title: 'نحتاج نطمئن على رضاعته', body: 'بعمره {d}، إذا الحفاظات أقل من المتوقع أو الوزن ما يزيد، الأفضل نقيّم الرضاعة.', causes: 'التقام غير صحيح، أو رضعات قليلة، أو قلة إدرار الحليب.', advice: 'عدّي الحفاظات المبللة اليوم، وراجعي الطبيب أو استشارية الرضاعة خلال يوم حتى يوزنونه ويشوفون الرضعة. لا تبدين حليب صناعي قبل ما تستشيرين.' },

    // ---------- الالتقام ----------
    lat1: { q: 1, bold: 'شنو المشكلة بالرضاعة؟', opts: [['ما ياخذ الثدي، أريد أتعلم الالتقام الصحيح', 'lat_how'], ['الرضاعة تؤلمني أو حلمتي متشققة', 'lat_pain'], ['ثديي محتقن أو بيه ألم واحمرار', 'bre1']] },
    lat_how: { level: 0, title: 'خطوات الالتقام الصحيح', body: '1) شيليه قريب منكِ، بطنه على بطنكِ، وراسه ورقبته وجسمه بخط واحد. 2) خلي خشمه مقابل الحلمة. 3) انتظري لحد ما يفتح حلگه كبير مثل التثاؤب. 4) قرّبيه للثدي (مو الثدي له)، وذقنه يلمس الثدي أول.', causes: 'علامات الالتقام الصح: حلگه مفتوح كبير، شفايفه مقلوبة لبرّا، ذقنه لازگة بالثدي، يبين من الهالة فوگ شفته العليا أكثر من تحت، خدوده مدوّرة مو غاطسة، مص بطيء وعميق وتسمعين البلع، وما يوجعكِ بعد أول ثواني.', advice: 'إذا وجعكِ، دخلي إصبعكِ النظيف بزاوية حلگه حتى يفك، وعيدي المحاولة. تلامس الجلد للجلد يساعده يلقم. إذا استمرت الصعوبة، استشارية الرضاعة تساعدكِ، والطبيب يشوف إذا عنده ربطة لسان.' },
    lat_pain: { level: 1, title: 'الألم بالرضاعة غالباً من الالتقام', body: 'الرضاعة المفروض ما توجع بعد أول ثواني. الألم والتشقق غالباً سببه التقام سطحي.', causes: 'الطفل ماسك الحلمة بس بدون الهالة، أو ربطة لسان، أو التهاب فطري.', advice: 'راجعي خطوات الالتقام، ودهني الحلمة بقطرات من حليبكِ وخليها تنشف بالهوا. راجعي استشارية الرضاعة أو الطبيب خلال يوم أو يومين حتى يشوفون الرضعة.' },

    // ---------- نوم الطفل ----------
    bs1: { q: 1, bold: 'شنو تلاحظين على نومه؟', opts: [['ما ينام زين أو يصحى كثير', 'bs_ok'], ['نعسان كثير وصعب يصحى للرضعة', 'bs_red'], ['يبكي وما يهدى أبد، أو عنده حرارة', 'col_red']] },
    bs_ok: { level: 0, title: 'نوم الطفل الرضيع', body: 'بعمره {d}، الطفل ينام تقريباً 14–17 ساعة باليوم بس على فترات قصيرة، ويصحى كل 2–3 ساعات يرضع. هذا طبيعي ومهم لنموه، وما يميّز الليل من النهار قبل عمر 3 أشهر تقريباً.', causes: 'معدته صغيرة وتحتاج رضعات متكررة، والساعة البيولوجية بعدها تتكوّن.', advice: 'بالنهار ضوء وحركة، وبالليل إضاءة خافتة وهدوء. روتين ثابت قبل النوم (حمّام، رضعة، تهويدة). نيّميه على ظهره، بسريره الخاص بغرفتكِ، على فراش ثابت بدون مخدات أو ألعاب أو بطانيات رخوة، ولا تخلين حرارة الغرفة عالية.' },
    bs_red: { level: 2, title: 'النعاس الشديد يحتاج فحص اليوم', body: 'إذا الطفل نعسان كثير وصعب تصحّينه للرضعة، يحتاج تقييم اليوم.', causes: 'جفاف، أو صفار عالي، أو عدوى، والطبيب يحدد.', advice: 'روحي لطبيب الأطفال أو المستشفى اليوم.' },

    // ---------- طفح الحفاظ ----------
    nr1: { q: 1, bold: 'شلون الطفح؟', opts: [['احمرار بمكان الحفاظ بس', 'nr_ok'], ['أحمر غامق بالطيّات ويّاه نقاط حمرة حوله', 'nr_fungal'], ['فقاعات أو قيح، أو ويّاه حرارة', 'nr_red']] },
    nr_ok: { level: 0, title: 'طفح الحفاظ وشلون تتجنبيه', body: 'طفح الحفاظ شائع كلش، وأغلبه يخف خلال 3–4 أيام بالعناية الصح.', causes: 'رطوبة البول والخروج على الجلد مدة طويلة، والاحتكاك.', advice: 'بدّلي الحفاظ أول ما يتبلل أو يتوسخ، نظّفي بماي فاتر وقطنة بدل المناديل المعطّرة، نشّفي بالطبطبة مو بالفرك، خليه بدون حفاظ وقت يومياً حتى يتهوّى، ولا تضيّقين الحفاظ. إذا ما تحسّن خلال 3 أيام، راجعي.' },
    nr_fungal: { level: 1, title: 'ممكن يكون طفح فطري', body: 'الاحمرار الغامق اللي يدخل بالطيّات وحوله نقاط حمرة صغيرة غالباً فطريات.', causes: 'التهاب فطري (مونيليا) بمكان الحفاظ.', advice: 'خليه نشفان ومتهوّي، وراجعي طبيب الأطفال حتى يحدد العلاج.' },
    nr_red: { level: 2, title: 'الطفح يحتاج فحص اليوم', body: 'الفقاعات أو القيح أو الحرارة ويه الطفح يحتاج تقييم اليوم.', causes: 'عدوى بكتيرية بالجلد.', advice: 'روحي لطبيب الأطفال اليوم.' },

    // ---------- الصفار ----------
    jd1: { d: [[1, 'jd_24'], [14, 'jd_q'], [999, 'jd_late']] },
    jd_q: { q: 1, bold: 'هل الصفار وصل للبطن والرجلين، أو الطفل نعسان كثير وما يرضع زين، أو خروجه فاتح وبوله غامق؟', opts: [['لا، بالوجه والعيون بس، ويرضع زين', 'jd_mid'], ['نعم', 'jd_red']] },
    jd_24: { level: 2, title: 'الصفار بأول 24 ساعة يحتاج فحص', body: 'الصفار اللي يبين بأول يوم من الولادة مو مثل الصفار العادي، ويحتاج فحص اليوم.', causes: 'الطبيب يستبعد تكسّر الدم أو اختلاف فصيلة الدم.', advice: 'بلّغي الطبيب أو الممرضة هسه.' },
    jd_mid: { level: 1, title: 'صفار الطفل يحتاج فحص نسبة', body: 'بعمره {d}، الصفار البسيط شائع ويبين باليوم 2–3، بس الأفضل نقيس نسبته.', causes: 'كبد الطفل بعده يتعلّم يتخلص من البيليروبين.', advice: 'رضّعيه كثير (8–12 مرة باليوم)، وراجعي طبيب الأطفال اليوم أو باجر لقياس النسبة. لا تعتمدين على الشمس للعلاج.' },
    jd_red: { level: 2, title: 'الصفار يحتاج فحص اليوم', body: 'الصفار اللي ينتشر للبطن والرجلين، أو ويه نعاس وقلة رضاعة أو خروج فاتح، يحتاج تقييم اليوم.', causes: 'نسبة بيليروبين عالية، أو سبب بالكبد.', advice: 'روحي لطبيب الأطفال أو المستشفى اليوم.' },
    jd_late: { level: 1, title: 'الصفار المستمر يحتاج فحص', body: 'بعمره {d}، الصفار اللي يستمر بعد أسبوعين يحتاج فحص حتى لو الطفل زين.', causes: 'غالباً صفار حليب الأم وهو غير ضار، بس لازم نستبعد أسباب بالكبد.', advice: 'راجعي طبيب الأطفال خلال يوم أو يومين، ولاحظي لون الخروج والبول.' },

    // ===================== بعد الولادة: الأم =====================
    // ---------- جرح القيصرية ----------
    cs1: { level: 0, title: 'العناية بجرح القيصرية', body: 'جرح القيصرية يلتئم من برّا خلال 1–2 أسبوع، ومن جوّا يحتاج 6 أسابيع أو أكثر.', causes: 'الشد والخدر حول الجرح طبيعي، والخدر ممكن يستمر أشهر.', advice: 'تكدرين تتسبحين عادي من اليوم الثاني تقريباً، نشّفي الجرح بالطبطبة. ملابس قطنية واسعة وسروال عالي الخصر. اسندي الجرح بمخدة وقت الكحة أو الضحك. تمشّي من وقت مبكر، ولا تشيلين شي أثقل من طفلكِ لمدة 6 أسابيع. لاحظي علامات الالتهاب.' },

    // ---------- جرح العجان ----------
    pe1: { level: 0, title: 'العناية بجرح قص العجان', body: 'جرح العجان يلتئم غالباً خلال 2–3 أسابيع، والخيوط تذوب لوحدها.', causes: 'الألم والانتفاخ بالأيام الأولى طبيعي ويخف تدريجياً.', advice: 'بدّلي الفوطة كل 4 ساعات تقريباً، واغسلي بماي فاتر بعد الحمام من قدّام لورا ونشّفي بالطبطبة. صبّي ماي فاتر وقت التبول يخفف الحرقة. كمادة باردة ملفوفة بقماش 10–20 دقيقة بالأيام الأولى. اقعدي على مخدة طرية. ماي وألياف حتى الخروج يكون طري. تمارين قاع الحوض تساعد الالتئام.' },

    // ---------- علامات التهاب الجرح والسوائل ----------
    wi1: { q: 1, bold: 'شنو تلاحظين على الجرح؟', opts: [['سائل شفاف أو وردي قليل', 'wi_serous'], ['احمرار أو سخونة حول الجرح يزيد', 'wi2'], ['إفرازات صفراء أو خضراء، أو ريحة', 'wi2'], ['الجرح انفتح', 'wi2']] },
    wi2: { q: 1, bold: 'هل ويّاه حرارة 38 أو أكثر، أو رجفة، أو ألم يزيد كثير؟', opts: [['لا', 'wi_mid'], ['نعم', 'wi_red']] },
    wi_serous: { level: 0, title: 'سائل بسيط من الجرح', body: 'السائل الشفاف أو الوردي القليل بالأيام الأولى ممكن يكون طبيعي.', causes: 'سوائل الالتئام العادية.', advice: 'نظّفي ونشّفي، ولاحظي: إذا زاد، أو صار أصفر أو أخضر، أو ويّاه ريحة أو احمرار أو حرارة، راجعي.' },
    wi_mid: { level: 1, title: 'ممكن يكون التهاب بالجرح', body: 'الاحمرار اللي يزيد، أو الإفرازات الصفراء أو الخضراء، أو الريحة، أو انفتاح الجرح، علامات التهاب.', causes: 'التهاب بكتيري بمكان الجرح.', advice: 'راجعي طبيبتكِ اليوم أو باجر، والطبيبة تحدد العلاج. خلي الجرح نظيف ونشفان.' },
    wi_red: { level: 2, title: 'الالتهاب ويه حرارة يحتاج تقييم اليوم', body: 'التهاب الجرح ويه حرارة أو رجفة أو ألم يزيد كثير يحتاج تقييم اليوم.', causes: 'الالتهاب ممكن ينتشر، ويحتاج علاج سريع.', advice: 'روحي للمستشفى أو طبيبتكِ اليوم.' },

    // ---------- النفاس ----------
    lo1: { q: 1, bold: 'شلون النزف؟', opts: [['أحمر بأول أيام، وبعدين يفتح لونه تدريجياً', 'lo_ok'], ['يملي فوطة بساعة أو أقل، أو كتل كبيرة', 'lo_red'], ['ريحته كريهة، أو ويّاه حرارة أو ألم بالبطن', 'lo_inf']] },
    lo_ok: { level: 0, title: 'دم النفاس الطبيعي', body: 'النفاس يكون أحمر بأول 3–4 أيام، وبعدين وردي أو بني، وبعدين أصفر أو أبيض، ويستمر لحد 6 أسابيع تقريباً.', causes: 'الرحم يرجع لحجمه ويطلع بطانته. أحياناً يزيد شوية ويه الرضاعة أو الحركة.', advice: 'استعملي فوط (مو سدادات)، بدّليها بانتظام، وارتاحي. إذا رجع أحمر كثير بعد ما خف، أو صار كتل كبيرة، راجعي.' },
    lo_red: { level: 2, title: 'النزيف الكثير يحتاج مراجعة بسرعة', body: 'إذا الدم يملي فوطة بساعة أو أقل، أو كتل كبيرة، يحتاج تقييم هسه.', causes: 'نزيف ما بعد الولادة، ممكن من بقايا مشيمة أو ارتخاء الرحم.', advice: 'روحي للمستشفى هسه ويه أحد من أهلكِ.' },
    lo_inf: { level: 2, title: 'ممكن يكون التهاب بالرحم', body: 'ريحة النفاس الكريهة، أو الحرارة، أو ألم البطن تحتاج تقييم اليوم.', causes: 'التهاب بطانة الرحم بعد الولادة.', advice: 'روحي لطبيبتكِ أو المستشفى اليوم.' },

    // ---------- الثدي ----------
    bre1: { q: 1, bold: 'شنو تحسّين بالثدي؟', opts: [['امتلاء وتحجّر بالثديين', 'bre_eng'], ['منطقة حمرة ومؤلمة بثدي واحد', 'bre2']] },
    bre2: { q: 1, bold: 'هل ويّاها حرارة أو أعراض مثل الإنفلونزا؟', opts: [['لا', 'bre_mid'], ['نعم', 'bre_red']] },
    bre_eng: { level: 0, title: 'احتقان الثدي', body: 'امتلاء الثديين وتحجّرهم شائع باليوم 3–5 لما ينزل الحليب.', causes: 'زيادة الحليب والسوائل بالثدي.', advice: 'رضّعي كثير وحسب الطلب، كمادة دافية قبل الرضعة وباردة بعدها، وإذا الثدي قاسي كلش اعصري شوية باليد حتى يلين ويلقم الطفل. لبس صدرية مريحة مو ضيقة.' },
    bre_mid: { level: 1, title: 'ممكن تكون قناة مسدودة أو بداية التهاب', body: 'المنطقة الحمرة المؤلمة بثدي واحد غالباً قناة مسدودة أو بداية التهاب.', causes: 'احتقان الحليب بجزء من الثدي.', advice: 'استمري بالرضاعة من الثديين، كمادات باردة بين الرضعات، وارتاحي. إذا ما تحسّن خلال 24 ساعة، راجعي طبيبتكِ.' },
    bre_red: { level: 2, title: 'ممكن يكون التهاب الثدي', body: 'الاحمرار والألم ويه الحرارة ممكن يكون التهاب الثدي ويحتاج تقييم اليوم.', causes: 'التهاب الثدي، وأحياناً يحتاج علاج من الطبيبة.', advice: 'راجعي طبيبتكِ اليوم، واستمري بالرضاعة لأن هذا يساعد ويه الحليب آمن للطفل.' },

    // ---------- المزاج ----------
    md1: { q: 1, ask: 'شكراً إنكِ شاركتيني 💜 ', bold: 'شلون تحسّين بالأيام الأخيرة؟', opts: [['أبكي بسهولة ومزاجي متقلب، من كم يوم', 'md_blues'], ['حزن أو قلق مستمر أكثر من أسبوعين', 'md_mid'], ['تجيني أفكار أأذي نفسي أو الطفل', 'md_red'], ['تجيني أفكار مخيفة مفاجئة إن طفلي يتأذى، وأخاف منها', 'md_intr'], ['أريد أعرف متى أحتاج مساعدة عاجلة', 'md_emerg']] },
    md_blues: { level: 0, title: 'كآبة ما بعد الولادة (Baby blues)', body: 'أكثر من نص الأمهات يحسّن بتقلب المزاج والبكاء بأول أسبوعين بعد الولادة، وهذا يروح لوحده.', causes: 'تغيّر الهرمونات الكبير، وقلة النوم، والتعب.', advice: 'ارتاحي متى ما ينام الطفل، اقبلي المساعدة من أهلكِ، كلي زين، واحكي عن شعوركِ. إذا استمر أكثر من أسبوعين أو زاد، راجعي.' },
    md_mid: { level: 1, title: 'تستاهلين دعم', body: 'الحزن أو القلق اللي يستمر أكثر من أسبوعين ممكن يكون اكتئاب أو قلق ما بعد الولادة، وهو شائع وله علاج.', causes: 'تغيّر الهرمونات، التعب، والضغوط. هذا مو ضعف منكِ.', advice: 'احكي ويه طبيبتكِ هذا الأسبوع. خلي أحد قريب يعرف شلون تحسّين.' },
    md_red: { level: 2, title: 'إنتِ مهمة، ونحتاج نساعدكِ اليوم', body: 'هاي الأفكار ممكن تصير ويه اكتئاب ما بعد الولادة، ووجود المساعدة اليوم مهم.', causes: 'حالة صحية لها علاج، وإنتِ مو لوحدكِ.', advice: 'احكي هسه ويه أحد قريب يقعد وياكِ، وتواصلي ويه طبيبتكِ أو روحي للمستشفى اليوم. إذا تحسّين إنكِ ممكن تأذين نفسكِ، روحي للمستشفى هسه.' },

    // ---------- جديد: المزاج (أفكار اقتحامية وعلامات الطوارئ) ----------
    md_intr: { level: 1, title: 'أفكار اقتحامية، وإنتِ مو أم سيئة', body: 'هاي اسمها «أفكار اقتحامية»: صور أو أفكار مخيفة تجي فجأة بدون ما تريدينها، مثل إن الطفل يوگع أو يتأذى. كثير أمهات تجيهن بعد الولادة، وأحياناً ترتبط بقلق أو وسواس ما بعد الولادة. خوفكِ منها وانزعاجكِ هو بالضبط الدليل إنكِ ما تريدين تأذينه، وهي ما تعني إنكِ راح تسوينها.', causes: 'قلق ما بعد الولادة أو الوسواس القهري، ويه التعب وقلة النوم وتغيّر الهرمونات، وحبكِ وحرصكِ الكبير على الطفل.', advice: 'احكيها لطبيبتكِ أو مختصة نفسية، ما راح يحكمون عليكِ، لأن هاي حالة معروفة وتتحسن كلش ويه العلاج النفسي. لما تجيكِ الفكرة: سمّيها بقلبكِ «هاي فكرة قلق، مو حقيقة»، خذي نفس بطيء 4 ثواني وطلّعيه 6، وخليها تمر بدون ما تحاربينها أو تكررين الفحص كل شوية. نامي كم ساعة متواصلة إذا أحد يگدر يشيل الطفل. وإذا صارت الأفكار رغبة أو نية حقيقية للأذى، أو ويّاها أصوات أو تخيلات غريبة، روحي للطوارئ فوراً.' },
    md_emerg: { level: 2, title: 'متى تطلبين مساعدة طبية عاجلة؟', body: 'روحي للطوارئ فوراً، أو خلي أحد يوديكِ هسه، إذا صار عندكِ أي شي من هذا:\n• أفكار أو نية تأذين نفسكِ أو طفلكِ.\n• تسمعين أو تشوفين أشياء غيركِ ما يشوفها (هلوسة).\n• أفكار غريبة إنتِ متأكدة منها والكل يگول مو صحيحة (أوهام).\n• ارتباك شديد، ما تعرفين وين إنتِ أو شنو دا يصير.\n• ما تگدرين تنامين أبد لأيام حتى لما الطفل نايم.', causes: 'هاي العلامات ممكن تكون اكتئاب شديد أو ذهان ما بعد الولادة، وهي حالة طبية طارئة لها علاج، مو ضعف ولا ذنب منكِ.', advice: 'لا تبقين وحدكِ، وخلي شخص بالغ يقعد وياكِ ويه الطفل. روحي لأقرب طوارئ أو اتصلي بالإسعاف. كلما كانت المساعدة أسرع، كان التحسن أسرع. هذا المحتوى للتوعية وما يغني عن الطبيبة.' },

    // ---------- جديد: الارتباط بالطفل والإرهاق وصورة الجسد ----------
    bd1: { q: 1, ask: 'شكراً لأنكِ حكيتيلي 💜 ', bold: 'شنو أقرب شي لإحساسكِ؟', opts: [['أحس بالذنب لأن ما حسيت بحب فوري لطفلي', 'bd_love'], ['أحس مقصّرة ويه البيت ونفسي وطفلي، والمراية تتعبني', 'bd_tired'], ['حزن أو ضيق مستمر أكثر من أسبوعين', 'md_mid']] },
    bd_love: { level: 0, title: 'إنتِ مو أم سيئة', body: 'مو كل أم تحس بالحب الغامر من أول لحظة. عند كثير أمهات الارتباط ينمو شوية شوية، ويه الرضعات والحضن والسهر، وممكن ياخذ أسابيع أو أشهر، وهذا طبيعي. حرصكِ وسؤالكِ هو بحد ذاته حب.', causes: 'تعب الولادة، وقلة النوم، وتغيّر الهرمونات، وأحياناً ولادة صعبة أو توقعات عالية من حچي الناس والسوشيال ميديا.', advice: 'ارفقي بنفسكِ وخلي الخطوات صغيرة: حضن جلد لجلد كم دقيقة، باوعي بعيونه وحاچيه أو غنيله وإنتِ ترضعين، وتمشّي بيه شوية. لا تقارنين نفسكِ بغيركِ. وإذا بعد أسبوعين بقيتِ تحسين بفراغ أو حزن، أو ما تحسين بأي متعة، احكي ويه طبيبتكِ، لأن هذا ممكن يكون اكتئاب ما بعد الولادة وله علاج.' },
    bd_tired: { level: 0, title: 'ما مطلوب منكِ تكونين كاملة', body: 'فترة ما بعد الولادة مو سباق ترتيب بيت ولا رجوع سريع لشكلكِ. جسمكِ حمل وولد، ويحتاج أشهر حتى يرجع، وهذا مو تقصير منكِ.', causes: 'الإرهاق وقلة النوم، وتغيّرات الجسم الطبيعية (البطن، الوزن، الجلد، الشعر)، وضغط التوقعات.', advice: 'قللي المطلوب: كل يوم اختاري شغلة وحدة بس للبيت، والباقي يستنى. اقبلي المساعدة وگولي بوضوح شنو تحتاجين (طبخة، غسيل، أحد يشيل الطفل ساعة حتى تنامين). كلي وجبات بسيطة واشربي ماي، وتمشّي 10 دقائق لما تگدرين. ابعدي عن المراية والصور المقارنة هسه، وگولي لنفسكِ: «جسمي سوى شي عظيم». وإذا التعب ويّاه ضيق ما يروح أكثر من أسبوعين، احكي ويه طبيبتكِ.' },

    // ---------- جديد: العلاقة الزوجية والدعم ----------
    cp1: { q: 1, ask: 'سؤالكِ طبيعي وكثير أمهات يسألنه 💜 ', bold: 'شنو أقرب شي لوضعكِ؟', opts: [['زوجي يحس إني بعيدة، وأني ما عندي طاقة للحچي ولا للعلاقة', 'cp_ok'], ['أحس بألم أو نزف وقت العلاقة', 'cp_pain']] },
    cp_ok: { level: 0, title: 'قلة الطاقة بعد الولادة مفهومة، وما تعني قلة حب', body: 'فتور الرغبة والطاقة بعد الولادة شائع كلش، خصوصاً ويه السهر والرضاعة، وهذا مؤقت وما يعني إنكِ ما تحبين زوجكِ.', causes: 'التعب وقلة النوم، وتغيّر الهرمونات (خصوصاً ويه الرضاعة، وممكن يسبب جفاف)، والانشغال الكامل بالطفل، وأحياناً تعب نفسي أو قلق.', advice: 'اختاري وقت هادئ (مو بنص الخلاف أو التعب) واحكي بصراحة: «أحبك، بس جسمي ونفسيتي يحتاجون وقت». اطلبي منه مساعدة عملية، لأن الراحة تساعد ترجع الطاقة. قربوا بخطوات بسيطة: قعدة شاي سوا، مسكة إيد، كلمة حلوة. وخذوا راحتكم بدون ضغط على وقت معين. تأكدي من وسيلة منع الحمل قبل ما ترجعون للعلاقة، لأن الرضاعة وحدها ما تمنع الحمل.' },
    cp_pain: { level: 1, title: 'الألم وقت العلاقة يحتاج فحص', body: 'شوية انزعاج بالأول ممكن، بس الألم المستمر أو النزف وقت العلاقة بعد الولادة الأفضل تشوفه الطبيبة.', causes: 'جفاف بسبب الهرمونات ويه الرضاعة، أو جرح العجان أو القيصرية بعده يلتئم، أو التهاب.', advice: 'لا تكملين إذا اكو ألم، وراجعي طبيبتكِ تفحص الجرح وتنصحكِ. وإذا اكو نزف كثير أو حرارة، راجعي اليوم.' },

    // ---------- جديد: منع الحمل بعد الولادة والرضاعة ----------
    ct1: { q: 1, ask: 'ألف سلامة عليكِ وعلى طفلكِ 💜 ', bold: 'شنو تريدين تعرفين؟', opts: [['أرضع طبيعي، شنو أأمن وسيلة إلي؟', 'ct_bf'], ['شكد فاعلية كل وسيلة (نسب النجاح والفشل)؟', 'ct_rates'], ['ما أرضع طبيعي، شوكت ممكن أحمل؟', 'ct_nobf']] },
    ct_bf: { level: 0, lbl: 'وسائل تناسب الرضاعة:', title: 'منع الحمل وإنتِ ترضعين', body: 'مهم تعرفين: الرضاعة الطبيعية لا تمنع الحمل، ولازم تستخدمين وسيلة منع حمل ثانية ويّاها. التبويض ممكن يصير قبل ما ترجع الدورة، يعني ممكن تحملين قبل أول دورة.', causes: 'الوسائل الخالية من الإستروجين تُعتبر غالباً مناسبة ويه الرضاعة وما تأثر على الحليب:\n• الغرسة تحت الجلد (بالذراع).\n• اللولب الهرموني.\n• اللولب النحاسي (بدون هرمونات).\n• الحقن أحادية الهرمون.\n• الوسائل الفموية أحادية الهرمون.\n• الوسائل الحاجزة مثل الواقي.', advice: 'اختاري حسب راحتكِ اليومية: إذا تنسين بسهولة، الوسائل الطويلة المفعول (الغرسة أو اللولب) أريح وأقوى لأنها ما تحتاج تتذكرين يومياً. إذا تريدين بدون هرمونات، اللولب النحاسي أو الواقي. راجعي طبيبة النسائية (زيارة الأسبوع السادس وقت مناسب) حتى تقيّم حالتكِ وتحدد الوسيلة والوقت المناسب، وإلى ذاك الوقت استخدمي الواقي إذا رجعتي للعلاقة.' },
    ct_rates: { level: 0, lbl: 'نسبة الفشل التقريبية بالاستخدام الاعتيادي خلال سنة:', title: 'شكد فاعلية وسائل منع الحمل؟', body: 'الأرقام تقريبية، وتعني: من كل 100 امرأة تستخدم الوسيلة بالطريقة الاعتيادية سنة كاملة، كم وحدة ممكن تحمل. والرضاعة الطبيعية لا تمنع الحمل، ولازم تستخدمين وسيلة ثانية ويّاها.', causes: '\n• الغرسة تحت الجلد: أقل من 1 من كل 100 (حوالي 0.1%)، فاعلية أكثر من 99%.\n• اللولب الهرموني: أقل من 1 من كل 100 (حوالي 0.1–0.4%)، فاعلية أكثر من 99%.\n• اللولب النحاسي: أقل من 1 من كل 100 (حوالي 0.8%)، فاعلية أكثر من 99%.\n• الحقن أحادية الهرمون: حوالي 4 من كل 100، فاعلية حوالي 96%.\n• الوسائل الفموية أحادية الهرمون: حوالي 7 من كل 100، فاعلية حوالي 93%.\n• الواقي الذكري الخارجي: حوالي 13 من كل 100، فاعلية حوالي 87%.', advice: 'انتبهي: التبويض ممكن يصير قبل رجوع الدورة. الحقن تحتاج تجديد بموعدها بالضبط، والوسائل الفموية أحادية الهرمون لازم تنأخذ بنفس الوقت كل يوم لأن التأخير يقلل حمايتها. الواقي يحمي فقط إذا انستخدم صح من البداية بكل مرة. اللولب يحتاج تركيب وفحص عند الطبيبة. طبيبة النسائية هي اللي تختار وياكِ الأنسب لصحتكِ ورضاعتكِ. هذا المحتوى للتوعية وما يغني عن الطبيبة.' },
    ct_nobf: { level: 0, title: 'إذا ما ترضعين طبيعي', body: 'بدون رضاعة طبيعية، التبويض ممكن يرجع بسرعة، أحياناً من الأسبوع الرابع بعد الولادة، وقبل ما تشوفين أي دورة.', causes: 'الهرمونات ترجع لطبيعتها أسرع لما ما اكو رضاعة طبيعية.', advice: 'فكري بوسيلة منع الحمل من وقت مبكر، وراجعي طبيبة النسائية قبل ما ترجعين للعلاقة حتى تختار وياكِ الوسيلة المناسبة لصحتكِ، وإلى ذاك الوقت استخدمي الواقي.' },

    // ---------- الحرارة (بعد الولادة) ----------
    fw1: { q: 1, bold: 'الحرارة عند منو؟', opts: [['الطفل', 'bf_r'], ['أنا (الأم)', 'fw_mom']] },
    bf_r: { d: [[90, 'bf_young'], [180, 'bf_mid_q'], [999, 'bf_old']] },
    bf_young: { level: 2, title: 'الحرارة بهذا العمر تحتاج فحص اليوم', body: 'بعمره {d} (أقل من 3 أشهر)، أي حرارة 38 أو أكثر تحتاج تقييم من الطبيب اليوم حتى لو الطفل يبين زين.', causes: 'الأطفال الصغار مناعتهم بعدها تتكون، والطبيب يستبعد العدوى.', advice: 'قيسي الحرارة بمحرار تحت الإبط، لا تغطينه كثير، واستمري بالرضاعة، وروحي لطبيب الأطفال أو المستشفى اليوم.' },
    bf_mid_q: { q: 1, bold: 'شكد الحرارة؟', opts: [['أقل من 39', 'bf_old'], ['39 أو أكثر', 'bf_young']] },
    bf_old: { level: 1, title: 'الحرارة تحتاج متابعة', body: 'بعمره {d}، الحرارة غالباً من عدوى فيروسية بسيطة.', causes: 'عدوى بسيطة، والطبيب يحدد.', advice: 'رضّعيه كثير، لا تغطينه كثير، وراجعي طبيب الأطفال اليوم أو باجر. إذا صار خامل، أو بيه طفح ما يختفي بالضغط، أو حفاظاته ناشفة، روحي للمستشفى.' },
    fw_mom: { level: 2, title: 'الحرارة بعد الولادة تحتاج تقييم اليوم', body: 'الحرارة 38 أو أكثر بعد الولادة الأفضل تنفحص اليوم.', causes: 'التهاب بالرحم، أو الثدي، أو الجرح، أو المجاري البولية.', advice: 'روحي لطبيبتكِ أو المستشفى اليوم، واستمري بالرضاعة.' }
  }
};

// food in pregnancy, month by month, and getting ready for birth: after the symptom topics, so a symptom always wins
LIBRARY.topics.splice(LIBRARY.topics.findIndex((t: any) => t.mode === 'post'), 0, ...PF_TOPICS, ...PT_TOPICS);
Object.assign(LIBRARY.nodes, PF_NODES, PT_NODES);
// sleep opens a small menu now (positions, insomnia, restless legs, snoring)
LIBRARY.topics.find((t: any) => t.id === 'sleep').start = 'slp1';
// discharge by colour/texture/amount, swelling, constipation, lower belly pain, caffeine, sex, hair dye (pregTopics2.ts)
LIBRARY.topics.splice(LIBRARY.topics.findIndex((t: any) => t.mode === 'post'), 0, ...PT2_TOPICS);
Object.assign(LIBRARY.nodes, PT2_NODES, PT2_INFO);
LIBRARY.nodes.dis1 = PT2_NODES.dc1; // the itch menu's «إفرازات» answer opens the new discharge questions
for (const [id, add] of Object.entries(PT2_KEYWORDS)) {
  const t = LIBRARY.topics.find((x: any) => x.id === id && x.mode === 'preg');
  if (!t) continue;
  if (add.start) t.start = add.start;
  if (add.k) t.k = [...t.k, ...add.k];
  if (add.pri) t.pri = [...(t.pri || []), ...add.pri];
}
// breastfeeding: the top questions (postBF.ts), first among the after-birth topics
LIBRARY.topics.splice(LIBRARY.topics.findIndex((t: any) => t.mode === 'post'), 0, ...BF_TOPICS);
Object.assign(LIBRARY.nodes, BF_NODES);
