import { Suspense, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { BUILDINGS, localToWorldXZ, ORIENTED_GREEN_ZONES, type CampusBuildingPlacement } from '../../data/campusMap';
import { BUILDING_COLLIDERS } from '../../data/generatedBuildingColliders';
import { playerState, SPAWN_POSITION } from '../../game/GameManager';
import { WORLD_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';
import { makeSignTexture } from '../../utils/textures';
import { InteractiveBench } from '../Interactions/InteractiveBench';
import { InteractiveDoor } from '../Interactions/InteractiveDoor';
import { InteractiveSign } from '../Interactions/InteractiveSign';

function GLBMesh({ url, shadowsOn }: { url: string; shadowsOn: boolean }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.castShadow = shadowsOn;
        m.receiveShadow = shadowsOn;
        m.frustumCulled = true;
      }
    });
    return c;
  }, [scene, shadowsOn]);

  return <primitive object={cloned} />;
}

function SignBanner({
  position,
  rotationY = 0,
  width,
  height,
  lines,
  bg = '#0e2958',
  accent = '#f5c542',
}: {
  position: [number, number, number];
  rotationY?: number;
  width: number;
  height: number;
  lines: string[];
  bg?: string;
  accent?: string;
}) {
  const mat = useMemo(() => {
    const tex = makeSignTexture(lines, { bg, fg: '#ffffff', accent, w: 1024, h: 256 });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
  }, [lines, bg, accent]);

  return (
    <mesh position={position} rotation={[0, rotationY, 0]} material={mat}>
      <planeGeometry args={[width, height]} />
    </mesh>
  );
}

const CUSTOM_BANNER_IDS = new Set([
  'main-arch-gate',
  'clock-tower',
  'university-building',
  'central-library',
  'tech-park',
  'tech-park-2',
  'tp-ganesan-auditorium',
  'java-food-court',
  'vendhar-square',
  'potheri-station',
]);

function CampusBuildingInstance({
  b,
  includePhysics,
  shadowsOn,
  cullDistance,
  forceAllVisible,
}: {
  b: CampusBuildingPlacement;
  includePhysics: boolean;
  shadowsOn: boolean;
  cullDistance: number;
  forceAllVisible: boolean;
}) {
  const isHero = b.floors >= 8 || b.category === 'Landmarks' || b.id === 'potheri-station';
  const initDist = Math.hypot(SPAWN_POSITION.x - b.position[0], SPAWN_POSITION.z - b.position[2]);
  const [meshVis, setMeshVis] = useState(!includePhysics || forceAllVisible || isHero || initDist <= 340);
  const [physVis, setPhysVis] = useState(includePhysics && initDist <= 185);
  const [signVis, setSignVis] = useState(initDist <= 135);
  const timer = useRef(Math.random() * 0.35);

  useFrame((_, dt) => {
    timer.current += dt;
    if (timer.current < 0.36) return;
    timer.current = 0;
    const d = Math.hypot(playerState.position.x - b.position[0], playerState.position.z - b.position[2]);
    const maxMesh = isHero ? 980 : cullDistance;
    const wantMesh = !includePhysics || forceAllVisible || d <= maxMesh;
    const wantPhys = includePhysics && d <= 175;
    const wantSign = !forceAllVisible && d <= 125;
    if (wantMesh !== meshVis) setMeshVis(wantMesh);
    if (wantPhys !== physVis) setPhysVis(wantPhys);
    if (wantSign !== signVis) setSignVis(wantSign);
  });

  const colliders = BUILDING_COLLIDERS[b.id] ?? [];
  const bannerW = Math.min(11.0, Math.max(4.4, b.width * 0.42));
  const bannerY = Math.min(b.height - 0.55, b.enterable ? 4.6 : 4.1);
  const bannerX = b.footprintShape === 'L' ? -b.width * 0.28 : 0;
  const signBg =
    b.category === 'Hostels'
      ? '#5e361c'
      : b.category === 'Food & Cafeterias'
        ? '#184e31'
        : b.category === 'Facilities'
          ? '#1e3f6e'
          : '#0f2a5c';

  return (
    <group position={b.position} rotation={[0, b.rotY, 0]}>
      {(meshVis || forceAllVisible) && (
        <Suspense fallback={null}>
          <GLBMesh url={b.glb} shadowsOn={shadowsOn} />
        </Suspense>
      )}
      {signVis && !CUSTOM_BANNER_IDS.has(b.id) && (
        <SignBanner
          position={[bannerX, bannerY, b.depth * 0.5 + 0.38]}
          rotationY={0}
          width={bannerW}
          height={0.76}
          bg={signBg}
          lines={[b.shortName.toUpperCase(), `${b.zone.toUpperCase()}  •  ${b.floorLabel}`]}
        />
      )}
      {includePhysics && physVis && colliders.length > 0 && (
        <RigidBody type="fixed" colliders={false}>
          {colliders.map((c, idx) => (
            <CuboidCollider key={idx} args={c.h} position={c.p} rotation={c.r} collisionGroups={WORLD_COLLISION} />
          ))}
        </RigidBody>
      )}
    </group>
  );
}

