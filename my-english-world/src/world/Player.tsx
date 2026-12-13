import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3, type Group } from 'three';
import { Avatar, type Motion } from '../character/Avatar';
import { useWorld, LAYOUT, type Zone } from '../game/world';
import { useSave } from '../game/store';
import { playerPos, resolve } from './shared';
import { speakEn } from '../voice/tts';
import { planPath } from './nav';

const keys = new Set<string>();

function zoneAt(x: number, z: number): Zone {
  const h = LAYOUT.house;
  if (x > h.x - h.w / 2 && x < h.x + h.w / 2 && z > h.z - h.d / 2 && z < h.z + h.d / 2) return 'house';
  if (Math.hypot(x - LAYOUT.pond.x, z - LAYOUT.pond.z) < LAYOUT.pond.r + 3.2) return 'pond';
  if (Math.hypot(x - LAYOUT.coop.x, z - LAYOUT.coop.z) < 5.5) return 'coop';
  if (x > 8.5 && z < 8.5 && z > -7) return 'garden';
  if (Math.hypot(x - LAYOUT.farm.x, z - LAYOUT.farm.z) < 4.5) return 'farm';
  if (Math.hypot(x - LAYOUT.playground.x, z - LAYOUT.playground.z) < 4.5) return 'playground';
  return null;
}

const ZONE_WORD: Record<Exclude<Zone, null>, string> = {
  house: 'House',
  garden: 'Garden',
  pond: 'Pond',
  coop: 'Chicken coop',
  farm: 'Farm',
  playground: 'Playground',
};

