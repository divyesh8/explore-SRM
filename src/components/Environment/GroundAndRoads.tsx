import { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { FOOTPATHS, GREEN_AREAS, PARKING, ROADS, WORLD_BOUNDS } from '../../data/campusMap';
import { WORLD_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';
import { Builder } from '../../utils/geometryBuilder';
import { stdMat, texMat } from '../../utils/materials';
import { getRoadTexture } from '../../utils/textures';
import { BuilderGroup } from './BuilderGroup';

export function GroundAndRoads({ includePhysics = true }: { includePhysics?: boolean }) {
  const shadowsOn = useGameStore((s) => s.settings.graphics !== 'low');

  const groundMat = useMemo(() => texMat('grass', [120, 100], '#889c60', 0.96), []);
  const outerSoilMat = useMemo(() => texMat('soil', [140, 140], '#a58a67', 0.98), []);
  const lawnMat = useMemo(() => texMat('grass', [16, 12], '#668f3d', 0.93), []);
  const fieldMat = useMemo(() => texMat('field', [20, 16], '#6f9242', 0.92), []);
  const waterMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#235978',
        roughness: 0.14,
        metalness: 0.55,
      }),
    [],
  );
  const trackMat = useMemo(() => stdMat('#b3563d', 0.86), []);
  const parkingMat = useMemo(() => texMat('asphalt', [8, 6], '#55585e', 0.9), []);
  const stripeWhite = useMemo(() => stdMat('#ecebe4', 0.8), []);
  const stripeYellow = useMemo(() => stdMat('#e3b42b', 0.75), []);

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
        y: 0.015 + idx * 0.0015,
        width,
        length,
        rotZ: alongX ? Math.PI / 2 : 0,
        mat,
      };
    });
  }, []);

  const built = useMemo(() => {
    const b = new Builder();

    // Interlocking paver footpaths & landmark forecourt plazas
    for (const fp of FOOTPATHS) {
      b.boxMinMax(fp.x1, 0, fp.z1, fp.x2, 0.06, fp.z2, 'pavers', false);
    }

    // Planted & kerbed road medians along SRM Main Avenue and GST Road
    const aveMedians: [number, number][] = [
      [-178, -135],
      [-101, 10],
      [22, 60],
    ];
    for (const [x1, x2] of aveMedians) {
      b.boxMinMax(x1, 0, 17.2, x2, 0.16, 18.8, 'kerb', true);
      b.boxMinMax(x1 + 0.3, 0.16, 17.4, x2 - 0.3, 0.2, 18.6, 'grass', false);
    }
    // GST Road divider outside gate (split for Arch Gate crossing z = 8..28)
    b.boxMinMax(-203.6, 0, -205, -202.4, 0.18, 6, 'kerb', true);
    b.boxMinMax(-203.6, 0, 30, -202.4, 0.18, 155, 'kerb', true);

    // Potheri Lake stone promenade balustrade along south & east banks
    b.boxMinMax(-232, 0, -103, -167, 0.55, -101.8, 'granite', true);
    b.boxMinMax(-168.5, 0, -185, -167, 0.55, -101.8, 'granite', true);

    return { meshes: b.build(), colliders: b.colliders };
  }, []);

  const bw = WORLD_BOUNDS.x2 - WORLD_BOUNDS.x1;
  const bd = WORLD_BOUNDS.z2 - WORLD_BOUNDS.z1;
  const bcx = (WORLD_BOUNDS.x1 + WORLD_BOUNDS.x2) / 2;
  const bcz = (WORLD_BOUNDS.z1 + WORLD_BOUNDS.z2) / 2;

  return (
    <group>
      {/* Distant Chennai coastal plain horizon */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[bcx, -0.05, bcz]} material={outerSoilMat}>
        <planeGeometry args={[1600, 1600]} />
      </mesh>

      {/* Main SRM KTR campus ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[bcx, 0, bcz]} material={groundMat} receiveShadow={shadowsOn}>
        <planeGeometry args={[bw + 80, bd + 80]} />
      </mesh>

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[(bw + 80) / 2, 0.5, (bd + 80) / 2]} position={[bcx, -0.5, bcz]} collisionGroups={WORLD_COLLISION} />
          {/* World perimeter walls */}
          <CuboidCollider args={[bw / 2, 10, 0.5]} position={[bcx, 5, WORLD_BOUNDS.z1]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[bw / 2, 10, 0.5]} position={[bcx, 5, WORLD_BOUNDS.z2]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[0.5, 10, bd / 2]} position={[WORLD_BOUNDS.x1, 5, bcz]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[0.5, 10, bd / 2]} position={[WORLD_BOUNDS.x2, 5, bcz]} collisionGroups={WORLD_COLLISION} />
          {/* Potheri Lake water blocker so player cannot walk across water */}
          <CuboidCollider args={[32, 3, 41.5]} position={[-200, 1.5, -143.5]} collisionGroups={WORLD_COLLISION} />
        </RigidBody>
      )}

      {/* Roads */}
      {roadMeshes.map((r) => (
        <mesh
          key={r.id}
          position={[r.cx, r.y, r.cz]}
          rotation={[-Math.PI / 2, 0, r.rotZ]}
          material={r.mat}
          receiveShadow={shadowsOn}
        >
          <planeGeometry args={[r.width, r.length]} />
        </mesh>
      ))}

      {/* Zebra Crossings at Arch Gate (x = -192), UB Plaza (x = -48), and Tech Park (z = -115) */}
      <group position={[-192, 0.032, 18]}>
        {[-5, -3.5, -2, -0.5, 1, 2.5, 4, 5.5].map((z) => (
          <mesh key={z} position={[0, 0, z]} rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
            <planeGeometry args={[3.2, 0.8]} />
          </mesh>
        ))}
      </group>
      <group position={[-177, 0.034, 18]}>
        {[-5.4, -4.1, -2.8, 2.8, 4.1, 5.4].map((z, idx) => (
          <mesh key={z} position={[0, 0, z]} rotation={[-Math.PI / 2, 0, 0]} material={idx % 2 === 0 ? stripeYellow : stripeWhite}>
            <planeGeometry args={[0.5, 1.0]} />
          </mesh>
        ))}
      </group>

      {/* Lawns, Athletic Turf & Potheri Lake Water */}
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

      {/* Terracotta athletic track apron & football pitch chalk lines at SRM Sports Ground (center x=228, z=18) */}
      <mesh position={[228, 0.011, 18]} rotation={[-Math.PI / 2, 0, 0]} material={trackMat}>
        <planeGeometry args={[82, 66]} />
      </mesh>
      <group position={[228, 0.025, 18]}>
        {[
          [0, -27.5, 62, 0.18],
          [0, 27.5, 62, 0.18],
          [-31, 0, 0.18, 55],
          [31, 0, 0.18, 55],
          [0, 0, 62, 0.15],
        ].map(([x, z, w, d], i) => (
          <mesh key={i} position={[x, 0, z]} rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
            <planeGeometry args={[w, d]} />
          </mesh>
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
          <ringGeometry args={[7.2, 7.38, 36]} />
        </mesh>
      </group>

      {/* Parking zones & white bay lines */}
      {PARKING.map((p, idx) => (
        <group key={idx}>
          <mesh
            position={[(p.x1 + p.x2) / 2, 0.014, (p.z1 + p.z2) / 2]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={parkingMat}
            receiveShadow={shadowsOn}
          >
            <planeGeometry args={[p.x2 - p.x1, p.z2 - p.z1]} />
          </mesh>
        </group>
      ))}

      <BuilderGroup meshes={built.meshes} colliders={built.colliders} includePhysics={includePhysics} />
    </group>
  );
}
