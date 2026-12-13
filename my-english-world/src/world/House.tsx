/**
 * The family house, open like a doll's house (low front wall, no roof) so the camera sees in.
 * Rooms: living room, kitchen, bedroom, bathroom. Doors open, lights switch, the fridge opens,
 * the drawer slides, the character eats, sleeps and brushes teeth.
 */
import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import type { Group, PointLight } from 'three';
import { useWorld } from '../game/world';
import { Box, Ball, Cyl, Tappable, teach, playerPos, addBox } from './shared';
import { sfx } from '../audio/sfx';
import { speakEn } from '../voice/tts';
import { FruitMesh } from './Garden';
import { TOON } from './toon';

const WALL = '#fff7ec';
const WALL_IN = '#ffe8d1';
const T = 0.3;

/** Static colliders for walls and big furniture. Called once by World. */
export function houseColliders() {
  // outer walls
  addBox(-8.15, 8.15, -16.15, -15.85);
  addBox(-8.15, -7.85, -16, -4);
  addBox(7.85, 8.15, -16, -4);
  // front, with a door gap at x -3 .. -1.4
  addBox(-8, -3, -4.15, -3.85);
  addBox(-1.4, 8, -4.15, -3.85);
  // inner wall x = 0 with two gaps
  addBox(-0.15, 0.15, -16, -13.8);
  addBox(-0.15, 0.15, -12.2, -7.8);
  addBox(-0.15, 0.15, -6.2, -4);
  // inner wall z = -10 with two gaps
  addBox(-8, -4.8, -10.15, -9.85);
  addBox(-3.2, 3.2, -10.15, -9.85);
  addBox(4.8, 8, -10.15, -9.85);
  // furniture
  addBox(-7.7, -6.6, -8.4, -5.6); // sofa
  addBox(6.6, 7.8, -9.9, -8.7); // fridge
  addBox(3.8, 6.6, -9.9, -8.9); // counter
  addBox(-7.1, -4.9, -15.9, -12.6); // bed
  addBox(5, 7.6, -15.6, -13.4); // bath
}

function Walls() {
  return (
    <group>
      {/* floors */}
      <Box p={[-4, 0.01, -7]} s={[8, 0.02, 6]} c="#f3d3a6" shadow={false} />
      <Box p={[4, 0.01, -7]} s={[8, 0.02, 6]} c="#fff1c1" shadow={false} />
      <Box p={[-4, 0.01, -13]} s={[8, 0.02, 6]} c="#e3d7f7" shadow={false} />
      <Box p={[4, 0.01, -13]} s={[8, 0.02, 6]} c="#d2f0f7" shadow={false} />
      {/* kitchen checker */}
      {Array.from({ length: 12 }).map((_, i) => (
        <Box key={i} p={[0.67 + (i % 6) * 1.33, 0.025, -9.3 + Math.floor(i / 6) * 2.6 + (i % 2) * 1.3]} s={[1.33, 0.01, 1.3]} c="#ffe082" shadow={false} />
      ))}
      {/* outer walls */}
      <Box p={[0, 1.5, -16]} s={[16.3, 3, T]} c={WALL} />
      <Box p={[-8, 1.5, -10]} s={[T, 3, 12]} c={WALL} />
      <Box p={[8, 1.5, -10]} s={[T, 3, 12]} c={WALL} />
      <Box p={[-5.5, 0.35, -4]} s={[5, 0.7, T]} c={WALL} />
      <Box p={[3.3, 0.35, -4]} s={[9.4, 0.7, T]} c={WALL} />
      {/* skirting colour band on the front wall */}
      <Box p={[-5.5, 0.72, -4]} s={[5.05, 0.08, T + 0.05]} c="#ffab91" />
      <Box p={[3.3, 0.72, -4]} s={[9.45, 0.08, T + 0.05]} c="#ffab91" />
      {/* inner walls */}
      <Box p={[0, 0.8, -14.9]} s={[T, 1.6, 2.2]} c={WALL_IN} />
      <Box p={[0, 0.8, -10]} s={[T, 1.6, 4.4]} c={WALL_IN} />
      <Box p={[0, 0.8, -5.1]} s={[T, 1.6, 2.2]} c={WALL_IN} />
      <Box p={[-6.4, 0.8, -10]} s={[3.2, 1.6, T]} c={WALL_IN} />
      <Box p={[0, 0.8, -10]} s={[6.4, 1.6, T]} c={WALL_IN} />
      <Box p={[6.4, 0.8, -10]} s={[3.2, 1.6, T]} c={WALL_IN} />
      {/* windows on the back wall */}
      {[-5, 5].map((x) => (
        <group key={x} position={[x, 1.8, -15.83]}>
          <Box p={[0, 0, 0]} s={[1.6, 1.1, 0.05]} c="#b3e5fc" shadow={false} />
          <Box p={[0, 0, 0.03]} s={[0.08, 1.1, 0.03]} c="#ffffff" shadow={false} />
          <Box p={[0, 0, 0.03]} s={[1.6, 0.08, 0.03]} c="#ffffff" shadow={false} />
        </group>
      ))}
      {/* roof trim so the house reads as a house */}
      <Box p={[0, 3.05, -16]} s={[16.6, 0.15, 0.5]} c="#ef6c5a" />
      <Box p={[-8, 3.05, -10]} s={[0.5, 0.15, 12.4]} c="#ef6c5a" />
      <Box p={[8, 3.05, -10]} s={[0.5, 0.15, 12.4]} c="#ef6c5a" />
    </group>
  );
}

