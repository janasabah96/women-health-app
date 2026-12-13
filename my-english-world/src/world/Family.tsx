/**
 * Mom, Dad, little brother and little sister walk around on their own (random idle walks),
 * wave when you come close, and teach family words when tapped.
 */
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { TextLabel } from './Label';
import { Avatar, type Motion } from '../character/Avatar';
import { FAMILY } from '../character/look';
import { useWorld } from '../game/world';
import { playerPos, teach, uiBusy } from './shared';
import { sfx } from '../audio/sfx';
import { speakEn, speakAr } from '../voice/tts';

type Area = { x1: number; x2: number; z1: number; z2: number };

const AREAS: Record<string, Area> = {
  mother: { x1: 1.2, x2: 6.5, z1: -8.2, z2: -4.8 }, // kitchen
  father: { x1: 9.5, x2: 14.5, z1: -2, z2: 5.5 }, // garden
  brother: { x1: -1, x2: 5, z1: 11, z2: 17 }, // playground
  sister: { x1: -6, x2: 1, z1: 2.5, z2: 7 }, // front yard
};

const GREET: Record<string, string> = {
  mother: 'Hello sweetie! I am Mom.',
  father: 'Hi! I am Dad.',
  brother: 'Hi! I am your brother.',
  sister: 'Hello! I am your sister.',
};

function Member({ m }: { m: (typeof FAMILY)[number] }) {
  const area = AREAS[m.id];
  const g = useRef<Group>(null);
  const motion = useRef<Motion>({ speed: 0, action: 'idle' });
  const st = useRef({
    x: (area.x1 + area.x2) / 2,
    z: (area.z1 + area.z2) / 2,
    tx: (area.x1 + area.x2) / 2,
    tz: (area.z1 + area.z2) / 2,
    wait: Math.random() * 3,
    rot: 0,
    waveUntil: 0,
    lastWave: 0,
    pause: 0,
  });

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;
    if (!g.current) return;
    const now = performance.now();
    const dp = Math.hypot(playerPos.x - s.x, playerPos.z - s.z);
    // wave when the child comes near (not too often)
    if (dp < 2.6 && now - s.lastWave > 15000) {
      s.lastWave = now;
      s.waveUntil = now + 1800;
    }
    let speed = 0;
    if (now < s.waveUntil || now < s.pause) {
      s.rot = Math.atan2(playerPos.x - s.x, playerPos.z - s.z);
    } else {
      const dx = s.tx - s.x;
      const dz = s.tz - s.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.15) {
        s.wait -= dt;
        if (s.wait <= 0) {
          s.tx = area.x1 + Math.random() * (area.x2 - area.x1);
          s.tz = area.z1 + Math.random() * (area.z2 - area.z1);
          s.wait = 2 + Math.random() * 4;
        }
      } else {
        const sp = 1.3;
        s.x += (dx / d) * Math.min(d, sp * dt);
        s.z += (dz / d) * Math.min(d, sp * dt);
        s.rot = Math.atan2(dx, dz);
        speed = 1;
      }
    }
    motion.current.speed += (speed - motion.current.speed) * Math.min(1, dt * 8);
    motion.current.action = now < s.waveUntil ? 'wave' : 'idle';
    g.current.position.set(s.x, 0, s.z);
    let diff = s.rot - g.current.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    g.current.rotation.y += diff * Math.min(1, dt * 6);
  });

  return (
    <group
      ref={g}
      onClick={(e) => {
        e.stopPropagation();
        if (uiBusy()) return;
        sfx.tap();
        const s = st.current;
        s.pause = performance.now() + 8000;
        useWorld.getState().interact({
          id: m.id,
          x: s.x,
          z: s.z + 0.01,
          reach: 1.8,
          run: () => {
            s.waveUntil = performance.now() + 2000;
            s.pause = performance.now() + 6000;
            if (m.id === 'mother') {
              // Mom always has a little job: open the Help Mom game
              void speakEn('Hello sweetie! Can you help me, please?');
              void speakAr('مرحبًا حبيبي! هل تساعدني من فضلك؟', { queue: true });
              setTimeout(() => {
                if (!useWorld.getState().panel) useWorld.getState().setPanel('helpMom');
              }, 2600);
              return;
            }
            void speakEn(GREET[m.id]);
            teach({ wordId: m.id, kinds: ['who', 'repeat'] }, { delay: 2200 });
          },
        });
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <Avatar look={m.look} motion={motion} scale={m.scale} />
      <mesh visible={false} position={[0, 0.9 * m.scale, 0]}>
        <capsuleGeometry args={[0.45 * m.scale, 1.2 * m.scale, 4, 8]} />
      </mesh>
      <TextLabel text={m.en} position={[0, 2.15 * m.scale + 0.2, 0]} />
    </group>
  );
}

export function Family() {
  return (
    <group>
      {FAMILY.map((m) => (
        <Member key={m.id} m={m} />
      ))}
    </group>
  );
}
