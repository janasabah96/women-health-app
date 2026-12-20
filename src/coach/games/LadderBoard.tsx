// The snakes-and-ladders board, drawn to look real: wooden ladders with shading and shadows,
// tapered snakes with scale bands, a head with eyes and a forked tongue, and glossy pieces.
import { memo } from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { cell, LADDERS, SNAKES } from './ladder';

type P = [number, number];

// real snake skins: the base colour, the darker pattern, the light belly/edge, and the pattern kind
type Skin = { body: string; dark: string; belly: string; light: string; kind: 'python' | 'bands' | 'stripe' | 'diamond' };
const SKINS: Skin[] = [
  { body: '#B89357', dark: '#4E3518', belly: '#E9D6A6', light: '#D8BC86', kind: 'python' }, // python
  { body: '#3E8E3A', dark: '#1D4A1B', belly: '#BFE08C', light: '#6DB85A', kind: 'stripe' }, // green tree snake
  { body: '#8A6A3E', dark: '#3A2A16', belly: '#E3CFA0', light: '#B08E5C', kind: 'diamond' }, // rattlesnake
  { body: '#2D2A28', dark: '#0F0E0D', belly: '#F2E9D8', light: '#5A5450', kind: 'bands' }, // banded krait
  { body: '#A2552C', dark: '#4F2410', belly: '#F0C9A0', light: '#C97B4A', kind: 'python' }, // corn snake
  { body: '#6C7A3A', dark: '#2F3818', belly: '#D9DFA6', light: '#97A65A', kind: 'diamond' }, // viper
  { body: '#C9A23C', dark: '#3D2E0C', belly: '#F4E3A8', light: '#E3C568', kind: 'bands' }, // yellow banded
  { body: '#5A6E80', dark: '#22303C', belly: '#D6E0E8', light: '#8496A6', kind: 'stripe' }, // grey racer
];

const CELL_BG = ['#F0E7E5', '#EEDBD8'];
const CELL_ALT = ['#E8D0D0', '#E2D3E0'];

function Ladder({ a, b, c, id }: { a: P; b: P; c: number; id: string }) {
  const [x1, y1] = a, [x2, y2] = b;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len, ny = (x2 - x1) / len; // across the ladder
  const half = c * 0.17;
  const ext = c * 0.18; // rails run a little past the squares
  const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const s: P = [x1 - ux * ext, y1 - uy * ext], e: P = [x2 + ux * ext, y2 + uy * ext];
  const rail = (side: number) => ({ x1: s[0] + nx * half * side, y1: s[1] + ny * half * side, x2: e[0] + nx * half * side, y2: e[1] + ny * half * side });
  const rungs = Math.max(3, Math.round(len / (c * 0.38)));
  const sh = c * 0.06; // shadow offset
  const railW = c * 0.085, rungW = c * 0.06;
  const rungLines = Array.from({ length: rungs }, (_, k) => {
    const f = (k + 0.5) / rungs;
    const x = x1 + (x2 - x1) * f, y = y1 + (y2 - y1) * f;
    return { x1: x + nx * half, y1: y + ny * half, x2: x - nx * half, y2: y - ny * half };
  });
  return (
    <G>
      {/* shadow on the board */}
      <G opacity={0.22} translateX={sh} translateY={sh}>
        {[1, -1].map(sd => <Line key={sd} {...rail(sd)} stroke="#2A1A10" strokeWidth={railW} strokeLinecap="round" />)}
        {rungLines.map((r, i) => <Line key={i} {...r} stroke="#2A1A10" strokeWidth={rungW} strokeLinecap="round" />)}
      </G>
      {rungLines.map((r, i) => (
        <G key={i}>
          <Line {...r} stroke="#7A4E25" strokeWidth={rungW} strokeLinecap="round" />
          <Line {...r} stroke={`url(#wood${id})`} strokeWidth={rungW * 0.6} strokeLinecap="round" />
        </G>
      ))}
      {[1, -1].map(sd => (
        <G key={sd}>
          <Line {...rail(sd)} stroke="#6B421C" strokeWidth={railW} strokeLinecap="round" />
          <Line {...rail(sd)} stroke={`url(#wood${id})`} strokeWidth={railW * 0.62} strokeLinecap="round" />
          <Line x1={rail(sd).x1 + nx * railW * 0.12} y1={rail(sd).y1 + ny * railW * 0.12} x2={rail(sd).x2 + nx * railW * 0.12} y2={rail(sd).y2 + ny * railW * 0.12} stroke="#F3D7A8" strokeOpacity={0.55} strokeWidth={railW * 0.14} strokeLinecap="round" />
        </G>
      ))}
    </G>
  );
}

