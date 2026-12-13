/**
 * The pond: fish swim under a clear water surface. Tap a fish: it swims up close to the camera,
 * its name is spoken and a question opens. "Feed" drops food the fish race to; fed fish grow.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group, Mesh } from 'three';
import { useWorld, LAYOUT } from '../game/world';
import { useGame, useSave } from '../game/store';
import { Tappable, teach, uiBusy, playerPos } from './shared';
import { sfx } from '../audio/sfx';
import { speakEn } from '../voice/tts';
import { TOON } from './toon';

const P = LAYOUT.pond;
const WATER_Y = -0.15;

const FISH_LOOK: Record<string, { body: string; fin: string; size: number; word: string }> = {
  goldfish: { body: '#ff9800', fin: '#ffb74d', size: 0.75, word: 'goldfish' },
  bluefish: { body: '#1e88e5', fin: '#ffeb3b', size: 0.8, word: 'bluefish' },
  pufferfish: { body: '#fdd835', fin: '#f9a825', size: 1.15, word: 'pufferfish' },
  angelfish: { body: '#9c27b0', fin: '#e1bee7', size: 1.05, word: 'angelfish' },
  turtle: { body: '#43a047', fin: '#8d6e63', size: 1.2, word: 'turtle' },
};

function FishBody({ type, tail }: { type: string; tail: React.RefObject<Group | null> }) {
  const l = FISH_LOOK[type] ?? FISH_LOOK.goldfish;
  if (type === 'turtle') {
    return (
      <group>
        <mesh scale={[1, 0.45, 1.2]} castShadow>
          <sphereGeometry args={[0.35, 16, 12]} />
          <meshToonMaterial gradientMap={TOON} color="#6d4c41" />
        </mesh>
        <mesh position={[0, -0.05, 0.42]}>
          <sphereGeometry args={[0.14, 12, 10]} />
          <meshToonMaterial gradientMap={TOON} color={l.body} />
        </mesh>
        <group ref={tail}>
          {[
            [0.3, 0.25],
            [-0.3, 0.25],
            [0.28, -0.28],
            [-0.28, -0.28],
          ].map(([x, z], i) => (
            <mesh key={i} position={[x, -0.08, z]} scale={[1, 0.3, 0.6]}>
              <sphereGeometry args={[0.12, 8, 6]} />
              <meshToonMaterial gradientMap={TOON} color={l.body} />
            </mesh>
          ))}
        </group>
        {[-0.06, 0.06].map((x) => (
          <mesh key={x} position={[x, 0.02, 0.54]}>
            <sphereGeometry args={[0.025, 6, 6]} />
            <meshBasicMaterial color="black" />
          </mesh>
        ))}
      </group>
    );
  }
  const puffer = type === 'pufferfish';
  const angel = type === 'angelfish';
  return (
    <group>
      <mesh scale={puffer ? [0.9, 0.9, 1] : angel ? [0.35, 1.1, 0.9] : [0.45, 0.6, 1]} castShadow>
        <sphereGeometry args={[0.3, 16, 12]} />
        <meshToonMaterial gradientMap={TOON} color={l.body} />
      </mesh>
      {puffer &&
        Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.27, Math.sin(a) * 0.27, 0]} rotation={[0, 0, a - Math.PI / 2]}>
              <coneGeometry args={[0.03, 0.1, 4]} />
              <meshToonMaterial gradientMap={TOON} color={l.fin} />
            </mesh>
          );
        })}
      <group ref={tail} position={[0, 0, -0.28]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.25, 1, 1]} position={[0, 0, -0.1]}>
          <coneGeometry args={[0.22, 0.25, 4]} />
          <meshToonMaterial gradientMap={TOON} color={l.fin} />
        </mesh>
      </group>
      <mesh position={[0, angel ? 0.38 : 0.18, 0]} scale={[0.15, 1, 1]}>
        <coneGeometry args={[0.1, angel ? 0.35 : 0.18, 4]} />
        <meshToonMaterial gradientMap={TOON} color={l.fin} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (puffer ? 0.26 : 0.12), 0.06, 0.17]}>
          <mesh>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial color="white" />
          </mesh>
          <mesh position={[s * 0.02, 0, 0.03]}>
            <sphereGeometry args={[0.028, 6, 6]} />
            <meshBasicMaterial color="black" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

interface Pellet {
  id: number;
  x: number;
  z: number;
  eaten: boolean;
}

function Fish({
  id,
  type,
  growth,
  index,
  pellets,
  focused,
  onTap,
}: {
  id: string;
  type: string;
  growth: number;
  index: number;
  pellets: React.MutableRefObject<Pellet[]>;
  focused: boolean;
  onTap: (id: string, type: string) => void;
}) {
  const g = useRef<Group>(null);
  const tail = useRef<Group>(null);
  const st = useRef({
    x: P.x + Math.cos(index) * 2,
    z: P.z + Math.sin(index) * 2,
    y: -0.5,
    heading: index,
    phase: index * 1.7,
    r: 1.2 + ((index * 0.73) % 1) * 2,
    dir: index % 2 ? 1 : -1,
  });
  const size = (FISH_LOOK[type]?.size ?? 0.8) * growth;

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;
    const grp = g.current;
    if (!grp) return;
    s.phase += dt;
    let tx: number;
    let tz: number;
    let ty = -0.5 - (index % 3) * 0.08;
    let speed = 0.9;
    if (focused) {
      // swim up close, at the edge nearest the camera
      tx = P.x;
      tz = P.z + P.r - 1.3;
      ty = WATER_Y - 0.05;
      speed = 2.5;
    } else {
      const food = pellets.current.filter((p) => !p.eaten);
      let best: Pellet | null = null;
      let bd = 1e9;
      for (const p of food) {
        const d = Math.hypot(p.x - s.x, p.z - s.z);
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
      if (best) {
        tx = best.x;
        tz = best.z;
        ty = WATER_Y - 0.15;
        speed = 2.2;
        if (bd < 0.3) {
          best.eaten = true;
          sfx.pop();
          useGame.getState().growFish(id, 0.04);
        }
      } else {
        const a = s.phase * 0.35 * s.dir + index * 2;
        tx = P.x + Math.cos(a) * s.r;
        tz = P.z + Math.sin(a * 1.3) * s.r * 0.8;
      }
    }
    const dx = tx - s.x;
    const dz = tz - s.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.05) {
      const want = Math.atan2(dx, dz);
      let diff = want - s.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      s.heading += diff * Math.min(1, dt * 3);
      const step = Math.min(d, speed * dt);
      s.x += Math.sin(s.heading) * step;
      s.z += Math.cos(s.heading) * step;
    }
    // stay in the pond
    const rr = Math.hypot(s.x - P.x, s.z - P.z);
    if (rr > P.r - 0.6) {
      s.x = P.x + ((s.x - P.x) / rr) * (P.r - 0.6);
      s.z = P.z + ((s.z - P.z) / rr) * (P.r - 0.6);
    }
    s.y += (ty - s.y) * Math.min(1, dt * 2);
    grp.position.set(s.x, s.y + Math.sin(s.phase * 2) * 0.03, s.z);
    if (import.meta.env.DEV)
      ((window as unknown as { __mewFish?: Record<string, number[]> }).__mewFish ??= {})[id] = [s.x, s.y, s.z];
    if (focused && d < 0.3) {
      // turn to face the camera (+z)
      let diff = -s.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      s.heading += diff * Math.min(1, dt * 3);
    }
    grp.rotation.y = s.heading;
    const targetScale = size * (focused ? 2 : 1);
    const cur = grp.scale.x;
    grp.scale.setScalar(cur + (targetScale - cur) * Math.min(1, dt * 3));
    if (tail.current) tail.current.rotation.y = Math.sin(s.phase * (focused ? 6 : 10)) * 0.4;
  });

  return (
    <group
      ref={g}
      onClick={(e) => {
        e.stopPropagation();
        if (uiBusy()) return;
        onTap(id, type);
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <FishBody type={type} tail={tail} />
      {/* bigger invisible hit area for small fingers */}
      <mesh visible={false}>
        <sphereGeometry args={[0.6, 8, 6]} />
      </mesh>
    </group>
  );
}

