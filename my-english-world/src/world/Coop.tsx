/**
 * Chicken coop: hens, a rooster and chicks wander and peck. Feed them and hens lay eggs in the
 * nests. Tap a bird to learn its name and colour; tap a nest to count and collect the eggs.
 */
import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { LAYOUT, useWorld } from '../game/world';
import { useGame } from '../game/store';
import { Tappable, teach, uiBusy } from './shared';
import { sfx } from '../audio/sfx';
import { speakEn } from '../voice/tts';
import type { ColorId } from '../learning/vocabulary';
import { TOON } from './toon';

const C = LAYOUT.coop;
const ROAM = 3.6;
const NESTS: [number, number][] = [
  [C.x - 2.4, C.z - 1.5],
  [C.x - 2.4, C.z],
  [C.x - 2.4, C.z + 1.5],
];

type BirdKind = 'hen' | 'rooster' | 'chick';
interface BirdDef {
  id: string;
  kind: BirdKind;
  color: ColorId;
  body: string;
  follow?: string;
}

const BIRDS: BirdDef[] = [
  { id: 'hen1', kind: 'hen', color: 'white', body: '#fafafa' },
  { id: 'hen2', kind: 'hen', color: 'brown', body: '#a1887f' },
  { id: 'rooster', kind: 'rooster', color: 'brown', body: '#8d4f2c' },
  { id: 'chick1', kind: 'chick', color: 'yellow', body: '#ffee58', follow: 'hen1' },
  { id: 'chick2', kind: 'chick', color: 'yellow', body: '#ffe082', follow: 'hen1' },
  { id: 'chick3', kind: 'chick', color: 'yellow', body: '#fff176', follow: 'hen2' },
];

/** live bird positions so chicks can follow and grain can be found */
const birdPos: Record<string, { x: number; z: number }> = {};
const grain: { x: number; z: number; left: number }[] = [];

