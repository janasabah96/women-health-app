/**
 * The heart of the game: show a word, ask a question (Arabic + English), let the child answer
 * by SPEAKING (coins) or by tapping a picture (practice, no coins).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildQuestion,
  type Choice,
  type LessonRequest,
} from "../learning/questions";
import { getWord, cap } from "../learning/vocabulary";
import { leniencyFor, listenMsFor } from "../learning/srs";
import { matchAnswer } from "../voice/matcher";
import {
  isRecognitionSupported,
  listenOnce,
  stopListening,
  ERROR_TEXT_AR,
} from "../voice/recognition";
import { speakEn, speakAr, stopSpeaking } from "../voice/tts";
import { useGame, useSave, currentTier } from "../game/store";
import { useWorld } from "../game/world";
import { REWARDS } from "../game/config";
import { sfx, unlockAudio } from "../audio/sfx";
import { Confetti } from "./Overlays";

type Phase = "ask" | "listening" | "right" | "retry" | "reveal";

export interface LessonResult {
  spokenCorrect: boolean;
  coins: number;
}

const MIC_NOTE_KEY = "mew-mic-note-seen";

export function LessonCard({
  req,
  onDone,
  doneLabel = "تمّ",
}: {
  req: LessonRequest;
  onDone: (r: LessonResult) => void;
  doneLabel?: string;
}) {
  const save = useSave();
  const settings = useGame((s) => s.settings);
  const tier = currentTier(save);
  // build once per request so the question does not change while answering
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const q = useMemo(() => buildQuestion(req, tier), [req]);
  const word = getWord(q.wordId);
  const hideWordFirst = (q.kind === "what" || q.kind === "who") && tier >= 2;

  const [phase, setPhase] = useState<Phase>("ask");
  const [heard, setHeard] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [picked, setPicked] = useState<{ id: string; ok: boolean } | null>(
    null,
  );
  const [showWord, setShowWord] = useState(!hideWordFirst);
  const [earned, setEarned] = useState(0);
  const [micNote, setMicNote] = useState(
    () => !localStorage.getItem(MIC_NOTE_KEY),
  );
  const choiceCounted = useRef(false);
  const alive = useRef(true);

  const supported = isRecognitionSupported();
  const micAllowed = settings.micEnabled;

  useEffect(() => {
    alive.current = true;
    (async () => {
      if (!hideWordFirst) await speakEn(cap(word.en), { slow: true });
      if (!alive.current) return;
      await speakAr(q.promptAr, { queue: true });
      if (!alive.current) return;
      await speakEn(q.promptEn, { queue: true });
    })();
    return () => {
      alive.current = false;
      stopListening();
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const listen = async () => {
    unlockAudio();
    if (phase === "listening") {
      stopListening();
      return;
    }
    if (micNote) {
      localStorage.setItem(MIC_NOTE_KEY, "1");
      setMicNote(false);
    }
    stopSpeaking();
    setErr(null);
    setHeard("");
    const before = phase;
    setPhase("listening");
    sfx.micOn();
    const out = await listenOnce({
      maxMs: listenMsFor(tier),
      preferOnDevice: settings.preferOnDevice,
    });
    if (!alive.current) return;
    sfx.micOff();
    if (!out.ok) {
      setPhase(before);
      setErr(ERROR_TEXT_AR[out.error ?? "unknown"]);
      return;
    }
    const m = matchAnswer(out.alternatives, q.accepted, {
      leniency: leniencyFor(tier),
      distractors: q.distractors,
    });
    setHeard(m.heard);
    const g = useGame.getState();
    g.recordAnswer(q.wordId, "spoken", m.correct);
    if (m.correct) {
      let coins = 0;
      if (g.canReward(q.key)) {
        coins =
          REWARDS.spokenCorrect +
          (tier >= 2 && m.fullSentence ? REWARDS.sentenceBonus : 0);
        g.markRewarded(q.key);
        g.addCoins(coins, "speak");
      }
      setEarned(coins);
      setShowWord(true);
      setPhase("right");
      sfx.success();
      useWorld.getState().doAction("cheer", 1800);
      void speakEn(`Excellent! You said ${q.answerEn.toLowerCase()}!`);
    } else {
      const t = tries + 1;
      setTries(t);
      sfx.tryAgain();
      setPhase(t >= 3 ? "reveal" : "retry");
      if (t >= 3) setShowWord(true);
      await speakEn(
        m.guessedMany
          ? "Say just one answer. Good try!"
          : "Good try! Let's listen again.",
      );
      if (alive.current) await speakEn(q.hintEn, { queue: true, slow: true });
    }
  };

  const choose = (c: Choice) => {
    unlockAudio();
    const ok = c.id === q.correctId;
    setPicked({ id: c.id, ok });
    if (!choiceCounted.current) {
      choiceCounted.current = true;
      useGame.getState().recordAnswer(q.wordId, "choice", ok);
    }
    if (ok) {
      sfx.pop();
      setShowWord(true);
      void speakEn(`Yes! ${cap(c.en)}!`);
    } else {
      sfx.tryAgain();
      void speakEn(`That is ${c.en}. Try again!`);
    }
  };

  const listenAgain = async () => {
    unlockAudio();
    await speakEn(cap(word.en), { slow: true });
    await speakEn(q.promptEn, { queue: true });
  };

  const sayAnswer = () => {
    void speakEn(q.hintEn, { slow: true });
  };

  const many = q.showCount > 1;
  const visual = Array.from({ length: q.showCount }, () => word.emoji);

  return (
    <div className="lesson">
      {phase === "right" && <Confetti />}
      <div className="lesson-head">
        <div className={`visual${many ? " many" : ""}`} aria-hidden>
          {visual.map((e, i) => (
            <span key={i}>{e}</span>
          ))}
        </div>
        {showWord ? (
          <>
            <div className="word-big en">{word.en.toUpperCase()}</div>
            <div className="word-ar">{word.ar}</div>
          </>
        ) : (
          <div className="word-big en">?</div>
        )}
      </div>
      <div className="lesson-body">
        <div className="q-box">
          <div className="q-ar">{q.promptAr}</div>
          <div className="q-en en">{q.promptEn}</div>
          {(tier >= 2 ||
            phase === "retry" ||
            phase === "reveal" ||
            q.kind === "repeat") && (
            <div className="hint">
              قُل: <span className="en">“{q.hintEn}”</span>
            </div>
          )}
        </div>

        {phase === "right" && (
          <div className="feedback good">
            🎉 <span className="en">Excellent! You said {q.answerEn}!</span>
            <div>
              {earned > 0
                ? `+${earned} عملة`
                : "رائع! (العملات لهذا السؤال تُمنح مرة كل قليل)"}
            </div>
          </div>
        )}
        {phase === "retry" && (
          <div className="feedback try">
            💪 <span className="en">Good try! Let's listen again.</span>
            <div>محاولة جميلة! استمع وحاول مرة أخرى.</div>
          </div>
        )}
        {phase === "reveal" && (
          <div className="feedback try">
            🌟 الإجابة هي <span className="en">{q.answerEn}</span> —{" "}
            {q.answerAr}. سنتدرّب عليها مرة أخرى لاحقًا!
          </div>
        )}
        {err && <div className="feedback info">{err}</div>}
        {micNote && supported && micAllowed && phase !== "right" && (
          <div className="feedback info">
            🔒 نستخدم الميكروفون فقط لنسمع إجابتك الآن. لا نسجّل صوتك ولا نحفظه.
          </div>
        )}

        {phase !== "right" && (
          <div className="mic-area">
            {supported && micAllowed ? (
              <>
                <button
                  className={`mic-big${phase === "listening" ? " listening" : ""}`}
                  onClick={listen}
                  aria-label="Speak"
                >
                  {phase === "listening" ? "👂" : "🎤"}
                </button>
                <div className="mic-label">
                  {phase === "listening"
                    ? "أنا أستمع… تكلّم الآن"
                    : "اضغط وقُل الإجابة بالإنجليزية"}
                </div>
                <div className="heard">
                  {heard ? (
                    <>
                      سمعتُ: <span className="en">“{heard}”</span>
                    </>
                  ) : (
                    " "
                  )}
                </div>
              </>
            ) : (
              <div className="feedback info">
                {!micAllowed
                  ? "الميكروفون مُطفأ من إعدادات الوالدين. يمكنك التدرّب بالاختيار."
                  : ERROR_TEXT_AR.unsupported}
              </div>
            )}
          </div>
        )}

        <div className="practice">
          <div className="practice-title">
            تدريب: اختر الصورة الصحيحة (بدون عملات)
          </div>
          <div className="choices">
            {q.choices.map((c) => (
              <button
                key={c.id}
                className={`choice${picked?.id === c.id ? (picked.ok ? " right" : " wrong") : ""}${phase === "right" && c.id === q.correctId ? " right" : ""}`}
                onClick={() => choose(c)}
              >
                {c.swatch ? (
                  <span className="sw" style={{ background: c.swatch }} />
                ) : (
                  <span className="em">{c.emoji}</span>
                )}
                <span className="en">{c.en}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lesson-actions">
          <button className="btn sky" onClick={listenAgain}>
            🔊 استمع
          </button>
          {(phase === "retry" || phase === "reveal") && (
            <button className="btn white" onClick={sayAnswer}>
              👂 الإجابة
            </button>
          )}
          <button
            className="btn mint"
            onClick={() =>
              onDone({ spokenCorrect: phase === "right", coins: earned })
            }
          >
            {phase === "right" ? `✅ ${doneLabel}` : doneLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Lesson opened from the 3D world. */
export function LessonPanel() {
  const lesson = useWorld((s) => s.lesson);
  if (!lesson) return null;
  return (
    <div className="backdrop">
      <div className="sheet" role="dialog" aria-modal>
        <LessonCard
          req={lesson}
          onDone={() => useWorld.getState().closeLesson()}
        />
      </div>
    </div>
  );
}
