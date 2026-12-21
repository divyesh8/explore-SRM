import { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { CAMPUS_WALL_SEGMENTS } from '../../data/campusMap';
import { WORLD_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';
import { stdMat } from '../../utils/materials';

/**
 * Diagonal North-West SRM KTR compound boundary wall running parallel to GST Road (~35.2 deg NE),
 * flanking both the Pink-and-White SRM Main Arch Gate opening and the Gate 4 opening.
 */
export function MainGateAndWall({ includePhysics = true }: { includePhysics?: boolean }) {
  const shadowsOn = useGameStore((s) => s.settings.graphics !== 'low');
  const wallPlaster = useMemo(() => stdMat('#ebe3d5', 0.88), []);
  const pierPink = useMemo(() => stdMat('#c96b84', 0.82), []);
  const capTerracotta = useMemo(() => stdMat('#8e3b4e', 0.78), []);
  const railDark = useMemo(() => stdMat('#2c323b', 0.5, 0.65), []);

  const spans = useMemo(() => {
    const out: { cx: number; cz: number; len: number; yaw: number; piers: number[] }[] = [];
    for (const poly of CAMPUS_WALL_SEGMENTS) {
      for (let i = 0; i < poly.length - 1; i++) {
        const [x1, z1] = poly[i];
        const [x2, z2] = poly[i + 1];
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        if (len < 1) continue;
        const bays = Math.max(1, Math.round(len / 9));
        const piers: number[] = [];
        for (let k = 0; k <= bays; k++) {
          piers.push(-len * 0.5 + (k / bays) * len);
        }
        out.push({
          cx: (x1 + x2) * 0.5,
          cz: (z1 + z2) * 0.5,
          len,
          yaw: Math.atan2(dx, dz),
          piers,
        });
      }
    }
    return out;
  }, []);

  return (
    <group>
      {spans.map((sp, idx) => (
        <group key={idx} position={[sp.cx, 0, sp.cz]} rotation={[0, sp.yaw, 0]}>
          <mesh position={[0, 0.92, 0]} material={wallPlaster} castShadow={shadowsOn} receiveShadow={shadowsOn}>
            <boxGeometry args={[0.32, 1.84, sp.len]} />
          </mesh>
          <mesh position={[0, 2.38, 0]} material={railDark}>
            <boxGeometry args={[0.07, 0.07, sp.len]} />
          </mesh>
          {sp.piers.map((pz, pIdx) => (
            <group key={pIdx} position={[0, 0, pz]}>
              <mesh position={[0, 1.32, 0]} material={pierPink} castShadow={shadowsOn}>
                <boxGeometry args={[0.56, 2.64, 0.56]} />
              </mesh>
              <mesh position={[0, 2.71, 0]} material={capTerracotta}>
                <boxGeometry args={[0.68, 0.14, 0.68]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          {spans.map((sp, idx) => (
            <CuboidCollider
              key={idx}
              args={[0.28, 1.4, sp.len * 0.5]}
              position={[sp.cx, 1.4, sp.cz]}
              rotation={[0, sp.yaw, 0]}
              collisionGroups={WORLD_COLLISION}
            />
          ))}
        </RigidBody>
      )}
    </group>
  );
}