function BirdMesh({ def, headRef }: { def: BirdDef; headRef: React.RefObject<Group | null> }) {
  if (def.kind === 'chick') {
    return (
      <group scale={0.45}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <sphereGeometry args={[0.32, 14, 12]} />
          <meshToonMaterial gradientMap={TOON} color={def.body} />
        </mesh>
        <group ref={headRef} position={[0, 0.7, 0.12]}>
          <mesh castShadow>
            <sphereGeometry args={[0.22, 12, 10]} />
            <meshToonMaterial gradientMap={TOON} color={def.body} />
          </mesh>
          <mesh position={[0, -0.02, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.06, 0.12, 6]} />
            <meshToonMaterial gradientMap={TOON} color="#ff9800" />
          </mesh>
          {[-0.09, 0.09].map((x) => (
            <mesh key={x} position={[x, 0.06, 0.18]}>
              <sphereGeometry args={[0.035, 6, 6]} />
              <meshBasicMaterial color="black" />
            </mesh>
          ))}
        </group>
      </group>
    );
  }
  const rooster = def.kind === 'rooster';
  return (
    <group scale={rooster ? 0.75 : 0.62}>
      {[-0.12, 0.12].map((x) => (
        <mesh key={x} position={[x, 0.18, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.36, 6]} />
          <meshToonMaterial gradientMap={TOON} color="#ffb300" />
        </mesh>
      ))}
      <mesh position={[0, 0.6, 0]} scale={[0.85, 0.8, 1.1]} castShadow>
        <sphereGeometry args={[0.42, 16, 12]} />
        <meshToonMaterial gradientMap={TOON} color={def.body} />
      </mesh>
      {/* wings */}
      {[-0.36, 0.36].map((x) => (
        <mesh key={x} position={[x, 0.62, -0.02]} scale={[0.25, 0.6, 0.9]}>
          <sphereGeometry args={[0.32, 10, 8]} />
          <meshToonMaterial gradientMap={TOON} color={rooster ? '#6d3a1c' : def.body} />
        </mesh>
      ))}
      {/* tail */}
      {(rooster ? ['#1b5e20', '#00695c', '#bf360c', '#1a237e'] : [def.body]).map((c, i) => (
        <mesh key={i} position={[0, 0.85 + i * 0.05, -0.45 - i * 0.03]} rotation={[-0.7 - i * 0.15, 0, 0]} castShadow>
          <coneGeometry args={[rooster ? 0.09 : 0.14, rooster ? 0.7 : 0.35, 6]} />
          <meshToonMaterial gradientMap={TOON} color={c} />
        </mesh>
      ))}
      <group ref={headRef} position={[0, 1.02, 0.3]}>
        <mesh castShadow>
          <sphereGeometry args={[0.24, 14, 12]} />
          <meshToonMaterial gradientMap={TOON} color={def.body} />
        </mesh>
        <mesh position={[0, 0.24, 0]} scale={[0.4, 1, 1]}>
          <sphereGeometry args={[rooster ? 0.16 : 0.1, 10, 8]} />
          <meshToonMaterial gradientMap={TOON} color="#e53935" />
        </mesh>
        <mesh position={[0, -0.04, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.07, 0.16, 6]} />
          <meshToonMaterial gradientMap={TOON} color="#ff9800" />
        </mesh>
        <mesh position={[0, -0.17, 0.18]} scale={[0.5, 1, 0.6]}>
          <sphereGeometry args={[0.07, 8, 6]} />
          <meshToonMaterial gradientMap={TOON} color="#e53935" />
        </mesh>
        {[-0.12, 0.12].map((x) => (
          <mesh key={x} position={[x, 0.05, 0.19]}>
            <sphereGeometry args={[0.035, 6, 6]} />
            <meshBasicMaterial color="black" />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Bird({ def, index }: { def: BirdDef; index: number }) {
  const g = useRef<Group>(null);
  const head = useRef<Group>(null);
  const st = useRef({
    x: C.x + Math.cos(index * 2) * 1.5,
    z: C.z + Math.sin(index * 2) * 1.5,
    tx: C.x,
    tz: C.z,
    wait: Math.random() * 2,
    heading: 0,
    peck: 0,
    hop: 0,
  });

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = st.current;
    if (!g.current) return;
    let speed = def.kind === 'chick' ? 1.6 : 1.1;
    // food first
    const food = grain.filter((p) => p.left > 0);
    if (food.length && def.kind !== 'chick') {
      let best = food[0];
      let bd = 1e9;
      for (const p of food) {
        const d = Math.hypot(p.x - s.x, p.z - s.z);
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
      s.tx = best.x;
      s.tz = best.z;
      speed = 2.6;
      if (bd < 0.35) {
        s.peck = 1;
        best.left -= dt * 0.8;
      }
    } else if (def.follow && birdPos[def.follow]) {
      const m = birdPos[def.follow];
      const off = index * 1.3;
      s.tx = m.x + Math.cos(off) * 0.7;
      s.tz = m.z + Math.sin(off) * 0.7;
    } else {
      s.wait -= dt;
      if (s.wait <= 0 && Math.hypot(s.tx - s.x, s.tz - s.z) < 0.2) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * ROAM;
        s.tx = C.x + Math.cos(a) * r;
        s.tz = C.z + Math.sin(a) * r;
        s.wait = 1.5 + Math.random() * 3;
        if (Math.random() < 0.4) s.peck = 1;
      }
    }
    const dx = s.tx - s.x;
    const dz = s.tz - s.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.15) {
      s.heading = Math.atan2(dx, dz);
      const step = Math.min(d, speed * dt);
      s.x += (dx / d) * step;
      s.z += (dz / d) * step;
    }
    s.peck = Math.max(0, s.peck - dt * 1.2);
    s.hop = Math.max(0, s.hop - dt * 2.5);
    birdPos[def.id] = { x: s.x, z: s.z };
    const moving = d > 0.15;
    g.current.position.set(s.x, (moving ? Math.abs(Math.sin(performance.now() / 90)) * 0.05 : 0) + Math.sin(s.hop * Math.PI) * 0.6, s.z);
    g.current.rotation.y += (s.heading - g.current.rotation.y) * Math.min(1, dt * 8);
    if (head.current) head.current.rotation.x = s.peck > 0 ? Math.abs(Math.sin(s.peck * 12)) * 0.9 : 0;
  });

  const wordId = def.kind;
  return (
    <group
      ref={g}
      onClick={(e) => {
        e.stopPropagation();
        if (uiBusy()) return;
        sfx.cluck();
        st.current.hop = 1;
        const p = birdPos[def.id] ?? { x: C.x, z: C.z };
        useWorld.getState().interact({
          id: def.id,
          x: p.x,
          z: p.z,
          reach: 1.8,
          run: () => {
            sfx.cluck();
            st.current.hop = 1;
            st.current.wait = 4;
            teach({ wordId, color: def.color, kinds: ['what', 'color', 'repeat'] }, { delay: 500 });
          },
        });
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <BirdMesh def={def} headRef={head} />
      <mesh visible={false} position={[0, 0.5, 0]}>
        <sphereGeometry args={[0.6, 8, 6]} />
      </mesh>
    </group>
  );
}

function Egg({ pos, born }: { pos: [number, number, number]; born: number }) {
  const m = useRef<Group>(null);
  useFrame(() => {
    if (!m.current) return;
    const t = Math.min(1, (performance.now() - born) / 400);
    m.current.scale.setScalar(t < 1 ? t * 1.2 : 1);
  });
  return (
    <group ref={m} position={pos}>
      <mesh scale={[0.8, 1, 0.8]} castShadow>
        <sphereGeometry args={[0.14, 12, 10]} />
        <meshToonMaterial gradientMap={TOON} color="#fff8e1" />
      </mesh>
    </group>
  );
}

const EGG_SPOTS: [number, number, number][] = [
  [0, 0.22, 0],
  [0.16, 0.22, 0.08],
  [-0.15, 0.22, 0.07],
];

function Nest({ i, born, onTap }: { i: number; born: number[]; onTap: (i: number) => void }) {
  const [x, z] = NESTS[i];
  return (
    <Tappable id={`nest-${i}`} at={[x + 1.3, z]} reach={0.9} onArrive={() => onTap(i)} position={[x, 0, z]}>
      <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.32, 0.12, 8, 16]} />
        <meshToonMaterial gradientMap={TOON} color="#c9a227" />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.32, 16]} />
        <meshToonMaterial gradientMap={TOON} color="#a1887f" />
      </mesh>
      {born.map((b, k) => (
        <Egg key={k} pos={EGG_SPOTS[k]} born={b} />
      ))}
    </Tappable>
  );
}

