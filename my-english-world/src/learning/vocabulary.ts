/**
 * The word bank. Every interactive object in the world points at one of these ids.
 *
 * - `en` is what is shown and spoken in English.
 * - `ar` is the Arabic meaning shown under it.
 * - `say` lists extra spoken forms the recogniser may return for this word
 *   (plurals, common child / accent variants). Matching is also fuzzy, see voice/matcher.ts.
 * - `tier` is the youngest learning tier that meets the word (0 = age 3–4 … 3 = age 9–10).
 */
export type Category =
  | 'color'
  | 'fruit'
  | 'fish'
  | 'animal'
  | 'family'
  | 'home'
  | 'place'
  | 'number'
  | 'size'
  | 'verb'
  | 'nature';

export interface Word {
  id: string;
  en: string;
  ar: string;
  /** Arabic with the definite article when the simple "ال" prefix is wrong */
  arDef?: string;
  emoji: string;
  cat: Category;
  /** colour id for "What colour is it?" */
  color?: ColorId;
  /** plural form for counting questions */
  plural?: string;
  /** article for sentences: "an apple" */
  article?: 'a' | 'an' | 'the' | '';
  say?: string[];
  tier: 0 | 1 | 2 | 3;
  /** size for "Is it big or small?" */
  size?: 'big' | 'small';
}

export type ColorId =
  | 'red'
  | 'yellow'
  | 'orange'
  | 'green'
  | 'blue'
  | 'purple'
  | 'pink'
  | 'white'
  | 'brown'
  | 'black';

export const COLORS: Record<ColorId, { en: string; ar: string; hex: string; say?: string[] }> = {
  red: { en: 'red', ar: 'أحمر', hex: '#e53935', say: ['read', 'rad', 'rid', 'wed', 'ret'] },
  yellow: { en: 'yellow', ar: 'أصفر', hex: '#fdd835', say: ['yello', 'jello', 'hello', 'yalo', 'yellows'] },
  orange: { en: 'orange', ar: 'برتقالي', hex: '#fb8c00', say: ['orang', 'oranges', 'orinj', 'gold'] },
  green: { en: 'green', ar: 'أخضر', hex: '#43a047', say: ['grin', 'grain', 'greene', 'greens'] },
  blue: { en: 'blue', ar: 'أزرق', hex: '#1e88e5', say: ['blew', 'blu', 'bloo', 'flu'] },
  purple: { en: 'purple', ar: 'بنفسجي', hex: '#8e24aa', say: ['purpel', 'burble', 'burple', 'violet'] },
  pink: { en: 'pink', ar: 'وردي', hex: '#f48fb1', say: ['bink', 'pinks'] },
  white: { en: 'white', ar: 'أبيض', hex: '#fafafa', say: ['wait', 'wide', 'right', 'weight', 'whites'] },
  brown: { en: 'brown', ar: 'بني', hex: '#8d6e63', say: ['brawn', 'braun', 'crown', 'brownie'] },
  black: { en: 'black', ar: 'أسود', hex: '#263238', say: ['block', 'plack', 'blak'] },
};

export const COLOR_IDS = Object.keys(COLORS) as ColorId[];

export const NUMBERS: { n: number; en: string; ar: string; arDigit: string; say: string[] }[] = [
  { n: 1, en: 'one', ar: 'واحد', arDigit: '١', say: ['1', 'won', 'wan', 'on'] },
  { n: 2, en: 'two', ar: 'اثنان', arDigit: '٢', say: ['2', 'to', 'too', 'tu'] },
  { n: 3, en: 'three', ar: 'ثلاثة', arDigit: '٣', say: ['3', 'tree', 'free', 'sree', 'tri'] },
  { n: 4, en: 'four', ar: 'أربعة', arDigit: '٤', say: ['4', 'for', 'fore', 'foe', 'fo'] },
  { n: 5, en: 'five', ar: 'خمسة', arDigit: '٥', say: ['5', 'fife', 'faiv', 'hive'] },
  { n: 6, en: 'six', ar: 'ستة', arDigit: '٦', say: ['6', 'sex', 'sicks', 'sics'] },
  { n: 7, en: 'seven', ar: 'سبعة', arDigit: '٧', say: ['7', 'sevin', 'sebben', 'seben'] },
  { n: 8, en: 'eight', ar: 'ثمانية', arDigit: '٨', say: ['8', 'ate', 'eit', 'hate'] },
  { n: 9, en: 'nine', ar: 'تسعة', arDigit: '٩', say: ['9', 'nein', 'nain', 'line'] },
  { n: 10, en: 'ten', ar: 'عشرة', arDigit: '١٠', say: ['10', 'tin', 'tan', 'then'] },
];

const W = (w: Word) => w;

