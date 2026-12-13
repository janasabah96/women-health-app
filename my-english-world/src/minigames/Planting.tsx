/**
 * Planting shelves: plant a seed in a pot, water it, watch it grow (real time, saved), and pick
 * the vegetables when ripe. Every step is narrated in English with its verb (plant, water, grow,
 * pick). Picking opens a speaking question about the vegetable; only a correct spoken answer
 * pays coins. Tapping a pot always does the obvious next thing, so even a 3-year-old can play.
 */
import { useEffect, useMemo, useState } from 'react';
import { Sheet } from '../ui/Panels';
import { LessonCard } from '../ui/LessonCard';
import { getWord, NUMBERS } from '../learning/vocabulary';
import { useGame, useSave, currentTier } from '../game/store';
import { emptyPots, potNow, harvestCount, SEEDS, RIPE, STAGE_AR, STAGE_EN } from '../game/plants';
import { toast } from '../game/events';
import { speakEn, speakAr, stopSpeaking } from '../voice/tts';
import { sfx, unlockAudio } from '../audio/sfx';

/** What grows in the pot at each stage. */
function PlantArt({ plant, stage }: { plant: string; stage: number }) {
  const w = getWord(plant);
  if (stage <= 0) return <span className="soil-seed">🌰</span>;
  if (stage === 1) return <span className="sprout s1">🌱</span>;
  if (stage === 2) return <span className="sprout s2">🌿</span>;
  if (stage === 3) return <span className="sprout s3">{plant === 'sunflower' ? '🌼' : '🌿🌼'}</span>;
  return (
    <span className="ripe">
      <span className="leaves">🌿</span>
      <span className="fruit">{Array.from({ length: Math.min(3, harvestCount(plant)) }, () => w.emoji).join('')}</span>
    </span>
  );
}

export function Planting() {
  const save = useSave();
  const tier = currentTier(save);
  const pots = save?.pots ?? emptyPots();
  const [now, setNow] = useState(() => Date.now());
  const [choosing, setChoosing] = useState<number | null>(null);
  const [lesson, setLesson] = useState<{ plant: string; n: number } | null>(null);
  const [splash, setSplash] = useState<number | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => () => stopSpeaking(), []);
  useEffect(() => {
    void speakEn("Let's grow some vegetables!");
    void speakAr('هيا نزرع! اضغط على أصيص فارغ لتزرع بذرة.', { queue: true });
  }, []);

  const seeds = useMemo(() => SEEDS.filter((s) => s.tier <= tier).map((s) => getWord(s.id)), [tier]);
  const views = pots.map((p) => potNow(p, now));

  const tapPot = (i: number) => {
    unlockAudio();
    const v = views[i];
    const g = useGame.getState();
    if (!v.plant) {
      sfx.pop();
      setChoosing(i);
      void speakEn('Choose a seed to plant.');
      void speakAr('اختر بذرة لتزرعها.', { queue: true });
      return;
    }
    const w = getWord(v.plant);
    if (v.stage >= RIPE) {
      const plant = g.harvestPot(i);
      if (!plant) return;
      const n = harvestCount(plant);
      sfx.success();
      g.track('harvest', 1);
      void speakEn(`Pick the ${w.plural ?? w.en}! You have ${NUMBERS[n - 1].en}!`);
      setLesson({ plant, n });
      return;
    }
    if (v.thirsty) {
      if (g.waterPotAt(i)) {
        sfx.splash();
        setSplash(i);
        setTimeout(() => setSplash(null), 900);
        void speakEn(`Water the ${w.en}. Grow, grow, grow!`);
        void speakAr(`اسقِ ${w.ar}. ستكبر قريبًا!`, { queue: true });
      }
      return;
    }
    sfx.tap();
    void speakEn(`The ${w.en} is growing. Wait a little!`);
    void speakAr(`${w.ar} تكبر الآن. انتظر قليلًا!`, { queue: true });
  };

  const plantIt = (seedId: string) => {
    if (choosing === null) return;
    const w = getWord(seedId);
    useGame.getState().plantPot(choosing, seedId);
    useGame.getState().recordAnswer(seedId, 'seen', true);
    setChoosing(null);
    sfx.thud();
    void speakEn(`Plant the ${w.en} seed. Now, water it!`);
    void speakAr(`ازرع بذرة ${w.ar}. والآن اسقِها بالماء!`, { queue: true });
  };

  if (lesson) {
    return (
      <Sheet title="🧺 القطاف · Harvest" wide>
        <LessonCard
          req={{
            wordId: lesson.plant,
            kinds: tier === 0 ? ['repeat', 'what'] : ['what', 'count', 'color'],
            count: lesson.n,
          }}
          doneLabel="إلى الرفوف ←"
          onDone={() => {
            toast(`قطفت ${lesson.n} × ${getWord(lesson.plant).ar}!`, getWord(lesson.plant).emoji);
            setLesson(null);
          }}
        />
      </Sheet>
    );
  }

  return (
    <Sheet title="🪴 رفوف الزراعة · Planting shelves" wide>
      <div className="plant-help">
        <span>
          🌰 <b className="en">plant</b> ازرع
        </span>
        <span>
          💧 <b className="en">water</b> اسقِ
        </span>
        <span>
          🌱 <b className="en">grow</b> تكبر
        </span>
        <span>
          🧺 <b className="en">pick</b> اقطف
        </span>
      </div>

      <div className="plant-shelves">
        {[0, 1].map((row) => (
          <div className="pshelf" key={row}>
            {views.slice(row * 3, row * 3 + 3).map((v, k) => {
              const i = row * 3 + k;
              const w = v.plant ? getWord(v.plant) : null;
              const status = !v.plant
                ? 'فارغ'
                : v.stage >= RIPE
                  ? 'جاهزة للقطف!'
                  : v.thirsty
                    ? 'عطشانة 💧'
                    : STAGE_AR[v.stage];
              return (
                <button
                  key={i}
                  className={`pot${!v.plant ? ' empty' : ''}${v.stage >= RIPE ? ' ripe' : ''}${v.thirsty ? ' thirsty' : ''}`}
                  onClick={() => tapPot(i)}
                  aria-label={w ? `${w.en}: ${STAGE_EN[v.stage]}` : 'empty pot'}
                >
                  <span className="plant-area">
                    {v.plant ? <PlantArt plant={v.plant} stage={v.stage} /> : <span className="plus">＋</span>}
                    {v.thirsty && <span className="drop-hint">💧</span>}
                    {splash === i && <span className="splash">💦</span>}
                  </span>
                  <span className="clay" aria-hidden />
                  {v.plant && !v.thirsty && v.stage < RIPE && (
                    <span className="grow-bar" aria-hidden>
                      <i style={{ width: `${Math.round(v.progress * 100)}%` }} />
                    </span>
                  )}
                  <span className="pot-name">
                    {w ? <b className="en">{w.en}</b> : null}
                    <small>{status}</small>
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {choosing !== null && (
        <div className="seed-picker" role="dialog" aria-label="Choose a seed">
          <div className="seed-title">
            اختر بذرة · <span className="en">Choose a seed</span>
          </div>
          <div className="seed-row">
            {seeds.map((w) => (
              <button key={w.id} className="seed-pack" onClick={() => plantIt(w.id)} aria-label={w.en}>
                <span className="em">{w.emoji}</span>
                <b className="en">{w.en}</b>
                <small>{w.ar}</small>
              </button>
            ))}
          </div>
          <button className="btn white small" onClick={() => setChoosing(null)}>
            إلغاء
          </button>
        </div>
      )}
    </Sheet>
  );
}