const DECOR_POS: Record<string, [number, number, number]> = {
  rock: [P.x - 2.4, -0.75, P.z - 1.2],
  shell: [P.x + 1.6, -0.9, P.z - 1.8],
  castle: [P.x + 0.4, -0.95, P.z - 0.6],
  lilypad: [P.x - 1.2, WATER_Y + 0.02, P.z + 1.8],
  frog: [P.x + 2.2, WATER_Y + 0.02, P.z + 1.2],
};

function Decor({ type }: { type: string }) {
  const pos = DECOR_POS[type];
  if (!pos) return null;
  const teachIt = () => teach({ wordId: type, kinds: ['repeat', 'what', 'color'] });
  const reachPoint: [number, number] = [
    P.x + ((pos[0] - P.x) / Math.max(0.1, Math.hypot(pos[0] - P.x, pos[2] - P.z))) * (P.r + 0.9),
    P.z + ((pos[2] - P.z) / Math.max(0.1, Math.hypot(pos[0] - P.x, pos[2] - P.z))) * (P.r + 0.9),
  ];
  let body: React.ReactNode = null;
  switch (type) {
    case 'rock':
      body = (
        <mesh scale={[1.2, 0.7, 1]} castShadow>
          <dodecahedronGeometry args={[0.6, 0]} />
          <meshToonMaterial gradientMap={TOON} color="#9e9e9e" />
        </mesh>
      );
      break;
    case 'shell':
      body = (
        <mesh rotation={[-0.4, 0, 0]} scale={[1, 0.5, 1]}>
          <sphereGeometry args={[0.35, 12, 8, 0, Math.PI]} />
          <meshToonMaterial gradientMap={TOON} color="#f8bbd0" side={2} />
        </mesh>
      );
      break;
    case 'castle':
      body = (
        <group>
          <mesh position={[0, 0.4, 0]}>
            <boxGeometry args={[0.9, 0.8, 0.9]} />
            <meshToonMaterial gradientMap={TOON} color="#bcaaa4" />
          </mesh>
          {[
            [-0.4, -0.4],
            [0.4, -0.4],
            [-0.4, 0.4],
            [0.4, 0.4],
          ].map(([x, z], i) => (
            <group key={i} position={[x, 0, z]}>
              <mesh position={[0, 0.55, 0]}>
                <cylinderGeometry args={[0.16, 0.16, 1.1, 10]} />
                <meshToonMaterial gradientMap={TOON} color="#a1887f" />
              </mesh>
              <mesh position={[0, 1.2, 0]}>
                <coneGeometry args={[0.2, 0.3, 10]} />
                <meshToonMaterial gradientMap={TOON} color="#e57373" />
              </mesh>
            </group>
          ))}
        </group>
      );
      break;
    case 'lilypad':
      body = (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.6, 20, 0.3, Math.PI * 1.85]} />
            <meshToonMaterial gradientMap={TOON} color="#43a047" side={2} />
          </mesh>
          <mesh position={[0.15, 0.08, 0.1]}>
            <sphereGeometry args={[0.12, 10, 8]} />
            <meshToonMaterial gradientMap={TOON} color="#f48fb1" />
          </mesh>
        </group>
      );
      break;
    case 'frog':
      body = (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.55, 20, 0.3, Math.PI * 1.85]} />
            <meshToonMaterial gradientMap={TOON} color="#2e7d32" side={2} />
          </mesh>
          <mesh position={[0, 0.2, 0]} scale={[1, 0.75, 1]}>
            <sphereGeometry args={[0.25, 14, 10]} />
            <meshToonMaterial gradientMap={TOON} color="#7cb342" />
          </mesh>
          {[-0.1, 0.1].map((x) => (
            <mesh key={x} position={[x, 0.38, 0.1]}>
              <sphereGeometry args={[0.07, 8, 8]} />
              <meshToonMaterial gradientMap={TOON} color="white" />
            </mesh>
          ))}
        </group>
      );
      break;
  }
  return (
    <Tappable id={`decor-${type}`} at={reachPoint} reach={0.8} onArrive={teachIt} position={pos}>
      {body}
    </Tappable>
  );
}

