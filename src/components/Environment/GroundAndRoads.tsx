import { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { FOOTPATHS, GREEN_AREAS, PARKING, ROADS, WORLD_BOUNDS } from '../../data/campusMap';
import { WORLD_COLLISION } from '../../game/PhysicsManager';
import { Builder } from '../../utils/geometryBuilder';
import { stdMat, texMat } from '../../utils/materials';
import { getRoadTexture } from '../../utils/textures';
import { BuilderGroup } from './BuilderGroup';
import { useGameStore } from '../../store/gameStore';

export function GroundAndRoads({ includePhysics = true }: { includePhysics?: boolean }) {
  const shadowsOn = useGameStore((s) => s.settings.graphics !== 'low');

  const groundMat = useMemo(() => texMat('grass', [75, 75], '#8da064', 0.96), []);
  const outerSoilMat = useMemo(() => texMat('soil', [90, 90], '#a58a67', 0.98), []);
  const lawnMat = useMemo(() => texMat('grass', [14, 10], '#6f9442', 0.93), []);
  const fieldMat = useMemo(() => texMat('field', [18, 18], '#759645', 0.92), []);
  const parkingMat = useMemo(() => texMat('asphalt', [8, 5], '#585a5e', 0.9), []);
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
        y: 0.014 + idx * 0.002,
        width,
        length,
        rotZ: alongX ? Math.PI / 2 : 0,
        mat,
      };
    });
  }, []);

  const built = useMemo(() => {
    const b = new Builder();

    // Interlocking paver footpaths (raised 7cm above ground with concrete kerb)
    for (const fp of FOOTPATHS) {
      b.boxMinMax(fp.x1, 0, fp.z1, fp.x2, 0.07, fp.z2, 'pavers', false);
    }

    // Main Avenue planted median (split around cross-road intersection z=16..24)
    const medianSegments: [number, number][] = [
      [26, 113],
      [-58, 14],
    ];
    for (const [z1, z2] of medianSegments) {
      b.boxMinMax(-1.05, 0, z1, 1.05, 0.16, z2, 'kerb', true);
      b.boxMinMax(-0.85, 0.16, z1 + 0.2, 0.85, 0.2, z2 - 0.2, 'grass', false);
      // Alternating black-and-white Indian median kerb blocks along ends
      for (let i = 0; i < 6; i++) {
        const mat = i % 2 === 0 ? 'black' : 'trim';
        b.box(-1.02, 0.09, z2 - 0.3 - i * 0.6, 0.1, 0.16, 0.55, mat);
        b.box(1.02, 0.09, z2 - 0.3 - i * 0.6, 0.1, 0.16, 0.55, mat);
      }
    }

    // Central lawn low brick border
    const lawn = GREEN_AREAS.find((g) => g.id === 'central-lawn');
    if (lawn) {
      const t = 0.22;
      b.boxMinMax(lawn.x1, 0, lawn.z1, lawn.x2, 0.14, lawn.z1 + t, 'brick', false);
      b.boxMinMax(lawn.x1, 0, lawn.z2 - t, lawn.x2, 0.14, lawn.z2, 'brick', false);
      b.boxMinMax(lawn.x1, 0, lawn.z1, lawn.x1 + t, 0.14, lawn.z2, 'brick', false);
      b.boxMinMax(lawn.x2 - t, 0, lawn.z1, lawn.x2, 0.14, lawn.z2, 'brick', false);
    }

    // Sports ground football goalposts (at z = -57 and z = -3, centred at x = -62.5)
    const gx = -62.5;
    for (const [gz, dir] of [
      [-56.5, -1],
      [-3.5, 1],
    ] as const) {
      const gw = 7.32;
      const gh = 2.44;
      b.cyl(gx - gw / 2, gh / 2, gz, 0.06, 0.06, gh, 'trim', { collide: true });
      b.cyl(gx + gw / 2, gh / 2, gz, 0.06, 0.06, gh, 'trim', { collide: true });
      b.cyl(gx, gh, gz, 0.06, 0.06, gw + 0.12, 'trim', { rotZ: Math.PI / 2 });
      // back stanchions
      b.cyl(gx - gw / 2, gh / 2, gz + dir * 1.4, 0.04, 0.04, gh, 'steel');
      b.cyl(gx + gw / 2, gh / 2, gz + dir * 1.4, 0.04, 0.04, gh, 'steel');
      b.box(gx - gw / 2, gh, gz + dir * 0.7, 0.07, 0.07, 1.4, 'steel');
      b.box(gx + gw / 2, gh, gz + dir * 0.7, 0.07, 0.07, 1.4, 'steel');
      b.box(gx, 0.05, gz + dir * 1.4, gw, 0.07, 0.07, 'steel');
    }

    // Academic block forecourt paving plaza
    b.boxMinMax(10, 0, 50, 22.2, 0.05, 74, 'pavers', false);
    // Canteen forecourt paving
    b.boxMinMax(-20, 0, 62, -10, 0.05, 76, 'pavers', false);

    return { meshes: b.build(), colliders: b.colliders };
  }, []);

  const bw = WORLD_BOUNDS.x2 - WORLD_BOUNDS.x1;
  const bd = WORLD_BOUNDS.z2 - WORLD_BOUNDS.z1;
  const bcx = (WORLD_BOUNDS.x1 + WORLD_BOUNDS.x2) / 2;
  const bcz = (WORLD_BOUNDS.z1 + WORLD_BOUNDS.z2) / 2;

  return (
    <group>
      {/* Distant horizon apron */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 20]} material={outerSoilMat}>
        <planeGeometry args={[900, 900]} />
      </mesh>

      {/* Main campus ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[bcx, 0, bcz]} material={groundMat} receiveShadow={shadowsOn}>
        <planeGeometry args={[bw + 60, bd + 60]} />
      </mesh>

      {/* Physics ground + outer world boundary walls */}
      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[(bw + 60) / 2, 0.5, (bd + 60) / 2]} position={[bcx, -0.5, bcz]} collisionGroups={WORLD_COLLISION} />
          {/* Invisible perimeter barriers at world bounds */}
          <CuboidCollider args={[bw / 2, 8, 0.5]} position={[bcx, 4, WORLD_BOUNDS.z1]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[bw / 2, 8, 0.5]} position={[bcx, 4, WORLD_BOUNDS.z2]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[0.5, 8, bd / 2]} position={[WORLD_BOUNDS.x1, 4, bcz]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[0.5, 8, bd / 2]} position={[WORLD_BOUNDS.x2, 4, bcz]} collisionGroups={WORLD_COLLISION} />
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

      {/* Zebra crossing outside gate (z = 125) & speed breaker inside gate (z = 114.5) */}
      <group position={[0, 0.026, 125]}>
        {[-5, -3.5, -2, -0.5, 1, 2.5, 4, 5.5].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
            <planeGeometry args={[0.8, 3.2]} />
          </mesh>
        ))}
      </group>
      <group position={[0, 0.03, 114.5]}>
        {[-5.5, -4.3, -3.1, -1.9, 1.9, 3.1, 4.3, 5.5].map((x, idx) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={idx % 2 === 0 ? stripeYellow : stripeWhite}>
            <planeGeometry args={[0.9, 0.48]} />
          </mesh>
        ))}
      </group>

      {/* Green areas */}
      {GREEN_AREAS.map((g) => (
        <mesh
          key={g.id}
          position={[(g.x1 + g.x2) / 2, 0.012, (g.z1 + g.z2) / 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={g.kind === 'field' ? fieldMat : lawnMat}
          receiveShadow={shadowsOn}
        >
          <planeGeometry args={[g.x2 - g.x1, g.z2 - g.z1]} />
        </mesh>
      ))}

      {/* Football pitch chalk markings */}
      <group position={[-62.5, 0.02, -30]}>
        {[
          [0, -26.5, 56, 0.16],
          [0, 26.5, 56, 0.16],
          [-28, 0, 0.16, 53],
          [28, 0, 0.16, 53],
          [0, 0, 56, 0.14],
        ].map(([x, z, w, d], i) => (
          <mesh key={i} position={[x, 0, z]} rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
            <planeGeometry args={[w, d]} />
          </mesh>
        ))}
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
          <ringGeometry args={[6.85, 7.0, 36]} />
        </mesh>
      </group>

      {/* Parking lot asphalt & bay lines */}
      {PARKING.map((p, idx) => (
        <group key={idx}>
          <mesh
            position={[(p.x1 + p.x2) / 2, 0.013, (p.z1 + p.z2) / 2]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={parkingMat}
            receiveShadow={shadowsOn}
          >
            <planeGeometry args={[p.x2 - p.x1, p.z2 - p.z1]} />
          </mesh>
          {/* Two-wheeler bay dividers (north row) & car bay dividers (south row) */}
          {Array.from({ length: 14 }, (_, i) => p.x1 + 3 + i * 1.4).map((x) => (
            <mesh key={`tw-${x}`} position={[x, 0.02, p.z1 + 3.2]} rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
              <planeGeometry args={[0.1, 2.8]} />
            </mesh>
          ))}
          {Array.from({ length: 7 }, (_, i) => p.x1 + 4 + i * 3.2).map((x) => (
            <mesh key={`car-${x}`} position={[x, 0.02, p.z2 - 3.6]} rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
              <planeGeometry args={[0.12, 5.2]} />
            </mesh>
          ))}
        </group>
      ))}

      <BuilderGroup meshes={built.meshes} colliders={built.colliders} includePhysics={includePhysics} />
    </group>
  );
}
