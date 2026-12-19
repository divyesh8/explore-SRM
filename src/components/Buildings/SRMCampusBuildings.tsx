import { Suspense, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { BUILDINGS, type CampusBuildingPlacement } from '../../data/campusMap';
import { BUILDING_COLLIDERS } from '../../data/generatedBuildingColliders';
import { playerState } from '../../game/GameManager';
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

function autoBannerPlacement(b: CampusBuildingPlacement): { pos: [number, number, number]; rotY: number; w: number } {
  const hw = (b.x2 - b.x1) * 0.5;
  const hd = (b.z2 - b.z1) * 0.5;
  const [nx, nz] = b.navPoint;
  const dx = nx - b.position[0];
  const dz = nz - b.position[2];
  const w = Math.min(11.0, Math.max(4.8, Math.min(hw, hd) * 0.72));
  const y = Math.min(b.height - 0.6, b.enterable ? 4.8 : 4.2);

  if (Math.abs(dz) >= Math.abs(dx)) {
    return dz >= 0
      ? { pos: [0, y, hd + 0.35], rotY: 0, w }
      : { pos: [0, y, -hd - 0.35], rotY: Math.PI, w };
  }
  return dx >= 0
    ? { pos: [hw + 0.35, y, 0], rotY: Math.PI / 2, w }
    : { pos: [-hw - 0.35, y, 0], rotY: -Math.PI / 2, w };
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
  'campus-park',
]);

