// @ts-nocheck
/* eslint-disable */
// English for «خطتي الغذائية» (src/nutrition/menu.ts). The engine still works on the Arabic dish;
// the English dish is the same dish with its numbers copied over in order, so every portion still scales.
// Each English dish keeps exactly the numbers of its Arabic dish, in the same order (checked when it was written).

const DISH_EN = {
  "{200} غ فول مدمس + ملعقة زيت زيتون + {60} غ خبز أسمر + طماطم وخيار مفتوح": "{200} g ful medames (fava beans) + a tbsp olive oil + {60} g wholemeal bread + unlimited tomato and cucumber",
  "بيضتين مسلوقة + {30} غ جبن أبيض مبستر + {2} توست أسمر + خيار وطماطم مفتوح": "Two boiled eggs + {30} g pasteurised white cheese + {2} slices wholemeal toast + unlimited cucumber and tomato",
  "{60} غ لبنة + ملعقة زيت زيتون + زعتر + {60} غ خبز أسمر + {30} غ زيتون": "{60} g labneh + a tbsp olive oil + za'atar + {60} g wholemeal bread + {30} g olives",
  "شكشوكة: بيضتين مطبوخة زين + {150} غ طماطم وفلفل + {60} غ خبز أسمر": "Shakshuka: two well-cooked eggs + {150} g tomato and pepper + {60} g wholemeal bread",
  "{170} غ زبادي يوناني + 2 تمر + {10} غ بذور يقطين": "{170} g Greek yoghurt + 2 dates + {10} g pumpkin seeds",
  "{30} غ لوز + تفاحة متوسطة (~{150} غ)": "{30} g almonds + a medium apple (~{150} g)",
  "{170} غ زبادي + {50} غ رمان": "{170} g yoghurt + {50} g pomegranate",
  "{80} غ حمص بالطحينة + {100} غ جزر وخيار": "{80} g hummus with tahini + {100} g carrot and cucumber",
  "{150} غ تمن مسلوق + {200} غ مرقة فاصوليا خضراء + {80} غ لحم + سلطة مفتوحة": "{150} g boiled rice + {200} g green bean stew + {80} g meat + unlimited salad",
  "{250} غ مجدّرة عدس وبرغل + {150} غ لبن + سلطة مفتوحة": "{250} g mujaddara (lentils and bulgur) + {150} g yoghurt drink + unlimited salad",
  "{150} غ رز كبسة + {150} غ صدر دجاج + سلطة مفتوحة": "{150} g kabsa rice + {150} g chicken breast + unlimited salad",
  "{250} غ ملوخية + {120} غ دجاج + {120} غ رز مسلوق": "{250} g molokhia + {120} g chicken + {120} g boiled rice",
  "برتقالة (~{150} غ) + {20} غ جوز": "An orange (~{150} g) + {20} g walnuts",
  "{250} مل حليب مبستر + {20} غ بسكويت شوفان": "{250} ml pasteurised milk + {20} g oat biscuits",
  "صحن فتوش مفتوح + ملعقة زيت زيتون + {30} غ خبز محمّص": "A plate of unlimited fattoush + a tbsp olive oil + {30} g toasted bread",
  "{30} غ تين مجفف + {15} غ لوز": "{30} g dried figs + {15} g almonds",
  "{300} مل شوربة عدس + {40} غ خبز + سلطة مفتوحة": "{300} ml lentil soup + {40} g bread + unlimited salad",
  "{150} غ كفتة دجاج مشوية + {60} غ خبز + خضار مشوية مفتوحة": "{150} g grilled chicken kofta + {60} g bread + unlimited grilled vegetables",
  "عجة بيضتين بالخضار + {30} غ جبن مبستر + {40} غ خبز أسمر": "Two-egg vegetable omelette + {30} g pasteurised cheese + {40} g wholemeal bread",
  "{180} غ كسكس مطبوخ + {150} غ خضار وحمص مطبوخ": "{180} g cooked couscous + {150} g cooked vegetables and chickpeas",
  "بيضتين مسلوقة + {30} غ جبن أبيض مبستر + {30} غ زيتون + {60} غ خبز أسمر + خيار وطماطم مفتوح": "Two boiled eggs + {30} g pasteurised white cheese + {30} g olives + {60} g wholemeal bread + unlimited cucumber and tomato",
  "منمن: بيضتين مطبوخة زين + {150} غ طماطم وفلفل + {60} غ خبز": "Menemen: two well-cooked eggs + {150} g tomato and pepper + {60} g bread",
  "{50} غ شوفان + {250} مل حليب + {20} غ مشمش مجفف + {15} غ جوز": "{50} g oats + {250} ml milk + {20} g dried apricots + {15} g walnuts",
  "{60} غ لبنة + زعتر + ملعقة زيت زيتون + {60} غ خبز أسمر": "{60} g labneh + za'atar + a tbsp olive oil + {60} g wholemeal bread",
  "{250} مل عيران مبستر + {20} غ بندق": "{250} ml pasteurised ayran + {20} g hazelnuts",
  "{30} غ مشمش مجفف + {20} غ لوز": "{30} g dried apricots + {20} g almonds",
  "{170} غ زبادي + {15} غ جوز + ملعقة صغيرة عسل": "{170} g yoghurt + {15} g walnuts + a tsp honey",
  "{250} غ فاصوليا بيضاء بالطماطم + {150} غ بيلاف برغل": "{250} g white beans in tomato + {150} g bulgur pilaf",
  "{130} غ كفتة مشوية + {150} غ بيلاف برغل + سلطة مفتوحة": "{130} g grilled kofta + {150} g bulgur pilaf + unlimited salad",
  "{250} غ فاصوليا خضراء بزيت الزيتون + {60} غ خبز + {150} غ لبن": "{250} g green beans in olive oil + {60} g bread + {150} g yoghurt drink",
  "{250} غ مجدّرة + سلطة مفتوحة": "{250} g mujaddara + unlimited salad",
  "نص سميت (~{50} غ) + {30} غ جبن مبستر": "Half a simit (~{50} g) + {30} g pasteurised cheese",
  "برتقالة (~{150} غ) + {20} غ بندق": "An orange (~{150} g) + {20} g hazelnuts",
  "{40} غ حمص محمّص + تفاحة متوسطة": "{40} g roasted chickpeas + a medium apple",
  "{80} غ حمص بالطحينة + {100} غ خيار": "{80} g hummus with tahini + {100} g cucumber",
  "2 فلفل محشي (~{250} غ رز ولحم) + {150} غ لبن": "2 stuffed peppers (~{250} g rice and meat) + {150} g yoghurt drink",
  "{150} غ سمك مشوي مطبوخ زين + {200} غ بطاطا مسلوقة + جرجير مفتوح": "{150} g well-cooked grilled fish + {200} g boiled potatoes + unlimited rocket",
  "{150} غ شيش طاووق + {60} غ خبز + خضار مفتوحة": "{150} g shish tawook + {60} g bread + unlimited vegetables",
  "{200} غ بوها بالخضار + {15} غ فول سوداني": "{200} g vegetable poha + {15} g peanuts",
  "3 قطع إدلي (~{120} غ) + {200} غ سامبار عدس": "3 pieces of idli (~{120} g) + {200} g lentil sambar",
  "باراتا قمح كامل (~{80} غ) بالسبانخ + {150} غ زبادي": "Wholemeal paratha (~{80} g) with spinach + {150} g yoghurt",
  "بيضتين مسلوقة + {60} غ خبز أسمر + خيار مفتوح": "Two boiled eggs + {60} g wholemeal bread + unlimited cucumber",
  "{250} مل لاسي مبستر بدون سكر + {20} غ لوز": "{250} ml pasteurised unsweetened lassi + {20} g almonds",
  "{40} غ حمص محمّص + {150} غ فاكهة": "{40} g roasted chickpeas + {150} g fruit",
  "جوافة (~{150} غ) + {20} غ مكسرات": "A guava (~{150} g) + {20} g mixed nuts",
  "{200} غ دال عدس + {150} غ رز بني + {150} غ خضار سبزي + سلطة مفتوحة": "{200} g lentil dal + {150} g brown rice + {150} g sabzi vegetables + unlimited salad",
  "{200} غ راجما (فاصوليا حمراء) + {150} غ رز مسلوق": "{200} g rajma (red kidney beans) + {150} g boiled rice",
  "{150} غ دجاج تكا مشوي + روتي قمح كامل (~{60} غ) + {100} غ رايتا": "{150} g grilled chicken tikka + wholemeal roti (~{60} g) + {100} g raita",
  "{250} مل حليب بالكركم + {20} غ بسكويت": "{250} ml turmeric milk + {20} g biscuits",
  "{150} غ براعم مطبوخة بالليمون": "{150} g cooked sprouts with lemon",
  "{80} غ حمص بالطحينة + {100} غ جزر": "{80} g hummus with tahini + {100} g carrot",
  "{300} غ كتشري (رز وعدس) + {150} غ زبادي": "{300} g khichdi (rice and lentils) + {150} g yoghurt",
  "{200} غ بالاك بنير + روتي (~{60} غ)": "{200} g palak paneer + roti (~{60} g)",
  "{150} غ سمك كاري مطبوخ زين + {150} غ رز مسلوق": "{150} g well-cooked fish curry + {150} g boiled rice",
  "{300} مل شوربة عدس + {40} غ خبز": "{300} ml lentil soup + {40} g bread",
  "{70} غ خبز بربري أسمر + {30} غ جبن مبستر + {15} غ جوز + خيار وطماطم مفتوح": "{70} g wholemeal barbari bread + {30} g pasteurised cheese + {15} g walnuts + unlimited cucumber and tomato",
  "{200} غ عدسي (عدس مطبوخ) + {60} غ خبز": "{200} g adasi (cooked lentils) + {60} g bread",
  "كوكو سبزي: بيضتين + أعشاب مطبوخة زين + {60} غ خبز": "Kuku sabzi: two eggs + well-cooked herbs + {60} g bread",
  "{200} غ فول مدمس + {60} غ خبز أسمر": "{200} g ful medames + {60} g wholemeal bread",
  "{250} مل دوغ مبستر + {20} غ فستق": "{250} ml pasteurised doogh + {20} g pistachios",
  "{170} غ ماست وخيار بالنعناع": "{170} g mast-o-khiar (yoghurt, cucumber and mint)",
  "{250} غ قورمة سبزي (أعشاب ولحم وفاصوليا) + {150} غ رز مسلوق": "{250} g ghormeh sabzi (herbs, meat and beans) + {150} g boiled rice",
  "{250} غ عدس بلو + سلطة شيرازي مفتوحة": "{250} g adas polo + unlimited Shirazi salad",
  "{150} غ كباب دجاج مشوي + {150} غ رز + طماطم مشوية": "{150} g grilled chicken kebab + {150} g rice + grilled tomato",
  "{250} غ دولمة + {150} غ لبن": "{250} g dolma + {150} g yoghurt drink",
  "{80} غ رمان + {20} غ جوز": "{80} g pomegranate + {20} g walnuts",
  "{250} مل آش رشته": "{250} ml ash reshteh",
  "برتقالة (~{150} غ) + {15} غ لوز": "An orange (~{150} g) + {15} g almonds",
  "{300} غ آبگوشت (لحم وحمص وبطاطا) + {40} غ خبز": "{300} g abgoosht (meat, chickpeas and potato) + {40} g bread",
  "{200} غ ميرزا قاسمي (باذنجان وبيض مطبوخ) + {40} غ خبز": "{200} g mirza ghasemi (aubergine and cooked egg) + {40} g bread",
  "{150} غ كفتة دجاج مشوية + خضار مفتوحة": "{150} g grilled chicken kofta + unlimited vegetables",
  "{300} غ كونجي (عصيدة رز) + {80} غ دجاج + زنجبيل": "{300} g congee (rice porridge) + {80} g chicken + ginger",
  "بيضتين مطبوخة زين + {120} غ رز + {200} مل شوربة ميسو + خضار مفتوحة": "Two well-cooked eggs + {120} g rice + {200} ml miso soup + unlimited vegetables",
  "{200} غ كيمباب خضار وبيض مطبوخ (بدون سمك نيء)": "{200} g vegetable and cooked egg kimbap (no raw fish)",
  "{250} مل حليب صويا + {150} غ فاكهة": "{250} ml soy milk + {150} g fruit",
  "{120} غ إدامامي مسلوق": "{120} g boiled edamame",
  "{170} غ زبادي + {100} غ فاكهة": "{170} g yoghurt + {100} g fruit",
  "{150} غ دجاج بالخضار (ستير فراي) + {150} غ رز بني + خضار مفتوحة": "{150} g chicken and vegetable stir-fry + {150} g brown rice + unlimited vegetables",
  "{130} غ سالمون مطبوخ زين + {150} غ رز + خضار مطبوخة مفتوحة": "{130} g well-cooked salmon + {150} g rice + unlimited cooked vegetables",
  "بيبيمباب: {150} غ رز + {80} غ لحم مطبوخ + بيضة مطبوخة زين + خضار مفتوحة": "Bibimbap: {150} g rice + {80} g cooked meat + a well-cooked egg + unlimited vegetables",
  "تفاحة متوسطة + {20} غ جوز": "A medium apple + {20} g walnuts",
  "{150} غ بطاطا حلوة مشوية": "{150} g roasted sweet potato",
  "{150} غ توفو مطبوخ + صويا خفيفة": "{150} g cooked tofu + light soy sauce",
  "{300} غ شوربة نودلز قمح كامل + {100} غ دجاج + خضار مفتوحة": "{300} g wholemeal noodle soup + {100} g chicken + unlimited vegetables",
  "{150} غ توفو + خضار مطبوخة مفتوحة + {150} غ رز": "{150} g tofu + unlimited cooked vegetables + {150} g rice",
  "{300} مل شوربة خضار كورية + {150} غ رز (ملح معتدل)": "{300} ml Korean vegetable soup + {150} g rice (moderate salt)",
  "{300} غ بوبور أيام (عصيدة رز بالدجاج)": "{300} g bubur ayam (chicken rice porridge)",
  "{150} غ ناسي أودوك + بيضة مسلوقة + خيار مفتوح": "{150} g nasi uduk + a boiled egg + unlimited cucumber",
  "بيضتين + {60} غ خبز أسمر + خضار مفتوحة": "Two eggs + {60} g wholemeal bread + unlimited vegetables",
  "{200} غ فول مدمس + {60} غ خبز": "{200} g ful medames + {60} g bread",
  "موزة (~{120} غ) + {20} غ فول سوداني": "A banana (~{120} g) + {20} g peanuts",
  "{100} غ تمبيه مشوي": "{100} g grilled tempeh",
  "{170} غ زبادي + {100} غ مانجو": "{170} g yoghurt + {100} g mango",
  "غادو غادو: {250} غ خضار مسلوقة + {80} غ توفو + بيضة + {30} غ صلصة فول سوداني + {100} غ رز": "Gado-gado: {250} g boiled vegetables + {80} g tofu + an egg + {30} g peanut sauce + {100} g rice",
  "{150} غ ساتيه دجاج + {150} غ رز + خيار مفتوح": "{150} g chicken satay + {150} g rice + unlimited cucumber",
  "{300} مل شوربة لحم وخضار + {150} غ رز": "{300} ml meat and vegetable soup + {150} g rice",
  "{150} غ فاكهة + {20} غ مكسرات": "{150} g fruit + {20} g mixed nuts",
  "{120} غ إدامامي": "{120} g edamame",
  "{250} مل حليب + {20} غ بسكويت": "{250} ml milk + {20} g biscuits",
  "{150} غ سمك مشوي مطبوخ زين + {150} غ رز + خضار مفتوحة": "{150} g well-cooked grilled fish + {150} g rice + unlimited vegetables",
  "{300} مل سايور أسم + {100} غ تمبيه + {100} غ رز": "{300} ml sayur asem + {100} g tempeh + {100} g rice",
  "{250} غ ميه غورينغ بالخضار": "{250} g vegetable mie goreng",
  "{50} غ شوفان + {250} مل حليب + {100} غ فاكهة + {15} غ مكسرات": "{50} g oats + {250} ml milk + {100} g fruit + {15} g mixed nuts",
  "{2} توست أسمر + {100} غ طماطم + ملعقة زيت زيتون + بيضتين مطبوخة زين": "{2} slices wholemeal toast + {100} g tomato + a tbsp olive oil + two well-cooked eggs",
  "{200} غ زبادي مبستر + {30} غ غرانولا + {100} غ فاكهة": "{200} g pasteurised yoghurt + {30} g granola + {100} g fruit",
  "{60} غ لبنة + زعتر + {60} غ خبز أسمر": "{60} g labneh + za'atar + {60} g wholemeal bread",
  "{150} غ فاكهة + {20} غ لوز": "{150} g fruit + {20} g almonds",
  "{30} غ جبن مبستر + {25} غ بسكويت قمح كامل": "{30} g pasteurised cheese + {25} g wholemeal crackers",
  "{170} غ زبادي + ملعقة صغيرة عسل": "{170} g yoghurt + a tsp honey",
  "{200} غ باستا قمح كامل مطبوخة + {150} غ صلصة طماطم بالعدس أو اللحم + سلطة مفتوحة": "{200} g cooked wholemeal pasta + {150} g tomato sauce with lentils or meat + unlimited salad",
  "{300} غ باييلا دجاج وخضار": "{300} g chicken and vegetable paella",
  "{150} غ سمك مشوي مطبوخ زين + {200} غ بطاطا + سلطة مفتوحة": "{150} g well-cooked grilled fish + {200} g potatoes + unlimited salad",
  "{40} غ خبز أسمر + {60} غ حمص": "{40} g wholemeal bread + {60} g hummus",
  "خضار مقطّعة مفتوحة + {30} غ جبن مبستر": "Unlimited chopped vegetables + {30} g pasteurised cheese",
  "صحن فتوش مفتوح + ملعقة زيت زيتون": "A plate of unlimited fattoush + a tbsp olive oil",
  "{350} مل مينيستروني + {40} غ خبز": "{350} ml minestrone + {40} g bread",
  "{200} غ أومليت إسبانية (بيض مطبوخ زين وبطاطا) + سلطة مفتوحة": "{200} g Spanish omelette (well-cooked egg and potato) + unlimited salad",
  "{250} غ راتاتوي + {120} غ دجاج مشوي": "{250} g ratatouille + {120} g grilled chicken",
  "{70} غ خبز جاودار + {30} غ جبن مبستر + بيضة مسلوقة + خيار مفتوح": "{70} g rye bread + {30} g pasteurised cheese + a boiled egg + unlimited cucumber",
  "{50} غ شوفان + {250} مل حليب + {80} غ توت": "{50} g oats + {250} ml milk + {80} g berries",
  "{60} غ كاشا (حنطة سوداء) + {250} مل حليب": "{60} g kasha (buckwheat) + {250} ml milk",
  "{150} غ كوارك مبستر + {80} غ توت": "{150} g pasteurised quark + {80} g berries",
  "{250} مل كفير + موزة": "{250} ml kefir + a banana",
  "{150} غ صدر دجاج مشوي + {200} غ بطاطا مسلوقة + خضار مفتوحة": "{150} g grilled chicken breast + {200} g boiled potatoes + unlimited vegetables",
  "{130} غ سالمون مطبوخ زين + {200} غ بطاطا + سلطة شبت مفتوحة": "{130} g well-cooked salmon + {200} g potatoes + unlimited dill salad",
  "{400} مل بورش (شمندر ولحم) + {60} غ خبز أسمر": "{400} ml borscht (beetroot and meat) + {60} g wholemeal bread",
  "{40} غ خبز جاودار + {30} غ جبن مبستر": "{40} g rye bread + {30} g pasteurised cheese",
  "{100} غ جزر + {60} غ حمص": "{100} g carrot + {60} g hummus",
  "{350} مل شوربة بازلاء + {40} غ خبز أسمر": "{350} ml pea soup + {40} g wholemeal bread",
  "{150} غ كرات لحم مطبوخة زين + {150} غ بطاطا + خضار مفتوحة": "{150} g well-cooked meatballs + {150} g potatoes + unlimited vegetables",
  "{250} غ بطاطا مهروسة بالخضار + {100} غ دجاج": "{250} g mashed potato with vegetables + {100} g chicken",
  "{150} غ كفتة دجاج + خضار مفتوحة": "{150} g chicken kofta + unlimited vegetables",
  "{50} غ شوفان + {250} مل حليب + موزة + {15} غ جوز": "{50} g oats + {250} ml milk + a banana + {15} g walnuts",
  "بيضتين مخفوقة مطبوخة زين + {2} توست أسمر + {50} غ أفوكادو": "Two well-cooked scrambled eggs + {2} slices wholemeal toast + {50} g avocado",
  "{200} غ زبادي + {100} غ فاكهة + {30} غ غرانولا": "{200} g yoghurt + {100} g fruit + {30} g granola",
  "تفاحة متوسطة + {15} غ زبدة فول سوداني": "A medium apple + {15} g peanut butter",
  "{170} غ زبادي + {80} غ توت": "{170} g yoghurt + {80} g berries",
  "{20} غ مكسرات + {20} غ فاكهة مجففة": "{20} g mixed nuts + {20} g dried fruit",
  "سندويش: {80} غ خبز أسمر + {120} غ صدر دجاج مشوي + سلطة مفتوحة": "Sandwich: {80} g wholemeal bread + {120} g grilled chicken breast + unlimited salad",
  "{150} غ كينوا مطبوخة + {100} غ حمص + {100} غ دجاج + خضار مفتوحة": "{150} g cooked quinoa + {100} g chickpeas + {100} g chicken + unlimited vegetables",
  "{130} غ سالمون مطبوخ زين + {200} غ بطاطا حلوة + بروكلي مفتوح": "{130} g well-cooked salmon + {200} g sweet potato + unlimited broccoli",
  "{150} غ جزر وخيار + {60} غ حمص": "{150} g carrot and cucumber + {60} g hummus",
  "برتقالة (~{150} غ) + {20} غ لوز": "An orange (~{150} g) + {20} g almonds",
  "{350} مل شوربة خضار وعدس + {40} غ خبز": "{350} ml vegetable and lentil soup + {40} g bread",
  "{130} غ لحم مطبوخ تماماً + {200} غ بطاطا + خضار مفتوحة": "{130} g fully cooked meat + {200} g potatoes + unlimited vegetables",
  "{150} غ دجاج مشوي + {150} غ رز بني + سلطة مفتوحة": "{150} g grilled chicken + {150} g brown rice + unlimited salad",
  "كساديا بيض: 1 تورتيلا قمح كامل (~{60} غ) + بيضتين مطبوخة زين + سبانخ + {20} غ جبن مبستر": "Egg quesadilla: 1 wholemeal tortilla (~{60} g) + two well-cooked eggs + spinach + {20} g pasteurised cheese",
  "مافن بيض وسبانخ: 3 قطع (بيضتين + سبانخ + {30} غ جبن مبستر) + {2} توست أسمر": "Egg and spinach muffins: 3 pieces (two eggs + spinach + {30} g pasteurised cheese) + {2} slices wholemeal toast",
  "بانكيك الشوفان: {50} غ شوفان + بيضة + موزة صغيرة + {100} غ زبادي يوناني فوقه": "Oat pancakes: {50} g oats + an egg + a small banana + {100} g Greek yoghurt on top",
  "{80} غ حمص بالطحينة + {60} غ خبز أسمر + خيار وطماطم مفتوح": "{80} g hummus with tahini + {60} g wholemeal bread + unlimited cucumber and tomato",
  "بيض بالطماطم (مطبوخ زين) + {2} توست أسمر": "Eggs in tomato (well cooked) + {2} slices wholemeal toast",
  "{60} غ خبز أسمر + {30} غ جبن مبستر + {20} غ دبس تمر + {15} غ طحينة": "{60} g wholemeal bread + {30} g pasteurised cheese + {20} g date syrup + {15} g tahini",
  "{2} توست أسمر + {50} غ أفوكادو + بيضة مسلوقة": "{2} slices wholemeal toast + {50} g avocado + a boiled egg",
  "{200} غ باقلاء بالدهن مطبوخة زين + بيضة مسلوقة + {60} غ خبز أسمر": "{200} g well-cooked baqilla with butter + a boiled egg + {60} g wholemeal bread",
  "منقوشة زعتر بخبز أسمر (~{80} غ) + {150} غ لبن": "Za'atar manakish on wholemeal bread (~{80} g) + {150} g yoghurt drink",
  "{50} غ شوفان مطبوخ بالحليب + {100} غ توت + ملعقة صغيرة عسل": "{50} g oats cooked in milk + {100} g berries + a tsp honey",
  "{60} غ خبز أسمر + {60} غ تونة خفيفة معلّبة + خيار وطماطم مفتوح": "{60} g wholemeal bread + {60} g canned light tuna + unlimited cucumber and tomato",
  "بيضتين مخفوقة مطبوخة زين + {2} توست أسمر + سبانخ مطبوخة": "Two well-cooked scrambled eggs + {2} slices wholemeal toast + cooked spinach",
  "{170} غ زبادي + {30} غ شوفان + {15} غ بذر كتان + {100} غ فاكهة": "{170} g yoghurt + {30} g oats + {15} g flaxseed + {100} g fruit",
  "{200} غ مسبحة حمص + {60} غ خبز أسمر": "{200} g chickpea masabaha + {60} g wholemeal bread",
  "{40} غ جبن حلوم مشوي + {60} غ خبز أسمر + خيار وطماطم مفتوح": "{40} g grilled halloumi + {60} g wholemeal bread + unlimited cucumber and tomato",
  "{30} غ قيمر مبستر + ملعقة صغيرة عسل + {60} غ خبز أسمر": "{30} g pasteurised geymar (clotted cream) + a tsp honey + {60} g wholemeal bread",
  "{20} غ شوكولاتة داكنة 70% + {15} غ لوز": "{20} g dark chocolate 70% + {15} g almonds",
  "{200} غ فراولة + {100} غ زبادي يوناني": "{200} g strawberries + {100} g Greek yoghurt",
  "بودينغ بذور الشيا: {20} غ شيا + {200} مل حليب + {80} غ فاكهة": "Chia seed pudding: {20} g chia + {200} ml milk + {80} g fruit",
  "آيس كريم زبادي: {170} غ زبادي يوناني مجمّد + {100} غ فواكه": "Frozen yoghurt: {170} g frozen Greek yoghurt + {100} g fruit",
  "موزة (~{120} غ) + {15} غ زبدة فول سوداني": "A banana (~{120} g) + {15} g peanut butter",
  "{170} غ زبادي + {80} غ توت + ملعقة صغيرة عسل": "{170} g yoghurt + {80} g berries + a tsp honey",
  "سموذي: {200} مل حليب + موزة + {20} غ شوفان": "Smoothie: {200} ml milk + a banana + {20} g oats",
  "{150} غ بطيخ أو شمّام + {30} غ جبن أبيض مبستر": "{150} g watermelon or melon + {30} g pasteurised white cheese",
  "بيضة مسلوقة + {100} غ خيار وطماطم": "A boiled egg + {100} g cucumber and tomato",
  "{30} غ مشمش مجفف + {20} غ جوز": "{30} g dried apricots + {20} g walnuts",
  "{150} غ عنب + {20} غ لوز": "{150} g grapes + {20} g almonds",
  "{25} غ فشار بدون زبدة + {200} مل لبن": "{25} g popcorn without butter + {200} ml yoghurt drink",
  "كمثرى متوسطة + {20} غ بندق": "A medium pear + {20} g hazelnuts",
  "{150} غ لبن رايب بالخيار والنعناع": "{150} g yoghurt with cucumber and mint",
  "{40} غ كعك سمسم أسمر + {200} مل حليب": "{40} g wholemeal sesame rings + {200} ml milk",
  "{60} غ لبنة + جزر وخيار مفتوح": "{60} g labneh + unlimited carrot and cucumber",
  "{150} غ تمن + {200} غ مرقة بامية بالطماطم + {80} غ لحم": "{150} g rice + {200} g okra and tomato stew + {80} g meat",
  "{150} غ تمن + {200} غ قيمة (حمص ولحم) + سلطة مفتوحة": "{150} g rice + {200} g qeema (chickpeas and meat) + unlimited salad",
  "{150} غ سمك مشوي مطبوخ زين + {150} غ تمن + سلطة مفتوحة": "{150} g well-cooked grilled fish + {150} g rice + unlimited salad",
  "{150} غ تمن + {200} غ فاصوليا يابسة بالطماطم + سلطة مفتوحة": "{150} g rice + {200} g dried bean and tomato stew + unlimited salad",
  "{200} غ باستا قمح كامل + {150} غ صلصة طماطم باللحم المفروم + سلطة مفتوحة": "{200} g wholemeal pasta + {150} g tomato sauce with minced meat + unlimited salad",
  "{150} غ برغل + {200} غ تبسي باذنجان + {80} غ لحم": "{150} g bulgur + {200} g aubergine tepsi + {80} g meat",
  "{300} غ تشريب دجاج بخبز أسمر + خضار مفتوحة": "{300} g chicken tashreeb with wholemeal bread + unlimited vegetables",
  "{150} غ رز بخاري بالجزر + {120} غ دجاج": "{150} g bukhari rice with carrots + {120} g chicken",
  "{180} غ كسكس مطبوخ + {150} غ خضار وحمص + {80} غ دجاج": "{180} g cooked couscous + {150} g vegetables and chickpeas + {80} g chicken",
  "{150} غ تمن + {200} غ مرقة شجر (كوسا) + {80} غ لحم": "{150} g rice + {200} g courgette stew + {80} g meat",
  "{150} غ صدر دجاج مشوي + {200} غ بطاطا بالفرن + سلطة مفتوحة": "{150} g grilled chicken breast + {200} g oven-baked potatoes + unlimited salad",
  "{200} غ مقلوبة باذنجان ودجاج + {150} غ لبن": "{200} g aubergine and chicken maqluba + {150} g yoghurt drink",
  "{150} غ تمن + {200} غ مرقة سبانخ بالحمص + {80} غ لحم": "{150} g rice + {200} g spinach and chickpea stew + {80} g meat",
  "كساديا لحم: 1 تورتيلا قمح كامل (~{60} غ) + {100} غ لحم مفروم مطبوخ زين + فلفل وبصل + {20} غ جبن مبستر": "Beef quesadilla: 1 wholemeal tortilla (~{60} g) + {100} g well-cooked minced meat + pepper and onion + {20} g pasteurised cheese",
  "كساديا دجاج: 1 تورتيلا قمح كامل (~{60} غ) + {100} غ دجاج مطبوخ + فلفل وبصل + {20} غ جبن مبستر": "Chicken quesadilla: 1 wholemeal tortilla (~{60} g) + {100} g cooked chicken + pepper and onion + {20} g pasteurised cheese",
  "سردين بالطماطم: {100} غ سردين معلّب + {150} غ طماطم وبصل مطبوخ + {60} غ خبز أسمر": "Sardines in tomato: {100} g canned sardines + {150} g cooked tomato and onion + {60} g wholemeal bread",
  "سلطة سردين: {100} غ سردين + خضار مفتوحة + ليمون + {40} غ خبز أسمر": "Sardine salad: {100} g sardines + unlimited vegetables + lemon + {40} g wholemeal bread",
  "سلطة تونة: {100} غ تونة خفيفة + {100} غ ذرة وخضار + ملعقة زيت زيتون + {40} غ خبز أسمر": "Tuna salad: {100} g light tuna + {100} g sweetcorn and vegetables + a tbsp olive oil + {40} g wholemeal bread",
  "تونة بالباستا: {150} غ باستا قمح كامل مطبوخة + {80} غ تونة خفيفة + صلصة طماطم": "Tuna pasta: {150} g cooked wholemeal pasta + {80} g light tuna + tomato sauce",
  "سندويش تونة: {2} توست أسمر + {80} غ تونة خفيفة + خس وطماطم": "Tuna sandwich: {2} slices wholemeal toast + {80} g light tuna + lettuce and tomato",
  "{150} غ كفتة دجاج مشوية + {40} غ خبز + خضار مفتوحة": "{150} g grilled chicken kofta + {40} g bread + unlimited vegetables",
  "صحن فتوش مفتوح + {100} غ صدر دجاج مشوي": "A plate of unlimited fattoush + {100} g grilled chicken breast",
  "{80} غ حمص بالطحينة + {60} غ خبز أسمر + خضار مفتوحة": "{80} g hummus with tahini + {60} g wholemeal bread + unlimited vegetables",
  "{60} غ لبنة + زعتر + {60} غ خبز أسمر + خيار وطماطم مفتوح": "{60} g labneh + za'atar + {60} g wholemeal bread + unlimited cucumber and tomato",
  "{350} مل شوربة خضار بالدجاج + {40} غ خبز": "{350} ml chicken and vegetable soup + {40} g bread",
  "{150} غ سمك مشوي مطبوخ زين + {150} غ بطاطا مسلوقة + سلطة مفتوحة": "{150} g well-cooked grilled fish + {150} g boiled potatoes + unlimited salad",
  "{300} مل شوربة شوفان بالدجاج + {40} غ خبز": "{300} ml chicken and oat soup + {40} g bread",
  "{200} غ تبولة + {80} غ حمص بالطحينة": "{200} g tabbouleh + {80} g hummus with tahini",
  "3 قطع كبة برغل مشوية (~{150} غ) + {150} غ لبن": "3 pieces of grilled bulgur kibbeh (~{150} g) + {150} g yoghurt drink",
  "{300} مل شوربة ماش + {40} غ خبز": "{300} ml mung bean soup + {40} g bread",
  "بيضتين مسلوقة + {30} غ جبن مبستر + {60} غ خبز أسمر + خضار مفتوحة": "Two boiled eggs + {30} g pasteurised cheese + {60} g wholemeal bread + unlimited vegetables",
  "{300} مل شوربة حمص بالطماطم + {40} غ خبز": "{300} ml chickpea and tomato soup + {40} g bread",
  "{150} غ معكرونة قمح كامل بالخضار + {30} غ جبن مبستر": "{150} g wholemeal pasta with vegetables + {30} g pasteurised cheese",
  "{150} غ مشويات دجاج وخضار + {40} غ خبز": "{150} g grilled chicken and vegetables + {40} g bread"
};

