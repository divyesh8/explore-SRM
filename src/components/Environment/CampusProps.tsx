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
  // Main Avenue pairs
  { x: -7.4, z: 106, rotY: 0 },
  { x: 7.4, z: 106, rotY: Math.PI },
  { x: -7.4, z: 84, rotY: 0 },
  { x: 7.4, z: 84, rotY: Math.PI },
  { x: -7.4, z: 62, rotY: 0 },
  { x: 7.4, z: 62, rotY: Math.PI },
  { x: -7.4, z: 40, rotY: 0 },
  { x: 7.4, z: 40, rotY: Math.PI },
  { x: -7.4, z: 4, rotY: 0 },
  { x: 7.4, z: 4, rotY: Math.PI },
  { x: -7.4, z: -22, rotY: 0 },
  { x: 7.4, z: -22, rotY: Math.PI },
  { x: -7.4, z: -46, rotY: 0 },
  { x: 7.4, z: -46, rotY: Math.PI },
  // Cross road
  { x: -32, z: 24.4, rotY: Math.PI / 2 },
  { x: -64, z: 24.4, rotY: Math.PI / 2 },
  { x: 32, z: 24.4, rotY: Math.PI / 2 },
  { x: 58, z: 24.4, rotY: Math.PI / 2 },
  // Outer road
  { x: -20, z: 131.5, rotY: -Math.PI / 2 },
  { x: 20, z: 131.5, rotY: -Math.PI / 2 },
];

