import { useRef, useState, type ReactNode } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import type { Group } from 'three';
import { useWorld, LAYOUT } from '../game/world';
import { useGame } from '../game/store';
import { sfx } from '../audio/sfx';
import type { LessonRequest } from '../learning/questions';
import { speakEn } from '../voice/tts';
import { getWord, cap } from '../learning/vocabulary';
import { TOON } from './toon';

/** The player's position, written every frame by Player and read by the camera and NPCs. */
export const playerPos = { x: LAYOUT.spawn.x, z: LAYOUT.spawn.z, rot: 0 };

// --- colliders -------------------------------------------------------------------------
export type Collider = { kind: 'box'; x1: number; x2: number; z1: number; z2: number } | { kind: 'circle'; x: number; z: number; r: number };

export const colliders: Collider[] = [];
export function addBox(x1: number, x2: number, z1: number, z2: number) {
  colliders.push({ kind: 'box', x1: Math.min(x1, x2), x2: Math.max(x1, x2), z1: Math.min(z1, z2), z2: Math.max(z1, z2) });
}
export function addCircle(x: number, z: number, r: number) {
  colliders.push({ kind: 'circle', x, z, r });
}

const BODY_R = 0.32;
/** Push a point out of every collider. */
export function resolve(x: number, z: number): [number, number] {
  for (const c of colliders) {
    if (c.kind === 'circle') {
      const dx = x - c.x;
      const dz = z - c.z;
      const d = Math.hypot(dx, dz);
      const min = c.r + BODY_R;
      if (d < min && d > 1e-4) {
        x = c.x + (dx / d) * min;
        z = c.z + (dz / d) * min;
      }
    } else {
      const x1 = c.x1 - BODY_R;
      const x2 = c.x2 + BODY_R;
      const z1 = c.z1 - BODY_R;
      const z2 = c.z2 + BODY_R;
      if (x > x1 && x < x2 && z > z1 && z < z2) {
        const pushes = [x - x1, x2 - x, z - z1, z2 - z];
        const m = Math.min(...pushes);
        if (m === pushes[0]) x = x1;
        else if (m === pushes[1]) x = x2;
        else if (m === pushes[2]) z = z1;
        else z = z2;
      }
    }
  }
  const b = LAYOUT.bounds;
  return [Math.max(-b, Math.min(b, x)), Math.max(-b, Math.min(b, z))];
}

// --- teaching helpers --------------------------------------------------------------------
/** Say the word, count it as seen, and (optionally) open the question card. */
export function teach(req: LessonRequest, opts: { ask?: boolean; delay?: number; onClose?: () => void } = {}) {
  const { ask = true, delay = 0 } = opts;
  const w = getWord(req.wordId);
  useGame.getState().recordAnswer(w.id, 'seen', true);
  const open = () => {
    if (ask) useWorld.getState().openLesson({ ...req, source: 'world', onClose: opts.onClose });
    else void speakEn(cap(w.en));
  };
  if (delay) setTimeout(open, delay);
  else open();
}

/** True while a card or panel covers the world. */
export function uiBusy() {
  const w = useWorld.getState();
  return !!w.lesson || !!w.panel;
}

// --- tappable objects ------------------------------------------------------------------
interface TappableProps {
  id: string;
  /** where the player walks to (defaults to the object's position) */
  at: [number, number];
  reach?: number;
  onArrive: () => void;
  children: ReactNode;
  position?: [number, number, number];
  rotation?: [number, number, number];
  /** do not walk, act right away */
  instant?: boolean;
}

export function Tappable({ id, at, reach = 1.9, onArrive, children, position, rotation, instant }: TappableProps) {
  const g = useRef<Group>(null);
  const [hover, setHover] = useState(false);
  const bump = useRef(0);
  useFrame((_, dt) => {
    if (!g.current) return;
    bump.current = Math.max(0, bump.current - dt * 3);
    const s = 1 + (hover ? 0.05 : 0) + Math.sin(bump.current * Math.PI) * 0.12;
    g.current.scale.setScalar(s);
  });
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (uiBusy()) return;
    sfx.tap();
    bump.current = 1;
    if (instant) {
      onArrive();
      return;
    }
    useWorld.getState().interact({ id, x: at[0], z: at[1], reach, run: onArrive });
  };
  return (
    <group
      ref={g}
      position={position}
      rotation={rotation}
      onClick={onClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHover(false);
        document.body.style.cursor = '';
      }}
    >
      {children}
    </group>
  );
}

/** Tiny helpers so scenery code stays short. */
export function Box({
  p,
  s,
  c,
  r,
  shadow = true,
  rough = 0.8,
}: {
  p: [number, number, number];
  s: [number, number, number];
  c: string;
  r?: [number, number, number];
  shadow?: boolean;
  rough?: number;
}) {
  return (
    <mesh position={p} rotation={r} castShadow={shadow} receiveShadow>
      <boxGeometry args={s} />
      <meshToonMaterial gradientMap={TOON} color={c} />
    </mesh>
  );
}

export function Ball({ p, r, c, s, shadow = true }: { p: [number, number, number]; r: number; c: string; s?: [number, number, number]; shadow?: boolean }) {
  return (
    <mesh position={p} scale={s} castShadow={shadow}>
      <sphereGeometry args={[r, 18, 14]} />
      <meshToonMaterial gradientMap={TOON} color={c} />
    </mesh>
  );
}

export function Cyl({ p, r, h, c, r2, seg = 16, rot }: { p: [number, number, number]; r: number; h: number; c: string; r2?: number; seg?: number; rot?: [number, number, number] }) {
  return (
    <mesh position={p} rotation={rot} castShadow receiveShadow>
      <cylinderGeometry args={[r, r2 ?? r, h, seg]} />
      <meshToonMaterial gradientMap={TOON} color={c} />
    </mesh>
  );
}
