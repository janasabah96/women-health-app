import { useEffect, useState } from 'react';
import { onGame } from '../game/events';
import { BADGES } from '../game/store';
import { getWord } from '../learning/vocabulary';
import { sfx } from '../audio/sfx';

interface Toast {
  id: number;
  text: string;
  emoji?: string;
}

let n = 0;

/** Toasts, coin bursts and confetti that react to game events. */
export function Overlays() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [bursts, setBursts] = useState<{ id: number; amount: number }[]>([]);
  const [confetti, setConfetti] = useState<number[]>([]);

  useEffect(() => {
    const push = (t: Omit<Toast, 'id'>) => {
      const id = ++n;
      setToasts((cur) => [...cur.slice(-2), { ...t, id }]);
      setTimeout(() => setToasts((cur) => cur.filter((x) => x.id !== id)), 3200);
    };
    return onGame((e) => {
      switch (e.type) {
        case 'coins': {
          const id = ++n;
          sfx.coin();
          setBursts((b) => [...b, { id, amount: e.amount }]);
          setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1400);
          document.querySelector('.coins')?.classList.remove('pulse');
          requestAnimationFrame(() => document.querySelector('.coins')?.classList.add('pulse'));
          break;
        }
        case 'badge': {
          const b = BADGES[e.id];
          if (b) push({ text: `وسام جديد: ${b.ar}`, emoji: b.emoji });
          sfx.chest();
          const id = ++n;
          setConfetti((c) => [...c, id]);
          setTimeout(() => setConfetti((c) => c.filter((x) => x !== id)), 1800);
          break;
        }
        case 'mission':
          push({ text: `أحسنت! أنهيت مهمة (+${e.amount})`, emoji: '✅' });
          sfx.success();
          break;
        case 'newWord': {
          const w = getWord(e.wordId);
          push({ text: `كلمة جديدة: ${w.en.toUpperCase()} — ${w.ar}`, emoji: w.emoji });
          break;
        }
        case 'toast':
          push({ text: e.text, emoji: e.emoji });
          break;
      }
    });
  }, []);

  return (
    <>
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.emoji && <span className="em">{t.emoji}</span>}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
      {bursts.map((b) => (
        <CoinBurst key={b.id} amount={b.amount} />
      ))}
      {confetti.map((id) => (
        <Confetti key={id} />
      ))}
    </>
  );
}

function CoinBurst({ amount }: { amount: number }) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setGo(true)));
    return () => cancelAnimationFrame(r);
  }, []);
  const target = document.querySelector('.coins')?.getBoundingClientRect();
  const tx = target ? target.left + 24 : window.innerWidth - 80;
  const ty = target ? target.top + 24 : 40;
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  return (
    <div className="coin-burst">
      <div className="plus-coins en">+{amount}</div>
      {Array.from({ length: Math.min(8, Math.ceil(amount / 3)) }).map((_, i) => (
        <div
          key={i}
          className="flying-coin"
          style={{
            left: cx + Math.cos(i) * 40,
            top: cy + Math.sin(i * 1.7) * 40,
            transform: go ? `translate(${tx - cx - Math.cos(i) * 40}px, ${ty - cy - Math.sin(i * 1.7) * 40}px) scale(0.6)` : 'none',
            opacity: go ? 0.2 : 1,
            transitionDelay: `${i * 0.05}s`,
          }}
        />
      ))}
    </div>
  );
}

export function Confetti() {
  const colors = ['#ff7a59', '#ffd54f', '#4cc9a0', '#8a6cf0', '#7cc6f2', '#ff8fb8'];
  return (
    <div className="confetti">
      {Array.from({ length: 36 }).map((_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            background: colors[i % colors.length],
            animationDelay: `${(i % 9) * 0.06}s`,
            animationDuration: `${1.2 + (i % 5) * 0.15}s`,
          }}
        />
      ))}
    </div>
  );
}
