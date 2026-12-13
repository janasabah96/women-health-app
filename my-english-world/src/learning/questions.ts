/**
 * Builds a question for a word, shaped by the child's learning tier.
 * Pure and deterministic when given an rng: unit-tested in questions.test.ts.
 */
import {
  COLORS,
  COLOR_IDS,
  NUMBERS,
  WORDS,
  arDefinite,
  cap,
  getWord,
  withArticle,
  type ColorId,
  type Word,
} from './vocabulary';
import type { Tier } from './srs';

export type QuestionKind = 'repeat' | 'what' | 'color' | 'count' | 'size' | 'who' | 'where';

export interface WherePlace {
  id: string;
  en: string;
  ar: string;
  emoji: string;
}

export const PLACES: WherePlace[] = [
  { id: 'nest', en: 'in the nest', ar: 'في العُش', emoji: '🪺' },
  { id: 'tree', en: 'on the tree', ar: 'على الشجرة', emoji: '🌳' },
  { id: 'table', en: 'under the table', ar: 'تحت الطاولة', emoji: '🪑' },
  { id: 'water', en: 'in the water', ar: 'في الماء', emoji: '💧' },
  { id: 'box', en: 'in the box', ar: 'في الصندوق', emoji: '📦' },
];

export interface LessonRequest {
  wordId: string;
  /** limit to these kinds (in order of preference); otherwise chosen by tier */
  kinds?: QuestionKind[];
  /** how many of the thing are on screen, for "How many …?" */
  count?: number;
  /** where the thing is, for "Where is …?" (a PLACES id) */
  where?: string;
  /** override the colour (e.g. a brown hen) */
  color?: ColorId;
  /** override the size */
  size?: 'big' | 'small';
}

export interface Choice {
  id: string;
  en: string;
  ar: string;
  emoji?: string;
  swatch?: string;
}

export interface Question {
  key: string;
  wordId: string;
  kind: QuestionKind;
  promptAr: string;
  promptEn: string;
  /** model answer the child can copy */
  hintEn: string;
  /** what we accept when spoken */
  accepted: string[];
  /** other answers on screen */
  distractors: string[];
  choices: Choice[];
  correctId: string;
  /** big label after a right answer: "RED" */
  answerEn: string;
  answerAr: string;
  coins: number;
  /** how many of the object to draw on the card */
  showCount: number;
}

type Rng = () => number;

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickWeighted<T>(items: [T, number][], rng: Rng): T {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let r = rng() * total;
  for (const [item, w] of items) {
    r -= w;
    if (r <= 0) return item;
  }
  return items[items.length - 1][0];
}

const WEIGHTS: Record<Tier, Record<QuestionKind, number>> = {
  0: { repeat: 4, what: 1, color: 3, count: 1, size: 0, who: 2, where: 0 },
  1: { repeat: 1, what: 3, color: 3, count: 2, size: 1, who: 3, where: 0 },
  2: { repeat: 0.5, what: 2, color: 2, count: 2, size: 1, who: 2, where: 2 },
  3: { repeat: 0.5, what: 2, color: 2, count: 2, size: 1, who: 2, where: 2 },
};

export function availableKinds(w: Word, req: LessonRequest, tier: Tier): QuestionKind[] {
  const k: QuestionKind[] = ['repeat'];
  if (w.cat === 'family') k.push('who');
  else k.push('what');
  if (req.color ?? w.color) k.push('color');
  if (req.count && req.count > 0) k.push('count');
  if ((req.size ?? w.size) && tier >= 1) k.push('size');
  if (req.where && tier >= 2) k.push('where');
  return k;
}

export function chooseKind(w: Word, req: LessonRequest, tier: Tier, rng: Rng): QuestionKind {
  const avail = availableKinds(w, req, tier);
  if (req.kinds?.length) {
    const wanted = req.kinds.filter((k) => avail.includes(k));
    if (wanted.length) return wanted[Math.floor(rng() * wanted.length)];
  }
  const items = avail.map((k) => [k, WEIGHTS[tier][k]] as [QuestionKind, number]).filter(([, wt]) => wt > 0);
  return items.length ? pickWeighted(items, rng) : 'repeat';
}

function choiceCount(tier: Tier): number {
  return [2, 3, 4, 4][tier];
}

function wordChoice(w: Word): Choice {
  return { id: w.id, en: w.en, ar: w.ar, emoji: w.emoji };
}

function wordAccepted(w: Word): string[] {
  return [w.en, ...(w.say ?? [])];
}

function sameCategoryDistractors(w: Word, n: number, rng: Rng): Word[] {
  const pool = WORDS.filter((x) => x.cat === w.cat && x.id !== w.id && x.emoji !== w.emoji);
  const extra = WORDS.filter((x) => x.cat !== w.cat && ['fruit', 'animal', 'home'].includes(x.cat) && x.emoji !== w.emoji);
  return shuffle(pool, rng).concat(shuffle(extra, rng)).slice(0, n);
}

