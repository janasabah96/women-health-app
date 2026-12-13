/**
 * Compares what the speech recogniser heard with the answers we accept.
 *
 * Speech-to-text is NOT a pronunciation score. This only decides "did the child say the
 * expected word", with room for accents and young voices:
 *  - every recogniser alternative is checked (we ask for up to 5),
 *  - each word has a list of accepted variants (vocabulary.ts `say`),
 *  - small spelling distances are accepted, more for younger children (`leniency`),
 *  - but a fuzzy match never wins if the heard word is itself one of the other answers.
 */

export interface MatchOptions {
  /** 0 = strict (age 9–10) … 2 = very lenient (age 3–4) */
  leniency: 0 | 1 | 2;
  /** the other answers on screen; hearing one of these exactly is a wrong answer, not a near miss */
  distractors?: string[];
}

export interface MatchResult {
  correct: boolean;
  /** the transcript we judged (best alternative) */
  heard: string;
  /** which accepted phrase matched */
  matched?: string;
  /** the child answered with 3+ words, e.g. "It is red" */
  fullSentence: boolean;
  /** the child named several answers at once ("red green blue") */
  guessedMany: boolean;
}

const CONTRACTIONS: [RegExp, string][] = [
  [/\bit's\b/g, 'it is'],
  [/\bthat's\b/g, 'that is'],
  [/\bthere's\b/g, 'there is'],
  [/\bi'm\b/g, 'i am'],
  [/\bshe's\b/g, 'she is'],
  [/\bhe's\b/g, 'he is'],
];

export function normalize(s: string): string {
  let t = s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
  for (const [re, rep] of CONTRACTIONS) t = t.replace(re, rep);
  t = t.replace(/[^a-z0-9' ]+/g, ' ').replace(/'/g, '');
  return t.replace(/\s+/g, ' ').trim();
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

/** How many letters may differ for a word of this length. */
export function allowedDistance(len: number, leniency: 0 | 1 | 2): number {
  if (len <= 3) return leniency >= 2 ? 1 : 0;
  if (len <= 5) return 1;
  if (len <= 8) return leniency >= 1 ? 2 : 1;
  return leniency >= 1 ? 3 : 2;
}

function windows(tokens: string[], size: number): string[] {
  const out: string[] = [];
  for (let i = 0; i + size <= tokens.length; i++) out.push(tokens.slice(i, i + size).join(' '));
  return out;
}

type Hit = 'exact' | 'fuzzy' | null;

function findPhrase(tokens: string[], phrase: string, leniency: 0 | 1 | 2): Hit {
  const p = normalize(phrase);
  if (!p) return null;
  const size = p.split(' ').length;
  const joined = tokens.join(' ');
  if (` ${joined} `.includes(` ${p} `)) return 'exact';
  // "gold fish" vs "goldfish"
  const pSquashed = p.replace(/ /g, '');
  for (let s = Math.max(1, size - 1); s <= size + 1; s++) {
    for (const w of windows(tokens, s)) if (w.replace(/ /g, '') === pSquashed) return 'exact';
  }
  const limit = allowedDistance(pSquashed.length, leniency);
  if (limit === 0) return null;
  for (const w of windows(tokens, size)) {
    if (levenshtein(w, p) <= limit) return 'fuzzy';
  }
  return null;
}

export function matchAnswer(alternatives: string[], accepted: string[], opts: MatchOptions): MatchResult {
  const distractors = (opts.distractors ?? []).map(normalize).filter(Boolean);
  const alts = alternatives.map(normalize).filter(Boolean);
  const best = alts[0] ?? '';
  let fallback: MatchResult = {
    correct: false,
    heard: best,
    fullSentence: best.split(' ').filter(Boolean).length >= 3,
    guessedMany: false,
  };

  for (const alt of alts) {
    const tokens = alt.split(' ').filter(Boolean);
    const distractorHits = distractors.filter((d) => findPhrase(tokens, d, 0) === 'exact');
    let hit: { phrase: string; kind: Hit } | null = null;
    for (const phrase of accepted) {
      const kind = findPhrase(tokens, phrase, opts.leniency);
      if (kind === 'exact') {
        hit = { phrase, kind };
        break;
      }
      if (kind === 'fuzzy' && !hit) hit = { phrase, kind };
    }
    const fullSentence = tokens.length >= 3;
    if (hit && distractorHits.length > 0) {
      // The right answer was said, but so were others: a guess list, not an answer.
      if (hit.kind === 'exact') {
        fallback = { correct: false, heard: alt, fullSentence, guessedMany: true };
      }
      continue;
    }
    if (hit) {
      return { correct: true, heard: alt, matched: hit.phrase, fullSentence, guessedMany: false };
    }
  }
  return fallback;
}
