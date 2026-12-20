// The snakes-and-ladders board, drawn to look real: wooden ladders with shading and shadows,
// tapered snakes with scale bands, a head with eyes and a forked tongue, and glossy pieces.
import { memo } from 'react';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { cell, LADDERS, SNAKES } from './ladder';

type P = [number, number];

// a different skin for each snake
const SKINS = [
  { body: '#4E8F4A', dark: '#2F5E2C', belly: '#C9E2A6' },
  { body: '#C9772E', dark: '#7E4314', belly: '#F4D7A1' },
  { body: '#7A5C9E', dark: '#46315F', belly: '#D9C8EC' },
  { body: '#3F7F8C', dark: '#214B54', belly: '#BFE3E6' },
  { body: '#A84A4A', dark: '#632424', belly: '#F1C4B8' },
  { body: '#6E7F2E', dark: '#3E4818', belly: '#DDE6A4' },
  { body: '#B8862F', dark: '#6E4E12', belly: '#F2DFA6' },
  { body: '#4A6FA8', dark: '#263F66', belly: '#C8D8F2' },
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

function Snake({ head, tail, c, skin, seed }: { head: P; tail: P; c: number; skin: (typeof SKINS)[number]; seed: number }) {
  const [hx, hy] = head, [tx, ty] = tail;
  const len = Math.hypot(tx - hx, ty - hy) || 1;
  const ux = (tx - hx) / len, uy = (ty - hy) / len;
  const px = -uy, py = ux;
  const waves = Math.max(1.5, Math.min(4, len / (c * 1.6)));
  const amp = c * (0.45 + (seed % 3) * 0.08) * (seed % 2 ? 1 : -1);
  const N = 48;
  const pts: P[] = Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N;
    // wiggle, calmer near the head so it looks like it rests on the square
    const off = amp * Math.sin(t * Math.PI * waves) * Math.min(1, t * 4) * (1 - t * 0.35);
    return [hx + ux * len * t + px * off, hy + uy * len * t + py * off];
  });
  const headW = c * 0.3;
  const width = (t: number) => headW * (1 - 0.82 * t);
  const segs = pts.slice(0, -1).map((p, i) => ({ p, q: pts[i + 1], t: i / N, i }));
  // head direction: from the neck toward the head
  const dx = pts[0][0] - pts[2][0], dy = pts[0][1] - pts[2][1];
  const dl = Math.hypot(dx, dy) || 1;
  const fx = dx / dl, fy = dy / dl;
  const ang = (Math.atan2(fy, fx) * 180) / Math.PI;
  const hcX = hx + fx * headW * 0.15, hcY = hy + fy * headW * 0.15;
  const eye = (side: number) => [hcX + fx * headW * 0.28 - fy * headW * 0.32 * side, hcY + fy * headW * 0.28 + fx * headW * 0.32 * side] as P;
  const tip: P = [hcX + fx * headW * 0.95, hcY + fy * headW * 0.95];
  const tongueEnd: P = [tip[0] + fx * headW * 0.55, tip[1] + fy * headW * 0.55];
  const fork = (side: number): P => [tongueEnd[0] + fx * headW * 0.22 - fy * headW * 0.18 * side, tongueEnd[1] + fy * headW * 0.22 + fx * headW * 0.18 * side];
  return (
    <G>
      {/* shadow */}
      <G opacity={0.2} translateX={c * 0.06} translateY={c * 0.07}>
        {segs.map(({ p, q, t, i }) => <Line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#1F1A16" strokeWidth={width(t)} strokeLinecap="round" />)}
      </G>
      {/* outline, body, scale bands, belly shine */}
      {segs.map(({ p, q, t, i }) => <Line key={'o' + i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={skin.dark} strokeWidth={width(t) + c * 0.03} strokeLinecap="round" />)}
      {segs.map(({ p, q, t, i }) => <Line key={'b' + i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={skin.body} strokeWidth={width(t)} strokeLinecap="round" />)}
      {segs.filter(s => s.i % 4 === 1 && s.t > 0.06).map(({ p, q, t, i }) => <Line key={'d' + i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={skin.dark} strokeOpacity={0.75} strokeWidth={width(t) * 0.7} strokeLinecap="round" />)}
      {segs.filter(s => s.i % 4 === 3 && s.t > 0.06).map(({ p, q, t, i }) => <Circle key={'s' + i} cx={(p[0] + q[0]) / 2} cy={(p[1] + q[1]) / 2} r={width(t) * 0.16} fill={skin.belly} opacity={0.9} />)}
      {segs.map(({ p, q, t, i }) => <Line key={'h' + i} x1={p[0] - width(t) * 0.18} y1={p[1] - width(t) * 0.22} x2={q[0] - width(t) * 0.18} y2={q[1] - width(t) * 0.22} stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={width(t) * 0.18} strokeLinecap="round" />)}
      {/* tongue */}
      <Path d={`M${tip[0]} ${tip[1]}L${tongueEnd[0]} ${tongueEnd[1]}M${tongueEnd[0]} ${tongueEnd[1]}L${fork(1)[0]} ${fork(1)[1]}M${tongueEnd[0]} ${tongueEnd[1]}L${fork(-1)[0]} ${fork(-1)[1]}`} stroke="#D2263A" strokeWidth={c * 0.035} strokeLinecap="round" fill="none" />
      {/* head */}
      <Ellipse cx={hcX} cy={hcY} rx={headW * 0.95} ry={headW * 0.72} rotation={ang} originX={hcX} originY={hcY} fill={skin.dark} />
      <Ellipse cx={hcX} cy={hcY} rx={headW * 0.86} ry={headW * 0.63} rotation={ang} originX={hcX} originY={hcY} fill={skin.body} />
      <Ellipse cx={hcX - fx * headW * 0.15} cy={hcY - fy * headW * 0.15} rx={headW * 0.4} ry={headW * 0.25} rotation={ang} originX={hcX - fx * headW * 0.15} originY={hcY - fy * headW * 0.15} fill={skin.dark} opacity={0.45} />
      {[1, -1].map(sd => {
        const [ex, ey] = eye(sd);
        return (
          <G key={sd}>
            <Circle cx={ex} cy={ey} r={headW * 0.2} fill="#FFFBEA" stroke={skin.dark} strokeWidth={c * 0.012} />
            <Ellipse cx={ex + fx * headW * 0.04} cy={ey + fy * headW * 0.04} rx={headW * 0.06} ry={headW * 0.14} rotation={ang} originX={ex} originY={ey} fill="#111" />
            <Circle cx={ex - headW * 0.05} cy={ey - headW * 0.06} r={headW * 0.04} fill="#FFF" />
          </G>
        );
      })}
      {[1, -1].map(sd => <Circle key={'n' + sd} cx={tip[0] - fx * headW * 0.2 - fy * headW * 0.12 * sd} cy={tip[1] - fy * headW * 0.2 + fx * headW * 0.12 * sd} r={headW * 0.045} fill={skin.dark} />)}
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
      {Object.entries(SNAKES).map(([a, b], i) => <Snake key={a} head={center(+a)} tail={center(+b)} c={c} skin={SKINS[i % SKINS.length]} seed={+a} />)}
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
