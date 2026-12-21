import { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import {
  BUILDINGS,
  ORIENTED_GREEN_ZONES,
  ORIENTED_PARKING_ZONES,
  RAILWAY_CORRIDOR,
  ROAD_JUNCTIONS,
  ROAD_SEGMENTS,
  ROUNDABOUTS,
  WORLD_BOUNDS,
} from '../../data/campusMap';
import { WORLD_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';
import { stdMat, texMat } from '../../utils/materials';
import { getRoadTexture } from '../../utils/textures';

export function GroundAndRoads({ includePhysics = true }: { includePhysics?: boolean }) {
  const shadowsOn = useGameStore((s) => s.settings.graphics !== 'low');

  const groundMat = useMemo(() => texMat('grass', [220, 175], '#869a5e', 0.96), []);
  const outerSoilMat = useMemo(() => texMat('soil', [220, 220], '#a58a67', 0.98), []);
  const lawnMat = useMemo(() => texMat('grass', [14, 10], '#648e3b', 0.93), []);
  const fieldMat = useMemo(() => texMat('field', [18, 14], '#6d9140', 0.92), []);
  const roundAsphalt = useMemo(() => texMat('asphalt', [4, 4], '#47494d', 0.9), []);
  const paverMat = useMemo(() => texMat('pavers', [3, 3], '#aba294', 0.88), []);
  const parkingMat = useMemo(() => texMat('asphalt', [7, 5], '#55585e', 0.9), []);
  const ballastMat = useMemo(() => texMat('granite', [8, 40], '#76716b', 0.95), []);
  const railSteelMat = useMemo(() => stdMat('#4a5058', 0.4, 0.75), []);
  const waterMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#215878', roughness: 0.16, metalness: 0.5 }),
    [],
  );
  const trackMat = useMemo(() => stdMat('#b3563d', 0.86), []);
  const stripeWhite = useMemo(() => stdMat('#ecebe4', 0.8), []);
  const kerbPink = useMemo(() => stdMat('#d45b7a', 0.8), []);
  const kerbConcrete = useMemo(() => stdMat('#c5bfb4', 0.85), []);

  const roadMeshes = useMemo(() => {
    return ROAD_SEGMENTS.map((seg, idx) => {
      const tex = getRoadTexture(seg.lanes, seg.median, Math.max(1, Math.round(seg.length / 12)));
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.9,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      return {
        ...seg,
        y: 0.048 + (idx % 12) * 0.003,
        mat,
      };
    });
  }, []);

  const railway = useMemo(() => {
    const [x1, z1] = RAILWAY_CORRIDOR[0];
    const [x2, z2] = RAILWAY_CORRIDOR[1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    return {
      cx: (x1 + x2) * 0.5,
      cz: (z1 + z2) * 0.5,
      length: Math.hypot(dx, dz),
      yaw: Math.atan2(dx, dz),
    };
  }, []);

  const sportsField = ORIENTED_GREEN_ZONES.find((g) => g.id === 'sports-ground-field');
  const campusPark = ORIENTED_GREEN_ZONES.find((g) => g.id === 'campus-park');
  const potheriLake = ORIENTED_GREEN_ZONES.find((g) => g.id === 'potheri-lake');
  const archRoad = ROAD_SEGMENTS.find((s) => s.roadId === 'arch-gate-avenue');

  const bw = WORLD_BOUNDS.x2 - WORLD_BOUNDS.x1;
  const bd = WORLD_BOUNDS.z2 - WORLD_BOUNDS.z1;
  const bcx = (WORLD_BOUNDS.x1 + WORLD_BOUNDS.x2) / 2;
  const bcz = (WORLD_BOUNDS.z1 + WORLD_BOUNDS.z2) / 2;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[bcx, -0.05, bcz]} material={outerSoilMat}>
        <planeGeometry args={[2800, 2800]} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[bcx, 0, bcz]} material={groundMat} receiveShadow={shadowsOn}>
        <planeGeometry args={[bw + 160, bd + 160]} />
      </mesh>

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider
            args={[(bw + 160) / 2, 0.5, (bd + 160) / 2]}
            position={[bcx, -0.5, bcz]}
            collisionGroups={WORLD_COLLISION}
          />
          <CuboidCollider args={[bw / 2, 10, 0.5]} position={[bcx, 5, WORLD_BOUNDS.z1]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[bw / 2, 10, 0.5]} position={[bcx, 5, WORLD_BOUNDS.z2]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[0.5, 10, bd / 2]} position={[WORLD_BOUNDS.x1, 5, bcz]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[0.5, 10, bd / 2]} position={[WORLD_BOUNDS.x2, 5, bcz]} collisionGroups={WORLD_COLLISION} />
          {potheriLake && (
            <CuboidCollider
              args={[potheriLake.width * 0.5, 3, potheriLake.depth * 0.5]}
              position={[potheriLake.x, 1.5, potheriLake.z]}
              rotation={[0, potheriLake.rotY, 0]}
              collisionGroups={WORLD_COLLISION}
            />
          )}
          {roadMeshes
            .filter((r) => r.median && r.length > 34)
            .map((r) => (
              <CuboidCollider
                key={`med-col-${r.id}`}
                args={[0.58, 0.25, (r.length - 22) * 0.5]}
                position={[r.cx, 0.22, r.cz]}
                rotation={[0, r.yaw, 0]}
                collisionGroups={WORLD_COLLISION}
              />
            ))}
        </RigidBody>
      )}

      {/* Chennai–Chengalpattu Diagonal Suburban Railway Track Corridor (~35.2 deg NE) */}
      <group position={[railway.cx, 0.02, railway.cz]} rotation={[0, railway.yaw, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={ballastMat} receiveShadow={shadowsOn}>
          <planeGeometry args={[9.2, railway.length]} />
        </mesh>
        {[-2.2, -0.8, 0.8, 2.2].map((rx) => (
          <mesh key={rx} position={[rx, 0.06, 0]} material={railSteelMat}>
            <boxGeometry args={[0.12, 0.1, railway.length]} />
          </mesh>
        ))}
      </group>

      {/* Arbitrary-Angle WGS84 Road Network + Raised Planted Medians */}
      {roadMeshes.map((r) => (
        <group key={r.id} position={[r.cx, r.y, r.cz]} rotation={[0, r.yaw, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={r.mat} receiveShadow={shadowsOn}>
            <planeGeometry args={[r.width, r.length]} />
          </mesh>
          {/* Pedestrian footpaths flanking major campus avenues */}
          {r.width >= 11.5 && r.roadId !== 'gst-highway' && (
            <>
              <mesh position={[-r.width * 0.5 - 1.3, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} material={paverMat}>
                <planeGeometry args={[2.2, Math.max(4, r.length - 10)]} />
              </mesh>
              <mesh position={[r.width * 0.5 + 1.3, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} material={paverMat}>
                <planeGeometry args={[2.2, Math.max(4, r.length - 10)]} />
              </mesh>
            </>
          )}
          {r.median && r.length > 34 && (
            <group position={[0, 0.06, 0]}>
              <mesh material={kerbConcrete}>
                <boxGeometry args={[1.15, 0.12, r.length - 22]} />
              </mesh>
              <mesh position={[0, 0.07, 0]} material={lawnMat}>
                <boxGeometry args={[0.82, 0.04, r.length - 23]} />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* Seamless Asphalt Junction Collars at Road Bends & Intersections */}
      {ROAD_JUNCTIONS.map((jn, idx) => (
        <mesh key={idx} position={[jn.x, 0.046, jn.z]} rotation={[-Math.PI / 2, 0, 0]} material={roundAsphalt}>
          <circleGeometry args={[jn.radius, 24]} />
        </mesh>
      ))}

      {/* Circular Asphalt Roundabouts (Clock Tower Circle, Entrance Circle, Tech Park Circle, Auditorium Circle) */}
      {ROUNDABOUTS.map((rb) => (
        <group key={rb.id} position={[rb.x, 0.095, rb.z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={roundAsphalt} receiveShadow={shadowsOn}>
            <ringGeometry args={[rb.innerR, rb.outerR, 40]} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} material={stripeWhite}>
            <ringGeometry args={[rb.outerR - 0.35, rb.outerR, 40]} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} material={kerbPink}>
            <ringGeometry args={[rb.innerR, rb.innerR + 0.45, 36]} />
          </mesh>
          {rb.id !== 'clock-tower-roundabout' && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} material={lawnMat}>
              <circleGeometry args={[rb.innerR, 32]} />
            </mesh>
          )}
        </group>
      ))}

      {/* GST Road Zebra Pedestrian Crossing directly between Potheri Station & SRM Main Arch Gate */}
      {archRoad && (
        <group position={[archRoad.x1, 0.105, archRoad.z1]} rotation={[0, archRoad.yaw, 0]}>
          {[-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4].map((x) => (
            <mesh key={x} position={[x, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
              <planeGeometry args={[0.95, 4.2]} />
            </mesh>
          ))}
        </group>
      )}

      {/* Building Front-Entrance Pedestrian Access Paths (connecting local +Z entrance to fronting road) */}
      {BUILDINGS.map(
        (b) =>
          b.accessWalkway && (
            <group
              key={`walk-${b.id}`}
              position={[b.accessWalkway.cx, 0.042, b.accessWalkway.cz]}
              rotation={[0, b.accessWalkway.yaw, 0]}
            >
              <mesh rotation={[-Math.PI / 2, 0, 0]} material={paverMat} receiveShadow={shadowsOn}>
                <planeGeometry args={[b.accessWalkway.width, b.accessWalkway.length]} />
              </mesh>
            </group>
          ),
      )}

      {/* Oriented Green Spaces, Potheri Lake (SW), Campus Park (no buildings inside!) & Sports Turf */}
      {ORIENTED_GREEN_ZONES.map((g) => (
        <group key={g.id} position={[g.x, g.kind === 'water' ? 0.028 : 0.012, g.z]} rotation={[0, g.rotY, 0]}>
          {g.id === 'sports-ground-field' && (
            <mesh position={[0, -0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={trackMat}>
              <planeGeometry args={[g.width + 10, g.depth + 10]} />
            </mesh>
          )}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            material={g.kind === 'water' ? waterMat : g.kind === 'field' ? fieldMat : lawnMat}
            receiveShadow={shadowsOn}
          >
            <planeGeometry args={[g.width, g.depth]} />
          </mesh>
        </group>
      ))}

      {/* Campus Park Crossing Footpaths (pure landscaped park — zero buildings inside!) */}
      {campusPark && (
        <group position={[campusPark.x, 0.024, campusPark.z]} rotation={[0, campusPark.rotY, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={paverMat}>
            <planeGeometry args={[campusPark.width - 2, 2.6]} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={paverMat}>
            <planeGeometry args={[2.6, campusPark.depth - 2]} />
          </mesh>
        </group>
      )}

      {/* Oriented Sports Ground Football Pitch Markings */}
      {sportsField && (
        <group position={[sportsField.x, 0.024, sportsField.z]} rotation={[0, sportsField.rotY, 0]}>
          {[
            [0, -sportsField.depth * 0.44, sportsField.width * 0.88, 0.18],
            [0, sportsField.depth * 0.44, sportsField.width * 0.88, 0.18],
            [-sportsField.width * 0.44, 0, 0.18, sportsField.depth * 0.88],
            [sportsField.width * 0.44, 0, 0.18, sportsField.depth * 0.88],
            [0, 0, 0.16, sportsField.depth * 0.88],
          ].map(([x, z, w, d], i) => (
            <mesh key={i} position={[x, 0, z]} rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
              <planeGeometry args={[w, d]} />
            </mesh>
          ))}
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
            <ringGeometry args={[5.8, 6.0, 32]} />
          </mesh>
        </group>
      )}

      {/* Oriented Parking Areas */}
      {ORIENTED_PARKING_ZONES.map((p) => (
        <group key={p.id} position={[p.x, 0.014, p.z]} rotation={[0, p.rotY, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={parkingMat} receiveShadow={shadowsOn}>
            <planeGeometry args={[p.width, p.depth]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
