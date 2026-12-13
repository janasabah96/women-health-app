/**
 * Numbers in English and Arabic: learn cards, count objects, and (age 7+) add / (age 9+) subtract.
 * Answer by speaking (+coins) or by tapping (practice). A finished round of 5 earns a small reward.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Sheet } from '../ui/Panels';
import { NUMBERS } from '../learning/vocabulary';
import { leniencyFor, listenMsFor } from '../learning/srs';
import { useGame, useSave, currentTier } from '../game/store';
import { REWARDS } from '../game/config';
import { speakEn, speakAr } from '../voice/tts';
import { sfx, unlockAudio } from '../audio/sfx';
import { useRecognitionSupported, listenOnce, ERROR_TEXT_AR } from '../voice/recognition';
import { matchAnswer } from '../voice/matcher';
import { Confetti } from '../ui/Overlays';

const THINGS = [
  { e: '🍎', en: 'apples', ar: 'تفاحة' },
  { e: '🐟', en: 'fish', ar: 'سمكة' },
  { e: '🐤', en: 'chicks', ar: 'كتكوت' },
  { e: '🥚', en: 'eggs', ar: 'بيضة' },
  { e: '⭐', en: 'stars', ar: 'نجمة' },
  { e: '🎈', en: 'balloons', ar: 'بالون' },
  { e: '🍌', en: 'bananas', ar: 'موزة' },
];

type Kind = 'count' | 'add' | 'sub';
interface Round {
  kind: Kind;
  a: number;
  b: number;
  answer: number;
  thing: (typeof THINGS)[number];
  choices: number[];
}

function makeRound(tier: number, i: number): Round {
  const thing = THINGS[Math.floor(Math.random() * THINGS.length)];
  const max = [5, 6, 10, 10][tier];
  let kind: Kind = 'count';
  if (tier >= 2 && i % 2 === 1) kind = 'add';
  if (tier >= 3 && i % 3 === 2) kind = 'sub';
  let a = 1 + Math.floor(Math.random() * max);
  let b = 0;
  let answer = a;
  if (kind === 'add') {
    a = 1 + Math.floor(Math.random() * 5);
    b = 1 + Math.floor(Math.random() * Math.min(5, 10 - a));
    answer = a + b;
  } else if (kind === 'sub') {
    a = 3 + Math.floor(Math.random() * 7);
    b = 1 + Math.floor(Math.random() * (a - 1));
    answer = a - b;
  }
  const n = tier === 0 ? 2 : tier === 1 ? 3 : 4;
  const set = new Set([answer]);
  while (set.size < n) {
    const c = Math.max(1, Math.min(10, answer + Math.floor(Math.random() * 7) - 3));
    set.add(c);
  }
  return { kind, a, b, answer, thing, choices: [...set].sort(() => Math.random() - 0.5) };
}

export function NumbersGame() {
  const save = useSave();
  const tier = currentTier(save);
  const [mode, setMode] = useState<'learn' | 'play'>(tier === 0 ? 'learn' : 'play');
  return (
    <Sheet title="🔢 الأرقام · Numbers" wide>
      <div className="tabs">
        <button className={`pill${mode === 'learn' ? ' sel' : ''}`} onClick={() => setMode('learn')}>
          📚 تعلّم الأرقام
        </button>
        <button className={`pill${mode === 'play' ? ' sel' : ''}`} onClick={() => setMode('play')}>
          🎯 {tier >= 2 ? 'عُدّ واحسب' : 'عُدّ'}
        </button>
      </div>
      {mode === 'learn' ? <Learn /> : <Play tier={tier} />}
    </Sheet>
  );
}

function Learn() {
  return (
    <div className="num-cards">
      {NUMBERS.map((n) => (
        <button
          key={n.n}
          className="num-card"
          onClick={async () => {
            unlockAudio();
            sfx.tap();
            await speakEn(n.en, { slow: true });
            await speakAr(n.ar, { queue: true });
          }}
        >
          <span className="d en">{n.n}</span>
          <span style={{ fontSize: '1.4rem', fontWeight: 700 }}>{n.arDigit}</span>
          <span className="en" style={{ fontWeight: 700 }}>
            {n.en}
          </span>
          <small className="muted">{n.ar}</small>
        </button>
      ))}
    </div>
  );
}

function Play({ tier }: { tier: number }) {
  const settings = useGame((s) => s.settings);
  const recognitionOk = useRecognitionSupported();
  const TOTAL = 5;
  const [i, setI] = useState(0);
  const [round, setRound] = useState(() => makeRound(tier, 0));
  const [picked, setPicked] = useState<number | null>(null);
  const [state, setState] = useState<'ask' | 'listening' | 'right' | 'done'>('ask');
  const [msg, setMsg] = useState<string | null>(null);
  const [earned, setEarned] = useState(0);
  const firstTry = useRef(true);

  const ask = useMemo(() => {
    const r = round;
    if (r.kind === 'count') return { ar: `كم ${r.thing.ar} ترى؟`, en: `How many ${r.thing.en}?` };
    if (r.kind === 'add')
      return { ar: `كم يساوي ${r.a} + ${r.b}؟`, en: `What is ${NUMBERS[r.a - 1].en} plus ${NUMBERS[r.b - 1].en}?` };
    return { ar: `كم يساوي ${r.a} − ${r.b}؟`, en: `What is ${NUMBERS[r.a - 1].en} minus ${NUMBERS[r.b - 1].en}?` };
  }, [round]);

  const say = () => {
    void speakAr(ask.ar);
    void speakEn(ask.en, { queue: true });
  };

  useEffect(() => {
    say();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const next = () => {
    if (i + 1 >= TOTAL) {
      setState('done');
      const g = useGame.getState();
      g.track('numbers', 1);
      g.completeActivity('numbers');
      if (g.canReward('numbers:round')) {
        g.markRewarded('numbers:round');
        g.addCoins(REWARDS.numbersRound, 'numbers');
      }
      sfx.success();
      void speakEn('Great counting!');
      return;
    }
    const r = makeRound(tier, i + 1);
    setI(i + 1);
    setRound(r);
    setPicked(null);
    setMsg(null);
    setState('ask');
    firstTry.current = true;
  };

  const win = (spoken: boolean) => {
    const g = useGame.getState();
    let coins = 0;
    if (spoken && g.canReward(`numbers:${round.kind}:${round.answer}`)) {
      g.markRewarded(`numbers:${round.kind}:${round.answer}`);
      coins = REWARDS.spokenCorrect;
      g.addCoins(coins, 'numbers-speak');
    }
    setEarned((e) => e + coins);
    setState('right');
    sfx.success();
    void speakEn(`Yes! ${NUMBERS[round.answer - 1].en}!`);
  };

  const choose = (n: number) => {
    unlockAudio();
    setPicked(n);
    if (n === round.answer) {
      win(false);
    } else {
      sfx.tryAgain();
      void speakEn(`That is ${NUMBERS[n - 1].en}. Count again!`);
      firstTry.current = false;
    }
  };

  const listen = async () => {
    unlockAudio();
    setMsg(null);
    setState('listening');
    sfx.micOn();
    const out = await listenOnce({ maxMs: listenMsFor(tier as 0), preferOnDevice: settings.preferOnDevice });
    sfx.micOff();
    if (!out.ok) {
      setState('ask');
      setMsg(ERROR_TEXT_AR[out.error ?? 'unknown']);
      return;
    }
    const num = NUMBERS[round.answer - 1];
    const others = round.choices.filter((c) => c !== round.answer).map((c) => NUMBERS[c - 1].en);
    const m = matchAnswer(out.alternatives, [num.en, ...num.say], {
      leniency: leniencyFor(tier as 0),
      distractors: others,
    });
    useGame.getState().recordSpeech(m.correct);
    if (m.correct) win(true);
    else {
      setState('ask');
      setMsg(`سمعتُ: "${m.heard}". محاولة جميلة! جرّب مرة أخرى.`);
      sfx.tryAgain();
      void speakEn("Good try! Let's count again.");
    }
  };

  if (state === 'done') {
    return (
      <div className="section" style={{ textAlign: 'center' }}>
        <Confetti />
        <div style={{ fontSize: '4rem' }}>🏆</div>
        <h2 className="en">Great counting!</h2>
        <p>أنهيت الجولة! {earned > 0 ? `ربحت ${earned} عملة بصوتك.` : ''}</p>
        <button
          className="btn coral big"
          onClick={() => {
            setI(0);
            setRound(makeRound(tier, 0));
            setPicked(null);
            setEarned(0);
            setState('ask');
          }}
        >
          🔁 جولة جديدة
        </button>
      </div>
    );
  }

  const showObjects = round.kind === 'count' ? round.a : 0;
  const speechOk = recognitionOk && settings.micEnabled;

  return (
    <div className="lesson">
      {state === 'right' && <Confetti />}
      <div className="progress-dots">
        {Array.from({ length: TOTAL }).map((_, k) => (
          <i key={k} className={k < i ? 'done' : k === i ? 'now' : ''} />
        ))}
      </div>
      {round.kind === 'count' ? (
        <div className="count-area">
          {Array.from({ length: showObjects }).map((_, k) => (
            <span key={`${i}-${k}`} style={{ animationDelay: `${k * 0.07}s` }}>
              {round.thing.e}
            </span>
          ))}
        </div>
      ) : (
        <div className="count-area" style={{ flexDirection: 'column', alignItems: 'center' }}>
          <div className="equation en">
            {round.a} {round.kind === 'add' ? '+' : '−'} {round.b} = ?
          </div>
          <div style={{ fontSize: '1.6rem' }}>
            {round.thing.e.repeat(Math.min(round.a, 10))} {round.kind === 'add' ? '➕' : '➖'}{' '}
            {round.thing.e.repeat(Math.min(round.b, 10))}
          </div>
        </div>
      )}
      <div className="q-box">
        <div className="q-ar">{ask.ar}</div>
        <div className="q-en en">{ask.en}</div>
      </div>
      {state === 'right' && (
        <div className="feedback good">
          🎉 <span className="en">{NUMBERS[round.answer - 1].en.toUpperCase()}!</span> {NUMBERS[round.answer - 1].ar}
        </div>
      )}
      {msg && <div className="feedback info">{msg}</div>}
      {state !== 'right' && speechOk && (
        <div className="mic-area">
          <button
            className={`mic-big${state === 'listening' ? ' listening' : ''}`}
            onClick={listen}
            aria-label="Speak the number"
            disabled={state === 'listening'}
          >
            {state === 'listening' ? '👂' : '🎤'}
          </button>
          <div className="mic-label">قُل الرقم بالإنجليزية (+عملات)</div>
        </div>
      )}
      <div className="practice-title">أو اختر الرقم (تدريب)</div>
      <div className="choices">
        {round.choices.map((n) => (
          <button
            key={n}
            className={`choice${picked === n ? (n === round.answer ? ' right' : ' wrong') : ''}`}
            onClick={() => choose(n)}
            disabled={state === 'right'}
          >
            <span className="em en">{n}</span>
            <span className="en">{NUMBERS[n - 1].en}</span>
          </button>
        ))}
      </div>
      <div className="lesson-actions">
        <button className="btn sky" onClick={say}>
          🔊 استمع
        </button>
        {state === 'right' && (
          <button className="btn mint big" onClick={next}>
            التالي ←
          </button>
        )}
      </div>
    </div>
  );
}
