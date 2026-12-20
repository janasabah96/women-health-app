// «رفيقة الرحلة»: a buddy to keep each other going, share steps and chat.
//
// IMPORTANT: there is no server yet, so connecting is a demo that runs on the phone:
// the buddy's name, steps and replies are made up here and every screen labels them «تجريبي».
// To connect real people, put a small backend behind the same functions (see docs/coach.md):
// codes, buddy pairs, today's steps per user, chat messages and game moves.
import { readJSON, writeJSON } from '../lib/store';
import { say } from '../lib/gender';
import type { Txt } from './meals';
import { CK } from './store';

/** steps that open each game */
/** a new game opens every 2,000 steps, with the two big ones at 5,000 and 10,000 */
export const UNLOCK = { xo: 2000, memory: 4000, cards: 5000, four: 6000, quiz: 8000, ladder: 10000 };

export interface Buddy { code: string; name: string; color: string; demo: true; since: number }
export interface ChatMsg { id: string; from: 'me' | 'buddy'; text?: string; photo?: string; t: number }

const NAMES = ['سارة', 'نور', 'زهراء', 'مريم', 'رقية', 'هبة', 'دعاء', 'آية', 'رسل', 'تبارك', 'زينب', 'شهد'];
const NAMES_EN = ['Sara', 'Noor', 'Zahraa', 'Maryam', 'Ruqaya', 'Hiba', 'Duaa', 'Aya', 'Rusul', 'Tabarak', 'Zainab', 'Shahad'];
const COLORS = ['#F6C9D3', '#BFE6D4', '#F7EBB0', '#C6AFC6', '#F9D8C4'];
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

export async function myCode(): Promise<string> {
  const saved = await readJSON<string | null>(CK.myCode, null);
  if (saved) return saved;
  const code = 'GC-' + Array.from({ length: 5 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
  await writeJSON(CK.myCode, code);
  return code;
}

export const validCode = (code: string) => /^GC-[A-Z0-9]{5}$/.test(code.trim().toUpperCase());

export function makeBuddy(code: string | null, lang: 'ar' | 'en'): Buddy {
  const c = code ? code.trim().toUpperCase() : 'GC-' + Array.from({ length: 5 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
  const h = hash(c);
  return { code: c, name: (lang === 'ar' ? NAMES : NAMES_EN)[h % NAMES.length], color: COLORS[h % COLORS.length], demo: true, since: Date.now() };
}

/** demo: the buddy's steps so far today, rising through the day toward her own daily total */
export function buddySteps(b: Buddy, now = new Date()): number {
  const day = Math.floor(now.getTime() / 864e5);
  const goal = 4500 + (hash(b.code + day) % 8000);
  const hour = now.getHours() + now.getMinutes() / 60;
  const share = Math.min(1, Math.max(0, (hour - 7) / 15));
  return Math.round(goal * share);
}

const REPLIES: Txt[] = [
  { ar: 'يا عيني عليج 😍 كملي!', en: 'Love it 😍 keep going!' },
  { ar: 'شكد حلوة! أني اليوم سويت سلطة دجاج 🥗', en: 'Looks great! I made a chicken salad today 🥗' },
  { ar: 'يلا نتحدى: منو توصل ١٠ آلاف خطوة أول؟ 👟', en: 'Challenge: who reaches 10k steps first? 👟' },
  { ar: 'اليوم تعبانة شوية بس راح أمشي بالليل 💪', en: 'A bit tired today but I’ll walk tonight 💪' },
  { ar: 'لا تنسين المي 💧', en: 'Don’t forget your water 💧' },
  { ar: 'نلعب حية ودرج من نوصل؟ 🎲', en: 'Snakes and ladders once we get there? 🎲' },
];

export function buddyReply(n: number, lang: 'ar' | 'en'): string {
  return say(REPLIES[n % REPLIES.length], lang);
}

export const loadBuddy = () => readJSON<Buddy | null>(CK.buddy, null);
