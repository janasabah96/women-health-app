import { useState } from 'react';
import { useGame, levelOf } from '../game/store';
import { speakEn, speakAr } from '../voice/tts';
import { sfx, unlockAudio, startMusic } from '../audio/sfx';
import { ParentArea } from '../parent/ParentArea';

const FLOATIES = [
  ['🍎', '8%', '14%'],
  ['🐟', '84%', '18%'],
  ['🐔', '12%', '72%'],
  ['🌻', '80%', '70%'],
  ['🍌', '46%', '8%'],
  ['⭐', '28%', '86%'],
  ['🎈', '66%', '86%'],
] as const;

export function Welcome({ onPlay, onNew }: { onPlay: () => void; onNew: () => void }) {
  const saves = useGame((s) => s.saves);
  const select = useGame((s) => s.selectChild);
  const [parent, setParent] = useState(false);
  const list = Object.values(saves).sort((a, b) => b.profile.createdAt - a.profile.createdAt);

  const greet = () => {
    unlockAudio();
    startMusic();
  };

  return (
    <div className="welcome" onPointerDown={greet}>
      {FLOATIES.map(([e, x, y], i) => (
        <span key={i} className="floaty" style={{ left: x, top: y, animationDelay: `${i * 0.6}s` }}>
          {e}
        </span>
      ))}
      <div className="title">
        <h1 className="en">My English World</h1>
        <p>عالمي الإنجليزي 🌍</p>
      </div>

      {list.length > 0 && (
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
      )}

      <button
        className={`btn big ${list.length ? 'white' : 'coral'}`}
        onClick={() => {
          sfx.pop();
          void speakEn("Hello! Let's play!");
          void speakAr('هيا نلعب!', { queue: true });
          onNew();
        }}
      >
        {list.length ? '➕ لاعب جديد' : '▶ هيا نلعب!'}
      </button>

      <div className="small-links">
        <button className="btn white small" onClick={() => setParent(true)}>
          👨‍👩‍👧 للوالدين
        </button>
      </div>
      {parent && <ParentArea onClose={() => setParent(false)} />}
    </div>
  );
}
