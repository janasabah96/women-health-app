/** Tunable game numbers in one place. */

export const REWARDS = {
  spokenCorrect: 10,
  sentenceBonus: 5,
  missionDone: 15,
  dailyChest: 30,
  coloringDone: 5,
  numbersRound: 5,
  helpMomRound: 5,
  /** the same question pays again only after this long (stops tap-farming one tree) */
  sameQuestionCooldownMs: 45_000,
};

export type ShopKind = 'fish' | 'decor';
export interface ShopItem {
  id: string;
  wordId: string;
  kind: ShopKind;
  price: number;
}

export const POND_SHOP: ShopItem[] = [
  { id: 'goldfish', wordId: 'goldfish', kind: 'fish', price: 20 },
  { id: 'bluefish', wordId: 'bluefish', kind: 'fish', price: 40 },
  { id: 'pufferfish', wordId: 'pufferfish', kind: 'fish', price: 60 },
  { id: 'angelfish', wordId: 'angelfish', kind: 'fish', price: 60 },
  { id: 'turtle', wordId: 'turtle', kind: 'fish', price: 80 },
  { id: 'rock', wordId: 'rock', kind: 'decor', price: 10 },
  { id: 'lilypad', wordId: 'lilypad', kind: 'decor', price: 15 },
  { id: 'shell', wordId: 'shell', kind: 'decor', price: 20 },
  { id: 'frog', wordId: 'frog', kind: 'decor', price: 30 },
  { id: 'castle', wordId: 'castle', kind: 'decor', price: 50 },
];

export const MAX_FISH = 10;

/**
 * Subscription plans. Prices are configuration, not code: change them here (or load them
 * from your backend / store listing). No payment is processed in this build.
 */
export const PLANS = [
  { id: 'monthly', ar: 'شهري', en: 'Monthly', price: 3.99, currency: 'USD', period: 'month' },
  { id: 'annual', ar: 'سنوي', en: 'Annual', price: 29.99, currency: 'USD', period: 'year' },
] as const;

export const FREE_FEATURES_AR = [
  'إنشاء الشخصية',
  'البيت الأساسي',
  'أنشطة الحديقة والبركة وقنّ الدجاج',
  'مفردات أساسية',
  'لعبة التلوين ولعبة الأرقام',
];

export const PREMIUM_FEATURES_AR = [
  'كل الأماكن (المزرعة، السوق، الملعب، حفلة عيد الميلاد…)',
  'كل الحيوانات والأسماك',
  'مفردات متقدمة وتحديات تحدّث متقدمة',
  'ألعاب تعليمية إضافية',
  'شخصيات وملابس إضافية',
  'تقارير تقدّم مفصّلة للوالدين',
];
