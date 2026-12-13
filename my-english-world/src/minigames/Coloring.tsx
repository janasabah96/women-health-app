import { useState, type JSX } from 'react';
import { Sheet } from '../ui/Panels';
import { COLORS, COLOR_IDS, type ColorId } from '../learning/vocabulary';
import { useGame } from '../game/store';
import { REWARDS } from '../game/config';
import { speakEn } from '../voice/tts';
import { sfx } from '../audio/sfx';
import { Confetti } from '../ui/Overlays';

type Shape =
  | { t: 'path'; d: string }
  | { t: 'circle'; cx: number; cy: number; r: number }
  | { t: 'ellipse'; cx: number; cy: number; rx: number; ry: number; rot?: number }
  | { t: 'rect'; x: number; y: number; w: number; h: number; rx?: number }
  | { t: 'polygon'; points: string };

interface Region {
  id: string;
  shape: Shape;
  /** the "real" colour, used for the suggestion */
  hint?: ColorId;
}

interface Picture {
  id: string;
  en: string;
  ar: string;
  emoji: string;
  regions: Region[];
  /** drawn on top, not colourable */
  details?: Shape[];
}

const PICTURES: Picture[] = [
  {
    id: 'apple',
    en: 'apple',
    ar: 'تفاحة',
    emoji: '🍎',
    regions: [
      { id: 'stem', shape: { t: 'rect', x: 143, y: 48, w: 14, h: 52, rx: 6 }, hint: 'brown' },
      {
        id: 'body',
        shape: {
          t: 'path',
          d: 'M150 95 C 110 70, 50 90, 55 160 C 60 230, 110 265, 150 250 C 190 265, 240 230, 245 160 C 250 90, 190 70, 150 95 Z',
        },
        hint: 'red',
      },
      {
        id: 'leaf',
        shape: { t: 'path', d: 'M157 70 C 180 40, 220 45, 232 60 C 210 82, 180 86, 157 70 Z' },
        hint: 'green',
      },
      { id: 'shine', shape: { t: 'ellipse', cx: 100, cy: 140, rx: 13, ry: 26 }, hint: 'white' },
    ],
  },
  {
    id: 'fish',
    en: 'fish',
    ar: 'سمكة',
    emoji: '🐟',
    regions: [
      { id: 'tail', shape: { t: 'polygon', points: '222,150 285,100 285,200' }, hint: 'orange' },
      { id: 'fin1', shape: { t: 'path', d: 'M108 98 Q 140 48 178 98 Z' }, hint: 'yellow' },
      { id: 'fin2', shape: { t: 'path', d: 'M122 203 Q 145 242 168 203 Z' }, hint: 'yellow' },
      { id: 'body', shape: { t: 'ellipse', cx: 140, cy: 150, rx: 92, ry: 60 }, hint: 'orange' },
      {
        id: 'stripe',
        shape: { t: 'path', d: 'M150 92 Q 166 150 150 208 L 168 206 Q 184 150 168 94 Z' },
        hint: 'white',
      },
      { id: 'eye', shape: { t: 'circle', cx: 92, cy: 135, r: 15 }, hint: 'white' },
      { id: 'bub1', shape: { t: 'circle', cx: 40, cy: 72, r: 11 }, hint: 'blue' },
      { id: 'bub2', shape: { t: 'circle', cx: 58, cy: 38, r: 15 }, hint: 'blue' },
    ],
    details: [{ t: 'circle', cx: 92, cy: 135, r: 6 }],
  },
  {
    id: 'house',
    en: 'house',
    ar: 'بيت',
    emoji: '🏠',
    regions: [
      { id: 'grass', shape: { t: 'rect', x: 0, y: 250, w: 300, h: 50 }, hint: 'green' },
      { id: 'sun', shape: { t: 'circle', cx: 262, cy: 40, r: 24 }, hint: 'yellow' },
      { id: 'chimney', shape: { t: 'rect', x: 195, y: 58, w: 22, h: 50 }, hint: 'brown' },
      { id: 'wall', shape: { t: 'rect', x: 60, y: 130, w: 180, h: 120 }, hint: 'pink' },
      { id: 'roof', shape: { t: 'polygon', points: '40,135 150,45 260,135' }, hint: 'red' },
      { id: 'door', shape: { t: 'rect', x: 130, y: 180, w: 40, h: 70, rx: 6 }, hint: 'brown' },
      { id: 'win1', shape: { t: 'rect', x: 80, y: 155, w: 35, h: 35 }, hint: 'blue' },
      { id: 'win2', shape: { t: 'rect', x: 185, y: 155, w: 35, h: 35 }, hint: 'blue' },
    ],
  },
  {
    id: 'flower',
    en: 'flower',
    ar: 'وردة',
    emoji: '🌸',
    regions: [
      { id: 'stem', shape: { t: 'rect', x: 145, y: 130, w: 10, h: 105 }, hint: 'green' },
      { id: 'leaf1', shape: { t: 'ellipse', cx: 122, cy: 190, rx: 26, ry: 11, rot: -30 }, hint: 'green' },
      { id: 'leaf2', shape: { t: 'ellipse', cx: 178, cy: 175, rx: 26, ry: 11, rot: 30 }, hint: 'green' },
      ...Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return {
          id: `petal${i}`,
          shape: { t: 'circle' as const, cx: 150 + Math.cos(a) * 36, cy: 100 + Math.sin(a) * 36, r: 27 },
          hint: 'pink' as ColorId,
        };
      }),
      { id: 'center', shape: { t: 'circle', cx: 150, cy: 100, r: 22 }, hint: 'yellow' },
      { id: 'pot', shape: { t: 'polygon', points: '108,230 192,230 180,292 120,292' }, hint: 'orange' },
    ],
  },
  {
    id: 'chicken',
    en: 'chicken',
    ar: 'دجاجة',
    emoji: '🐔',
    regions: [
      { id: 'leg1', shape: { t: 'rect', x: 130, y: 228, w: 9, h: 44 }, hint: 'orange' },
      { id: 'leg2', shape: { t: 'rect', x: 160, y: 228, w: 9, h: 44 }, hint: 'orange' },
      { id: 'tail', shape: { t: 'path', d: 'M215 160 Q 262 118 252 176 Q 268 160 256 204 Z' }, hint: 'brown' },
      { id: 'body', shape: { t: 'ellipse', cx: 150, cy: 180, rx: 75, ry: 60 }, hint: 'white' },
      { id: 'wing', shape: { t: 'ellipse', cx: 162, cy: 186, rx: 36, ry: 22 }, hint: 'brown' },
      { id: 'head', shape: { t: 'circle', cx: 95, cy: 122, r: 32 }, hint: 'white' },
      { id: 'comb', shape: { t: 'path', d: 'M80 94 Q 84 70 95 88 Q 100 66 108 88 Q 116 70 119 97 Z' }, hint: 'red' },
      { id: 'beak', shape: { t: 'polygon', points: '58,120 74,110 74,130' }, hint: 'orange' },
    ],
    details: [{ t: 'circle', cx: 90, cy: 116, r: 5 }],
  },
];

