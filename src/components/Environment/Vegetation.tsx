import { useEffect, useMemo, useRef } from 'react';
import { CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { isOccupied } from '../../data/campusMap';
import { SOFT_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';

interface TreePlacement {
  x: number;
  z: number;
  scale: number;
  rot: number;
}

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makePalmGeometries() {
  const trunk = new THREE.CylinderGeometry(0.16, 0.28, 7.6, 8, 4);
  trunk.translate(0, 3.8, 0);

  const fronds: THREE.BufferGeometry[] = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (let i = 0; i < 8; i++) {
    const yaw = (i / 8) * Math.PI * 2 + (i % 2) * 0.14;
    const seg1 = new THREE.BoxGeometry(0.36, 0.05, 1.55);
    seg1.translate(0, 0.2, 0.77);
    e.set(-0.28, yaw, 0, 'YXZ');
    q.setFromEuler(e);
    m.makeRotationFromQuaternion(q);
    m.setPosition(0, 7.55, 0);
    seg1.applyMatrix4(m);
    fronds.push(seg1);

    const seg2 = new THREE.ConeGeometry(0.32, 1.7, 5);
    seg2.scale(1, 1, 0.22);
    seg2.rotateX(Math.PI / 2 + 0.42);
    seg2.translate(0, 0.28, 2.1);
    e.set(-0.1, yaw, 0, 'YXZ');
    q.setFromEuler(e);
    m.makeRotationFromQuaternion(q);
    m.setPosition(0, 7.55, 0);
    seg2.applyMatrix4(m);
    fronds.push(seg2);
  }
  const hub = new THREE.SphereGeometry(0.28, 8, 6);
  hub.translate(0, 7.5, 0);
  fronds.push(hub);

  return { trunk, crown: mergeGeometries(fronds, false)! };
}

function makeShadeTreeGeometries() {
  const parts: THREE.BufferGeometry[] = [];
  const main = new THREE.CylinderGeometry(0.22, 0.36, 3.0, 8);
  main.translate(0, 1.5, 0);
  parts.push(main);
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2 + 0.3;
    const bough = new THREE.CylinderGeometry(0.11, 0.18, 1.9, 6);
    bough.translate(0, 0.95, 0);
    bough.rotateZ(0.46);
    bough.rotateY(ang);
    bough.translate(0, 2.7, 0);
    parts.push(bough);
  }
  const trunk = mergeGeometries(parts, false)!;

  const lobes: THREE.BufferGeometry[] = [];
  for (const [x, y, z, r, sy] of [
    [0, 4.9, 0, 2.7, 0.72],
    [1.4, 4.35, 0.75, 1.95, 0.68],
    [-1.35, 4.4, 0.8, 1.9, 0.68],
    [0.2, 4.3, -1.4, 2.0, 0.66],
  ] as const) {
    const g = new THREE.IcosahedronGeometry(r, 1);
    g.scale(1, sy, 1);
    g.translate(x, y, z);
    lobes.push(g);
  }
  return { trunk, canopy: mergeGeometries(lobes, false)! };
}

export function Vegetation({ includePhysics = true }: { includePhysics?: boolean }) {
  const graphics = useGameStore((s) => s.settings.graphics);
  const shadowsOn = graphics !== 'low';

  const { palms, shadeTrees, bushes } = useMemo(() => {
    const rand = seeded(2028);
    const palmList: TreePlacement[] = [];

    const tryAddPalm = (x: number, z: number) => {
      if (!isOccupied(x, z, 1.2)) {
        palmList.push({ x, z, scale: 0.94 + rand() * 0.18, rot: rand() * 6.28 });
      }
    };

    // Royal Palms along Entrance Avenue & Central Boulevard verges (strictly checked against isOccupied!)
    for (let x = -456; x <= 220; x += 18) {
      tryAddPalm(x, 124.8);
      tryAddPalm(x, 147.2);
    }
    // Tech Park Boulevard palms
    for (let x = -160; x <= 175; x += 18) {
      tryAddPalm(x, -90.5);
      tryAddPalm(x, -73.5);
    }

    const shadeList: TreePlacement[] = [];
    const targetTrees = graphics === 'low' ? 65 : graphics === 'medium' ? 115 : 165;
    let tries = 0;
    while (shadeList.length < targetTrees && tries < 2200) {
      tries++;
      const x = -465 + rand() * 810;
      const z = -265 + rand() * 540;
      if (isOccupied(x, z, 3.8)) continue;
      if (shadeList.some((t) => Math.hypot(t.x - x, t.z - z) < 12)) continue;
      if (palmList.some((t) => Math.hypot(t.x - x, t.z - z) < 6)) continue;
      shadeList.push({ x, z, scale: 0.9 + rand() * 0.4, rot: rand() * Math.PI * 2 });
    }

    // Planted median shrubs (never on asphalt carriageways)
    const bushList: TreePlacement[] = [];
    for (let x = -452; x <= -310; x += 6) bushList.push({ x, z: 136, scale: 0.85, rot: rand() * 6.28 });
    for (let x = -260; x <= -30; x += 7) bushList.push({ x, z: 136, scale: 0.85, rot: rand() * 6.28 });
    for (let x = -6; x <= 178; x += 7) bushList.push({ x, z: 136, scale: 0.85, rot: rand() * 6.28 });
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      bushList.push({ x: -285 + Math.cos(ang) * 7.8, z: 136 + Math.sin(ang) * 7.8, scale: 0.88, rot: ang });
    }

    return { palms: palmList, shadeTrees: shadeList, bushes: bushList };
  }, [graphics]);

  const geos = useMemo(() => {
    const palm = makePalmGeometries();
    const shade = makeShadeTreeGeometries();
    const bush = new THREE.DodecahedronGeometry(0.62, 1);
    bush.scale(1.15, 0.78, 1.15);
    bush.translate(0, 0.45, 0);
    return { palm, shade, bush };
  }, []);

  const mats = useMemo(
    () => ({
      palmTrunk: new THREE.MeshStandardMaterial({ color: '#7d6e5d', roughness: 0.92 }),
      palmCrown: new THREE.MeshStandardMaterial({ color: '#3e7031', roughness: 0.8 }),
      bark: new THREE.MeshStandardMaterial({ color: '#5b4634', roughness: 0.95 }),
      canopy: new THREE.MeshStandardMaterial({ color: '#3c6b2c', roughness: 0.86 }),
      bush: new THREE.MeshStandardMaterial({ color: '#4d7f34', roughness: 0.85 }),
    }),
    [],
  );

  const palmTrunkRef = useRef<THREE.InstancedMesh>(null);
  const palmCrownRef = useRef<THREE.InstancedMesh>(null);
  const shadeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const shadeCanopyRef = useRef<THREE.InstancedMesh>(null);
  const bushRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const fill = (list: TreePlacement[], ...meshes: (THREE.InstancedMesh | null)[]) => {
      list.forEach((t, i) => {
        dummy.position.set(t.x, 0, t.z);
        dummy.rotation.set(0, t.rot, 0);
        dummy.scale.setScalar(t.scale);
        dummy.updateMatrix();
        for (const m of meshes) m?.setMatrixAt(i, dummy.matrix);
      });
      for (const m of meshes) {
        if (m) {
          m.instanceMatrix.needsUpdate = true;
          m.computeBoundingSphere();
        }
      }
    };
    fill(palms, palmTrunkRef.current, palmCrownRef.current);
    fill(shadeTrees, shadeTrunkRef.current, shadeCanopyRef.current);
    fill(bushes, bushRef.current);
  }, [palms, shadeTrees, bushes]);

  return (
    <group>
      <instancedMesh ref={palmTrunkRef} args={[geos.palm.trunk, mats.palmTrunk, palms.length]} castShadow={shadowsOn} />
      <instancedMesh ref={palmCrownRef} args={[geos.palm.crown, mats.palmCrown, palms.length]} castShadow={shadowsOn} />
      <instancedMesh ref={shadeTrunkRef} args={[geos.shade.trunk, mats.bark, shadeTrees.length]} castShadow={shadowsOn} />
      <instancedMesh ref={shadeCanopyRef} args={[geos.shade.canopy, mats.canopy, shadeTrees.length]} castShadow={shadowsOn} />
      <instancedMesh ref={bushRef} args={[geos.bush, mats.bush, bushes.length]} castShadow={shadowsOn} />

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          {palms.map((t, i) => (
            <CylinderCollider key={`p-${i}`} args={[2.2, 0.26 * t.scale]} position={[t.x, 2.2, t.z]} collisionGroups={SOFT_COLLISION} />
          ))}
          {shadeTrees.map((t, i) => (
            <CylinderCollider key={`s-${i}`} args={[1.8, 0.34 * t.scale]} position={[t.x, 1.8, t.z]} collisionGroups={SOFT_COLLISION} />
          ))}
        </RigidBody>
      )}
    </group>
  );
}
