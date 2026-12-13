/**
 * Help Mom: Mom asks for things in English ("Can you bring me the cup, please?") and the child
 * finds them on the kitchen shelves or the washing line. Finding by tapping is listening
 * practice and pays no coins; after each find the child says the word (LessonCard) and only a
 * correct spoken answer pays coins. Five jobs make a round.
 *
 * Age shapes the jobs: 3–4 fetch one thing from 4 items; 5–6 add counting and clothes;
 * 7+ add colours on the washing line and more items on the shelves.
 */
import { useEffect, useMemo, useState } from 'react';
import { Sheet } from '../ui/Panels';
import { LessonCard } from '../ui/LessonCard';
import { Confetti } from '../ui/Overlays';
import { NUMBERS, COLORS, getWord, withArticle, type ColorId, type Word } from '../learning/vocabulary';
import type { LessonRequest } from '../learning/questions';
import { useGame, useSave, currentTier } from '../game/store';
import { REWARDS } from '../game/config';
import { speakEn, speakAr, stopSpeaking } from '../voice/tts';
import { sfx, unlockAudio } from '../audio/sfx';

const KITCHEN = [
  'cup',
  'spoon',
  'plate',
  'bowl',
  'bread',
  'cheese',
  'juice',
  'milk',
  'egg',
  'apple',
  'banana',
  'broom',
  'basket',
];
const CLOTHES = ['sock', 'shirt', 'dress', 'hat'];
const LINE_COLORS: ColorId[] = ['red', 'blue', 'yellow', 'green', 'pink', 'purple'];
const TOTAL = 5;

type Item = { key: string; wordId: string; color?: ColorId };
type Job =
  | { type: 'fetch'; scene: 'kitchen'; target: string; items: Item[] }
  | { type: 'count'; scene: 'kitchen'; target: string; n: number; items: Item[] }
  | { type: 'color'; scene: 'laundry'; target: string; color: ColorId; items: Item[] };

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

function wordsFor(ids: string[], tier: number): Word[] {
  return ids.map((id) => getWord(id)).filter((w) => w.tier <= Math.max(tier, 0));
}

function makeJob(tier: number, i: number, last?: string): Job {
  const kitchen = wordsFor(KITCHEN, tier);
  const shelfSize = [4, 6, 8, 8][tier];
  const kind: Job['type'] =
    tier === 0
      ? 'fetch'
      : tier === 1
        ? (['fetch', 'count', 'fetch', 'color', 'count'] as const)[i]
        : (['fetch', 'color', 'count', 'color', 'fetch'] as const)[i];

  if (kind === 'color') {
    const clothes = wordsFor(CLOTHES, Math.max(tier, 1));
    const target = pick(clothes).id;
    const colors = shuffle(LINE_COLORS).slice(0, tier >= 2 ? 4 : 3);
    const color = colors[0];
    // the same piece of clothing in several colours, plus one other piece
    const items: Item[] = colors.map((c, k) => ({ key: `${target}-${c}-${k}`, wordId: target, color: c }));
    const other = pick(clothes.filter((w) => w.id !== target));
    if (other) items.push({ key: `${other.id}-${color}`, wordId: other.id, color });
    return { type: 'color', scene: 'laundry', target, color, items: shuffle(items) };
  }

  // counting needs a word with a plural ("two cups", never "two bread")
  const pool = kitchen.filter((w) => w.id !== last && (kind !== 'count' || !!w.plural));
  const target = pick(pool).id;
  const others = shuffle(kitchen.filter((w) => w.id !== target)).slice(0, shelfSize - 1);
  if (kind === 'count') {
    const n = 2 + Math.floor(Math.random() * (tier >= 2 ? 3 : 2));
    const items: Item[] = [
      ...Array.from({ length: n + 1 }, (_, k) => ({ key: `${target}-${k}`, wordId: target })),
      ...others.slice(0, 3).map((w) => ({ key: w.id, wordId: w.id })),
    ];
    return { type: 'count', scene: 'kitchen', target, n, items: shuffle(items) };
  }
  const items: Item[] = shuffle([target, ...others.map((w) => w.id)]).map((id) => ({ key: id, wordId: id }));
  return { type: 'fetch', scene: 'kitchen', target, items };
}