function render(s: Shape, props: Record<string, unknown>): JSX.Element {
  switch (s.t) {
    case 'path':
      return <path d={s.d} {...props} />;
    case 'circle':
      return <circle cx={s.cx} cy={s.cy} r={s.r} {...props} />;
    case 'ellipse':
      return (
        <ellipse
          cx={s.cx}
          cy={s.cy}
          rx={s.rx}
          ry={s.ry}
          transform={s.rot ? `rotate(${s.rot} ${s.cx} ${s.cy})` : undefined}
          {...props}
        />
      );
    case 'rect':
      return <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx} {...props} />;
    case 'polygon':
      return <polygon points={s.points} {...props} />;
  }
}

export function Coloring() {
  const [picId, setPicId] = useState(PICTURES[0].id);
  const [color, setColor] = useState<ColorId>('red');
  const [fills, setFills] = useState<Record<string, Record<string, ColorId>>>({});
  const [done, setDone] = useState(false);
  const pic = PICTURES.find((p) => p.id === picId)!;
  const current = fills[picId] ?? {};
  const filled = pic.regions.filter((r) => current[r.id]).length;
  const complete = filled === pic.regions.length;

  const paint = (r: Region) => {
    sfx.pop();
    const next = { ...current, [r.id]: color };
    setFills({ ...fills, [picId]: next });
    void speakEn(COLORS[color].en);
    if (Object.keys(next).length === pic.regions.length && !done) {
      setDone(true);
      const g = useGame.getState();
      g.track('coloring', 1);
      g.completeActivity('coloring');
      if (g.canReward(`coloring:${picId}`)) {
        g.markRewarded(`coloring:${picId}`);
        g.addCoins(REWARDS.coloringDone, 'coloring');
      }
      sfx.success();
      setTimeout(() => speakEn(`Beautiful ${pic.en}!`), 500);
    }
  };

  const suggestion = pic.regions.find((r) => !current[r.id] && r.hint);

  return (
    <Sheet title="🎨 التلوين · Coloring" wide>
      {done && complete && <Confetti />}
      <div className="pic-pick">
        {PICTURES.map((p) => (
          <button
            key={p.id}
            className={`pill${p.id === picId ? ' sel' : ''}`}
            onClick={() => {
              sfx.tap();
              setPicId(p.id);
              setDone(!!fills[p.id] && Object.keys(fills[p.id]).length === p.regions.length);
              void speakEn(p.en);
            }}
          >
            {p.emoji} <span className="en">{p.en}</span>
          </button>
        ))}
      </div>
      <div className="coloring">
        <div className="paper">
          <svg viewBox="0 0 300 300" role="img" aria-label={pic.en}>
            {pic.regions.map((r) => (
              <g key={r.id}>
                {render(r.shape, {
                  'data-region': r.id,
                  fill: current[r.id] ? COLORS[current[r.id]].hex : '#ffffff',
                  stroke: '#3b2f4a',
                  strokeWidth: 4,
                  strokeLinejoin: 'round',
                  onClick: () => paint(r),
                })}
              </g>
            ))}
            {pic.details?.map((d, i) => (
              <g key={`d${i}`}>{render(d, { fill: '#3b2f4a', pointerEvents: 'none' })}</g>
            ))}
          </svg>
        </div>
        <div>
          <div className="section">
            {complete ? (
              <div style={{ fontWeight: 700, fontSize: '1.3rem' }}>
                🎉 <span className="en">Beautiful {pic.en}!</span> لوحة رائعة!
              </div>
            ) : suggestion ? (
              <button
                className="btn white"
                style={{ width: '100%' }}
                onClick={() => speakEn(`Color it ${COLORS[suggestion.hint!].en}!`)}
              >
                💡 فكرة: لوّن بـ <span className="en">{COLORS[suggestion.hint!].en.toUpperCase()}</span>
              </button>
            ) : null}
            <div className="muted" style={{ marginTop: 6 }}>
              اختر لونًا ثم اضغط على جزء من الصورة ({filled}/{pic.regions.length})
            </div>
          </div>
          <div className="palette">
            {COLOR_IDS.map((c) => (
              <button
                key={c}
                className={`paint${color === c ? ' sel' : ''}`}
                onClick={() => {
                  sfx.tap();
                  setColor(c);
                  void speakEn(COLORS[c].en);
                }}
              >
                <span className="blob" style={{ background: COLORS[c].hex }} />
                <span className="en">{COLORS[c].en}</span>
              </button>
            ))}
          </div>
          <div className="lesson-actions">
            <button
              className="btn white"
              onClick={() => {
                setFills({ ...fills, [picId]: {} });
                setDone(false);
              }}
            >
              🧽 امسح
            </button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}
