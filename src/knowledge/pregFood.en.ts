/* eslint-disable */
import { tidy } from './pregFood';
// English for pregFood.ts (same ids and option order).
const NOTE = 'Every pregnancy is different: if you have diabetes, high blood pressure, a food allergy or another condition, your doctor will adjust this advice for you.';
const ALWAYS = 'And the general list (raw food, unpasteurised milk and cheese, liver, high-mercury fish, alcohol) stays off the menu all pregnancy.';
const month = (n: number, weeks: string, body: string, careful: string, eat: string) => ({
  title: `Month ${n} of pregnancy (weeks ${weeks})`, body, lbl: 'Be careful this month:', causes: `${careful} ${ALWAYS}`, advice: eat, note: NOTE,
});

export const PF_TOPICS_EN: any = {
  pf_m9: { name: 'The ninth month and getting ready for birth', k: ['ninth', 'ninth month', '9th month', 'last month', 'last weeks', 'hospital bag', 'birth ball', 'exercise', 'exercises', 'workout', 'perineal massage', 'go to hospital', 'signs of labour', 'signs of labor'] },
  pf_labor: { name: 'Foods that may help labour', k: ['easier labour', 'easier labor', 'easy birth', 'natural birth', 'speed up labour', 'speed up labor', 'induce', 'dates', 'date fruit', 'pineapple', 'raspberry leaf', 'castor oil', 'evening primrose'] },
  pf_drink: { name: 'Coffee, tea and herbs in pregnancy', k: ['caffeine', 'coffee', 'tea', 'herbal', 'herbs', 'liquorice', 'licorice', 'energy drink', 'chamomile', 'anise', 'fenugreek', 'saffron', 'cola', 'soda', 'fizzy'] },
  pf_food: { name: 'Foods to avoid and foods that are fine in pregnancy', k: ['avoid', 'allowed', 'safe to eat', 'can i eat', 'can i drink', 'forbidden', 'food', 'foods', 'eat', 'eating', 'diet in pregnancy', 'nutrition', 'sushi', 'cheese', 'liver', 'mercury', 'tuna', 'fish', 'egg', 'eggs', 'raw', 'salami', 'myth', 'myths', 'eating for two', 'month'] },
};

