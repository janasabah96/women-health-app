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
  const torso = shape([...sideA, ...sideB.slice().reverse()]);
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
    const parts = [seg(shp, el, male ? 6.2 : 5.2, skin, key + 'u'), seg(el, hd, male ? 5.2 : 4.4, skin, key + 'f')];
    // sleeves: a T-shirt for him, a tank top strap edge for her
    if (male) parts.push(seg(shp, lerp(shp, el, 0.55), 7.6, far ? c.topFar : c.top, key + 's'));
    parts.push(<Circle key={key + 'h'} cx={hd[0]} cy={hd[1]} r={male ? 3 : 2.6} fill={skin} />);
    return parts;
  };
  const leg = (hp: Pt, kn: Pt, ft: Pt, far: boolean, key: string) => {
    const legs = far ? c.legsFar : c.legs;
    const skin = far ? c.skinFar : c.skin;
    return [
      // shins: leggings for her, bare under shorts for him
      seg(kn, ft, male ? 6.6 : 6, male ? skin : legs, key + 's'),
      seg(hp, kn, male ? 8.6 : 8.4, legs, key + 't'),
      male ? seg(lerp(hp, kn, 0.78), kn, 7.2, skin, key + 'k') : null,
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

  // hair: a ponytail for her, short for him, on the back of the head
  const back: Pt = upright ? (front ? [0, -1] : [-1, 0]) : unit(sub(p.neck, p.head));
  const crown = unit(sub(p.head, p.neck));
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
        <Path d={torso} fill={c.top} stroke={c.top} strokeWidth={2.2} strokeLinejoin="round" />
        {!male ? <Path d={torso} fill="none" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={0.8} /> : null}
        <Path d={hipPatch} fill={c.legs} stroke={c.legs} strokeWidth={1.6} strokeLinejoin="round" />
        {leg(hipR, p.kR, p.fR, false, 'ln')}
        {ex.gear === 'bar' && Math.abs(p.hL[0] - p.hR[0]) <= 10 ? gear : null}
        {arm(shR, p.eR, p.hR, false, 'an')}
        {ex.gear === 'db' || (ex.gear === 'bar' && Math.abs(p.hL[0] - p.hR[0]) > 10) ? gear : null}
        <Circle cx={p.head[0]} cy={p.head[1]} r={7} fill={c.skin} />
        {hair}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  figure: { backgroundColor: '#FBF6F5', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(198,175,198,0.45)' },
});