function Snake({ head, tail, c, skin, seed, id }: { head: P; tail: P; c: number; skin: Skin; seed: number; id: string }) {
  const [hx, hy] = head, [tx, ty] = tail;
  const len = Math.hypot(tx - hx, ty - hy) || 1;
  const ux = (tx - hx) / len, uy = (ty - hy) / len;
  const px = -uy, py = ux;
  const waves = Math.max(1.5, Math.min(3.5, len / (c * 1.8)));
  const amp = c * (0.42 + (seed % 3) * 0.07) * (seed % 2 ? 1 : -1);
  const N = 72;
  // the spine: a calm S that settles near the head, so the head rests on its square
  const spine: P[] = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    const off = amp * Math.sin(t * Math.PI * waves + 0.3) * Math.min(1, t * 3.2) * (1 - t * 0.3);
    return [hx + ux * len * t + px * off, hy + uy * len * t + py * off];
  });
  const headW = c * 0.3;
  // thick behind the head, thickest a third of the way, then a long taper to a sharp tail
  const width = (t: number) => headW * (t < 0.08 ? 0.72 + t * 3 : t < 0.35 ? 0.96 + (t - 0.08) * 0.15 : Math.max(0.05, 1 - ((t - 0.35) / 0.65) ** 1.4 * 0.95));
  const normal = (i: number): P => {
    const a = spine[Math.max(0, i - 1)], b = spine[Math.min(N, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  const edge = (side: number, k = 1) => spine.map((p, i) => { const [nx, ny] = normal(i); const w = (width(i / N) / 2) * k; return [p[0] + nx * w * side, p[1] + ny * w * side] as P; });
  const L = edge(1), R = edge(-1);
  const pathOf = (pts: P[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
  const body = pathOf(L) + pathOf(R.slice().reverse()).replace('M', 'L') + 'Z';
  // light runs down one side of the back, shade down the other: reads as a round body
  const hi = pathOf(edge(1, 0.45)), lo = pathOf(edge(-1, 0.72));
  const marks = spine.map((p, i) => ({ p, i, t: i / N, n: normal(i) })).filter(m => m.t > 0.07 && m.t < 0.93);

  // the head: a rounded wedge pointing away from the neck
  const dx = spine[0][0] - spine[3][0], dy = spine[0][1] - spine[3][1];
  const dl = Math.hypot(dx, dy) || 1;
  const fx = dx / dl, fy = dy / dl, sx = -fy, sy = fx;
  const at = (f: number, s2: number): P => [hx + fx * headW * f + sx * headW * s2, hy + fy * headW * f + sy * headW * s2];
  const headPath = (k: number) => {
    const p = (f: number, s2: number) => at(f * k, s2 * k).map(v => v.toFixed(1)).join(' ');
    return `M${p(-0.55, 0.38)}C${p(-0.1, 0.62)} ${p(0.55, 0.6)} ${p(0.95, 0.28)}C${p(1.12, 0.12)} ${p(1.12, -0.12)} ${p(0.95, -0.28)}C${p(0.55, -0.6)} ${p(-0.1, -0.62)} ${p(-0.55, -0.38)}Z`;
  };
  const tip = at(1.1, 0), tongueEnd = at(1.62, 0);
  const fork = (side: number) => at(1.85, 0.16 * side);
  const ang = (Math.atan2(fy, fx) * 180) / Math.PI;

  return (
    <G>
      <Defs>
        <ClipPath id={`clip${id}`}><Path d={body} /></ClipPath>
      </Defs>
      {/* soft shadow on the board */}
      <Path d={body} fill="#1F1A16" opacity={0.22} translateX={c * 0.07} translateY={c * 0.09} />
      <Path d={headPath(1)} fill="#1F1A16" opacity={0.22} translateX={c * 0.07} translateY={c * 0.09} />
      {/* body */}
      <Path d={body} fill={skin.body} stroke={skin.dark} strokeWidth={c * 0.02} strokeLinejoin="round" />
      <G clipPath={`url(#clip${id})`}>
        {/* the pattern of this kind of snake */}
        {skin.kind === 'python' && marks.filter(m => m.i % 6 === 0).map(({ p, t, i, n }) => (
          <Ellipse key={'m' + i} cx={p[0] + n[0] * width(t) * 0.12 * (i % 12 ? 1 : -1)} cy={p[1] + n[1] * width(t) * 0.12 * (i % 12 ? 1 : -1)} rx={width(t) * 0.42} ry={width(t) * 0.3}
            rotation={(Math.atan2(n[1], n[0]) * 180) / Math.PI} originX={p[0]} originY={p[1]} fill={skin.dark} stroke={skin.light} strokeWidth={c * 0.012} opacity={0.9} />
        ))}
        {skin.kind === 'bands' && marks.filter(m => m.i % 6 < 3).map(({ p, t, i, n }) => (
          <Path key={'m' + i} d={`M${p[0] + n[0] * width(t)} ${p[1] + n[1] * width(t)}L${p[0] - n[0] * width(t)} ${p[1] - n[1] * width(t)}`} stroke={skin.belly} strokeWidth={c * 0.05} opacity={0.95} />
        ))}
        {skin.kind === 'diamond' && marks.filter(m => m.i % 5 === 0).map(({ p, t, i, n }) => {
          const w = width(t) * 0.42, f: P = [n[1], -n[0]];
          const q = (a: number, b: number) => `${(p[0] + n[0] * a + f[0] * b).toFixed(1)} ${(p[1] + n[1] * a + f[1] * b).toFixed(1)}`;
          return <Path key={'m' + i} d={`M${q(w, 0)}L${q(0, w * 1.2)}L${q(-w, 0)}L${q(0, -w * 1.2)}Z`} fill={skin.dark} stroke={skin.belly} strokeWidth={c * 0.014} />;
        })}
        {skin.kind === 'stripe' ? <Path d={pathOf(edge(-1, 0.5))} stroke={skin.belly} strokeWidth={c * 0.035} fill="none" opacity={0.8} /> : null}
        {/* scales: a fine net of small arcs over the body */}
        {marks.filter(m => m.i % 2 === 0).map(({ p, t, i, n }) => (
          [-0.3, 0, 0.3].map(k => <Circle key={`s${i}${k}`} cx={p[0] + n[0] * width(t) * k} cy={p[1] + n[1] * width(t) * k} r={Math.max(0.6, width(t) * 0.12)} fill="none" stroke={skin.dark} strokeOpacity={0.22} strokeWidth={0.5} />)
        ))}
        {/* roundness: shade along one side, a sheen along the other */}
        <Path d={lo} stroke={skin.dark} strokeOpacity={0.45} strokeWidth={headW * 0.32} fill="none" strokeLinecap="round" />
        <Path d={hi} stroke="#FFFFFF" strokeOpacity={0.28} strokeWidth={headW * 0.14} fill="none" strokeLinecap="round" />
      </G>
      {/* forked tongue */}
      <Path d={`M${tip[0]} ${tip[1]}Q${at(1.4, 0.06).join(' ')} ${tongueEnd[0]} ${tongueEnd[1]}M${tongueEnd[0]} ${tongueEnd[1]}L${fork(1)[0]} ${fork(1)[1]}M${tongueEnd[0]} ${tongueEnd[1]}L${fork(-1)[0]} ${fork(-1)[1]}`} stroke="#C3172F" strokeWidth={c * 0.03} strokeLinecap="round" fill="none" />
      {/* head */}
      <Path d={headPath(1)} fill={skin.body} stroke={skin.dark} strokeWidth={c * 0.02} />
      <Path d={headPath(0.62)} fill={skin.dark} opacity={skin.kind === 'bands' ? 0.15 : 0.35} />
      <Ellipse cx={at(0.2, 0.2)[0]} cy={at(0.2, 0.2)[1]} rx={headW * 0.32} ry={headW * 0.1} rotation={ang} originX={at(0.2, 0.2)[0]} originY={at(0.2, 0.2)[1]} fill="#FFFFFF" opacity={0.25} />
      {[1, -1].map(sd => {
        const [ex, ey] = at(0.48, 0.36 * sd);
        return (
          <G key={sd}>
            {/* brow scale over the eye */}
            <Ellipse cx={ex - fx * headW * 0.03} cy={ey - fy * headW * 0.03} rx={headW * 0.2} ry={headW * 0.15} rotation={ang} originX={ex} originY={ey} fill={skin.dark} />
            <Circle cx={ex} cy={ey} r={headW * 0.13} fill="#E8C33A" stroke="#2A1D06" strokeWidth={c * 0.01} />
            <Ellipse cx={ex} cy={ey} rx={headW * 0.035} ry={headW * 0.11} rotation={ang} originX={ex} originY={ey} fill="#0B0B0B" />
            <Circle cx={ex - headW * 0.04} cy={ey - headW * 0.05} r={headW * 0.03} fill="#FFF" />
          </G>
        );
      })}
      {[1, -1].map(sd => { const [nx2, ny2] = at(0.98, 0.12 * sd); return <Circle key={'n' + sd} cx={nx2} cy={ny2} r={headW * 0.035} fill="#111" />; })}
      {/* mouth line */}
      <Path d={`M${at(1.05, 0).join(' ')}Q${at(0.75, 0.32).join(' ')} ${at(0.3, 0.4).join(' ')}M${at(1.05, 0).join(' ')}Q${at(0.75, -0.32).join(' ')} ${at(0.3, -0.4).join(' ')}`} stroke={skin.dark} strokeOpacity={0.5} strokeWidth={c * 0.01} fill="none" />
    </G>
  );
}

function Piece({ at, color, light, label }: { at: P; color: string; light: string; label: string }) {
  const [x, y] = at;
  const r = 11;
  return (
    <G>
      <Ellipse cx={x + 2} cy={y + r * 0.9} rx={r * 0.9} ry={r * 0.35} fill="#000" opacity={0.25} />
      <Circle cx={x} cy={y} r={r} fill={color} stroke="#FFFFFF" strokeWidth={2.5} />
      <Circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.35} fill={light} opacity={0.7} />
      <SvgText x={x} y={y + 4} fontSize={11} fontWeight="bold" fill="#FFFFFF" textAnchor="middle">{label}</SvgText>
    </G>
  );
}

export const LadderBoard = memo(function LadderBoard({ size, pos, labels }: { size: number; pos: [number, number]; labels: [string, string] }) {
  const pad = Math.round(size * 0.025);
  const inner = size - pad * 2;
  const c = inner / 10;
  const center = (n: number): P => { const { row, col } = cell(n); return [pad + col * c + c / 2, pad + row * c + c / 2]; };
  const pieceAt = (n: number, who: 0 | 1): P => {
    // before the first roll both wait on square 1
    if (n === 0) { const [x, y] = center(1); return [x + (who ? c * 0.22 : -c * 0.22), y + c * 0.12]; }
    const [x, y] = center(n);
    const both = pos[0] === pos[1];
    return [x + (both ? (who ? c * 0.2 : -c * 0.2) : 0), y + c * 0.08];
  };
  return (
    <Svg width={size} height={size}>
      <Defs>
        <LinearGradient id="frame" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#B08A63" />
          <Stop offset="0.5" stopColor="#8C6440" />
          <Stop offset="1" stopColor="#6E4B2C" />
        </LinearGradient>
        {Object.keys(LADDERS).map(a => (
          <LinearGradient key={a} id={`wood${a}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#E2B57A" />
            <Stop offset="0.5" stopColor="#C48A4C" />
            <Stop offset="1" stopColor="#A8703A" />
          </LinearGradient>
        ))}
        <RadialGradient id="shine" cx="0.3" cy="0.25" r="0.9">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.5" />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect x={0} y={0} width={size} height={size} rx={pad * 1.4} fill="url(#frame)" />
      {Array.from({ length: 100 }, (_, i) => {
        const n = i + 1;
        const { row, col } = cell(n);
        const odd = (row + col) % 2;
        const special = LADDERS[n] || SNAKES[n];
        return <Rect key={n} x={pad + col * c} y={pad + row * c} width={c} height={c} fill={special ? CELL_ALT[odd] : CELL_BG[odd]} stroke="#D8C4C4" strokeWidth={0.6} />;
      })}
      {Array.from({ length: 100 }, (_, i) => {
        const n = i + 1;
        const { row, col } = cell(n);
        return <SvgText key={'t' + n} x={pad + col * c + c * 0.08} y={pad + row * c + c * 0.27} fontSize={c * 0.22} fontWeight="bold" fill={n === 100 ? '#8C4A5A' : '#8A7A8F'}>{n}</SvgText>;
      })}
      {(() => { const [x, y] = center(100); return <SvgText x={x} y={y + c * 0.25} fontSize={c * 0.42} textAnchor="middle">🏆</SvgText>; })()}
      {Object.entries(LADDERS).map(([a, b]) => <Ladder key={a} id={a} a={center(+a)} b={center(+b)} c={c} />)}
      {Object.entries(SNAKES).map(([a, b], i) => <Snake key={a} id={a} head={center(+a)} tail={center(+b)} c={c} skin={SKINS[i % SKINS.length]} seed={+a} />)}
      <Rect x={pad} y={pad} width={inner} height={inner} fill="url(#shine)" pointerEvents="none" />
      <Piece at={pieceAt(pos[1], 1)} color="#C07A8A" light="#F3C9D2" label={labels[1]} />
      <Piece at={pieceAt(pos[0], 0)} color="#6A6086" light="#C6AFC6" label={labels[0]} />
    </Svg>
  );
});

/** a dice face with dots */
export function DiceFace({ n, size = 56 }: { n: number; size?: number }) {
  const s = size;
  const d = s * 0.27;
  const spots: Record<number, P[]> = {
    1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]],
    4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  };
  return (
    <Svg width={s} height={s}>
      <Defs>
        <LinearGradient id="die" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#E8D0D0" />
        </LinearGradient>
      </Defs>
      <Rect x={2} y={4} width={s - 4} height={s - 4} rx={s * 0.2} fill="#000" opacity={0.15} />
      <Rect x={1} y={1} width={s - 4} height={s - 4} rx={s * 0.2} fill="url(#die)" stroke="#9C93B5" strokeWidth={1.5} />
      {(spots[n] ?? []).map(([x, y], i) => <Circle key={i} cx={(s - 2) / 2 + x * d} cy={(s - 2) / 2 + y * d} r={s * 0.075} fill={n === 1 ? '#B4475C' : '#3F3650'} />)}
    </Svg>
  );
}
