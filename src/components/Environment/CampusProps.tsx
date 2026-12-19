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
  ...[-445, -400, -350, -312, -255, -210, -160, -105, -55, 10, 70, 130, 180].flatMap((x) => [
    { x, z: 129.0, rotY: -Math.PI / 2 },
    { x, z: 143.0, rotY: Math.PI / 2 },
  ]),
  ...[-140, -80, 10, 70, 140].map((x) => ({ x, z: -88.5, rotY: -Math.PI / 2 })),
  ...[-150, -60, 20, 90, 150].map((x) => ({ x, z: 30.0, rotY: -Math.PI / 2 })),
  ...[-130, -50, 20, 90].map((z) => ({ x: -24.0, z, rotY: 0 })),
  ...[-390, -310, -230, -150].map((x) => ({ x, z: 217.5, rotY: Math.PI / 2 })),
  ...[80, 160, 240, 310].map((x) => ({ x, z: 201.5, rotY: Math.PI / 2 })),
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

    // Yellow SRM College Buses parked at Main Bus Stand (-422, 104) & Transport Service Station (280, -148)
    for (const [bx, bz] of [
      [-430, 114.5],
      [-416, 114.5],
      [274, -132],
    ] as const) {
      b.box(bx, 1.45, bz, 8.8, 2.2, 2.45, 'yellow', { collide: true });
      b.box(bx, 1.85, bz, 8.2, 0.88, 2.5, 'glass');
      b.box(bx, 1.25, bz, 8.85, 0.24, 2.48, 'paintBlue');
      for (const wx of [-2.8, 2.8]) {
        b.cyl(bx + wx, 0.48, bz - 1.24, 0.48, 0.48, 0.28, 'black', { rotX: Math.PI / 2, segments: 10 });
        b.cyl(bx + wx, 0.48, bz + 1.24, 0.48, 0.48, 0.28, 'black', { rotX: Math.PI / 2, segments: 10 });
      }
    }

    // Two-Wheelers at Gate Parking (-442.. -410, z=78) & Tech Park Parking (-12, z=-140..-112)
    const scooterColors = ['paintBlue', 'terracotta', 'trim', 'black', 'yellow', 'plastic'] as const;
    for (let i = 0; i < 14; i++) {
      const sx = -442 + i * 2.1;
      const sz = 78.0;
      const mat = scooterColors[i % scooterColors.length];
      b.cyl(sx, 0.24, sz - 0.58, 0.24, 0.24, 0.11, 'black', { rotZ: Math.PI / 2, segments: 10 });
      b.cyl(sx, 0.24, sz + 0.58, 0.24, 0.24, 0.11, 'black', { rotZ: Math.PI / 2, segments: 10 });
      b.box(sx, 0.48, sz + 0.18, 0.36, 0.34, 0.85, mat, { collide: true });
      b.box(sx, 0.96, sz - 0.4, 0.62, 0.05, 0.06, 'chrome');
    }
    for (let i = 0; i < 12; i++) {
      const sx = -8.0;
      const sz = -140 + i * 2.2;
      const mat = scooterColors[(i + 2) % scooterColors.length];
      b.box(sx, 0.5, sz, 0.95, 0.36, 0.36, mat, { collide: true });
    }

    // Student Bicycle Stands outside Paari/Kaari Hostels, Sannasi Hostels & CRC Block
    for (const [bx0, bz0, cnt] of [
      [-418, 226, 10],
      [-218, -96, 8],
      [6, 98, 8],
      [62, 212, 10],
    ] as const) {
      b.box(bx0 + (cnt * 0.85) / 2, 0.32, bz0, cnt * 0.9 + 0.6, 0.06, 0.65, 'darkSteel', { collide: true });
      for (let i = 0; i < cnt; i++) {
        const cx = bx0 + i * 0.9;
        b.cyl(cx, 0.33, bz0 - 0.52, 0.32, 0.32, 0.05, 'darkSteel', { rotZ: Math.PI / 2, segments: 10 });
        b.cyl(cx, 0.33, bz0 + 0.52, 0.32, 0.32, 0.05, 'darkSteel', { rotZ: Math.PI / 2, segments: 10 });
        b.box(cx, 0.58, bz0, 0.06, 0.38, 0.95, i % 2 === 0 ? 'paintBlue' : 'terracotta');
      }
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
        [-455, -356, -285, -192, -62, 38].map((x) => (
          <pointLight key={x} position={[x, 6.2, x === 38 ? -92 : 136]} color="#ffb868" intensity={18} distance={42} decay={1.6} />
        ))}

      <BuilderGroup meshes={staticProps.meshes} colliders={staticProps.colliders} includePhysics={includePhysics} />

      {includePhysics && (
        <>
          <InteractiveBench id="bench-clock-1" position={[-285, 0.06, 115]} rotationY={0} variant="granite" />
          <InteractiveBench id="bench-ub-garden" position={[-192, 0.06, 123]} rotationY={Math.PI} variant="garden" />
          <InteractiveBench id="bench-audi-plaza" position={[-36, 0.06, -12]} rotationY={-Math.PI / 2} variant="granite" />

          <InteractiveSign
            id="sign-gate-master"
            position={[-456, 0.06, 127.5]}
            rotationY={-0.35}
            width={2.4}
            height={1.1}
            bg="#8a2c46"
            boardLines={['SRMIST KATTANKULATHUR MASTER DIRECTORY', 'Main Campus • Annexure I • Annexure II • Hostels']}
            title="SRM KTR Campus Master Geographical Directory"
            body={
              'SRM INSTITUTE OF SCIENCE AND TECHNOLOGY — KATTANKULATHUR\n\n' +
              '• West Frontage: Potheri Station, Pink Arch Gate, Bus Stand, SRM Hotel & Ganesh Temple\n' +
              '• Annexure II (Ahead): Vendhar Square, Clock Tower Circle, Java Food Court, University Building (G+15) & Standalone Central Library\n' +
              '• Main Campus (East): Dr. T. P. Ganesan Auditorium, Main Block, CRC (G+8), Hi-Tech, ESB, Mechanical A–E, Mechanical & Aerospace Hangars\n' +
              '• Annexure I (North-East): SRM Tech Park (G+15 Yellow/Blue/Pink), Tech Park 2 (Orange G+15), Bioengineering, Raman Research Park (G+9), MBA, BEL & B.Arch\n' +
              '• Residential & Medical: 22 Individual Hostels (Paari/Kaari, Sannasi, M-Block Kopperundevi, Meenakshi, International) + Medical & Global Hospitals'
            }
          />
        </>
      )}
    </group>
  );
}
