import { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import {
  BUILDINGS,
  COVERED_WALKWAYS,
  ORIENTED_GREEN_ZONES,
  ORIENTED_PARKING_ZONES,
  RAILWAY_CORRIDOR,
  ROAD_JUNCTIONS,
  ROAD_SEGMENTS,
  ROUNDABOUTS,
  WATER_POLYGONS,
  WORLD_BOUNDS,
} from '../../data/campusMap';
import { WORLD_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';
import { stdMat, texMat } from '../../utils/materials';
import { getRoadTexture } from '../../utils/textures';

export function GroundAndRoads({ includePhysics = true }: { includePhysics?: boolean }) {
  const shadowsOn = useGameStore((s) => s.settings.graphics !== 'low');

  const groundMat = useMemo(() => texMat('grass', [280, 220], '#869a5e', 0.96), []);
  const outerSoilMat = useMemo(() => texMat('soil', [280, 280], '#a58a67', 0.98), []);
  const lawnMat = useMemo(() => texMat('grass', [16, 12], '#648e3b', 0.93), []);
  const fieldMat = useMemo(() => texMat('field', [20, 16], '#6d9140', 0.92), []);
  const stadiumMat = useMemo(() => texMat('soil', [18, 14], '#c47b48', 0.92), []);
  const pitchMat = useMemo(() => stdMat('#e4d5b2', 0.9), []);
  const roundAsphalt = useMemo(() => texMat('asphalt', [4, 4], '#47494d', 0.9), []);
  const paverMat = useMemo(() => texMat('pavers', [3, 3], '#b98f76', 0.88), []);
  const brickWalkMat = useMemo(() => texMat('pavers', [2, 24], '#bc8c72', 0.88), []);
  const tactileYellowMat = useMemo(() => stdMat('#e5c342', 0.82), []);
  const drainGrateMat = useMemo(() => stdMat('#2f333a', 0.55, 0.5), []);
  const parkingMat = useMemo(() => texMat('asphalt', [7, 5], '#55585e', 0.9), []);
  const accessibleBlueMat = useMemo(() => stdMat('#1f67c4', 0.72), []);
  const ballastMat = useMemo(() => texMat('granite', [8, 40], '#76716b', 0.95), []);
  const railSteelMat = useMemo(() => stdMat('#4a5058', 0.4, 0.75), []);
  const walkwayRoofMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c8dce8', roughness: 0.35, metalness: 0.2 }), []);
  const walkwayPostMat = useMemo(() => stdMat('#303845', 0.45, 0.65), []);
  const waterMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#1f648a', roughness: 0.14, metalness: 0.52 }),
    [],
  );
  const shoreMat = useMemo(() => stdMat('#9d9078', 0.92), []);
  const trackMat = useMemo(() => stdMat('#b3563d', 0.86), []);
  const stripeWhite = useMemo(() => stdMat('#ecebe4', 0.8), []);
  const kerbPink = useMemo(() => stdMat('#d45b7a', 0.8), []);
  const kerbConcrete = useMemo(() => stdMat('#c5bfb4', 0.85), []);

  // Alternating Black-and-White Indian Painted Roadside Kerb Texture (Section 8 + srm.airak.in realism)
  const indianKerbMat = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#f0eee6' : '#25282e';
      ctx.fillRect(0, i * 32, 64, 32);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 6);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 });
  }, []);

  // Custom 3D ShapeGeometries + shoreline barrier segments for ALL 3 iconic OpenStreetMap Lakes!
  const waterMeshes = useMemo(() => {
    return WATER_POLYGONS.map((wp) => {
      // Shape in XY where shapeY = -worldZ so rotation [-PI/2, 0, 0] maps (x, y, 0) -> (x, 0, -y) = (x, 0, z)!
      const shape = new THREE.Shape();
      wp.points.forEach(([px, pz], idx) => {
        if (idx === 0) shape.moveTo(px, -pz);
        else shape.lineTo(px, -pz);
      });
      shape.closePath();
      const geom = new THREE.ShapeGeometry(shape);

      // Shoreline edge colliders so the player can walk along the bank without entering the lake
      const edges: { cx: number; cz: number; len: number; yaw: number }[] = [];
      for (let i = 0; i < wp.points.length; i++) {
        const [x1, z1] = wp.points[i];
        const [x2, z2] = wp.points[(i + 1) % wp.points.length];
        const dx = x2 - x1;
        const dz = z2 - z1;
        edges.push({
          cx: (x1 + x2) * 0.5,
          cz: (z1 + z2) * 0.5,
          len: Math.hypot(dx, dz),
          yaw: Math.atan2(dx, dz),
        });
      }
      return { ...wp, geom, edges };
    });
  }, []);

  // Precompute covered walkways transform
  const coveredWalkwayMeshes = useMemo(() => {
    return COVERED_WALKWAYS.map((cw) => {
      const dx = cw.p2[0] - cw.p1[0];
      const dz = cw.p2[1] - cw.p1[1];
      const length = Math.hypot(dx, dz);
      const posts: number[] = [];
      const count = Math.max(2, Math.floor(length / 9));
      for (let i = 0; i <= count; i++) {
        posts.push(-length * 0.5 + (i / count) * length);
      }
      return {
        ...cw,
        cx: (cw.p1[0] + cw.p2[0]) * 0.5,
        cz: (cw.p1[1] + cw.p2[1]) * 0.5,
        length,
        yaw: Math.atan2(dx, dz),
        posts,
      };
    });
  }, []);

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
  const northStadium = ORIENTED_GREEN_ZONES.find((g) => g.id === 'north-stadium-field');
  const campusPark = ORIENTED_GREEN_ZONES.find((g) => g.id === 'campus-park');
  const archRoad = ROAD_SEGMENTS.find((s) => s.roadId === 'arch-gate-avenue');

  const bw = WORLD_BOUNDS.x2 - WORLD_BOUNDS.x1;
  const bd = WORLD_BOUNDS.z2 - WORLD_BOUNDS.z1;
  const bcx = (WORLD_BOUNDS.x1 + WORLD_BOUNDS.x2) / 2;
  const bcz = (WORLD_BOUNDS.z1 + WORLD_BOUNDS.z2) / 2;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[bcx, -0.05, bcz]} material={outerSoilMat}>
        <planeGeometry args={[4200, 4200]} />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[bcx, 0, bcz]} material={groundMat} receiveShadow={shadowsOn}>
        <planeGeometry args={[bw + 240, bd + 240]} />
      </mesh>

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider
            args={[(bw + 240) / 2, 0.5, (bd + 240) / 2]}
            position={[bcx, -0.5, bcz]}
            collisionGroups={WORLD_COLLISION}
          />
          <CuboidCollider args={[bw / 2, 10, 0.5]} position={[bcx, 5, WORLD_BOUNDS.z1]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[bw / 2, 10, 0.5]} position={[bcx, 5, WORLD_BOUNDS.z2]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[0.5, 10, bd / 2]} position={[WORLD_BOUNDS.x1, 5, bcz]} collisionGroups={WORLD_COLLISION} />
          <CuboidCollider args={[0.5, 10, bd / 2]} position={[WORLD_BOUNDS.x2, 5, bcz]} collisionGroups={WORLD_COLLISION} />
          {/* Shoreline perimeter barriers for all 3 custom OSM lakes */}
          {waterMeshes.flatMap((wm) =>
            wm.edges.map((e, ei) => (
              <CuboidCollider
                key={`lake-edge-${wm.id}-${ei}`}
                args={[0.8, 2.2, e.len * 0.5]}
                position={[e.cx, 1.1, e.cz]}
                rotation={[0, e.yaw, 0]}
                collisionGroups={WORLD_COLLISION}
              />
            )),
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

      {/* Arbitrary-Angle WGS84 Road Network + Black-and-White Indian Kerbs + Brick Sidewalks + Tactile Paving + Drainage */}
      {roadMeshes.map((r) => {
        const showSidewalk = r.width >= 10.5 && r.roadId !== 'gst-highway' && r.length > 26;
        const walkLen = Math.max(4, r.length - 12);
        const showDrains = r.width >= 12 && r.roadId !== 'gst-highway' && r.length > 50;
        const drainCount = showDrains ? Math.min(6, Math.floor(walkLen / 34)) : 0;
        return (
          <group key={r.id} position={[r.cx, r.y, r.cz]} rotation={[0, r.yaw, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} material={r.mat} receiveShadow={shadowsOn}>
              <planeGeometry args={[r.width, r.length]} />
            </mesh>
            {showSidewalk && (
              <>
                {[-1, 1].map((side) => (
                  <group key={side}>
                    {/* Black-and-white painted Indian concrete kerb */}
                    <mesh position={[side * (r.width * 0.5 + 0.16), 0.06, 0]} material={indianKerbMat}>
                      <boxGeometry args={[0.32, 0.14, walkLen]} />
                    </mesh>
                    {/* Wide terracotta-brick paved sidewalk */}
                    <mesh
                      position={[side * (r.width * 0.5 + 1.62), 0.04, 0]}
                      rotation={[-Math.PI / 2, 0, 0]}
                      material={brickWalkMat}
                      receiveShadow={shadowsOn}
                    >
                      <planeGeometry args={[2.6, walkLen]} />
                    </mesh>
                    {/* Tactile yellow pedestrian guidance strip */}
                    <mesh position={[side * (r.width * 0.5 + 1.55), 0.048, 0]} rotation={[-Math.PI / 2, 0, 0]} material={tactileYellowMat}>
                      <planeGeometry args={[0.36, walkLen - 2]} />
                    </mesh>
                  </group>
                ))}
              </>
            )}
            {/* Stormwater drainage grates along arterial road gutters */}
            {drainCount > 0 &&
              Array.from({ length: drainCount }, (_, di) => {
                const dz = -walkLen * 0.4 + (di / Math.max(1, drainCount - 1)) * (walkLen * 0.8);
                return (
                  <group key={`drain-${di}`}>
                    <mesh position={[-r.width * 0.5 + 0.35, 0.015, dz]} rotation={[-Math.PI / 2, 0, 0]} material={drainGrateMat}>
                      <planeGeometry args={[0.55, 1.1]} />
                    </mesh>
                    <mesh position={[r.width * 0.5 - 0.35, 0.015, dz]} rotation={[-Math.PI / 2, 0, 0]} material={drainGrateMat}>
                      <planeGeometry args={[0.55, 1.1]} />
                    </mesh>
                  </group>
                );
              })}
            {r.median && r.length > 34 && (
              <group position={[0, 0.06, 0]}>
                <mesh material={kerbConcrete}>
                  <boxGeometry args={[1.15, 0.14, r.length - 22]} />
                </mesh>
                <mesh position={[0, 0.08, 0]} material={lawnMat}>
                  <boxGeometry args={[0.82, 0.04, r.length - 23]} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* 4 Covered Pedestrian Walkways & Canopies (UB-Library, Java-Clock Tower, TP1-TP2, Hospital Entry — Section 8) */}
      {coveredWalkwayMeshes.map((cw) => (
        <group key={cw.id} position={[cw.cx, 0, cw.cz]} rotation={[0, cw.yaw, 0]}>
          <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={paverMat} receiveShadow={shadowsOn}>
            <planeGeometry args={[cw.width, cw.length]} />
          </mesh>
          <mesh position={[0, 0.068, 0]} rotation={[-Math.PI / 2, 0, 0]} material={tactileYellowMat}>
            <planeGeometry args={[0.38, cw.length - 1]} />
          </mesh>
          {/* Steel columns & translucent blue-white sunshade canopy */}
          {cw.posts.map((pz, pi) => (
            <group key={pi}>
              <mesh position={[-cw.width * 0.44, 1.6, pz]} material={walkwayPostMat}>
                <cylinderGeometry args={[0.07, 0.08, 3.2, 8]} />
              </mesh>
              <mesh position={[cw.width * 0.44, 1.6, pz]} material={walkwayPostMat}>
                <cylinderGeometry args={[0.07, 0.08, 3.2, 8]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 3.25, 0]} material={walkwayRoofMat} castShadow={shadowsOn}>
            <boxGeometry args={[cw.width + 0.5, 0.12, cw.length + 0.4]} />
          </mesh>
        </group>
      ))}

      {/* Three Iconic OpenStreetMap Water Bodies (Western Triangular Lake, Southern Potheri Lake & Eastern Lake) */}
      {waterMeshes.map((wm) => (
        <group key={wm.id}>
          <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={wm.geom} material={waterMat} />
          {/* Sandy embankment edges tracing each lake polygon */}
          {wm.edges.map((e, ei) => (
            <mesh key={`bank-${ei}`} position={[e.cx, 0.025, e.cz]} rotation={[0, e.yaw, 0]} material={shoreMat}>
              <boxGeometry args={[2.8, 0.08, e.len + 1.2]} />
            </mesh>
          ))}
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

      {/* Oriented Green Spaces, North Terracotta Stadium, Campus Park (no buildings inside!) & South Sports Turf */}
      {ORIENTED_GREEN_ZONES.map((g) => (
        <group key={g.id} position={[g.x, g.kind === 'water' ? 0.028 : 0.012, g.z]} rotation={[0, g.rotY, 0]}>
          {g.id === 'sports-ground-field' && (
            <mesh position={[0, -0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} material={trackMat}>
              <planeGeometry args={[g.width + 10, g.depth + 10]} />
            </mesh>
          )}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            material={
              g.kind === 'water'
                ? waterMat
                : g.kind === 'stadium'
                  ? stadiumMat
                  : g.kind === 'field'
                    ? fieldMat
                    : lawnMat
            }
            receiveShadow={shadowsOn}
          >
            <planeGeometry args={[g.width, g.depth]} />
          </mesh>
        </group>
      ))}

      {/* A.G. Milkha Singh North Stadium Cricket Pitch & Athletics Oval Markings */}
      {northStadium && (
        <group position={[northStadium.x, 0.024, northStadium.z]} rotation={[0, northStadium.rotY, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={pitchMat}>
            <planeGeometry args={[4.5, 24]} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
            <ringGeometry args={[44, 44.6, 48]} />
          </mesh>
        </group>
      )}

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

      {/* Oriented Parking Areas + Painted Bays & Blue Accessible Parking Spaces (Section 8) */}
      {ORIENTED_PARKING_ZONES.map((p) => (
        <group key={p.id} position={[p.x, 0.016, p.z]} rotation={[0, p.rotY, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={parkingMat} receiveShadow={shadowsOn}>
            <planeGeometry args={[p.width, p.depth]} />
          </mesh>
          {/* Painted bay dividers */}
          {[-p.width * 0.35, -p.width * 0.18, 0, p.width * 0.18, p.width * 0.35].map((bx, bi) => (
            <mesh key={bi} position={[bx, 0.008, -p.depth * 0.28]} rotation={[-Math.PI / 2, 0, 0]} material={stripeWhite}>
              <planeGeometry args={[0.14, p.depth * 0.35]} />
            </mesh>
          ))}
          {/* Blue accessible parking stall markings near lot entry */}
          {[-p.width * 0.38, -p.width * 0.27].map((ax, ai) => (
            <mesh key={`acc-${ai}`} position={[ax, 0.01, p.depth * 0.32]} rotation={[-Math.PI / 2, 0, 0]} material={accessibleBlueMat}>
              <planeGeometry args={[2.8, 4.2]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
