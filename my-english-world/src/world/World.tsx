import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Ground, Lights, Scenery } from './Environment';
import { House, houseColliders } from './House';
import { Garden, PLANTS } from './Garden';
import { Pond } from './Pond';
import { Coop } from './Coop';
import { Family } from './Family';
import { Playground, Farm } from './Outdoors';
import { Player, CameraRig } from './Player';
import { addBox, addCircle, colliders } from './shared';
import { LAYOUT } from '../game/world';

let collidersReady = false;
function setupColliders() {
  if (collidersReady) return;
  collidersReady = true;
  colliders.length = 0;
  houseColliders();
  addCircle(LAYOUT.pond.x, LAYOUT.pond.z, LAYOUT.pond.r + 0.25);
  addCircle(-4.5, -1.5, 0.5); // big tree
  for (const p of PLANTS) addCircle(p.x, p.z, p.kind === 'patch' ? 1.2 : p.kind === 'vine' ? 0.5 : 0.45);
  addBox(LAYOUT.coop.x - 5.3, LAYOUT.coop.x - 3.1, LAYOUT.coop.z - 1.3, LAYOUT.coop.z + 1.3); // coop house
}

export function World() {
  setupColliders();
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ fov: 45, near: 0.5, far: 140, position: [0, 12, 12] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'none' }}
    >
      <Lights />
      <Suspense fallback={null}>
        <Ground />
        <Scenery />
        <House />
        <Garden />
        <Pond />
        <Coop />
        <Playground />
        <Farm />
        <Family />
        <Player />
      </Suspense>
      <CameraRig />
    </Canvas>
  );
}
