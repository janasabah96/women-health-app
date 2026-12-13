import { useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Color, InstancedMesh, Object3D, Path, Shape, type DirectionalLight, type Group } from 'three';
import { useWorld, LAYOUT } from '../game/world';
import { playerPos, Tappable, teach, uiBusy } from './shared';
import { sfx } from '../audio/sfx';

/** Ground with a hole where the pond is. Tap the ground to walk there. */
export function Ground() {
  const geoShape = useMemo(() => {
    const s = new Shape();
    const R = 60;
    s.moveTo(-R, -R);
    s.lineTo(R, -R);
    s.lineTo(R, R);
    s.lineTo(-R, R);
    s.lineTo(-R, -R);
    const hole = new Path();
    // shape space (x, y) becomes world (x, -z) after the -90° turn
    hole.absarc(LAYOUT.pond.x, -LAYOUT.pond.z, LAYOUT.pond.r, 0, Math.PI * 2, true);
    s.holes.push(hole);
    return s;
  }, []);
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (uiBusy()) return;
    if (e.delta > 12) return;
    e.stopPropagation();
    useWorld.getState().walkTo(e.point.x, e.point.z);
    tapMarker.x = e.point.x;
    tapMarker.z = e.point.z;
    tapMarker.t = 1;
  };
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow onClick={onClick}>
        <shapeGeometry args={[geoShape, 48]} />
        <meshStandardMaterial color="#8ed16f" roughness={1} />
      </mesh>
      {/* paths */}
      <Path2 x1={-2.2} z1={-4} x2={-2.2} z2={2} />
      <Path2 x1={-2.2} z1={1} x2={11} z2={1} />
      <Path2 x1={-2.2} z1={1} x2={-9} z2={3} />
      <Path2 x1={-2.2} z1={1} x2={-5} z2={9} />
      <Path2 x1={-2.2} z1={1} x2={2} z2={12} />
      <Path2 x1={2} z1={8} x2={9} z2={11} />
      <TapMarker />
    </group>
  );
}

const tapMarker = { x: 0, z: 0, t: 0 };
function TapMarker() {
  const m = useRef<Group>(null);
  useFrame((_, dt) => {
    if (!m.current) return;
    tapMarker.t = Math.max(0, tapMarker.t - dt * 1.5);
    m.current.visible = tapMarker.t > 0;
    m.current.position.set(tapMarker.x, 0.04, tapMarker.z);
    m.current.scale.setScalar(0.5 + (1 - tapMarker.t) * 0.8);
  });
  return (
    <group ref={m}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.35, 0.5, 24]} />
        <meshBasicMaterial color="white" transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

function Path2({ x1, z1, x2, z2 }: { x1: number; z1: number; x2: number; z2: number }) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const ang = Math.atan2(x2 - x1, z2 - z1);
  return (
    <mesh position={[(x1 + x2) / 2, 0.015, (z1 + z2) / 2]} rotation={[-Math.PI / 2, 0, ang]} receiveShadow>
      <planeGeometry args={[1.6, len + 1.6]} />
      <meshStandardMaterial color="#f1dcae" roughness={1} />
    </mesh>
  );
}

/** Sun light that follows the player so shadows stay sharp near the action. */
export function Lights() {
  const sun = useRef<DirectionalLight>(null);
  const night = useWorld((s) => s.night);
  useFrame(() => {
    const l = sun.current;
    if (!l) return;
    l.position.set(playerPos.x + 8, 18, playerPos.z + 6);
    l.target.position.set(playerPos.x, 0, playerPos.z);
    l.target.updateMatrixWorld();
  });
  return (
    <>
      <hemisphereLight args={[night ? '#3949ab' : '#e8f6ff', night ? '#1a237e' : '#efe2c8', night ? 0.35 : 1.25]} />
      <directionalLight
        ref={sun}
        intensity={night ? 0.25 : 1.6}
        color={night ? '#9fa8da' : '#fff4e0'}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-near={1}
        shadow-camera-far={50}
        shadow-bias={-0.0005}
      />
      <color attach="background" args={[night ? '#1b2350' : '#9bd8ff']} />
      <fog attach="fog" args={[night ? '#1b2350' : '#bfe6ff', 38, 75]} />
    </>
  );
}

function rand(seed: number) {
  const x = Math.sin(seed * 999.13) * 43758.5453;
  return x - Math.floor(x);
}

/** Border trees, flowers and clouds. */
export function Scenery() {
  const trees = useMemo(() => {
    const out: { x: number; z: number; s: number; k: number }[] = [];
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * Math.PI * 2 + rand(i) * 0.1;
      const r = 26 + rand(i + 7) * 5;
      out.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, s: 0.9 + rand(i + 3) * 0.7, k: i % 3 });
    }
    return out;
  }, []);
  return (
    <group>
      {trees.map((t, i) => (
        <BorderTree key={i} {...t} />
      ))}
      <Flowers />
      <Clouds />
      <Sun />
      <Tappable id="tree-deco" at={[-3, -1]} reach={2.5} onArrive={() => teach({ wordId: 'tree', kinds: ['repeat', 'what', 'color'] })} position={[-4.5, 0, -1.5]}>
        <BigTree />
      </Tappable>
    </group>
  );
}

