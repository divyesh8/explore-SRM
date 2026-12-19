import { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { FOOTPATHS, GREEN_AREAS, PARKING, ROADS, ROUNDABOUTS, WORLD_BOUNDS } from '../../data/campusMap';
import { WORLD_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';
import { Builder } from '../../utils/geometryBuilder';
import { stdMat, texMat } from '../../utils/materials';
import { getRoadTexture } from '../../utils/textures';
import { BuilderGroup } from './BuilderGroup';

export function GroundAndRoads({ includePhysics = true }: { includePhysics?: boolean }) {
  const shadowsOn = useGameStore((s) => s.settings.graphics !== 'low');

  const groundMat = useMemo(() => texMat('grass', [190, 140], '#869a5e', 0.96), []);
  const outerSoilMat = useMemo(() => texMat('soil', [200, 200], '#a58a67', 0.98), []);
  const lawnMat = useMemo(() => texMat('grass', [16, 12], '#658f3c', 0.93), []);
  const fieldMat = useMemo(() => texMat('field', [20, 16], '#6e9141', 0.92), []);
  const roundAsphalt = useMemo(() => texMat('asphalt', [4, 4], '#494b4f', 0.9), []);
  const waterMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#215878', roughness: 0.14, metalness: 0.55 }),
    [],
  );
  const trackMat = useMemo(() => stdMat('#b3563d', 0.86), []);
  const parkingMat = useMemo(() => texMat('asphalt', [8, 6], '#55585e', 0.9), []);
  const stripeWhite = useMemo(() => stdMat('#ecebe4', 0.8), []);
  const kerbPink = useMemo(() => stdMat('#d45b7a', 0.8), []);

  const roadMeshes = useMemo(() => {
    return ROADS.map((r, idx) => {
      const w = r.x2 - r.x1;
      const d = r.z2 - r.z1;
      const alongX = r.axis === 'x';
      const width = alongX ? d : w;
      const length = alongX ? w : d;
      const tex = getRoadTexture(r.lanes, Boolean(r.median), Math.max(1, Math.round(length / 12)));
      const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
      return {
        id: r.id,
        cx: (r.x1 + r.x2) / 2,
        cz: (r.z1 + r.z2) / 2,
        y: 0.015 + (idx % 12) * 0.001,
        width,
        length,
        rotZ: alongX ? Math.PI / 2 : 0,
        mat,
      };
    });
  }, []);

  const built = useMemo(() => {
    const b = new Builder();

    for (const fp of FOOTPATHS) {
      b.boxMinMax(fp.x1, 0, fp.z1, fp.x2, 0.06, fp.z2, 'pavers', false);
    }

    // Planted avenue medians (Entrance Ave, Central Blvd & Tech Park Blvd)
    const medians: [number, number, number][] = [
      [-455, -306, 136],
      [-264, -26, 136],
      [-10, 182, 136],
      [-172, -34, -82],
      [-2, 182, -82],
    ];
    for (const [x1, x2, zc] of medians) {
      b.boxMinMax(x1, 0, zc - 0.75, x2, 0.16, zc + 0.75, 'kerb', true);
      b.boxMinMax(x1 + 0.3, 0.16, zc - 0.55, x2 - 0.3, 0.2, zc + 0.55, 'grass', false);
    }

    return { meshes: b.build(), colliders: b.colliders };
  }, []);

  const bw = WORLD_BOUNDS.x2 - WORLD_BOUNDS.x1;
  const bd = WORLD_BOUNDS.z2 - WORLD_BOUNDS.z1;
  const bcx = (WORLD_BOUNDS.x1 + WORLD_BOUNDS.x2) / 2;
  const bcz = (WORLD_BOUNDS.z1 + WORLD_BOUNDS.z2) / 2;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[bcx, -0.05, bcz]} material={outerSoilMat}>
        <planeGeometry args={[2400, 2400]} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[bcx, 0, bcz]} material={groundMat} receiveShadow={shadowsOn}>
        <planeGeometry args={[bw + 100, bd + 100]} />
      </mesh>

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[(bw + 100) / 2, 0.5, (bd + 100) / 2]} position={[bcx, -0.5, bcz]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[bw / 2, 10, 0.5]} position={[bcx, 5, WORLD_BOUNDS.z1]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[bw / 2, 10, 0.5]} position={[bcx, 5, WORLD_BOUNDS.z2]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[0.5, 10, bd / 2]} position={[WORLD_BOUNDS.x1, 5, bcz]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[0.5, 10, bd / 2]} position={[WORLD_BOUNDS.x2, 5, bcz]} collisionGroups={WORLD_COLLISION} />
          {/* Potheri Lake water blocker */}
          <CuboidCollider args={[20.5, 3, 92.5]} position={[-534.5, 1.5, -172.5]} collisionGroups={WORLD_COLLISION} />
        </RigidBody>
      )}

      {/* Centreline Roads */}
      {roadMeshes.map((r) => (
        <mesh key={r.id} position={[r.cx, r.y, r.cz]} rotation={[-Math.PI / 2, 0, r.rotZ]} material={r.mat} receiveShadow={shadowsOn}>
          <planeGeometry args={[r.width, r.length]} />
        </mesh>
      ))}

      {/* Circular Asphalt Roundabouts (including Clock Tower Roundabout!) */}
      {ROUNDABOUTS.map((rb) => (
        <group key={rb.id} position={[rb.x, 0.028, rb.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={roundAsphalt} receiveShadow={shadowsOn}>
            <ringGeometry args={[rb.innerR, rb.outerR, 40]} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} material={stripeWhite}>
            <ringGeometry args={[rb.outerR - 0.35, rb.outerR, 40]} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} material={kerbPink}>
            <ringGeometry args={[rb.innerR, rb.innerR + 0.45, 36]} />
          </mesh>
          {rb.id !== 'clock-tower-roundabout' && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={lawnMat}>
              <circleGeometry args={[rb.innerR, 32]} />
            </mesh>
          )}
        </group>
      ))}

      {/* GST Road Zebra Crossing between Potheri Station (-532) & SRM Pink Arch Gate (-470) */}
      <group position={[-502, 0.032, 136]}>
        {[-6, -4, -2, 0, 2, 4, 6].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
            <planeGeometry args={[1.0, 3.8]} />
          </mesh>
        ))}
      </group>

      {GREEN_AREAS.map((g) => (
        <mesh
          key={g.id}
          position={[(g.x1 + g.x2) / 2, g.kind === 'water' ? 0.03 : 0.013, (g.z1 + g.z2) / 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={g.kind === 'water' ? waterMat : g.kind === 'field' ? fieldMat : lawnMat}
          receiveShadow={shadowsOn}
        >
          <planeGeometry args={[g.x2 - g.x1, g.z2 - g.z1]} />
        </mesh>
      ))}

      {/* Sports Ground Track Apron & Football Pitch Markings (centered at x=150, z=-4) */}
      <mesh position={[150, 0.011, -4]} rotation={[-Math.PI / 2, 0, 0]} material={trackMat}>
        <planeGeometry args={[76, 62]} />
      </mesh>
      <group position={[150, 0.025, -4]}>
        {[
          [0, -27.5, 58, 0.18],
          [0, 27.5, 58, 0.18],
          [-29, 0, 0.18, 55],
          [29, 0, 0.18, 55],
          [0, 0, 58, 0.15],
        ].map(([x, z, w, d], i) => (
          <mesh key={i} position={[x, 0, z]} rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
            <planeGeometry args={[w, d]} />
          </mesh>
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
          <ringGeometry args={[7.0, 7.2, 36]} />
        </mesh>
      </group>

      {PARKING.map((p, idx) => (
        <mesh
          key={idx}
          position={[(p.x1 + p.x2) / 2, 0.014, (p.z1 + p.z2) / 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={parkingMat}
          receiveShadow={shadowsOn}
        >
          <planeGeometry args={[p.x2 - p.x1, p.z2 - p.z1]} />
        </mesh>
      ))}

      <BuilderGroup meshes={built.meshes} colliders={built.colliders} includePhysics={includePhysics} />
    </group>
  );
}