export function Player() {
  const save = useSave();
  const g = useRef<Group>(null);
  const motion = useRef<Motion>({ speed: 0, action: 'idle' });
  const zoneTimer = useRef(0);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      keys.add(e.key.toLowerCase());
    };
    const up = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  const lastTeleport = useRef(0);
  const route = useRef<{ x: number; z: number }[]>([]);
  const routeFor = useRef<{ x: number; z: number } | null>(null);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const w = useWorld.getState();
    const group = g.current;
    if (!group) return;

    if (w.teleport && w.teleport.n !== lastTeleport.current) {
      lastTeleport.current = w.teleport.n;
      playerPos.x = w.teleport.x;
      playerPos.z = w.teleport.z;
    }

    const now = performance.now();
    let action = now < w.actionUntil ? w.action : 'idle';
    const busy = action === 'sleep' || action === 'eat' || action === 'pick' || !!w.lesson;

    // input
    let ix = w.stick.x;
    let iz = w.stick.y;
    if (keys.has('arrowleft') || keys.has('a')) ix -= 1;
    if (keys.has('arrowright') || keys.has('d')) ix += 1;
    if (keys.has('arrowup') || keys.has('w')) iz -= 1;
    if (keys.has('arrowdown') || keys.has('s')) iz += 1;
    const mag = Math.min(1, Math.hypot(ix, iz));

    let vx = 0;
    let vz = 0;
    let speed = 0;
    if (!busy && mag > 0.12) {
      if (w.target || w.pending) useWorld.setState({ target: null, pending: null });
      const run = mag > 0.85;
      const sp = run ? 5.6 : 3.2 * Math.max(0.5, mag);
      vx = (ix / Math.max(mag, 1e-3)) * sp;
      vz = (iz / Math.max(mag, 1e-3)) * sp;
      speed = run ? 2 : 1;
    } else if (!busy && w.target) {
      if (routeFor.current !== w.target) {
        routeFor.current = w.target;
        route.current = planPath(playerPos, w.target);
      }
      // pass through doorway waypoints first
      while (route.current.length > 1 && Math.hypot(route.current[0].x - playerPos.x, route.current[0].z - playerPos.z) < 0.35) route.current.shift();
      const wp = route.current.length > 1 ? route.current[0] : w.target;
      const final = route.current.length <= 1;
      const dx = wp.x - playerPos.x;
      const dz = wp.z - playerPos.z;
      const d = Math.hypot(dx, dz);
      const reach = final ? (w.pending?.reach ?? 0.15) : 0.3;
      if (final && d <= reach) {
        const p = w.pending;
        useWorld.setState({ target: null, pending: null });
        if (p) {
          // face the thing
          playerPos.rot = Math.atan2(dx, dz);
          p.run();
        }
      } else if (d > reach) {
        const run = d > 7;
        const sp = run ? 5.6 : 3.6;
        vx = (dx / d) * sp;
        vz = (dz / d) * sp;
        speed = run ? 2 : 1;
      }
    }

    if (speed > 0) {
      const ox = playerPos.x;
      const oz = playerPos.z;
      const [nx, nz] = resolve(playerPos.x + vx * dt, playerPos.z + vz * dt);
      playerPos.x = nx;
      playerPos.z = nz;
      // stuck against a wall while walking to a target: give up quietly
      if (w.target && Math.hypot(nx - ox, nz - oz) < 0.2 * Math.hypot(vx, vz) * dt) {
        const p = w.pending;
        if (p && Math.hypot(p.x - nx, p.z - nz) < p.reach + 1.6) {
          useWorld.setState({ target: null, pending: null });
          p.run();
        } else if (!p) {
          useWorld.setState({ target: null });
        }
      }
      const targetRot = Math.atan2(vx, vz);
      let diff = targetRot - playerPos.rot;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      playerPos.rot += diff * Math.min(1, dt * 12);
      if (action === 'idle' || action === 'wave' || action === 'cheer') action = speed > 1.5 ? 'run' : 'walk';
    }

    motion.current.speed += (speed - motion.current.speed) * Math.min(1, dt * 10);
    motion.current.action = action;
    group.position.set(playerPos.x, 0, playerPos.z);
    group.rotation.y = action === 'sleep' ? 0 : playerPos.rot;

    zoneTimer.current += dt;
    if (zoneTimer.current > 0.3) {
      zoneTimer.current = 0;
      const z = zoneAt(playerPos.x, playerPos.z);
      if (z !== w.zone) {
        w.setZone(z);
        if (z && !w.lesson) void speakEn(ZONE_WORD[z], { queue: false });
      }
    }
  });

  if (!save) return null;
  return (
    <group ref={g}>
      <Avatar look={save.profile.look} motion={motion} />
      {/* soft ring that shows where you are */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[0.45, 0.55, 32]} />
        <meshBasicMaterial color="#fff59d" transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

/** Third-person camera that follows the player (or a focused object). */
export function CameraRig() {
  const { camera, size } = useThree();
  const look = useRef(new Vector3(playerPos.x, 0, playerPos.z));
  const tmp = useRef(new Vector3());
  if (import.meta.env.DEV) {
    // test hook: world point -> screen pixel
    (window as unknown as Record<string, unknown>).__mewProject = (x: number, y: number, z: number) => {
      const v = new Vector3(x, y, z).project(camera);
      return { x: ((v.x + 1) / 2) * size.width, y: ((1 - v.y) / 2) * size.height };
    };
  }
  useFrame((_, dt) => {
    const w = useWorld.getState();
    const aspect = size.width / Math.max(1, size.height);
    const portrait = aspect < 0.85 ? 1.35 : 1;
    const f = w.focus;
    const zoom = (f ? f.zoom : w.zoom) * portrait;
    const tx = f ? f.x : playerPos.x;
    const ty = f ? f.y : 0.6;
    const tz = f ? f.z : playerPos.z;
    const k = 1 - Math.pow(0.02, dt);
    look.current.lerp(tmp.current.set(tx, ty, tz), k);
    camera.position.lerp(tmp.current.set(tx, ty + 10.5 * zoom, tz + 11 * zoom), k);
    camera.lookAt(look.current);
  });
  return null;
}