function Water() {
  const m = useRef<Mesh>(null);
  const rings = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (rings.current) {
      rings.current.children.forEach((c, i) => {
        const p = ((t * 0.4 + i / 3) % 1) as number;
        c.scale.setScalar(0.5 + p * 3);
        const mat = (c as Mesh).material as { opacity: number };
        mat.opacity = 0.35 * (1 - p);
      });
    }
  });
  return (
    <group>
      {/* basin */}
      <mesh position={[P.x, -0.55, P.z]}>
        <cylinderGeometry args={[P.r, P.r - 0.3, 1, 40, 1, true]} />
        <meshToonMaterial gradientMap={TOON} color="#6f9c8c" side={1} />
      </mesh>
      <mesh position={[P.x, -1.04, P.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[P.r - 0.3, 40]} />
        <meshToonMaterial gradientMap={TOON} color="#4f9aa6" />
      </mesh>
      {/* pebbles on the bottom */}
      {Array.from({ length: 14 }).map((_, i) => (
        <mesh
          key={i}
          position={[
            P.x + Math.cos(i * 2.4) * (1 + (i % 4) * 0.7),
            -1.0,
            P.z + Math.sin(i * 2.4) * (1 + (i % 4) * 0.7),
          ]}
          scale={[1, 0.5, 1]}
        >
          <sphereGeometry args={[0.12 + (i % 3) * 0.04, 8, 6]} />
          <meshToonMaterial gradientMap={TOON} color={['#a1887f', '#bdbdbd', '#ffe0b2'][i % 3]} />
        </mesh>
      ))}
      {/* seaweed */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[P.x + Math.cos(i * 1.1 + 1) * 3.2, -0.7, P.z + Math.sin(i * 1.1 + 1) * 3.2]}>
          <coneGeometry args={[0.12, 0.7, 5]} />
          <meshToonMaterial gradientMap={TOON} color="#2e7d32" />
        </mesh>
      ))}
      <mesh ref={m} position={[P.x, WATER_Y, P.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[P.r, 48]} />
        <meshToonMaterial gradientMap={TOON} color="#6fcbe6" transparent opacity={0.55} depthWrite={false} />
      </mesh>
      <group ref={rings} position={[P.x + 0.8, WATER_Y + 0.01, P.z - 0.5]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.45, 0.5, 32]} />
            <meshBasicMaterial color="white" transparent opacity={0.3} depthWrite={false} />
          </mesh>
        ))}
      </group>
      {/* stones around the rim */}
      {Array.from({ length: 30 }).map((_, i) => {
        const a = (i / 30) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[P.x + Math.cos(a) * (P.r + 0.15), 0.08, P.z + Math.sin(a) * (P.r + 0.15)]}
            scale={[1, 0.55, 1]}
            castShadow
          >
            <sphereGeometry args={[0.34 + (i % 3) * 0.05, 8, 6]} />
            <meshToonMaterial gradientMap={TOON} color={i % 2 ? '#c3baa6' : '#ddd4bf'} />
          </mesh>
        );
      })}
    </group>
  );
}

