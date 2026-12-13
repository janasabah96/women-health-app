import { useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import {
  BackSide,
  CanvasTexture,
  Color,
  InstancedMesh,
  Object3D,
  Path,
  RepeatWrapping,
  Shape,
  SRGBColorSpace,
  type DirectionalLight,
  type Group,
} from 'three';
import { useWorld, LAYOUT } from '../game/world';
import { playerPos, Tappable, teach, uiBusy } from './shared';
import { sfx } from '../audio/sfx';
import { TOON } from './toon';

function rnd(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Hand-painted meadow: soft overlapping dabs of greens and a few warm yellow ones, like a
 * watercolor background. Drawn once on a canvas and tiled every 9 m.
 */
function paintMeadow() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = '#8fc65e';
  g.fillRect(0, 0, 512, 512);
  const dabs = ['#7fb84f', '#9fd16a', '#86bf55', '#a9d873', '#78ad4a', '#b9dc7a', '#c9de86'];
  for (let i = 0; i < 520; i++) {
    const x = rnd(i) * 512;
    const y = rnd(i + 999) * 512;
    const r = 10 + rnd(i + 77) * 38;
    const col = dabs[Math.floor(rnd(i + 5) * dabs.length)];
    // draw wrapped copies so the tile has no seams
    for (const ox of [-512, 0, 512])
      for (const oy of [-512, 0, 512]) {
        const grad = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
        grad.addColorStop(0, col + 'aa');
        grad.addColorStop(1, col + '00');
        g.fillStyle = grad;
        g.beginPath();
        g.ellipse(x + ox, y + oy, r * 1.4, r, rnd(i + 3) * Math.PI, 0, Math.PI * 2);
        g.fill();
      }
  }
  // tiny grass strokes
  g.lineCap = 'round';
  for (let i = 0; i < 900; i++) {
    const x = rnd(i + 4000) * 512;
    const y = rnd(i + 8000) * 512;
    g.strokeStyle = rnd(i + 12) > 0.5 ? 'rgba(70,120,45,0.35)' : 'rgba(210,235,150,0.35)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + (rnd(i + 9) - 0.5) * 4, y - 5 - rnd(i + 2) * 6);
    g.stroke();
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(1 / 9, 1 / 9);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Ground with a hole where the pond is. Tap the ground to walk there. */
export function Ground() {
  const meadow = useMemo(paintMeadow, []);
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
        <meshToonMaterial gradientMap={TOON} map={meadow} color="#ffffff" />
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
      <meshToonMaterial gradientMap={TOON} color="#e6c891" />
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
      <hemisphereLight args={[night ? '#3949ab' : '#dff1ff', night ? '#1a237e' : '#e9dcb4', night ? 0.4 : 0.95]} />
      <directionalLight
        ref={sun}
        intensity={night ? 0.3 : 1.55}
        color={night ? '#9fa8da' : '#fff0d2'}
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
      <color attach="background" args={[night ? '#1b2350' : '#a9d9f2']} />
      <fog attach="fog" args={[night ? '#1b2350' : '#d6ecef', 40, 95]} />
      <SkyDome night={night} />
    </>
  );
}

function rand(seed: number) {
  const x = Math.sin(seed * 999.13) * 43758.5453;
  return x - Math.floor(x);
}

const SKY_VERT = `
varying vec3 vDir;
void main() {
  vDir = normalize(position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const SKY_FRAG = `
uniform vec3 top;
uniform vec3 mid;
uniform vec3 horizon;
varying vec3 vDir;
void main() {
  float h = clamp(vDir.y, -1.0, 1.0);
  vec3 c = mix(horizon, mid, smoothstep(0.0, 0.28, h));
  c = mix(c, top, smoothstep(0.28, 0.9, h));
  gl_FragColor = vec4(c, 1.0);
}`;

/** Painted sky: deep blue overhead fading to a warm, hazy horizon. Follows the camera. */
function SkyDome({ night }: { night: boolean }) {
  const ref = useRef<Group>(null);
  const uniforms = useMemo(
    () => ({ top: { value: new Color() }, mid: { value: new Color() }, horizon: { value: new Color() } }),
    [],
  );
  uniforms.top.value.set(night ? '#0d1436' : '#3f8fd6');
  uniforms.mid.value.set(night ? '#1d2a62' : '#8fcbef');
  uniforms.horizon.value.set(night ? '#2c3a78' : '#e6f3e8');
  useFrame(({ camera }) => {
    ref.current?.position.copy(camera.position);
  });
  return (
    <group ref={ref}>
      <mesh renderOrder={-1}>
        <sphereGeometry args={[130, 32, 16]} />
        <shaderMaterial
          vertexShader={SKY_VERT}
          fragmentShader={SKY_FRAG}
          uniforms={uniforms}
          side={BackSide}
          depthWrite={false}
          fog={false}
        />
      </mesh>
    </group>
  );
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
      <Tappable
        id="tree-deco"
        at={[-3, -1]}
        reach={2.5}
        onArrive={() => teach({ wordId: 'tree', kinds: ['repeat', 'what', 'color'] })}
        position={[-4.5, 0, -1.5]}
      >
        <BigTree />
      </Tappable>
    </group>
  );
}

const LEAF = ['#5b9d3b', '#6fae45', '#4f8c36'];
const LEAF_LIGHT = ['#94c85a', '#a5d064', '#86bd52'];
const BARK = '#7a5a43';

/** Puffy, painterly tree: a cluster of soft leaf clouds with a lighter top where the sun hits. */
function BorderTree({ x, z, s, k }: { x: number; z: number; s: number; k: number }) {
  if (k === 2) {
    return (
      <group position={[x, 0, z]} scale={s}>
        <mesh position={[0, 0.8, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.3, 1.6, 8]} />
          <meshToonMaterial gradientMap={TOON} color={BARK} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, 1.9 + i * 0.85, 0]} castShadow>
            <coneGeometry args={[1.45 - i * 0.35, 1.7, 9]} />
            <meshToonMaterial gradientMap={TOON} color={i === 2 ? '#6aa84a' : '#3f7d3a'} />
          </mesh>
        ))}
      </group>
    );
  }
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.3, 1.6, 8]} />
        <meshToonMaterial gradientMap={TOON} color={BARK} />
      </mesh>
      {(
        [
          [0, 2.1, 0, 1.2, LEAF[k]],
          [0.85, 2.0, 0.3, 0.85, LEAF[(k + 1) % 3]],
          [-0.8, 2.05, -0.2, 0.9, LEAF[(k + 2) % 3]],
          [0.1, 2.0, -0.8, 0.8, LEAF[k]],
          [0.25, 2.85, 0.15, 0.85, LEAF_LIGHT[k]],
        ] as const
      ).map(([px, py, pz, r, c], i) => (
        <mesh key={i} position={[px, py, pz]} castShadow>
          <sphereGeometry args={[r, 12, 10]} />
          <meshToonMaterial gradientMap={TOON} color={c} />
        </mesh>
      ))}
    </group>
  );
}

function BigTree() {
  return (
    <group>
      <mesh position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.42, 2, 10]} />
        <meshToonMaterial gradientMap={TOON} color={BARK} />
      </mesh>
      {(
        [
          [0, 2.7, 0, 1.45, LEAF[0]],
          [1.1, 2.4, 0.5, 1.0, LEAF[1]],
          [-1.1, 2.5, 0.2, 1.05, LEAF[2]],
          [0.2, 2.4, -1.0, 1.0, LEAF[1]],
          [-0.3, 2.3, 1.0, 0.95, LEAF[0]],
          [0.3, 3.6, 0.2, 1.0, LEAF_LIGHT[0]],
          [-0.6, 3.3, -0.4, 0.7, LEAF_LIGHT[2]],
        ] as const
      ).map(([px, py, pz, r, c], i) => (
        <mesh key={i} position={[px, py, pz]} castShadow>
          <sphereGeometry args={[r, 14, 12]} />
          <meshToonMaterial gradientMap={TOON} color={c} />
        </mesh>
      ))}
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
      <meshToonMaterial gradientMap={TOON} />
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
            [0, 0, 0, 1.9],
            [1.8, -0.35, 0.2, 1.4],
            [-1.8, -0.4, 0, 1.3],
            [0.7, 0.9, 0, 1.4],
            [-0.8, 0.7, 0.3, 1.1],
            [3.1, -0.6, 0, 0.9],
            [-3.0, -0.7, 0.2, 0.8],
          ].map(([x, y, z, r], j) => (
            <mesh key={j} position={[x, y, z]} scale={[1, 0.82, 1]}>
              <sphereGeometry args={[r, 14, 10]} />
              <meshToonMaterial
                gradientMap={TOON}
                color="#ffffff"
                emissive="#c4d8ea"
                emissiveIntensity={0.35}
                fog={false}
              />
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
