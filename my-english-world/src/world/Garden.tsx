/**
 * The garden: fruit trees and plants. Tap one, the player walks over, fruit falls,
 * the word is spoken and a question card opens. Fruit regrows after a while.
 */
import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import { Tappable, teach, playerPos } from './shared';
import { useGame, useSave, currentTier } from '../game/store';
import { useWorld } from '../game/world';
import { sfx } from '../audio/sfx';
import { speakEn } from '../voice/tts';
import { getWord, cap } from '../learning/vocabulary';
import { TOON } from './toon';

export function FruitMesh({ kind, scale = 1 }: { kind: string; scale?: number }) {
  switch (kind) {
    case 'apple':
      return (
        <group scale={scale}>
          <mesh castShadow>
            <sphereGeometry args={[0.22, 16, 14]} />
            <meshToonMaterial gradientMap={TOON} color="#e53935" />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.015, 0.02, 0.1, 6]} />
            <meshToonMaterial gradientMap={TOON} color="#5d4037" />
          </mesh>
          <mesh position={[0.06, 0.24, 0]} rotation={[0, 0, -0.8]} scale={[1, 0.4, 0.6]}>
            <sphereGeometry args={[0.07, 8, 6]} />
            <meshToonMaterial gradientMap={TOON} color="#43a047" />
          </mesh>
        </group>
      );
    case 'orange':
      return (
        <mesh castShadow scale={scale}>
          <sphereGeometry args={[0.22, 16, 14]} />
          <meshToonMaterial gradientMap={TOON} color="#fb8c00" />
        </mesh>
      );
    case 'lemon':
      return (
        <mesh castShadow scale={[scale * 1.25, scale * 0.9, scale * 0.9]}>
          <sphereGeometry args={[0.18, 14, 12]} />
          <meshToonMaterial gradientMap={TOON} color="#fdd835" />
        </mesh>
      );
    case 'pear':
      return (
        <group scale={scale}>
          <mesh castShadow>
            <sphereGeometry args={[0.2, 14, 12]} />
            <meshToonMaterial gradientMap={TOON} color="#9ccc65" />
          </mesh>
          <mesh position={[0, 0.18, 0]} castShadow>
            <sphereGeometry args={[0.13, 12, 10]} />
            <meshToonMaterial gradientMap={TOON} color="#9ccc65" />
          </mesh>
        </group>
      );
    case 'banana':
      return (
        <mesh castShadow scale={scale} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.25, 0.07, 8, 16, Math.PI * 0.7]} />
          <meshToonMaterial gradientMap={TOON} color="#fdd835" />
        </mesh>
      );
    case 'strawberry':
      return (
        <group scale={scale}>
          <mesh castShadow rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.14, 0.24, 12]} />
            <meshToonMaterial gradientMap={TOON} color="#e53935" />
          </mesh>
          <mesh position={[0, 0.13, 0]}>
            <coneGeometry args={[0.12, 0.06, 6]} />
            <meshToonMaterial gradientMap={TOON} color="#43a047" />
          </mesh>
        </group>
      );
    case 'grapes':
      return (
        <group scale={scale}>
          {[
            [0, 0, 0],
            [0.09, 0.05, 0],
            [-0.09, 0.05, 0],
            [0, 0.1, 0.07],
            [0.05, -0.08, 0.03],
            [-0.05, -0.08, -0.02],
            [0, -0.16, 0],
            [0, 0.12, -0.06],
          ].map((p, i) => (
            <mesh key={i} position={p as [number, number, number]} castShadow>
              <sphereGeometry args={[0.07, 10, 8]} />
              <meshToonMaterial gradientMap={TOON} color="#7b1fa2" />
            </mesh>
          ))}
        </group>
      );
    case 'watermelon':
      return (
        <group scale={scale}>
          <mesh castShadow scale={[1.3, 1, 1]}>
            <sphereGeometry args={[0.35, 18, 14]} />
            <meshToonMaterial gradientMap={TOON} color="#2e7d32" />
          </mesh>
          {[-0.2, 0, 0.2].map((z) => (
            <mesh key={z} position={[0, 0, z]} scale={[1.31, 1.01, 0.15]}>
              <sphereGeometry args={[0.35, 18, 14]} />
              <meshToonMaterial gradientMap={TOON} color="#66bb6a" />
            </mesh>
          ))}
        </group>
      );
    default:
      return null;
  }
}