export function buildQuestion(req: LessonRequest, tier: Tier, rng: Rng = Math.random): Question {
  const w = getWord(req.wordId);
  const kind = chooseKind(w, req, tier, rng);
  const n = choiceCount(tier);
  const name = cap(w.en);
  const base = { wordId: w.id, kind, key: `${w.id}:${kind}`, coins: 10, showCount: 1 };

  switch (kind) {
    case 'repeat':
    case 'what':
    case 'who': {
      const others = sameCategoryDistractors(w, n - 1, rng);
      const choices = shuffle([wordChoice(w), ...others.map(wordChoice)], rng);
      const female = w.id === 'mother' || w.id === 'sister';
      const promptAr =
        kind === 'repeat'
          ? `قُل بالإنجليزية: ${w.ar}`
          : kind === 'who'
            ? female
              ? 'مَن هذه؟ قُلها بالإنجليزية'
              : 'مَن هذا؟ قُلها بالإنجليزية'
            : 'ما هذا؟ قُلها بالإنجليزية';
      const promptEn = kind === 'repeat' ? `Say: ${w.en}` : kind === 'who' ? (female ? 'Who is she?' : 'Who is he?') : 'What is this?';
      const hintEn =
        kind === 'repeat' || tier <= 1
          ? name
          : kind === 'who'
            ? `${female ? 'She' : 'He'} is my ${w.en}.`
            : `It is ${withArticle(w)}.`;
      return {
        ...base,
        promptAr,
        promptEn,
        hintEn,
        accepted: wordAccepted(w),
        distractors: others.map((o) => o.en),
        choices,
        correctId: w.id,
        answerEn: w.en.toUpperCase(),
        answerAr: w.ar,
      };
    }
    case 'color': {
      const cid = (req.color ?? w.color)!;
      const c = COLORS[cid];
      const others = shuffle(
        COLOR_IDS.filter((x) => x !== cid),
        rng,
      ).slice(0, n - 1);
      const choices = shuffle(
        [cid, ...others].map((id) => ({ id, en: COLORS[id].en, ar: COLORS[id].ar, swatch: COLORS[id].hex })),
        rng,
      );
      const hintEn = tier <= 1 ? cap(c.en) : tier === 2 ? `It is ${c.en}.` : `The ${w.en} is ${c.en}.`;
      return {
        ...base,
        promptAr: `ما لون ${arDefinite(w)}؟`,
        promptEn: `What color is the ${w.en}?`,
        hintEn,
        accepted: [c.en, ...(c.say ?? [])],
        distractors: others.map((o) => COLORS[o].en),
        choices,
        correctId: cid,
        answerEn: c.en.toUpperCase(),
        answerAr: c.ar,
      };
    }
    case 'count': {
      const max = [3, 5, 6, 10][tier];
      const cnt = Math.max(1, Math.min(req.count ?? 1, max));
      const num = NUMBERS[cnt - 1];
      const pool = NUMBERS.filter((x) => x.n !== cnt && x.n <= Math.max(max, cnt + 2));
      const others = shuffle(pool, rng).slice(0, n - 1);
      const choices = shuffle(
        [num, ...others].map((x) => ({ id: String(x.n), en: x.en, ar: `${x.arDigit} ${x.ar}`, emoji: String(x.n) })),
        rng,
      );
      const plural = w.plural ?? `${w.en}s`;
      const noun = cnt === 1 ? w.en : plural;
      const hintEn = tier <= 1 ? cap(num.en) : `${cap(num.en)} ${noun}.`;
      return {
        ...base,
        showCount: cnt,
        promptAr: `كم ${w.ar} ترى؟`,
        promptEn: `How many ${plural}?`,
        hintEn,
        accepted: [num.en, ...num.say],
        distractors: others.map((o) => o.en),
        choices,
        correctId: String(cnt),
        answerEn: num.en.toUpperCase(),
        answerAr: num.ar,
      };
    }
    case 'size': {
      const s = (req.size ?? w.size)!;
      const big = getWord('big');
      const small = getWord('small');
      const right = s === 'big' ? big : small;
      const wrong = s === 'big' ? small : big;
      return {
        ...base,
        promptAr: `هل حجم ${arDefinite(w)} كبير أم صغير؟`,
        promptEn: `Is it big or small?`,
        hintEn: tier <= 1 ? cap(right.en) : `It is ${right.en}.`,
        accepted: wordAccepted(right),
        distractors: [wrong.en],
        choices: shuffle([wordChoice(right), wordChoice(wrong)], rng),
        correctId: right.id,
        answerEn: right.en.toUpperCase(),
        answerAr: right.ar,
      };
    }
    case 'where': {
      const place = PLACES.find((p) => p.id === req.where) ?? PLACES[0];
      const others = shuffle(
        PLACES.filter((p) => p.id !== place.id),
        rng,
      ).slice(0, n - 1);
      const key = place.en.split(' ').slice(-1)[0];
      return {
        ...base,
        promptAr: `أين ${arDefinite(w)}؟`,
        promptEn: `Where is the ${w.en}?`,
        hintEn: tier === 2 ? cap(place.en) : `The ${w.en} is ${place.en}.`,
        accepted: [place.en, key],
        distractors: others.map((o) => o.en.split(' ').slice(-1)[0]),
        choices: shuffle([place, ...others], rng).map((p) => ({ id: p.id, en: p.en, ar: p.ar, emoji: p.emoji })),
        correctId: place.id,
        answerEn: place.en.toUpperCase(),
        answerAr: place.ar,
      };
    }
  }
}
