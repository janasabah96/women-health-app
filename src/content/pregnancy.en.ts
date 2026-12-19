// English text for src/content/pregnancy.ts: the same lists, in the same order (index 0 = week 4).
export const FRUIT: string[] = [
  "a poppy seed",
  "a sesame seed",
  "a lentil",
  "a blueberry",
  "a raspberry",
  "a cherry",
  "a strawberry",
  "a fig",
  "a lime",
  "a peach",
  "a lemon",
  "an apple",
  "an avocado",
  "a pear",
  "a bell pepper",
  "a mango",
  "a banana",
  "a carrot",
  "a papaya",
  "a grapefruit",
  "an ear of corn",
  "a cauliflower",
  "a lettuce",
  "a cabbage",
  "an aubergine",
  "a butternut squash",
  "a large courgette",
  "a coconut",
  "a large sweet potato",
  "a pineapple",
  "a cantaloupe melon",
  "a honeydew melon",
  "a romaine lettuce",
  "a bunch of chard",
  "a leek",
  "a small watermelon",
  "a pumpkin"
];

// [length, weight]
export const SIZE: [string, string][] = [["0.1 cm","< 1 g"],["0.2 cm","< 1 g"],["0.5 cm","< 1 g"],["1 cm","< 1 g"],["1.6 cm","1 g"],["2.3 cm","2 g"],["3.1 cm","4 g"],["4.1 cm","7 g"],["5.4 cm","14 g"],["7.4 cm","23 g"],["8.7 cm","43 g"],["10.1 cm","70 g"],["11.6 cm","100 g"],["13 cm","140 g"],["14.2 cm","190 g"],["15.3 cm","240 g"],["25.6 cm","300 g"],["26.7 cm","360 g"],["27.8 cm","430 g"],["28.9 cm","500 g"],["30 cm","600 g"],["34.6 cm","660 g"],["35.6 cm","760 g"],["36.6 cm","875 g"],["37.6 cm","1 kg"],["38.6 cm","1.2 kg"],["39.9 cm","1.3 kg"],["41.1 cm","1.5 kg"],["42.4 cm","1.7 kg"],["43.7 cm","1.9 kg"],["45 cm","2.1 kg"],["46.2 cm","2.4 kg"],["47.4 cm","2.6 kg"],["48.6 cm","2.9 kg"],["49.8 cm","3.1 kg"],["50.7 cm","3.3 kg"],["51.2 cm","3.5 kg"]];

export const BABY_FACT: string[] = [
  "The fertilised egg has implanted in the wall of the womb, and the placenta and amniotic sac have started to form.",
  "The neural tube, the basis of the brain and spinal cord, has started to form, and the heart is starting to develop.",
  "The tiny heart has started beating, and little buds that will become arms and legs have appeared.",
  "The brain is growing fast, and the features of the face and the eyes are starting to show.",
  "Fingers and toes are starting to form, and the heart beats regularly.",
  "The main organs are almost all formed, and the little muscles have started to move.",
  "The embryo stage is over: the vital organs are in place and have started working.",
  "The head is relatively large, and nails and hair follicles are starting to form.",
  "The first reflexes have appeared: your baby can curl their fingers and open their mouth.",
  "Fingerprints are starting to form, and the vocal cords are developing.",
  "Your baby can move their face muscles, and fine hair (lanugo) is starting to cover the body.",
  "The bones are getting stronger, and your baby can sense light through their eyelids.",
  "Muscles and bones are getting stronger, and movements are more coordinated.",
  "A layer of fat under the skin has started to form.",
  "The ears are in place, and your baby may start to hear the sounds of your body.",
  "A protective coating is forming on the skin, and the senses are developing.",
  "Halfway there! Your baby swallows amniotic fluid, and their digestive system is practising.",
  "Movements are stronger, and you may feel the kicks.",
  "Hearing is developing, and the face looks clearer on the scan.",
  "Your baby hears outside sounds clearly and may respond to your voice.",
  "The lungs are forming cells that are important for breathing, and the face is nearly complete.",
  "Your baby is gaining weight, and the hair on their head is starting to get its colour.",
  "Your baby has started opening their eyes and responding to light and sounds.",
  "The brain is very active, and your baby has sleep and wake cycles.",
  "Your baby can blink, and the brain is growing fast.",
  "The bones are formed but still soft, and your baby kicks and stretches a lot.",
  "The brain is becoming more complex, and the fine body hair is starting to disappear.",
  "Your baby turns their head from side to side, and all their senses are working.",
  "Your baby is practising breathing, and the toenails are complete.",
  "The skull is still soft to make birth easier, and the immune system is developing.",
  "The lungs keep maturing, and the fat layer is growing.",
  "Space is getting tight, so movements become rolls and turns.",
  "Your baby's head may move down towards the pelvis, getting ready for birth.",
  "Your baby is almost fully grown and is practising sucking and swallowing.",
  "The organs are ready to work outside the womb.",
  "The lungs and brain are in the final stages of maturing.",
  "Your baby is fully grown and ready to meet you!"
];

