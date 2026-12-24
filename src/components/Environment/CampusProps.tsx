import { useEffect, useMemo, useRef } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BUILDINGS, localToWorldXZ, ORIENTED_PARKING_ZONES } from '../../data/campusMap';
import { STREETLIGHTS, type StreetlightDef } from '../../data/external/streetlights';
import { SOFT_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';
import { Builder } from '../../utils/geometryBuilder';
import { InteractiveBench } from '../Interactions/InteractiveBench';
import { InteractiveSign } from '../Interactions/InteractiveSign';
import { BuilderGroup } from './BuilderGroup';

function makeSingleLampGeometries(height: number) {
  const poleParts: THREE.BufferGeometry[] = [];
  const base = new THREE.CylinderGeometry(0.14, 0.18, 0.55, 8);
  base.translate(0, 0.275, 0);
  poleParts.push(base);
  const shaft = new THREE.CylinderGeometry(0.06, 0.095, height - 0.5, 8);
  shaft.translate(0, height * 0.5, 0);
  poleParts.push(shaft);
  const arm = new THREE.BoxGeometry(1.3, 0.08, 0.08);
  arm.rotateZ(0.2);
  arm.translate(0.6, height - 0.1, 0);
  poleParts.push(arm);
  const hood = new THREE.BoxGeometry(0.54, 0.09, 0.24);
  hood.translate(1.2, height + 0.04, 0);
  poleParts.push(hood);

  const bulb = new THREE.BoxGeometry(0.44, 0.05, 0.18);
  bulb.translate(1.2, height - 0.02, 0);
  return { pole: mergeGeometries(poleParts, false)!, bulb };
}

/** Tall 10.5m NHAI Galvanized Dual-Arm Median Highway Mast for 6-lane GST Road / NH32 (Section 8) */
function makeHighwayDualLampGeometries() {
  const poleParts: THREE.BufferGeometry[] = [];
  const bulbParts: THREE.BufferGeometry[] = [];
  const base = new THREE.CylinderGeometry(0.22, 0.28, 0.9, 8);
  base.translate(0, 0.45, 0);
  poleParts.push(base);
  const shaft = new THREE.CylinderGeometry(0.09, 0.16, 9.6, 8);
  shaft.translate(0, 5.5, 0);
  poleParts.push(shaft);
  for (const side of [-1, 1]) {
    // Arms reach orthogonally along local ±Z over BOTH 3-lane carriageways!
    const arm = new THREE.BoxGeometry(0.1, 0.1, 2.4);
    arm.rotateX(-side * 0.22);
    arm.translate(0, 10.15, side * 1.15);
    poleParts.push(arm);
    const hood = new THREE.BoxGeometry(0.32, 0.12, 0.72);
    hood.translate(0, 10.42, side * 2.25);
    poleParts.push(hood);
    const bulb = new THREE.BoxGeometry(0.26, 0.06, 0.62);
    bulb.translate(0, 10.34, side * 2.25);
    bulbParts.push(bulb);
  }
  return { pole: mergeGeometries(poleParts, false)!, bulb: mergeGeometries(bulbParts, false)! };
}

export function CampusProps({ includePhysics = true }: { includePhysics?: boolean }) {
  const timeOfDay = useGameStore((s) => s.settings.timeOfDay);
  const shadowsOn = useGameStore((s) => s.settings.graphics !== 'low');
  const isEvening = timeOfDay === 'evening';

  const { highwayLamps, campusLamps, stationLamps } = useMemo(() => {
    const hw: StreetlightDef[] = [];
    const ca: StreetlightDef[] = [];
    const st: StreetlightDef[] = [];
    for (const l of STREETLIGHTS) {
      if (l.kind === 'highway_median_dual') hw.push(l);
      else if (l.kind === 'station_platform') st.push(l);
      else ca.push(l);
    }
    return { highwayLamps: hw, campusLamps: ca, stationLamps: st };
  }, []);

  const hwGeo = useMemo(() => makeHighwayDualLampGeometries(), []);
  const campusGeo = useMemo(() => makeSingleLampGeometries(6.2), []);
  const stationGeo = useMemo(() => makeSingleLampGeometries(4.5), []);

  const galvanizedMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#9aa3ad', roughness: 0.36, metalness: 0.8 }), []);
  const poleMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3b4048', roughness: 0.45, metalness: 0.72 }), []);
  const bulbMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#fff4d8',
        emissive: '#ffb957',
        emissiveIntensity: isEvening ? 2.6 : 0.22,
        roughness: 0.25,
      }),
    [isEvening],
  );

  const hwPoleRef = useRef<THREE.InstancedMesh>(null);
  const hwBulbRef = useRef<THREE.InstancedMesh>(null);
  const caPoleRef = useRef<THREE.InstancedMesh>(null);
  const caBulbRef = useRef<THREE.InstancedMesh>(null);
  const stPoleRef = useRef<THREE.InstancedMesh>(null);
  const stBulbRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const fill = (list: StreetlightDef[], pRef: THREE.InstancedMesh | null, bRef: THREE.InstancedMesh | null, yOff = 0) => {
      list.forEach((l, i) => {
        dummy.position.set(l.x, yOff, l.z);
        dummy.rotation.set(0, l.rotY, 0);
        dummy.updateMatrix();
        pRef?.setMatrixAt(i, dummy.matrix);
        bRef?.setMatrixAt(i, dummy.matrix);
      });
      if (pRef) {
        pRef.instanceMatrix.needsUpdate = true;
        pRef.computeBoundingSphere();
      }
      if (bRef) {
        bRef.instanceMatrix.needsUpdate = true;
        bRef.computeBoundingSphere();
      }
    };
    fill(highwayLamps, hwPoleRef.current, hwBulbRef.current, 0.16);
    fill(campusLamps, caPoleRef.current, caBulbRef.current, 0);
    fill(stationLamps, stPoleRef.current, stBulbRef.current, 0.96);
  }, [highwayLamps, campusLamps, stationLamps]);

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
      { x: -338, z: -9.8, rotY: 0 },
      { x: -245, z: -9.8, rotY: 0 },
      { x: -26, z: -9.8, rotY: 0 },
      { x: 329, z: -26, rotY: Math.PI / 2 },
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

  return (
    <group>
      {/* 1. NHAI Dual-Arm Highway Median Masts (GST Road / NH32) */}
      {highwayLamps.length > 0 && (
        <>
          <instancedMesh ref={hwPoleRef} args={[hwGeo.pole, galvanizedMat, highwayLamps.length]} castShadow={shadowsOn} />
          <instancedMesh ref={hwBulbRef} args={[hwGeo.bulb, bulbMat, highwayLamps.length]} />
        </>
      )}
      {/* 2. Major Campus Avenue Poles */}
      {campusLamps.length > 0 && (
        <>
          <instancedMesh ref={caPoleRef} args={[campusGeo.pole, poleMat, campusLamps.length]} castShadow={shadowsOn} />
          <instancedMesh ref={caBulbRef} args={[campusGeo.bulb, bulbMat, campusLamps.length]} />
        </>
      )}
      {/* 3. Potheri Railway Station Platform Lamps */}
      {stationLamps.length > 0 && (
        <>
          <instancedMesh ref={stPoleRef} args={[stationGeo.pole, poleMat, stationLamps.length]} />
          <instancedMesh ref={stBulbRef} args={[stationGeo.bulb, bulbMat, stationLamps.length]} />
        </>
      )}

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          {campusLamps.map((l) => (
            <CuboidCollider key={l.id} args={[0.14, 2.5, 0.14]} position={[l.x, 2.5, l.z]} collisionGroups={SOFT_COLLISION} />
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
              boardLines={['SRMIST KATTANKULATHUR — GATE NO. 4 DIRECTORY', 'Potheri Station Overbridge • Main Campus • UB • Tech Park']}
              title="SRM KTR Campus Master Geographical Directory"
              body={
                'SRM INSTITUTE OF SCIENCE AND TECHNOLOGY — KATTANKULATHUR\n\n' +
                '• External Corridor (34.6° NE): Potheri Railway Station (3 tracks/platforms), 6-lane divided GST Road (NH32), NHAI Pedestrian Overbridge & Potheri Village\n' +
                '• SW Main Campus: Hi-Tech (G+6), Main Block, CRC (G+8), ESB, Mech A–E, Mechanical & Aerospace Hangars\n' +
                '• Central & Annexure II: University Building (G+15), Central Library, Clock Tower, Java Food Court, Vendhar Square & Vendhar Museum (Oct 2024)\n' +
                '• Annexure I & Medical: Tech Park I & II, TP Ganesan Auditorium, Sports Stadium, Aquatic Pool, 5-Spoke General Hospital, Medical College & 24 Hostels (up to G+19)'
              }
            />
          )}
        </>
      )}
    </group>
  );
}