function BorderTree({ x, z, s, k }: { x: number; z: number; s: number; k: number }) {
  const colors = ['#4caf50', '#66bb6a', '#43a047'];
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.28, 1.6, 8]} />
        <meshStandardMaterial color="#8d6e63" />
      </mesh>
      {k === 2 ? (
        <mesh position={[0, 2.4, 0]} castShadow>
          <coneGeometry args={[1.3, 2.8, 8]} />
          <meshStandardMaterial color="#2e7d32" />
        </mesh>
      ) : (
        <>
          <mesh position={[0, 2.2, 0]} castShadow>
            <sphereGeometry args={[1.25, 12, 10]} />
            <meshStandardMaterial color={colors[k]} roughness={0.9} />
          </mesh>
          <mesh position={[0.6, 2.7, 0.2]} castShadow>
            <sphereGeometry args={[0.8, 10, 8]} />
            <meshStandardMaterial color={colors[(k + 1) % 3]} roughness={0.9} />
          </mesh>
        </>
      )}
    </group>
  );
}

function BigTree() {
  return (
    <group>
      <mesh position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.38, 2, 10]} />
        <meshStandardMaterial color="#8d6e63" />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow>
        <sphereGeometry args={[1.5, 14, 12]} />
        <meshStandardMaterial color="#66bb6a" roughness={0.9} />
      </mesh>
      <mesh position={[0.9, 2.3, 0.6]} castShadow>
        <sphereGeometry args={[0.9, 12, 10]} />
        <meshStandardMaterial color="#81c784" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Flowers() {
  const count = 140;
  const setup = (mesh: InstancedMesh | null) => {
    if (!mesh || mesh.userData.done) return;
    const o = new Object3D();
    const palette = ['#f48fb1', '#fff176', '#ffffff', '#ce93d8', '#ff8a65', '#81d4fa'];
    let n = 0;
    for (let i = 0; n < count && i < 2000; i++) {
      const x = (rand(i * 3.1) - 0.5) * 50;
      const z = (rand(i * 7.7) - 0.5) * 50;
      // keep flowers off the house, pond, paths and play areas
      if (x > -9 && x < 9 && z > -17 && z < -3) continue;
      if (Math.hypot(x - LAYOUT.pond.x, z - LAYOUT.pond.z) < LAYOUT.pond.r + 1.5) continue;
      if (Math.hypot(x - LAYOUT.coop.x, z - LAYOUT.coop.z) < 5) continue;
      if (Math.abs(z - 1) < 1.2 && x > -10 && x < 12) continue;
      if (Math.abs(x + 2.2) < 1.2 && z > -4 && z < 2) continue;
      o.position.set(x, 0.12, z);
      o.scale.setScalar(0.6 + rand(i) * 0.6);
      o.updateMatrix();
      mesh.setMatrixAt(n, o.matrix);
      mesh.setColorAt(n, new Color(palette[n % palette.length]));
      n++;
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.userData.done = true;
  };
  return (
    <instancedMesh ref={setup} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.13, 8, 6]} />
      <meshStandardMaterial roughness={0.6} />
    </instancedMesh>
  );
}

function Clouds() {
  const g = useRef<Group>(null);
  useFrame((_, dt) => {
    if (!g.current) return;
    g.current.children.forEach((c, i) => {
      c.position.x += dt * (0.3 + i * 0.05);
      if (c.position.x > 40) c.position.x = -40;
    });
  });
  return (
    <group ref={g}>
      {[
        [-20, 14, -20],
        [5, 16, -28],
        [22, 13, -12],
        [-8, 15, 18],
        [15, 14, 20],
      ].map((p, i) => (
        <group key={i} position={p as [number, number, number]} scale={1 + (i % 2) * 0.4}>
          {[
            [0, 0, 0, 1.6],
            [1.5, -0.2, 0.2, 1.2],
            [-1.5, -0.3, 0, 1.1],
            [0.5, 0.6, 0, 1.1],
          ].map(([x, y, z, r], j) => (
            <mesh key={j} position={[x, y, z]}>
              <sphereGeometry args={[r, 12, 10]} />
              <meshStandardMaterial color="white" roughness={1} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Sun() {
  const g = useRef<Group>(null);
  const night = useWorld((s) => s.night);
  useFrame(({ clock }) => {
    if (g.current) g.current.rotation.z = clock.elapsedTime * 0.2;
  });
  return (
    <group
      position={[18, 17, -30]}
      onClick={(e) => {
        e.stopPropagation();
        if (uiBusy()) return;
        sfx.tap();
        teach({ wordId: 'sun', kinds: ['repeat', 'color'] });
      }}
    >
      <mesh>
        <sphereGeometry args={[2.4, 24, 20]} />
        <meshBasicMaterial color={night ? '#fffde7' : '#ffd54f'} />
      </mesh>
      <group ref={g}>
        {!night &&
          Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 3.4, Math.sin(a) * 3.4, 0]} rotation={[0, 0, a - Math.PI / 2]}>
                <coneGeometry args={[0.4, 1.1, 6]} />
                <meshBasicMaterial color="#ffca28" />
              </mesh>
            );
          })}
      </group>
    </group>
  );
}
