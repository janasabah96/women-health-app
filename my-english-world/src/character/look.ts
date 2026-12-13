export type Gender = 'boy' | 'girl';
export type HairStyle = 'short' | 'spiky' | 'curly' | 'long' | 'ponytail' | 'buns';
export type Accessory = 'none' | 'cap' | 'bow' | 'glasses' | 'crown' | 'headphones';

export interface Look {
  gender: Gender;
  skin: string;
  hairStyle: HairStyle;
  hairColor: string;
  shirt: string;
  pants: string;
  shoes: string;
  accessory: Accessory;
}

export const SKIN_TONES = ['#ffe0c7', '#f6c9a3', '#e0a77c', '#c68a5f', '#9c6644', '#6f4630'];
export const HAIR_COLORS = ['#2b1d14', '#5a3825', '#a0522d', '#e2b553', '#d1492e', '#1c1c1c', '#7e57c2'];
export const CLOTH_COLORS = ['#ef5350', '#ffa726', '#ffee58', '#66bb6a', '#42a5f5', '#7e57c2', '#ec407a', '#ffffff', '#26c6da'];
export const PANTS_COLORS = ['#3949ab', '#455a64', '#6d4c41', '#2e7d32', '#ad1457', '#f5f5f5'];

export const HAIR_STYLES: { id: HairStyle; ar: string }[] = [
  { id: 'short', ar: 'قصير' },
  { id: 'spiky', ar: 'مرفوع' },
  { id: 'curly', ar: 'مجعّد' },
  { id: 'long', ar: 'طويل' },
  { id: 'ponytail', ar: 'ذيل حصان' },
  { id: 'buns', ar: 'كعكتان' },
];

export const ACCESSORIES: { id: Accessory; ar: string; emoji: string }[] = [
  { id: 'none', ar: 'بدون', emoji: '✖️' },
  { id: 'cap', ar: 'قبعة', emoji: '🧢' },
  { id: 'bow', ar: 'فيونكة', emoji: '🎀' },
  { id: 'glasses', ar: 'نظارة', emoji: '👓' },
  { id: 'crown', ar: 'تاج', emoji: '👑' },
  { id: 'headphones', ar: 'سماعات', emoji: '🎧' },
];

export function defaultLook(gender: Gender): Look {
  return gender === 'boy'
    ? { gender, skin: SKIN_TONES[1], hairStyle: 'short', hairColor: HAIR_COLORS[1], shirt: CLOTH_COLORS[4], pants: PANTS_COLORS[0], shoes: '#e53935', accessory: 'none' }
    : { gender, skin: SKIN_TONES[1], hairStyle: 'ponytail', hairColor: HAIR_COLORS[1], shirt: CLOTH_COLORS[6], pants: PANTS_COLORS[4], shoes: '#ffffff', accessory: 'bow' };
}

export const FAMILY: { id: 'mother' | 'father' | 'brother' | 'sister'; ar: string; en: string; scale: number; look: Look }[] = [
  {
    id: 'mother',
    ar: 'ماما',
    en: 'Mom',
    scale: 1.35,
    look: { gender: 'girl', skin: '#e9b48a', hairStyle: 'long', hairColor: '#3b2418', shirt: '#26a69a', pants: '#00695c', shoes: '#5d4037', accessory: 'none' },
  },
  {
    id: 'father',
    ar: 'بابا',
    en: 'Dad',
    scale: 1.45,
    look: { gender: 'boy', skin: '#d9a06f', hairStyle: 'short', hairColor: '#1f1510', shirt: '#5c6bc0', pants: '#37474f', shoes: '#3e2723', accessory: 'glasses' },
  },
  {
    id: 'brother',
    ar: 'أخي الصغير',
    en: 'Brother',
    scale: 0.8,
    look: { gender: 'boy', skin: '#efc19b', hairStyle: 'spiky', hairColor: '#4e342e', shirt: '#ffca28', pants: '#1565c0', shoes: '#43a047', accessory: 'cap' },
  },
  {
    id: 'sister',
    ar: 'أختي الصغيرة',
    en: 'Sister',
    scale: 0.72,
    look: { gender: 'girl', skin: '#efc19b', hairStyle: 'buns', hairColor: '#5a3825', shirt: '#f06292', pants: '#f8bbd0', shoes: '#ec407a', accessory: 'bow' },
  },
];
