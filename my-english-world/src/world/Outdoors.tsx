/**
 * Playground and the planting shelves (farm area). The shelves show the child's saved pots and
 * open the planting game (src/minigames/Planting.tsx).
 */
import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { LAYOUT, useWorld } from '../game/world';
import { useSave } from '../game/store';
import { emptyPots, potNow, RIPE } from '../game/plants';
import { Box, Ball, Cyl, Tappable, teach } from './shared';
import { sfx } from '../audio/sfx';
import { speakEn } from '../voice/tts';
import { TOON } from './toon';

export function Playground() {
  const { x, z } = LAYOUT.playground;
  const seat = useRef<Group>(null);
  const swingT = useRef(0);
  useFrame(({ clock }, dt) => {
    swingT.current = Math.max(0, swingT.current - dt * 0.15);
    if (seat.current) seat.current.rotation.x = Math.sin(clock.elapsedTime * 2.4) * (0.15 + swingT.current * 0.7);
  });
  return (
    <group position={[x, 0, z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <circleGeometry args={[4, 32]} />
        <meshToonMaterial gradientMap={TOON} color="#ffe0b2" />
      </mesh>
      {/* swing */}
      <Tappable
        id="swing"
        at={[x - 1.6, z + 1.5]}
        reach={1.3}
        onArrive={() => {
          swingT.current = 1;
          sfx.whoosh();
          void speakEn('Swing, swing!');
          teach({ wordId: 'swing', kinds: ['repeat', 'what'] }, { delay: 1200 });
        }}
        position={[-1.6, 0, 0]}
      >
        {[-1, 1].map((s) => (
          <group key={s}>
            <Box p={[s * 1.1, 1.2, 0.5]} s={[0.12, 2.6, 0.12]} c="#ef5350" r={[0.2, 0, 0]} />
            <Box p={[s * 1.1, 1.2, -0.5]} s={[0.12, 2.6, 0.12]} c="#ef5350" r={[-0.2, 0, 0]} />
          </group>
        ))}
        <Box p={[0, 2.45, 0]} s={[2.4, 0.12, 0.12]} c="#ef5350" />
        <group ref={seat} position={[0, 2.4, 0]}>
          {[-0.3, 0.3].map((s) => (
            <Box key={s} p={[s, -0.9, 0]} s={[0.03, 1.8, 0.03]} c="#757575" shadow={false} />
          ))}
          <Box p={[0, -1.8, 0]} s={[0.8, 0.08, 0.35]} c="#42a5f5" />
        </group>
      </Tappable>
      {/* slide */}
      <Tappable
        id="slide"
        at={[x + 2, z + 2]}
        reach={1.4}
        onArrive={() => {
          sfx.whoosh();
          void speakEn('Slide down!');
          teach({ wordId: 'slide', kinds: ['repeat', 'what'] }, { delay: 1000 });
        }}
        position={[2, 0, -0.5]}
      >
        <Box p={[-0.6, 1, -0.4]} s={[1, 0.1, 1]} c="#ffca28" />
        {[-1, -0.2].map((xx) =>
          [-0.85, 0.05].map((zz) => <Box key={`${xx}${zz}`} p={[xx, 0.5, zz]} s={[0.1, 1, 0.1]} c="#ffa000" />),
        )}
        <Box p={[0.6, 0.55, -0.4]} s={[1.9, 0.08, 0.8]} c="#29b6f6" r={[0, 0, -0.55]} />
        {[0, 1, 2, 3].map((i) => (
          <Box key={i} p={[-1.15, 0.2 + i * 0.24, -0.4]} s={[0.08, 0.06, 0.8]} c="#ffa000" />
        ))}
      </Tappable>
    </group>
  );
}

const VEG_COLOR: Record<string, string> = {
  tomato: '#e53935',
  carrot: '#fb8c00',
  sunflower: '#fdd835',
  strawberry: '#e53935',
  corn: '#fdd835',
  potato: '#a1887f',
  pepper: '#43a047',
  cucumber: '#2e7d32',
  lettuce: '#7cb342',
};

/** One pot on the 3D shelves; mirrors the saved pot, so plants grow in the world too. */
function ShelfPot({ plant, stage }: { plant: string | null; stage: number }) {
  const h = [0.08, 0.2, 0.34, 0.45, 0.5][stage] ?? 0;
  return (
    <group>
      <Cyl p={[0, 0.16, 0]} r={0.22} r2={0.16} h={0.32} c="#d9774a" />
      <Cyl p={[0, 0.33, 0]} r={0.24} h={0.05} c="#b55d35" />
      <Cyl p={[0, 0.34, 0]} r={0.2} h={0.02} c="#5d4037" />
      {plant && stage >= 1 && (
        <mesh position={[0, 0.35 + h / 2, 0]}>
          <coneGeometry args={[0.12 + h * 0.25, h, 6]} />
          <meshToonMaterial gradientMap={TOON} color="#5b9d3b" />
        </mesh>
      )}
      {plant && stage === 3 && <Ball p={[0, 0.4 + h, 0]} r={0.07} c="#fff59d" />}
      {plant &&
        stage >= RIPE &&
        [-0.1, 0.1, 0].map((dx, i) => (
          <Ball key={i} p={[dx, 0.42 + h * (0.5 + i * 0.25), 0.1]} r={0.08} c={VEG_COLOR[plant] ?? '#e53935'} />
        ))}
    </group>
  );
}

/** The planting shelves: two wooden shelves of pots. Tap to open the planting game. */
export function Farm() {
  const { x, z } = LAYOUT.farm;
  const save = useSave();
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 5000);
    return () => clearInterval(t);
  }, []);
  const now = Date.now();
  const pots = (save?.pots ?? emptyPots()).map((p) => potNow(p, now));
  return (
    <group position={[x, 0, z]}>
      <Tappable
        id="farm"
        at={[x - 2.2, z + 1.2]}
        reach={1.6}
        onArrive={() => {
          sfx.pop();
          void speakEn("The planting shelves! Let's grow vegetables.");
          setTimeout(() => {
            if (!useWorld.getState().panel) useWorld.getState().setPanel('planting');
          }, 900);
        }}
      >
        {/* soil bed in front */}
        <Box p={[0, 0.04, 1.4]} s={[4.4, 0.08, 1.4]} c="#7a5236" shadow={false} />
        {/* shelf frame */}
        {[-1.9, 1.9].map((px) => (
          <Box key={px} p={[px, 0.95, 0]} s={[0.14, 1.9, 0.7]} c="#a9744a" />
        ))}
        {[0.25, 1.15].map((py) => (
          <Box key={py} p={[0, py, 0]} s={[3.9, 0.1, 0.72]} c="#c48f55" />
        ))}
        <Box p={[0, 1.95, 0]} s={[4.1, 0.12, 0.8]} c="#8d5b36" />
        {pots.map((p, i) => (
          <group key={i} position={[-1.2 + (i % 3) * 1.2, i < 3 ? 1.2 : 0.3, 0]}>
            <ShelfPot plant={p.plant} stage={p.stage} />
          </group>
        ))}
        {/* sign */}
        <Box p={[-2.6, 0.6, 1.2]} s={[0.1, 1.2, 0.1]} c="#8d6e63" />
        <Box p={[-2.6, 1.25, 1.2]} s={[1.2, 0.5, 0.08]} c="#aed581" />
        {/* watering can */}
        <group position={[2.6, 0, 1.4]}>
          <Cyl p={[0, 0.25, 0]} r={0.22} h={0.45} c="#4fc3f7" />
          <Box p={[0.3, 0.35, 0]} s={[0.4, 0.06, 0.06]} c="#4fc3f7" r={[0, 0, 0.6]} />
        </group>
      </Tappable>
    </group>
  );
}
