/* eslint-disable */
// English text for the «اسأليني» library (src/knowledge/library.ts).
// Same topic and node ids; only the words change: routing, levels and references stay in library.ts.
// Keywords are lower case; a keyword of 4 letters or more also matches longer words that start with it.
import { PF_NODES_EN, PF_TOPICS_EN } from './pregFood.en';
import { PT_NODES_EN, PT_TOPICS_EN } from './pregTopics.en';
import { PT2_KEYWORDS_EN, PT2_NODES_EN, PT2_TOPICS_EN } from './pregTopics2.en';
import { BF_NODES_EN, BF_TOPICS_EN } from './postBF.en';

export const EN: any = {
  disclaimer: 'This advice and guidance does not replace regular check-ups and seeing your specialist doctor.',
  topics: {
    keto: { name: 'Keto diet', k: ['keto', 'ketogenic', 'ketosis', 'low carb', 'low-carb'] },
    smoke: { name: 'Smoking', k: ['smoke', 'smoking', 'smoker', 'cigarette', 'cigarettes', 'shisha', 'hookah', 'nargile', 'vape', 'vaping', 'e-cigarette', 'nicotine', 'tobacco'] },
    diet: { name: 'Calorie diets and dieting', k: ['diet', 'dieting', 'calorie', 'calories', 'lose weight', 'losing weight', 'weight loss', 'slim', 'eat less', 'cut calories'] },
    crave: { name: 'Cravings', k: ['craving', 'cravings', 'crave', 'aversion', 'aversions', 'pica', 'eating clay', 'eating ice', 'chewing ice'] },
    pray: { name: 'Dizziness when praying or after prostration', k: ['pray', 'praying', 'prayer', 'prostrate', 'prostration', 'sujood', 'sujud', 'bowing', 'ruku'] },
    palp: { name: 'Palpitations', k: ['palpitation', 'palpitations', 'heart racing', 'racing heart', 'heart pounding', 'pounding heart', 'heartbeat', 'heart beat', 'fast heart', 'fluttering'] },
    keto_post: { name: 'Keto diet and breastfeeding', k: ['keto', 'ketogenic', 'ketosis', 'low carb', 'low-carb'] },
    smoke_post: { name: 'Smoking and breastfeeding', k: ['smoke', 'smoking', 'smoker', 'cigarette', 'cigarettes', 'shisha', 'hookah', 'nargile', 'vape', 'vaping', 'e-cigarette', 'nicotine', 'tobacco'] },
    diet_post: { name: 'Dieting after birth', k: ['diet', 'dieting', 'calorie', 'calories', 'lose weight', 'losing weight', 'weight loss', 'slim', 'eat less', 'cut calories'] },
    pray_post: { name: 'Dizziness when praying or after prostration', k: ['pray', 'praying', 'prayer', 'prostrate', 'prostration', 'sujood', 'sujud', 'bowing', 'ruku'] },
    anemia: { name: 'Anaemia', k: ['anaemia', 'anemia', 'anemic', 'anaemic', 'iron', 'haemoglobin', 'hemoglobin', 'pale'] },
    scar: { name: 'Pain at a previous caesarean scar', k: ['scar', 'c-section', 'c section', 'caesarean', 'cesarean', 'stitches', 'previous operation'] },
    pressure: { name: 'Pelvic pressure near the due date', test: (t: string) => /(pressure|heavy|heaviness|dropped|dropping|low)/.test(t) && /(pelvi|vagina|down there|baby|head)/.test(t), k: ['pelvic pressure', 'pressure in my pelvis', 'baby dropped', 'baby has dropped', 'heaviness down'] },
    vision: { name: 'Blurred vision', k: ['blurred', 'blurry', 'blur', 'vision', 'eyesight', 'my eyes', 'flashing lights', 'spots', 'seeing stars'] },
    head: { name: 'Headache', k: ['headache', 'head ache', 'migraine', 'my head'] },
    bleed: { name: 'Bleeding', k: ['bleeding', 'bleed', 'blood', 'spotting', 'spots of blood'] },
    move: { name: 'Fewer baby movements', k: ['movement', 'movements', 'moving', 'not moving', 'kicks', 'kicking', 'kick'] },
    water: { name: 'Leaking fluid', k: ['leaking fluid', 'leaking water', 'waters', 'water broke', 'waters broke', 'fluid'] },
    discharge: { name: 'Vaginal discharge', k: ['discharge', 'vaginal', 'smell', 'smelly', 'odour', 'odor'] },
    itch: { name: 'Itching', k: ['itch', 'itchy', 'itching', 'scratching'] },
    stretch: { name: 'Stretch marks', k: ['stretch marks', 'stretch mark', 'stretch'] },
    nausea: { name: 'Nausea and vomiting', k: ['nausea', 'nauseous', 'sick', 'vomit', 'vomiting', 'throwing up', 'morning sickness'] },
    urine: { name: 'Passing urine and urine infections', k: ['urine', 'urinate', 'urinating', 'pee', 'peeing', 'wee', 'uti', 'burning when'] },
    heartburn: { name: 'Heartburn', k: ['heartburn', 'acid', 'reflux', 'indigestion', 'burning in my chest'] },
    cramp: { name: 'Leg cramps and varicose veins', k: ['cramp', 'cramps', 'varicose', 'veins', 'calf', 'calves', 'leg'] },
    swell: { name: 'Swelling', k: ['swelling', 'swollen', 'puffy', 'oedema', 'edema', 'feet', 'ankles'] },
    const: { name: 'Constipation and piles', k: ['constipation', 'constipated', 'piles', 'haemorrhoids', 'hemorrhoids', 'hard stool', "can't poo"] },
    back: { name: 'Back pain', k: ['back', 'backache', 'sciatica', 'lower back'] },
    dizzy: { name: 'Dizziness and fainting', k: ['dizzy', 'dizziness', 'faint', 'fainting', 'lightheaded', 'light headed', 'room spinning'] },
    breath: { name: 'Shortness of breath', k: ['breath', 'breathless', 'breathing', 'short of breath', 'panting', 'suffocat', 'choking feeling', 'can\'t breathe', 'cannot breathe', 'fast breathing', 'breathing fast', 'rapid breathing', 'out of breath'] },
    fever: { name: 'Fever', k: ['fever', 'temperature', 'hot', 'shivering', 'chills'] },
    sleep: { name: 'Sleep and insomnia', k: ['sleep', 'sleeping', 'insomnia', "can't sleep", 'sleep position', 'position'] },
    skin: { name: 'Skin darkening and melasma', k: ['melasma', 'pigmentation', 'dark patches', 'linea nigra', 'dark line', 'darker skin', 'patches'] },
    nose: { name: 'Nose and gum bleeding', k: ['nosebleed', 'nose bleed', 'nose', 'gums', 'gum', 'teeth'] },
    hand: { name: 'Numb hands', k: ['numb', 'numbness', 'tingling', 'pins and needles', 'hands', 'fingers', 'wrist', 'carpal'] },
    tired: { name: 'Tiredness', k: ['tired', 'tiredness', 'exhausted', 'fatigue', 'sleepy', 'no energy'] },
    pelvic: { name: 'Pelvic and tummy pain', k: ['pelvis', 'pelvic', 'pubic', 'lower tummy', 'lower belly', 'tummy', 'belly', 'stomach', 'abdomen', 'abdominal', 'contractions', 'pain', 'ache', 'hurts'] },
    m_wound: { name: 'Signs of a wound infection', test: (t: string) => /(wound|stitch|scar|caesarean|c-section|perine|cut|tear)/.test(t) && /(infect|fluid|discharge|pus|red|smell|open|hot|swoll)/.test(t), k: ['wound infection', 'infected', 'pus'] },
    m_breast: { name: 'Breast pain and engorgement', k: ['breast', 'breasts', 'engorged', 'engorgement', 'hard breast', 'lump'] },
    b_cord: { name: "Baby's cord care", k: ['cord', 'umbilical', 'belly button', 'navel'] },
    b_stool: { name: "Baby's poo colour", test: (t: string) => /(poo|stool|bowel|nappy|diaper|diarr)/.test(t) && !/(no poo|not poo|hasn.?t|constip|days)/.test(t), k: ['poo', 'stool', 'poo colour', 'dirty nappy', 'diarrhoea', 'diarrhea'] },
    b_constip: { name: "Baby hasn't pooed", test: (t: string) => /(no poo|not poo|hasn.?t pooed|hasn.?t done|constip)/.test(t), k: ['constipated', 'constipation', "hasn't pooed"] },
    b_vomit: { name: 'Baby being sick', k: ['spit up', 'spitting up', 'sick', 'vomit', 'vomiting', 'throws up', 'brings up milk', 'posset', 'reflux'] },
    b_colic: { name: 'Colic and wind', k: ['colic', 'wind', 'gas', 'gassy', 'crying', 'cries', 'screaming', 'bloated'] },
    b_urine: { name: "Baby's wees", k: ['wee', 'wees', 'pee', 'urine', 'wet nappies', 'wet diapers'] },
    b_full: { name: 'Is my baby getting enough?', k: ['enough milk', 'full', 'hungry', 'not full', 'low milk', 'milk supply', 'milk'] },
    b_latch: { name: 'A good latch', k: ['latch', 'latching', 'breastfeed', 'breastfeeding', 'feeding', 'nipple', 'nipples', 'cracked'] },
    b_sleep: { name: "Baby's sleep", k: ['sleep', 'sleeps', 'sleeping', 'awake', 'wakes', "won't sleep"] },
    b_rash: { name: 'Nappy rash', k: ['rash', 'nappy rash', 'diaper rash', 'red bottom', 'sore bottom', 'spots'] },
    b_jaundice: { name: 'Baby jaundice', k: ['jaundice', 'yellow', 'yellowish'] },
    m_cs: { name: 'Caring for a caesarean wound', k: ['caesarean', 'cesarean', 'c-section', 'c section', 'operation wound', 'section wound'] },
    m_peri: { name: 'Caring for perineal stitches', k: ['perineum', 'perineal', 'episiotomy', 'stitches', 'tear', 'down below'] },
    m_lochia: { name: 'Bleeding after birth', k: ['lochia', 'bleeding', 'bleed', 'blood', 'clots', 'period'] },
    m_contra: { name: 'Contraception after birth and breastfeeding', pri: ['contraception', 'contraceptive', 'birth control', 'iud', 'coil', 'implant', 'family planning'], k: ['contraception', 'contraceptive', 'birth control', 'iud', 'coil', 'implant', 'condom', 'prevent pregnancy', 'get pregnant again', 'ovulation', 'family planning'] },
    m_bond: { name: 'Bonding, exhaustion and body image', pri: ['guilt', 'guilty', 'bad mother', 'bonding', 'mirror'], k: ['guilt', 'guilty', 'bad mother', 'bond', 'bonding', "don't love", 'attachment', 'failing', 'mirror', 'my body', 'exhausted', 'overwhelmed'] },
    m_couple: { name: 'Your relationship and support after birth', pri: ['husband', 'partner', 'intimacy', 'libido'], k: ['husband', 'partner', 'marriage', 'intimacy', 'sex', 'libido', 'distant'] },
    m_mood: { name: 'Mood after birth', pri: ['depression', 'depressed', 'intrusive', 'ocd', 'hallucination', 'urgent help', 'baby blues'], k: ['sad', 'crying', 'cry', 'depressed', 'depression', 'anxious', 'anxiety', 'worried', 'scared', 'low', 'mood', 'lonely', 'baby blues', 'intrusive', 'thoughts', 'ocd', 'hallucination', 'emergency', 'can\'t sleep'] },
    fever_who: { name: 'Fever', k: ['fever', 'temperature', 'hot', 'shivering', 'chills'] },
  },
  nodes: {
    "keto_preg": {
          "title": "A keto diet is not advised in pregnancy",
          "body": "Keto cuts carbohydrates so much that the body burns fat and makes substances called ketones. It is not advised during pregnancy.",
          "causes": "Your baby relies on glucose as the main fuel for brain growth, and pregnant women need at least 175 g of carbohydrate a day according to nutrition references. Cutting carbs hard lowers folate and fibre, studies have linked low carbohydrate intake around early pregnancy with a higher risk of neural tube defects, and there are no studies showing keto is safe for the baby.",
          "advice": "Don't start keto or any strict diet while pregnant. If you have gestational diabetes or extra weight, moderate, good-quality carbs (whole grains, pulses, vegetables) spread across meals are better, guided by your doctor and dietitian. If you were on keto and found out you're pregnant, tell your doctor."
    },
    "keto_post": {
          "title": "Keto and breastfeeding: take care",
          "body": "Cutting carbs hard while breastfeeding can cause a rare but serious condition called lactation ketoacidosis.",
          "causes": "Making milk uses a lot of energy and sugar, so when carbs are very low, ketones build up in the blood. Breastfeeding women need at least 210 g of carbohydrate a day according to nutrition references.",
          "advice": "If you want to lose weight, do it gradually and in a balanced way, not keto. Go to hospital straight away if you have severe nausea and vomiting, great tiredness, fast breathing, or breath that smells like nail-polish remover."
    },
    "smoke_preg": {
          "title": "Smoking in pregnancy",
          "body": "Smoking of any kind (cigarettes, shisha, e-cigarettes) affects your baby, and stopping now is the best decision; it helps at any week.",
          "causes": "Nicotine and carbon monoxide reduce the oxygen reaching your baby. Smoking raises the risk of miscarriage, early birth, low birth weight, placenta problems and sudden infant death. Shisha is not milder than cigarettes, and e-cigarettes contain nicotine too. Other people's smoke (second-hand smoke) also harms.",
          "advice": "Tell your doctor; there are safe ways to help you stop, and don't use any nicotine replacement without their advice. Keep your home and car smoke-free, and ask your family not to smoke near you."
    },
    "smoke_post": {
          "title": "Smoking and breastfeeding",
          "body": "Smoking near your baby harms them, and nicotine passes into breast milk. Stopping is best.",
          "causes": "Cigarette smoke raises the risk of sudden infant death, chest and ear infections, and asthma in the baby. Even so, breastfeeding is still good for your baby even if you still smoke.",
          "advice": "Don't smoke inside the home or car, or with the baby in your arms. Don't share a bed with your baby if you smoke. Ask your doctor for help to stop."
    },
    "diet_preg": {
          "title": "Calorie diets in pregnancy",
          "body": "Pregnancy is not the time to lose weight. Counting calories to lose weight is not advised, even if your weight before pregnancy was high.",
          "causes": "Your body needs extra energy in the second and third trimesters for the baby and placenta to grow. Eating much less is linked with low birth weight and low iron and folate. What matters is healthy weight gain for your pre-pregnancy weight, not loss.",
          "advice": "Focus on food quality: vegetables, protein, whole grains, and less sugar and fried food. The app's nutrition plan works out your needs and never cuts calories. If your weight is rising faster than expected, talk to your doctor."
    },
    "diet_post": {
          "title": "Dieting after birth",
          "body": "You can lose weight after birth, but gently and without a strict diet.",
          "causes": "Your body is recovering, and breastfeeding needs enough food. A strict diet wears you out and can affect your energy.",
          "advice": "Start once you've recovered and had your postnatal check. Lose weight gradually (about half a kilo a week at most if you're breastfeeding), eat balanced meals, walk every day, and don't take slimming pills or herbs without your doctor."
    },
    "wh1": {
          "bold": "What kind of cravings?",
          "opts": [
                "I crave certain foods (sour, sweet, salty) or can't stand some foods",
                "I crave things that aren't food: clay, soil, lots of ice, starch",
                "Lots of vomiting and I can't keep drinks down"
          ]
    },
    "wh_ok": {
          "title": "Pregnancy cravings",
          "body": "Cravings (wanting certain foods, or going off them) are very common, especially in the first trimester.",
          "causes": "The exact cause isn't known; changing hormones and your sense of smell and taste play a part. Cravings don't affect your baby's looks or sex, and don't necessarily mean your body is missing something.",
          "advice": "It's fine to eat what you crave in moderate amounts, and keep most of your food balanced. Watch out for lots of sweet and salty food, especially if you have diabetes or high blood pressure. If you've gone off a healthy food, try another with the same benefit."
    },
    "wh_pica": {
          "title": "Craving things that aren't food (pica)",
          "body": "Craving clay, soil, lots of ice or starch is called pica, and you should tell your doctor.",
          "causes": "It's sometimes linked to low iron. Eating clay or soil can pass on germs, parasites or heavy metals such as lead.",
          "advice": "Don't eat things that aren't food. Tell your doctor so they can check your iron, and don't start a supplement on your own. Try a safe alternative such as sugar-free gum or cold fruit."
    },
    "pr1": {
          "bold": "What is the dizziness like when you pray?",
          "opts": [
                "A few moments when I rise from prostration or bowing, then it goes",
                "I fainted or nearly did, or it comes with bleeding or tummy pain",
                "It comes with palpitations, or tiredness and paleness"
          ]
    },
    "pray_ok": {
          "title": "Dizziness after prostration",
          "body": "Mild dizziness when you rise from prostration or from sitting is common, especially in pregnancy and after birth. It's called a drop in blood pressure on standing.",
          "causes": "Blood vessels widen and blood pressure drops a little. When your head goes down for prostration and then you stand quickly, blood needs a few seconds to reach the brain. Hunger, too little water, heat and anaemia make it worse.",
          "advice": "Rise from prostration slowly and pause before carrying on. Drink enough water, and have a light snack before praying if you're hungry. If the dizziness keeps happening and you're afraid of falling, praying on a chair is safer for you. Tell your doctor so they can check your blood pressure and blood."
    },
    "palp1": {
          "bold": "What are the palpitations like?",
          "opts": [
                "They come and go, mild, with nothing else",
                "With shortness of breath, chest pain, or fainting",
                "Constant or very fast while I'm resting",
                "With tiredness and paleness"
          ]
    },
    "palp_ok": {
          "title": "Palpitations in pregnancy",
          "body": "Feeling your heartbeat is common in pregnancy.",
          "causes": "Your blood volume rises by about 40–50% in pregnancy, and your heart beats a little faster to carry blood to the baby. Coffee, anxiety, too little water, anaemia or the thyroid can make it worse.",
          "advice": "Sit and breathe calmly, drink water, cut down on caffeine, and tell your doctor at your next visit so they can decide whether you need a blood test, thyroid test or heart tracing."
    },
    "palp_red": {
          "title": "These palpitations need checking today",
          "body": "Palpitations with shortness of breath, chest pain or fainting, or constant palpitations at rest, need checking today.",
          "causes": "Your doctor will check your heart rhythm and rule out a clot in the lung, heart problems or the thyroid.",
          "advice": "Go to hospital with someone from your family."
    },
    "br_anx": {
          "title": "A choking feeling with stress",
          "body": "Feeling you can't get enough air, or breathing fast, when you're scared or stressed is common, and can come with tingling in the fingers.",
          "causes": "Stress makes breathing fast and shallow, and pregnancy hormones make you more aware of breathlessness.",
          "advice": "Sit down and breathe out slowly, longer than you breathe in, for a few minutes. If it happens often, talk to your doctor. If it doesn't settle when you calm down, or comes with chest pain or blue lips, go to hospital."
    },
    "anemia1": {
      "bold": "What would you like to know about anaemia?",
      "opts": [
        "I feel tired, dizzy, have palpitations or look pale",
        "I want food tips to raise my iron",
        "Severe shortness of breath or fainting"
      ]
    },
    "anemia_sym": {
      "title": "These may be signs of anaemia",
      "body": "Anaemia is common in pregnancy because your body needs more iron, especially in the second and third trimesters.",
      "causes": "Low iron (the most common), or low vitamin B12 or folate.",
      "advice": "Ask your doctor for a full blood count (CBC). If you need treatment, your doctor decides it, so don't start any supplement on your own. Meanwhile, focus on iron-rich food."
    },
    "anemia_food": {
      "title": "Food tips to raise iron",
      "body": "Iron from meat is absorbed more easily, and iron from plants is absorbed better when you eat it with vitamin C.",
      "causes": "Iron sources: red meat, chicken, fish, eggs, lentils, chickpeas, beans, spinach and leafy greens, dates and dried apricots, and fortified cereals.",
      "advice": "Have something with vitamin C with your meal (orange, lemon, tomato, peppers). Keep tea and coffee an hour away from meals, and milk and cheese away from your iron meal. Avoid liver in pregnancy because it is high in vitamin A."
    },
    "anemia_red": {
      "title": "These symptoms need a prompt check",
      "body": "Severe shortness of breath, fainting, or a racing heart while resting needs a doctor's assessment today.",
      "causes": "Severe anaemia, or another cause in the heart or lungs that needs ruling out.",
      "advice": "Go to hospital with someone from your family so they can check on you."
    },
    "scar1": {
      "ask": "Sorry you're feeling this. ",
      "bold": "How strong is the pain at the scar, out of 10?",
      "opts": [
        "Mild (1–3): pulling or twinges that pass",
        "Moderate (4–6): keeps coming back",
        "Severe (7–10) or constant"
      ]
    },
    "scar_mild_q": {
      "bold": "Is there any of these with it: regular contractions, bleeding, fewer baby movements, or redness and discharge from the scar?",
      "opts": [
        "No, just the pulling",
        "Yes"
      ]
    },
    "scar_mild": {
      "title": "Mild pulling at the scar",
      "body": "Mild pulling or twinges at a previous caesarean scar are common as the womb grows and the skin stretches.",
      "causes": "Stretching of the scar tissue and the nerves around it.",
      "advice": "Rest and change position, and mention the pain at your next appointment so your doctor can check the scar. If it gets stronger or constant, get checked."
    },
    "scar_mid": {
      "title": "Moderate pain that needs checking",
      "body": "Pain that keeps coming back at a previous caesarean scar is best seen by your doctor.",
      "causes": "Usually the scar stretching, but your doctor will want to check the scar on the womb.",
      "advice": "See your doctor within a day, and notice if contractions, bleeding or fewer movements come with it."
    },
    "scar_red": {
      "title": "Severe scar pain needs a prompt visit",
      "body": "Severe or constant pain at a previous caesarean scar, especially with contractions, bleeding or fewer baby movements, needs checking today.",
      "causes": "Your doctor needs to make sure the scar on the womb is intact, or rule out an infection.",
      "advice": "Go to hospital with someone from your family, and take your medical file and the report of your previous operation if you have it."
    },
    "press_pre_q": {
      "bold": "Is there any of these with it: regular contractions, back pain that comes and goes, leaking fluid, bleeding, or fewer baby movements?",
      "opts": [
        "No, just pressure or heaviness",
        "Yes"
      ]
    },
    "press_term_q": {
      "bold": "Is there any of these with it: regular contractions, leaking fluid, bleeding, or fewer baby movements?",
      "opts": [
        "No, just pressure or heaviness",
        "Yes"
      ]
    },
    "press_pre": {
      "title": "Pelvic pressure before 37 weeks",
      "body": "At {w} weeks, pressure or heaviness in the pelvis is best seen by your doctor even without other symptoms.",
      "causes": "Usually the weight of the womb and loosening ligaments, and your doctor will check your cervix.",
      "advice": "Rest and drink water, and see your doctor within a day. If regular contractions, leaking fluid or bleeding start, go to hospital."
    },
    "press_term": {
      "title": "Baby's head moving down into the pelvis",
      "body": "At {w} weeks, your baby moves down into the pelvis ready for birth, so you feel heaviness low down, and sometimes breathe more easily.",
      "causes": "Your baby's head settling into the pelvis, and the pelvic ligaments loosening.",
      "advice": "Rest on your side, walk gently, and a warm shower helps. Know the signs of labour: regular contractions getting stronger, leaking fluid, or a mucus plug with streaks of blood."
    },
    "press_red_pre": {
      "title": "We need to rule out early labour",
      "body": "At {w} weeks, pelvic pressure with contractions, leaking fluid or bleeding needs checking today.",
      "causes": "Your doctor will rule out early labour or your waters breaking.",
      "advice": "Go to the maternity unit with someone from your family so they can check on you and your baby."
    },
    "press_red_term": {
      "title": "This may be the start of labour",
      "body": "At {w} weeks, pressure with regular contractions, leaking fluid, bleeding or fewer movements means it's time to go to hospital.",
      "causes": "The start of labour or your waters breaking. Bleeding and fewer movements need checking today.",
      "advice": "Go to the maternity unit, and take your medical file and your hospital bag."
    },
    "vis_q": {
      "bold": "Is the blurred vision new and sudden, or does it come with a headache, flashing lights or sparkles, or swelling of the face or hands?",
      "opts": [
        "Yes",
        "No"
      ]
    },
    "vis_early": {
      "bold": "Do you have diabetes or high blood pressure, or is the blurring constant and doesn't go with rest?",
      "opts": [
        "Yes",
        "No, it's mild and comes with tiredness"
      ]
    },
    "vis2": {
      "bold": "Do you have diabetes or high blood pressure, or is the blurring constant and doesn't go with rest?",
      "opts": [
        "Yes",
        "No, it's mild and comes with tiredness"
      ]
    },
    "vis_red": {
      "title": "We need to check your blood pressure",
      "body": "At {w} weeks, sudden blurring or flashing lights, especially with a headache or swelling, can be a sign of high blood pressure in pregnancy.",
      "causes": "Pregnancy-related high blood pressure (pre-eclampsia), which your doctor needs to rule out.",
      "advice": "If you have a blood pressure monitor, measure and log the reading, and go to hospital with someone from your family."
    },
    "vis_mid": {
      "title": "Blurred vision that needs checking",
      "body": "Constant blurring, or blurring with diabetes or high blood pressure, is best seen by your doctor.",
      "causes": "Changes in the retina with diabetes, a change in blood pressure, or dry eyes.",
      "advice": "See your doctor within a day or two and measure your blood pressure. If you have diabetes, ask about an eye (retina) check."
    },
    "vis_mild": {
      "title": "Mild blurring is common in pregnancy",
      "body": "Some pregnant women notice mild blurring or dry eyes.",
      "causes": "Pregnancy hormones change the fluid in the cornea and reduce tears.",
      "advice": "Rest your eyes from screens and drink enough water. If contact lenses bother you, wear glasses, and it's best to wait until after the birth for a new glasses prescription."
    },
    "head_q": {
      "ask": "Sorry you're feeling this. ",
      "bold": "Does the headache come with blurred vision or flashing lights, sudden swelling of the face or hands, or pain at the top of your tummy?",
      "opts": [
        "Yes",
        "No"
      ]
    },
    "head2": {
      "bold": "What is the headache like?",
      "opts": [
        "Mild, and goes with rest, food and water",
        "Constant, or comes back every day",
        "Severe and sudden, the worst headache I've had"
      ]
    },
    "head_mild": {
      "title": "Mild headache",
      "body": "Mild headaches are common in pregnancy, especially in the early months.",
      "causes": "Hormone changes, lack of sleep, hunger, not drinking enough water, or stress.",
      "advice": "Drink water, eat small regular meals, sleep well and rest somewhere quiet. Don't take any medicine without asking your doctor."
    },
    "head_mid_early": {
      "title": "Repeated headaches need follow-up",
      "body": "At {w} weeks, repeated headaches are usually due to hormones and tiredness, but it's best to mention them to your doctor.",
      "causes": "Hormone changes, dehydration, lack of sleep, or stress.",
      "advice": "Note when the headache comes and what eases it, and see your doctor within a day or two."
    },
    "head_mid": {
      "title": "A constant headache needs follow-up",
      "body": "At {w} weeks (after week 20), with a constant headache we like to check your blood pressure.",
      "causes": "Simple causes like tiredness and dehydration, but we need to be sure your blood pressure is normal.",
      "advice": "Measure your blood pressure if you can and log it in “My measures”, and see your doctor within a day."
    },
    "head_red": {
      "title": "We need to check your blood pressure",
      "body": "At {w} weeks, a headache with blurred vision, sudden swelling or pain at the top of your tummy can be a sign of high blood pressure in pregnancy.",
      "causes": "Pregnancy-related high blood pressure (pre-eclampsia), which your doctor needs to rule out.",
      "advice": "Go to hospital with someone from your family, and take your medical file."
    },
    "head_red2": {
      "title": "A sudden severe headache needs checking",
      "body": "A sudden, strong headache that isn't usual for you is best seen by a doctor today.",
      "causes": "Your doctor needs to rule out high blood pressure or other causes.",
      "advice": "Go to hospital with someone from your family."
    },
    "bleed1": {
      "ask": "Sorry you're going through this. ",
      "bold": "How much blood is there?",
      "opts": [
        "Light spotting (drops)",
        "Clear bleeding like a period or more, or clots"
      ]
    },
    "bleed2": {
      "bold": "Is there any of these with it: pain in your tummy or at the tip of your shoulder, dizziness, contractions, or leaking fluid?",
      "opts": [
        "No",
        "Yes"
      ]
    },
    "bleed_mid_early": {
      "title": "Light spotting in early pregnancy",
      "body": "At {w} weeks, light spotting happens to many pregnant women and mostly passes safely, but it's best to tell your doctor.",
      "causes": "Implantation, changes in the cervix, or after sex or an examination. Your doctor will check the pregnancy's location and heartbeat by scan.",
      "advice": "See your doctor within a day, and use a pad so you can see the amount and colour. If the bleeding increases or comes with pain, go to hospital."
    },
    "bleed_mid_late": {
      "title": "Light spotting that needs checking",
      "body": "At {w} weeks, any blood, even drops, is best reported to your doctor.",
      "causes": "Sometimes from the cervix or after sex or an examination, and your doctor will check the placenta.",
      "advice": "See your doctor within a day, use a pad (not a tampon), and rest. If the bleeding increases, comes with pain, or movements slow down, go to hospital."
    },
    "bleed_red_early": {
      "title": "Bleeding needs a prompt visit",
      "body": "At {w} weeks, clear bleeding, or bleeding with pain or dizziness, needs checking today.",
      "causes": "Your doctor will check the pregnancy and its location by scan, and rule out a miscarriage or an ectopic pregnancy.",
      "advice": "Go to hospital with someone from your family, and take your medical file."
    },
    "bleed_red_late": {
      "title": "Bleeding needs a prompt visit",
      "body": "At {w} weeks, clear bleeding, or bleeding with pain or dizziness, needs checking today to make sure you and your baby are well.",
      "causes": "Your doctor will check the placenta and your baby's heartbeat.",
      "advice": "Go to hospital with someone from your family, lie on your side on the way, and take your medical file."
    },
    "move2": {
      "bold": "Were you feeling movements regularly, and now they've slowed down or stopped?",
      "opts": [
        "I can't clearly feel movements yet",
        "Yes, baby was moving and now less"
      ]
    },
    "move_tooearly": {
      "title": "It's still early for movements",
      "body": "At {w} weeks your baby is still small, and most women feel movements between weeks 16 and 24.",
      "causes": "Your baby's small size, and in a first pregnancy the feeling comes a little later.",
      "advice": "No need to worry. Your doctor will check the heartbeat by scan at your appointment."
    },
    "move_early": {
      "title": "Normal at this stage",
      "body": "At {w} weeks many pregnant women don't yet feel movements clearly, especially in a first pregnancy.",
      "causes": "Your baby is still small, and where the placenta lies can soften the feeling of movements.",
      "advice": "Notice movements while resting on your side. If you reach week 24 without feeling any movement, see your doctor."
    },
    "move_mid": {
      "title": "Fewer movements need checking",
      "body": "At {w} weeks, if you were feeling movements and they've slowed down, it's best for your doctor to listen to the heartbeat.",
      "causes": "Sometimes a normal change at this stage, but we like to be sure.",
      "advice": "See your doctor within a day. Don't rely on a home heartbeat monitor."
    },
    "move_red": {
      "title": "Fewer movements need checking the same day",
      "body": "At {w} weeks, if your baby is moving less or the pattern has changed, get checked the same day; don't wait until tomorrow.",
      "causes": "Sometimes baby is asleep, but fewer movements can be the first sign that your baby needs checking.",
      "advice": "Go to the maternity unit so they can listen to the heartbeat and reassure you. Don't rely on counting kicks or a home heartbeat monitor."
    },
    "dis1": {
      "bold": "What colour is the discharge, and how does it smell?",
      "opts": [
        "White or clear, light, no smell",
        "Thick and white like yoghurt, with itching",
        "Grey, yellow or green, or a bad smell",
        "Clear fluid leaking all the time",
        "Pink or brown, or with blood"
      ]
    },
    "dis2": {
      "bold": "Is there a fever or pain in your lower tummy with it?",
      "opts": [
        "No",
        "Yes"
      ]
    },
    "dis_normal": {
      "title": "Normal discharge in pregnancy",
      "body": "More white or clear discharge with no smell is very normal in pregnancy.",
      "causes": "More hormones and blood flow to the area, and it protects against infections.",
      "advice": "Wear cotton underwear, and don't use vaginal douches or scented washes. If the colour or smell changes, or it comes with itching or pain, see your doctor."
    },
    "dis_thrush": {
      "title": "This may be thrush",
      "body": "Thick white discharge with itching is usually thrush, which is common in pregnancy.",
      "causes": "A yeast infection (candida), more common in pregnancy because of hormones.",
      "advice": "See your doctor so they can choose a treatment that's right for pregnancy, and don't use anything on your own. Wear loose cotton clothes, and dry the area well."
    },
    "dis_infect": {
      "title": "This may be an infection that needs treatment",
      "body": "Grey, yellow or green discharge, or a bad smell, is best checked.",
      "causes": "A bacterial infection (a fishy smell) or another infection, and treating it matters in pregnancy.",
      "advice": "See your doctor within a day or two for a swab, and your doctor will choose the right treatment."
    },
    "dis_red": {
      "title": "Discharge with fever or pain",
      "body": "Unusual discharge with a fever or lower tummy pain needs checking today.",
      "causes": "Your doctor needs to rule out a deeper infection or an infection of the membranes around your baby.",
      "advice": "Go to the maternity unit or your doctor today."
    },
    "water_pre": {
      "title": "This may be your waters breaking",
      "body": "At {w} weeks, clear fluid leaking all the time may mean the waters have broken early, and needs checking today.",
      "causes": "Broken membranes, or sometimes leaking urine or discharge, and your doctor can tell them apart.",
      "advice": "Use a pad and notice the colour and smell, and go to the maternity unit."
    },
    "water_term": {
      "title": "This may be your waters breaking",
      "body": "At {w} weeks, leaking fluid can be the start of labour.",
      "causes": "Your waters breaking, or sometimes leaking urine, and your doctor can tell them apart.",
      "advice": "Use a pad and notice the colour, and go to the maternity unit with your bag. If it's green or brown, don't delay."
    },
    "itch1": {
      "ask": "Sorry you're feeling this. Itching in pregnancy has many causes, so let me ask you a few things to guide you right: ",
      "bold": "Where do you feel the itch the most?",
      "opts": [
        "Palms of the hands and soles of the feet",
        "Tummy and stretch marks",
        "Spots or a rash on the skin",
        "In the intimate area, with discharge"
      ]
    },
    "itch_palms": {
      "bold": "Do you have any of these: dark urine, pale poo, yellow eyes or skin, or pain at the top right of your tummy?",
      "opts": [
        "No, just the itch (worse at night)",
        "Yes, one or more of them"
      ]
    },
    "itch_belly": {
      "bold": "Is the skin dry or tight, with no spots, and the itch hasn't reached your palms and soles?",
      "opts": [
        "Yes, dry and no spots",
        "No, it's on my palms or all over my body"
      ]
    },
    "itch_rash": {
      "bold": "Where did the spots start?",
      "opts": [
        "Inside the stretch marks on the tummy, away from the belly button",
        "Around the belly button, or with watery blisters"
      ]
    },
    "itch_chol": {
      "title": "We need to check your liver",
      "body": "At {w} weeks, itching of the palms and soles without a rash, especially at night, may be caused by bile acids building up in the blood (obstetric cholestasis), which is more common after week 25.",
      "causes": "Obstetric cholestasis, or hormone changes and dry skin. Diagnosis needs a blood test.",
      "advice": "See your doctor within a day or two for liver function and bile acid tests. Cool compresses and cotton clothes ease the itch. If your baby moves less, get checked the same day."
    },
    "itch_liver": {
      "title": "Your liver and gallbladder need checking today",
      "body": "Itching with yellowing, dark urine, pale poo, or pain at the top right of your tummy is best checked today.",
      "causes": "Obstetric cholestasis, gallstones or gallbladder inflammation, or a liver problem.",
      "advice": "Go to your doctor or hospital today with someone from your family."
    },
    "itch_dry": {
      "title": "Itching from dry, stretching skin",
      "body": "An itchy tummy with dry skin is common as the skin stretches and your baby grows.",
      "causes": "Skin stretching and stretch marks, hormone changes, and not drinking enough water.",
      "advice": "An unscented moisturiser twice a day, lukewarm (not hot) showers, loose cotton clothes, and enough water. If the itch moves to your palms and soles or gets worse at night, see your doctor."
    },
    "itch_pep": {
      "title": "This may be a pregnancy rash",
      "body": "Itchy red spots that start inside the stretch marks, usually in the last trimester.",
      "causes": "A skin rash specific to pregnancy; it doesn't harm the baby and usually goes after the birth.",
      "advice": "Cool compresses and an unscented moisturiser, and see your doctor within a few days to confirm the diagnosis."
    },
    "itch_pg": {
      "title": "A rash that needs checking",
      "body": "Spots or blisters that start around the belly button are best seen by your doctor, and sometimes a dermatologist.",
      "causes": "It may be a rare skin condition of pregnancy, or a skin infection.",
      "advice": "See your doctor within a day, don't pop the blisters, and take a photo of the rash if it changes."
    },
    "str1": {
      "bold": "What would you like to know about stretch marks?",
      "opts": [
        "How to prevent or reduce them",
        "I have itching where they are"
      ]
    },
    "str_info": {
      "title": "Stretch marks and how to reduce them",
      "body": "Stretch marks are very common in pregnancy and appear on the tummy, breasts and thighs. They start pink or purple, and after the birth they fade to silver.",
      "causes": "Fast skin stretching, genetics, and fast weight gain.",
      "advice": "Keep your weight gain gradual and as your doctor advises, drink enough water, and moisturise daily to ease itching and dryness. No cream is proven to fully prevent them, and avoid any cream with retinol or retinoids in pregnancy and breastfeeding."
    },
    "nau1": {
      "bold": "Can you drink and keep fluids down?",
      "opts": [
        "Yes, I drink normally",
        "No, I bring everything up, or my urine is little and dark",
        "There's blood in the vomit"
      ]
    },
    "nau_late": {
      "bold": "Is the nausea new after being mild, with a headache, pain at the top of your tummy, or blurred vision?",
      "opts": [
        "No, I've had it since early pregnancy",
        "Yes"
      ]
    },
    "nau_ok": {
      "title": "Pregnancy sickness",
      "body": "At {w} weeks, nausea is very common, and usually eases between weeks 12 and 16.",
      "causes": "Pregnancy hormones, especially the pregnancy hormone (hCG).",
      "advice": "Small meals every two hours, a dry biscuit before getting out of bed, ginger, and avoid strong smells and fatty food. Sip water between meals."
    },
    "nau_bad": {
      "title": "We're worried about dehydration",
      "body": "If you can't keep fluids down, or your urine is little and dark, you may need checking.",
      "causes": "Severe pregnancy sickness (hyperemesis), which sometimes needs fluids through a drip.",
      "advice": "Take small sips every few minutes, and see your doctor today or tomorrow. If you feel very dizzy or haven't passed urine for many hours, go to hospital."
    },
    "nau_red": {
      "title": "Blood in vomit needs checking",
      "body": "Blood in your vomit is best seen by a doctor today.",
      "causes": "Sometimes from irritation of the food pipe after a lot of vomiting, and your doctor will make sure.",
      "advice": "Go to your doctor or hospital today with someone from your family."
    },
    "hb_q": {
      "bold": "Is the pain at the top of your tummy or under the ribs on the right, with a headache or blurred vision?",
      "opts": [
        "No, burning in my chest after eating",
        "Yes"
      ]
    },
    "hb_ok": {
      "title": "Heartburn in pregnancy",
      "body": "Heartburn is common and gets worse in the second half of pregnancy.",
      "causes": "Hormones relax the valve at the top of the stomach, and the womb presses on it.",
      "advice": "Small meals, don't lie down straight after eating, raise your head with an extra pillow, and cut down on spicy and fatty food and coffee. If it doesn't ease, ask your doctor."
    },
    "uri1": {
      "bold": "What are you feeling?",
      "opts": [
        "I pass urine a lot, but with no burning",
        "Burning or pain when passing urine"
      ]
    },
    "uri2": {
      "bold": "Is there a fever or shivering, or pain in your side or back with it?",
      "opts": [
        "No",
        "Yes"
      ]
    },
    "uri_freq": {
      "title": "Passing urine often is normal in pregnancy",
      "body": "Needing to pass urine often happens in the early months, and comes back in the last months as your baby grows.",
      "causes": "More blood flow to the kidneys, and the womb pressing on the bladder.",
      "advice": "Don't cut down on water, but drink less in the two hours before bed. If there's burning, a strong smell or blood, see your doctor."
    },
    "uri_uti": {
      "title": "This may be a urine infection",
      "body": "Burning when passing urine is more common in pregnancy, and needs treating so it doesn't reach the kidneys.",
      "causes": "A urinary tract infection.",
      "advice": "See your doctor within a day and do a urine test; your doctor will choose the treatment. Drink plenty of water."
    },
    "uri_red": {
      "title": "We need to check your kidneys",
      "body": "Burning with fever, shivering, or pain in your side may mean the infection has reached the kidneys.",
      "causes": "A kidney infection, which needs treatment today.",
      "advice": "Go to your doctor or hospital today."
    },
    "cr1": {
      "bold": "What are you feeling?",
      "opts": [
        "Cramp in my leg muscle, especially at night",
        "Bulging veins (varicose veins)",
        "One leg swollen, red and painful"
      ]
    },
    "cr_ok": {
      "title": "Leg cramps",
      "body": "Night-time leg cramps are common in the second and third trimesters.",
      "causes": "Circulation changes and tired muscles; the exact cause isn't known.",
      "advice": "Stretch your leg and pull your toes towards you, massage the muscle, walk daily, and drink enough water. Don't take supplements without asking your doctor."
    },
    "cr_vein": {
      "title": "Varicose veins in pregnancy",
      "body": "Varicose veins are common in pregnancy and usually improve after the birth.",
      "causes": "Hormones relax the vein walls, and the womb presses on the pelvic veins.",
      "advice": "Raise your legs when resting, don't stand or sit for long, walk, and avoid crossing your legs. Ask your doctor about compression stockings."
    },
    "cr_red": {
      "title": "We need to check the veins in your leg",
      "body": "Swelling of one leg with redness and calf pain may be a clot in a vein, and pregnancy makes this more likely.",
      "causes": "Deep vein thrombosis, which needs checking today.",
      "advice": "Don't massage the leg, and go to hospital today. If you get shortness of breath or chest pain, don't delay."
    },
    "sw1": {
      "bold": "Where is the swelling?",
      "opts": [
        "In my feet at the end of the day",
        "Sudden, in my face or hands",
        "One leg more than the other, with pain or redness"
      ]
    },
    "sw_feet": {
      "title": "Swollen feet",
      "body": "Swollen feet at the end of the day are common, especially in the last trimester.",
      "causes": "Normal fluid retention in pregnancy and the womb pressing on the veins.",
      "advice": "Raise your legs when resting, stand for less time, and drink enough water. If the swelling is sudden or in your face and hands, see your doctor."
    },
    "sw_face_early": {
      "title": "Swelling that needs checking",
      "body": "At {w} weeks, sudden swelling of the face or hands isn't common, and is best seen by your doctor.",
      "causes": "Several causes, including allergy or kidney or thyroid problems.",
      "advice": "See your doctor within a day or two."
    },
    "con1": {
      "bold": "What are you feeling?",
      "opts": [
        "Constipation",
        "Piles or pain when opening my bowels",
        "A lot of blood with my poo, or black poo"
      ]
    },
    "con_ok": {
      "title": "Constipation in pregnancy",
      "body": "Constipation is one of the most common symptoms in pregnancy.",
      "causes": "The hormone progesterone slows the bowels, and iron tablets can make it worse.",
      "advice": "Have more water and fibre (vegetables, fruit, oats, beans and lentils, dates), and walk daily. If it continues, ask your doctor."
    },
    "con_piles": {
      "title": "Piles in pregnancy",
      "body": "Piles are common in pregnancy and after the birth.",
      "causes": "The womb pressing on the pelvic veins, and constipation.",
      "advice": "Treat constipation with water and fibre, don't strain hard, and clean with lukewarm water. If there's strong pain or bleeding, see your doctor."
    },
    "con_red": {
      "title": "Blood with your poo needs checking",
      "body": "A lot of blood with your poo, or black poo, is best seen by your doctor.",
      "causes": "Usually piles or a small tear, but your doctor will want to make sure.",
      "advice": "See your doctor within a day. If you feel dizzy or there's a lot of blood, go to hospital."
    },
    "back1": {
      "bold": "What is the back pain like?",
      "opts": [
        "Ordinary pain, worse when standing or at the end of the day",
        "Comes and goes regularly, like contractions",
        "With a fever or burning when passing urine"
      ]
    },
    "back_ok": {
      "title": "Back pain in pregnancy",
      "body": "Back pain is common and increases as pregnancy goes on.",
      "causes": "A change in your centre of gravity and loosening ligaments.",
      "advice": "Comfortable flat shoes, bend your knees when you lift something, a pillow between your knees in bed, and swimming or pregnancy exercises help. If it's severe, ask your doctor about physiotherapy."
    },
    "dz1": {
      "bold": "What is the dizziness like?",
      "opts": [
        "Mild, when I stand up fast or I'm hungry",
        "I fainted, or it comes with bleeding or tummy pain",
        "With palpitations or shortness of breath"
      ]
    },
    "dz_ok": {
      "title": "Mild dizziness",
      "body": "Mild dizziness is common in pregnancy.",
      "causes": "Hormones widen the blood vessels so blood pressure drops a little, and hunger or heat make it worse.",
      "advice": "Stand up slowly, eat small regular meals, drink water, and if you feel dizzy sit or lie on your left side."
    },
    "dz_red": {
      "title": "Fainting needs checking today",
      "body": "Fainting, or dizziness with bleeding or tummy pain, is best seen by a doctor today.",
      "causes": "Your doctor will rule out internal bleeding or a big drop in blood pressure.",
      "advice": "Go to hospital with someone from your family."
    },
    "br1": {
      "bold": "What is the shortness of breath like?",
      "opts": [
        "Mild, with effort or on the stairs",
        "At rest, or with chest pain or coughing up blood",
        "I breathe fast or feel I'm choking while sitting or lying down",
        "A choking feeling with fear or stress that goes when I calm down"
      ]
    },
    "br_ok": {
      "title": "Mild shortness of breath",
      "body": "Mild breathlessness with effort is common, especially in the last months.",
      "causes": "Hormones make you breathe faster, and the womb presses on the diaphragm.",
      "advice": "Slow down, sit up straight, and sleep on two pillows. If it happens at rest, get checked."
    },
    "br_red": {
      "title": "This breathlessness needs checking today",
      "body": "Shortness of breath at rest, or with chest pain or coughing up blood, needs checking today.",
      "causes": "Your doctor will rule out a clot in the lung, heart problems or severe anaemia.",
      "advice": "Go to hospital with someone from your family."
    },
    "fv1": {
      "bold": "How high is the temperature, and what comes with it?",
      "opts": [
        "Under 38, with a mild cold",
        "38 or more",
        "With shivering, tummy pain or leaking fluid"
      ]
    },
    "fv_ok": {
      "title": "A mild cold",
      "body": "Colds are common and usually pass safely.",
      "causes": "A simple viral infection.",
      "advice": "Warm drinks, rest and light food. Don't take any medicine without asking your doctor. If your temperature reaches 38 or more, tell your doctor."
    },
    "fv_mid": {
      "title": "A fever needs follow-up",
      "body": "A temperature of 38 or more in pregnancy is best reported to your doctor.",
      "causes": "Usually a simple infection, and sometimes a urine infection or an infection that needs treatment.",
      "advice": "Drink plenty of fluids and rest, and see your doctor today or tomorrow. Don't take any medicine without asking her."
    },
    "fv_red": {
      "title": "A fever with these symptoms needs checking today",
      "body": "A fever with shivering, tummy pain or leaking fluid is best checked today.",
      "causes": "Your doctor will rule out an infection of the womb, the membranes or the kidneys.",
      "advice": "Go to the maternity unit with someone from your family."
    },
    "sl_early": {
      "title": "Sleep in pregnancy",
      "body": "At {w} weeks, you can sleep in whatever position is comfortable.",
      "causes": "Tiredness, hormones and passing urine often affect sleep.",
      "advice": "A steady bedtime routine, fewer screens and less coffee in the evening, and a short nap during the day help."
    },
    "sl_late": {
      "title": "Sleep on your side",
      "body": "At {w} weeks: from week 28 it's best to go to sleep on your side, left or right.",
      "causes": "Sleeping on your back late in pregnancy reduces blood flow to your baby.",
      "advice": "A pillow between your knees and behind your back helps. If you wake up on your back, don't worry; just turn back onto your side."
    },
    "sk1": {
      "title": "Skin darkening in pregnancy",
      "body": "Melasma on the face, a dark line on the tummy, and darker nipples are common in pregnancy.",
      "causes": "Hormones increase the pigment melanin.",
      "advice": "Sunscreen and a hat when you go out, and don't use lightening creams or strong peels in pregnancy. Most of it fades after the birth."
    },
    "ns1": {
      "bold": "What is the bleeding like?",
      "opts": [
        "Light, and it stops",
        "It doesn't stop after 20 minutes of pressure"
      ]
    },
    "ns_ok": {
      "title": "Nose and gum bleeding",
      "body": "Light nose or gum bleeding is common in pregnancy.",
      "causes": "More blood volume and swollen mucous membranes because of hormones.",
      "advice": "For the nose: sit and lean your head forward, and pinch the soft part of your nose for 10 minutes. For the gums: a soft toothbrush; seeing the dentist is safe in pregnancy."
    },
    "ns_red": {
      "title": "A nosebleed that needs checking",
      "body": "A nosebleed that doesn't stop after 20 minutes of pressure needs checking.",
      "causes": "Sometimes from an exposed blood vessel, which the doctor can stop.",
      "advice": "Go to the emergency department or an ENT doctor today."
    },
    "hd1": {
      "title": "Numb hands",
      "body": "Tingling or numbness in the fingers, especially at night, is common in pregnancy.",
      "causes": "Fluid build-up presses on the nerve at the wrist (carpal tunnel syndrome).",
      "advice": "Move your fingers and wrist, and rest your hand on a pillow at night. If your grip gets weak, ask your doctor. It usually goes after the birth."
    },
    "tr1": {
      "bold": "Is there anything else with the tiredness?",
      "opts": [
        "No, ordinary tiredness",
        "Dizziness, palpitations or looking pale"
      ]
    },
    "tr_ok": {
      "title": "Tiredness in pregnancy",
      "body": "At {w} weeks, tiredness is normal, especially in the first and last months.",
      "causes": "Hormones, your body's higher needs, and less sleep.",
      "advice": "Rest whenever you can, eat balanced meals, and walk a little every day. If the tiredness is strong and doesn't ease, ask for a blood test."
    },
    "pel1": {
      "ask": "Sorry you're feeling this. ",
      "bold": "What is the pain like?",
      "opts": [
        "In the pubic bone or pelvis, worse when walking, on stairs or turning in bed",
        "Lower tummy, comes and goes",
        "Severe and constant, or with bleeding or fever",
        "With burning or pain when passing urine"
      ]
    },
    "pel2": {
      "bold": "How does the pain come?",
      "opts": [
        "Mild, and goes with rest",
        "Regular, and getting stronger over time"
      ]
    },
    "pel_pgp": {
      "title": "Pelvic girdle pain",
      "body": "Pain in the pubic bone and pelvis is common in pregnancy, and gets worse when walking, on stairs or turning in bed.",
      "causes": "Hormones loosen the pelvic ligaments, plus weight gain.",
      "advice": "Keep your knees together when getting out of bed or a car, don't stand on one leg, take small steps, and rest. If it makes walking hard, ask to be referred to physiotherapy."
    },
    "pel_mild": {
      "title": "Mild lower tummy pain",
      "body": "At {w} weeks, mild pulling that goes with rest is common as the womb grows.",
      "causes": "Stretching of the womb ligaments, wind or constipation, or practice contractions.",
      "advice": "Rest, drink water, and change position. If it becomes severe or regular, or comes with bleeding or fever, get checked."
    },
    "pel_red": {
      "title": "Severe pain needs checking today",
      "body": "Severe or constant pain, or pain with bleeding or fever, is best checked today.",
      "causes": "Your doctor needs to check the placenta and womb, and rule out an infection.",
      "advice": "Go to hospital with someone from your family."
    },
    "pel_red2": {
      "title": "We need to rule out early labour",
      "body": "At {w} weeks, regular pain that keeps getting stronger may be early labour.",
      "causes": "Labour starting before its time; your doctor will examine your cervix.",
      "advice": "Go to the maternity unit with someone from your family, and take your medical file."
    },
    "cord1": {
      "bold": "What would you like to know about your baby's cord?",
      "opts": [
        "How to care for it properly",
        "There are drops of blood from it",
        "Yellow or green fluid or a smell is coming from it",
        "It fell off and the spot is still moist, or there's a pink lump"
      ]
    },
    "cord_care": {
      "title": "Cord care",
      "body": "The cord stump dries and falls off at around day 5 to 15.",
      "causes": "Current advice (World Health Organization) is “dry cord care”: keep it clean and dry, with nothing put on it.",
      "advice": "Wash your hands before touching it. Fold the nappy down below the cord so it gets air. If it gets dirty, wipe it with clean water and dry it. Don't put kohl, oil, powder or any mixture on it, and don't pull it even if it's hanging."
    },
    "cord_blood": {
      "bold": "How much blood is there?",
      "opts": [
        "A few drops that stop when I press with clean gauze",
        "It keeps bleeding and doesn't stop"
      ]
    },
    "cord_blood_ok": {
      "title": "A few drops of blood",
      "body": "A few drops of blood when the cord falls off, or the day before, are normal.",
      "causes": "The stump separating from the skin.",
      "advice": "Press with clean gauze for two minutes, and keep it dry. If a lot of blood comes back, get it checked."
    },
    "cord_blood_red": {
      "title": "Ongoing bleeding needs checking today",
      "body": "If the cord keeps bleeding and doesn't stop with pressure, your baby needs checking today.",
      "causes": "The doctor will check the cord and your baby's blood clotting.",
      "advice": "Press with clean gauze and go to a paediatrician or hospital."
    },
    "cord_pus": {
      "bold": "Is the redness around the cord spreading onto the tummy, or does your baby have a fever, or seem floppy and not feeding well?",
      "opts": [
        "No",
        "Yes"
      ]
    },
    "cord_pus_mid": {
      "title": "The cord needs checking",
      "body": "Yellow or green fluid or a smell may mean the start of a cord infection.",
      "causes": "A mild bacterial infection at the cord.",
      "advice": "Clean with water and dry well, and have a paediatrician look at it today or tomorrow. Don't put anything on it."
    },
    "cord_pus_red": {
      "title": "This may be a cord infection",
      "body": "Redness spreading around the cord, a fever, or floppiness needs checking today.",
      "causes": "An infection of the cord (omphalitis), which needs treatment from a doctor.",
      "advice": "Go to a paediatrician or hospital today."
    },
    "cord_gran": {
      "title": "This may be a small harmless lump",
      "body": "Sometimes after the cord falls off, a small moist pink tissue stays.",
      "causes": "A small growth of tissue at the navel (umbilical granuloma), usually not serious.",
      "advice": "Keep it clean and dry, and have a paediatrician see it, as it sometimes needs a simple treatment in the clinic."
    },
    "st1": {
      "bold": "What colour is your baby's poo?",
      "opts": [
        "Black or dark green and sticky",
        "Yellow or mustard, with little seeds",
        "Green",
        "White, grey or very pale",
        "With red blood, or watery and a lot"
      ]
    },
    "st_mec": {
      "title": "This is meconium (the first poo)",
      "body": "At {d} old, black sticky poo is normal; it's called meconium.",
      "causes": "Meconium forms in the womb and comes out in the first two days, then turns greenish-brown by day 3–4, and yellow by about day 5.",
      "advice": "If no meconium has come out at all in the first 24 hours, tell the doctor. If the poo is still black after day 4, get it checked."
    },
    "st_black_late": {
      "title": "Black poo at this age needs checking",
      "body": "At {d} old, the poo should be yellow or green by now. Black poo after the first days needs checking today.",
      "causes": "It may be digested blood, sometimes blood your baby swallowed from a cracked nipple. The doctor can tell.",
      "advice": "Take a photo of the nappy or bring it with you, and go to a paediatrician today."
    },
    "st_yellow": {
      "title": "A normal colour",
      "body": "Yellow or mustard with little seeds is the normal colour for a breastfed baby's poo; with formula it's paler and thicker.",
      "causes": "Normal digestion of milk.",
      "advice": "How often varies: in the first weeks usually 3 or more times a day, and after 6 weeks it may be less."
    },
    "st_green": {
      "title": "Green is usually normal",
      "body": "Green poo happens sometimes and is usually normal if your baby is settled, feeding and gaining weight.",
      "causes": "Milk passing through faster, more of the early milk of a feed, or a particular formula.",
      "advice": "Let your baby finish one breast before switching. If it becomes watery and frequent, or your baby has a fever or is floppy, get checked."
    },
    "st_white": {
      "title": "Very pale poo needs checking today",
      "body": "White, grey or very pale (clay-coloured) poo isn't normal and needs prompt checking, especially if your baby looks yellow or has dark urine.",
      "causes": "It may be a blockage of the bile ducts, and early diagnosis matters a lot.",
      "advice": "Take a photo of the nappy and go to a paediatrician today."
    },
    "st_blood": {
      "bold": "How is your baby otherwise?",
      "opts": [
        "Settled and feeding well, just a streak or a little blood",
        "Floppy, has a fever, isn't feeding, or the nappies are dry"
      ]
    },
    "st_blood_mid": {
      "title": "Blood in the poo needs checking",
      "body": "A streak of blood in the poo of a settled baby is usually minor, but it's best for a doctor to see it.",
      "causes": "A small tear at the bottom from constipation, or cow's milk protein allergy.",
      "advice": "Take a photo of the nappy and see a paediatrician within a day."
    },
    "st_blood_red": {
      "title": "Your baby needs checking today",
      "body": "Blood or diarrhoea with floppiness, fever, poor feeding or dehydration needs checking today.",
      "causes": "A gut infection or dehydration; the doctor will decide.",
      "advice": "Go to a paediatrician or hospital today, and keep breastfeeding."
    },
    "bc1": {
      "bold": "Is your baby's tummy swollen and hard, are they bringing up green, or not feeding well?",
      "opts": [
        "No, settled and feeding",
        "Yes"
      ]
    },
    "bc2": {
      "bold": "How is your baby fed?",
      "opts": [
        "Breast milk only",
        "Formula or mixed"
      ]
    },
    "bc_breast_young": {
      "title": "We need to make sure your baby is feeding enough",
      "body": "At {d} old, a breastfed baby usually poos 2–3 times or more a day. Few poos in the first weeks may mean your baby isn't getting enough milk.",
      "causes": "Not enough feeding or a poor latch, and rarely a problem in the bowel.",
      "advice": "Count the wet nappies, feed 8–12 times a day, and check the latch. See a doctor or breastfeeding specialist within a day so your baby can be weighed."
    },
    "bc_breast_old": {
      "title": "Normal for a breastfed baby",
      "body": "At {d} old, a breastfed baby can go two days or more without a poo, and that's normal if it's soft when it comes and your baby is settled and feeding.",
      "causes": "Breast milk is almost all absorbed, so little waste is left.",
      "advice": "Bicycle your baby's legs, massage the tummy clockwise, and give a warm bath. Don't give water, herbs or suppositories without asking the doctor. If the poo becomes hard like pellets, or has blood, get checked."
    },
    "bc_formula": {
      "title": "Constipation with formula",
      "body": "Formula can make poo thicker and less frequent.",
      "causes": "The type of formula, or making it up too concentrated.",
      "advice": "Make the formula exactly as the tin says (don't add extra powder), and do leg bicycling and tummy massage. Don't change the formula or give anything else without asking the doctor. If the poo is hard with blood, or it continues, get checked."
    },
    "bc_red": {
      "title": "Your baby needs checking today",
      "body": "Few poos with a swollen, hard tummy, green vomit, or poor feeding needs checking today.",
      "causes": "The doctor will rule out a blockage in the bowel.",
      "advice": "Go to a paediatrician or hospital today."
    },
    "bv1": {
      "bold": "What is the vomiting like?",
      "opts": [
        "A small amount after feeds, and baby is settled and gaining weight",
        "Forceful, shooting out, after every feed",
        "Green or dark yellow, or with blood",
        "With fever, floppiness or dry nappies",
        "Cries, arches the back and refuses feeds"
      ]
    },
    "bv_ok": {
      "title": "Normal spitting up (possetting)",
      "body": "Bringing up a little milk after feeds is very common; more than half of babies do it.",
      "causes": "The valve at the top of the stomach is still weak; it improves with age and mostly stops by one year.",
      "advice": "Burp your baby during the feed, keep them upright for 20–30 minutes after, and give smaller, more frequent feeds. Always put your baby to sleep on their back, even if they spit up."
    },
    "bv_proj": {
      "title": "Forceful repeated vomiting needs checking today",
      "body": "Forceful vomiting that shoots out after every feed, especially at 2–8 weeks old, needs checking today.",
      "causes": "The doctor will rule out a narrowing of the stomach outlet (pyloric stenosis), which is easy to treat if found early.",
      "advice": "Go to a paediatrician today."
    },
    "bv_bile": {
      "title": "Green vomit needs urgent checking",
      "body": "Green, dark yellow, or bloody vomit isn't normal in a baby.",
      "causes": "Green vomit may mean a blockage in the bowel and needs urgent assessment.",
      "advice": "Go to hospital now so they can check your baby."
    },
    "bv_red": {
      "title": "Your baby needs checking today",
      "body": "Vomiting with fever, floppiness or fewer wet nappies needs checking today.",
      "causes": "An infection or dehydration; the doctor will decide.",
      "advice": "Go to a paediatrician or hospital today."
    },
    "bv_gerd": {
      "title": "This may be troublesome reflux",
      "body": "If your baby cries, arches their back and refuses feeds along with vomiting, it's best for a doctor to see them.",
      "causes": "Reflux that causes discomfort, or sometimes cow's milk protein allergy.",
      "advice": "See a paediatrician within a day or two, and note your baby's weight and when it happens."
    },
    "col1": {
      "bold": "Is there any of these with the crying: fever, green vomit, a swollen hard tummy, refusing feeds, or a sharp cry unlike their usual cry?",
      "opts": [
        "No, just crying, and the rest of the time they're fine",
        "Yes"
      ]
    },
    "col_ok": {
      "title": "Colic and wind",
      "body": "At {d} old, colic is common: crying more than 3 hours a day, often in the evening, in a healthy baby who feeds and gains weight. It starts at about two weeks, peaks at 6 weeks, and goes by 3–4 months.",
      "causes": "The exact cause isn't known: the digestive system is still developing, and wind comes from swallowing air.",
      "advice": "Hold your baby upright and burp them during feeds, massage the tummy clockwise, bicycle their legs, and gentle rocking and a “shhh” sound soothe them. Check the latch so they swallow less air. Don't give water, anise or herbs before 6 months. And if you're exhausted, put your baby safely in the cot and rest for a few minutes; never shake a baby."
    },
    "col_red": {
      "title": "This crying needs checking today",
      "body": "Crying with fever, green vomit, a hard tummy, or refusing feeds isn't ordinary colic.",
      "causes": "The doctor will rule out an infection, a blockage or a hernia.",
      "advice": "Go to a paediatrician or hospital today."
    },
    "ur1": {
      "bold": "How many wet nappies a day?",
      "opts": [
        "As expected for their age, or more",
        "Fewer than expected for their age"
      ]
    },
    "ur2": {
      "bold": "Does your baby have any of these: dry mouth, a sunken soft spot, dark urine, very sleepy, or orange crystals in the nappy after day 3?",
      "opts": [
        "No",
        "Yes"
      ]
    },
    "ur_ok": {
      "title": "Wees are normal",
      "body": "At {d} old: day 1 at least one nappy, day 2 two, day 3 three, day 4 four, and from day 5, 6 or more heavy nappies.",
      "causes": "Plenty of wet nappies is one of the best signs your baby is feeding enough.",
      "advice": "Keep feeding on demand. The urine should be pale with no strong smell."
    },
    "ur_mid": {
      "title": "We need to make sure your baby is feeding enough",
      "body": "At {d} old, fewer wet nappies than expected may mean your baby isn't getting enough milk.",
      "causes": "Too few feeds, or a latch that isn't effective.",
      "advice": "Feed 8–12 times a day, wake your baby for a feed if they sleep more than 3 hours in the first weeks, and see a doctor or breastfeeding specialist today or tomorrow so your baby can be weighed."
    },
    "ur_red": {
      "title": "Your baby may be dehydrated",
      "body": "Few wees with a dry mouth, a sunken soft spot, or extreme sleepiness may mean dehydration.",
      "causes": "Not enough milk, vomiting or diarrhoea, or a fever.",
      "advice": "Go to a paediatrician or hospital today, and keep breastfeeding on the way."
    },
    "full1": {
      "bold": "Are your baby's wet nappies as expected for their age, and is their weight going up?",
      "opts": [
        "Yes, but I feel they want to feed a lot",
        "No, or I don't know"
      ]
    },
    "full_ok": {
      "title": "Signs your baby is full",
      "body": "Signs of being full: your baby comes off the breast by themselves, their hands are relaxed and open, they look content or sleepy, you hear swallowing during the feed, wet nappies match their age, poo is yellow from day 5, and they're back to birth weight by about two weeks.",
      "causes": "Feeding a lot is sometimes normal: babies go through growth spurts (at 2–3 weeks, 6 weeks and 3 months) when they feed more to build up the milk.",
      "advice": "Feed on demand 8–12 times a day, let your baby finish the first breast before the second, skin-to-skin contact boosts milk, and eat and drink well. Frequent feeding increases milk production."
    },
    "full_mid": {
      "title": "We need to check the feeding",
      "body": "At {d} old, if there are fewer nappies than expected or the weight isn't going up, it's best to assess the feeding.",
      "causes": "A poor latch, too few feeds, or low milk supply.",
      "advice": "Count the wet nappies today, and see a doctor or breastfeeding specialist within a day so they can weigh your baby and watch a feed. Don't start formula before getting advice."
    },
    "lat1": {
      "bold": "What's the problem with feeding?",
      "opts": [
        "Baby won't take the breast; I want to learn a good latch",
        "Feeding hurts or my nipple is cracked",
        "My breast is engorged, or painful and red"
      ]
    },
    "lat_how": {
      "title": "Steps to a good latch",
      "body": "1) Hold your baby close, tummy to tummy, with head, neck and body in a straight line. 2) Line their nose up with your nipple. 3) Wait until they open their mouth wide, like a yawn. 4) Bring your baby to the breast (not the breast to the baby), chin touching the breast first.",
      "causes": "Signs of a good latch: mouth wide open, lips turned out, chin pressed into the breast, more of the areola showing above the top lip than below, rounded (not hollow) cheeks, slow deep sucks and you can hear swallowing, and no pain after the first few seconds.",
      "advice": "If it hurts, slip a clean finger into the corner of their mouth to break the latch, and try again. Skin-to-skin contact helps them latch. If it stays hard, a breastfeeding specialist can help, and the doctor can check for tongue-tie."
    },
    "lat_pain": {
      "title": "Pain when feeding is usually from the latch",
      "body": "Breastfeeding shouldn't hurt after the first few seconds. Pain and cracks are usually caused by a shallow latch.",
      "causes": "Baby holding only the nipple without the areola, tongue-tie, or thrush.",
      "advice": "Go over the latch steps, put a few drops of your milk on the nipple and let it air dry. See a breastfeeding specialist or doctor within a day or two so they can watch a feed."
    },
    "bs1": {
      "bold": "What do you notice about your baby's sleep?",
      "opts": [
        "Doesn't sleep well or wakes a lot",
        "Very sleepy and hard to wake for feeds",
        "Cries and won't settle at all, or has a fever"
      ]
    },
    "bs_ok": {
      "title": "Newborn sleep",
      "body": "At {d} old, babies sleep about 14–17 hours a day but in short stretches, waking every 2–3 hours to feed. This is normal and important for growth, and they don't know night from day until about 3 months.",
      "causes": "Their tummy is small and needs frequent feeds, and their body clock is still forming.",
      "advice": "Light and activity by day, dim light and quiet at night. A steady bedtime routine (bath, feed, lullaby). Put your baby to sleep on their back, in their own cot in your room, on a firm mattress with no pillows, toys or loose blankets, and don't let the room get too warm."
    },
    "bs_red": {
      "title": "Extreme sleepiness needs checking today",
      "body": "If your baby is very sleepy and hard to wake for feeds, they need checking today.",
      "causes": "Dehydration, high jaundice, or an infection; the doctor will decide.",
      "advice": "Go to a paediatrician or hospital today."
    },
    "nr1": {
      "bold": "What is the rash like?",
      "opts": [
        "Redness in the nappy area only",
        "Deep red in the skin folds, with red dots around it",
        "Blisters or pus, or with a fever"
      ]
    },
    "nr_ok": {
      "title": "Nappy rash and how to avoid it",
      "body": "Nappy rash is very common, and most of it clears in 3–4 days with the right care.",
      "causes": "Wee and poo staying on the skin for a long time, and rubbing.",
      "advice": "Change the nappy as soon as it's wet or dirty, clean with lukewarm water and cotton instead of scented wipes, pat dry rather than rub, leave the nappy off for a while each day to let the skin breathe, and don't fasten the nappy too tight. If it isn't better in 3 days, get it checked."
    },
    "nr_fungal": {
      "title": "This may be a yeast rash",
      "body": "Deep redness that goes into the skin folds with small red dots around it is usually a yeast infection.",
      "causes": "A yeast infection (candida) in the nappy area.",
      "advice": "Keep the area dry and aired, and see a paediatrician who will choose the treatment."
    },
    "nr_red": {
      "title": "The rash needs checking today",
      "body": "Blisters, pus or a fever with the rash need checking today.",
      "causes": "A bacterial skin infection.",
      "advice": "Go to a paediatrician today."
    },
    "jd_q": {
      "bold": "Has the yellowing reached the tummy and legs, or is your baby very sleepy and not feeding well, or is the poo pale and the urine dark?",
      "opts": [
        "No, only the face and eyes, and feeding well",
        "Yes"
      ]
    },
    "jd_24": {
      "title": "Jaundice in the first 24 hours needs checking",
      "body": "Yellowing that shows on the first day after birth isn't like ordinary jaundice, and needs checking today.",
      "causes": "The doctor will rule out blood breaking down or a blood group difference.",
      "advice": "Tell the doctor or nurse now."
    },
    "jd_mid": {
      "title": "Baby jaundice needs a level check",
      "body": "At {d} old, mild jaundice is common and shows on day 2–3, but it's best to measure the level.",
      "causes": "Your baby's liver is still learning to clear bilirubin.",
      "advice": "Feed often (8–12 times a day), and see a paediatrician today or tomorrow to measure the level. Don't rely on sunlight as a treatment."
    },
    "jd_red": {
      "title": "Jaundice needs checking today",
      "body": "Jaundice that spreads to the tummy and legs, or comes with sleepiness, poor feeding or pale poo, needs checking today.",
      "causes": "A high bilirubin level, or a liver cause.",
      "advice": "Go to a paediatrician or hospital today."
    },
    "jd_late": {
      "title": "Jaundice that lasts needs checking",
      "body": "At {d} old, jaundice that lasts beyond two weeks needs checking even if your baby is well.",
      "causes": "Usually breast milk jaundice, which is harmless, but liver causes need ruling out.",
      "advice": "See a paediatrician within a day or two, and notice the colour of the poo and urine."
    },
    "cs1": {
      "title": "Caring for a caesarean wound",
      "body": "A caesarean wound heals on the outside in 1–2 weeks; inside it needs 6 weeks or more.",
      "causes": "Pulling and numbness around the wound are normal, and the numbness can last months.",
      "advice": "You can shower normally from about the second day; pat the wound dry. Loose cotton clothes and high-waisted underwear. Support the wound with a pillow when you cough or laugh. Walk early on, and don't lift anything heavier than your baby for 6 weeks. Watch for signs of infection."
    },
    "pe1": {
      "title": "Caring for perineal stitches",
      "body": "A perineal wound usually heals in 2–3 weeks, and the stitches dissolve by themselves.",
      "causes": "Pain and swelling in the first days are normal and ease gradually.",
      "advice": "Change your pad about every 4 hours, and wash with lukewarm water after the toilet from front to back and pat dry. Pouring lukewarm water while you wee eases the stinging. A cold pack wrapped in cloth for 10–20 minutes in the first days. Sit on a soft cushion. Water and fibre keep your poo soft. Pelvic floor exercises help healing."
    },
    "wi1": {
      "bold": "What do you notice about the wound?",
      "opts": [
        "A little clear or pink fluid",
        "Redness or warmth around the wound that's spreading",
        "Yellow or green discharge, or a smell",
        "The wound has opened"
      ]
    },
    "wi2": {
      "bold": "Is there a temperature of 38 or more, shivering, or pain that's getting much worse?",
      "opts": [
        "No",
        "Yes"
      ]
    },
    "wi_serous": {
      "title": "A little fluid from the wound",
      "body": "A little clear or pink fluid in the first days can be normal.",
      "causes": "Ordinary healing fluid.",
      "advice": "Clean and dry it, and watch: if it increases, turns yellow or green, or comes with a smell, redness or fever, get it checked."
    },
    "wi_mid": {
      "title": "This may be a wound infection",
      "body": "Spreading redness, yellow or green discharge, a smell, or the wound opening are signs of infection.",
      "causes": "A bacterial infection at the wound.",
      "advice": "See your doctor today or tomorrow; your doctor will choose the treatment. Keep the wound clean and dry."
    },
    "wi_red": {
      "title": "Infection with fever needs checking today",
      "body": "A wound infection with fever, shivering or pain that's getting much worse needs checking today.",
      "causes": "The infection may spread and needs prompt treatment.",
      "advice": "Go to hospital or your doctor today."
    },
    "lo1": {
      "bold": "What is the bleeding like?",
      "opts": [
        "Red in the first days, then gradually lighter",
        "Soaks a pad in an hour or less, or large clots",
        "Bad smell, or with a fever or tummy pain"
      ]
    },
    "lo_ok": {
      "title": "Normal bleeding after birth",
      "body": "Bleeding after birth (lochia) is red for the first 3–4 days, then pink or brown, then yellow or white, and lasts up to about 6 weeks.",
      "causes": "The womb shrinks back and sheds its lining. Sometimes it increases a little with feeding or activity.",
      "advice": "Use pads (not tampons), change them regularly, and rest. If it turns heavy and red again after easing, or there are large clots, get checked."
    },
    "lo_red": {
      "title": "Heavy bleeding needs urgent checking",
      "body": "If the blood soaks a pad in an hour or less, or there are large clots, it needs checking now.",
      "causes": "Bleeding after birth, possibly from retained placenta or the womb not contracting.",
      "advice": "Go to hospital now with someone from your family."
    },
    "lo_inf": {
      "title": "This may be a womb infection",
      "body": "A bad smell from the bleeding, a fever, or tummy pain needs checking today.",
      "causes": "Infection of the womb lining after birth.",
      "advice": "Go to your doctor or hospital today."
    },
    "bre1": {
      "bold": "What do you feel in your breast?",
      "opts": [
        "Both breasts full and hard",
        "A red, painful area in one breast"
      ]
    },
    "bre2": {
      "bold": "Is there a fever or flu-like symptoms with it?",
      "opts": [
        "No",
        "Yes"
      ]
    },
    "bre_eng": {
      "title": "Breast engorgement",
      "body": "Full, hard breasts are common on day 3–5 when the milk comes in.",
      "causes": "More milk and fluid in the breast.",
      "advice": "Feed often and on demand, a warm compress before feeds and a cold one after, and if the breast is very hard, hand-express a little so it softens and your baby can latch. Wear a comfortable bra that isn't tight."
    },
    "bre_mid": {
      "title": "This may be a blocked duct or early mastitis",
      "body": "A red, painful area in one breast is usually a blocked duct or the start of an infection.",
      "causes": "Milk building up in one part of the breast.",
      "advice": "Keep feeding from both breasts, use cold compresses between feeds, and rest. If it isn't better within 24 hours, see your doctor."
    },
    "bre_red": {
      "title": "This may be mastitis",
      "body": "Redness and pain with a fever may be mastitis and needs checking today.",
      "causes": "Breast inflammation, which sometimes needs treatment from your doctor.",
      "advice": "See your doctor today, and keep breastfeeding because it helps, and the milk is safe for your baby."
    },
    "md1": {
      "ask": "Thank you for sharing with me 💜 ",
      "bold": "How have you been feeling these last days?",
      "opts": [
        "I cry easily and my mood swings, for a few days",
        "Sadness or worry that's lasted more than two weeks",
        "I have thoughts of harming myself or the baby",
        "Sudden scary thoughts that my baby gets hurt, and they frighten me",
        "I want to know when I need urgent help"
      ]
    },
    "md_blues": {
      "title": "Baby blues",
      "body": "More than half of mothers feel mood swings and tearfulness in the first two weeks after birth, and it passes by itself.",
      "causes": "Big hormone changes, lack of sleep, and tiredness.",
      "advice": "Rest whenever your baby sleeps, accept help from your family, eat well, and talk about how you feel. If it lasts more than two weeks or gets worse, get checked."
    },
    "md_mid": {
      "title": "You deserve support",
      "body": "Sadness or worry lasting more than two weeks may be postnatal depression or anxiety, which is common and treatable.",
      "causes": "Hormone changes, tiredness, and stress. This isn't a weakness in you.",
      "advice": "Talk to your doctor this week. Let someone close to you know how you're feeling."
    },
    "md_red": {
      "title": "You matter, and we need to help you today",
      "body": "These thoughts can happen with postnatal depression, and getting help today is important.",
      "causes": "A health condition that can be treated, and you are not alone.",
      "advice": "Talk now to someone close who can stay with you, and contact your doctor or go to hospital today. If you feel you might harm yourself, go to hospital now."
    },
    "md_intr": {
      "title": "Intrusive thoughts, and you are not a bad mother",
      "body": "These are called “intrusive thoughts”: frightening images or ideas that pop up suddenly without you wanting them, like the baby falling or getting hurt. Many mothers have them after birth, and sometimes they're linked to postnatal anxiety or OCD. Your fear and distress about them is exactly the sign that you don't want to harm your baby, and they don't mean you will act on them.",
      "causes": "Postnatal anxiety or OCD, with tiredness, lack of sleep and hormone changes, and your great love and care for your baby.",
      "advice": "Tell your doctor or a mental health specialist; they won't judge you, because this is well known and improves a lot with talking therapy. When a thought comes: name it to yourself, “this is an anxious thought, not reality”, breathe in slowly for 4 seconds and out for 6, and let it pass without fighting it or checking again and again. Get a few hours of unbroken sleep if someone can hold the baby. If the thoughts become a real wish or intention to harm, or come with voices or strange experiences, go to emergency straight away."
    },
    "md_emerg": {
      "title": "When to get urgent medical help",
      "body": "Go to emergency now, or have someone take you now, if you have any of these:\n• Thoughts or intentions of harming yourself or your baby.\n• Hearing or seeing things others don't (hallucinations).\n• Strange beliefs you're sure of that everyone says aren't true (delusions).\n• Severe confusion, not knowing where you are or what's happening.\n• Being unable to sleep at all for days, even when the baby sleeps.",
      "causes": "These signs can mean severe depression or postpartum psychosis, a medical emergency that can be treated; it isn't weakness or your fault.",
      "advice": "Don't stay alone; have an adult stay with you and the baby. Go to the nearest emergency department or call an ambulance. The sooner help comes, the sooner you get better. This content is for awareness and does not replace your doctor."
    },
    "bd1": {
      "ask": "Thank you for telling me 💜 ",
      "bold": "What's closest to how you feel?",
      "opts": [
            "I feel guilty because I didn't feel instant love for my baby",
            "I feel I'm failing my home, myself and my baby, and the mirror upsets me",
            "Sadness or low mood lasting more than two weeks"
      ]
    },
    "bd_love": {
      "title": "You are not a bad mother",
      "body": "Not every mother feels overwhelming love from the first moment. For many, the bond grows little by little, through feeds, cuddles and long nights, and it can take weeks or months; that's normal. The fact that you care and ask is love in itself.",
      "causes": "The tiredness of birth, lack of sleep, hormone changes, and sometimes a hard birth or high expectations from people and social media.",
      "advice": "Be gentle with yourself and keep steps small: a few minutes of skin-to-skin, look into your baby's eyes and talk or sing while feeding, and take short walks together. Don't compare yourself with others. If after two weeks you still feel empty or sad, or can't enjoy anything, talk to your doctor, as this may be postnatal depression, which is treatable."
    },
    "bd_tired": {
      "title": "Nobody needs you to be perfect",
      "body": "The weeks after birth aren't a race to a tidy house or getting your old body back fast. Your body carried and birthed a baby, and needs months to recover; that's not failing.",
      "causes": "Exhaustion and lack of sleep, your body's normal changes (tummy, weight, skin, hair), and the pressure of expectations.",
      "advice": "Lower the bar: pick just one house task a day and let the rest wait. Accept help and say clearly what you need (a meal, laundry, someone to hold the baby for an hour so you can sleep). Eat simple meals, drink water, and walk for 10 minutes when you can. Step away from the mirror and comparison photos for now, and tell yourself: “my body did something amazing”. If the tiredness comes with low mood that lasts more than two weeks, talk to your doctor."
    },
    "cp1": {
      "ask": "Your question is normal, and many mothers ask it 💜 ",
      "bold": "What's closest to your situation?",
      "opts": [
            "My husband feels I'm distant, and I've no energy to talk or for intimacy",
            "I have pain or bleeding during sex"
      ]
    },
    "cp_ok": {
      "title": "Low energy after birth is understandable and doesn't mean less love",
      "body": "Lower desire and energy after birth are very common, especially with night feeds and breastfeeding; it's temporary and doesn't mean you don't love your husband.",
      "causes": "Tiredness and lack of sleep, hormone changes (especially with breastfeeding, which can cause dryness), being fully taken up by the baby, and sometimes low mood or anxiety.",
      "advice": "Choose a calm moment (not mid-argument or when exhausted) and say honestly: “I love you, but my body and mind need time”. Ask him for practical help, because rest brings energy back. Get close in simple ways: a cup of tea together, holding hands, a kind word, with no pressure on timing. Make sure you have contraception before you resume sex, because breastfeeding alone does not prevent pregnancy."
    },
    "cp_pain": {
      "title": "Pain during sex needs a check",
      "body": "A little discomfort at first can happen, but ongoing pain or bleeding during sex after birth is best seen by your doctor.",
      "causes": "Dryness from hormones while breastfeeding, a perineal or caesarean wound still healing, or an infection.",
      "advice": "Stop if it hurts, and see your doctor to check the wound and advise you. If there is heavy bleeding or a fever, get seen today."
    },
    "ct1": {
      "ask": "Congratulations, and wishing you and your baby good health 💜 ",
      "bold": "What would you like to know?",
      "opts": [
            "I breastfeed; what's the safest method for me?",
            "How effective is each method (success and failure rates)?",
            "I don't breastfeed; when could I get pregnant?"
      ]
    },
    "ct_bf": {
      "lbl": "Methods that suit breastfeeding:",
      "title": "Contraception while breastfeeding",
      "body": "Important: breastfeeding does not prevent pregnancy, and you need to use another contraceptive method with it. Ovulation can happen before your period returns, so you can get pregnant before your first period.",
      "causes": "Oestrogen-free methods are usually suitable with breastfeeding and don't affect your milk:\n• The implant under the skin (in the arm).\n• The hormonal IUD.\n• The copper IUD (hormone-free).\n• Progestogen-only injections.\n• Progestogen-only oral methods.\n• Barrier methods such as condoms.",
      "advice": "Choose what fits your daily life: if you forget easily, long-acting methods (implant or IUD) are easier and stronger because there's nothing to remember each day. If you want no hormones, the copper IUD or condoms. See your gynaecologist (the six-week check is a good time) so she can assess you and choose the method and timing; until then, use condoms if you resume sex."
    },
    "ct_rates": {
      "lbl": "Approximate failure rate with typical use over one year:",
      "title": "How effective is contraception?",
      "body": "These are approximate and mean: out of every 100 women using the method in the usual way for a full year, how many might get pregnant. Breastfeeding does not prevent pregnancy, and you need to use another method with it.",
      "causes": "\n• Implant under the skin: fewer than 1 in 100 (about 0.1%), over 99% effective.\n• Hormonal IUD: fewer than 1 in 100 (about 0.1–0.4%), over 99% effective.\n• Copper IUD: fewer than 1 in 100 (about 0.8%), over 99% effective.\n• Progestogen-only injections: about 4 in 100, about 96% effective.\n• Progestogen-only oral methods: about 7 in 100, about 93% effective.\n• External (male) condom: about 13 in 100, about 87% effective.",
      "advice": "Note: ovulation can happen before your period returns. Injections must be renewed exactly on time, and progestogen-only oral methods must be taken at the same time every day, because delays reduce protection. Condoms only protect when used correctly from the start every time. An IUD is fitted and checked by your doctor. Your gynaecologist is the one to choose with you what suits your health and breastfeeding. This content is for awareness and does not replace your doctor."
    },
    "ct_nobf": {
      "title": "If you're not breastfeeding",
      "body": "Without breastfeeding, ovulation can return quickly, sometimes from the fourth week after birth, before you see any period.",
      "causes": "Hormones return to normal faster when you're not breastfeeding.",
      "advice": "Think about contraception early, and see your gynaecologist before resuming sex so she can choose the right method for your health with you; until then, use condoms."
    },
    "fw1": {
      "bold": "Who has the fever?",
      "opts": [
        "The baby",
        "Me (the mother)"
      ]
    },
    "bf_young": {
      "title": "A fever at this age needs checking today",
      "body": "At {d} old (under 3 months), any temperature of 38 or more needs a doctor's assessment today even if your baby seems well.",
      "causes": "Young babies' immunity is still developing, and the doctor will rule out infection.",
      "advice": "Take the temperature with an underarm thermometer, don't over-wrap your baby, keep feeding, and go to a paediatrician or hospital today."
    },
    "bf_mid_q": {
      "bold": "How high is the temperature?",
      "opts": [
        "Under 39",
        "39 or more"
      ]
    },
    "bf_old": {
      "title": "A fever needs follow-up",
      "body": "At {d} old, a fever is usually from a simple viral infection.",
      "causes": "A simple infection; the doctor will decide.",
      "advice": "Feed often, don't over-wrap your baby, and see a paediatrician today or tomorrow. If your baby becomes floppy, has a rash that doesn't fade when pressed, or dry nappies, go to hospital."
    },
    "fw_mom": {
      "title": "A fever after birth needs checking today",
      "body": "A temperature of 38 or more after birth is best checked today.",
      "causes": "An infection of the womb, breast, wound or urinary tract.",
      "advice": "Go to your doctor or hospital today, and keep breastfeeding."
    }
  },
};

Object.assign(EN.topics, PF_TOPICS_EN, PT_TOPICS_EN);
Object.assign(EN.nodes, PF_NODES_EN, PT_NODES_EN);
Object.assign(EN.topics, PT2_TOPICS_EN);
Object.assign(EN.nodes, PT2_NODES_EN);
EN.nodes.dis1 = PT2_NODES_EN.dc1;
for (const [id, add] of Object.entries(PT2_KEYWORDS_EN)) {
  const t = EN.topics[id];
  if (!t) continue;
  if (add.k) t.k = [...t.k, ...add.k];
  if (add.pri) t.pri = [...(t.pri || []), ...add.pri];
}
Object.assign(EN.topics, BF_TOPICS_EN);
Object.assign(EN.nodes, BF_NODES_EN);
