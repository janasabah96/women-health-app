import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { View, type ViewStyle } from 'react-native';
import { AVATARS, LIPS, type AvatarKind } from './avatarData';

type Eye = '' | 'eye_l' | 'eye_r' | 'eye_d';
type Lid = '' | 'eye_q' | 'eye_half' | 'eye_shut';
type Fit = 'contain' | 'face' | { cover: number }; // cover: how far down the picture to anchor (0 top .. 1 bottom)

interface Props {
  kind: AvatarKind;
  width: number;
  height: number;
  fit?: Fit;
  /** while her greeting plays: a function giving the clip's current time in seconds, and its language */
  speech?: { time: () => number; lang: string } | null;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Wiam's picture, alive: she blinks and glances around naturally, and her lips follow her voice while she talks. */
export function Avatar({ kind, width, height, fit = 'contain', speech, style, accessibilityLabel }: Props) {
  const A = AVATARS[kind];
  const [eye, setEye] = useState<Eye>('');
  const [lid, setLid] = useState<Lid>('');
  const [mouth, setMouth] = useState(0);
  const alive = useRef(true);

  // blinking: every few seconds, sometimes twice; a blink lasts about a fifth of a second
  useEffect(() => {
    alive.current = true;
    let t: ReturnType<typeof setTimeout>;
    const steps: [Lid, number][] = [['eye_q', 40], ['eye_half', 40], ['eye_shut', 70], ['eye_half', 45], ['eye_q', 45], ['', 0]];
    const blink = (twice: boolean) => {
      let i = 0;
      const next = () => {
        if (!alive.current) return;
        const [s, ms] = steps[i++];
        setLid(s);
        if (i < steps.length) t = setTimeout(next, ms);
        else if (twice) t = setTimeout(() => blink(false), 160);
        else t = setTimeout(() => blink(Math.random() < 0.18), rand(2200, 5600));
      };
      next();
    };
    t = setTimeout(() => blink(false), rand(900, 2400));
    return () => { alive.current = false; clearTimeout(t); };
  }, []);

  // glancing: mostly looking at her, now and then a short look aside or down
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const look = () => {
      const r = Math.random();
      const next: Eye = r < 0.5 ? '' : r < 0.68 ? 'eye_l' : r < 0.86 ? 'eye_r' : 'eye_d';
      setEye(next);
      t = setTimeout(look, next ? rand(500, 1400) : rand(1600, 4200));
    };
    t = setTimeout(look, rand(1200, 3000));
    return () => clearTimeout(t);
  }, []);

  // talking: lips follow the recording's loudness, frame by frame
  useEffect(() => {
    if (!speech) { setMouth(0); return; }
    const track = LIPS[speech.lang] ?? '';
    let raf = 0;
    const tick = () => {
      const i = Math.floor(speech.time() * 25);
      setMouth(Number(track[i] ?? 0) || 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); setMouth(0); };
  }, [speech]);

  // where the picture sits inside the box
  const box = fit === 'face' ? A.face : [0, 0, A.w, A.h];
  const bw = box[2] - box[0], bh = box[3] - box[1];
  const s = fit === 'contain' ? Math.min(width / bw, height / bh) : Math.max(width / bw, height / bh);
  const anchor = typeof fit === 'object' ? fit.cover : 0.5;
  const ox = (width - bw * s) / 2 - box[0] * s;
  const oy = (height - bh * s) * anchor - box[1] * s;
  const at = (b: readonly number[]) => ({ position: 'absolute' as const, left: ox + b[0] * s, top: oy + b[1] * s, width: (b[2] - b[0]) * s, height: (b[3] - b[1]) * s });

  // every frame stays loaded; only the one in use is shown, so nothing flickers
  const layer = (key: keyof typeof A.f, on: boolean, b: readonly number[]) => (
    <Image key={key} source={A.f[key]} style={[at(b), { opacity: on ? 1 : 0 }]} contentFit="fill" accessible={false} />
  );
  return (
    <View style={[{ width, height, overflow: 'hidden', direction: 'ltr' }, style]} accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel}>
      <Image source={A.src} style={at([0, 0, A.w, A.h])} contentFit="fill" accessible={false} />
      {(['eye_l', 'eye_r', 'eye_d'] as const).map(k => layer(k, eye === k && !lid, A.eyes))}
      {(['eye_q', 'eye_half', 'eye_shut'] as const).map(k => layer(k, lid === k, A.eyes))}
      {(['mouth_1', 'mouth_2', 'mouth_3'] as const).map((k, i) => layer(k, mouth === i + 1, A.mouth))}
    </View>
  );
}
