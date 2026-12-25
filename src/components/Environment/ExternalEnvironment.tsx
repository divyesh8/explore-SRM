import { useEffect, useMemo, useRef } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { EXTERNAL_BUS_STOPS, EXTERNAL_ROADS } from '../../data/external/externalRoads';
import {
  GST_CARRIAGEWAYS,
  GST_GANTRY_SIGNS,
  HIGHWAY_MEDIAN_WIDTH,
  highwayPoint,
} from '../../data/external/highways';
import {
  OHE_MASTS,
  RAILWAY_ALONG_MAX,
  RAILWAY_ALONG_MIN,
  RAILWAY_ROT_Y,
  RAILWAY_TRACKS,
  railPoint,
  SW_LEVEL_CROSSING,
} from '../../data/external/railways';
import { EXTERNAL_BUILDINGS, EXTERNAL_WATER_POLYGONS } from '../../data/external/surroundings';
import { EXTERNAL_WALLS } from '../../data/external/walls';
import { WORLD_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';
import { stdMat, texMat } from '../../utils/materials';
import { getHighwayCarriagewayTexture, makeSignTexture } from '../../utils/textures';
import { PedestrianOverbridge } from './PedestrianOverbridge';

/**
 * Stage 3–10 External Geography Renderer:
 *  - 6-Lane Divided Grand Southern Trunk Road (GST Road / NH32) with dual carriageways,
 *    shoulders, directional arrows, concrete median barrier, drainage & overhead NHAI sign gantries
 *  - 3-Track Broad-Gauge (1676mm) 25 kV AC Electrified Suburban Railway Corridor with
 *    ballast, instanced concrete sleepers, steel rails, OHE portal masts, overhead wires & SW level crossing
 *  - Walkable NHAI Pedestrian Overbridge across NH32 linking Potheri Station to SRM Gate No. 4
 *  - Classified Verified Walls ONLY (short entrance frontage walls, railway safety barriers, highway median)
 *  - Nearby Potheri Village commercial shops, Abode Valley apartments, West Potheri houses,
 *    Estancia & Zoho NE skyline, local external roads, bus stops & Unnamed NW Lake!
 */
export function ExternalEnvironment({ includePhysics = true }: { includePhysics?: boolean }) {
  const shadowsOn = useGameStore((s) => s.settings.graphics !== 'low');

  const corridorLen = RAILWAY_ALONG_MAX - RAILWAY_ALONG_MIN; // 1580m
  const corridorMidAlong = (RAILWAY_ALONG_MIN + RAILWAY_ALONG_MAX) * 0.5;
  const [hwMidX, hwMidZ] = highwayPoint(corridorMidAlong, 0);
  const [railMidX, railMidZ] = railPoint(corridorMidAlong, 0);

  // Highway Materials
  const neHighwayMat = useMemo(() => {
    const tex = getHighwayCarriagewayTexture('NE', Math.round(corridorLen / 18));
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -2 });
  }, [corridorLen]);
  const swHighwayMat = useMemo(() => {
    const tex = getHighwayCarriagewayTexture('SW', Math.round(corridorLen / 18));
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -2 });
  }, [corridorLen]);
  const medianConcreteMat = useMemo(() => stdMat('#b8b4ac', 0.88), []);
  const medianLawnMat = useMemo(() => texMat('grass', [1, 60], '#5a7e36', 0.94), []);
  const drainConcreteMat = useMemo(() => stdMat('#50545c', 0.88), []);
  const localAsphaltMat = useMemo(() => texMat('asphalt', [2, 18], '#4c5057', 0.9), []);
  const stationForecourtMat = useMemo(() => texMat('pavers', [12, 4], '#9e978e', 0.88), []);

  // Railway Materials
  const ballastMat = useMemo(() => texMat('granite', [6, 120], '#6f6a64', 0.96), []);
  const railSteelMat = useMemo(() => stdMat('#4d535c', 0.38, 0.78), []);
  const sleeperMat = useMemo(() => stdMat('#8a857e', 0.92), []);
  const oheSteelMat = useMemo(() => stdMat('#697380', 0.42, 0.68), []);
  const catenaryWireMat = useMemo(() => stdMat('#262a30', 0.5, 0.6), []);
  const barrierYellowMat = useMemo(() => stdMat('#eab308', 0.72), []);

  // Wall Materials (classified)
  const wallPlaster = useMemo(() => stdMat('#ebe3d5', 0.88), []);
  const pierPink = useMemo(() => stdMat('#c96b84', 0.82), []);
  const railwayFenceMat = useMemo(() => stdMat('#9b9994', 0.9), []);
  const jerseyBarrierMat = useMemo(() => stdMat('#c9c5bc', 0.86), []);

  // External Surroundings Materials
  const extWindowMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#274059', roughness: 0.2, metalness: 0.65 }), []);
  const roofTrimMat = useMemo(() => stdMat('#8c8880', 0.88), []);
  const busShelterBlue = useMemo(() => stdMat('#164785', 0.62), []);
  const busShelterRoof = useMemo(() => stdMat('#e8ecf2', 0.55), []);
  const nwWaterMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#22668c', roughness: 0.16, metalness: 0.48 }), []);

  // Instanced Railway Concrete Sleepers across all 3 tracks outside the 148m Potheri Station GLB
  const sleeperPositions = useMemo(() => {
    const pts: { x: number; z: number }[] = [];
    for (let s = RAILWAY_ALONG_MIN + 4; s <= RAILWAY_ALONG_MAX - 4; s += 3.2) {
      if (Math.abs(s) < 74) continue; // Potheri Station GLB has its own high-detail sleepers
      for (const tr of RAILWAY_TRACKS) {
        const [x, z] = railPoint(s, tr.offsetM);
        pts.push({ x, z });
      }
    }
    return pts;
  }, []);

  const sleeperGeo = useMemo(() => new THREE.BoxGeometry(0.28, 0.1, 2.2), []);
  const sleeperRef = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const dummy = new THREE.Object3D();
    sleeperPositions.forEach((p, idx) => {
      dummy.position.set(p.x, 0.22, p.z);
      dummy.rotation.set(0, RAILWAY_ROT_Y, 0);
      dummy.updateMatrix();
      sleeperRef.current?.setMatrixAt(idx, dummy.matrix);
    });
    if (sleeperRef.current) {
      sleeperRef.current.instanceMatrix.needsUpdate = true;
      sleeperRef.current.computeBoundingSphere();
    }
  }, [sleeperPositions]);

  // Overhead NHAI Gantry Signboard Materials
  const gantrySignMats = useMemo(
    () =>
      GST_GANTRY_SIGNS.map((g) => {
        const tex = makeSignTexture(g.lines, { bg: '#0c5c38', fg: '#ffffff', accent: '#f5c542', w: 1024, h: 256 });
        return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 });
      }),
    [],
  );

  // External local road segments
  const extRoadSegments = useMemo(() => {
    const out: { id: string; cx: number; cz: number; len: number; width: number; yaw: number }[] = [];
    for (const r of EXTERNAL_ROADS) {
      for (let i = 0; i < r.points.length - 1; i++) {
        const [x1, z1] = r.points[i];
        const [x2, z2] = r.points[i + 1];
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        if (len < 1) continue;
        out.push({
          id: `${r.id}-${i}`,
          cx: (x1 + x2) * 0.5,
          cz: (z1 + z2) * 0.5,
          len,
          width: r.width,
          yaw: Math.atan2(dx, dz),
        });
      }
    }
    return out;
  }, []);

  // Classified wall segments
  const wallSpans = useMemo(() => {
    const out: { id: string; kind: (typeof EXTERNAL_WALLS)[number]['kind']; cx: number; cz: number; len: number; yaw: number; height: number; thickness: number }[] = [];
    for (const w of EXTERNAL_WALLS) {
      for (let i = 0; i < w.points.length - 1; i++) {
        const [x1, z1] = w.points[i];
        const [x2, z2] = w.points[i + 1];
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        if (len < 1) continue;
        out.push({
          id: `${w.id}-${i}`,
          kind: w.kind,
          cx: (x1 + x2) * 0.5,
          cz: (z1 + z2) * 0.5,
          len,
          yaw: Math.atan2(dx, dz),
          height: w.height,
          thickness: w.thickness,
        });
      }
    }
    return out;
  }, []);

  // Unnamed NW Lake polygon geometry
  const extWaterGeoms = useMemo(() => {
    return EXTERNAL_WATER_POLYGONS.map((wp) => {
      const shape = new THREE.Shape();
      wp.points.forEach(([px, pz], idx) => {
        if (idx === 0) shape.moveTo(px, -pz);
        else shape.lineTo(px, -pz);
      });
      shape.closePath();
      return { ...wp, geom: new THREE.ShapeGeometry(shape) };
    });
  }, []);

  // Potheri Station SE Paved Forecourt Plaza (connects Platform 3 stairs seamlessly to Forecourt Drop-Off & Overbridge!)
  const [fcX, fcZ] = railPoint(18, 22.5);

  return (
    <group>
      {/* ==================================================================== */}
      {/* 1. 6-LANE DIVIDED GST ROAD / NATIONAL HIGHWAY 32 (NH32)              */}
      {/* ==================================================================== */}
      <group position={[hwMidX, 0.06, hwMidZ]} rotation={[0, RAILWAY_ROT_Y, 0]}>
        {/* NW 3-Lane + Shoulder NE-Bound Carriageway (Chennai / Tambaram) */}
        <mesh
          position={[0, 0, GST_CARRIAGEWAYS[0].centerOffsetM]}
          rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
          material={neHighwayMat}
          receiveShadow={shadowsOn}
        >
          <planeGeometry args={[GST_CARRIAGEWAYS[0].width, corridorLen]} />
        </mesh>
        {/* SE 3-Lane + Shoulder SW-Bound Carriageway (Chengalpattu) */}
        <mesh
          position={[0, 0, GST_CARRIAGEWAYS[1].centerOffsetM]}
          rotation={[-Math.PI / 2, 0, -Math.PI / 2]}
          material={swHighwayMat}
          receiveShadow={shadowsOn}
        >
          <planeGeometry args={[GST_CARRIAGEWAYS[1].width, corridorLen]} />
        </mesh>
        {/* Central Raised Planted Median Strip */}
        <mesh position={[0, 0.08, 0]} material={medianConcreteMat} receiveShadow={shadowsOn}>
          <boxGeometry args={[corridorLen, 0.16, HIGHWAY_MEDIAN_WIDTH]} />
        </mesh>
        <mesh position={[0, 0.17, 0]} material={medianLawnMat}>
          <boxGeometry args={[corridorLen - 40, 0.04, HIGHWAY_MEDIAN_WIDTH - 0.8]} />
        </mesh>
        {/* Roadside Stormwater Drainage Channels on Both Outer Highway Edges (interrupted cleanly at Gate 4 Slip Lanes!) */}
        <mesh position={[0, -0.02, -14.2]} material={drainConcreteMat}>
          <boxGeometry args={[corridorLen, 0.08, 1.1]} />
        </mesh>
        <mesh position={[-420, -0.02, 14.2]} material={drainConcreteMat}>
          <boxGeometry args={[720, 0.08, 1.1]} />
        </mesh>
        <mesh position={[455, -0.02, 14.2]} material={drainConcreteMat}>
          <boxGeometry args={[720, 0.08, 1.1]} />
        </mesh>
      </group>

      {/* Vehicular Highway Deceleration & Merge Slip Lanes connecting 6-Lane NH32 SE Carriageway <-> NH Service Road <-> SRM Gate No. 4! */}
      {(() => {
        const [sx, sz] = highwayPoint(82, 17.5);
        return (
          <group position={[sx, 0.052, sz]} rotation={[0, RAILWAY_ROT_Y, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, -0.18]} material={localAsphaltMat} receiveShadow={shadowsOn}>
              <planeGeometry args={[52, 9.5]} />
            </mesh>
          </group>
        );
      })()}

      {/* Overhead NHAI Highway Sign Gantries spanning across all 6 lanes */}
      {GST_GANTRY_SIGNS.map((g, gi) => (
        <group key={g.id} position={[g.x, 0, g.z]} rotation={[0, g.rotY, 0]}>
          {[-14.4, 14.4].map((pz) => (
            <mesh key={pz} position={[0, 4.1, pz]} material={oheSteelMat} castShadow={shadowsOn}>
              <cylinderGeometry args={[0.24, 0.28, 8.2, 10]} />
            </mesh>
          ))}
          <mesh position={[0, 7.9, 0]} material={oheSteelMat}>
            <boxGeometry args={[0.42, 0.45, 29.2]} />
          </mesh>
          <mesh
            position={[g.direction === 'NE' ? -0.24 : 0.24, 7.65, g.direction === 'NE' ? -6.8 : 6.8]}
            rotation={[0, g.direction === 'NE' ? -Math.PI / 2 : Math.PI / 2, 0]}
            material={gantrySignMats[gi]}
          >
            <planeGeometry args={[12.5, 2.3]} />
          </mesh>
        </group>
      ))}

      {/* ==================================================================== */}
      {/* 2. 3-TRACK 25 kV AC ELECTRIFIED RAILWAY CORRIDOR & OHE CATENARY      */}
      {/* ==================================================================== */}
      <group position={[railMidX, 0.03, railMidZ]} rotation={[0, RAILWAY_ROT_Y, 0]}>
        {/* Wide Crushed Granite Ballast Bed across Tracks 1, 2 & 3 */}
        <mesh position={[0, 0.08, -1.5]} material={ballastMat} receiveShadow={shadowsOn}>
          <boxGeometry args={[corridorLen, 0.16, 17.5]} />
        </mesh>
        {/* 3 Parallel Pairs of Indian Broad-Gauge (1.676 m) Steel Rails + Overhead Contact Wires */}
        {RAILWAY_TRACKS.map((tr) => (
          <group key={tr.id} position={[0, 0, tr.offsetM]}>
            <mesh position={[0, 0.24, -0.84]} material={railSteelMat}>
              <boxGeometry args={[corridorLen, 0.12, 0.11]} />
            </mesh>
            <mesh position={[0, 0.24, 0.84]} material={railSteelMat}>
              <boxGeometry args={[corridorLen, 0.12, 0.11]} />
            </mesh>
            {/* 25 kV AC Overhead Contact & Catenary Wires */}
            <mesh position={[0, 5.75, 0]} material={catenaryWireMat}>
              <boxGeometry args={[corridorLen, 0.04, 0.04]} />
            </mesh>
            <mesh position={[0, 6.85, 0]} material={catenaryWireMat}>
              <boxGeometry args={[corridorLen, 0.03, 0.03]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Instanced Concrete Railway Sleepers */}
      <instancedMesh ref={sleeperRef} args={[sleeperGeo, sleeperMat, sleeperPositions.length]} />

      {/* 25 kV AC OHE Electrification Steel Portal Masts every 48m */}
      {OHE_MASTS.map((m, mi) => (
        <group key={`ohe-${mi}`} position={[m.x, 0, m.z]} rotation={[0, m.rotY, 0]}>
          <mesh position={[0, 4.1, -9.2]} material={oheSteelMat} castShadow={shadowsOn}>
            <boxGeometry args={[0.24, 8.2, 0.24]} />
          </mesh>
          <mesh position={[0, 4.1, 8.8]} material={oheSteelMat} castShadow={shadowsOn}>
            <boxGeometry args={[0.24, 8.2, 0.24]} />
          </mesh>
          <mesh position={[0, 7.6, -0.2]} material={oheSteelMat}>
            <boxGeometry args={[0.24, 0.38, 18.4]} />
          </mesh>
        </group>
      ))}

      {/* SW Railway Level Crossing Concrete Deck & Yellow/Black Warning Boom Posts */}
      <group position={[SW_LEVEL_CROSSING.x, 0.09, SW_LEVEL_CROSSING.z]} rotation={[0, SW_LEVEL_CROSSING.rotY, 0]}>
        <mesh position={[0, 0.08, -1.5]} material={medianConcreteMat}>
          <boxGeometry args={[10.5, 0.18, 18.0]} />
        </mesh>
        {[-10.5, 10.5].map((gz) => (
          <group key={gz} position={[4.5, 0, gz]}>
            <mesh position={[0, 0.75, 0]} material={oheSteelMat}>
              <boxGeometry args={[0.35, 1.5, 0.35]} />
            </mesh>
            <mesh position={[-2.2, 2.2, 0]} rotation={[0, 0, 0.95]} material={barrierYellowMat}>
              <boxGeometry args={[0.14, 5.2, 0.14]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Potheri Railway Station Paved Forecourt Plaza */}
      <group position={[fcX, 0.04, fcZ]} rotation={[0, RAILWAY_ROT_Y, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={stationForecourtMat} receiveShadow={shadowsOn}>
          <planeGeometry args={[124, 22]} />
        </mesh>
      </group>

      {/* ==================================================================== */}
      {/* 3. WALKABLE NHAI ELEVATED PEDESTRIAN OVERBRIDGE ACROSS 6-LANE NH32   */}
      {/* ==================================================================== */}
      <PedestrianOverbridge includePhysics={includePhysics} />

      {/* ==================================================================== */}
      {/* 4. CLASSIFIED VERIFIED WALLS ONLY (NO UNNECESSARY CONTINUOUS WALLS!) */}
      {/* ==================================================================== */}
      {wallSpans.map((sp) => (
        <group key={sp.id} position={[sp.cx, 0, sp.cz]} rotation={[0, sp.yaw, 0]}>
          {sp.kind === 'campus_boundary' ? (
            <>
              <mesh position={[0, sp.height * 0.45, 0]} material={wallPlaster} castShadow={shadowsOn} receiveShadow={shadowsOn}>
                <boxGeometry args={[sp.thickness, sp.height * 0.9, sp.len]} />
              </mesh>
              <mesh position={[0, sp.height * 0.95, 0]} material={pierPink}>
                <boxGeometry args={[sp.thickness + 0.1, 0.18, sp.len]} />
              </mesh>
            </>
          ) : sp.kind === 'railway_safety' ? (
            <mesh position={[0, sp.height * 0.5, 0]} material={railwayFenceMat}>
              <boxGeometry args={[sp.thickness, sp.height, sp.len]} />
            </mesh>
          ) : (
            /* NH32 Concrete New Jersey Crash-Barrier Median Divider */
            <mesh position={[0, sp.height * 0.5, 0]} material={jerseyBarrierMat}>
              <boxGeometry args={[sp.thickness, sp.height, sp.len]} />
            </mesh>
          )}
        </group>
      ))}

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          {wallSpans.map((sp) => (
            <CuboidCollider
              key={`wc-${sp.id}`}
              args={[sp.thickness * 0.65, sp.height * 0.55, sp.len * 0.5]}
              position={[sp.cx, sp.height * 0.55, sp.cz]}
              rotation={[0, sp.yaw, 0]}
              collisionGroups={WORLD_COLLISION}
            />
          ))}
        </RigidBody>
      )}

      {/* ==================================================================== */}
      {/* 5. EXTERNAL LOCAL ROADS & VERIFIED BUS STOPS (POTHERI & WEST)        */}
      {/* ==================================================================== */}
      {extRoadSegments.map((seg) => (
        <group key={seg.id} position={[seg.cx, 0.044, seg.cz]} rotation={[0, seg.yaw, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={localAsphaltMat} receiveShadow={shadowsOn}>
            <planeGeometry args={[seg.width, seg.len + 2.0]} />
          </mesh>
        </group>
      ))}

      {EXTERNAL_BUS_STOPS.map((bs) => (
        <group key={bs.id} position={[bs.x, 0, bs.z]} rotation={[0, bs.rotY, 0]}>
          <mesh position={[0, 1.4, -0.8]} material={busShelterBlue} castShadow={shadowsOn}>
            <boxGeometry args={[6.0, 2.7, 0.18]} />
          </mesh>
          <mesh position={[0, 2.82, 0]} material={busShelterRoof} castShadow={shadowsOn}>
            <boxGeometry args={[6.4, 0.16, 2.4]} />
          </mesh>
          <mesh position={[0, 0.5, -0.3]} material={medianConcreteMat}>
            <boxGeometry args={[5.0, 0.45, 0.52]} />
          </mesh>
        </group>
      ))}

      {/* ==================================================================== */}
      {/* 6. NEARBY EXTERNAL SURROUNDINGS (POTHERI, ABODE VALLEY, ESTANCIA)    */}
      {/* ==================================================================== */}
      {EXTERNAL_BUILDINGS.map((eb) => (
        <group key={eb.id} position={[eb.x, 0, eb.z]} rotation={[0, eb.rotY, 0]}>
          <mesh position={[0, eb.height * 0.5, 0]} castShadow={shadowsOn && eb.nearDetail} receiveShadow={shadowsOn}>
            <boxGeometry args={[eb.width, eb.height, eb.depth]} />
            <meshStandardMaterial color={eb.color} roughness={0.86} />
          </mesh>
          {/* Rooftop parapet / cornice trim */}
          <mesh position={[0, eb.height + 0.35, 0]} material={roofTrimMat}>
            <boxGeometry args={[eb.width + 0.3, 0.7, eb.depth + 0.3]} />
          </mesh>
          {/* Accent fascia / shopfront awning on Potheri commercial shops */}
          {eb.kind === 'commercial' && (
            <mesh position={[0, 3.2, eb.depth * 0.5 + 0.65]}>
              <boxGeometry args={[eb.width - 0.6, 0.42, 1.4]} />
              <meshStandardMaterial color={eb.accent} roughness={0.65} />
            </mesh>
          )}
          {/* Simple window bands on near/mid-range buildings & apartments */}
          {Array.from({ length: Math.min(eb.floors, 8) }, (_, fi) => {
            const fy = 1.8 + fi * 3.3;
            if (fy > eb.height - 0.9) return null;
            return (
              <mesh key={fi} position={[0, fy, eb.depth * 0.5 + 0.05]} material={extWindowMat}>
                <planeGeometry args={[eb.width * 0.74, 1.25]} />
              </mesh>
            );
          })}
        </group>
      ))}

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          {EXTERNAL_BUILDINGS.filter((eb) => eb.nearDetail).map((eb) => (
            <CuboidCollider
              key={`ebc-${eb.id}`}
              args={[eb.width * 0.5, eb.height * 0.5, eb.depth * 0.5]}
              position={[eb.x, eb.height * 0.5, eb.z]}
              rotation={[0, eb.rotY, 0]}
              collisionGroups={WORLD_COLLISION}
            />
          ))}
        </RigidBody>
      )}

      {/* Large Unnamed NW Lake west of Kundrathur / Potheri West */}
      {extWaterGeoms.map((wm) => (
        <mesh key={wm.id} position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={wm.geom} material={nwWaterMat} />
      ))}
    </group>
  );
}