export const WORDS: Word[] = [
  // Fruits (garden)
  W({ id: 'apple', en: 'apple', ar: 'تفاحة', emoji: '🍎', cat: 'fruit', color: 'red', plural: 'apples', article: 'an', tier: 0, say: ['apples', 'appel', 'abble', 'apple'] }),
  W({ id: 'banana', en: 'banana', ar: 'موزة', emoji: '🍌', cat: 'fruit', color: 'yellow', plural: 'bananas', article: 'a', tier: 0, say: ['bananas', 'nana', 'banan'] }),
  W({ id: 'orange', en: 'orange', ar: 'برتقالة', emoji: '🍊', cat: 'fruit', color: 'orange', plural: 'oranges', article: 'an', tier: 0, say: ['oranges', 'orang'] }),
  W({ id: 'strawberry', en: 'strawberry', ar: 'فراولة', emoji: '🍓', cat: 'fruit', color: 'red', plural: 'strawberries', article: 'a', tier: 1, say: ['strawberries', 'strawbery', 'straw berry'] }),
  W({ id: 'grapes', en: 'grapes', ar: 'عنب', emoji: '🍇', cat: 'fruit', color: 'purple', plural: 'grapes', article: '', tier: 1, say: ['grape', 'grabs', 'grips'] }),
  W({ id: 'watermelon', en: 'watermelon', ar: 'بطيخة', emoji: '🍉', cat: 'fruit', color: 'green', plural: 'watermelons', article: 'a', tier: 1, say: ['watermelons', 'water melon'], size: 'big' }),
  W({ id: 'lemon', en: 'lemon', ar: 'ليمونة', emoji: '🍋', cat: 'fruit', color: 'yellow', plural: 'lemons', article: 'a', tier: 1, say: ['lemons', 'limon', 'lemen'] }),
  W({ id: 'pear', en: 'pear', ar: 'كمثرى', emoji: '🍐', cat: 'fruit', color: 'green', plural: 'pears', article: 'a', tier: 2, say: ['pears', 'pair', 'bear', 'per'] }),

  // Fish & pond
  W({ id: 'fish', en: 'fish', ar: 'سمكة', emoji: '🐟', cat: 'fish', color: 'orange', plural: 'fish', article: 'a', tier: 0, say: ['fishes', 'fesh', 'fis'] }),
  W({ id: 'goldfish', en: 'goldfish', ar: 'سمكة ذهبية', emoji: '🐠', cat: 'fish', color: 'orange', plural: 'goldfish', article: 'a', tier: 1, say: ['gold fish', 'goldfishes'], size: 'small' }),
  W({ id: 'bluefish', en: 'blue tang', ar: 'سمكة زرقاء', emoji: '🐟', cat: 'fish', color: 'blue', plural: 'blue tangs', article: 'a', tier: 1, say: ['blue tang', 'blue fish', 'bluefish', 'dory'], size: 'small' }),
  W({ id: 'pufferfish', en: 'pufferfish', ar: 'السمكة المنتفخة', emoji: '🐡', cat: 'fish', color: 'yellow', plural: 'pufferfish', article: 'a', tier: 2, say: ['puffer fish', 'puffer', 'buffer fish'], size: 'big' }),
  W({ id: 'angelfish', en: 'angelfish', ar: 'سمكة الملاك', arDef: 'سمكة الملاك', emoji: '🐠', cat: 'fish', color: 'purple', plural: 'angelfish', article: 'an', tier: 2, say: ['angel fish', 'angel'], size: 'big' }),
  W({ id: 'turtle', en: 'turtle', ar: 'سلحفاة', emoji: '🐢', cat: 'animal', color: 'green', plural: 'turtles', article: 'a', tier: 1, say: ['turtles', 'tortle', 'tortoise'], size: 'big' }),
  W({ id: 'pond', en: 'pond', ar: 'بركة', emoji: '💧', cat: 'place', article: 'a', tier: 1, say: ['ponds', 'bond', 'pawned'] }),
  W({ id: 'water', en: 'water', ar: 'ماء', emoji: '💧', cat: 'nature', article: '', tier: 0, say: ['wata', 'waters', 'wadder', 'water'] }),
  W({ id: 'lilypad', en: 'lily pad', ar: 'ورقة زنبق الماء', arDef: 'ورقة زنبق الماء', emoji: '🪷', cat: 'nature', color: 'green', article: 'a', tier: 2, say: ['lily', 'lilypad', 'lily pads'] }),
  W({ id: 'rock', en: 'rock', ar: 'صخرة', emoji: '🪨', cat: 'nature', color: 'brown', article: 'a', tier: 1, say: ['rocks', 'rok', 'stone'] }),
  W({ id: 'shell', en: 'shell', ar: 'صدفة', emoji: '🐚', cat: 'nature', color: 'pink', article: 'a', tier: 2, say: ['shells', 'sell', 'chell'] }),
  W({ id: 'castle', en: 'castle', ar: 'قلعة', emoji: '🏰', cat: 'place', article: 'a', tier: 1, say: ['castles', 'castel', 'kassel'] }),
  W({ id: 'frog', en: 'frog', ar: 'ضفدع', emoji: '🐸', cat: 'animal', color: 'green', article: 'a', tier: 0, say: ['frogs', 'frock', 'frok'] , size: 'small' }),

  // Chicken coop
  W({ id: 'hen', en: 'hen', ar: 'دجاجة', emoji: '🐔', cat: 'animal', color: 'white', plural: 'hens', article: 'a', tier: 0, say: ['hens', 'chicken', 'chickens', 'han', 'hand'] }),
  W({ id: 'rooster', en: 'rooster', ar: 'ديك', emoji: '🐓', cat: 'animal', color: 'brown', plural: 'roosters', article: 'a', tier: 1, say: ['roosters', 'ruster', 'cock'] , size: 'big' }),
  W({ id: 'chick', en: 'chick', ar: 'كتكوت', emoji: '🐤', cat: 'animal', color: 'yellow', plural: 'chicks', article: 'a', tier: 0, say: ['chicks', 'chic', 'cheek', 'check'] , size: 'small' }),
  W({ id: 'chicken', en: 'chicken', ar: 'دجاج', emoji: '🐔', cat: 'animal', color: 'white', plural: 'chickens', article: 'a', tier: 0, say: ['chickens', 'chiken', 'hen'] }),
  W({ id: 'egg', en: 'egg', ar: 'بيضة', emoji: '🥚', cat: 'animal', color: 'white', plural: 'eggs', article: 'an', tier: 0, say: ['eggs', 'ag', 'aig', 'egg'] , size: 'small' }),
  W({ id: 'nest', en: 'nest', ar: 'عُش', emoji: '🪺', cat: 'animal', color: 'brown', plural: 'nests', article: 'a', tier: 1, say: ['nests', 'next', 'nes'] }),
  W({ id: 'feed', en: 'feed', ar: 'أطعِم', emoji: '🌾', cat: 'verb', article: '', tier: 2, say: ['feet', 'fed', 'food'] }),

  // Family
  W({ id: 'mother', en: 'mom', ar: 'أمي', emoji: '👩', cat: 'family', article: '', tier: 0, say: ['mother', 'mommy', 'mum', 'mama', 'mummy', 'mam'] }),
  W({ id: 'father', en: 'dad', ar: 'أبي', emoji: '👨', cat: 'family', article: '', tier: 0, say: ['father', 'daddy', 'papa', 'dada', 'that'] }),
  W({ id: 'brother', en: 'brother', ar: 'أخي', emoji: '👦', cat: 'family', article: '', tier: 1, say: ['brothers', 'bruther', 'brotha'] }),
  W({ id: 'sister', en: 'sister', ar: 'أختي', emoji: '👧', cat: 'family', article: '', tier: 1, say: ['sisters', 'sista', 'sester'] }),

  // Home
  W({ id: 'house', en: 'house', ar: 'بيت', emoji: '🏠', cat: 'home', article: 'a', tier: 0, say: ['home', 'houses', 'haus'] }),
  W({ id: 'door', en: 'door', ar: 'باب', emoji: '🚪', cat: 'home', color: 'brown', article: 'a', tier: 0, say: ['doors', 'dor', 'dog', 'store'] }),
  W({ id: 'lamp', en: 'lamp', ar: 'مصباح', emoji: '💡', cat: 'home', article: 'a', tier: 1, say: ['lamps', 'lump', 'light', 'lam'] }),
  W({ id: 'sofa', en: 'sofa', ar: 'كنبة', emoji: '🛋️', cat: 'home', color: 'blue', article: 'a', tier: 1, say: ['couch', 'sofas', 'sopha'] , size: 'big' }),
  W({ id: 'tv', en: 'TV', ar: 'تلفاز', emoji: '📺', cat: 'home', article: 'a', tier: 0, say: ['television', 'tv', 't.v.', 'tee vee', 'tivi'] }),
  W({ id: 'ball', en: 'ball', ar: 'كرة', emoji: '⚽', cat: 'home', color: 'red', plural: 'balls', article: 'a', tier: 0, say: ['balls', 'bol', 'bowl', 'paul', 'all'] , size: 'small' }),
  W({ id: 'fridge', en: 'fridge', ar: 'ثلاجة', emoji: '🧊', cat: 'home', color: 'white', article: 'a', tier: 1, say: ['refrigerator', 'fridges', 'frige', 'bridge'] , size: 'big' }),
  W({ id: 'milk', en: 'milk', ar: 'حليب', emoji: '🥛', cat: 'home', color: 'white', article: '', tier: 0, say: ['milks', 'melk', 'mik'] }),
  W({ id: 'table', en: 'table', ar: 'طاولة', emoji: '🪑', cat: 'home', color: 'brown', article: 'a', tier: 0, say: ['tables', 'tabel', 'table'] }),
  W({ id: 'chair', en: 'chair', ar: 'كرسي', emoji: '🪑', cat: 'home', color: 'brown', article: 'a', tier: 0, say: ['chairs', 'share', 'cheer'] }),
  W({ id: 'drawer', en: 'drawer', ar: 'دُرج', emoji: '🗄️', cat: 'home', article: 'a', tier: 2, say: ['drawers', 'draw', 'drower'] }),
  W({ id: 'bed', en: 'bed', ar: 'سرير', emoji: '🛏️', cat: 'home', article: 'a', tier: 0, say: ['beds', 'bad', 'bet', 'bid'] }),
  W({ id: 'pillow', en: 'pillow', ar: 'وسادة', emoji: '🛏️', cat: 'home', color: 'white', article: 'a', tier: 1, say: ['pillows', 'billow', 'pilo'] }),
  W({ id: 'teddy', en: 'teddy bear', ar: 'دبدوب', emoji: '🧸', cat: 'home', color: 'brown', article: 'a', tier: 0, say: ['teddy', 'bear', 'teddybear', 'teddy bear'] }),
  W({ id: 'toothbrush', en: 'toothbrush', ar: 'فرشاة أسنان', arDef: 'فرشاة الأسنان', emoji: '🪥', cat: 'home', article: 'a', tier: 1, say: ['tooth brush', 'toothbrushes'] }),
  W({ id: 'bath', en: 'bath', ar: 'حوض الاستحمام', arDef: 'حوض الاستحمام', emoji: '🛁', cat: 'home', color: 'white', article: 'a', tier: 1, say: ['bathtub', 'bath tub', 'bas', 'bat'] }),
  W({ id: 'sink', en: 'sink', ar: 'مغسلة', emoji: '🚰', cat: 'home', color: 'white', article: 'a', tier: 2, say: ['sinks', 'think', 'zink'] }),

  // Outside
  W({ id: 'tree', en: 'tree', ar: 'شجرة', emoji: '🌳', cat: 'nature', color: 'green', plural: 'trees', article: 'a', tier: 0, say: ['trees', 'tri', 'three'] , size: 'big' }),
  W({ id: 'flower', en: 'flower', ar: 'وردة', emoji: '🌸', cat: 'nature', color: 'pink', plural: 'flowers', article: 'a', tier: 0, say: ['flowers', 'flour', 'flawer'] }),
  W({ id: 'sun', en: 'sun', ar: 'شمس', emoji: '☀️', cat: 'nature', color: 'yellow', article: 'the', tier: 0, say: ['son', 'sunny', 'sin'] }),
  W({ id: 'garden', en: 'garden', ar: 'حديقة', emoji: '🌷', cat: 'place', article: 'a', tier: 1, say: ['gardens', 'gardin', 'carden'] }),
  W({ id: 'farm', en: 'farm', ar: 'مزرعة', emoji: '🚜', cat: 'place', article: 'a', tier: 1, say: ['farms', 'firm', 'form'] }),
  W({ id: 'swing', en: 'swing', ar: 'أرجوحة', emoji: '🎠', cat: 'place', article: 'a', tier: 1, say: ['swings', 'sweet', 'wing'] }),
  W({ id: 'slide', en: 'slide', ar: 'زحليقة', emoji: '🛝', cat: 'place', article: 'a', tier: 1, say: ['slides', 'slight', 'side'] }),

  // Sizes
  W({ id: 'big', en: 'big', ar: 'كبير', emoji: '🐘', cat: 'size', article: '', tier: 1, say: ['beg', 'pig', 'bigger', 'large'] }),
  W({ id: 'small', en: 'small', ar: 'صغير', emoji: '🐭', cat: 'size', article: '', tier: 1, say: ['smaller', 'smol', 'little', 'tiny', 'mall'] }),
];

export const WORD_BY_ID: Record<string, Word> = Object.fromEntries(WORDS.map((w) => [w.id, w]));

export function getWord(id: string): Word {
  const w = WORD_BY_ID[id];
  if (!w) throw new Error(`Unknown word: ${id}`);
  return w;
}

export function wordsIn(cat: Category): Word[] {
  return WORDS.filter((w) => w.cat === cat);
}

/** "an apple", "a banana", "grapes" */
export function withArticle(w: Word): string {
  const a = w.article ?? 'a';
  return a ? `${a} ${w.en}` : w.en;
}

/** "Apple" */
export function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** "التفاحة", "السمكة الذهبية" */
export function arDefinite(w: Word): string {
  if (w.arDef) return w.arDef;
  return w.ar
    .split(' ')
    .map((p) => (p.startsWith('ال') ? p : `ال${p}`))
    .join(' ');
}
