// The exercise picture: a filled, dressed figure (skin, sports clothes, hair, shoes) that moves
// smoothly between the exercise's two poses, holding dumbbells or a barbell when the move uses them.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import type { Exercise, Pose } from './exercises';
import { K } from './theme';

type Pt = [number, number];
const KEYS: (keyof Pose)[] = ['head', 'neck', 'hip', 'eL', 'hL', 'eR', 'hR', 'kL', 'fL', 'kR', 'fR'];

const lerp = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const add = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
const len = (v: Pt) => Math.hypot(v[0], v[1]) || 1;
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const unit = (v: Pt): Pt => { const l = len(v); return [v[0] / l, v[1] / l]; };
const perp = (v: Pt): Pt => [-v[1], v[0]];

const P2 = (q: Pt) => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`;
const LIGHT: Pt = [-0.6, -0.8]; // light comes from the top left

/** a closed shape through the points with smooth (Catmull-Rom) curves */
function smoothClosed(pts: Pt[]) {
  const n = pts.length;
  let d = `M${P2(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${P2(c1)} ${P2(c2)} ${P2(p2)}`;
  }
  return d + 'Z';
}

/** a body part with real contours: wide at one joint, a muscle belly in the middle, narrower at the other */
function limbPath(a: Pt, b: Pt, wa: number, wm: number, wb: number, bulgeAt = 0.4) {
  const u = unit(sub(b, a)), n = perp(u);
  const m = lerp(a, b, bulgeAt);
  const pts: Pt[] = [add(a, n, wa / 2), add(m, n, wm / 2), add(b, n, wb / 2), add(b, u, wb * 0.35), add(b, n, -wb / 2), add(m, n, -wm / 2), add(a, n, -wa / 2), add(a, u, -wa * 0.35)];
  return smoothClosed(pts);
}

function shade(hex: string, k: number) {
  const v = parseInt(hex.slice(1), 16);
  const ch = (x: number) => Math.max(0, Math.min(255, Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k)));
  return `#${[(v >> 16) & 255, (v >> 8) & 255, v & 255].map(x => ch(x).toString(16).padStart(2, '0')).join('')}`;
}

function blend(a: Pose, b: Pose, k: number): Pose {
  const out = {} as Pose;
  for (const key of KEYS) (out as any)[key] = lerp(a[key] as Pt, b[key] as Pt, k);
  if (a.mid || b.mid) out.mid = lerp((a.mid ?? lerp(a.neck, a.hip, 0.5)) as Pt, (b.mid ?? lerp(b.neck, b.hip, 0.5)) as Pt, k);
  return out;
}

/** seen from the front (both shoulders show) or from the side */
function isFront(p: Pose) {
  return Math.abs(p.neck[0] - p.hip[0]) < 3 && p.eL[0] < p.neck[0] - 4 && p.eR[0] > p.neck[0] + 4 && p.kL[0] < p.kR[0];
}

const LOOK = {
  f: { skin: '#F2CBB0', skinFar: '#DDB094', top: '#9C93B5', topFar: '#B3A9CA', legs: '#5E557A', legsFar: '#7A7096', hair: '#4A3540', shoe: '#FFFFFF' },
  m: { skin: '#E6B896', skinFar: '#CDA083', top: '#746A8F', topFar: '#8E84A8', legs: '#3F3650', legsFar: '#574D69', hair: '#2E2530', shoe: '#FFFFFF' },
};

const PERIOD = 1700; // ms for a whole rep

export function ExerciseFigure({ ex, size = 120, still, sex = 'f', label }: { ex: Exercise; size?: number; still?: boolean; sex?: 'f' | 'm'; label?: string }) {
  const [k, setK] = useState(0);
  useEffect(() => {
    if (still) { setK(0); return; }
    const t0 = Date.now();
    // ease in and out, pausing a moment at each end like a real rep
    const id = setInterval(() => {
      const ph = ((Date.now() - t0) % PERIOD) / PERIOD;
      setK(Math.min(1, Math.max(0, (1 - Math.cos(ph * 2 * Math.PI)) / 2 * 1.15 - 0.075)));
    }, 40);
    return () => clearInterval(id);
  }, [still]);

  const front = useMemo(() => isFront(ex.poses[0]), [ex]);
  const p = blend(ex.poses[0], ex.poses[1], k);
  const c = LOOK[sex];
  const male = sex === 'm';

  // torso: a body shape built around the neck → hip line
  const axis = sub(p.hip, p.neck);
  const n = unit(perp(axis));
  const W = front
    ? (male ? [12.5, 11.5, 9.5, 9.5] : [10.5, 10, 7.5, 10.5])
    : (male ? [6.5, 7.5, 6.5, 6.5] : [5.5, 7.5, 5.2, 7]);
  const at = (t: number) => (p.mid && t > 0 && t < 1
    ? (t < 0.5 ? lerp(p.neck, p.mid, t * 2) : lerp(p.mid, p.hip, (t - 0.5) * 2))
    : lerp(p.neck, p.hip, t));
  const ts = [0.08, 0.32, 0.62, 0.96];
  const sideA = ts.map((t, i) => add(at(t), n, W[i]));
  const sideB = ts.map((t, i) => add(at(t), n, -W[i]));
  const shape = (pts: Pt[]) => `M${pts.map(q => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L')} Z`;
  const torso = smoothClosed([add(at(0.0), unit(axis), -1.2), ...sideA, add(at(1), unit(axis), 1.5), ...sideB.slice().reverse()]);
  const tsLow = [0.72, 0.96];
  const hipPatch = shape([add(at(tsLow[0]), n, W[2] + 0.6), add(at(tsLow[1]), n, W[3] + 0.6), add(at(tsLow[1]), n, -W[3] - 0.6), add(at(tsLow[0]), n, -W[2] - 0.6)]);

  // shoulders: apart when seen from the front, together from the side
  const sh = add(p.neck, unit(axis), 3);
  const shL: Pt = front ? [sh[0] - (W[0] - 2), sh[1]] : sh;
  const shR: Pt = front ? [sh[0] + (W[0] - 2), sh[1]] : sh;
  const hipL: Pt = front ? [p.hip[0] - W[3] * 0.45, p.hip[1]] : p.hip;
  const hipR: Pt = front ? [p.hip[0] + W[3] * 0.45, p.hip[1]] : p.hip;

  const seg = (a: Pt, b: Pt, w: number, col: string, key: string) => (
    <Line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col} strokeWidth={w} strokeLinecap="round" />
  );
  /** a shaded limb: outline, colour, a soft shadow on the far side and a sheen toward the light */
  /** the outline of a part, drawn under all the parts of a limb so the joints join without seams */
  const rim = (a: Pt, b: Pt, wa: number, wm: number, wb: number, col: string, key: string, bulgeAt = 0.4) => (
    <Path key={key} d={limbPath(a, b, wa, wm, wb, bulgeAt)} fill={shade(col, -0.3)} stroke={shade(col, -0.3)} strokeWidth={1.1} strokeLinejoin="round" />
  );
  const part = (a: Pt, b: Pt, wa: number, wm: number, wb: number, col: string, key: string, bulgeAt = 0.4) => {
    const u = unit(sub(b, a));
    let n = perp(u);
    if (n[0] * LIGHT[0] + n[1] * LIGHT[1] < 0) n = [-n[0], -n[1]];
    const d = limbPath(a, b, wa, wm, wb, bulgeAt);
    const w = Math.min(wa, wb);
    return (
      <G key={key}>
        <Path d={d} fill={col} />
        <Line x1={add(lerp(a, b, 0.12), n, -wm * 0.28)[0]} y1={add(lerp(a, b, 0.12), n, -wm * 0.28)[1]} x2={add(lerp(a, b, 0.85), n, -w * 0.25)[0]} y2={add(lerp(a, b, 0.85), n, -w * 0.25)[1]} stroke={shade(col, -0.22)} strokeOpacity={0.55} strokeWidth={wm * 0.26} strokeLinecap="round" />
        <Line x1={add(lerp(a, b, 0.15), n, wm * 0.2)[0]} y1={add(lerp(a, b, 0.15), n, wm * 0.2)[1]} x2={add(lerp(a, b, 0.7), n, wm * 0.2)[0]} y2={add(lerp(a, b, 0.7), n, wm * 0.2)[1]} stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={wm * 0.16} strokeLinecap="round" />
      </G>
    );
  };

  // which way the body faces: upright side views face right, lying bodies face away from the floor
  const upright = p.neck[1] < p.hip[1] - 15;
  const fwd: Pt = upright ? [1, 0] : unit(add(unit(sub(p.hip, p.head)), [0, 0.8]));
  const shoe = (knee: Pt, foot: Pt, col: string, key: string) => {
    const shin = unit(sub(foot, knee));
    let toe = perp(shin);
    if (toe[0] * fwd[0] + toe[1] * fwd[1] < 0) toe = [-toe[0], -toe[1]];
    if (front && upright) toe = [0, 0.4];
    const ctr = add(add(foot, toe, 2.6), shin, -0.5);
    const ang = Math.atan2(toe[1], toe[0]) * 180 / Math.PI;
    return (
      <G key={key} rotation={ang} origin={`${ctr[0]}, ${ctr[1]}`}>
        <Ellipse cx={ctr[0]} cy={ctr[1]} rx={front && upright ? 3.6 : 5.2} ry={2.9} fill={col} stroke="#C9BFD4" strokeWidth={0.8} />
        <Rect x={ctr[0] - (front && upright ? 3.6 : 5.2)} y={ctr[1] + 1.4} width={front && upright ? 7.2 : 10.4} height={1.5} rx={0.7} fill="#B9AFC8" />
      </G>
    );
  };

  const arm = (shp: Pt, el: Pt, hd: Pt, far: boolean, key: string) => {
    const skin = far ? c.skinFar : c.skin;
    // upper arm with the biceps/shoulder, then the forearm tapering to the wrist
    const wrist = lerp(el, hd, 0.86);
    const U = [shp, el, male ? 7.4 : 6, male ? 7.2 : 5.6, male ? 5 : 4.2] as const;
    const Fo = [el, wrist, male ? 5.2 : 4.4, male ? 5.6 : 4.6, male ? 3.4 : 2.8] as const;
    const parts = [
      rim(...U, skin, key + 'ru', 0.35), rim(...Fo, skin, key + 'rf', 0.3),
      part(...U, skin, key + 'u', 0.35),
      part(...Fo, skin, key + 'f', 0.3),
    ];
    // sleeves: a T-shirt for him; for her the tank top leaves the shoulder bare
    if (male) parts.push(part(shp, lerp(shp, el, 0.48), 9, 8.8, 8, far ? c.topFar : c.top, key + 's', 0.5));
    // the hand: a small closed fist
    const u = unit(sub(hd, el));
    parts.push(<Ellipse key={key + 'h'} cx={add(hd, u, -0.4)[0]} cy={add(hd, u, -0.4)[1]} rx={male ? 3.1 : 2.7} ry={male ? 2.5 : 2.2} rotation={Math.atan2(u[1], u[0]) * 180 / Math.PI} origin={`${hd[0]}, ${hd[1]}`} fill={skin} stroke={shade(skin, -0.25)} strokeWidth={0.5} />);
    return parts;
  };
  const leg = (hp: Pt, kn: Pt, ft: Pt, far: boolean, key: string) => {
    const legs = far ? c.legsFar : c.legs;
    const skin = far ? c.skinFar : c.skin;
    const ankle = lerp(kn, ft, 0.9);
    const lower = male ? skin : legs;
    const S = [kn, ankle, male ? 7 : 6.4, male ? 7.6 : 7, male ? 3.8 : 3.4] as const;
    const T = [hp, kn, male ? 10.4 : 10.6, 9.6, male ? 6.8 : 6.4] as const;
    return [
      rim(...S, lower, key + 'rs', 0.3), rim(...T, male ? skin : legs, key + 'rt', 0.35),
      // calf (a muscle bulge high on the shin) — leggings for her, bare under shorts for him
      part(...S, lower, key + 's', 0.3),
      // thigh: wide at the hip, narrowing to the knee; his shorts cover the top of it
      part(...T, male ? skin : legs, key + 't', 0.35),
      male ? part(hp, lerp(hp, kn, 0.6), 11, 10.2, 9, legs, key + 'sh', 0.5) : null,
      shoe(kn, ft, c.shoe, key + 'shoe'),
    ];
  };

  // equipment in the hands
  const gear: ReactNode[] = [];
  if (ex.gear === 'db') {
    for (const [e, h, key] of [[p.eL, p.hL, 'dl'], [p.eR, p.hR, 'dr']] as [Pt, Pt, string][]) {
      const along = unit(perp(sub(h, e)));
      const a = add(h, along, -5), b = add(h, along, 5);
      gear.push(seg(a, b, 1.8, '#6F6680', key + 'b'), seg(add(h, along, -5.5), add(h, along, -3.2), 4.6, '#4A4258', key + '1'), seg(add(h, along, 3.2), add(h, along, 5.5), 4.6, '#4A4258', key + '2'));
    }
  } else if (ex.gear === 'bar') {
    const apart = Math.abs(p.hL[0] - p.hR[0]) > 10;
    if (apart) {
      const y = (p.hL[1] + p.hR[1]) / 2, x1 = Math.min(p.hL[0], p.hR[0]) - 13, x2 = Math.max(p.hL[0], p.hR[0]) + 13;
      if (ex.prop === 'seat') gear.push(<Line key="cable" x1={50} y1={0} x2={50} y2={y} stroke="#8E84A8" strokeWidth={0.9} />);
      gear.push(<Line key="bar" x1={x1} y1={y} x2={x2} y2={y} stroke="#6F6680" strokeWidth={2} strokeLinecap="round" />);
      if (ex.prop !== 'seat') for (const x of [x1 + 2, x2 - 5]) gear.push(<Rect key={'pl' + x} x={x} y={y - 8} width={3.2} height={16} rx={1.2} fill="#4A4258" />);
    } else {
      const h = lerp(p.hL, p.hR, 0.5);
      gear.push(<Circle key="plate" cx={h[0]} cy={h[1]} r={9} fill="#4A4258" stroke="#2F2938" strokeWidth={1} />,
        <Circle key="plate2" cx={h[0]} cy={h[1]} r={5.5} fill="none" stroke="#6F6680" strokeWidth={1.2} />,
        <Circle key="hub" cx={h[0]} cy={h[1]} r={1.8} fill="#C9BFD4" />);
    }
  }

  const crown = unit(sub(p.head, p.neck));
  // the head: a slightly long oval with a jaw, an ear, and the face turned the way the body faces
  const crownAng = Math.atan2(crown[1], crown[0]) * 180 / Math.PI;
  const headShape = (
    <G>
      <Ellipse cx={p.head[0]} cy={p.head[1]} rx={6.6} ry={7.6} rotation={crownAng + 90} origin={`${p.head[0]}, ${p.head[1]}`} fill={c.skin} stroke={shade(c.skin, -0.25)} strokeWidth={0.55} />
      <Ellipse cx={add(p.head, crown, 1.5)[0] - 1.6} cy={add(p.head, crown, 1.5)[1] - 1.6} rx={2.4} ry={1.6} fill="#FFFFFF" opacity={0.22} />
    </G>
  );
  // which way the face looks: forward when standing side-on, up when lying on the back, down when face-down
  const faceUp: Pt = (() => { let f = perp(crown); if (upright) return front ? [0, 0] : [1, 0]; if (f[1] > 0) f = [-f[0], -f[1]]; return p.hip[1] < p.neck[1] - 4 ? [-f[0], -f[1]] : f; })();
  // the ponytail hangs behind the head when standing, and falls to the floor when lying down
  const back: Pt = upright ? (front ? [0, -1] : [-1, 0]) : unit(add([-faceUp[0], -faceUp[1]], [0, 0.7]));
  const face = front && upright ? (
    <G>
      <Circle cx={p.head[0] - 2.3} cy={p.head[1] + 0.2} r={0.75} fill="#2E2530" />
      <Circle cx={p.head[0] + 2.3} cy={p.head[1] + 0.2} r={0.75} fill="#2E2530" />
      <Path d={`M${p.head[0] - 1.6} ${p.head[1] + 3.4} Q${p.head[0]} ${p.head[1] + 4.6} ${p.head[0] + 1.6} ${p.head[1] + 3.4}`} stroke="#B5606A" strokeWidth={0.7} fill="none" strokeLinecap="round" />
      <Circle cx={p.head[0] - 3.4} cy={p.head[1] + 2.3} r={1.2} fill="#F29A9A" opacity={0.35} />
      <Circle cx={p.head[0] + 3.4} cy={p.head[1] + 2.3} r={1.2} fill="#F29A9A" opacity={0.35} />
    </G>
  ) : (
    <G>
      <Circle cx={add(add(p.head, faceUp, 3.6), crown, 1)[0]} cy={add(add(p.head, faceUp, 3.6), crown, 1)[1]} r={0.8} fill="#2E2530" />
      <Path d={`M${P2(add(add(p.head, faceUp, 6.2), crown, 0.4))} L${P2(add(add(p.head, faceUp, 7.6), crown, -1))} L${P2(add(add(p.head, faceUp, 6.3), crown, -1.8))}`} fill={c.skin} stroke={shade(c.skin, -0.25)} strokeWidth={0.5} strokeLinejoin="round" />
      <Path d={`M${P2(add(add(p.head, faceUp, 5.2), crown, -3.4))} L${P2(add(add(p.head, faceUp, 3.4), crown, -3.6))}`} stroke="#B5606A" strokeWidth={0.6} strokeLinecap="round" />
      <Ellipse cx={add(p.head, faceUp, -0.6)[0]} cy={add(p.head, faceUp, -0.6)[1]} rx={1.3} ry={1.9} rotation={crownAng + 90} origin={`${add(p.head, faceUp, -0.6)[0]}, ${add(p.head, faceUp, -0.6)[1]}`} fill={shade(c.skin, -0.12)} />
    </G>
  );

  // hair: a ponytail for her, short for him, on the back of the head
  const hair = male
    ? <Path d={`M${p.head[0] - 7.2} ${p.head[1]} A7.2 7.2 0 0 1 ${p.head[0] + 7.2} ${p.head[1]}`} fill={c.hair} rotation={Math.atan2(crown[1], crown[0]) * 180 / Math.PI + 90} origin={`${p.head[0]}, ${p.head[1]}`} />
    : (
      <G>
        <Path d={`M${p.head[0] - 7} ${p.head[1] + 0.5} A7 7 0 0 1 ${p.head[0] + 7} ${p.head[1] + 0.5}`} fill={c.hair} rotation={Math.atan2(crown[1], crown[0]) * 180 / Math.PI + 90} origin={`${p.head[0]}, ${p.head[1]}`} />
        {front && upright
          ? <Circle cx={p.head[0]} cy={p.head[1] - 7.5} r={3.6} fill={c.hair} />
          : <Path d={`M${add(p.head, back, 5)[0]} ${add(p.head, back, 5)[1]} Q${add(add(p.head, back, 11), [0, 1], 4)[0]} ${add(add(p.head, back, 11), [0, 1], 4)[1]} ${add(add(p.head, back, 9), [0, 1], 10)[0]} ${add(add(p.head, back, 9), [0, 1], 10)[1]}`} stroke={c.hair} strokeWidth={4} strokeLinecap="round" fill="none" />}
      </G>
    );

  return (
    <View style={[styles.figure, { width: size, height: size, borderRadius: size * 0.22 }]} accessibilityLabel={label ?? ex.name.ar} accessible>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id="floor" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#E8D0D0" />
            <Stop offset="1" stopColor="#D6C0CC" />
          </LinearGradient>
          <LinearGradient id="mat" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#C6AFC6" />
            <Stop offset="1" stopColor="#9C93B5" />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={95} width={100} height={5} fill="url(#floor)" />
        {ex.tags.includes('floor') ? <Rect x={4} y={93.5} width={92} height={2.4} rx={1.2} fill="url(#mat)" opacity={0.85} /> : null}
        <Ellipse cx={p.hip[0]} cy={96} rx={upright ? 16 : 30} ry={1.6} fill="#9C93B5" opacity={0.25} />
        {ex.prop === 'chair' ? <Path d="M14 62h22M18 62v33M33 62v33M14 62V40" stroke={K.lilacDeep} strokeWidth={4} strokeLinecap="round" fill="none" /> : null}
        {ex.prop === 'wall' ? <Rect x={83} y={4} width={8} height={91} rx={2} fill={K.lilacDeep} /> : null}
        {ex.prop === 'bench' ? <G><Rect x={8} y={71} width={52} height={5} rx={2} fill="#8E84A8" /><Rect x={14} y={76} width={3} height={19} fill="#6F6680" /><Rect x={50} y={76} width={3} height={19} fill="#6F6680" /></G> : null}
        {ex.prop === 'seat' ? <G><Rect x={34} y={67} width={32} height={5} rx={2} fill="#8E84A8" /><Rect x={48} y={72} width={4} height={23} fill="#6F6680" /></G> : null}

        {/* far side first, then the body, then the near side */}
        {leg(hipL, p.kL, p.fL, true, 'lf')}
        {arm(shL, p.eL, p.hL, true, 'af')}
        <Line x1={p.neck[0]} y1={p.neck[1]} x2={lerp(p.neck, p.head, 0.6)[0]} y2={lerp(p.neck, p.head, 0.6)[1]} stroke={c.skin} strokeWidth={male ? 5.4 : 4.4} strokeLinecap="round" />
        <Path d={torso} fill={c.top} stroke={shade(c.top, -0.3)} strokeWidth={0.7} strokeLinejoin="round" />
        {/* the torso's roundness: shade down the back, light down the front */}
        <Path d={`M${P2(add(at(0.15), n, -W[1] * 0.55))} L${P2(add(at(0.85), n, -W[2] * 0.55))}`} stroke={shade(c.top, -0.25)} strokeOpacity={0.6} strokeWidth={W[1] * 0.45} strokeLinecap="round" />
        <Path d={`M${P2(add(at(0.18), n, W[1] * 0.45))} L${P2(add(at(0.7), n, W[2] * 0.4))}`} stroke="#FFFFFF" strokeOpacity={0.22} strokeWidth={W[1] * 0.3} strokeLinecap="round" />
        {!male ? <Path d={`M${P2(add(at(0.5), n, W[2]))} Q${P2(at(0.56))} ${P2(add(at(0.5), n, -W[2]))}`} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={0.7} fill="none" /> : null}
        <Path d={hipPatch} fill={c.legs} stroke={shade(c.legs, -0.3)} strokeWidth={0.7} strokeLinejoin="round" />
        <Path d={`M${P2(add(at(0.74), n, W[2] + 0.4))} L${P2(add(at(0.74), n, -W[2] - 0.4))}`} stroke={shade(c.legs, 0.25)} strokeWidth={1.3} />
        {leg(hipR, p.kR, p.fR, false, 'ln')}
        {ex.gear === 'bar' && Math.abs(p.hL[0] - p.hR[0]) <= 10 ? gear : null}
        {arm(shR, p.eR, p.hR, false, 'an')}
        {ex.gear === 'db' || (ex.gear === 'bar' && Math.abs(p.hL[0] - p.hR[0]) > 10) ? gear : null}
        {headShape}
        {hair}
        {face}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  figure: { backgroundColor: '#FBF6F5', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(198,175,198,0.45)' },
});
