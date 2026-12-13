/**
 * Playground and farm. The playground teaches its words now; the full farm (dig, plant, water,
 * grow, harvest) is Phase 2, so the plot teaches "farm" and the vegetables already growing.
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { LAYOUT } from '../game/world';
import { Box, Ball, Cyl, Tappable, teach } from './shared';
import { sfx } from '../audio/sfx';
import { speakEn } from '../voice/tts';
import { toast } from '../game/events';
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
        {[-1, -0.2].map((xx) => [-0.85, 0.05].map((zz) => <Box key={`${xx}${zz}`} p={[xx, 0.5, zz]} s={[0.1, 1, 0.1]} c="#ffa000" />))}
        <Box p={[0.6, 0.55, -0.4]} s={[1.9, 0.08, 0.8]} c="#29b6f6" r={[0, 0, -0.55]} />
        {[0, 1, 2, 3].map((i) => (
          <Box key={i} p={[-1.15, 0.2 + i * 0.24, -0.4]} s={[0.08, 0.06, 0.8]} c="#ffa000" />
        ))}
      </Tappable>
    </group>
  );
}

export function Farm() {
  const { x, z } = LAYOUT.farm;
  const rows = [
    { veg: 'carrot', top: '#43a047', body: '#fb8c00' },
    { veg: 'tomato', top: '#2e7d32', body: '#e53935' },
    { veg: 'corn', top: '#9ccc65', body: '#fdd835' },
  ];
  return (
    <group position={[x, 0, z]}>
      <Tappable
        id="farm"
        at={[x - 3.4, z]}
        reach={1.4}
        onArrive={() => {
          teach({ wordId: 'farm', kinds: ['repeat', 'what'] });
          toast('قريبًا: احفر، ازرع، اسقِ، واحصد في المزرعة!', '🚜');
        }}
      >
        <Box p={[0, 0.05, 0]} s={[5, 0.1, 4]} c="#795548" shadow={false} />
        {rows.map((r, i) => (
          <group key={r.veg} position={[0, 0, -1.3 + i * 1.3]}>
            <Box p={[0, 0.14, 0]} s={[4.6, 0.1, 0.5]} c="#6d4c41" shadow={false} />
            {[-1.8, -0.9, 0, 0.9, 1.8].map((px) => (
              <group key={px} position={[px, 0.2, 0]}>
                <Ball p={[0, 0.05, 0]} r={0.12} c={r.body} />
                <mesh position={[0, 0.25, 0]}>
                  <coneGeometry args={[0.1, 0.35, 5]} />
                  <meshToonMaterial gradientMap={TOON} color={r.top} />
                </mesh>
              </group>
            ))}
          </group>
        ))}
        {/* sign */}
        <Box p={[-2.9, 0.6, -2.2]} s={[0.1, 1.2, 0.1]} c="#8d6e63" />
        <Box p={[-2.9, 1.25, -2.2]} s={[1.2, 0.5, 0.08]} c="#aed581" />
        {/* watering can */}
        <group position={[2.8, 0, 1.8]}>
          <Cyl p={[0, 0.25, 0]} r={0.22} h={0.45} c="#4fc3f7" />
          <Box p={[0.3, 0.35, 0]} s={[0.4, 0.06, 0.06]} c="#4fc3f7" r={[0, 0, 0.6]} />
        </group>
      </Tappable>
    </group>
  );
}