type PlantKind = 'tree' | 'banana' | 'bush' | 'vine' | 'patch';

interface PlantDef {
  fruit: string;
  kind: PlantKind;
  x: number;
  z: number;
  slots: [number, number, number][];
}

function treeSlots(n: number, cy: number, r: number): [number, number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + 0.4;
    const y = cy + Math.sin(i * 2.1) * 0.35;
    return [Math.cos(a) * r, y, Math.sin(a) * r];
  });
}

export const PLANTS: PlantDef[] = [
  { fruit: 'apple', kind: 'tree', x: 12.5, z: -3, slots: treeSlots(6, 2.4, 1.25) },
  { fruit: 'orange', kind: 'tree', x: 17, z: -4, slots: treeSlots(6, 2.4, 1.25) },
  { fruit: 'lemon', kind: 'tree', x: 21, z: 0, slots: treeSlots(5, 2.4, 1.25) },
  { fruit: 'pear', kind: 'tree', x: 13, z: 3.5, slots: treeSlots(5, 2.4, 1.25) },
  { fruit: 'banana', kind: 'banana', x: 18, z: 2.5, slots: [[0.35, 2.1, 0.3], [0.2, 2.0, -0.35], [-0.35, 2.05, 0.1], [0, 1.95, 0.4]] },
  { fruit: 'strawberry', kind: 'bush', x: 11, z: 7, slots: treeSlots(6, 0.45, 0.55) },
  { fruit: 'grapes', kind: 'vine', x: 15.5, z: 7, slots: [[-0.9, 1.4, 0.15], [-0.3, 1.45, 0.15], [0.3, 1.4, 0.15], [0.9, 1.45, 0.15]] },
  { fruit: 'watermelon', kind: 'patch', x: 20.5, z: 6.5, slots: [[-0.7, 0.3, 0], [0.6, 0.3, 0.4], [0, 0.3, -0.7]] },
];

function PlantBody({ kind }: { kind: PlantKind }) {
  switch (kind) {
    case 'tree':
      return (
        <group>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.3, 1.8, 10]} />
            <meshToonMaterial gradientMap={TOON} color="#8d6e63" />
          </mesh>
          <mesh position={[0, 2.4, 0]} castShadow>
            <sphereGeometry args={[1.25, 16, 14]} />
            <meshToonMaterial gradientMap={TOON} color="#5cb85c" />
          </mesh>
        </group>
      );
    case 'banana':
      return (
        <group>
          <mesh position={[0, 1.1, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.22, 2.2, 10]} />
            <meshToonMaterial gradientMap={TOON} color="#9ccc65" />
          </mesh>
          {Array.from({ length: 6 }).map((_, i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.8, 2.4, Math.sin(a) * 0.8]} rotation={[Math.sin(a) * 0.6, -a, Math.cos(a) * 0.6]} castShadow>
                <boxGeometry args={[1.5, 0.04, 0.45]} />
                <meshToonMaterial gradientMap={TOON} color="#43a047" />
              </mesh>
            );
          })}
        </group>
      );
    case 'bush':
      return (
        <group>
          {[
            [0, 0.35, 0, 0.6],
            [0.4, 0.3, 0.2, 0.4],
            [-0.4, 0.3, -0.1, 0.45],
          ].map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]} castShadow>
              <sphereGeometry args={[r, 12, 10]} />
              <meshToonMaterial gradientMap={TOON} color="#388e3c" />
            </mesh>
          ))}
        </group>
      );
    case 'vine':
      return (
        <group>
          {[-1.3, 1.3].map((x) => (
            <mesh key={x} position={[x, 0.9, 0]} castShadow>
              <boxGeometry args={[0.14, 1.8, 0.14]} />
              <meshToonMaterial gradientMap={TOON} color="#a1887f" />
            </mesh>
          ))}
          <mesh position={[0, 1.8, 0]} castShadow>
            <boxGeometry args={[2.8, 0.12, 0.12]} />
            <meshToonMaterial gradientMap={TOON} color="#a1887f" />
          </mesh>
          {[-1, -0.3, 0.4, 1].map((x, i) => (
            <mesh key={i} position={[x, 1.7, 0]} castShadow>
              <sphereGeometry args={[0.35, 10, 8]} />
              <meshToonMaterial gradientMap={TOON} color="#689f38" />
            </mesh>
          ))}
        </group>
      );
    case 'patch':
      return (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
            <circleGeometry args={[1.5, 20]} />
            <meshToonMaterial gradientMap={TOON} color="#795548" />
          </mesh>
          {Array.from({ length: 7 }).map((_, i) => {
            const a = (i / 7) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 1.1, 0.12, Math.sin(a) * 1.1]} scale={[1, 0.3, 1]}>
                <sphereGeometry args={[0.3, 8, 6]} />
                <meshToonMaterial gradientMap={TOON} color="#558b2f" />
              </mesh>
            );
          })}
        </group>
      );
  }
}