function askFor(job: Job): { en: string; ar: string } {
  const w = getWord(job.target);
  if (job.type === 'count') {
    const num = NUMBERS[job.n - 1];
    return { en: `Please bring me ${num.en} ${w.plural ?? w.en}.`, ar: `أحضر لي ${num.arDigit} من: ${w.ar}` };
  }
  if (job.type === 'color') {
    const c = COLORS[job.color];
    return { en: `Can you bring me the ${c.en} ${w.en}, please?`, ar: `أحضر لي ${w.ar} باللون ال${c.ar}` };
  }
  // "some bread", "some milk" for things you cannot count
  const thing = w.article === '' ? `some ${w.en}` : withArticle(w);
  return { en: `Can you bring me ${thing}, please?`, ar: `أحضر لي ${w.ar} من فضلك` };
}

/** Simple painted clothes for the washing line, so each piece can be any colour. */
function ClothesIcon({ wordId, color }: { wordId: string; color: ColorId }) {
  const fill = COLORS[color].hex;
  const stroke = 'rgba(60,40,25,0.55)';
  const common = { fill, stroke, strokeWidth: 3, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden>
      {wordId === 'sock' && (
        <path {...common} d="M24 6h18v30c0 4 2 6 6 9 6 5 3 14-5 14H28c-8 0-14-6-14-14 0-6 4-9 10-12z" />
      )}
      {wordId === 'shirt' && (
        <path {...common} d="M22 8l-14 8 6 12 6-3v31h28V25l6 3 6-12-14-8c-2 5-6 8-12 8s-10-3-12-8z" />
      )}
      {wordId === 'dress' && <path {...common} d="M25 6h14l-2 12 6 6 12 34H9l12-34 6-6z" />}
      {wordId === 'hat' && (
        <g>
          <ellipse {...common} cx="32" cy="44" rx="28" ry="9" />
          <path {...common} d="M16 44c0-16 6-26 16-26s16 10 16 26z" />
          <path d="M17 38h30" stroke="rgba(255,255,255,0.75)" strokeWidth="4" />
        </g>
      )}
    </svg>
  );
}

