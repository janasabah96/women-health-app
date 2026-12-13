/**
 * Spaced repetition (Leitner boxes) and adaptive difficulty. Pure functions, no React.
 */

export interface WordProgress {
  /** times the word was met (tap, lesson) */
  seen: number;
  spokenOk: number;
  spokenTries: number;
  choiceOk: number;
  choiceTries: number;
  /** Leitner box 0..5; box >= 3 counts as "learned" */
  box: number;
  /** epoch ms when the word should be reviewed again */
  due: number;
  lastSeen: number;
}

const MIN = 60_000;
const DAY = 24 * 60 * MIN;
/** wait after reaching each box */
export const BOX_INTERVALS = [0, 5 * MIN, 1 * DAY, 3 * DAY, 7 * DAY, 21 * DAY];

export function newProgress(now: number): WordProgress {
  return { seen: 0, spokenOk: 0, spokenTries: 0, choiceOk: 0, choiceTries: 0, box: 0, due: now, lastSeen: now };
}

export type AnswerKind = 'spoken' | 'choice' | 'seen';

export function review(p: WordProgress | undefined, kind: AnswerKind, correct: boolean, now: number): WordProgress {
  const n = { ...(p ?? newProgress(now)) };
  n.lastSeen = now;
  if (kind === 'seen') {
    n.seen += 1;
    return n;
  }
  if (kind === 'spoken') {
    n.spokenTries += 1;
    if (correct) n.spokenOk += 1;
  } else {
    n.choiceTries += 1;
    if (correct) n.choiceOk += 1;
  }
  if (correct) {
    // A tapped answer moves a word forward only in the early boxes; mastery needs speaking.
    if (kind === 'spoken' || n.box < 2) n.box = Math.min(5, n.box + 1);
  } else if (kind === 'choice') {
    n.box = Math.max(0, n.box - 1);
  }
  // A missed spoken answer never lowers the box: recognisers mishear children, and speech
  // difficulties must not be punished. It only brings the review forward.
  n.due = now + BOX_INTERVALS[n.box];
  return n;
}

export function isLearned(p?: WordProgress): boolean {
  return !!p && p.box >= 3;
}

export function needsPractice(p?: WordProgress): boolean {
  if (!p) return false;
  const tries = p.spokenTries + p.choiceTries;
  const ok = p.spokenOk + p.choiceOk;
  return tries >= 2 && ok / tries < 0.6;
}

/** Words due for review, most overdue first. */
export function dueWords(all: Record<string, WordProgress>, now: number, limit = 10): string[] {
  return Object.entries(all)
    .filter(([, p]) => p.due <= now && p.box < 5)
    .sort((a, b) => a[1].due - b[1].due)
    .slice(0, limit)
    .map(([id]) => id);
}

// --- age tiers and adaptation ----------------------------------------------------------

export type Tier = 0 | 1 | 2 | 3;

export function tierForAge(age: number): Tier {
  if (age <= 4) return 0;
  if (age <= 6) return 1;
  if (age <= 8) return 2;
  return 3;
}

export const TIER_INFO: Record<Tier, { ar: string; ages: string }> = {
  0: { ar: 'كلمات أساسية: ألوان، حيوانات، فواكه، أرقام — استمع وكرّر', ages: '3–4' },
  1: { ar: 'مفردات يومية وأسئلة بسيطة وإجابات قصيرة', ages: '5–6' },
  2: { ar: 'تكوين جمل، أفعال، قراءة كلمات بسيطة', ages: '7–8' },
  3: { ar: 'محادثات أطول، قراءة، قواعد أساسية', ages: '9–10' },
};

/**
 * The tier actually used: the age tier moved by recent results.
 * `recent` holds the last answers (true = right), newest last.
 */
export function effectiveTier(age: number, recent: boolean[], parentOverride?: Tier | null): Tier {
  if (parentOverride !== undefined && parentOverride !== null) return parentOverride;
  const base = tierForAge(age);
  const last = recent.slice(-8);
  if (last.length < 6) return base;
  const acc = last.filter(Boolean).length / last.length;
  let t: number = base;
  if (acc >= 0.85) t += 1;
  else if (acc < 0.45) t -= 1;
  return Math.max(0, Math.min(3, t)) as Tier;
}

/** Speech matching gets kinder for younger tiers. */
export function leniencyFor(tier: Tier): 0 | 1 | 2 {
  return tier === 0 ? 2 : tier === 3 ? 0 : 1;
}

/** Longer listening window for younger children. */
export function listenMsFor(tier: Tier): number {
  return [9000, 8000, 7000, 7000][tier];
}

export function levelFromXp(xp: number): { level: number; into: number; need: number } {
  // Each level needs a little more: 60, 80, 100, ...
  let level = 1;
  let need = 60;
  let left = xp;
  while (left >= need) {
    left -= need;
    level += 1;
    need += 20;
  }
  return { level, into: left, need };
}