function Door() {
  const hinge = useRef<Group>(null);
  const forced = useRef(0);
  useFrame((_, dt) => {
    if (!hinge.current) return;
    forced.current = Math.max(0, forced.current - dt);
    const near = Math.hypot(playerPos.x + 2.2, playerPos.z + 4) < 2.3;
    const want = near || forced.current > 0 ? -1.75 : 0;
    const cur = hinge.current.rotation.y;
    if (Math.abs(want - cur) > 0.3 && Math.abs(want - cur) < 0.35) sfx.door();
    hinge.current.rotation.y = cur + (want - cur) * Math.min(1, dt * 5);
  });
  return (
    <group>
      <Box p={[-3.05, 1.2, -4]} s={[0.15, 2.4, 0.35]} c="#a1887f" />
      <Box p={[-1.35, 1.2, -4]} s={[0.15, 2.4, 0.35]} c="#a1887f" />
      <Box p={[-2.2, 2.45, -4]} s={[1.85, 0.15, 0.35]} c="#a1887f" />
      <Tappable
        id="door"
        at={[-2.2, -2.6]}
        reach={1.4}
        onArrive={() => {
          forced.current = 5;
          sfx.door();
          void speakEn('Open the door!');
          teach({ wordId: 'door', kinds: ['repeat', 'what', 'color'] }, { delay: 900 });
        }}
      >
        <group ref={hinge} position={[-2.95, 0, -4]}>
          <Box p={[0.78, 1.1, 0]} s={[1.5, 2.2, 0.1]} c="#8d6e63" />
          <Box p={[0.78, 1.55, 0.06]} s={[1.0, 0.7, 0.02]} c="#a1887f" shadow={false} />
          <Ball p={[1.35, 1.05, 0.1]} r={0.07} c="#ffd54f" />
        </group>
      </Tappable>
      <Tappable id="house-sign" at={[0.2, -2.6]} reach={1.3} onArrive={() => teach({ wordId: 'house', kinds: ['repeat', 'what'] })} position={[0.2, 0, -3.3]}>
        <Box p={[0, 0.5, 0]} s={[0.1, 1, 0.1]} c="#8d6e63" />
        <group position={[0, 1.15, 0]}>
          <Box p={[0, 0, 0]} s={[0.7, 0.5, 0.08]} c="#ffcc80" />
          <mesh position={[0, 0.42, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.5, 0.5, 0.08]} />
            <meshToonMaterial gradientMap={TOON} color="#ef6c5a" />
          </mesh>
        </group>
      </Tappable>
    </group>
  );
}