// from this week on: [week, body (what you may feel), tip]
export const STAGE: [number, string, string][] = [
  [
    4,
    "You may notice a missed period, tiredness and tender breasts.",
    "Start folic acid every day if you haven't already, after talking to your doctor."
  ],
  [
    8,
    "Nausea and cravings are at their peak for many mothers.",
    "Small, frequent meals and a dry biscuit in the morning may ease nausea."
  ],
  [
    12,
    "Nausea may start to ease towards the end of the first trimester.",
    "Your 11–14 week scan and early screening test are coming up."
  ],
  [
    16,
    "More energy, and your bump may start to show.",
    "Have more calcium-rich foods like yoghurt and pasteurised cheese."
  ],
  [
    22,
    "You may clearly feel your baby move, and some mild back pain.",
    "Sleep on your side, and use a pillow between your knees for comfort."
  ],
  [
    28,
    "Start of the third trimester: heartburn and breathlessness may increase.",
    "Keep track of your baby's movements every day, and see your doctor if they slow down."
  ],
  [
    34,
    "Heaviness in the pelvis, tiring faster, and your feet may swell a little.",
    "Pack your hospital bag, and read about vaginal and caesarean birth."
  ],
  [
    40,
    "Practice contractions, and signs of labour may begin.",
    "Learn the signs of labour, and when to go to hospital."
  ]
];