export function Pond() {
  const save = useSave();
  const [focusId, setFocusId] = useState<string | null>(null);
  const pellets = useRef<Pellet[]>([]);
  const [pelletList, setPelletList] = useState<Pellet[]>([]);
  const feedTick = useWorld((s) => s.feedFishTick);
  const pelletRefs = useRef<Map<number, Mesh>>(new Map());

  useEffect(() => {
    if (!feedTick) return;
    sfx.splash();
    const list: Pellet[] = Array.from({ length: 9 }, (_, i) => {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * (P.r - 1.2);
      return { id: feedTick * 100 + i, x: P.x + Math.cos(a) * r, z: P.z + Math.sin(a) * r, eaten: false };
    });
    pellets.current = [...pellets.current.filter((p) => !p.eaten), ...list];
    setPelletList(pellets.current);
    useGame.getState().track('feedFish', 1);
    useGame.getState().recordAnswer('feed', 'seen', true);
    void speakEn('Feed the fish!');
    useWorld.getState().doAction('pick', 600);
  }, [feedTick]);

  useFrame(({ clock }) => {
    let changed = false;
    pelletRefs.current.forEach((m, id) => {
      const p = pellets.current.find((x) => x.id === id);
      if (!p || p.eaten) {
        m.visible = false;
        changed = true;
      } else m.position.y = WATER_Y + 0.02 + Math.sin(clock.elapsedTime * 3 + id) * 0.015;
    });
    if (changed && pellets.current.every((p) => p.eaten) && pellets.current.length) {
      pellets.current = [];
      setPelletList([]);
    }
  });

  const fish = useMemo(() => save?.pond.fish ?? [], [save?.pond.fish]);

  if (!save) return null;

  const onTapFish = (id: string, type: string) => {
    sfx.splash();
    const near = Math.hypot(playerPos.x - P.x, playerPos.z - P.z) < P.r + 2.5;
    const start = () => {
      setFocusId(id);
      useWorld.getState().setFocus({ x: P.x, y: -0.2, z: P.z + P.r - 1.3, zoom: 0.42 });
      const look = FISH_LOOK[type] ?? FISH_LOOK.goldfish;
      const sizeWord = look.size >= 1 ? 'big' : 'small';
      teach(
        {
          wordId: look.word,
          count: Math.min(fish.filter((f) => f.type === type).length, 10),
          size: sizeWord,
          kinds: ['what', 'color', 'size', 'count', 'repeat'],
        },
        {
          delay: 1300,
          onClose: () => {
            setFocusId(null);
            useWorld.getState().setFocus(null);
          },
        },
      );
    };
    if (near) start();
    else useWorld.getState().interact({ id: 'pond', x: P.x, z: P.z + P.r + 1, reach: 1.2, run: start });
  };

  return (
    <group>
      <Water />
      {fish.map((f, i) => (
        <Fish
          key={f.id}
          id={f.id}
          type={f.type}
          growth={f.growth}
          index={i}
          pellets={pellets}
          focused={focusId === f.id}
          onTap={onTapFish}
        />
      ))}
      {save.pond.decor.map((d) => (
        <Decor key={d} type={d} />
      ))}
      {pelletList.map((p) => (
        <mesh
          key={p.id}
          ref={(m) => {
            if (m) pelletRefs.current.set(p.id, m);
            else pelletRefs.current.delete(p.id);
          }}
          position={[p.x, WATER_Y + 0.02, p.z]}
        >
          <sphereGeometry args={[0.06, 6, 6]} />
          <meshToonMaterial gradientMap={TOON} color="#a1662f" />
        </mesh>
      ))}
      <Tappable
        id="pond-sign"
        at={[P.x + 4, P.z + 4.2]}
        reach={1.5}
        onArrive={() => teach({ wordId: 'pond', kinds: ['repeat', 'what'] })}
        position={[P.x + 4.6, 0, P.z + 3.4]}
      >
        <mesh position={[0, 0.6, 0]} castShadow>
          <boxGeometry args={[0.12, 1.2, 0.12]} />
          <meshToonMaterial gradientMap={TOON} color="#8d6e63" />
        </mesh>
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[1.2, 0.5, 0.1]} />
          <meshToonMaterial gradientMap={TOON} color="#81d4fa" />
        </mesh>
      </Tappable>
    </group>
  );
}