function addEggs(cur: number[][], n: number): number[][] {
  const next = cur.map((a) => [...a]);
  for (let k = 0; k < n; k++) {
    const free = next.map((e, i) => (e.length < 3 ? i : -1)).filter((i) => i >= 0);
    if (!free.length) break;
    next[free[Math.floor(Math.random() * free.length)]].push(performance.now());
  }
  return next;
}

export function Coop() {
  const [nests, setNests] = useState<number[][]>([[0], [], [0]]);
  const feedTick = useWorld((s) => s.feedChickenTick);
  const [grainVis, setGrainVis] = useState<{ x: number; z: number }[]>([]);
  const grainRefs = useRef<Group>(null);

  const lay = (n: number) => {
    setNests((cur) => addEggs(cur, n));
    sfx.cluck();
    setTimeout(() => sfx.pop(), 150);
  };

  // a hen lays an egg now and then
  useEffect(() => {
    const t = setInterval(() => {
      setNests((cur) => (cur.reduce((a, b) => a + b.length, 0) < 4 ? addEggs(cur, 1) : cur));
    }, 40000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!feedTick) return;
    const pts = Array.from({ length: 6 }, () => {
      const a = Math.random() * Math.PI * 2;
      const r = 0.5 + Math.random() * 2;
      return { x: C.x + Math.cos(a) * r, z: C.z + Math.sin(a) * r, left: 1 };
    });
    grain.length = 0;
    grain.push(...pts);
    setGrainVis(pts.map((p) => ({ x: p.x, z: p.z })));
    useWorld.getState().doAction('pick', 600);
    sfx.whoosh();
    void speakEn('Feed the chickens!');
    useGame.getState().track('feedChicken', 1);
    useGame.getState().recordAnswer('feed', 'seen', true);
    const t1 = setTimeout(() => {
      lay(1 + Math.floor(Math.random() * 2));
      void speakEn('Look! An egg!');
    }, 4000);
    const t2 = setTimeout(() => {
      grain.length = 0;
      setGrainVis([]);
    }, 6000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [feedTick]);

  useFrame(() => {
    grainRefs.current?.children.forEach((c, i) => {
      const g = grain[i];
      c.visible = !!g && g.left > 0;
    });
  });

  const onNest = (i: number) => {
    const n = nests[i].length;
    if (n === 0) {
      teach({ wordId: 'nest', kinds: ['repeat', 'what'] });
      return;
    }
    teach(
      { wordId: 'egg', count: n, where: 'nest', kinds: ['count', 'where', 'what', 'color'] },
      {
        onClose: () => {
          useWorld.getState().doAction('pick', 700);
          setNests((cur) => cur.map((e, k) => (k === i ? [] : e)));
          useGame.getState().track('egg', n);
          sfx.pop();
          void speakEn(n === 1 ? 'One egg!' : `${n} eggs!`);
        },
      },
    );
  };

  return (
    <group>
      <Barn />
      <Fence />
      {NESTS.map((_, i) => (
        <Nest key={i} i={i} born={nests[i]} onTap={onNest} />
      ))}
      {BIRDS.map((b, i) => (
        <Bird key={b.id} def={b} index={i} />
      ))}
      <group ref={grainRefs}>
        {grainVis.map((p, i) => (
          <group key={i} position={[p.x, 0.03, p.z]}>
            {Array.from({ length: 6 }).map((_, k) => (
              <mesh key={k} position={[Math.cos(k) * 0.15, 0, Math.sin(k * 1.3) * 0.15]}>
                <sphereGeometry args={[0.035, 5, 4]} />
                <meshToonMaterial gradientMap={TOON} color="#ffd54f" />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

function Barn() {
  return (
    <Tappable id="coop-house" at={[C.x - 2.6, C.z + 2.6]} reach={1.4} onArrive={() => teach({ wordId: 'chicken', kinds: ['repeat', 'what'] })} position={[C.x - 4.2, 0, C.z]}>
      <mesh position={[0, 1, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 2, 2.6]} />
        <meshToonMaterial gradientMap={TOON} color="#e57373" />
      </mesh>
      <mesh position={[0, 2.35, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
        <boxGeometry args={[1.7, 1.7, 2.8]} />
        <meshToonMaterial gradientMap={TOON} color="#8d6e63" />
      </mesh>
      <mesh position={[1.11, 0.6, 0]}>
        <boxGeometry args={[0.02, 1.1, 0.8]} />
        <meshToonMaterial gradientMap={TOON} color="#5d4037" />
      </mesh>
      <mesh position={[1.12, 1.5, 0]}>
        <circleGeometry args={[0.25, 16]} />
        <meshToonMaterial gradientMap={TOON} color="#fff59d" />
      </mesh>
      {/* ramp */}
      <mesh position={[1.5, 0.25, 0]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[1, 0.06, 0.6]} />
        <meshToonMaterial gradientMap={TOON} color="#a1887f" />
      </mesh>
    </Tappable>
  );
}

function Fence() {
  const posts = [];
  for (let a = 0; a < 360; a += 18) {
    // leave a gate towards the house path
    if (a > 280 && a < 330) continue;
    const r = (a * Math.PI) / 180;
    posts.push([C.x + Math.cos(r) * 4.9, C.z + Math.sin(r) * 4.9, r] as const);
  }
  return (
    <group>
      {posts.map(([x, z, r], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, -r, 0]}>
          <mesh position={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[0.12, 0.8, 0.12]} />
            <meshToonMaterial gradientMap={TOON} color="#fff3e0" />
          </mesh>
          <mesh position={[0, 0.55, 0.77]} castShadow>
            <boxGeometry args={[0.06, 0.1, 1.54]} />
            <meshToonMaterial gradientMap={TOON} color="#ffe0b2" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