function LivingRoom() {
  const [lampOn, setLampOn] = useState(true);
  const [tvOn, setTvOn] = useState(false);
  const light = useRef<PointLight>(null);
  const screen = useRef<Group>(null);
  const ball = useRef<Group>(null);
  const ballT = useRef(0);
  const night = useWorld((s) => s.night);

  useFrame(({ clock }, dt) => {
    if (light.current) light.current.intensity = lampOn ? (night ? 18 : 6) : 0;
    if (screen.current) {
      screen.current.children.forEach((c, i) => {
        c.visible = tvOn;
        c.position.y = Math.sin(clock.elapsedTime * 2 + i) * 0.12;
      });
    }
    if (ball.current) {
      ballT.current = Math.max(0, ballT.current - dt * 0.7);
      const t = ballT.current;
      ball.current.position.y = 0.25 + Math.abs(Math.sin(t * 14)) * t * 1.4;
      ball.current.position.x = -3 + Math.sin((1 - t) * 3) * 0.8 * (t > 0 ? 1 : 0);
      ball.current.rotation.z -= dt * t * 10;
    }
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4, 0.03, -7]} receiveShadow>
        <circleGeometry args={[1.8, 32]} />
        <meshToonMaterial gradientMap={TOON} color="#ffab91" />
      </mesh>
      {/* sofa */}
      <Tappable id="sofa" at={[-5.6, -7]} reach={1.2} onArrive={() => teach({ wordId: 'sofa', kinds: ['repeat', 'what', 'color', 'size'] })} position={[-7.1, 0, -7]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[2.8, 0.5, 1]} radius={0.15} position={[0, 0.4, 0]} castShadow>
          <meshToonMaterial gradientMap={TOON} color="#42a5f5" />
        </RoundedBox>
        <RoundedBox args={[2.8, 0.9, 0.3]} radius={0.12} position={[0, 0.8, -0.4]} castShadow>
          <meshToonMaterial gradientMap={TOON} color="#1e88e5" />
        </RoundedBox>
        {[-1.45, 1.45].map((x) => (
          <RoundedBox key={x} args={[0.3, 0.7, 1]} radius={0.12} position={[x, 0.55, 0]} castShadow>
            <meshToonMaterial gradientMap={TOON} color="#1e88e5" />
          </RoundedBox>
        ))}
        <RoundedBox args={[0.6, 0.5, 0.2]} radius={0.1} position={[-0.8, 0.85, -0.2]} rotation={[0.2, 0, 0.1]}>
          <meshToonMaterial gradientMap={TOON} color="#fff176" />
        </RoundedBox>
      </Tappable>
      {/* coffee table */}
      <Box p={[-4.3, 0.4, -7]} s={[1.4, 0.1, 0.8]} c="#a1887f" />
      {[-0.6, 0.6].map((x) => [-0.3, 0.3].map((z) => <Box key={`${x}${z}`} p={[-4.3 + x, 0.2, -7 + z]} s={[0.08, 0.4, 0.08]} c="#8d6e63" />))}
      {/* lamp */}
      <Tappable
        id="lamp"
        at={[-6.6, -8.4]}
        reach={1.2}
        onArrive={() => {
          sfx.click();
          const next = !lampOn;
          setLampOn(next);
          void speakEn(next ? 'Light on!' : 'Light off!');
          teach({ wordId: 'lamp', kinds: ['repeat', 'what'] }, { delay: 1100 });
        }}
        position={[-7.3, 0, -9.3]}
      >
        <Cyl p={[0, 0.05, 0]} r={0.3} h={0.1} c="#5d4037" />
        <Cyl p={[0, 0.9, 0]} r={0.05} h={1.7} c="#5d4037" />
        <mesh position={[0, 1.85, 0]}>
          <cylinderGeometry args={[0.25, 0.4, 0.45, 16, 1, true]} />
          <meshToonMaterial gradientMap={TOON} color={lampOn ? '#fff59d' : '#f5f5f5'} emissive={lampOn ? '#ffeb3b' : '#000000'} emissiveIntensity={lampOn ? 0.6 : 0} side={2} />
        </mesh>
        <pointLight ref={light} position={[0, 1.7, 0]} distance={7} decay={2} color="#ffe082" />
      </Tappable>
      {/* TV */}
      <Tappable
        id="tv"
        at={[-2.4, -9]}
        reach={1.1}
        onArrive={() => {
          sfx.click();
          setTvOn((v) => !v);
          teach({ wordId: 'tv', kinds: ['repeat', 'what'] }, { delay: 900 });
        }}
        position={[-0.8, 0, -9]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <Box p={[0, 0.3, 0]} s={[1.6, 0.6, 0.5]} c="#8d6e63" />
        <Box p={[0, 1.15, 0]} s={[1.5, 0.95, 0.1]} c="#263238" />
        <mesh position={[0, 1.15, 0.06]}>
          <planeGeometry args={[1.35, 0.8]} />
          <meshBasicMaterial color={tvOn ? '#4fc3f7' : '#37474f'} />
        </mesh>
        <group ref={screen} position={[0, 1.15, 0.08]}>
          {['#ffeb3b', '#ef5350', '#66bb6a'].map((c, i) => (
            <mesh key={i} position={[(i - 1) * 0.35, 0, 0]}>
              <circleGeometry args={[0.12, 16]} />
              <meshBasicMaterial color={c} />
            </mesh>
          ))}
        </group>
      </Tappable>
      {/* ball */}
      <Tappable
        id="ball"
        at={[-3, -5.4]}
        reach={1.2}
        onArrive={() => {
          ballT.current = 1;
          sfx.pop();
          teach({ wordId: 'ball', kinds: ['repeat', 'what', 'color', 'size'] }, { delay: 1200 });
        }}
      >
        <group ref={ball} position={[-3, 0.25, -5.4]}>
          <Ball p={[0, 0, 0]} r={0.25} c="#e53935" />
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[0.25, 0.03, 6, 20]} />
            <meshToonMaterial gradientMap={TOON} color="#ffffff" />
          </mesh>
        </group>
      </Tappable>
    </group>
  );
}