function makeLampGeometries() {
  const poleParts: THREE.BufferGeometry[] = [];
  const base = new THREE.CylinderGeometry(0.14, 0.18, 0.6, 8);
  base.translate(0, 0.3, 0);
  poleParts.push(base);
  const shaft = new THREE.CylinderGeometry(0.065, 0.1, 5.4, 8);
  shaft.translate(0, 3.2, 0);
  poleParts.push(shaft);
  const arm = new THREE.BoxGeometry(1.35, 0.08, 0.08);
  arm.rotateZ(0.22);
  arm.translate(0.62, 5.95, 0);
  poleParts.push(arm);
  const hood = new THREE.BoxGeometry(0.55, 0.09, 0.24);
  hood.translate(1.22, 6.1, 0);
  poleParts.push(hood);

  const bulb = new THREE.BoxGeometry(0.44, 0.05, 0.18);
  bulb.translate(1.22, 6.04, 0);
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
        emissiveIntensity: isEvening ? 2.4 : 0.2,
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

  // Parked vehicles (two-wheelers + cars), dustbins, and the hidden Old Water Tank
  const staticProps = useMemo(() => {
    const b = new Builder();

    // --- Parked Indian Two-Wheelers (scooters & commuters) in north row of parking lot ---
    const scooterColors = ['paintBlue', 'terracotta', 'trim', 'black', 'yellow', 'plastic'] as const;
    for (let i = 0; i < 10; i++) {
      const sx = 17.7 + i * 1.4;
      const sz = 91.2;
      const bodyMat = scooterColors[i % scooterColors.length];
      // Wheels
      b.cyl(sx, 0.24, sz - 0.58, 0.24, 0.24, 0.11, 'black', { rotZ: Math.PI / 2, segments: 10 });
      b.cyl(sx, 0.24, sz + 0.58, 0.24, 0.24, 0.11, 'black', { rotZ: Math.PI / 2, segments: 10 });
      // Scooter body + front apron + seat + handlebar
      b.box(sx, 0.48, sz + 0.18, 0.36, 0.34, 0.85, bodyMat, { collide: true });
      b.box(sx, 0.62, sz - 0.38, 0.32, 0.58, 0.2, bodyMat);
      b.box(sx, 0.7, sz + 0.18, 0.3, 0.12, 0.68, 'black');
      b.box(sx, 0.96, sz - 0.4, 0.62, 0.05, 0.06, 'chrome');
      b.box(sx, 0.96, sz - 0.45, 0.14, 0.1, 0.08, 'lamp');
    }

    // --- Parked Cars (hatchbacks & sedans) in south row of parking lot ---
    const carSpecs: { x: number; z: number; mat: 'trim' | 'paintBlue' | 'terracotta' | 'steel' }[] = [
      { x: 19.6, z: 106.3, mat: 'trim' },
      { x: 26.0, z: 106.3, mat: 'paintBlue' },
      { x: 32.4, z: 106.3, mat: 'steel' },
      { x: 42.0, z: 106.3, mat: 'terracotta' },
    ];
    for (const c of carSpecs) {
      // Lower chassis
      b.box(c.x, 0.54, c.z, 1.76, 0.52, 4.15, c.mat, { collide: true });
      // Cabin + windows
      b.box(c.x, 1.05, c.z + 0.15, 1.54, 0.52, 2.2, c.mat, { collide: true });
      b.box(c.x, 1.04, c.z + 0.15, 1.57, 0.38, 1.85, 'glass');
      b.box(c.x, 1.04, c.z - 0.42, 1.44, 0.38, 1.25, 'glass');
      // 4 wheels
      for (const wx of [-0.86, 0.86]) {
        for (const wz of [-1.28, 1.28]) {
          b.cyl(c.x + wx, 0.32, c.z + wz, 0.32, 0.32, 0.22, 'black', { rotZ: Math.PI / 2, segments: 12 });
        }
      }
      // Headlights & taillights
      b.box(c.x - 0.62, 0.62, c.z - 2.08, 0.3, 0.14, 0.05, 'lamp');
      b.box(c.x + 0.62, 0.62, c.z - 2.08, 0.3, 0.14, 0.05, 'lamp');
      b.box(c.x - 0.62, 0.64, c.z + 2.08, 0.32, 0.14, 0.05, 'terracotta');
      b.box(c.x + 0.62, 0.64, c.z + 2.08, 0.32, 0.14, 0.05, 'terracotta');
    }

    // --- Campus Dustbins (Blue/Green twin bins near paths) ---
    for (const [dx, dz] of [
      [-10.4, 98],
      [10.4, 66],
      [-19.2, 65],
      [-10.4, 28],
    ] as const) {
      b.cyl(dx, 0.45, dz - 0.24, 0.2, 0.17, 0.78, 'plastic', { collide: true, soft: true });
      b.cyl(dx, 0.45, dz + 0.24, 0.2, 0.17, 0.78, 'greenboard', { collide: true, soft: true });
      b.box(dx, 0.9, dz, 0.08, 0.1, 0.95, 'darkSteel');
    }

    // --- Hidden Landmark: Old Overhead Concrete Water Tank (x = 86, z = -60) ---
    const tx = 86;
    const tz = -60;
    b.box(tx, 0.12, tz, 7.5, 0.24, 7.5, 'concrete', { collide: true });
    for (const ox of [-2.4, 2.4]) {
      for (const oz of [-2.4, 2.4]) {
        b.cyl(tx + ox, 4.6, tz + oz, 0.34, 0.38, 9.0, 'concrete', { collide: true });
      }
    }
    // Horizontal ring tie-beams
    for (const ry of [3.0, 6.0]) {
      b.box(tx, ry, tz - 2.4, 4.8, 0.28, 0.28, 'concrete');
      b.box(tx, ry, tz + 2.4, 4.8, 0.28, 0.28, 'concrete');
      b.box(tx - 2.4, ry, tz, 0.28, 0.28, 4.8, 'concrete');
      b.box(tx + 2.4, ry, tz, 0.28, 0.28, 4.8, 'concrete');
    }
    // Cylindrical reservoir drum + conical cap + steel maintenance ladder
    b.cyl(tx, 10.6, tz, 3.6, 3.6, 3.4, 'plasterAlt', { segments: 18, collide: true });
    b.cyl(tx, 12.65, tz, 0.4, 3.8, 0.7, 'terracotta', { segments: 18 });
    for (let ly = 0.6; ly <= 9.0; ly += 0.42) {
      b.box(tx - 2.78, ly, tz, 0.06, 0.04, 0.48, 'darkSteel');
    }
    b.box(tx - 2.78, 4.6, tz - 0.24, 0.05, 9.0, 0.05, 'darkSteel');
    b.box(tx - 2.78, 4.6, tz + 0.24, 0.05, 9.0, 0.05, 'darkSteel');

    return { meshes: b.build(), colliders: b.colliders };
  }, []);

  return (
    <group>
      {/* Instanced Streetlights */}
      <instancedMesh ref={poleRef} args={[lampGeo.pole, poleMat, STREETLIGHTS.length]} castShadow={shadowsOn} />
      <instancedMesh ref={bulbRef} args={[lampGeo.bulb, bulbMat, STREETLIGHTS.length]} />

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          {STREETLIGHTS.map((l, i) => (
            <CuboidCollider key={i} args={[0.15, 2.5, 0.15]} position={[l.x, 2.5, l.z]} collisionGroups={SOFT_COLLISION} />
          ))}
        </RigidBody>
      )}

      {/* Warm evening pool lights along the main avenue */}
      {isEvening &&
        [106, 62, 4, -46].map((z) => (
          <pointLight key={z} position={[0, 5.8, z]} color="#ffb868" intensity={16} distance={28} decay={1.7} />
        ))}

      <BuilderGroup meshes={staticProps.meshes} colliders={staticProps.colliders} includePhysics={includePhysics} />

      {/* Interactive Campus Benches */}
      {includePhysics && (
        <>
          <InteractiveBench id="bench-lawn-1" position={[-24, 0.07, 96.4]} rotationY={Math.PI} variant="garden" />
          <InteractiveBench id="bench-lawn-2" position={[-36, 0.07, 96.4]} rotationY={Math.PI} variant="garden" />
          <InteractiveBench id="bench-lawn-3" position={[-48, 0.07, 96.4]} rotationY={Math.PI} variant="garden" />
          <InteractiveBench id="bench-ave-1" position={[-9.3, 0.07, 78]} rotationY={Math.PI / 2} variant="granite" />
          <InteractiveBench id="bench-ave-2" position={[9.3, 0.07, 48]} rotationY={-Math.PI / 2} variant="granite" />
          <InteractiveBench id="bench-field-1" position={[-26.5, 0.07, -28]} rotationY={-Math.PI / 2} variant="granite" />
          <InteractiveBench id="bench-tank-1" position={[81, 0.0, -54]} rotationY={0.6} variant="garden" />

          {/* Interactive Campus Signboards */}
          <InteractiveSign
            id="sign-welcome"
            position={[-9.2, 0.07, 111.5]}
            rotationY={0.35}
            boardLines={['WELCOME TO SRM LIFE', 'PHASE 1 PLAYABLE PROTOTYPE', 'Press E to Read Campus Guide']}
            title="Welcome to SRM LIFE (Phase 1 Prototype)"
            body={
              'You are exploring the Phase 1 playable prototype environment.\n\n' +
              '• Walk through the Main Avenue to discover landmarks.\n' +
              '• East (Right): Academic Block (enter the lobby, open Classroom G-101, or climb the stairs to the 1st-floor balcony) & Visitor Parking.\n' +
              '• West (Left): Central Lawn, Canteen Pavilion, and Sports Ground.\n' +
              '• North-East behind Block B: Look for a hidden landmark!\n\n' +
              'Note: Exact real-world SRM KTR landmarks (University Building, Tech Park, T. P. Ganesan Auditorium, Central Library) are queued in the Phase 2 verified reconstruction.'
            }
          />

          <InteractiveSign
            id="sign-directions"
            position={[9.2, 0.07, 72]}
            rotationY={-0.45}
            width={2.1}
            height={1.05}
            boardLines={[
              '← MAIN AVENUE & BLOCK B',
              '→ ACADEMIC BLOCK (G & 1F)',
              '← CANTEEN & SPORTS GROUND',
            ]}
            title="Campus Directional Signboard"
            body={
              'CAMPUS DIRECTIONS\n\n' +
              '• East → Academic Block (Ground Floor Lobby, Classroom G-101, First Floor Balcony)\n' +
              '• West ← Canteen Pavilion & Central Lawn\n' +
              '• North ↑ Cross Road, Sports Ground, Block B & Old Water Tank\n' +
              '• South ↓ Visitor Parking & Main Entrance Gate'
            }
          />

          <InteractiveSign
            id="sign-water-tank"
            position={[82.5, 0, -56.5]}
            rotationY={-0.5}
            width={1.5}
            height={0.75}
            bg="#2b3d2c"
            boardLines={['UTILITY ZONE', 'OLD OVERHEAD WATER TANK']}
            title="Hidden Spot: Old Overhead Water Tank"
            body="Tucked away in the quiet north-east service corner behind Block B, this retired concrete reservoir overlooks the back edge of the prototype grounds."
          />
        </>
      )}
    </group>
  );
}
