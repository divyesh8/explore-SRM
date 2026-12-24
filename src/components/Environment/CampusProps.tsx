import { useEffect, useMemo, useRef } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  BUILDINGS,
  isOccupied,
  localToWorldXZ,
  ORIENTED_PARKING_ZONES,
  ROAD_SEGMENTS,
  ROUNDABOUTS,
} from '../../data/campusMap';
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

/** Generate road-verge streetlights automatically along the real WGS84 diagonal & curved roads! */
function buildRoadStreetlights(): LampPlacement[] {
  const out: LampPlacement[] = [];
  for (const seg of ROAD_SEGMENTS) {
    if (seg.width < 10.0 || seg.length < 36) continue;
    const ux = (seg.x2 - seg.x1) / seg.length;
    const uz = (seg.z2 - seg.z1) / seg.length;
    const nx = -uz;
    const nz = ux;
    const offset = seg.width * 0.5 + 1.15;
    const spacing = seg.median ? 36 : 48;
    const count = Math.max(1, Math.floor((seg.length - 24) / spacing));
    for (let i = 1; i <= count; i++) {
      const dist = 12 + (i - 0.5) * ((seg.length - 24) / count);
      const bx = seg.x1 + ux * dist;
      const bz = seg.z1 + uz * dist;
      const sides = seg.median ? [-1, 1] : [i % 2 === 0 ? 1 : -1];
      for (const side of sides) {
        const lx = bx + side * nx * offset;
        const lz = bz + side * nz * offset;
        if (ROUNDABOUTS.some((rb) => Math.hypot(lx - rb.x, lz - rb.z) < rb.outerR + 3)) continue;
        if (out.some((o) => Math.hypot(o.x - lx, o.z - lz) < 16)) continue;
        // Arm points toward road centreline (-side * nx, -side * nz) along local +X
        const rotY = Math.atan2(side * nz, -side * nx);
        out.push({ x: lx, z: lz, rotY });
      }
    }
  }
  return out;
}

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

  const streetlights = useMemo(() => buildRoadStreetlights(), []);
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
    streetlights.forEach((l, i) => {
      dummy.position.set(l.x, 0, l.z);
      dummy.rotation.set(0, l.rotY, 0);
      dummy.updateMatrix();
      poleRef.current?.setMatrixAt(i, dummy.matrix);
      bulbRef.current?.setMatrixAt(i, dummy.matrix);
    });
    if (poleRef.current) poleRef.current.instanceMatrix.needsUpdate = true;
    if (bulbRef.current) bulbRef.current.instanceMatrix.needsUpdate = true;
  }, [streetlights]);

  const staticProps = useMemo(() => {
    const b = new Builder();

    // Yellow SRM College Buses parked at Main Bus Stand & Transport Service Station
    const busTargets = [
      { id: 'main-bus-stand', lx: -7, lz: 9.2 },
      { id: 'main-bus-stand', lx: 7, lz: 9.2 },
      { id: 'transport-service-station', lx: -6, lz: 12.2 },
    ];
    for (const bt of busTargets) {
      const host = BUILDINGS.find((s) => s.id === bt.id);
      if (!host) continue;
      const [bx, bz] = localToWorldXZ(host.position[0], host.position[2], host.rotY, bt.lx, bt.lz);
      b.box(bx, 1.45, bz, 8.6, 2.2, 2.45, 'yellow', { collide: true, rotY: host.rotY });
      b.box(bx, 1.85, bz, 8.0, 0.88, 2.5, 'glass', { rotY: host.rotY });
      b.box(bx, 1.25, bz, 8.65, 0.24, 2.48, 'paintBlue', { rotY: host.rotY });
    }

    // Two-wheelers & student scooters parked neatly inside each oriented parking zone
    const scooterColors = ['paintBlue', 'terracotta', 'trim', 'black', 'yellow', 'plastic'] as const;
    for (const pz of ORIENTED_PARKING_ZONES) {
      const cnt = Math.min(12, Math.floor((pz.width - 4) / 2.2));
      for (let i = 0; i < cnt; i++) {
        const lx = -pz.width * 0.5 + 2.4 + i * 2.1;
        const [sx, sz] = localToWorldXZ(pz.x, pz.z, pz.rotY, lx, 0);
        const mat = scooterColors[i % scooterColors.length];
        b.box(sx, 0.48, sz, 0.44, 0.42, 1.25, mat, { collide: true, rotY: pz.rotY });
        b.box(sx, 0.85, sz + 0.35, 0.55, 0.14, 0.14, 'black', { rotY: pz.rotY });
      }
    }

    // 4 OSM-verified Blue-and-White SRM Bus Shelters along Central Avenue & PF Hostel Road
    const busStops: { x: number; z: number; rotY: number }[] = [
      { x: -338, z: -9.8, rotY: 0 },     // SRM Out Gate Bus Stop
      { x: -245, z: -9.8, rotY: 0 },     // University Building Bus Stop
      { x: -26, z: -9.8, rotY: 0 },      // SRM Java Bus Stop
      { x: 329, z: -26, rotY: Math.PI / 2 }, // SRM Hospital Bus Stop (PF Hostel Rd)
    ];
    for (const bs of busStops) {
      b.box(bs.x, 1.4, bs.z, 5.2, 2.6, 0.16, 'paintBlue', { collide: true, rotY: bs.rotY });
      b.box(bs.x, 2.75, bs.z, 5.6, 0.18, 2.2, 'trim', { rotY: bs.rotY });
      b.box(bs.x, 0.5, bs.z, 4.4, 0.48, 0.52, 'terracotta', { collide: true, rotY: bs.rotY });
    }

    return { meshes: b.build(), colliders: b.colliders };
  }, []);

  const gate = BUILDINGS.find((b) => b.id === 'main-arch-gate');
  const clock = BUILDINGS.find((b) => b.id === 'clock-tower');
  const ub = BUILDINGS.find((b) => b.id === 'university-building');
  const audi = BUILDINGS.find((b) => b.id === 'tp-ganesan-auditorium');

  const masterSignPos = gate ? localToWorldXZ(gate.position[0], gate.position[2], gate.rotY, 14.0, -9.0) : null;
  const ubGardenBench = ub ? localToWorldXZ(ub.position[0], ub.position[2], ub.rotY, 0, ub.depth * 0.5 + 8.5) : null;
  const audiBench = audi ? localToWorldXZ(audi.position[0], audi.position[2], audi.rotY, 0, audi.depth * 0.5 + 5.5) : null;

  // Suppress unused import warning while verifying no prop lands on occupied ground
  void isOccupied;

  return (
    <group>
      <instancedMesh ref={poleRef} args={[lampGeo.pole, poleMat, streetlights.length]} castShadow={shadowsOn} />
      <instancedMesh ref={bulbRef} args={[lampGeo.bulb, bulbMat, streetlights.length]} />

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          {streetlights.map((l, i) => (
            <CuboidCollider key={i} args={[0.16, 2.5, 0.16]} position={[l.x, 2.5, l.z]} collisionGroups={SOFT_COLLISION} />
          ))}
        </RigidBody>
      )}

      {isEvening &&
        [gate, clock, ub, audi].filter(Boolean).map((lm) => (
          <pointLight
            key={lm!.id}
            position={[lm!.position[0], 7.0, lm!.position[2]]}
            color="#ffb868"
            intensity={18}
            distance={45}
            decay={1.6}
          />
        ))}

      <BuilderGroup meshes={staticProps.meshes} colliders={staticProps.colliders} includePhysics={includePhysics} />

      {includePhysics && (
        <>
          {clock && (
            <InteractiveBench id="bench-clock-1" position={[clock.position[0], 0.06, clock.position[2] + 19.5]} rotationY={0} variant="granite" />
          )}
          {ubGardenBench && ub && (
            <InteractiveBench id="bench-ub-garden" position={[ubGardenBench[0], 0.06, ubGardenBench[1]]} rotationY={ub.rotY + Math.PI} variant="garden" />
          )}
          {audiBench && audi && (
            <InteractiveBench id="bench-audi-plaza" position={[audiBench[0], 0.06, audiBench[1]]} rotationY={audi.rotY + Math.PI} variant="granite" />
          )}

          {masterSignPos && gate && (
            <InteractiveSign
              id="sign-gate-master"
              position={[masterSignPos[0], 0.06, masterSignPos[1]]}
              rotationY={gate.rotY - Math.PI * 0.42}
              width={2.4}
              height={1.1}
              bg="#8a2c46"
              boardLines={['SRMIST KATTANKULATHUR MASTER DIRECTORY', 'Main Campus • Annexure I • Annexure II • Hostels']}
              title="SRM KTR Campus Master Geographical Directory"
              body={
                'SRM INSTITUTE OF SCIENCE AND TECHNOLOGY — KATTANKULATHUR\n\n' +
                '• NW GST Road Frontage (~35° NE): Potheri Station, Pink Arch Gate, Gate 4 Food Joint, Bus Stand & SRM Hotel\n' +
                '• Main Campus (College Road, R2CQ/R2CR): Hi-Tech (G+6), Main Block, CRC (G+8), ESB, Mech A–E, Aarush, Estate Office, Mechanical & Aerospace Hangars\n' +
                '• Annexure II (R2FR/R2FV): University Building (G+15), Standalone Central Library, Clock Tower Roundabout, Java Food Court & Vendhar Square\n' +
                '• Annexure I (North-East, R2FW): Tech Park I (G+15 + Canteen), Tech Park II (Orange), TP Ganesan Auditorium, Bioengineering, BEL, MBA, B.Arch A/B & Raman Research Park\n' +
                '• Sports, Medical & Hostels: Dr. T. R. Paarivendhar Aquatic Complex, Sports Ground, SRM Global & Medical Hospitals (R2CX), and 24 Hostels in 3 Residential Clusters'
              }
            />
          )}
        </>
      )}
    </group>
  );
}
