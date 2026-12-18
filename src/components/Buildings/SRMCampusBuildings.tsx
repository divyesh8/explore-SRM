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
  const [visible, setVisible] = useState(true);
  const timer = useRef(0);

  useFrame((_, dt) => {
    if (!includePhysics) return;
    timer.current += dt;
    if (timer.current < 0.4) return;
    timer.current = 0;
    const d = Math.hypot(playerState.position.x - b.position[0], playerState.position.z - b.position[2]);
    // Tall G+15 skyline towers remain visible from afar; smaller distant blocks stream by distance
    const limit = b.floors >= 10 ? cullDistance * 1.65 : cullDistance;
    const shouldShow = d <= limit;
    if (shouldShow !== visible) setVisible(shouldShow);
  });

  const colliders = BUILDING_COLLIDERS[b.id] ?? [];

  return (
    <group position={b.position} rotation={[0, b.rotY ?? 0, 0]}>
      {visible && (
        <Suspense fallback={null}>
          <GLBMesh url={b.glb} shadowsOn={shadowsOn} />
        </Suspense>
      )}
      {includePhysics && colliders.length > 0 && (
        <RigidBody type="fixed" colliders={false}>
          {colliders.map((c, idx) => (
            <CuboidCollider
              key={idx}
              args={c.h}
              position={c.p}
              rotation={c.r}
              collisionGroups={WORLD_COLLISION}
            />
          ))}
        </RigidBody>
      )}
    </group>
  );
}