function CampusBuildingInstance({
  b,
  includePhysics,
  shadowsOn,
  cullDistance,
}: {
  b: CampusBuildingPlacement;
  includePhysics: boolean;
  shadowsOn: boolean;
  cullDistance: number;
}) {
  const isHero = b.floors >= 8 || b.category === 'Landmarks' || b.id === 'potheri-station';
  const [meshVis, setMeshVis] = useState(!includePhysics || isHero || b.position[0] < -140);
  const [physVis, setPhysVis] = useState(includePhysics && b.position[0] < -160);
  const [signVis, setSignVis] = useState(b.position[0] < -200);
  const timer = useRef(Math.random() * 0.35);

  useFrame((_, dt) => {
    timer.current += dt;
    if (timer.current < 0.38) return;
    timer.current = 0;
    const d = Math.hypot(playerState.position.x - b.position[0], playerState.position.z - b.position[2]);
    const maxMesh = isHero ? 780 : cullDistance;
    const wantMesh = !includePhysics || d <= maxMesh;
    const wantPhys = includePhysics && d <= 165;
    const wantSign = d <= 125;
    if (wantMesh !== meshVis) setMeshVis(wantMesh);
    if (wantPhys !== physVis) setPhysVis(wantPhys);
    if (wantSign !== signVis) setSignVis(wantSign);
  });

  const colliders = BUILDING_COLLIDERS[b.id] ?? [];
  const banner = useMemo(() => autoBannerPlacement(b), [b]);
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
      {meshVis && (
        <Suspense fallback={null}>
          <GLBMesh url={b.glb} shadowsOn={shadowsOn} />
        </Suspense>
      )}
      {signVis && !CUSTOM_BANNER_IDS.has(b.id) && (
        <SignBanner
          position={banner.pos}
          rotationY={banner.rotY}
          width={banner.w}
          height={0.78}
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

export function SRMCampusBuildings({
  includePhysics = true,
  zoneFilter,
}: {
  includePhysics?: boolean;
  zoneFilter?: CampusBuildingPlacement['zone'][];
}) {
  const graphics = useGameStore((s) => s.settings.graphics);
  const shadowsOn = graphics !== 'low';
  const cullDistance = graphics === 'low' ? 255 : graphics === 'medium' ? 375 : 540;

  const list = useMemo(
    () => (zoneFilter ? BUILDINGS.filter((b) => zoneFilter.includes(b.zone)) : BUILDINGS),
    [zoneFilter],
  );

  return (
    <group>
      {list.map((b) => (
        <CampusBuildingInstance
          key={b.id}
          b={b}
          includePhysics={includePhysics}
          shadowsOn={shadowsOn}
          cullDistance={cullDistance}
        />
      ))}

      {/* Custom Monumental Signage on Hero Landmarks */}
      {/* 1. Pink-and-White SRM Main Arch Gate (x = -470, z = 136) */}
      <SignBanner
        position={[-471.35, 8.9, 136]}
        rotationY={-Math.PI / 2}
        width={18.8}
        height={1.45}
        bg="#a33355"
        lines={['SRM INSTITUTE OF SCIENCE AND TECHNOLOGY', 'KATTANKULATHUR CAMPUS  •  LEARN • LEAP • LEAD']}
      />
      <SignBanner
        position={[-468.65, 8.9, 136]}
        rotationY={Math.PI / 2}
        width={18.8}
        height={1.45}
        bg="#a33355"
        lines={['SRMIST KATTANKULATHUR', 'THANK YOU FOR VISITING']}
      />

      {/* 2. Vendhar Square & Java Food Court */}
      <SignBanner
        position={[-356, 4.45, 117.2]}
        rotationY={0}
        width={13.5}
        height={0.92}
        bg="#8a2c46"
        lines={['VENDHAR SQUARE', 'STUDENT HANGOUT  •  CAFE & BAKERY PLAZA']}
      />
      <SignBanner
        position={[-254, 4.5, 120.2]}
        rotationY={0}
        width={14.5}
        height={0.95}
        bg="#164d2f"
        lines={['JAVA GREEN FOOD COURT', '20+ MULTI-CUISINE STALLS  •  OPEN-AIR DINING']}
      />

      {/* 3. University Building (G+15) & Standalone Central Library */}
      <SignBanner
        position={[-192, 8.9, 95.65]}
        rotationY={0}
        width={16.5}
        height={1.05}
        lines={['UNIVERSITY ADMINISTRATIVE BUILDING', 'ANNEXURE II  •  G+15  •  ATRIUM & UB CANTEENS']}
      />
      <SignBanner
        position={[-134, 4.65, 98.65]}
        rotationY={0}
        width={11.8}
        height={0.88}
        bg="#143c63"
        lines={['SRM CENTRAL LIBRARY', 'RFID AUTOMATED  •  READING & STACK HALLS']}
      />

      {/* 4. Dr. T. P. Ganesan Auditorium */}
      <SignBanner
        position={[-85.3, 13.5, -18]}
        rotationY={-Math.PI / 2}
        width={19.5}
        height={1.15}
        bg="#5c1f1b"
        lines={['DR. T. P. GANESAN AUDITORIUM', '3,000+ MAIN HALL  •  MINI HALLS I & II UNDER RAMPS']}
      />

      {/* 5. SRM Tech Park (Yellow/Blue/Pink G+15) & Separate Orange Tech Park 2 */}
      <SignBanner
        position={[38, 8.95, -97.15]}
        rotationY={0}
        width={16.5}
        height={1.0}
        bg="#a33355"
        lines={['SRM TECH PARK', 'ANNEXURE I  •  G+15 SKYLIT ATRIUM & COMPUTING']}
      />
      <SignBanner
        position={[122, 5.25, -98.75]}
        rotationY={0}
        width={14.5}
        height={0.9}
        bg="#9c3c11"
        lines={['SRM TECH PARK 2', 'TECH TOWER 02  •  G+15 ACADEMIC HIGH-RISE']}
      />

      {/* Interactive Doors, Food Counters, Library Kiosks & Campus Benches */}
      {includePhysics && (
        <>
          {/* CRC Lecture Hall CRC-101 Hinged Door (CRC is at x=18, z=112) */}
          <InteractiveDoor
            id="door-crc-101"
            hingePosition={[13.0, 0.45, 103.45]}
            closedYaw={-Math.PI / 2}
            openAngle={1.52}
            width={1.25}
            height={2.22}
            label="CRC-101 Lecture Hall Door"
            initialOpen={false}
          />

          {/* Tech Park East CSE/AI Lab Glass Door (Tech Park is at x=38, z=-122) */}
          <InteractiveDoor
            id="door-tp-cselab"
            hingePosition={[48.5, 0.48, -120.5]}
            closedYaw={-Math.PI / 2}
            openAngle={1.52}
            width={1.35}
            height={2.3}
            label="Tech Park AI & Computing Lab Door"
            initialOpen={true}
          />

          {/* Potheri Suburban Railway Station EMU Timetable Board */}
          <InteractiveSign
            id="sign-potheri-trains"
            position={[-520.2, 0.95, 132]}
            rotationY={Math.PI / 2}
            width={1.9}
            height={0.95}
            boardLines={['POTHERI RAILWAY STATION (SR)', 'Chennai Beach ↔ Tambaram ↔ Chengalpattu EMUs']}
            title="Potheri Railway Station — Suburban EMU Board"
            body={
              'POTHERI SUBURBAN RAILWAY STATION (SOUTHERN RAILWAY)\n\n' +
              '• Coordinates: 12.82167° N, 80.03722° E (directly across GST Road from SRM Main Arch Gate)\n' +
              '• Platform 1: Northbound EMUs to Guduvancheri, Tambaram, Guindy & Chennai Beach\n' +
              '• Platform 2: Southbound EMUs to Maraimalai Nagar, Singaperumal Koil & Chengalpattu'
            }
          />

          {/* Vendhar Square Food Kiosk Counter */}
          <InteractiveSign
            id="sign-vendhar-food"
            position={[-356, 0.25, 97.5]}
            rotationY={0}
            width={1.9}
            height={0.92}
            bg="#8a2c46"
            boardLines={['VENDHAR SQUARE CAFE & GRILL', 'Bakery • Shawarma • Cold Coffee • Ice Cream']}
            title="Vendhar Square Food Plaza"
            body={
              'VENDHAR SQUARE — STUDENT HANGOUT & DINING PLAZA\n\n' +
              '• Fresh Bakehouse: Veg/Paneer Puffs, Croissants & Brownies\n' +
              '• Grill & Wraps Kiosk: Kathi Rolls, Grilled Sandwiches & Fries\n' +
              '• Chill Corner: Cold Brew Coffee, Ice Cream Sundaes & Fresh Fruit Sodas'
            }
          />

          {/* Java Green Food Court Multi-Stall Counter */}
          <InteractiveSign
            id="sign-java-stalls"
            position={[-254, 0.28, 100.2]}
            rotationY={0}
            width={2.1}
            height={0.95}
            bg="#164d2f"
            boardLines={['JAVA GREEN FOOD COURT', '20+ Stalls • Tiffin • Juices • Rolls • Filter Coffee']}
            title="Java Green Food Court — Stall Directory"
            body={
              'JAVA GREEN FOOD COURT (NEAR CLOCK TOWER)\n\n' +
              '• Madras Tiffin Stall: Ghee Podi Dosa (₹55), Sambar Idli, Medu Vada & Pongal\n' +
              '• Fresh Juice & Shakes: Mango Lassi, Oreo Shake, Watermelon & Mint Lime\n' +
              '• Sub & Roll Counter: Paneer Tikka Sub, Veg Frankie & Momos\n' +
              '• North & Chinese Wok: Fried Rice, Noodles & Chole Bhature\n' +
              '• Degree Coffee Kiosk: Kumbakonam Filter Coffee (₹15) & Ginger Chai (₹12)'
            }
          />

          {/* University Building Ground Floor Canteen + 5th & 8th Floor Food Outlets Directory! */}
          <InteractiveSign
            id="sign-ub-canteen"
            position={[-219.5, 0.5, 72.0]}
            rotationY={Math.PI / 2}
            width={1.9}
            height={0.95}
            bg="#7a2c24"
            boardLines={['UB GROUND FLOOR CANTEEN', 'Breakfast • Variety Rice • Meals • Biryani']}
            title="University Building — Ground Floor Canteen"
            body={
              'UNIVERSITY BUILDING GROUND FLOOR CANTEEN\n\n' +
              '• Morning Tiffin: Idli, Vadai, Ven Pongal, Poori Masala, Samosa & Veg Puffs\n' +
              '• Lunch Counter: South Indian Meals, Variety Rice, Veg/Chicken Biryani, Chapati & Parotta\n' +
              '• Refreshments: Cool Drinks, Chocolates & Ice Creams'
            }
          />
          <InteractiveSign
            id="sign-ub-upper-food"
            position={[-192.0, 0.5, 65.5]}
            rotationY={0}
            width={2.0}
            height={0.95}
            boardLines={['UB ELEVATOR & FLOOR DIRECTORY', 'Ground Canteen • 5th & 8th Floor Food Outlets']}
            title="University Building (G+15) — Floor & Dining Directory"
            body={
              'UNIVERSITY ADMINISTRATIVE BUILDING (4,66,418 SQ. FT. • G+15)\n\n' +
              '• Ground Floor: Sweeping Central Atrium & UB Ground Floor Canteen (West Wing)\n' +
              '• 5th Floor Food Outlets: Quick-break tea, filter coffee, sandwiches & snacks for mid-level lectures\n' +
              '• 8th Floor Food Outlets: Upper-concourse faculty & student refreshment counter\n' +
              '• 15th Floor: Dr. Venkatraman Ramakrishnan Hall & Dr. S. Radhakrishnan Hall'
            }
          />

          {/* Standalone SRM Central Library OPAC Catalog */}
          <InteractiveSign
            id="sign-library-opac"
            position={[-134.0, 0.45, 90.0]}
            rotationY={0}
            width={1.85}
            height={0.92}
            bg="#153c5e"
            boardLines={['SRM CENTRAL LIBRARY (G+3)', 'RFID Automated • Reading Halls • Book Stacks']}
            title="SRM Central Library — Standalone Building"
            body={
              'SRM CENTRAL LIBRARY\n\n' +
              '• Positioned directly east of the University Building across the Library Courtyard\n' +
              '• Features automated RFID entry turnstiles, multi-row engineering & science book stacks, and quiet study tables'
            }
          />

          {/* Aerospace & Mechanical Hangars Engineering Plaques */}
          <InteractiveSign
            id="sign-aero-hangar"
            position={[146.0, 0.3, 152.0]}
            rotationY={Math.PI}
            width={1.9}
            height={0.9}
            bg="#143a69"
            boardLines={['AEROSPACE ENGINEERING HANGAR', '28,238 Sq. Ft. • Trainer Aircraft & Propulsion Bay']}
            title="Aerospace Engineering Hangar (G+1)"
            body={
              'AEROSPACE ENGINEERING HANGAR — MAIN CAMPUS\n\n' +
              '• Official Area: 28,238 sq. ft. wide-span steel-truss aircraft hangar\n' +
              '• Houses full-scale trainer aircraft airframes, subsonic wind-tunnel rigs & avionic test benches'
            }
          />

          {/* Interactive Seating across Cafeterias, Library, Atrium & Campus Park */}
          <InteractiveBench id="bench-vendhar-1" position={[-356, 0.25, 111.5]} rotationY={Math.PI} variant="garden" />
          <InteractiveBench id="bench-java-1" position={[-250.8, 0.28, 117.5]} rotationY={Math.PI} variant="garden" />
          <InteractiveBench id="bench-java-2" position={[-257.2, 0.28, 117.5]} rotationY={Math.PI} variant="garden" />
          <InteractiveBench id="bench-ub-canteen" position={[-212.0, 0.52, 72.0]} rotationY={-Math.PI / 2} variant="granite" />
          <InteractiveBench id="bench-library-1" position={[-125.0, 0.48, 86.0]} rotationY={0} variant="garden" />
          <InteractiveBench id="bench-campus-park" position={[-64.0, 0.12, -114.0]} rotationY={0} variant="garden" />
          <InteractiveBench id="bench-tp-atrium" position={[33.0, 0.50, -120.0]} rotationY={Math.PI / 2} variant="granite" />
        </>
      )}
    </group>
  );
}
