/**
 * Speaking challenge: 5 pictures, say each word. Picks words that are due for review first
 * (spaced repetition), then weaker words, then new words suited to the child's tier.
 */
import { useMemo, useState } from 'react';
import { Sheet } from '../ui/Panels';
import { LessonCard } from '../ui/LessonCard';
import { useSave, currentTier, type SaveFile } from '../game/store';
import { WORDS } from '../learning/vocabulary';
import { dueWords, type Tier } from '../learning/srs';
import type { QuestionKind } from '../learning/questions';
import { Confetti } from '../ui/Overlays';
import { speakEn } from '../voice/tts';

export function pickChallengeWords(save: SaveFile, tier: Tier, n = 5, now = Date.now()): string[] {
  const out: string[] = [];
  const add = (id: string) => {
    if (!out.includes(id) && out.length < n) out.push(id);
  };
  dueWords(save.words, now, n).forEach(add);
  Object.entries(save.words)
    .sort((a, b) => a[1].box - b[1].box)
    .forEach(([id]) => add(id));
  const fresh = WORDS.filter((w) => w.tier <= tier && !save.words[w.id] && w.cat !== 'size' && w.cat !== 'verb').sort(
    () => Math.random() - 0.5,
  );
  fresh.forEach((w) => add(w.id));
  return out;
}

export function SpeakingChallenge() {
  const save = useSave();
  const tier = currentTier(save);
  const [round, setRound] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const words = useMemo(() => (save ? pickChallengeWords(save, tier) : []), [round]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const kinds: QuestionKind[] = tier === 0 ? ['repeat'] : ['what', 'repeat', 'who'];
  const req = useMemo(() => (words[i] ? { wordId: words[i], kinds } : null), [words, i]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!save) return null;
  const finished = i >= words.length;

  return (
    <Sheet title="🎤 تحدّي التحدّث · Speaking">
      <div className="progress-dots">
        {words.map((_, k) => (
          <i key={k} className={k < i ? 'done' : k === i ? 'now' : ''} />
        ))}
      </div>
      {finished ? (
        <div className="section" style={{ textAlign: 'center' }}>
          {score > 0 && <Confetti />}
          <div style={{ fontSize: '4rem' }}>{score >= 3 ? '🏆' : '🌟'}</div>
          <h2>
            قلتَ {score} من {words.length} كلمات بصوتك!
          </h2>
          <p className="muted">كل محاولة تساعدك على التعلّم. الكلمات الصعبة ستعود لاحقًا للتدريب.</p>
          <button
            className="btn coral big"
            onClick={() => {
              setRound((r) => r + 1);
              setI(0);
              setScore(0);
              void speakEn("Let's go again!");
            }}
          >
            🔁 تحدٍّ جديد
          </button>
        </div>
      ) : (
        req && (
          <LessonCard
            key={`${round}-${i}`}
            req={req}
            doneLabel={i + 1 < words.length ? 'التالي' : 'النتيجة'}
            onDone={(r) => {
              if (r.spokenCorrect) setScore((s) => s + 1);
              setI((x) => x + 1);
            }}
          />
        )
      )}
    </Sheet>
  );
}