function Kitchen() {
  const [fridgeOpen, setFridgeOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const fridgeDoor = useRef<Group>(null);
  const drawer = useRef<Group>(null);
  useFrame((_, dt) => {
    if (fridgeDoor.current) {
      const want = fridgeOpen ? 1.9 : 0;
      fridgeDoor.current.rotation.y += (want - fridgeDoor.current.rotation.y) * Math.min(1, dt * 5);
    }
    if (drawer.current) {
      const want = drawerOpen ? 0.55 : 0;
      drawer.current.position.z += (want - drawer.current.position.z) * Math.min(1, dt * 6);
    }
  });

  return (
    <group>
      {/* fridge */}
      <group position={[7.2, 0, -9.3]}>
        <Tappable
          id="fridge"
          at={[6.2, -7.6]}
          reach={1.2}
          onArrive={() => {
            sfx.door();
            setFridgeOpen((v) => !v);
            if (!fridgeOpen) {
              void speakEn('Open the fridge!');
              teach({ wordId: 'fridge', kinds: ['repeat', 'what', 'color', 'size'] }, { delay: 1000 });
            }
          }}
        >
          <RoundedBox args={[1.2, 2.3, 1]} radius={0.08} position={[0, 1.15, 0]} castShadow>
            <meshToonMaterial gradientMap={TOON} color="#eceff1" />
          </RoundedBox>
          <group ref={fridgeDoor} position={[-0.6, 0, 0.52]}>
            <RoundedBox args={[1.2, 2.25, 0.08]} radius={0.03} position={[0.6, 1.15, 0]} castShadow>
              <meshToonMaterial gradientMap={TOON} color="#ffffff" />
            </RoundedBox>
            <Box p={[1.05, 1.4, 0.07]} s={[0.06, 0.6, 0.06]} c="#90a4ae" />
            <Ball p={[0.4, 1.8, 0.06]} r={0.08} c="#ef5350" />
          </group>
        </Tappable>
        {/* inside: shelves + food */}
        <Box p={[0, 0.9, 0.05]} s={[1.05, 0.04, 0.85]} c="#cfd8dc" shadow={false} />
        <Box p={[0, 1.6, 0.05]} s={[1.05, 0.04, 0.85]} c="#cfd8dc" shadow={false} />
        {fridgeOpen && (
          <>
            <Tappable id="milk" at={[6.6, -7.6]} reach={1.3} instant onArrive={() => teach({ wordId: 'milk', kinds: ['repeat', 'what', 'color'] })}>
              <group position={[-0.25, 1.15, 0.2]}>
                <Box p={[0, 0, 0]} s={[0.25, 0.45, 0.25]} c="#ffffff" />
                <Box p={[0, 0.05, 0.13]} s={[0.2, 0.15, 0.01]} c="#42a5f5" shadow={false} />
                <mesh position={[0, 0.3, 0]} rotation={[0, Math.PI / 4, 0]}>
                  <coneGeometry args={[0.18, 0.18, 4]} />
                  <meshToonMaterial gradientMap={TOON} color="#ffffff" />
                </mesh>
              </group>
            </Tappable>
            <Tappable id="fridge-egg" at={[6.6, -7.6]} reach={1.3} instant onArrive={() => teach({ wordId: 'egg', kinds: ['repeat', 'what', 'color'] })}>
              <group position={[0.25, 1.73, 0.2]}>
                {[0, 0.16].map((x) => (
                  <mesh key={x} position={[x - 0.08, 0.04, 0]} scale={[0.8, 1, 0.8]}>
                    <sphereGeometry args={[0.09, 10, 8]} />
                    <meshToonMaterial gradientMap={TOON} color="#fff8e1" />
                  </mesh>
                ))}
              </group>
            </Tappable>
            <Tappable id="fridge-water" at={[6.6, -7.6]} reach={1.3} instant onArrive={() => teach({ wordId: 'water', kinds: ['repeat'] })}>
              <group position={[0.25, 1.15, 0.2]}>
                <Cyl p={[0, 0, 0]} r={0.09} h={0.45} c="#81d4fa" />
              </group>
            </Tappable>
          </>
        )}
      </group>
      {/* counter with stove and a drawer */}
      <group position={[5.2, 0, -9.4]}>
        <Box p={[0, 0.5, 0]} s={[2.8, 1, 0.9]} c="#80cbc4" />
        <Box p={[0, 1.02, 0]} s={[2.9, 0.06, 1]} c="#eceff1" />
        {[-0.9, -0.4].map((x) => (
          <mesh key={x} position={[x, 1.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.12, 0.18, 20]} />
            <meshToonMaterial gradientMap={TOON} color="#37474f" />
          </mesh>
        ))}
        <Tappable
          id="drawer"
          at={[5.6, -7.8]}
          reach={1.2}
          onArrive={() => {
            sfx.click();
            setDrawerOpen((v) => !v);
            void speakEn(drawerOpen ? 'Close the drawer!' : 'Open the drawer!');
            teach({ wordId: 'drawer', kinds: ['repeat', 'what'] }, { delay: 1100 });
          }}
        >
          <group ref={drawer}>
            <Box p={[0.6, 0.75, 0.42]} s={[1.1, 0.35, 0.12]} c="#4db6ac" />
            <Box p={[0.6, 0.75, 0.5]} s={[0.35, 0.06, 0.05]} c="#ffffff" />
          </group>
        </Tappable>
      </group>
      {/* table, chairs, fruit bowl */}
      <Tappable id="table" at={[3.5, -5.2]} reach={1.2} onArrive={() => teach({ wordId: 'table', kinds: ['repeat', 'what', 'color'] })}>
        <Cyl p={[3.5, 0.85, -6.8]} r={0.9} h={0.08} c="#bcaaa4" seg={24} />
        <Cyl p={[3.5, 0.42, -6.8]} r={0.1} h={0.85} c="#8d6e63" />
        <Cyl p={[3.5, 0.03, -6.8]} r={0.45} h={0.06} c="#8d6e63" />
      </Tappable>
      {[
        [2.2, -6.8, Math.PI / 2],
        [4.8, -6.8, -Math.PI / 2],
      ].map(([x, z, r], i) => (
        <Tappable key={i} id={`chair-${i}`} at={[x, z + 1.2]} reach={1} onArrive={() => teach({ wordId: 'chair', kinds: ['repeat', 'what', 'color'] })} position={[x, 0, z]} rotation={[0, r, 0]}>
          <Box p={[0, 0.5, 0]} s={[0.6, 0.08, 0.6]} c="#ffb74d" />
          <Box p={[0, 0.9, -0.27]} s={[0.6, 0.75, 0.08]} c="#ffa726" />
          {[-0.25, 0.25].map((a) => [-0.25, 0.25].map((b) => <Box key={`${a}${b}`} p={[a, 0.25, b]} s={[0.06, 0.5, 0.06]} c="#8d6e63" />))}
        </Tappable>
      ))}
      <Tappable
        id="fruit-bowl"
        at={[3.5, -5.3]}
        reach={1.3}
        onArrive={() => {
          useWorld.getState().doAction('eat', 2200);
          sfx.munch();
          void speakEn('Yummy! I eat an apple.');
          teach({ wordId: 'apple', kinds: ['repeat', 'what', 'color'] }, { delay: 2300 });
        }}
        position={[3.5, 0.95, -6.8]}
      >
        <mesh>
          <sphereGeometry args={[0.35, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          <meshToonMaterial gradientMap={TOON} color="#ce93d8" side={2} />
        </mesh>
        {[
          [-0.12, 0.05, 0],
          [0.12, 0.05, 0.05],
          [0, 0.12, -0.1],
        ].map((p, i) => (
          <group key={i} position={p as [number, number, number]} scale={0.6}>
            <FruitMesh kind={i === 1 ? 'orange' : 'apple'} />
          </group>
        ))}
      </Tappable>
    </group>
  );
}

function Bedroom() {
  const goToSleep = () => {
    const w = useWorld.getState();
    void speakEn('Good night!');
    playerPos.x = -6;
    playerPos.z = -13.4;
    w.doAction('sleep', 4200);
    w.setNight(true);
    setTimeout(() => sfx.snore(), 900);
    setTimeout(() => sfx.snore(), 2200);
    setTimeout(() => {
      w.setNight(false);
      playerPos.x = -4.2;
      playerPos.z = -13;
      w.doAction('cheer', 1500);
      void speakEn('Good morning! Wake up!');
      teach({ wordId: 'bed', kinds: ['repeat', 'what'] }, { delay: 1800 });
    }, 4300);
  };
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.5, 0.03, -12.6]}>
        <circleGeometry args={[1.2, 24]} />
        <meshToonMaterial gradientMap={TOON} color="#b39ddb" />
      </mesh>
      <Tappable id="bed" at={[-4.2, -13.5]} reach={1.2} onArrive={goToSleep} position={[-6, 0, -14.2]}>
        <Box p={[0, 0.25, 0]} s={[2, 0.5, 3.1]} c="#8d6e63" />
        <Box p={[0, 0.9, -1.5]} s={[2.1, 1.3, 0.15]} c="#a1887f" />
        <Box p={[0, 0.6, 0.1]} s={[1.9, 0.25, 2.9]} c="#ffffff" />
        <Box p={[0, 0.76, 0.55]} s={[1.95, 0.1, 2]} c="#7e57c2" />
      </Tappable>
      <Tappable id="pillow" at={[-4.2, -14.6]} reach={1.2} onArrive={() => teach({ wordId: 'pillow', kinds: ['repeat', 'what', 'color'] })} position={[-6, 0.85, -15.1]}>
        <RoundedBox args={[1.2, 0.25, 0.6]} radius={0.12}>
          <meshToonMaterial gradientMap={TOON} color="#fffde7" />
        </RoundedBox>
      </Tappable>
      {/* teddy bear */}
      <Tappable id="teddy" at={[-2.2, -13.6]} reach={1.1} onArrive={() => teach({ wordId: 'teddy', kinds: ['repeat', 'what', 'color'] })} position={[-2, 0, -15]}>
        <Ball p={[0, 0.35, 0]} r={0.32} c="#a1887f" />
        <Ball p={[0, 0.85, 0]} r={0.24} c="#a1887f" />
        {[-0.18, 0.18].map((x) => (
          <Ball key={x} p={[x, 1.05, 0]} r={0.09} c="#8d6e63" />
        ))}
        <Ball p={[0, 0.8, 0.2]} r={0.08} c="#d7ccc8" />
        {[-0.08, 0.08].map((x) => (
          <Ball key={x} p={[x, 0.9, 0.21]} r={0.03} c="#212121" shadow={false} />
        ))}
      </Tappable>
      {/* stars on the wall */}
      {[
        [-3, 2.4],
        [-2.3, 2.0],
        [-1.6, 2.5],
      ].map(([x, y], i) => (
        <mesh key={i} position={[x, y, -15.83]}>
          <circleGeometry args={[0.15, 5]} />
          <meshBasicMaterial color="#fff176" />
        </mesh>
      ))}
    </group>
  );
}

