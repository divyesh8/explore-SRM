import { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { PEDESTRIAN_OVERBRIDGE } from '../../data/external/highways';
import { WORLD_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';
import { stdMat, texMat } from '../../utils/materials';
import { makeSignTexture } from '../../utils/textures';
import { InteractiveSign } from '../Interactions/InteractiveSign';

/**
 * Physically Walkable NHAI Elevated Pedestrian Foot-Overbridge (FOB — Km 40.420)
 * spanning orthogonally across ALL 6 lanes of GST Road (NH32) + raised median + NH Service Road.
 *
 * Connects:
 *   Potheri Railway Station Forecourt (NW side, z_local = -20.5m)
 *     → Walkable Staircase & Ramp up to y = 6.2m (5.85m clearance above highway trucks & buses!)
 *     → 51.5m Elevated Covered Steel-Truss Skywalk Deck
 *     → Walkable Staircase & Ramp down on SRM Gate No. 4 side (z_local = +31.0m)
 *     → Paved Pedestrian Promenade directly into SRM Gate No. 4 / Main Arch Gate!
 */
export function PedestrianOverbridge({ includePhysics = true }: { includePhysics?: boolean }) {
  const shadowsOn = useGameStore((s) => s.settings.graphics !== 'low');
  const fob = PEDESTRIAN_OVERBRIDGE;

  const deckLen = fob.spanEndZ - fob.spanStartZ; // 51.5m
  const deckMidZ = (fob.spanStartZ + fob.spanEndZ) * 0.5;
  const deckY = fob.deckHeight; // 6.2m
  const deckW = fob.deckWidth;  // 4.4m
  const stairRun = 16.0;        // Gentle 21.2° rise -> buttery-smooth KCC walking/sprinting!
  const stairSteps = 22;
  const stairSlope = Math.atan2(deckY, stairRun);
  const stairHypot = Math.hypot(stairRun, deckY);
  // Zero-lip analytical ramp collider parameters: top surface meets top landing (y = deckY + 0.02) at x = ±2.2
  // and meets paved ground apron (y = 0.04) at x = ±18.6 with 0.000m vertical step!
  const rampRun = 16.4;
  const rampRise = deckY - 0.02;
  const rampSlope = Math.atan2(rampRise, rampRun);
  const rampHypot = Math.hypot(rampRun, rampRise);
  const rampThickHalf = 0.16;
  const rampMidTopX = 2.2 + rampRun * 0.5;
  const rampMidTopY = 0.04 + rampRise * 0.5;
  const rampColAbsX = rampMidTopX - rampThickHalf * Math.sin(rampSlope);
  const rampColY = rampMidTopY - rampThickHalf * Math.cos(rampSlope);

  const concreteMat = useMemo(() => stdMat('#c6c1b8', 0.86), []);
  const deckFloorMat = useMemo(() => texMat('concrete', [2, 16], '#9ea1a6', 0.88), []);
  const steelBlueMat = useMemo(() => stdMat('#16437a', 0.45, 0.55), []);
  const steelGreyMat = useMemo(() => stdMat('#4a5568', 0.4, 0.7), []);
  const roofMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8ab4d8', roughness: 0.38, metalness: 0.25 }), []);
  const paverMat = useMemo(() => texMat('pavers', [2, 12], '#bc8c72', 0.88), []);
  const yellowTactileMat = useMemo(() => stdMat('#e5c342', 0.8), []);

  const bannerMat = useMemo(() => {
    const tex = makeSignTexture(
      ['PEDESTRIAN FOOT OVERBRIDGE  •  NH 32 (KM 40.420)', 'POTHERI RAILWAY STATION  ↔  SRMIST GATE NO. 4'],
      { bg: '#0c3b6e', fg: '#ffffff', accent: '#f5c542', w: 1024, h: 224 },
    );
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 });
  }, []);

  // Footpath segments connecting Station Forecourt -> NW Stair Base, and SE Stair Base -> SRM Gate No. 4!
  const accessSegments = useMemo(() => {
    const segs: { cx: number; cz: number; len: number; yaw: number; width: number }[] = [];
    const pushPoly = (pts: [number, number][], width: number) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, z1] = pts[i];
        const [x2, z2] = pts[i + 1];
        const dx = x2 - x1;
        const dz = z2 - z1;
        const len = Math.hypot(dx, dz);
        if (len < 0.5) continue;
        segs.push({ cx: (x1 + x2) * 0.5, cz: (z1 + z2) * 0.5, len, yaw: Math.atan2(dx, dz), width });
      }
    };
    pushPoly(fob.stationAccessPath, 4.4);
    pushPoly(fob.gate4AccessPath, 4.8);
    return segs;
  }, [fob]);

  // RCC supporting pier Z positions (strictly on verges & inside highway median — NEVER in any traffic lane!)
  const pierZs = [fob.spanStartZ + 1.4, 0.0, 15.8, fob.spanEndZ - 1.4];

  // Visual step geometry array for both staircases
  const steps = useMemo(() => {
    const arr: { idx: number; frac: number }[] = [];
    for (let i = 0; i < stairSteps; i++) {
      arr.push({ idx: i, frac: (i + 0.5) / stairSteps });
    }
    return arr;
  }, []);

  // Truss vertical posts along main elevated deck
  const trussPosts = useMemo(() => {
    const arr: number[] = [];
    for (let z = fob.spanStartZ + 1.0; z <= fob.spanEndZ - 1.0; z += 4.2) {
      arr.push(z);
    }
    return arr;
  }, [fob]);

  return (
    <group>
      {/* Continuous Paved Pedestrian Footpaths Linking Potheri Station <-> FOB <-> SRM Gate No. 4 */}
      {accessSegments.map((seg, i) => (
        <group key={`fob-path-${i}`} position={[seg.cx, 0.052, seg.cz]} rotation={[0, seg.yaw, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} material={paverMat} receiveShadow={shadowsOn}>
            <planeGeometry args={[seg.width, seg.len + 1.5]} />
          </mesh>
          <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} material={yellowTactileMat}>
            <planeGeometry args={[0.42, seg.len]} />
          </mesh>
        </group>
      ))}

      {/* Main Elevated Foot-Overbridge Assembly centered on 6-Lane NH32 */}
      <group position={[fob.centerX, 0, fob.centerZ]} rotation={[0, fob.rotY, 0]}>
        {/* RCC Supporting Pier Columns (strictly on verges & median) */}
        {pierZs.map((pz, pi) => (
          <group key={`pier-${pi}`} position={[0, 0, pz]}>
            <mesh position={[-deckW * 0.42, deckY * 0.5, 0]} material={concreteMat} castShadow={shadowsOn}>
              <cylinderGeometry args={[0.38, 0.46, deckY, 12]} />
            </mesh>
            <mesh position={[deckW * 0.42, deckY * 0.5, 0]} material={concreteMat} castShadow={shadowsOn}>
              <cylinderGeometry args={[0.38, 0.46, deckY, 12]} />
            </mesh>
            {/* Crosshead cap beam */}
            <mesh position={[0, deckY - 0.35, 0]} material={concreteMat} castShadow={shadowsOn}>
              <boxGeometry args={[deckW + 0.8, 0.65, 1.1]} />
            </mesh>
          </group>
        ))}

        {/* Elevated Main Skywalk Concrete Deck (y = 6.2m, >5.85m clearance above NH32 highway!) */}
        <mesh position={[0, deckY - 0.14, deckMidZ]} material={deckFloorMat} castShadow={shadowsOn} receiveShadow={shadowsOn}>
          <boxGeometry args={[deckW, 0.28, deckLen + 2.6]} />
        </mesh>
        {/* Tactile guidance strip along bridge deck centerline */}
        <mesh position={[0, deckY + 0.015, deckMidZ]} rotation={[-Math.PI / 2, 0, 0]} material={yellowTactileMat}>
          <planeGeometry args={[0.4, deckLen + 1.0]} />
        </mesh>

        {/* Blue Steel-Truss Side Railings & Overhead Sunshade Canopy */}
        {[-1, 1].map((side) => (
          <group key={`rail-${side}`}>
            <mesh position={[side * (deckW * 0.5 - 0.08), deckY + 0.72, deckMidZ]} material={steelBlueMat}>
              <boxGeometry args={[0.14, 1.35, deckLen]} />
            </mesh>
            <mesh position={[side * (deckW * 0.5 - 0.08), deckY + 2.65, deckMidZ]} material={steelGreyMat}>
              <boxGeometry args={[0.16, 0.16, deckLen + 2.2]} />
            </mesh>
            {trussPosts.map((tz, ti) => (
              <mesh key={ti} position={[side * (deckW * 0.5 - 0.08), deckY + 1.35, tz]} material={steelGreyMat}>
                <boxGeometry args={[0.14, 2.7, 0.14]} />
              </mesh>
            ))}
          </group>
        ))}
        {/* Sunshade Roof Canopy over Elevated Deck */}
        <mesh position={[0, deckY + 2.82, deckMidZ]} material={roofMat} castShadow={shadowsOn}>
          <boxGeometry args={[deckW + 0.9, 0.14, deckLen + 2.8]} />
        </mesh>

        {/* Highway-Facing NHAI Sign Banners visible to approaching NH32 traffic in BOTH directions */}
        <mesh position={[-deckW * 0.5 - 0.12, deckY + 0.75, 0]} rotation={[0, -Math.PI / 2, 0]} material={bannerMat}>
          <planeGeometry args={[17.5, 1.45]} />
        </mesh>
        <mesh position={[deckW * 0.5 + 0.12, deckY + 0.75, 0]} rotation={[0, Math.PI / 2, 0]} material={bannerMat}>
          <planeGeometry args={[17.5, 1.45]} />
        </mesh>

        {/* NW STAIRCASE & RAMP LANDING (Potheri Railway Station Side — descends along -X toward station forecourt!) */}
        <group position={[0, 0, fob.spanStartZ]}>
          {/* Top landing platform */}
          <mesh position={[-1.4, deckY - 0.14, 0]} material={deckFloorMat} receiveShadow={shadowsOn}>
            <boxGeometry args={[deckW + 2.8, 0.28, 4.4]} />
          </mesh>
          {/* Stair stringer & 22 visual steps descending from x = -2.2 down to x = -18.2 */}
          <mesh
            position={[-2.2 - stairRun * 0.5, deckY * 0.5 - 0.15, 0]}
            rotation={[0, 0, stairSlope]}
            material={concreteMat}
            castShadow={shadowsOn}
          >
            <boxGeometry args={[stairHypot, 0.28, 3.6]} />
          </mesh>
          {steps.map((st) => (
            <mesh
              key={`nws-${st.idx}`}
              position={[-2.2 - stairRun * (1 - st.frac), st.frac * deckY - 0.12, 0]}
              material={deckFloorMat}
            >
              <boxGeometry args={[stairRun / stairSteps + 0.08, 0.24, 3.5]} />
            </mesh>
          ))}
          {/* Side handrails on NW stairs */}
          {[-1.78, 1.78].map((rz) => (
            <mesh
              key={rz}
              position={[-2.2 - stairRun * 0.5, deckY * 0.5 + 0.95, rz]}
              rotation={[0, 0, stairSlope]}
              material={steelBlueMat}
            >
              <boxGeometry args={[stairHypot, 0.12, 0.1]} />
            </mesh>
          ))}
          {/* Mid-stair support column */}
          <mesh position={[-2.2 - stairRun * 0.5, deckY * 0.25, 0]} material={concreteMat}>
            <cylinderGeometry args={[0.26, 0.3, deckY * 0.5, 10]} />
          </mesh>
          {/* Paved ground apron pad directly under NW stair foot (zero grass seam!) */}
          <mesh position={[-2.2 - stairRun - 1.2, 0.054, 0]} rotation={[-Math.PI / 2, 0, 0]} material={paverMat} receiveShadow={shadowsOn}>
            <planeGeometry args={[5.4, 5.2]} />
          </mesh>
        </group>

        {/* SE STAIRCASE & RAMP LANDING (SRM Gate No. 4 Side — descends along +X straight toward Gate No. 4!) */}
        <group position={[0, 0, fob.spanEndZ]}>
          <mesh position={[1.4, deckY - 0.14, 0]} material={deckFloorMat} receiveShadow={shadowsOn}>
            <boxGeometry args={[deckW + 2.8, 0.28, 4.4]} />
          </mesh>
          <mesh
            position={[2.2 + stairRun * 0.5, deckY * 0.5 - 0.15, 0]}
            rotation={[0, 0, -stairSlope]}
            material={concreteMat}
            castShadow={shadowsOn}
          >
            <boxGeometry args={[stairHypot, 0.28, 3.6]} />
          </mesh>
          {steps.map((st) => (
            <mesh
              key={`ses-${st.idx}`}
              position={[2.2 + stairRun * (1 - st.frac), st.frac * deckY - 0.12, 0]}
              material={deckFloorMat}
            >
              <boxGeometry args={[stairRun / stairSteps + 0.08, 0.24, 3.5]} />
            </mesh>
          ))}
          {[-1.78, 1.78].map((rz) => (
            <mesh
              key={rz}
              position={[2.2 + stairRun * 0.5, deckY * 0.5 + 0.95, rz]}
              rotation={[0, 0, -stairSlope]}
              material={steelBlueMat}
            >
              <boxGeometry args={[stairHypot, 0.12, 0.1]} />
            </mesh>
          ))}
          <mesh position={[2.2 + stairRun * 0.5, deckY * 0.25, 0]} material={concreteMat}>
            <cylinderGeometry args={[0.26, 0.3, deckY * 0.5, 10]} />
          </mesh>
          {/* Paved ground apron pad directly under SE stair foot connecting flush into Gate No. 4 promenade! */}
          <mesh position={[2.2 + stairRun + 1.2, 0.054, 0]} rotation={[-Math.PI / 2, 0, 0]} material={paverMat} receiveShadow={shadowsOn}>
            <planeGeometry args={[5.4, 5.4]} />
          </mesh>
        </group>

        {/* Analytical Rapier Walkable Colliders (Deck, Guardrails, Piers & Buttery-Smooth Walkable Ramps on Both Stairs!) */}
        {includePhysics && (
          <RigidBody type="fixed" colliders={false}>
            {/* Main elevated skywalk deck floor */}
            <CuboidCollider args={[deckW * 0.5, 0.16, deckLen * 0.5 + 2.2]} position={[0, deckY - 0.14, deckMidZ]} collisionGroups={WORLD_COLLISION} />
            {/* Side safety guardrails along main span (wide 5.0m side portals open at both NW & SE stair landings!) */}
            <CuboidCollider args={[0.12, 0.72, deckLen * 0.5 - 2.5]} position={[-deckW * 0.5, deckY + 0.72, deckMidZ]} collisionGroups={WORLD_COLLISION} />
            <CuboidCollider args={[0.12, 0.72, deckLen * 0.5 - 2.5]} position={[deckW * 0.5, deckY + 0.72, deckMidZ]} collisionGroups={WORLD_COLLISION} />
            {/* End backstops so players turn cleanly onto the stairs */}
            <CuboidCollider args={[deckW * 0.5, 0.72, 0.12]} position={[0, deckY + 0.72, fob.spanStartZ - 2.25]} collisionGroups={WORLD_COLLISION} />
            <CuboidCollider args={[deckW * 0.5, 0.72, 0.12]} position={[0, deckY + 0.72, fob.spanEndZ + 2.25]} collisionGroups={WORLD_COLLISION} />

            {/* NW Landing (x = -2.2 .. 0.0, meeting ramp top x = -2.2 at y = 6.22m with 0.000m step!) & Flush Ramp */}
            <CuboidCollider args={[1.1, 0.16, 2.2]} position={[-1.1, deckY - 0.14, fob.spanStartZ]} collisionGroups={WORLD_COLLISION} />
            <CuboidCollider
              args={[rampHypot * 0.5, rampThickHalf, 1.9]}
              position={[-rampColAbsX, rampColY, fob.spanStartZ]}
              rotation={[0, 0, rampSlope]}
              collisionGroups={WORLD_COLLISION}
            />
            {/* NW Stair side railings */}
            <CuboidCollider
              args={[stairHypot * 0.5, 0.65, 0.12]}
              position={[-2.2 - stairRun * 0.5, deckY * 0.5 + 0.65, fob.spanStartZ - 1.95]}
              rotation={[0, 0, stairSlope]}
              collisionGroups={WORLD_COLLISION}
            />
            <CuboidCollider
              args={[stairHypot * 0.5, 0.65, 0.12]}
              position={[-2.2 - stairRun * 0.5, deckY * 0.5 + 0.65, fob.spanStartZ + 1.95]}
              rotation={[0, 0, stairSlope]}
              collisionGroups={WORLD_COLLISION}
            />

            {/* SE Landing (x = 0.0 .. +2.2, meeting ramp top x = +2.2 at y = 6.22m with 0.000m step!) & Flush Ramp */}
            <CuboidCollider args={[1.1, 0.16, 2.2]} position={[1.1, deckY - 0.14, fob.spanEndZ]} collisionGroups={WORLD_COLLISION} />
            <CuboidCollider
              args={[rampHypot * 0.5, rampThickHalf, 1.9]}
              position={[rampColAbsX, rampColY, fob.spanEndZ]}
              rotation={[0, 0, -rampSlope]}
              collisionGroups={WORLD_COLLISION}
            />
            <CuboidCollider
              args={[stairHypot * 0.5, 0.65, 0.12]}
              position={[2.2 + stairRun * 0.5, deckY * 0.5 + 0.65, fob.spanEndZ - 1.95]}
              rotation={[0, 0, -stairSlope]}
              collisionGroups={WORLD_COLLISION}
            />
            <CuboidCollider
              args={[stairHypot * 0.5, 0.65, 0.12]}
              position={[2.2 + stairRun * 0.5, deckY * 0.5 + 0.65, fob.spanEndZ + 1.95]}
              rotation={[0, 0, -stairSlope]}
              collisionGroups={WORLD_COLLISION}
            />

            {/* Pier column colliders on both sides */}
            {pierZs.flatMap((pz, pi) => [
              <CuboidCollider key={`pc-l-${pi}`} args={[0.45, deckY * 0.5, 0.45]} position={[-deckW * 0.42, deckY * 0.5, pz]} collisionGroups={WORLD_COLLISION} />,
              <CuboidCollider key={`pc-r-${pi}`} args={[0.45, deckY * 0.5, 0.45]} position={[deckW * 0.42, deckY * 0.5, pz]} collisionGroups={WORLD_COLLISION} />,
            ])}
          </RigidBody>
        )}
      </group>

      {/* Interactive Wayfinding Board right beside NW Overbridge Stair Foot (clear of stair steps!) */}
      {includePhysics && (
        <InteractiveSign
          id="sign-nh32-overbridge"
          position={[fob.nwLandingWorld[0] - 2.6, 0.06, fob.nwLandingWorld[1] + 2.8]}
          rotationY={fob.rotY - Math.PI * 0.5}
          width={2.2}
          height={1.0}
          bg="#0c3b6e"
          boardLines={['PEDESTRIAN OVERBRIDGE TO SRM GATE 4', 'Cross 6-Lane GST Road (NH32) Safely Overhead']}
          title="NHAI Potheri Foot Overbridge (Km 40.420)"
          body={
            'PEDESTRIAN OVERBRIDGE — POTHERI RAILWAY STATION ↔ SRMIST GATE NO. 4\n\n' +
            '• Built by NHAI across the 6-lane divided Grand Southern Trunk Road (NH 32 / formerly NH 45)\n' +
            '• Climb the stairs directly ahead to cross safely 6.2 m above fast-moving Chennai ↔ Chengalpattu highway traffic\n' +
            '• Descend on the east side straight onto the SRM Gate No. 4 / Main Arch Gate pedestrian promenade!'
          }
        />
      )}
    </group>
  );
}
