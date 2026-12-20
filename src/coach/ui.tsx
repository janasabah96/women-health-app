// Building blocks for the coach screens: page frame with the lilac → vanilla background and its tab bar,
// the animated exercise figure, progress bars and stat tiles.
import { Href } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { ICON, Page, type Tab } from '../components/ui';
import { MAX_WIDTH } from '../lib/layout';
import { F } from '../lib/theme';
import { tr } from '../lib/i18n';
import type { Exercise, Pose } from './exercises';
import { COACH_BG, K } from './theme';

export const CICON = {
  dumbbell: 'M6 8v8M3 10v4M18 8v8M21 10v4M6 12h12',
  people: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.8c1.8.7 3 2.4 3.5 5.2',
  coach: 'M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8zM18.5 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9zM5.5 15l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6L3.2 17.3l1.6-.7z',
  foot: 'M8 3c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM6 15h4v2a2 2 0 0 1-4 0zM16 7c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM14 19h4v1a2 2 0 0 1-4 0z',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  image: 'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4M15 9.5a1 1 0 1 0 0-.01',
  send: 'M4 12l16-8-6 16-2-6z',
  water: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  dice: 'M5 5h14v14H5zM9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01',
  cards: 'M7 4h9a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM10 9l2 3-2 3M14 9l-2 3 2 3',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  play: 'M8 5l11 7-11 7z',
  refresh: 'M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6',
};

export const COACH_TABS: Tab[] = [
  { key: 'plan', href: '/coach/plan' as Href, label: 'خطتي', en: 'My plan', icon: ICON.food },
  { key: 'workouts', href: '/coach/workouts' as Href, label: 'تماريني', en: 'Workouts', icon: CICON.dumbbell },
  { key: 'buddy', href: '/coach/buddy' as Href, label: 'رفيقتي', en: 'Buddy', icon: CICON.people },
  { key: 'trainer', href: '/coach/trainer' as Href, label: 'مدربي', en: 'Coach', icon: CICON.coach },
  { key: 'me', href: '/coach/me' as Href, label: 'ملفي', en: 'Profile', icon: ICON.user },
];

export function CoachPage(props: { title: string; active?: string; back?: Href; right?: ReactNode; children: ReactNode; width?: keyof typeof MAX_WIDTH; scroll?: boolean; overlay?: ReactNode }) {
  const { active, ...rest } = props;
  return <Page {...rest} bg={COACH_BG} tabs={active ? COACH_TABS : undefined} active={active} />;
}

/** stick figure drawn from a pose, alternating between the exercise's start and end */
export function ExerciseFigure({ ex, size = 120, still }: { ex: Exercise; size?: number; still?: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (still) return;
    const id = setInterval(() => setI(x => 1 - x), 900);
    return () => clearInterval(id);
  }, [still]);
  const p: Pose = ex.poses[i];
  const L = (a: [number, number], b: [number, number], w = 5) => <Line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={K.ink} strokeWidth={w} strokeLinecap="round" />;
  const torso = p.mid ? `M${p.neck[0]} ${p.neck[1]} Q${p.mid[0]} ${p.mid[1]} ${p.hip[0]} ${p.hip[1]}` : `M${p.neck[0]} ${p.neck[1]} L${p.hip[0]} ${p.hip[1]}`;
  return (
    <View style={[styles.figure, { width: size, height: size, borderRadius: size * 0.22 }]} accessibilityLabel={ex.name.ar} accessible>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Rect x={0} y={95} width={100} height={5} fill={K.vanillaDeep} />
        {ex.prop === 'chair' ? <Path d="M14 62h22M18 62v33M33 62v33M14 62V40" stroke={K.lilacDeep} strokeWidth={4} strokeLinecap="round" fill="none" /> : null}
        {ex.prop === 'wall' ? <Rect x={83} y={4} width={8} height={91} rx={2} fill={K.lilacDeep} /> : null}
        {/* far limbs lighter, near limbs darker */}
        <Line x1={p.neck[0]} y1={p.neck[1] + 3} x2={p.eL[0]} y2={p.eL[1]} stroke={K.lilacDeep} strokeWidth={5} strokeLinecap="round" />
        <Line x1={p.eL[0]} y1={p.eL[1]} x2={p.hL[0]} y2={p.hL[1]} stroke={K.lilacDeep} strokeWidth={5} strokeLinecap="round" />
        <Line x1={p.hip[0]} y1={p.hip[1]} x2={p.kL[0]} y2={p.kL[1]} stroke={K.lilacDeep} strokeWidth={6} strokeLinecap="round" />
        <Line x1={p.kL[0]} y1={p.kL[1]} x2={p.fL[0]} y2={p.fL[1]} stroke={K.lilacDeep} strokeWidth={6} strokeLinecap="round" />
        <Path d={torso} stroke={K.ink} strokeWidth={7} strokeLinecap="round" fill="none" />
        {L(p.hip, p.kR, 6)}
        {L(p.kR, p.fR, 6)}
        <Line x1={p.neck[0]} y1={p.neck[1] + 3} x2={p.eR[0]} y2={p.eR[1]} stroke={K.ink} strokeWidth={5} strokeLinecap="round" />
        {L(p.eR, p.hR)}
        <Circle cx={p.head[0]} cy={p.head[1]} r={7} fill={K.butter} stroke={K.ink} strokeWidth={2.5} />
      </Svg>
    </View>
  );
}