export function HelpMom() {
  const save = useSave();
  const tier = currentTier(save);
  const [i, setI] = useState(0);
  const [job, setJob] = useState<Job>(() => makeJob(tier, 0));
  const [phase, setPhase] = useState<'find' | 'say' | 'done'>('find');
  const [given, setGiven] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const [roundCoins, setRoundCoins] = useState(0);
  const ask = useMemo(() => askFor(job), [job]);

  const speakAsk = () => {
    void speakEn(ask.en);
    void speakAr(ask.ar, { queue: true });
  };

  useEffect(() => {
    if (phase !== 'find') return;
    const t = setTimeout(speakAsk, i === 0 ? 400 : 150);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job]);

  useEffect(() => () => stopSpeaking(), []);

  const found = () => {
    sfx.success();
    void speakEn('Thank you, sweetie! Now you say it.');
    void speakAr('شكرًا حبيبي! الآن قُلها أنت بالإنجليزية.', { queue: true });
    setTimeout(() => setPhase('say'), 900);
  };

  const tap = (it: Item) => {
    unlockAudio();
    if (phase !== 'find' || given.includes(it.key)) return;
    const w = getWord(it.wordId);
    const ok = it.wordId === job.target && (job.type !== 'color' || it.color === job.color);
    if (!ok) {
      sfx.tryAgain();
      setWrong(it.key);
      setTimeout(() => setWrong(null), 600);
      const what = it.color && job.type === 'color' ? `the ${COLORS[it.color].en} ${w.en}` : withArticle(w);
      void speakEn(`That is ${what}. Try again!`);
      useGame.getState().recordAnswer(job.target, 'choice', false);
      return;
    }
    sfx.pop();
    const next = [...given, it.key];
    setGiven(next);
    if (job.type === 'count') {
      const n = next.length;
      void speakEn(NUMBERS[n - 1].en);
      if (n < job.n) return;
    }
    useGame.getState().recordAnswer(job.target, 'choice', true);
    found();
  };

  const nextJob = (spokenCoins: number) => {
    const coins = roundCoins + spokenCoins;
    setRoundCoins(coins);
    if (i + 1 >= TOTAL) {
      const g = useGame.getState();
      g.track('helpMom', 1);
      g.completeActivity('helpMom');
      if (g.canReward('helpMom:round')) {
        g.markRewarded('helpMom:round');
        g.addCoins(REWARDS.helpMomRound, 'helpMom');
      }
      sfx.success();
      void speakEn('You are a great helper! Thank you!');
      void speakAr('أنت مساعد رائع! شكرًا لك!', { queue: true });
      setPhase('done');
      return;
    }
    const j = makeJob(tier, i + 1, job.target);
    setI(i + 1);
    setJob(j);
    setGiven([]);
    setPhase('find');
  };

  const lessonReq: LessonRequest = useMemo(() => {
    if (job.type === 'count') return { wordId: job.target, kinds: ['count'], count: job.n };
    if (job.type === 'color') return { wordId: job.target, kinds: ['color'], color: job.color };
    return { wordId: job.target, kinds: tier >= 1 ? ['what', 'repeat'] : ['repeat'] };
  }, [job, tier]);

  const restart = () => {
    setI(0);
    setJob(makeJob(tier, 0));
    setGiven([]);
    setRoundCoins(0);
    setPhase('find');
  };

  return (
    <Sheet title="👩‍🍳 ساعد ماما · Help Mom" wide>
      {phase === 'done' ? (
        <div className="section" style={{ textAlign: 'center' }}>
          <Confetti />
          <div style={{ fontSize: '4rem' }}>💐</div>
          <h2 className="en">You are a great helper!</h2>
          <p>
            ساعدت ماما في {TOTAL} أعمال!
            {roundCoins > 0 ? ` ربحت ${roundCoins} عملة بصوتك.` : ' قُل الكلمات بصوتك في المرة القادمة لتربح عملات.'}
          </p>
          <button className="btn coral big" onClick={restart}>
            🔁 ساعدها مرة أخرى
          </button>
        </div>
      ) : (
        <div className="mom">
          <div className="progress-dots" aria-label={`${i + 1} / ${TOTAL}`}>
            {Array.from({ length: TOTAL }, (_, k) => (
              <i key={k} className={k < i ? 'done' : k === i ? 'now' : ''} />
            ))}
          </div>
          <div className="mom-row">
            <div className="mom-face" aria-hidden>
              👩
            </div>
            <button className="mom-bubble" onClick={speakAsk} aria-label="Listen again">
              <span className="en">{ask.en}</span>
              <span className="ar">{ask.ar}</span>
              <span className="again">🔊</span>
            </button>
            <div className={`mom-basket${given.length ? ' full' : ''}`} aria-label="Basket">
              🧺
              {job.type === 'count' && (
                <b className="en">
                  {given.length}/{job.n}
                </b>
              )}
            </div>
          </div>

          {phase === 'find' ? (
            job.scene === 'kitchen' ? (
              <div className="shelves" role="list">
                {[0, 1].map((row) => {
                  const half = Math.ceil(job.items.length / 2);
                  const items = job.items.slice(row * half, row * half + half);
                  return (
                    <div className="shelf" key={row}>
                      {items.map((it) => {
                        const w = getWord(it.wordId);
                        return (
                          <button
                            key={it.key}
                            role="listitem"
                            className={`shelf-item${given.includes(it.key) ? ' given' : ''}${wrong === it.key ? ' wrong' : ''}`}
                            onClick={() => tap(it)}
                            aria-label={w.en}
                          >
                            <span className="em">{w.emoji}</span>
                            {tier === 0 && <span className="lbl en">{w.en}</span>}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="laundry">
                <div className="line" aria-hidden />
                <div className="clothes">
                  {job.items.map((it) => (
                    <button
                      key={it.key}
                      className={`cloth${given.includes(it.key) ? ' given' : ''}${wrong === it.key ? ' wrong' : ''}`}
                      onClick={() => tap(it)}
                      aria-label={`${COLORS[it.color!].en} ${getWord(it.wordId).en}`}
                    >
                      <span className="peg" aria-hidden />
                      <ClothesIcon wordId={it.wordId} color={it.color!} />
                    </button>
                  ))}
                </div>
              </div>
            )
          ) : (
            <LessonCard
              key={`${i}-${job.target}`}
              req={lessonReq}
              doneLabel="التالي ←"
              onDone={(r) => nextJob(r.coins)}
            />
          )}
        </div>
      )}
    </Sheet>
  );
}