function Bathroom() {
  const bubbles = useRef<Group>(null);
  const bubbleT = useRef(0);
  useFrame((_, dt) => {
    bubbleT.current = Math.max(0, bubbleT.current - dt * 0.3);
    if (bubbles.current) {
      bubbles.current.children.forEach((c, i) => {
        const t = (performance.now() / 1000 + i * 0.37) % 1;
        c.position.y = 0.9 + t * (0.4 + bubbleT.current * 1.5);
        c.scale.setScalar(0.6 + bubbleT.current + Math.sin(t * Math.PI) * 0.3);
      });
    }
  });
  return (
    <group>
      <Tappable
        id="bath"
        at={[6.2, -12.4]}
        reach={1.2}
        onArrive={() => {
          bubbleT.current = 1;
          sfx.splash();
          void speakEn('Take a bath!');
          teach({ wordId: 'bath', kinds: ['repeat', 'what', 'color'] }, { delay: 1100 });
        }}
        position={[6.3, 0, -14.5]}
      >
        <RoundedBox args={[2.5, 0.9, 1.9]} radius={0.3} position={[0, 0.45, 0]} castShadow>
          <meshToonMaterial gradientMap={TOON} color="#ffffff" />
        </RoundedBox>
        <Box p={[0, 0.86, 0]} s={[2.1, 0.05, 1.5]} c="#81d4fa" shadow={false} />
        <group ref={bubbles}>
          {Array.from({ length: 8 }).map((_, i) => (
            <Ball key={i} p={[Math.cos(i * 2.1) * 0.7, 0.9, Math.sin(i * 2.1) * 0.5]} r={0.12} c="#e1f5fe" shadow={false} />
          ))}
        </group>
      </Tappable>
      <Tappable id="sink" at={[2, -14.2]} reach={1.1} onArrive={() => teach({ wordId: 'sink', kinds: ['repeat', 'what', 'color'] })} position={[2, 0, -15.5]}>
        <Cyl p={[0, 0.45, 0]} r={0.12} h={0.9} c="#eceff1" />
        <Cyl p={[0, 0.95, 0]} r={0.45} r2={0.3} h={0.2} c="#ffffff" />
        <Box p={[0, 1.15, -0.3]} s={[0.08, 0.3, 0.08]} c="#b0bec5" />
        <Box p={[0, 2, -0.3]} s={[0.9, 0.9, 0.05]} c="#b3e5fc" />
      </Tappable>
      <Tappable
        id="toothbrush"
        at={[3.2, -14.2]}
        reach={1.1}
        onArrive={() => {
          useWorld.getState().doAction('eat', 2000);
          void speakEn('Brush your teeth!');
          teach({ wordId: 'toothbrush', kinds: ['repeat', 'what'] }, { delay: 2100 });
        }}
        position={[2.7, 1.0, -15.4]}
      >
        <Cyl p={[0, 0.1, 0]} r={0.08} h={0.2} c="#4dd0e1" />
        <Box p={[0, 0.3, 0]} s={[0.04, 0.35, 0.04]} c="#ff7043" />
        <Box p={[0, 0.48, 0.03]} s={[0.05, 0.08, 0.06]} c="#ffffff" />
      </Tappable>
    </group>
  );
}

export function House() {
  return (
    <group>
      <Walls />
      <Door />
      <LivingRoom />
      <Kitchen />
      <Bedroom />
      <Bathroom />
    </group>
  );
}
