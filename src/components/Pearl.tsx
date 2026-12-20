// Pearl backdrop: a blush base with soft, overlapping sheens (white, pink, lavender, a breath of mint
// and peach) like the inside of a shell. Drawn once, stretched to the screen.
import { StyleSheet } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Rect, Stop } from 'react-native-svg';

const SHEENS: [id: string, cx: number, cy: number, rx: number, ry: number, color: string, alpha: number][] = [
  ['s1', 18, 8, 70, 34, '#FFFFFF', 0.95],
  ['s2', 92, 30, 48, 30, '#EFE6F6', 0.55],
  ['s3', 8, 52, 46, 26, '#FCEBEE', 0.6],
  ['s4', 70, 62, 52, 22, '#E3EEE9', 0.45],
  ['s5', 40, 88, 70, 26, '#E8DDEF', 0.45],
  ['s6', 96, 92, 40, 20, '#FCE7D8', 0.5],
  ['s7', 50, 40, 30, 14, '#FFFFFF', 0.55],
];

export function PearlBackdrop({ base = ['#FFFDFC', '#FAF4F3', '#F5ECEA'] }: { base?: readonly string[] }) {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" pointerEvents="none">
      <Defs>
        <RadialGradient id="base" cx="30%" cy="15%" r="110%">
          {base.map((c, i) => <Stop key={i} offset={String(i / Math.max(1, base.length - 1))} stopColor={c} />)}
        </RadialGradient>
        {SHEENS.map(([id, , , , , color, a]) => (
          <RadialGradient key={id} id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={a} />
            <Stop offset="0.55" stopColor={color} stopOpacity={a * 0.35} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        ))}
      </Defs>
      <Rect x={0} y={0} width={100} height={100} fill="url(#base)" />
      {SHEENS.map(([id, cx, cy, rx, ry]) => <Ellipse key={id} cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id})`} />)}
    </Svg>
  );
}