// myth or fact, one list per trimester: [statement, isFact, explanation]
export const MYTH_FACT: [string, boolean, string][][] = [
  [
    [
      "A pregnant woman should eat for two.",
      false,
      "In the first trimester you need almost no extra food. What matters is that your food is varied and nourishing, not doubled."
    ],
    [
      "Folic acid helps protect your baby's brain and spinal cord.",
      true,
      "That's why it's advised before pregnancy and in the early months, at the dose your doctor sets."
    ],
    [
      "Coffee is completely forbidden in pregnancy.",
      false,
      "A moderate amount is fine: one or two cups a day (up to about 200 mg of caffeine). Just don't overdo it."
    ],
    [
      "Morning sickness can come at any time of day.",
      true,
      "Despite its name, it can come in the morning or evening, and usually eases after week 12 to 14."
    ],
    [
      "Exercise harms early pregnancy.",
      false,
      "Walking, swimming and gentle yoga are usually good for you and your baby. Ask your doctor what activity suits you."
    ],
    [
      "Raising your arms above your head wraps the cord around the baby.",
      false,
      "Moving your arms has nothing to do with the cord at all, so move freely."
    ],
    [
      "Unpasteurised cheese can carry bacteria that are harmful in pregnancy.",
      true,
      "It can carry Listeria bacteria, so choose pasteurised cheese and milk."
    ],
    [
      "Very light bleeding can happen in early pregnancy when the egg implants.",
      true,
      "It's usually light and short. Any heavier bleeding, or bleeding with pain, needs a doctor's check."
    ],
    [
      "Severe tiredness in the first months means something is wrong.",
      false,
      "Tiredness is very common in the first trimester because of hormones, and usually improves in the second. Rest whenever you can."
    ],
    [
      "Eating pineapple causes miscarriage.",
      false,
      "Normal amounts of pineapple are safe, and there's no evidence it causes miscarriage."
    ],
    [
      "Tender breasts are an early sign of pregnancy.",
      true,
      "Hormones can make your breasts full and tender, and this usually eases with time."
    ],
    [
      "If your gums bleed, stop brushing your teeth.",
      false,
      "Bleeding gums are common in pregnancy. Keep brushing with a soft brush, and visit the dentist."
    ],
    [
      "Seeing the dentist is safe in pregnancy.",
      true,
      "Check-ups and cleaning are safe; just tell the dentist you're pregnant."
    ],
    [
      "Passing urine often in early pregnancy is common.",
      true,
      "Hormones and more blood flow to the kidneys make you need the toilet more. Don't drink less water."
    ],
    [
      "Drinking a lot of water causes swelling in pregnancy.",
      false,
      "Drinking enough water helps your body, and may even ease swelling and constipation."
    ],
    [
      "Sleeping on your back is forbidden from day one of pregnancy.",
      false,
      "In the early months sleep in whatever position is comfortable. Sleeping on your side is advised later as your bump grows."
    ],
    [
      "Most pregnant women can keep working.",
      true,
      "You can usually work normally, with rest, avoiding heavy or dangerous work."
    ],
    [
      "Constipation is common in pregnancy.",
      true,
      "Hormones slow digestion. Water, vegetables, fruit and walking help a lot."
    ],
    [
      "A pregnant woman can't take any medicine for a headache.",
      false,
      "Some painkillers such as paracetamol are usually considered safe. Ask your doctor or pharmacist before taking any medicine."
    ],
    [
      "All herbs are natural, so they're safe in pregnancy.",
      false,
      "Some herbs can affect pregnancy. Ask your doctor before taking any herbal tea or supplement."
    ],
    [
      "Mood swings in early pregnancy are normal.",
      true,
      "Hormones and tiredness can make you more sensitive. Talk to people you love, and if sadness lasts, tell your doctor."
    ],
    [
      "Craving a food always means you're lacking it.",
      false,
      "Cravings are usually caused by changes in hormones and taste, not a sign of a particular deficiency."
    ],
    [
      "Second-hand smoke harms the baby too.",
      true,
      "Other people's smoke affects you and your baby, so stay away from smoky places."
    ],
    [
      "Ultrasound scans harm the baby.",
      false,
      "Ultrasound uses sound waves, not radiation, and it's safe when done for medical reasons."
    ],
    [
      "Meat and eggs should be well cooked.",
      true,
      "Proper cooking kills harmful bacteria, so avoid raw meat and undercooked eggs."
    ],
    [
      "A pregnant woman must never touch cats.",
      false,
      "You can stroke your cat, but leave cleaning the litter tray to someone else, or wear gloves and wash your hands."
    ],
    [
      "More light white discharge is common in pregnancy.",
      true,
      "Light discharge with no smell is common. If its colour or smell changes, or it comes with itching, see your doctor."
    ],
    [
      "Very hot baths and saunas don't affect pregnancy.",
      false,
      "Very high heat may not suit pregnancy, especially early on. Bathe in comfortably warm water."
    ],
    [
      "Mild dizziness can happen in early pregnancy.",
      true,
      "Stand up slowly, drink water, and eat small meals. If it's severe or you faint, see your doctor."
    ],
    [
      "If you don't feel nauseous, something is wrong with the pregnancy.",
      false,
      "Many pregnant women never feel nauseous and have a completely normal pregnancy."
    ]
  ],
  [
    [
      "The shape of your bump shows whether it's a boy or a girl.",
      false,
      "Your bump's shape depends on your muscles and your baby's position and size. A scan is the most accurate way to know the sex."
    ],
    [
      "Your baby starts hearing your voice in the second trimester.",
      true,
      "From about week 18 to 25 your baby starts hearing sounds, so talk and sing to them."
    ],
    [
      "Heartburn means the baby will be born with lots of hair.",
      false,
      "Heartburn is caused by pregnancy hormones and the womb pressing on the stomach; it doesn't decide your baby's hair."
    ],
    [
      "Sleeping on your side is comfortable and helpful as pregnancy goes on.",
      true,
      "Sleeping on your side improves blood flow to your baby, and a pillow between your knees adds comfort."
    ],
    [
      "A pregnant woman should avoid fish completely.",
      false,
      "Low-mercury fish like salmon and sardines are good for your baby's brain. Only avoid large fish like shark and swordfish."
    ],
    [
      "Flying is forbidden in pregnancy.",
      false,
      "The second trimester is usually the best time to travel for most pregnant women. Talk to your doctor before you book."
    ],
    [
      "A dark line may appear down the middle of your tummy in pregnancy.",
      true,
      "It's called the linea nigra; it's common because of hormones and usually fades after the birth."
    ],
    [
      "A small extra snack is enough in the second trimester.",
      true,
      "You don't need double the food; a healthy snack like yoghurt with fruit is usually enough."
    ],
    [
      "Nail polish is forbidden in pregnancy.",
      false,
      "Nail polish is generally safe; just use it in a well-ventilated place."
    ],
    [
      "Your baby may respond when you touch your bump.",
      true,
      "From about mid-pregnancy your baby may move in response to your hand or your voice."
    ],
    [
      "Night-time leg cramps are common in pregnancy.",
      true,
      "Stretch your leg and flex your foot upwards, drink water, and move your legs before bed."
    ],
    [
      "Sex harms the baby in a normal pregnancy.",
      false,
      "In a normal pregnancy it's safe; your baby is protected inside the womb and the fluid around them. Your doctor will tell you if there's a reason to stop."
    ],
    [
      "The gestational diabetes test is usually between weeks 24 and 28.",
      true,
      "A simple test helps find it early, and it can usually be controlled with diet and follow-up."
    ],
    [
      "Gestational diabetes always stays after the birth.",
      false,
      "It usually goes after the birth, but a sugar test later and a healthy lifestyle are advised."
    ],
    [
      "Creams completely prevent stretch marks.",
      false,
      "Creams moisturise and ease itching, but stretch marks depend a lot on your skin type, and they fade with time."
    ],
    [
      "You need more iron than usual in pregnancy.",
      true,
      "Iron helps make extra blood for you and your baby. Red meat, lentils and spinach are good sources."
    ],
    [
      "Drinking tea with food helps you absorb iron.",
      false,
      "Tea reduces iron absorption. Drink it between meals; vitamin C-rich food with meals helps."
    ],
    [
      "A blocked nose is common in pregnancy.",
      true,
      "More blood and hormones make the lining of the nose swell. Steam and salt water may help."
    ],
    [
      "Baby kicks are always painful.",
      false,
      "At first they're a light flutter, then they get stronger. Most aren't painful, just uncomfortable sometimes."
    ],
    [
      "Your baby's first movements are usually felt between weeks 16 and 24.",
      true,
      "In a first pregnancy they may come a little later, and feel like bubbles or a light flutter."
    ],
    [
      "The flu vaccine is forbidden in pregnancy.",
      false,
      "It's recommended in pregnancy because it protects you and your baby after birth. Ask your doctor when to have it."
    ],
    [
      "Back pain is common as your bump grows.",
      true,
      "Good posture, comfortable shoes and gentle exercise help. Severe pain, or pain with bleeding, needs checking."
    ],
    [
      "A pregnant woman should avoid stairs completely.",
      false,
      "Stairs are safe; just hold the rail and take your time as your bump grows."
    ],
    [
      "Your baby's brain benefits from omega-3 fats.",
      true,
      "Low-mercury fish, walnuts and flaxseed are good sources."
    ],
    [
      "Swimming is forbidden in pregnancy.",
      false,
      "Swimming is one of the best exercises in pregnancy; it eases pressure on your back and joints."
    ],
    [
      "Your heart may beat a little faster in pregnancy.",
      true,
      "Your body pumps more blood. Strong palpitations with breathlessness or chest pain need checking."
    ],
    [
      "A pregnant woman must cut out salt completely.",
      false,
      "A moderate amount of salt is normal. Just cut down on very salty ready-made foods."
    ],
    [
      "Baby movements are noticed more after eating or when lying down.",
      true,
      "Many mothers notice movements more at these times; it's a lovely chance to learn your baby's pattern."
    ],
    [
      "A pregnant woman can't carry anything.",
      false,
      "You can carry light things. Avoid heavy weights, and bend at your knees, not your back."
    ],
    [
      "Melasma may appear on your face in pregnancy.",
      true,
      "Sunscreen helps reduce it, and it usually fades after the birth."
    ]
  ],
  [
    [
      "Baby movements slow down a lot before birth, and that's normal.",
      false,
      "Your baby stays active until birth; only the kind of movement may change. If you notice movements have slowed down, see your doctor the same day."
    ],
    [
      "A first labour usually takes longer.",
      true,
      "The first labour is usually longer than later ones, and that's completely normal."
    ],
    [
      "Every contraction in the last month means labour has started.",
      false,
      "Practice contractions are irregular and ease with rest. Labour contractions become regular, stronger and closer together."
    ],
    [
      "Mild swelling of the feet is common in the last months.",
      true,
      "Raise your feet and rest. Sudden swelling of the face or hands needs a doctor's check."
    ],
    [
      "Once you've had a caesarean, you'll always have a caesarean.",
      false,
      "Many women safely have a vaginal birth after a caesarean. The decision is made together with your doctor."
    ],
    [
      "Your baby practises breathing inside the womb.",
      true,
      "They move their chest and swallow the fluid around them, getting ready for their first breath after birth."
    ],
    [
      "If the baby's head hasn't dropped by week 36, the birth will be late.",
      false,
      "In a first pregnancy it may drop weeks before; in later ones it may only drop when labour starts."
    ],
    [
      "Mild breathlessness is common in the last months.",
      true,
      "The womb presses on the diaphragm. Sit up straight and breathe slowly. Severe breathlessness needs checking straight away."
    ],
    [
      "Exercise is forbidden in the last month.",
      false,
      "Gentle walking and breathing exercises are helpful to the end, unless your doctor says otherwise."
    ],
    [
      "Knowing your baby's daily movement pattern is usually helpful.",
      true,
      "Learn their usual movements; any clear slowing or change means seeing your doctor the same day."
    ],
    [
      "Waters always break in a big gush like in the movies.",
      false,
      "They may come in a big gush or a light trickle. Either way, contact the hospital."
    ],
    [
      "It's best to pack your hospital bag before week 36.",
      true,
      "Pack it early at your own pace so you're not busy with it if labour comes suddenly."
    ],
    [
      "Heartburn usually gets worse in the last trimester.",
      true,
      "Small meals, not lying down straight after eating, and raising your head in bed help."
    ],
    [
      "Babies are always born exactly on the due date.",
      false,
      "Only a few women give birth on the exact due date. Birth between weeks 37 and 42 is normal."
    ],
    [
      "A yellow fluid may come from the breast before birth.",
      true,
      "It's called colostrum: your baby's first milk, and very rich in immunity."
    ],
    [
      "Small breasts don't make enough milk.",
      false,
      "Breast size doesn't decide milk supply. Frequent feeding is what increases it."
    ],
    [
      "Hiccups in the baby inside the womb are normal.",
      true,
      "You may feel small regular jolts; they're usually normal hiccups."
    ],
    [
      "Spicy food starts labour.",
      false,
      "There's no evidence spicy food starts labour, and it may only add to heartburn."
    ],
    [
      "Insomnia is common in the last months.",
      true,
      "A big bump and frequent trips to the toilet make sleep hard. Naps and support pillows help."
    ],
    [
      "If your mother had a hard birth, yours will be hard too.",
      false,
      "Every birth is different, and your mother's experience doesn't decide yours."
    ],
    [
      "Your baby gains much of their weight in the last months.",
      true,
      "In the last trimester their weight increases fast, getting ready for life outside the womb."
    ],
    [
      "A pregnant woman should stop riding in a car in the last month.",
      false,
      "You can ride with the seat belt below and above your bump, and take breaks on long trips."
    ],
    [
      "A severe headache with blurred vision needs checking straight away.",
      true,
      "It may be a sign of high blood pressure in pregnancy, so don't wait: see your doctor."
    ],
    [
      "Breastfeeding works perfectly from the very first time.",
      false,
      "It takes time and practice for you and your baby, and asking a nurse or breastfeeding specialist for help is completely normal."
    ],
    [
      "Skin-to-skin contact after birth is good for your baby.",
      true,
      "It warms and calms them and helps start breastfeeding, so ask for it if possible."
    ],
    [
      "Pelvic pain late in pregnancy can't be eased.",
      false,
      "A support belt, avoiding standing on one leg, and physiotherapy may ease it."
    ],
    [
      "It's normal to feel anxious about giving birth.",
      true,
      "This is a very common feeling. Antenatal classes and talking to your doctor give you more confidence."
    ],
    [
      "Bathing is forbidden in the last month.",
      false,
      "A warm bath or shower is safe and relaxing; just be careful not to slip."
    ],
    [
      "Walking helps you feel comfortable late in pregnancy.",
      true,
      "Gentle walking improves circulation and mood, and gives you a gentle boost."
    ],
    [
      "If you're two days past your due date, you must have a caesarean.",
      false,
      "Going a little past your due date is common and normal. Your doctor will follow you and decide the right next step."
    ]
  ]
];