function getLocalWorld(id: string, lx: number, y: number, lz: number, localYaw = 0) {
  const b = BUILDINGS.find((s) => s.id === id);
  if (!b) return null;
  const [wx, wz] = localToWorldXZ(b.position[0], b.position[2], b.rotY, lx, lz);
  return { pos: [wx, y, wz] as [number, number, number], yaw: b.rotY + localYaw, b };
}

export function SRMCampusBuildings({
  includePhysics = true,
  zoneFilter,
}: {
  includePhysics?: boolean;
  zoneFilter?: CampusBuildingPlacement['zone'][];
}) {
  const graphics = useGameStore((s) => s.settings.graphics);
  const topDownCamera = useGameStore((s) => s.topDownCamera);
  const alignmentDebug = useGameStore((s) => s.alignmentDebug);
  const shadowsOn = graphics !== 'low';
  const cullDistance = graphics === 'low' ? 290 : graphics === 'medium' ? 440 : 650;
  const forceAllVisible = topDownCamera || alignmentDebug;

  const list = useMemo(
    () => (zoneFilter ? BUILDINGS.filter((b) => zoneFilter.includes(b.zone)) : BUILDINGS),
    [zoneFilter],
  );

  const gate = BUILDINGS.find((b) => b.id === 'main-arch-gate');
  const vendhar = BUILDINGS.find((b) => b.id === 'vendhar-square');
  const java = BUILDINGS.find((b) => b.id === 'java-food-court');
  const ub = BUILDINGS.find((b) => b.id === 'university-building');
  const lib = BUILDINGS.find((b) => b.id === 'central-library');
  const audi = BUILDINGS.find((b) => b.id === 'tp-ganesan-auditorium');
  const tp1 = BUILDINGS.find((b) => b.id === 'tech-park');
  const tp2 = BUILDINGS.find((b) => b.id === 'tech-park-2');
  const campusPark = ORIENTED_GREEN_ZONES.find((g) => g.id === 'campus-park');

  const potheriSign = getLocalWorld('potheri-station', -6, 0.95, 11.2, 0);
  const vendharSign = getLocalWorld('vendhar-square', 0, 0.25, -5.5, 0);
  const javaSign = getLocalWorld('java-food-court', 0, 0.28, -7.2, 0);
  const ubCanteenSign = getLocalWorld('university-building', -27.5, 0.5, 0, Math.PI / 2);
  const ubDirSign = getLocalWorld('university-building', 0, 0.5, -5.5, 0);
  const libSign = getLocalWorld('central-library', 0, 0.45, 7.5, 0);
  const tpCanteenSign = getLocalWorld('tech-park', -25.0, 0.48, 0, Math.PI / 2);
  const aeroSign = getLocalWorld('aerospace-hangar', 0, 0.3, 9.5, 0);
  const crcDoor = getLocalWorld('crc-block', -4.2, 0.45, 8.2, 0);
  const tpLabDoor = getLocalWorld('tech-park', 10.0, 0.48, 2.0, Math.PI / 2);

  const benchVendhar = getLocalWorld('vendhar-square', 0, 0.25, 8.5, Math.PI);
  const benchJava1 = getLocalWorld('java-food-court', -3.5, 0.28, 9.2, Math.PI);
  const benchJava2 = getLocalWorld('java-food-court', 3.5, 0.28, 9.2, Math.PI);
  const benchUb = getLocalWorld('university-building', -20.5, 0.52, 0, -Math.PI / 2);
  const benchLib = getLocalWorld('central-library', 9.0, 0.48, 4.0, 0);
  const benchTp = getLocalWorld('tech-park', -18.5, 0.50, 3.0, Math.PI / 2);

  return (
    <group>
      {list.map((b) => (
        <CampusBuildingInstance
          key={b.id}
          b={b}
          includePhysics={includePhysics}
          shadowsOn={shadowsOn}
          cullDistance={cullDistance}
          forceAllVisible={forceAllVisible}
        />
      ))}

      {/* Monumental Hero Signage Mounted Directly in Each Landmark's Rotated Local Space */}
      {gate && (
        <group position={gate.position} rotation={[0, gate.rotY, 0]}>
          <SignBanner
            position={[-1.35, 8.9, 0]}
            rotationY={-Math.PI / 2}
            width={18.8}
            height={1.45}
            bg="#a33355"
            lines={['SRM INSTITUTE OF SCIENCE AND TECHNOLOGY', 'KATTANKULATHUR CAMPUS  •  LEARN • LEAP • LEAD']}
          />
          <SignBanner
            position={[1.35, 8.9, 0]}
            rotationY={Math.PI / 2}
            width={18.8}
            height={1.45}
            bg="#a33355"
            lines={['SRMIST KATTANKULATHUR', 'THANK YOU FOR VISITING']}
          />
        </group>
      )}

      {vendhar && (
        <group position={vendhar.position} rotation={[0, vendhar.rotY, 0]}>
          <SignBanner
            position={[0, 4.45, vendhar.depth * 0.5 + 0.25]}
            rotationY={0}
            width={13.5}
            height={0.92}
            bg="#8a2c46"
            lines={['VENDHAR SQUARE', 'STUDENT HANGOUT  •  FOOD & COMMERCIAL PLAZA']}
          />
        </group>
      )}

      {java && (
        <group position={java.position} rotation={[0, java.rotY, 0]}>
          <SignBanner
            position={[0, 4.5, java.depth * 0.5 + 0.25]}
            rotationY={0}
            width={14.5}
            height={0.95}
            bg="#164d2f"
            lines={['JAVA GREEN FOOD COURT', 'MULTI-STALL OPEN-AIR DINING  •  CLOCK TOWER HUB']}
          />
        </group>
      )}

      {ub && (
        <group position={ub.position} rotation={[0, ub.rotY, 0]}>
          <SignBanner
            position={[0, 8.9, 22.85]}
            rotationY={0}
            width={16.5}
            height={1.05}
            lines={['UNIVERSITY ADMINISTRATIVE BUILDING', 'ANNEXURE II  •  G+15  •  UB CANTEEN & 5F/8F OUTLETS']}
          />
        </group>
      )}

      {lib && (
        <group position={lib.position} rotation={[0, lib.rotY, 0]}>
          <SignBanner
            position={[0, 4.65, lib.depth * 0.5 + 3.55]}
            rotationY={0}
            width={11.8}
            height={0.88}
            bg="#143c63"
            lines={['SRM CENTRAL LIBRARY', 'STANDALONE BUILDING  •  RFID READING & STACK HALLS']}
          />
        </group>
      )}

      {audi && (
        <group position={audi.position} rotation={[0, audi.rotY, 0]}>
          <SignBanner
            position={[0, 13.0, audi.depth * 0.5 - 1.05]}
            rotationY={0}
            width={19.5}
            height={1.15}
            bg="#5c1f1b"
            lines={['DR. T. P. GANESAN AUDITORIUM', '3,000+ MAIN HALL  •  FRONT RAMPS & MINI HALLS I & II']}
          />
        </group>
      )}

      {tp1 && (
        <group position={tp1.position} rotation={[0, tp1.rotY, 0]}>
          <SignBanner
            position={[0, 8.95, tp1.depth * 0.5 + 4.55]}
            rotationY={0}
            width={16.5}
            height={1.0}
            bg="#a33355"
            lines={['SRM TECH PARK I', 'ANNEXURE I  •  G+15  •  ATRIUM & TECH PARK CANTEEN']}
          />
        </group>
      )}

      {tp2 && (
        <group position={tp2.position} rotation={[0, tp2.rotY, 0]}>
          <SignBanner
            position={[-tp2.width * 0.19, 5.15, tp2.depth * 0.5 + 3.95]}
            rotationY={0}
            width={14.0}
            height={0.9}
            bg="#9c3c11"
            lines={['SRM TECH PARK II', 'SEPARATE ORANGE G+15 TECHNOLOGY TOWER']}
          />
        </group>
      )}

      {/* Interactive Doors, Food Counters, Library Kiosks & Benches (WGS84 / Local-Space Aligned) */}
      {includePhysics && (
        <>
          {crcDoor && (
            <InteractiveDoor
              id="door-crc-101"
              hingePosition={crcDoor.pos}
              closedYaw={crcDoor.yaw}
              openAngle={1.52}
              width={1.25}
              height={2.22}
              label="CRC-101 Lecture Hall Door"
              initialOpen={false}
            />
          )}

          {tpLabDoor && (
            <InteractiveDoor
              id="door-tp-cselab"
              hingePosition={tpLabDoor.pos}
              closedYaw={tpLabDoor.yaw}
              openAngle={1.52}
              width={1.35}
              height={2.3}
              label="Tech Park AI & Computing Lab Door"
              initialOpen={true}
            />
          )}

          {potheriSign && (
            <InteractiveSign
              id="sign-potheri-trains"
              position={potheriSign.pos}
              rotationY={potheriSign.yaw}
              width={1.9}
              height={0.95}
              boardLines={['POTHERI RAILWAY STATION (SR)', 'Chennai Beach ↔ Tambaram ↔ Chengalpattu EMUs']}
              title="Potheri Railway Station — Suburban EMU Board"
              body={
                'POTHERI SUBURBAN RAILWAY STATION (SOUTHERN RAILWAY)\n\n' +
                '• Located along the diagonal ~35° NE Chennai–Chengalpattu rail corridor across GST Road from SRM Main Arch Gate\n' +
                '• Platform 1: Northbound EMUs to Guduvancheri, Tambaram & Chennai Beach\n' +
                '• Platform 2: Southbound EMUs to Maraimalai Nagar & Chengalpattu'
              }
            />
          )}

          {vendharSign && (
            <InteractiveSign
              id="sign-vendhar-food"
              position={vendharSign.pos}
              rotationY={vendharSign.yaw}
              width={1.9}
              height={0.92}
              bg="#8a2c46"
              boardLines={['VENDHAR SQUARE CAFE & GRILL', 'Bakery • Shawarma • Cold Coffee • Courtyard']}
              title="Vendhar Square Food Plaza"
              body={
                'VENDHAR SQUARE — STUDENT HANGOUT & DINING PLAZA\n\n' +
                '• Verified Plus Code R2FW+83\n' +
                '• Fresh Bakehouse, Grill & Wraps Kiosk, Cold Brew & Ice Cream Courtyard'
              }
            />
          )}

          {javaSign && (
            <InteractiveSign
              id="sign-java-stalls"
              position={javaSign.pos}
              rotationY={javaSign.yaw}
              width={2.1}
              height={0.95}
              bg="#164d2f"
              boardLines={['JAVA GREEN FOOD COURT', 'Multi-Stall Food Court • Near Clock Tower']}
              title="Java Green Food Court — Stall Directory"
              body={
                'JAVA GREEN FOOD COURT (ADJACENT TO CLOCK TOWER)\n\n' +
                '• Madras Tiffin Stall: Ghee Podi Dosa, Idli, Medu Vada & Pongal\n' +
                '• Fresh Juice & Shakes, Rolls & Subs, Wok & Kumbakonam Filter Coffee'
              }
            />
          )}

          {ubCanteenSign && (
            <InteractiveSign
              id="sign-ub-canteen"
              position={ubCanteenSign.pos}
              rotationY={ubCanteenSign.yaw}
              width={1.9}
              height={0.95}
              bg="#7a2c24"
              boardLines={['UB GROUND FLOOR CANTEEN', 'Breakfast • Variety Rice • Meals • Biryani']}
              title="University Building — Ground Floor Canteen"
              body={
                'UNIVERSITY BUILDING GROUND FLOOR CANTEEN (ANNEXURE II)\n\n' +
                '• Ground Floor West Wing dining hall inside University Building\n' +
                '• Morning Tiffin, South Indian Meals, Biryani, Puffs & Cold Beverages'
              }
            />
          )}

          {ubDirSign && (
            <InteractiveSign
              id="sign-ub-upper-food"
              position={ubDirSign.pos}
              rotationY={ubDirSign.yaw}
              width={2.0}
              height={0.95}
              boardLines={['UB ELEVATOR & FLOOR DIRECTORY', 'Ground Canteen • 5th & 8th Floor Food Outlets']}
              title="University Building (G+15) — Floor & Dining Directory"
              body={
                'UNIVERSITY ADMINISTRATIVE BUILDING (4,66,419 SQ. FT. • G+15)\n\n' +
                '• Verified Plus Code R2FR+CRC (Annexure II)\n' +
                '• Ground Floor: Central Atrium & UB Ground Floor Canteen\n' +
                '• 5th & 8th Floor Concourses: Quick-break tea, filter coffee & snack outlets'
              }
            />
          )}

          {tpCanteenSign && (
            <InteractiveSign
              id="sign-tp-canteen"
              position={tpCanteenSign.pos}
              rotationY={tpCanteenSign.yaw}
              width={1.9}
              height={0.95}
              bg="#a33355"
              boardLines={['TECH PARK CANTEEN (GROUND FLOOR)', 'Student Meals • Coffee • Quick Snacks']}
              title="SRM Tech Park I — Ground Floor Canteen"
              body={
                'TECH PARK GROUND FLOOR CANTEEN (ANNEXURE I)\n\n' +
                '• Located in the Ground Floor West Wing of SRM Tech Park I\n' +
                '• Serves meals, snacks, filter coffee and cold refreshments for Annexure I students'
              }
            />
          )}

          {libSign && (
            <InteractiveSign
              id="sign-library-opac"
              position={libSign.pos}
              rotationY={libSign.yaw}
              width={1.85}
              height={0.92}
              bg="#153c5e"
              boardLines={['SRM CENTRAL LIBRARY (G+3)', 'RFID Automated • Reading Halls • Book Stacks']}
              title="SRM Central Library — Standalone Building"
              body={
                'SRM CENTRAL LIBRARY (R2FR+CXX)\n\n' +
                '• Positioned a short walk (~65m) from University Building\n' +
                '• Distinct from Old Library / Civil Engineering Block in Main Campus'
              }
            />
          )}

          {aeroSign && (
            <InteractiveSign
              id="sign-aero-hangar"
              position={aeroSign.pos}
              rotationY={aeroSign.yaw}
              width={1.9}
              height={0.9}
              bg="#143a69"
              boardLines={['AEROSPACE ENGINEERING HANGAR', '28,238 Sq. Ft. • Trainer Aircraft Bay']}
              title="Aerospace Engineering Hangar (G+1)"
              body={
                'AEROSPACE ENGINEERING HANGAR — MAIN CAMPUS\n\n' +
                '• Official Area: 28,238 sq. ft. wide-span steel-truss industrial hangar\n' +
                '• Houses trainer aircraft airframe & aerodynamics test bays'
              }
            />
          )}

          {benchVendhar && <InteractiveBench id="bench-vendhar-1" position={benchVendhar.pos} rotationY={benchVendhar.yaw} variant="garden" />}
          {benchJava1 && <InteractiveBench id="bench-java-1" position={benchJava1.pos} rotationY={benchJava1.yaw} variant="garden" />}
          {benchJava2 && <InteractiveBench id="bench-java-2" position={benchJava2.pos} rotationY={benchJava2.yaw} variant="garden" />}
          {benchUb && <InteractiveBench id="bench-ub-canteen" position={benchUb.pos} rotationY={benchUb.yaw} variant="granite" />}
          {benchLib && <InteractiveBench id="bench-library-1" position={benchLib.pos} rotationY={benchLib.yaw} variant="garden" />}
          {benchTp && <InteractiveBench id="bench-tp-atrium" position={benchTp.pos} rotationY={benchTp.yaw} variant="granite" />}
          {campusPark && (
            <>
              <InteractiveBench
                id="bench-campus-park-1"
                position={[campusPark.x - 5, 0.06, campusPark.z - 5]}
                rotationY={campusPark.rotY}
                variant="garden"
              />
              <InteractiveBench
                id="bench-campus-park-2"
                position={[campusPark.x + 5, 0.06, campusPark.z + 5]}
                rotationY={campusPark.rotY + Math.PI}
                variant="garden"
              />
            </>
          )}
        </>
      )}
    </group>
  );
}