// same order as RECIPES in menu.ts
const RECIPES_EN = [
  [
    "Brown the minced meat in 1 teaspoon of olive oil only (counted) until fully cooked with no pink left.",
    "Add the pepper and onion and stir for 3 minutes.",
    "Spread the filling and cheese over half the tortilla and fold it.",
    "Toast it in a non-stick pan with no oil, 2 minutes each side, and cut into triangles."
  ],
  [
    "Slice the chicken and cook it in 1 teaspoon of olive oil only (counted) until fully cooked inside.",
    "Add the pepper and onion and stir for 3 minutes.",
    "Spread the filling and cheese over half the tortilla and fold it.",
    "Toast it in a non-stick pan with no oil, 2 minutes each side."
  ],
  [
    "Beat the eggs with the spinach and cook them with a drop of oil until fully set (not runny).",
    "Put the egg and cheese on half the tortilla and fold it.",
    "Toast it with no oil, 2 minutes each side."
  ],
  [
    "Heat the oven to 180°.",
    "Beat the eggs with chopped spinach, the cheese and a light pinch of salt.",
    "Divide into 3 muffin moulds greased with a drop of oil.",
    "Bake 18–20 minutes until the middle is fully set."
  ],
  [
    "Blend the oats and mix them with the egg and mashed banana.",
    "Pour a tablespoon of batter into a non-stick pan with a drop of oil.",
    "Flip when bubbles appear, and brown the other side.",
    "Top with the Greek yoghurt instead of honey or syrup."
  ],
  [
    "Cook the onion in 1 teaspoon of olive oil only (counted) until soft.",
    "Add the tomato and a pinch of cumin, and leave for 10 minutes.",
    "Add the sardines drained of their oil, and heat for 3–4 minutes.",
    "Eat with the wholemeal bread."
  ],
  [
    "Drain the sardines of their oil.",
    "Chop the cucumber, tomato, lettuce and spring onion.",
    "Mix them with the sardines, a squeeze of lemon and 1 teaspoon of olive oil only (counted)."
  ],
  [
    "Drain the tuna of its water or oil.",
    "Mix it with the sweetcorn, vegetables, a squeeze of lemon and the tablespoon of olive oil.",
    "Light tuna in pregnancy: 2–3 times a week at most."
  ],
  [
    "Boil and drain the pasta, and weigh it cooked.",
    "Heat the tomato sauce with garlic, and add the drained tuna.",
    "Mix with the pasta. Light tuna in pregnancy: 2–3 times a week."
  ],
  [
    "Drain the tuna and mix it with a squeeze of lemon and a spoon of yoghurt instead of mayonnaise.",
    "Put it between the toast with lettuce and tomato.",
    "Light tuna in pregnancy: 2–3 times a week."
  ],
  [
    "Mix the chia seeds into the milk and stir well.",
    "Leave in the fridge for 4 hours or overnight until thick.",
    "Add the fruit on top before eating."
  ],
  [
    "Mix the Greek yoghurt with the chopped fruit.",
    "Put it in a box in the freezer for 2 hours, stirring every half hour so it stays smooth.",
    "Or freeze the fruit and blend it with the yoghurt, and eat straight away."
  ],
  [
    "Choose dark chocolate, 70% or more.",
    "Eat the piece slowly with the almonds; the amount is counted."
  ],
  [
    "Wash the strawberries well and slice them.",
    "Put them on top of the Greek yoghurt."
  ],
  [
    "Put the Greek yoghurt in a bowl.",
    "Chop the two dates on top and sprinkle the pumpkin seeds."
  ],
  [
    "Slice the apple or banana.",
    "Spread the peanut butter on it (15 g is about one tablespoon)."
  ],
  [
    "Warm the beans with a little water.",
    "Mash them a little and add a squeeze of lemon, cumin and garlic.",
    "Drizzle the tablespoon of olive oil on top after cooking, and eat with the bread and vegetables."
  ],
  [
    "Boil the broad beans until fully cooked.",
    "Put them on the torn bread with a little of their cooking water.",
    "Add the well-boiled egg, and instead of lots of fat use 1 teaspoon of olive oil only (counted)."
  ],
  [
    "Cook the onion and pepper in 1 teaspoon of olive oil only (counted).",
    "Add the tomato and let it thicken.",
    "Crack the eggs on top and cover until the white and yolk are fully set (not runny)."
  ],
  [
    "Beat the eggs with finely chopped vegetables.",
    "Cook in a non-stick pan with a drop of oil on a low heat.",
    "Turn until both sides are fully cooked."
  ],
  [
    "Cook all the ingredients well (eggs and meat fully cooked).",
    "Weigh the cooked rice to the grams written.",
    "Use 1 teaspoon of olive oil only (counted) and low-salt soy sauce."
  ],
  [
    "Boil the lentils until half cooked, then add the bulgur or rice.",
    "Brown the onion in 1 teaspoon of olive oil only (counted) instead of deep frying.",
    "Eat with the yoghurt and salad."
  ],
  [
    "Boil the lentils with an onion and a carrot for 25 minutes.",
    "Blend and add cumin and a light pinch of salt.",
    "Eat with a squeeze of lemon and the bread."
  ],
  [
    "Cook the ingredients in water on a low heat until fully cooked.",
    "Use less salt, and don't use stock cubes.",
    "Measure the amount by the cup or the ml written."
  ],
  [
    "Cook the chicken in water with spices until fully cooked, and remove the skin.",
    "Cook the rice in the chicken water instead of fat.",
    "Weigh the cooked rice in grams; salad as much as you like."
  ],
  [
    "Make the filling with less rice and more vegetables and herbs, and lean meat.",
    "Cook it in water and lemon instead of fat.",
    "Eat with the yoghurt and salad."
  ],
  [
    "Cook the meat or chicken in water until fully cooked, and remove visible fat.",
    "Soften the onion in 1 teaspoon of olive oil only (counted), then add the vegetables, tomato and stock.",
    "Leave on a low heat for 30 minutes.",
    "Weigh the cooked rice to the grams written."
  ],
  [
    "Season the fish with lemon, garlic and cumin.",
    "Bake at 200° for 15–20 minutes until it flakes easily (fully cooked).",
    "Choose low-mercury fish such as salmon and sardines."
  ],
  [
    "Season the meat or chicken with onion, parsley and spices.",
    "Grill or bake until fully cooked inside.",
    "Eat with the bread and vegetables."
  ],
  [
    "Boil and drain the pasta, and weigh it cooked.",
    "Make the sauce with 1 teaspoon of olive oil only (counted), tomato, garlic and vegetables.",
    "Add the well-cooked protein."
  ],
  [
    "Cook the grains in water for the amount given.",
    "Add the vegetables and cooked chickpeas, and 1 teaspoon of olive oil only (counted)."
  ],
  [
    "Put the grilled chicken and vegetables in the wholemeal bread.",
    "Instead of mayonnaise use a spoon of yoghurt or hummus."
  ],
  [
    "Mash the boiled chickpeas with tahini, lemon and garlic.",
    "Drizzle the tablespoon of olive oil on top, and eat with the vegetables."
  ],
  [
    "Cook the oats in the milk on a low heat for 5 minutes.",
    "Add the fruit and nuts on top instead of sugar."
  ],
  [
    "Boil the eggs 10–12 minutes until the yolk is fully set.",
    "Peel and eat with the rest of the ingredients."
  ],
  [
    "Put the ingredients on a plate, and sprinkle the za'atar and tablespoon of olive oil if there is one.",
    "Always choose pasteurised labneh and cheese."
  ],
  [
    "Boil or oven-bake the potatoes instead of frying.",
    "Add 1 teaspoon of olive oil only (counted) and spices."
  ],
  [
    "Chop the vegetables and herbs and wash them well.",
    "Dressing: lemon and 1 teaspoon of olive oil only (counted), with the bread toasted in the oven, not fried."
  ],
  [
    "Prepare the ingredients in exactly the amounts written.",
    "Any meat, egg or fish must be fully cooked.",
    "For cooking: 1 teaspoon of olive oil only (counted)."
  ]
];

