/**
 * Cartoon character built from simple shapes (placeholder art: swap for a rigged glTF model later
 * by keeping the same props). Animated procedurally: walk, run, pick, eat, sleep, cheer, wave.
 */
import { useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { Look } from './look';
import type { PlayerAction } from '../game/world';
import { TOON } from '../world/toon';

export interface Motion {
  /** 0 = still, 1 = walk, 2 = run */
  speed: number;
  action: PlayerAction;
}

interface Props {
  look: Look;
  motion?: MutableRefObject<Motion>;
  /** used in menus: no motion ref, just a gentle idle or a wave */
  pose?: PlayerAction;
  scale?: number;
}

export function Avatar({ look, motion, pose = 'idle', scale = 1 }: Props) {
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const head = useRef<Group>(null);
  const armL = useRef<Group>(null);
  const armR = useRef<Group>(null);
  const legL = useRef<Group>(null);
  const legR = useRef<Group>(null);
  const zzz = useRef<Group>(null);
  const phase = useRef(Math.random() * 10);

  useFrame((_, dt) => {
    const m = motion?.current ?? { speed: 0, action: pose };
    const speed = m.speed;
    phase.current += dt * (speed > 0.05 ? 6 + speed * 3 : 2);
    const t = phase.current;
    const swing = speed > 0.05 ? Math.sin(t) * (0.5 + 0.25 * Math.min(speed, 2)) : 0;
    const a = m.action;
    if (
      !root.current ||
      !body.current ||
      !armL.current ||
      !armR.current ||
      !legL.current ||
      !legR.current ||
      !head.current
    )
      return;

    // defaults
    let rootRotX = 0;
    let rootY = 0;
    let bodyRotX = 0;
    let armLX = -swing;
    let armRX = swing;
    let armLZ = -0.12;
    let armRZ = 0.12;
    let legLX = swing;
    let legRX = -swing;
    let headRotX = 0;
    let headRotZ = 0;

    if (speed > 0.05) {
      rootY = Math.abs(Math.sin(t)) * 0.06 * Math.min(speed, 2);
      bodyRotX = 0.08 * Math.min(speed, 2);
    } else {
      rootY = Math.sin(t * 1.2) * 0.015;
      headRotZ = Math.sin(t * 0.7) * 0.05;
    }

    switch (a) {
      case 'pick':
        bodyRotX = 0.6;
        armLX = -1.2;
        armRX = -1.2;
        headRotX = 0.2;
        break;
      case 'eat':
        armRX = -2.2 + Math.sin(t * 8) * 0.2;
        armRZ = -0.3;
        headRotX = Math.sin(t * 8) * 0.06;
        break;
      case 'sleep':
        rootRotX = -Math.PI / 2;
        rootY = 0.95; // lying on the mattress
        armLX = 0;
        armRX = 0;
        legLX = 0;
        legRX = 0;
        break;
      case 'cheer':
        rootY = Math.abs(Math.sin(t * 2.2)) * 0.35;
        armLZ = -2.6;
        armRZ = 2.6;
        armLX = 0;
        armRX = 0;
        break;
      case 'wave':
        armRZ = 2.5 + Math.sin(t * 6) * 0.35;
        armRX = 0;
        break;
    }

    const k = Math.min(1, dt * 12);
    const lerp = (cur: number, to: number) => cur + (to - cur) * k;
    root.current.rotation.x = lerp(root.current.rotation.x, rootRotX);
    root.current.position.y = lerp(root.current.position.y, rootY);
    body.current.rotation.x = lerp(body.current.rotation.x, bodyRotX);
    armL.current.rotation.x = lerp(armL.current.rotation.x, armLX);
    armR.current.rotation.x = lerp(armR.current.rotation.x, armRX);
    armL.current.rotation.z = lerp(armL.current.rotation.z, armLZ);
    armR.current.rotation.z = lerp(armR.current.rotation.z, armRZ);
    legL.current.rotation.x = lerp(legL.current.rotation.x, legLX);
    legR.current.rotation.x = lerp(legR.current.rotation.x, legRX);
    head.current.rotation.x = lerp(head.current.rotation.x, headRotX);
    head.current.rotation.z = lerp(head.current.rotation.z, headRotZ);
    if (zzz.current) {
      zzz.current.visible = a === 'sleep';
      zzz.current.position.y = 1.2 + ((t * 0.3) % 1) * 0.6;
    }
  });

  const girl = look.gender === 'girl';

  return (
    <group scale={scale}>
      <group ref={root}>
        {/* legs */}
        {[
          [legL, -0.12],
          [legR, 0.12],
        ].map(([ref, x]) => (
          <group key={String(x)} ref={ref as MutableRefObject<Group>} position={[x as number, 0.52, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <capsuleGeometry args={[0.1, 0.26, 4, 10]} />
              <meshToonMaterial gradientMap={TOON} color={girl ? look.skin : look.pants} />
            </mesh>
            <mesh position={[0, -0.44, 0.05]} castShadow>
              <boxGeometry args={[0.2, 0.12, 0.3]} />
              <meshToonMaterial gradientMap={TOON} color={look.shoes} />
            </mesh>
          </group>
        ))}

        <group ref={body} position={[0, 0.5, 0]}>
          {/* torso */}
          {girl ? (
            <>
              <mesh position={[0, 0.3, 0]} castShadow>
                <capsuleGeometry args={[0.22, 0.22, 4, 12]} />
                <meshToonMaterial gradientMap={TOON} color={look.shirt} />
              </mesh>
              <mesh position={[0, 0.08, 0]} castShadow>
                <cylinderGeometry args={[0.22, 0.38, 0.36, 16]} />
                <meshToonMaterial gradientMap={TOON} color={look.pants} />
              </mesh>
            </>
          ) : (
            <>
              <mesh position={[0, 0.3, 0]} castShadow>
                <capsuleGeometry args={[0.25, 0.24, 4, 12]} />
                <meshToonMaterial gradientMap={TOON} color={look.shirt} />
              </mesh>
              <mesh position={[0, 0.06, 0]} castShadow>
                <cylinderGeometry args={[0.25, 0.25, 0.16, 16]} />
                <meshToonMaterial gradientMap={TOON} color={look.pants} />
              </mesh>
            </>
          )}

          {/* arms */}
          {[
            [armL, -0.31, 0.12],
            [armR, 0.31, -0.12],
          ].map(([ref, x]) => (
            <group key={String(x)} ref={ref as MutableRefObject<Group>} position={[x as number, 0.5, 0]}>
              <mesh position={[0, -0.18, 0]} castShadow>
                <capsuleGeometry args={[0.075, 0.24, 4, 8]} />
                <meshToonMaterial gradientMap={TOON} color={look.shirt} />
              </mesh>
              <mesh position={[0, -0.38, 0]} castShadow>
                <sphereGeometry args={[0.08, 12, 10]} />
                <meshToonMaterial gradientMap={TOON} color={look.skin} />
              </mesh>
            </group>
          ))}

          {/* head */}
          <group ref={head} position={[0, 0.92, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.36, 24, 20]} />
              <meshToonMaterial gradientMap={TOON} color={look.skin} />
            </mesh>
            {/* face: big, soft anime eyes with two catch-lights, rosy cheeks, small smile */}
            {[-0.125, 0.125].map((x) => (
              <group key={x} position={[x, -0.035, 0.324]} rotation={[0, x * 1.6, 0]}>
                <mesh scale={[1, 1.38, 0.55]}>
                  <sphereGeometry args={[0.06, 16, 12]} />
                  <meshBasicMaterial color="#3a2418" />
                </mesh>
                <mesh position={[0, -0.022, 0.018]} scale={[0.78, 0.8, 0.4]}>
                  <sphereGeometry args={[0.06, 14, 10]} />
                  <meshBasicMaterial color="#7a4a2c" />
                </mesh>
                <mesh position={[x > 0 ? -0.018 : 0.018, 0.03, 0.034]}>
                  <sphereGeometry args={[0.02, 10, 8]} />
                  <meshBasicMaterial color="white" />
                </mesh>
                <mesh position={[x > 0 ? 0.016 : -0.016, -0.03, 0.033]}>
                  <sphereGeometry args={[0.009, 8, 6]} />
                  <meshBasicMaterial color="white" />
                </mesh>
                {/* brow */}
                <mesh position={[0, 0.115, 0.004]} rotation={[0, 0, x > 0 ? -0.12 : 0.12]} scale={[1, 0.28, 0.3]}>
                  <sphereGeometry args={[0.05, 10, 6]} />
                  <meshBasicMaterial color={look.hairColor} />
                </mesh>
              </group>
            ))}
            {[-0.21, 0.21].map((x) => (
              <mesh key={x} position={[x, -0.115, 0.28]} scale={[1.3, 0.75, 0.4]}>
                <sphereGeometry args={[0.05, 12, 8]} />
                <meshBasicMaterial color="#ff9e9e" transparent opacity={0.5} depthWrite={false} />
              </mesh>
            ))}
            <mesh position={[0, -0.155, 0.33]} rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[0.042, 0.013, 6, 12, Math.PI]} />
              <meshBasicMaterial color="#a8443d" />
            </mesh>
            <Hair look={look} />
            <AccessoryMesh look={look} />
          </group>
        </group>
        <group ref={zzz} visible={false} position={[0.3, 1.2, 0.4]}>
          {[0, 0.18, 0.36].map((d, i) => (
            <mesh key={i} position={[d * 0.6, d, 0]}>
              <torusGeometry args={[0.05 + i * 0.02, 0.012, 6, 12]} />
              <meshBasicMaterial color="#90caf9" />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

function Hair({ look }: { look: Look }) {
  const c = look.hairColor;
  const mat = <meshToonMaterial gradientMap={TOON} color={c} />;
  const cap = (
    <mesh position={[0, 0.06, -0.02]} scale={[1.05, 0.9, 1.05]} castShadow>
      <sphereGeometry args={[0.36, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      {mat}
    </mesh>
  );
  switch (look.hairStyle) {
    case 'short':
      return (
        <group>
          {cap}
          <mesh position={[0.06, 0.22, 0.2]} scale={[1, 0.4, 0.55]} rotation={[0, 0, -0.25]}>
            <sphereGeometry args={[0.28, 14, 10]} />
            {mat}
          </mesh>
        </group>
      );
    case 'spiky':
      return (
        <group>
          {cap}
          {[-0.18, -0.06, 0.06, 0.18].map((x, i) => (
            <mesh key={i} position={[x, 0.36, 0.02]} rotation={[0, 0, -x * 1.5]}>
              <coneGeometry args={[0.08, 0.22, 6]} />
              {mat}
            </mesh>
          ))}
        </group>
      );
    case 'curly':
      return (
        <group>
          {Array.from({ length: 14 }).map((_, i) => {
            const a = (i / 14) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.3, 0.2 + Math.sin(i * 1.7) * 0.06, Math.sin(a) * 0.3 - 0.04]}>
                <sphereGeometry args={[0.13, 10, 8]} />
                {mat}
              </mesh>
            );
          })}
          <mesh position={[0, 0.3, 0]}>
            <sphereGeometry args={[0.25, 12, 10]} />
            {mat}
          </mesh>
        </group>
      );
    case 'long':
      return (
        <group>
          {cap}
          <mesh position={[0, -0.12, -0.18]} castShadow>
            <capsuleGeometry args={[0.3, 0.35, 4, 12]} />
            {mat}
          </mesh>
          {[-0.3, 0.3].map((x) => (
            <mesh key={x} position={[x, -0.15, 0.02]}>
              <capsuleGeometry args={[0.09, 0.4, 4, 8]} />
              {mat}
            </mesh>
          ))}
        </group>
      );
    case 'ponytail':
      return (
        <group>
          {cap}
          <mesh position={[0, 0.12, -0.42]} rotation={[-0.5, 0, 0]} castShadow>
            <capsuleGeometry args={[0.11, 0.32, 4, 8]} />
            {mat}
          </mesh>
        </group>
      );
    case 'buns':
      return (
        <group>
          {cap}
          {[-0.26, 0.26].map((x) => (
            <mesh key={x} position={[x, 0.32, -0.05]} castShadow>
              <sphereGeometry args={[0.14, 14, 12]} />
              {mat}
            </mesh>
          ))}
        </group>
      );
  }
}

function AccessoryMesh({ look }: { look: Look }) {
  switch (look.accessory) {
    case 'cap':
      return (
        <group position={[0, 0.2, 0]}>
          <mesh scale={[1.08, 0.75, 1.08]}>
            <sphereGeometry args={[0.36, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshToonMaterial gradientMap={TOON} color="#e53935" />
          </mesh>
          <mesh position={[0, 0.01, 0.34]} rotation={[0.15, 0, 0]}>
            <boxGeometry args={[0.42, 0.03, 0.26]} />
            <meshToonMaterial gradientMap={TOON} color="#c62828" />
          </mesh>
        </group>
      );
    case 'bow':
      return (
        <group position={[0.2, 0.32, 0.12]} rotation={[0, 0, -0.4]}>
          {[-0.08, 0.08].map((x) => (
            <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <coneGeometry args={[0.08, 0.14, 4]} />
              <meshToonMaterial gradientMap={TOON} color="#ff4081" />
            </mesh>
          ))}
          <mesh>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshToonMaterial gradientMap={TOON} color="#f50057" />
          </mesh>
        </group>
      );
    case 'glasses':
      return (
        <group position={[0, 0.03, 0.34]}>
          {[-0.12, 0.12].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <torusGeometry args={[0.08, 0.015, 6, 16]} />
              <meshToonMaterial gradientMap={TOON} color="#37474f" />
            </mesh>
          ))}
          <mesh>
            <boxGeometry args={[0.08, 0.015, 0.015]} />
            <meshToonMaterial gradientMap={TOON} color="#37474f" />
          </mesh>
        </group>
      );
    case 'crown':
      return (
        <group position={[0, 0.38, 0]}>
          <mesh>
            <cylinderGeometry args={[0.2, 0.2, 0.1, 10, 1, true]} />
            <meshToonMaterial gradientMap={TOON} color="#ffd54f" side={2} />
          </mesh>
          {Array.from({ length: 5 }).map((_, i) => {
            const a = (i / 5) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.19, 0.1, Math.sin(a) * 0.19]}>
                <coneGeometry args={[0.04, 0.1, 4]} />
                <meshToonMaterial gradientMap={TOON} color="#ffca28" />
              </mesh>
            );
          })}
        </group>
      );
    case 'headphones':
      return (
        <group>
          <mesh position={[0, 0.12, 0]}>
            <torusGeometry args={[0.38, 0.03, 6, 20, Math.PI]} />
            <meshToonMaterial gradientMap={TOON} color="#7e57c2" />
          </mesh>
          {[-0.37, 0.37].map((x) => (
            <mesh key={x} position={[x, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.1, 0.1, 0.08, 14]} />
              <meshToonMaterial gradientMap={TOON} color="#5e35b1" />
            </mesh>
          ))}
        </group>
      );
    default:
      return null;
  }
}