interface Falling {
  key: number;
  from: [number, number, number];
  to: [number, number, number];
  t: number;
  picked: number;
}

function FruitPlant({ def }: { def: PlantDef }) {
  const [onPlant, setOnPlant] = useState(def.slots.length);
  const [falling, setFalling] = useState<Falling[]>([]);
  const shake = useRef(0);
  const body = useRef<Group>(null);
  const fallRefs = useRef<Map<number, Group>>(new Map());
  const keyN = useRef(0);
  const busy = useRef(false);

  const groundFor = useMemo(
    () => (i: number): [number, number, number] => {
      const a = i * 1.9 + 0.5;
      return [Math.cos(a) * 1.0, def.kind === 'patch' ? 0.3 : 0.2, Math.sin(a) * 0.9 + 1.0];
    },
    [def.kind],
  );

  useFrame((_, dt) => {
    if (body.current) {
      shake.current = Math.max(0, shake.current - dt * 2);
      body.current.rotation.z = Math.sin(shake.current * 30) * 0.05 * shake.current;
    }
    falling.forEach((f) => {
      const g = fallRefs.current.get(f.key);
      if (!g) return;
      if (f.picked > 0) {
        // fly to the player and shrink
        f.picked = Math.min(1, f.picked + dt * 2.2);
        const p = f.picked;
        const px = playerPos.x - def.x;
        const pz = playerPos.z - def.z;
        g.position.set(f.to[0] + (px - f.to[0]) * p, f.to[1] + Math.sin(p * Math.PI) * 1.2 + p * 0.6, f.to[2] + (pz - f.to[2]) * p);
        g.scale.setScalar(1 - p * 0.9);
        return;
      }
      f.t = Math.min(1, f.t + dt * 1.6);
      const t = f.t;
      // fall with a little bounce at the end
      const fallT = Math.min(1, t / 0.75);
      const y = f.from[1] + (f.to[1] - f.from[1]) * (fallT * fallT);
      const bounce = t > 0.75 ? Math.sin(((t - 0.75) / 0.25) * Math.PI) * 0.25 : 0;
      g.position.set(f.from[0] + (f.to[0] - f.from[0]) * fallT, y + bounce, f.from[2] + (f.to[2] - f.from[2]) * fallT);
      g.rotation.z = t * 4;
    });
  });

  const word = getWord(def.fruit);

  const onArrive = () => {
    if (busy.current) return;
    if (onPlant <= 0) {
      void speakEn(`No more ${word.plural ?? word.en}. Wait a little!`);
      useWorld.getState().doAction('wave', 900);
      return;
    }
    busy.current = true;
    const save = useGame.getState();
    const tier = currentTier(save.saves[save.activeId ?? ''] ?? null);
    const maxDrop = [1, 3, 5, 6][tier];
    const k = Math.max(1, Math.min(onPlant, tier === 0 ? 1 + Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * maxDrop)));
    shake.current = 1;
    sfx.whoosh();
    const startIndex = def.slots.length - onPlant;
    const drops: Falling[] = Array.from({ length: k }, (_, i) => ({
      key: keyN.current++,
      from: def.slots[(startIndex + i) % def.slots.length],
      to: groundFor(keyN.current + i),
      t: 0,
      picked: 0,
    }));
    setOnPlant((n) => n - k);
    setFalling((f) => [...f, ...drops]);
    setTimeout(() => sfx.thud(), 500);
    setTimeout(() => {
      void speakEn(k === 1 ? cap(word.en) : `${k} ${word.plural}`);
    }, 650);
    teach(
      { wordId: def.fruit, count: k, kinds: k > 1 ? ['count', 'color', 'what'] : undefined },
      {
        delay: 1400,
        onClose: () => {
          // pick the fruit up
          useWorld.getState().doAction('pick', 700);
          setFalling((fs) => fs.map((f) => (drops.some((d) => d.key === f.key) ? { ...f, picked: 0.01 } : f)));
          useGame.getState().track('fruit', k);
          setTimeout(() => {
            setFalling((fs) => fs.filter((f) => !drops.some((d) => d.key === f.key)));
            sfx.pop();
            busy.current = false;
          }, 650);
          // regrow
          setTimeout(() => setOnPlant((n) => Math.min(def.slots.length, n + k)), 15000);
        },
      },
    );
  };

  const visibleSlots = def.slots.slice(def.slots.length - onPlant);

  return (
    <Tappable id={`plant-${def.fruit}`} at={[def.x, def.z + 1.6]} reach={1.2} onArrive={onArrive} position={[def.x, 0, def.z]}>
      <group ref={body}>
        <PlantBody kind={def.kind} />
        {visibleSlots.map((p, i) => (
          <group key={i} position={p}>
            <FruitMesh kind={def.fruit} />
          </group>
        ))}
      </group>
      {falling.map((f) => (
        <group
          key={f.key}
          ref={(g) => {
            if (g) fallRefs.current.set(f.key, g);
            else fallRefs.current.delete(f.key);
          }}
          position={f.from}
        >
          <FruitMesh kind={def.fruit} />
        </group>
      ))}
    </Tappable>
  );
}

export function Garden() {
  const save = useSave();
  if (!save) return null;
  return (
    <group>
      {/* little fence and sign */}
      <GardenSign />
      {PLANTS.map((p) => (
        <FruitPlant key={p.fruit} def={p} />
      ))}
    </group>
  );
}

function GardenSign() {
  return (
    <Tappable id="garden-sign" at={[9.5, -1]} reach={1.6} onArrive={() => teach({ wordId: 'garden', kinds: ['repeat'] })} position={[9.5, 0, -2.2]}>
      <mesh position={[0, 0.6, 0]} castShadow>
        <boxGeometry args={[0.12, 1.2, 0.12]} />
        <meshToonMaterial gradientMap={TOON} color="#8d6e63" />
      </mesh>
      <mesh position={[0, 1.25, 0]} castShadow>
        <boxGeometry args={[1.3, 0.55, 0.1]} />
        <meshToonMaterial gradientMap={TOON} color="#ffcc80" />
      </mesh>
      <mesh position={[0, 1.25, 0.06]}>
        <circleGeometry args={[0.2, 16]} />
        <meshToonMaterial gradientMap={TOON} color="#e53935" />
      </mesh>
    </Tappable>
  );
}
