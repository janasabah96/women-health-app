import { useEffect, useState } from 'react';
import { useGame, levelOf } from '../game/store';
import { speakEn, speakAr } from '../voice/tts';
import { sfx, unlockAudio, startMusic } from '../audio/sfx';
import { ParentArea } from '../parent/ParentArea';
import { Sheet } from './Panels';

/** The welcome poster is 1024 × 1536. These are fractions of that picture. */
const ART = { w: 1024, h: 1536 };
/** The painted "ابدأ اللعب" plank: the real button sits exactly on top of it. */
const START_BTN = { x: 0.285, y: 0.866, w: 0.475, h: 0.09 };
/** Keep at least this much of the picture visible so the title sign and the plank never get cut. */
const KEEP_W = 0.66;
const KEEP_H = 0.86;
/** Point of the picture kept in the middle of the screen when it has to be cropped vertically. */
const FOCUS_Y = 0.54;

function useViewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [vp, setVp] = useState(read);
  useEffect(() => {
    const on = () => setVp(read());
    window.addEventListener('resize', on);
    window.visualViewport?.addEventListener('resize', on);
    return () => {
      window.removeEventListener('resize', on);
      window.visualViewport?.removeEventListener('resize', on);
    };
  }, []);
  return vp;
}

/**
 * Fill the screen like `object-fit: cover`, but never crop so much that the title or the start
 * plank is lost. On wide screens the picture is shown whole over a soft blurred copy of itself.
 */
function posterBox(vw: number, vh: number) {
  const cover = Math.max(vw / ART.w, vh / ART.h);
  const s = Math.min(cover, vw / (KEEP_W * ART.w), vh / (KEEP_H * ART.h));
  const W = ART.w * s;
  const H = ART.h * s;
  const left = (vw - W) / 2;
  const top = H > vh ? Math.min(0, Math.max(vh - H, vh / 2 - FOCUS_Y * H)) : (vh - H) / 2;
  return { W, H, left, top };
}

export function Welcome({ onPlay, onNew }: { onPlay: () => void; onNew: () => void }) {
  const saves = useGame((s) => s.saves);
  const select = useGame((s) => s.selectChild);
  const [parent, setParent] = useState(false);
  const [chooser, setChooser] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const { w: vw, h: vh } = useViewport();
  const list = Object.values(saves).sort((a, b) => b.profile.createdAt - a.profile.createdAt);
  const box = posterBox(vw, vh);

  const wake = () => {
    unlockAudio();
    startMusic();
  };

  const start = () => {
    wake();
    sfx.pop();
    if (list.length) {
      setChooser(true);
      void speakEn("Who's playing today?");
      void speakAr('مَن سيلعب اليوم؟', { queue: true });
    } else {
      void speakEn("Hello! Let's learn and play!");
      void speakAr('هيا نتعلّم ونلعب!', { queue: true });
      onNew();
    }
  };

  return (
    <div className="welcome" onPointerDown={wake}>
      <div className="welcome-blur" aria-hidden style={{ backgroundImage: "url('art/welcome-683.webp')" }} />
      <div
        className={`poster${loaded ? ' in' : ''}`}
        style={{ width: box.W, height: box.H, left: box.left, top: box.top }}
      >
        <picture>
          <source
            type="image/webp"
            srcSet="art/welcome-683.webp 683w, art/welcome.webp 1024w"
            sizes={`${Math.ceil(box.W)}px`}
          />
          <img src="art/welcome.jpg" alt="" draggable={false} onLoad={() => setLoaded(true)} />
        </picture>
        <span className="poster-glint" aria-hidden />
        <button
          className="poster-start"
          aria-label="ابدأ اللعب"
          style={{
            left: `${START_BTN.x * 100}%`,
            top: `${START_BTN.y * 100}%`,
            width: `${START_BTN.w * 100}%`,
            height: `${START_BTN.h * 100}%`,
          }}
          onClick={start}
        />
      </div>

      <h1 className="sr-only">Jana World — عالم جنى: أتعلّم وألعب مع جنى</h1>

      <button className="wood-chip parents-chip" onClick={() => setParent(true)}>
        👨‍👩‍👧 للوالدين
      </button>

      {chooser && (
        <Sheet title="مَن سيلعب اليوم؟ 🌼" onClose={() => setChooser(false)}>
          <div className="profiles">
            {list.map((s) => (
              <button
                key={s.id}
                className="profile-card"
                onClick={() => {
                  sfx.pop();
                  select(s.id);
                  void speakEn(`Welcome back, ${s.profile.name}!`);
                  onPlay();
                }}
              >
                <span className="av" style={{ background: s.profile.look.shirt }}>
                  {s.profile.look.gender === 'girl' ? '👧' : '👦'}
                </span>
                <span>{s.profile.name}</span>
                <span className="muted en">Lv {levelOf(s).level}</span>
              </button>
            ))}
          </div>
          <div className="chooser-foot">
            <button
              className="btn coral"
              onClick={() => {
                sfx.pop();
                onNew();
              }}
            >
              ➕ لاعب جديد
            </button>
          </div>
        </Sheet>
      )}
      {parent && <ParentArea onClose={() => setParent(false)} />}
    </div>
  );
}