export function SRMCampusBuildings({
  includePhysics = true,
  sectorFilter,
}: {
  includePhysics?: boolean;
  sectorFilter?: CampusBuildingPlacement['sector'][];
}) {
  const graphics = useGameStore((s) => s.settings.graphics);
  const shadowsOn = graphics !== 'low';
  const cullDistance = graphics === 'low' ? 210 : graphics === 'medium' ? 290 : 420;

  const list = useMemo(
    () => (sectorFilter ? BUILDINGS.filter((b) => sectorFilter.includes(b.sector)) : BUILDINGS),
    [sectorFilter],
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

      {/* Crisp Architectural Fascia Signage on Major Landmarks */}
      {/* 1. SRM Main Arch Gate (West & East faces at x = -185, z = 18) */}
      <SignBanner
        position={[-186.28, 8.45, 18]}
        rotationY={-Math.PI / 2}
        width={17.2}
        height={1.45}
        lines={['SRM INSTITUTE OF SCIENCE AND TECHNOLOGY', 'KATTANKULATHUR CAMPUS  •  TAMIL NADU']}
        bg="#0f295c"
      />
      <SignBanner
        position={[-183.72, 8.45, 18]}
        rotationY={Math.PI / 2}
        width={17.2}
        height={1.45}
        lines={['THANK YOU FOR VISITING SRMIST', 'LEARN  •  LEAP  •  LEAD']}
        bg="#0f295c"
      />

      {/* 2. University Building (UB) & Central Library Signage */}
      <SignBanner
        position={[-48, 8.95, 1.62]}
        rotationY={0}
        width={16.5}
        height={1.05}
        lines={['UNIVERSITY ADMINISTRATIVE BUILDING', 'CENTRAL LIBRARY & ADMINISTRATION (G+15)']}
      />
      <SignBanner
        position={[-37.16, 4.65, -22]}
        rotationY={-Math.PI / 2}
        width={5.8}
        height={0.78}
        lines={['SRM CENTRAL LIBRARY', 'RFID AUTOMATED  •  READING HALLS']}
        bg="#163b5c"
      />

      {/* 3. Java Green Food Court */}
      <SignBanner
        position={[22, 4.55, -0.8]}
        rotationY={0}
        width={11.5}
        height={0.95}
        lines={['JAVA GREEN FOOD COURT', 'SOUTH INDIAN  •  JUICES  •  FILTER COFFEE']}
        bg="#194d30"
      />

      {/* 4. Dr. T. P. Ganesan Auditorium */}
      <SignBanner
        position={[88.45, 14.35, 18]}
        rotationY={-Math.PI / 2}
        width={18.5}
        height={1.15}
        lines={['DR. T. P. GANESAN AUDITORIUM', 'MAIN CONVOCATION HALL  •  MINI HALLS I & II']}
        bg="#5a211c"
      />

      {/* 5. SRM Tech Park & Tech Park 2 */}
      <SignBanner
        position={[128, 10.42, -118.75]}
        rotationY={0}
        width={16.0}
        height={0.95}
        lines={['SRM TECH PARK', 'SCHOOL OF COMPUTING  •  CENTRAL ATRIUM (G+15)']}
        bg="#133361"
      />
      <SignBanner
        position={[214, 5.45, -122.15]}
        rotationY={0}
        width={13.5}
        height={0.85}
        lines={['SRM TECH PARK 2', 'TECH TOWER 02  •  ACADEMIC HIGH-RISE']}
        bg="#143c69"
      />

      {/* 6. Bioengineering, Architecture (SAID), CRC, FET, Dental, Hostels */}
      <SignBanner
        position={[189.35, 4.42, -68]}
        rotationY={-Math.PI / 2}
        width={8.2}
        height={0.75}
        lines={['SCHOOL OF BIOENGINEERING', 'BIOTECHNOLOGY & RESEARCH (G+6)']}
        bg="#194e48"
      />
      <SignBanner
        position={[34, 8.55, -76.6]}
        rotationY={0}
        width={12.0}
        height={0.82}
        lines={['SCHOOL OF ARCHITECTURE (SAID)', 'DESIGN STUDIOS & EXHIBITION COURT']}
        bg="#6e2e20"
      />
      <SignBanner
        position={[-18, 4.75, 57.65]}
        rotationY={Math.PI}
        width={9.6}
        height={0.78}
        lines={['CRC ACADEMIC BLOCK', 'SMART LECTURE HALLS (G+8)']}
      />
      <SignBanner
        position={[47, 4.22, 58.75]}
        rotationY={Math.PI}
        width={8.6}
        height={0.72}
        lines={['FACULTY OF ENGINEERING & TECH', 'HI-TECH (G+6) & ESB LABS']}
      />
      <SignBanner
        position={[-126, 4.6, -86.75]}
        rotationY={0}
        width={12.0}
        height={0.85}
        lines={['SRM DENTAL COLLEGE & HOSPITAL', 'KATTANKULATHUR HEALTH SCIENCES']}
        bg="#173f73"
      />
      <SignBanner
        position={[204, 4.75, 97.55]}
        rotationY={Math.PI}
        width={11.5}
        height={0.82}
        lines={['STUDENT HOSTEL COMPLEX', 'PAARI  •  KAARI  •  NELSON MANDELA (G+9)']}
        bg="#5e3a1e"
      />

      {/* Interactive Doors, Interior Terminals, Menu Boards & Seating */}
      {includePhysics && (
        <>
          {/* CRC Lecture Hall CRC-101 Hinged Classroom Door */}
          <InteractiveDoor
            id="door-crc-101"
            hingePosition={[-23.0, 0.45, 69.45]}
            closedYaw={-Math.PI / 2}
            openAngle={1.52}
            width={1.25}
            height={2.22}
            label="Lecture Hall CRC-101 Door"
            initialOpen={false}
          />

          {/* SRM Tech Park CSE/AI Computing Lab Glass-Panelled Door */}
          <InteractiveDoor
            id="door-tp-cselab"
            hingePosition={[139.0, 0.48, -146.5]}
            closedYaw={-Math.PI / 2}
            openAngle={1.52}
            width={1.35}
            height={2.3}
            label="Tech Park AI & Computing Lab Door"
            initialOpen={true}
          />

          {/* University Building Atrium Directory & Elevator Kiosk */}
          <InteractiveSign
            id="sign-ub-directory"
            position={[-49.5, 0.5, -20.2]}
            rotationY={0}
            width={1.9}
            height={0.95}
            boardLines={['UNIVERSITY BUILDING (G+15)', 'Ground: Atrium & Library • 15F: Assembly Halls']}
            title="University Building (UB) Directory"
            body={
              'UNIVERSITY ADMINISTRATIVE BUILDING — G+15\n\n' +
              '• Ground – 3rd Floor (East Wing): SRM Central Library (~1.50 lakh sq. ft., RFID automated)\n' +
              '• Ground Floor (Central): Sweeping Skylit Atrium, Student Helpdesk & Elevator Concourse\n' +
              '• Floors 4 – 14: Administrative Directorates, COE, Academic Sections & Faculty Cabins\n' +
              '• 15th Floor: Dr. Venkatraman Ramakrishnan Hall & Dr. S. Radhakrishnan Hall'
            }
          />

          {/* Central Library Digital Catalog Kiosk */}
          <InteractiveSign
            id="sign-library-kiosk"
            position={[-31.2, 1.65, -14.8]}
            rotationY={Math.PI}
            wallMounted
            width={1.6}
            height={0.9}
            bg="#153c5e"
            boardLines={['SRM CENTRAL LIBRARY OPAC', 'RFID Automated • 1,50,000+ Volumes']}
            title="SRM Central Library Catalog (OPAC)"
            body={
              'SRM CENTRAL LIBRARY — UNIVERSITY BUILDING PODIUM\n\n' +
              '• Collection: Engineering, Architecture, Medical/Dental Sciences, Management & Humanities\n' +
              '• Automation: Smart RFID entry turnstiles & self-checkout kiosks\n' +
              '• Facilities: Air-conditioned reading halls, IEEE/Springer digital workstations & reference stacks'
            }
          />

          {/* SRM Tech Park Atrium Directory */}
          <InteractiveSign
            id="sign-techpark-atrium"
            position={[128.0, 0.48, -141.5]}
            rotationY={0}
            width={1.95}
            height={0.95}
            boardLines={['SRM TECH PARK (G+15)', 'Skylit Atrium • Computing Labs • Seminar Halls']}
            title="SRM Tech Park — Building Directory"
            body={
              'SRM TECH PARK (G+15 STOREYS)\n\n' +
              '• Ground Floor: Central Skylit Atrium & East Wing AI / Computing Workstation Lab\n' +
              '• Multi-Level Sky Terraces: Open collaborative student & research breakout zones\n' +
              '• Departments: Computer Science & Engineering (CSE), ECE, Software & AI Research\n' +
              '• Seminar Venues: Ramanujan Hall, Turing Hall & Sir J. C. Bose Hall'
            }
          />

          {/* Dr. T. P. Ganesan Auditorium Foyer Plaque */}
          <InteractiveSign
            id="sign-auditorium-foyer"
            position={[98.8, 2.1, 18.0]}
            rotationY={-Math.PI / 2}
            wallMounted
            width={2.0}
            height={1.0}
            bg="#5c1f1b"
            boardLines={['DR. T. P. GANESAN AUDITORIUM', '3,000+ Main Hall • Mini Halls I & II Under Ramps']}
            title="Dr. T. P. Ganesan Auditorium"
            body={
              'DR. T. P. GANESAN AUDITORIUM (G+2)\n\n' +
              '• Main Auditorium Bowl: Column-free clear-span acoustic hall seating ~3,000 viewers + 100 on stage\n' +
              '• Events: Annual Convocations, Aaruush Techno-Management Fest, Milan Cultural Fest & International Conferences\n' +
              '• Architectural Highlight: Climb the sweeping exterior North & South ramps — Mini Auditorium I & II (250 seats each) are nested directly beneath the ramp structures!'
            }
          />

          {/* Java Green Multi-Cuisine Menu Board */}
          <InteractiveSign
            id="sign-javagreen-menu"
            position={[22.0, 1.85, -24.55]}
            rotationY={0}
            wallMounted
            width={2.1}
            height={1.0}
            bg="#194d30"
            boardLines={['JAVA GREEN FOOD COURT', 'Tiffin • Fresh Juices • Wraps • Filter Coffee']}
            title="Java Green Food Court — Today's Stalls"
            body={
              'WELCOME TO JAVA GREEN (CENTRAL STUDENT HUB)\n\n' +
              '• Stall 1 — Madras Tiffin: Ghee Podidosa (₹55), Sambar Idli (₹35), Medu Vada (₹25)\n' +
              '• Stall 2 — Green Juice & Shakes: Cold Coffee (₹45), Mango Lassi (₹40), Fresh Lime Mint (₹25)\n' +
              '• Stall 3 — Campus Wok & Rolls: Paneer Kathi Roll (₹65), Veg Schezwan Noodles (₹70)\n' +
              '• Stall 4 — Kumbakonam Degree Coffee & Chai: Filter Coffee (₹15), Masala Chai (₹12)'
            }
          />

          {/* Interior & Pavilion Interactive Seating */}
          <InteractiveBench id="bench-ub-atrium" position={[-54.0, 0.52, -16.0]} rotationY={Math.PI / 2} variant="granite" />
          <InteractiveBench id="bench-library-read" position={[-25.0, 0.52, -13.2]} rotationY={0} variant="garden" />
          <InteractiveBench id="bench-tp-atrium" position={[123.5, 0.50, -146.0]} rotationY={Math.PI / 2} variant="granite" />
          <InteractiveBench id="bench-java-1" position={[18.6, 0.30, -3.8]} rotationY={0} variant="garden" />
          <InteractiveBench id="bench-java-2" position={[25.4, 0.30, -3.8]} rotationY={0} variant="garden" />
          <InteractiveBench id="bench-crc-balcony" position={[-10.0, 4.26, 62.5]} rotationY={Math.PI} variant="garden" />
        </>
      )}
    </group>
  );
}
