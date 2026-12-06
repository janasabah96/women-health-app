// Real food photos for «خطتي الغذائية», picked from the dish's own words (same rules as the design prototype).
const FOTO: Record<string, number> = {
  orange: require('../../assets/images/food/orange.webp'),
  apple: require('../../assets/images/food/apple.webp'),
  banana: require('../../assets/images/food/banana.webp'),
  dates: require('../../assets/images/food/dates.webp'),
  nuts: require('../../assets/images/food/nuts.webp'),
  foul: require('../../assets/images/food/foul.webp'),
  lentil: require('../../assets/images/food/lentilsoup.webp'),
  eggs: require('../../assets/images/food/eggs.webp'),
  shak: require('../../assets/images/food/shakshuka.webp'),
  omelette: require('../../assets/images/food/omelette.webp'),
  yogurt: require('../../assets/images/food/yogurt.webp'),
  labneh: require('../../assets/images/food/labneh.webp'),
  cheese: require('../../assets/images/food/cheese.webp'),
  milk: require('../../assets/images/food/milk.webp'),
  hummus: require('../../assets/images/food/hummus.webp'),
  salad: require('../../assets/images/food/fattoush.webp'),
  ricechicken: require('../../assets/images/food/ricechicken.webp'),
  grill: require('../../assets/images/food/grill.webp'),
};
const FOTO_K: [string, string][] = [
  ['زيت زيتون', ''], ['بيضاء', ''], ['تين مجفف', ''], ['حمص محمّص', ''], ['خبز محمّص', ''], ['ميرزا قاسمي', ''], ['كيمباب', ''], ['زبادي يوناني', ''], ['كساديا', ''], ['مافن', ''], ['بانكيك', ''], ['سردين', ''], ['تونة', ''], ['شوكولاتة', ''], ['فراولة', ''], ['بودينغ', ''], ['آيس كريم', ''], ['سموذي', ''], ['جبن حلوم', ''], ['حلوم', ''], ['بيض بالطماطم', 'shak'], ['لبن رايب', 'yogurt'], ['مشويات', 'grill'], ['بيبيمباب', ''], ['غادو غادو', ''], ['ناسي', ''], ['شوفان', ''], ['زبدة فول سوداني', 'nuts'], ['فول سوداني', 'nuts'],
  ['فول مدمس', 'foul'], ['حمص بالطحينة', 'hummus'], ['شوربة عدس', 'lentil'], ['عدسي', 'lentil'], ['شوربة خضار وعدس', 'lentil'],
  ['رز كبسة', 'ricechicken'], ['دجاج مشوي', 'ricechicken'], ['صدر دجاج', 'ricechicken'],
  ['شيش طاووق', 'grill'], ['كفتة', 'grill'], ['كباب', 'grill'], ['لحم مشوي', 'grill'],
  ['برتقال', 'orange'], ['تفاح', 'apple'], ['موز', 'banana'], ['تمر', 'dates'],
  ['لوز', 'nuts'], ['جوز', 'nuts'], ['بندق', 'nuts'], ['فستق', 'nuts'], ['مكسرات', 'nuts'],
  ['شكشوكة', 'shak'], ['منمن', 'shak'], ['عجة', 'omelette'], ['أومليت', 'omelette'], ['كوكو', 'omelette'], ['بيض', 'eggs'],
  ['لبنة', 'labneh'], ['زبادي', 'yogurt'], ['ماست', 'yogurt'], ['كوارك', 'yogurt'], ['جبن', 'cheese'],
  ['حليب صويا', 'milk'], ['حليب', 'milk'], ['لبن', 'milk'], ['لاسي', 'milk'], ['كفير', 'milk'], ['عيران', 'milk'], ['دوغ', 'milk'],
  ['فتوش', 'salad'], ['سلطة', 'salad'], ['خضار مقطّعة', 'salad']
];
export const foodPhoto = (text: string): number | null => {
  // only the dish's main part (before the first +) decides the photo, so a side never gets the picture
  const t = text.split('+')[0].replace(/[ًٌٍَُِّْ]/g, '');
  const hits: [number, string][] = []; const used: [number, number][] = [];
  FOTO_K.forEach(([k, f]) => {
    const kk = k.replace(/[ًٌٍَُِّْ]/g, '');
    let i = t.indexOf(kk);
    while (i >= 0) {
      if (!used.some(([a, b]) => i < b && i + kk.length > a)) { hits.push([i, f]); used.push([i, i + kk.length]); break; }
      i = t.indexOf(kk, i + 1);
    }
  });
  hits.sort((a, b) => a[0] - b[0]);
  const h = hits[0];
  if (!h || !h[1]) return null;
  // grilled chicken shows the rice plate only when the meal has rice
  if (h[1] === 'ricechicken' && !/رز|تمن/.test(text)) return FOTO.grill;
  return FOTO[h[1]];
};