/** a game she hasn't walked enough for yet */
export function Locked({ need, steps, title }: { need: number; steps: number; title: string }) {
  return (
    <CoachPage title={title} back={'/coach/buddy' as Href}>
      <View style={[cs.card, { alignItems: 'center', gap: 12 }]}>
        <Text style={{ fontSize: 48 }}>🔒</Text>
        <Text style={[cs.h, { textAlign: 'center' }]}>{tr(`تنفتح من توصلين ${need.toLocaleString()} خطوة اليوم`, `Opens when you reach ${need.toLocaleString()} steps today`)}</Text>
        <View style={{ alignSelf: 'stretch' }}><Bar value={steps} max={need} color={K.butter} /></View>
        <Text style={cs.p}>{tr(`باقيلج ${(need - steps).toLocaleString()} خطوة، يلا تمشي! 👟`, `${(need - steps).toLocaleString()} steps to go, let’s walk! 👟`)}</Text>
      </View>
    </CoachPage>
  );
}

export function Bar({ value, max, color = K.indigo, height = 10 }: { value: number; max: number; color?: string; height?: number }) {
  const pct = Math.max(0, Math.min(1, max ? value / max : 0));
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: 'rgba(116,106,143,0.14)', overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max, now: Math.round(value) }}>
      <View style={{ width: `${pct * 100}%`, height: '100%', borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
}

export function Stat({ label, value, sub, tone = K.white }: { label: string; value: string; sub?: string; tone?: string }) {
  return (
    <View style={[styles.stat, { backgroundColor: tone }]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
      {sub ? <Text style={styles.statSub}>{sub}</Text> : null}
    </View>
  );
}

export function Pill({ text, bg = K.vanilla, color = K.ink }: { text: string; bg?: string; color?: string }) {
  return <Text style={[styles.pill, { backgroundColor: bg, color }]}>{text}</Text>;
}

export const cs = StyleSheet.create({
  card: { borderRadius: 24, padding: 14, gap: 10, backgroundColor: 'rgba(255,255,255,0.82)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.95)' },
  h: { fontFamily: F.bodySemi, fontSize: 15.5, lineHeight: 24, color: K.ink },
  p: { fontFamily: F.body, fontSize: 13.5, lineHeight: 22, color: K.text },
  small: { fontFamily: F.body, fontSize: 12, lineHeight: 19, color: K.muted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});

const styles = StyleSheet.create({
  figure: { backgroundColor: K.lilacSoft, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  stat: { flex: 1, minWidth: 0, borderRadius: 20, padding: 12, gap: 2 },
  statLabel: { fontFamily: F.body, fontSize: 12, color: K.muted },
  statValue: { fontFamily: F.title, fontSize: 22, lineHeight: 32, color: K.ink },
  statSub: { fontFamily: F.body, fontSize: 11.5, lineHeight: 17, color: K.muted },
  pill: { alignSelf: 'flex-start', fontFamily: F.bodyMedium, fontSize: 12, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, overflow: 'hidden' },
});