export const PF_NODES_EN: any = {
  food1: { bold: 'What would you like to know about food in pregnancy and getting ready for birth?', opts: [
    'Foods to avoid all pregnancy', 'What to avoid and focus on this month', 'Choose a month', 'Foods that may help labour',
    'What to do in the ninth month for an easier birth', 'Coffee, tea and herbs', 'Common food myths'] },
  fa_pick: { bold: 'Which month?', opts: ['Month 1', 'Month 2', 'Month 3', 'Month 4', 'Month 5', 'Month 6', 'Month 7', 'Month 8', 'Month 9'] },
  fa_all: { title: 'Foods to avoid all pregnancy', note: NOTE,
    body: 'These foods can carry bacteria or parasites (such as listeria, salmonella and toxoplasma) or contain things that can harm the baby, so it\'s best to avoid them from the start to the end of pregnancy.',
    lbl: 'Avoid:',
    causes: '• Raw or undercooked meat and chicken (rare steak, undercooked shawarma or kebab), and cold cured or deli meats (salami, mortadella, pastrami) unless heated until steaming hot. '
      + '• Liver, liver dishes and pâté, which are very high in vitamin A, and any vitamin A or fish liver oil supplement without a prescription. '
      + '• Raw eggs or runny yolks, and homemade mayonnaise or desserts with raw egg. '
      + '• Unpasteurised milk, homemade unpasteurised cheese or cream (geymar), and mould-ripened or blue soft cheeses (brie, camembert) unless cooked until steaming hot. '
      + '• Raw fish (sushi), raw shellfish, and cold-smoked salmon unless cooked. '
      + '• High-mercury fish: shark, swordfish, marlin, king mackerel and bigeye tuna; keep canned tuna to twice a week at most. '
      + '• Fruit, vegetables and salads that weren\'t washed well, and raw sprouts. '
      + '• Alcohol in any amount, and energy drinks.',
    advice: 'Cook meat, chicken and eggs all the way through, wash fruit and vegetables well, and wash your hands after raw meat, soil, or cleaning a cat\'s litter. Keep leftovers in the fridge and reheat until steaming hot. Cooked low-mercury fish (salmon, sardines, carp) twice a week is good for the baby\'s brain.' },
  fa_drink: { title: 'Coffee, tea and herbs', note: NOTE,
    body: 'Caffeine is fine in moderation: no more than 200 mg a day. That\'s about two mugs of instant coffee, one large filter coffee, or around three mugs of tea. Cola and chocolate contain caffeine too.',
    lbl: 'Be careful:',
    causes: 'Energy drinks are a no. It\'s best to avoid liquorice (the liquorice root drink), which can raise blood pressure and may affect the baby, and don\'t drink unknown herbal mixes or "recipes" to bring on labour. Fenugreek, cinnamon and saffron in normal cooking amounts are fine, but not as strong infusions or in large amounts. Keep herbal tea to one or two cups a day.',
    advice: 'Water is the best drink: 8 to 10 glasses a day, more in summer. Light mint and ginger help with nausea, and mild chamomile is fine. Have tea an hour away from meals so it doesn\'t block iron.' },
  fa_myth: { title: 'Common food myths', note: NOTE,
    body: 'There\'s a lot of talk about what pregnant women should eat. Here\'s what research says:',
    lbl: 'The truth:',
    causes: '• "Eat for two": no. You need nothing extra in the first trimester, about 340 extra calories in the second (like a bowl of yoghurt with fruit and a handful of nuts), and about 450 in the third. '
      + '• "Pineapple causes miscarriage": normal amounts are safe. '
      + '• "Cold water and ice cream harm the baby": no basis. '
      + '• "Cravings must be satisfied": craving soil, ice or starch can be a sign of anaemia and needs a check. '
      + '• "Saffron or milk makes the baby fair": skin colour is genetic, and large amounts of saffron should be avoided. '
      + '• "Spicy food harms the baby\'s eyes": no basis, though it can worsen heartburn.',
    advice: 'A varied, balanced diet matters more than any "magic food": vegetables and fruit, protein (meat, chicken, fish, eggs, beans and lentils), pasteurised dairy, and whole grains.' },
  fa_m1: month(1, '1–4', 'You often don\'t know you\'re pregnant yet, but this is when the baby\'s neural tube (the future brain and spinal cord) forms.',
    'Stop alcohol and smoking straight away, and don\'t take any medicine or herbs without your doctor.',
    'Folic acid matters from before pregnancy until week 12, as your doctor advises. Eat leafy greens, lentils, chickpeas, oranges, and fortified bread and cereals.'),
  fa_m2: month(2, '5–8', 'Nausea and food aversions often start, and that\'s normal.',
    'Don\'t answer nausea with lots of sweets and fizzy drinks. Avoid uncovered street food and undercooked meat.',
    'Small meals every 2–3 hours, a dry biscuit or toast before getting up, and ginger and lemon can help. Drink between meals rather than with them. If you can\'t keep anything down, even water, see your doctor.'),
  fa_m3: month(3, '9–13', 'The end of the first trimester: all the baby\'s organs have formed and are growing.',
    'Keep caffeine under 200 mg a day and avoid high-mercury fish.',
    'Keep up folic acid as your doctor advises. Iodine matters for the baby\'s brain: pasteurised milk and yoghurt, eggs, fish, and iodised salt in moderation.'),
  fa_m4: month(4, '14–17', 'Appetite comes back and nausea eases for most women.',
    'Don\'t "eat for two": fast weight gain and lots of sweets raise the risk of gestational diabetes.',
    'Calcium (milk, yoghurt, pasteurised cheese, sesame and tahini), iron (well-cooked red meat, lentils, spinach with lemon), and vitamin D (morning sun, eggs, fish).'),
  fa_m5: month(5, '18–22', 'The baby is growing fast, and constipation and heartburn may begin.',
    'Cut down on fried and heavy fatty food and spicy food at night if it gives you heartburn, and don\'t lie down right after eating.',
    'Omega-3 for the baby\'s brain and eyes: cooked fish twice a week (salmon, sardines), walnuts, flaxseed. And fibre: vegetables, fruit, wholemeal bread, oats, with enough water.'),
  fa_m6: month(6, '23–27', 'Around weeks 24–28 the gestational diabetes test is usually done.',
    'Cut down on sugar, packaged juices, fizzy drinks, sweets and lots of white bread.',
    'Choose slow carbs (wholemeal bread, bulgur, oats, rice with pulses) with protein at every meal. Focus on iron, as anaemia becomes more common now.'),
  fa_m7: month(7, '28–31', 'The start of the third trimester: the baby is storing iron and fat and the brain is growing fast.',
    'Cut down on salt, pickles and ready meals if you have swelling or high blood pressure, and stay away from liquorice.',
    'More protein, calcium and iron, and several small meals as your stomach is now squeezed.'),
  fa_m8: month(8, '32–35', 'Heartburn, constipation and poor sleep can be at their worst.',
    'Avoid big meals and late-night eating, and cut down on coffee and fizzy drinks if they make heartburn worse.',
    'Leafy greens, protein, omega-3, fruit and fibre, and enough water. From week 34 you can start perineal massage (ask me about the ninth month).'),
  fa_m9: month(9, '36–40', 'The last month: your body is getting ready for birth and the baby is moving down into the pelvis.',
    'Don\'t try castor oil or herbal mixes to speed up labour without your doctor: they can cause severe diarrhoea, dehydration and distress for the baby.',
    'Dates from week 36 (about 6 a day) have encouraging studies. Light, easy-to-digest meals and enough water. See "Foods that may help labour" and "What to do in the ninth month".'),
  fl_food: { title: 'Foods that may help labour', note: NOTE,
    body: 'No food will start labour on its own, but some have studies suggesting they may help:',
    lbl: 'What studies say:',
    causes: '🌴 Dates: a 2024 review of 48 studies found that eating dates late in pregnancy (about 6 a day from week 36) was linked with shorter labour and less need for induction, though the evidence is still weak. If you have gestational diabetes, ask your doctor about the amount. '
      + '🍍 Pineapple and spicy food: not shown to bring on labour, and fine in normal amounts. '
      + '🌿 Raspberry leaf tea: the evidence is weak; only drink it if your doctor agrees. '
      + '⛔ Castor oil and evening primrose oil: not recommended without your doctor.',
    advice: 'Your body needs energy in labour: drink water and lightly sweet drinks, and have light, easy-to-digest snacks (dates, banana, bread with honey, soup), unless your doctor asks you to fast before an operation.' },
  m9_1: { bold: 'What would you like to know about the ninth month?', opts: ['Movements and exercises that help birth', 'Foods that may help labour', 'Getting ready and the hospital bag', 'When should I go to hospital?'] },
  m9_move: { title: 'Movements that help your body get ready for birth', note: NOTE,
    body: 'Regular movement late in pregnancy strengthens your body, helps the baby settle into a good position, and may make labour easier.',
    lbl: 'Try:',
    causes: '🚶‍♀️ Gentle walking, 20 to 30 minutes a day. '
      + '🏐 A birth ball: sit on it and circle your hips, and rock forwards and back. '
      + '🐈 Cat–cow on hands and knees: eases the back and helps the baby\'s position. '
      + '🪑 Supported squats holding a chair or wall. '
      + '🦋 Butterfly pose: sit with the soles of your feet together. '
      + '😮‍💨 Breathing: in through the nose for 4 seconds, a long breath out through the mouth; it helps in labour. '
      + '💪 Pelvic floor (Kegel) exercises. '
      + '🤲 Perineal massage from week 34, once or twice a week: it lowers the chance of a tear that needs stitches, especially with a first baby.',
    advice: 'Stop any exercise if you feel dizzy or have pain, bleeding or leaking fluid. If you have a low-lying placenta or your doctor asked you to rest, ask her before exercising. And sleep on your side.' },
  m9_bag: { title: 'Getting ready in the last weeks', note: NOTE,
    body: 'Have everything ready from week 36 so you can relax.',
    lbl: 'Hospital bag:',
    causes: 'Your medical file, test results and ID, comfortable clothes that open at the front for feeding, maternity pads, a nursing bra, a phone charger, baby clothes, nappies, a blanket and hat, and a car seat for the baby.',
    advice: 'Agree who will drive you and who will stay with you, and save your doctor\'s and hospital\'s numbers. Rest well, and learn about breastfeeding now.' },
  m9_when: { tag: null, title: 'When should you go to hospital?',
    body: 'Go to the labour ward if any of these happen:',
    lbl: 'Signs:',
    causes: 'Regular contractions that get stronger (with a first baby: about every 5 minutes for an hour), leaking fluid, bleeding, fewer baby movements, a severe headache with blurred vision, or a fever.',
    advice: 'If your baby is moving less, don\'t wait until morning: go straight away. Take your file and hospital bag.' },
};

tidy(PF_NODES_EN, 'Info 💡');