const CUI_EN = {
  "arab": "Arabic",
  "turkish": "Turkish + Arabic",
  "south": "Indian and South Asian + Arabic",
  "persian": "Persian and Kurdish + Arabic",
  "eastasia": "East Asian + Arabic",
  "seasia": "Indonesian + Arabic",
  "med": "Mediterranean European + Arabic",
  "north": "Northern European + Arabic",
  "intl": "International"
};

/** the English dish for an Arabic dish made from `template`: the numbers of the Arabic dish fill the English one in order */
function dishEn(template, arDish) {
  const en = DISH_EN[template];
  if (!en) return arDish;
  const nums = (arDish.match(/\d+(\.\d+)?/g) || []).slice();
  let out = en.replace(/\{\d+\}|\d+(\.\d+)?/g, m => (nums.length ? nums.shift() : m.replace(/[{}]/g, '')));
  out = out.replace(/(^|[^\d.])1 (slice|cup|piece|date|egg|tbsp|tsp|handful|roll|glass|bowl|biscuit|cracker|stick|fig|walnut|plum|square)s\b/g, '$11 $2');
  if (/خضار زيادة$/.test(arDish)) out += ' + extra vegetables';
  return out;
}

const GLUTEN_EN = [[/wholemeal pasta/gi, 'gluten-free pasta'], [/wholemeal noodle/gi, 'rice noodle'], [/wholemeal roti/gi, 'corn roti'], [/wholemeal paratha/gi, 'corn paratha'],
  [/wholemeal tortilla/gi, 'corn tortilla'], [/oat biscuits|wholemeal crackers|biscuits/gi, 'rice crackers'], [/slices wholemeal toast/gi, 'slices gluten-free toast'],
  [/(wholemeal |rye |wholemeal barbari |toasted )?bread/gi, 'gluten-free bread'], [/wholemeal sesame rings/gi, 'rice cakes'], [/bulgur pilaf/gi, 'rice'], [/bulgur/gi, 'rice'],
  [/couscous/gi, 'quinoa'], [/(?<!gluten-free )oats/gi, 'gluten-free oats'], [/half a simit/gi, 'a rice cake'], [/granola/gi, 'seeds and nuts'], [/wholemeal pasta/gi, 'gluten-free pasta']];
