import { useEffect, useMemo, useRef } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { SOFT_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';
import { Builder } from '../../utils/geometryBuilder';
import { InteractiveBench } from '../Interactions/InteractiveBench';
import { InteractiveSign } from '../Interactions/InteractiveSign';
import { BuilderGroup } from './BuilderGroup';

interface LampPlacement {
  x: number;
  z: number;
  rotY: number;
}

const STREETLIGHTS: LampPlacement[] = [
  // SRM Main Avenue pairs
  ...[-168, -144, -92, -64, -36, -6, 36, 74].flatMap((x) => [
    { x, z: 10.5, rotY: -Math.PI / 2 },
    { x, z: 25.5, rotY: Math.PI / 2 },
  ]),
  // Tech Park Avenue & Boulevard
  ...[-18, -48, -78, -104].map((z) => ({ x: 61.5, z, rotY: 0 })),
  ...[96, 132, 168, 208].map((x) => ({ x, z: -116.5, rotY: -Math.PI / 2 })),
  // Engineering Quadrangle & Hostel Avenue
  ...[-32, 4, 42, 92, 142].map((x) => ({ x, z: 54.4, rotY: Math.PI / 2 })),
  ...[-52, -12, 28, 64].map((z) => ({ x: 175.4, z, rotY: Math.PI })),
  ...[162, 196, 232].map((x) => ({ x, z: 80.4, rotY: Math.PI / 2 })),
  // Dental North Road
  ...[-24, -56].map((z) => ({ x: -113.6, z, rotY: Math.PI })),
];

function makeLampGeometries() {
  const poleParts: THREE.BufferGeometry[] = [];
  const base = new THREE.CylinderGeometry(0.14, 0.18, 0.6, 8);
  base.translate(0, 0.3, 0);
  poleParts.push(base);
  const shaft = new THREE.CylinderGeometry(0.065, 0.1, 5.6, 8);
  shaft.translate(0, 3.3, 0);
  poleParts.push(shaft);
  const arm = new THREE.BoxGeometry(1.35, 0.08, 0.08);
  arm.rotateZ(0.22);
  arm.translate(0.62, 6.1, 0);
  poleParts.push(arm);
  const hood = new THREE.BoxGeometry(0.55, 0.09, 0.24);
  hood.translate(1.22, 6.25, 0);
  poleParts.push(hood);

  const bulb = new THREE.BoxGeometry(0.44, 0.05, 0.18);
  bulb.translate(1.22, 6.18, 0);
  return { pole: mergeGeometries(poleParts, false)!, bulb };
}

export function CampusProps({ includePhysics = true }: { includePhysics?: boolean }) {
  const timeOfDay = useGameStore((s) => s.settings.timeOfDay);
  const shadowsOn = useGameStore((s) => s.settings.graphics !== 'low');
  const isEvening = timeOfDay === 'evening';

  const lampGeo = useMemo(() => makeLampGeometries(), []);
  const poleMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3b4048', roughness: 0.45, metalness: 0.72 }), []);
  const bulbMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#fff4d8',
        emissive: '#ffb957',
        emissiveIntensity: isEvening ? 2.5 : 0.2,
        roughness: 0.25,
      }),
    [isEvening],
  );

  const poleRef = useRef<THREE.InstancedMesh>(null);
  const bulbRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    STREETLIGHTS.forEach((l, i) => {
      dummy.position.set(l.x, 0, l.z);
      dummy.rotation.set(0, l.rotY, 0);
      dummy.updateMatrix();
      poleRef.current?.setMatrixAt(i, dummy.matrix);
      bulbRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (poleRef.current) poleRef.current.instanceMatrix.needsUpdate = true;
    if (bulbRef.current) bulbRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  const staticProps = useMemo(() => {
    const b = new Builder();

    // 1. Indian Two-Wheelers (scooters & bikes) at Arch Gate Visitor Parking & Tech Park Parking
    const scooterColors = ['paintBlue', 'terracotta', 'trim', 'black', 'yellow', 'plastic'] as const;
    for (let i = 0; i < 12; i++) {
      const sx = -165 + i * 1.6;
      const sz = 34.5;
      const mat = scooterColors[i % scooterColors.length];
      b.cyl(sx, 0.24, sz - 0.58, 0.24, 0.24, 0.11, 'black', { rotZ: Math.PI / 2, segments: 10 });
      b.cyl(sx, 0.24, sz + 0.58, 0.24, 0.24, 0.11, 'black', { rotZ: Math.PI / 2, segments: 10 });
      b.box(sx, 0.48, sz + 0.18, 0.36, 0.34, 0.85, mat, { collide: true });
      b.box(sx, 0.62, sz - 0.38, 0.32, 0.58, 0.2, mat);
      b.box(sx, 0.7, sz + 0.18, 0.3, 0.12, 0.68, 'black');
      b.box(sx, 0.96, sz - 0.4, 0.62, 0.05, 0.06, 'chrome');
    }
    for (let i = 0; i < 10; i++) {
      const sx = 79.5;
      const sz = -141 + i * 1.8;
      const mat = scooterColors[(i + 2) % scooterColors.length];
      b.cyl(sx - 0.58, 0.24, sz, 0.24, 0.24, 0.11, 'black', { rotX: Math.PI / 2, segments: 10 });
      b.cyl(sx + 0.58, 0.24, sz, 0.24, 0.24, 0.11, 'black', { rotX: Math.PI / 2, segments: 10 });
      b.box(sx, 0.5, sz, 0.95, 0.36, 0.36, mat, { collide: true });
      b.box(sx - 0.4, 0.95, sz, 0.06, 0.05, 0.6, 'chrome');
    }

    // 2. Student Bicycles in Racks outside Paari/Kaari Hostels & CRC Academic Block!
    const bikeClusters: [number, number, number][] = [
      [152, 86, 10],
      [-38, 56.5, 7],
    ];
    for (const [bx0, bz0, count] of bikeClusters) {
      b.box(bx0 + (count * 0.85) / 2, 0.32, bz0, count * 0.9 + 0.6, 0.06, 0.65, 'darkSteel', { collide: true });
      for (let i = 0; i < count; i++) {
        const cx = bx0 + i * 0.9;
        b.cyl(cx, 0.33, bz0 - 0.52, 0.32, 0.32, 0.05, 'darkSteel', { rotZ: Math.PI / 2, segments: 12 });
        b.cyl(cx, 0.33, bz0 + 0.52, 0.32, 0.32, 0.05, 'darkSteel', { rotZ: Math.PI / 2, segments: 12 });
        b.box(cx, 0.58, bz0, 0.06, 0.38, 0.95, i % 2 === 0 ? 'paintBlue' : 'terracotta');
        b.box(cx, 0.88, bz0 - 0.42, 0.48, 0.04, 0.04, 'chrome');
        b.box(cx, 0.82, bz0 + 0.18, 0.16, 0.06, 0.24, 'black');
      }
    }

    // 3. Parked Cars & SRM Shuttle Bus
    const cars: { x: number; z: number; mat: 'trim' | 'paintBlue' | 'terracotta' | 'steel' }[] = [
      { x: -162, z: 48.5, mat: 'trim' },
      { x: -155, z: 48.5, mat: 'paintBlue' },
      { x: -148, z: 48.5, mat: 'steel' },
      { x: 87.5, z: -138, mat: 'trim' },
      { x: 87.5, z: -129, mat: 'terracotta' },
    ];
    for (const c of cars) {
      b.box(c.x, 0.54, c.z, 1.78, 0.52, 4.2, c.mat, { collide: true });
      b.box(c.x, 1.05, c.z + 0.15, 1.56, 0.52, 2.2, c.mat, { collide: true });
      b.box(c.x, 1.05, c.z + 0.15, 1.59, 0.38, 1.85, 'glass');
      for (const wx of [-0.86, 0.86]) {
        for (const wz of [-1.28, 1.28]) {
          b.cyl(c.x + wx, 0.32, c.z + wz, 0.32, 0.32, 0.22, 'black', { rotZ: Math.PI / 2, segments: 10 });
        }
      }
    }
    // Iconic Yellow SRM Campus Bus parked near Gate Layby (x = -156, z = 27.5)
    b.box(-156, 1.45, 29.8, 8.8, 2.2, 2.45, 'yellow', { collide: true });
    b.box(-156, 1.85, 29.8, 8.2, 0.88, 2.5, 'glass');
    b.box(-156, 1.25, 29.8, 8.85, 0.24, 2.48, 'paintBlue');
    for (const bx of [-2.8, 2.8]) {
      b.cyl(-156 + bx, 0.48, 28.55, 0.48, 0.48, 0.28, 'black', { rotX: Math.PI / 2, segments: 12 });
      b.cyl(-156 + bx, 0.48, 31.05, 0.48, 0.48, 0.28, 'black', { rotX: Math.PI / 2, segments: 12 });
    }

    // 4. Twin Segregated Campus Dustbins & Ceremonial Flagpoles at Auditorium Plaza
    for (const [dx, dz] of [
      [-130, 8.5],
      [-42, 6.5],
      [14, 6.5],
      [78, 8.0],
      [118, -118],
      [182, 82],
    ] as const) {
      b.cyl(dx - 0.24, 0.45, dz, 0.2, 0.17, 0.78, 'plastic', { collide: true, soft: true });
      b.cyl(dx + 0.24, 0.45, dz, 0.2, 0.17, 0.78, 'greenboard', { collide: true, soft: true });
    }
    for (const fz of [8, 18, 28]) {
      b.cyl(82.5, 5.5, fz, 0.06, 0.11, 11.0, 'chrome', { collide: true });
      b.box(83.4, 10.2, fz, 1.7, 1.0, 0.05, fz === 18 ? 'paintBlue' : 'yellow');
    }

    return { meshes: b.build(), colliders: b.colliders };
  }, []);

  return (
    <group>
      <instancedMesh ref={poleRef} args={[lampGeo.pole, poleMat, STREETLIGHTS.length]} castShadow={shadowsOn} />
      <instancedMesh ref={bulbRef} args={[lampGeo.bulb, bulbMat, STREETLIGHTS.length]} />

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          {STREETLIGHTS.map((l, i) => (
            <CuboidCollider key={i} args={[0.16, 2.5, 0.16]} position={[l.x, 2.5, l.z]} collisionGroups={SOFT_COLLISION} />
          ))}
        </RigidBody>
      )}

      {isEvening &&
        [-168, -118, -48, 22, 78, 128].map((x) => (
          <pointLight key={x} position={[x, 6.2, x === 128 ? -114 : 18]} color="#ffb868" intensity={18} distance={36} decay={1.6} />
        ))}

      <BuilderGroup meshes={staticProps.meshes} colliders={staticProps.colliders} includePhysics={includePhysics} />

      {includePhysics && (
        <>
          {/* Outdoor Campus Benches across Vendhar Square, UB Forecourt, Lake Vista, Auditorium & Tech Park */}
          <InteractiveBench id="bench-vendhar-1" position={[-118, 0.06, 5.2]} rotationY={0} variant="granite" />
          <InteractiveBench id="bench-vendhar-2" position={[-118, 0.06, 30.8]} rotationY={Math.PI} variant="granite" />
          <InteractiveBench id="bench-ub-plaza" position={[-62, 0.06, 5.5]} rotationY={0} variant="garden" />
          <InteractiveBench id="bench-lake-1" position={[-154, 0.0, -134]} rotationY={Math.PI} variant="garden" />
          <InteractiveBench id="bench-tp-commons" position={[116, 0.06, -117.5]} rotationY={Math.PI} variant="garden" />
          <InteractiveBench id="bench-sports" position={[178, 0.0, 12]} rotationY={-Math.PI / 2} variant="granite" />

          {/* Outdoor Campus Directional & Orientation Signboards */}
          <InteractiveSign
            id="sign-gate-welcome"
            position={[-173, 0.06, 8.8]}
            rotationY={-0.35}
            width={2.3}
            height={1.1}
            boardLines={['WELCOME TO SRMIST KATTANKULATHUR', 'UB & Library → • Tech Park ↗ • Auditorium →']}
            title="SRMIST Kattankulathur — Master Campus Map Sign"
            body={
              'WELCOME TO SRM INSTITUTE OF SCIENCE AND TECHNOLOGY (KTR)\n\n' +
              '• Ahead East (→): SRM Clock Tower, Vendhar Square, University Building (G+15) & Central Library\n' +
              '• Central Spine (→): Java Green Food Court & Dr. T. P. Ganesan Auditorium\n' +
              '• North-East (↗): School of Architecture (SAID), SRM Tech Park (G+15), Tech Park 2 & Bioengineering\n' +
              '• North-West (↖): SRM Dental College & Potheri Lake Vista Garden\n' +
              '• South-East (↘): CRC & FET Engineering Quadrangle, Sports Ground & Paari/Kaari Hostels'
            }
          />

          <InteractiveSign
            id="sign-vendhar-jct"
            position={[-104, 0.06, 8.8]}
            rotationY={-0.4}
            width={2.1}
            height={1.0}
            boardLines={['VENDHAR SQUARE & CLOCK TOWER', '↑ Dental & Lake • → UB, Java Green & Tech Park']}
            title="Vendhar Square & Clock Tower Junction"
            body={
              'VENDHAR SQUARE JUNCTION\n\n' +
              '• North (↑): SRM Kattankulathur Dental College & Potheri Lake Vista\n' +
              '• East (→): University Administrative Building, Central Library, Java Green & Dr. T. P. Ganesan Auditorium\n' +
              '• Tip: Press M anytime to select a destination and activate the 3D Campus Navigation Guide!'
            }
          />

          <InteractiveSign
            id="sign-tp-jct"
            position={[59.5, 0.06, 6.5]}
            rotationY={-0.55}
            width={2.1}
            height={1.0}
            boardLines={['← JAVA GREEN  •  AUDITORIUM →', '↑ ARCHITECTURE & SRM TECH PARK 1 / 2']}
            title="Tech Park Avenue Junction"
            body={
              'TECH PARK AVENUE JUNCTION\n\n' +
              '• North (↑): School of Architecture (SAID), SRM Tech Park (G+15), Tech Park 2 & School of Bioengineering\n' +
              '• East (→): Dr. T. P. Ganesan Auditorium, SRM Sports Ground & Hostel Towers\n' +
              '• South (↓): CRC Block & Faculty of Engineering & Technology Quadrangle'
            }
          />
        </>
      )}
    </group>
  );
}