const LACT_EN = [[/(pasteurised )?milk(?! free)/gi, 'lactose-free milk'], [/yoghurt drink/gi, 'lactose-free yoghurt drink'], [/(Greek |pasteurised |frozen Greek )?yoghurt(?! drink)/gi, 'lactose-free yoghurt'],
  [/labneh/gi, 'lactose-free labneh'], [/(pasteurised white |pasteurised )?cheese/gi, 'lactose-free cheese']];

const COND_EN = { gdm: 'Gestational diabetes', t1dm: 'Type 1 diabetes', t2dm: 'Type 2 diabetes', dm: 'Diabetes (type not known)', pcos: 'PCOS', hypothyroid: 'Underactive thyroid', hyperthyroid: 'Overactive thyroid', htn: 'High blood pressure', ckd: 'Kidney disease', cvd: 'Heart disease', anemia: 'Anaemia', obesity: 'Obesity', underweight: 'Underweight', eating: 'Eating disorder', other: 'Another condition' };
const ALLERGY_EN = { gluten: 'Gluten (wheat)', lactose: 'Lactose' };
const ACT_EN = { 'قليل': 'Sitting and housework', 'خفيف': 'Walking 30–60 min', 'متوسط': 'Moving 1–2 hours', 'عالي': 'Daily exercise' };
const FEED_EN = { exclusive: 'Breast milk only', mixed: 'Mixed', formula: 'Formula' };
const FETUS_EN = { 1: 'One baby', 2: 'Twins', 3: '3 or more' };
const MISSING_EN = { age: 'age', heightCm: 'height', currentKg: 'current weight', prePregnancyKg: 'weight before pregnancy', gaWeeks: 'pregnancy week', gaDays: 'days of the week', fetuses: 'number of babies', activity: 'activity', feeding: 'feeding method' };
const MEAL_EN = { breakfast: 'Breakfast', snack1: 'Morning snack', lunch: 'Lunch', snack2: 'Afternoon snack', dinner: 'Dinner', bedtime: 'Before bed' };
const BMI_EN = { under: 'Underweight', normal: 'Normal', over: 'Overweight', obese: 'Obesity' };
const FLAG_EN = {
  ckd: ['Kidney disease: we paused the general plan', 'Your protein, fluid and salt needs are set by your kidney doctor and dietitian. See them before any change to your food.'],
  multiples: ['Pregnant with more than one baby', 'The numbers are a first estimate worked out as for one baby; your needs are usually higher. A dietitian and your doctor must review them.'],
  adolescent: ['You are under 19', "You're still growing, so we used the formula for teenagers. The numbers are estimates and need review."],
  diabetes: ['Diabetes', 'Carbohydrates are about 40% and never below 175 g, spread over 6 times. Fruit once a day at the afternoon snack with nuts or yoghurt, and no dates, honey or juice. The bedtime meal is protein, not fruit. Check your sugar at home; the final amounts and the timing of medicine or insulin are set by your doctor and dietitian.'],
  htn: ['High blood pressure', "Don't cut salt or water drastically on your own. Go easy on pickles and ready-made food, and follow your blood pressure with your doctor."],
  cvd: ['Heart disease', 'This is a general plan and needs your heart doctor\'s approval before you follow it.'],
  eating: ['Eating disorder', "Don't count calories by yourself without a specialist team. The numbers here are for your doctor and dietitian, not for restricting."],
  hyperthyroid: ['Overactive thyroid', 'Your body burns more, and you may need more than the number here. The number needs your doctor\'s review.'],
  other: ['Another condition', 'Review the plan with your doctor to make sure it suits your condition.'],
  hypothyroid: ['Underactive thyroid', "We don't change your medicine or its dose, and we don't add iodine or supplements. Take your medicine as your doctor prescribed."],
  anemia: ['Anaemia', 'We focused on iron-rich food with vitamin C (orange, tomato) in the same meal; keep tea away from meals. The type and dose of iron are set by your doctor based on your CBC and ferritin.'],
  pcos: ['PCOS', 'The same plan with slow carbohydrates and fibre, with no dieting during pregnancy.'],
  no_weight_loss: ['No dieting', "Pregnancy isn't the time to lose weight. We don't cut calories; the aim is weight gain within the right range for your pre-pregnancy weight."],
  underweight: ['Underweight', "You need more weight gain, so don't skip meals or snacks."],
  mixed_feeding: ['Mixed feeding', 'We used the full breastfeeding addition as an estimate; your real need depends on how much you breastfeed.'],
  gain_below: ['Weight gain below expected', "Don't eat less, and talk to your doctor at your next visit."],
  conflict: ["Two conditions that can't go together", "Under “My health conditions” you chose two conditions that can't happen together, like an underactive and overactive thyroid. Correct the choice so the plan comes out right."],
  gain_above: ['Weight gain above expected', "Don't start a diet on your own; talk to your doctor."],
};
const FLAG_POST_EN = {
  no_weight_loss: ['No strict dieting', "After the birth and while breastfeeding, don't cut out food. If you want to lose weight, do it gradually and after talking to your doctor."],
  underweight: ['Underweight', "Your body needs energy to recover and to breastfeed, so don't skip meals or snacks."],
};
const CARE_EN = [
  ['Liver', "It's very high in vitamin A, and too much harms the baby's development. It's best to avoid it in pregnancy, along with fish liver oil supplements."],
  ['Pineapple', "It's said to cause contractions, but normal amounts are safe because the fruit has little bromelain. Don't eat a lot at once, and it can add to heartburn."],
  ['Cinnamon', "A sprinkle in food or tea is fine. Don't take capsules or large amounts daily, because cassia cinnamon has coumarin, which strains the liver in large amounts. That it causes contractions of the womb isn't proven."],
  ['Dates', 'Good for fibre and energy, and some studies found about 6 dates a day in the last 4 weeks may help prepare the cervix for birth. But they are high in sugar: with gestational diabetes your doctor sets the amount.'],
  ['Carrots', "Eating a lot can turn the skin a little yellow, which isn't dangerous and goes by itself. It doesn't harm the baby like the ready-made vitamin A in liver, but vary your vegetables."],
  ['Caffeine', 'Coffee, tea, cola, energy drinks and chocolate: the total shouldn\'t go over 200 mg a day (about two cups of coffee). Too much is linked to low birth weight. Avoid energy drinks.'],
  ['Tea with meals', 'It lowers iron absorption. Drink it between meals, an hour after eating.'],
  ['Liquorice', "Drinking large amounts is linked to early birth and raises blood pressure. Don't have a lot of it, especially in Ramadan."],
  ['Tuna and large fish', "Fish is good (2–3 times a week), but large tuna, shark and swordfish contain mercury. Canned light tuna: no more than 2–3 cans a week."],
  ['Unripe papaya', 'Green papaya has a milky substance that may stimulate the womb. Fully ripe papaya is fine.'],
  ['Fenugreek and herbs', 'Fenugreek in large amounts, herbal mixtures and strong herbal teas: ask your doctor first, especially late in pregnancy.'],
  ['Salt and pickles', 'Too much adds to swollen legs and raises blood pressure. Cut down without cutting salt out.'],
  ['Sugars, juices and fizzy drinks', 'Too much adds more weight than needed and raises the risk of gestational diabetes. Whole fruit is better than juice.'],
];

export const menuEn: any = { DISH_EN, RECIPES_EN, CUI_EN, dishEn, GLUTEN_EN, LACT_EN, COND_EN, ALLERGY_EN, ACT_EN, FEED_EN, FETUS_EN, MISSING_EN, MEAL_EN, BMI_EN, FLAG_EN, FLAG_POST_EN, CARE_EN };
