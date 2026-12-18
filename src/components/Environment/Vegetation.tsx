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
  const trunk = new THREE.CylinderGeometry(0.16, 0.28, 7.6, 9, 5);
  trunk.translate(0, 3.8, 0);

  const fronds: THREE.BufferGeometry[] = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (let i = 0; i < 9; i++) {
    const yaw = (i / 9) * Math.PI * 2 + (i % 2) * 0.14;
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
  const main = new THREE.CylinderGeometry(0.22, 0.36, 3.0, 9);
  main.translate(0, 1.5, 0);
  parts.push(main);
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2 + 0.3;
    const bough = new THREE.CylinderGeometry(0.11, 0.18, 1.9, 7);
    bough.translate(0, 0.95, 0);
    bough.rotateZ(0.46);
    bough.rotateY(ang);
    bough.translate(0, 2.7, 0);
    parts.push(bough);
  }
  const trunk = mergeGeometries(parts, false)!;

  const lobes: THREE.BufferGeometry[] = [];
  const specs: [number, number, number, number, number][] = [
    [0, 4.9, 0, 2.7, 0.72],
    [1.4, 4.35, 0.75, 1.95, 0.68],
    [-1.35, 4.4, 0.8, 1.9, 0.68],
    [0.2, 4.3, -1.4, 2.0, 0.66],
    [-0.4, 5.5, -0.2, 1.85, 0.7],
  ];
  for (const [x, y, z, r, sy] of specs) {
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
    const rand = seeded(2027);
    const palmList: TreePlacement[] = [];

    // Royal Palms lining SRM Main Avenue (x = -176 .. +74)
    for (let x = -174; x <= 74; x += 14) {
      if (x > -136 && x < -100) continue; // Vendhar Square roundabout
      if (x > 8 && x < 24) continue; // Quadrangle road junction
      if (x > 58 && x < 74) continue; // Tech Park Avenue junction
      palmList.push({ x, z: 6.4, scale: 0.94 + rand() * 0.18, rot: rand() * 6.28 });
      palmList.push({ x, z: 29.6, scale: 0.94 + rand() * 0.18, rot: rand() * 6.28 });
    }
    // Royal Palms lining Tech Park Avenue (z = 2 .. -108) & Tech Park Boulevard
    for (let z = -6; z >= -104; z -= 14) {
      palmList.push({ x: 57.2, z, scale: 0.95 + rand() * 0.16, rot: rand() * 6.28 });
      palmList.push({ x: 73.6, z, scale: 0.95 + rand() * 0.16, rot: rand() * 6.28 });
    }
    for (let x = 90; x <= 236; x += 16) {
      palmList.push({ x, z: -104.2, scale: 0.98 + rand() * 0.14, rot: rand() * 6.28 });
    }

    // Spreading South Indian Neem, Gulmohar & Rain Trees across lawns and avenues
    const shadeList: TreePlacement[] = [
      { x: -162, z: -145, scale: 1.15, rot: 0.5 },
      { x: -144, z: -156, scale: 1.1, rot: 1.7 },
      { x: -136, z: -138, scale: 1.05, rot: 2.4 },
      { x: -90, z: 42, scale: 1.15, rot: 0.9 },
      { x: -74, z: 54, scale: 1.2, rot: 2.1 },
      { x: -62, z: 38, scale: 1.05, rot: 3.3 },
      { x: 34, z: 37, scale: 1.08, rot: 1.1 },
      { x: 50, z: 36, scale: 1.04, rot: 2.8 },
      { x: 92, z: -86, scale: 1.18, rot: 0.6 },
      { x: 118, z: -78, scale: 1.22, rot: 1.9 },
      { x: 142, z: -88, scale: 1.12, rot: 3.8 },
      { x: 158, z: 92, scale: 1.1, rot: 1.4 },
      { x: 248, z: 96, scale: 1.14, rot: 2.6 },
    ];

    const extra = graphics === 'low' ? 28 : graphics === 'medium' ? 56 : 85;
    let tries = 0;
    while (shadeList.length < 13 + extra && tries < 900) {
      tries++;
      const x = -225 + rand() * 495;
      const z = -195 + rand() * 345;
      if (isOccupied(x, z, 4.2)) continue;
      if (shadeList.some((t) => Math.hypot(t.x - x, t.z - z) < 11)) continue;
      if (palmList.some((t) => Math.hypot(t.x - x, t.z - z) < 6)) continue;
      shadeList.push({ x, z, scale: 0.88 + rand() * 0.4, rot: rand() * Math.PI * 2 });
    }

    // Trimmed ornamental median & forecourt shrubs
    const bushList: TreePlacement[] = [];
    for (let x = -175; x <= -137; x += 4.5) bushList.push({ x, z: 18, scale: 0.85, rot: rand() * 6.28 });
    for (let x = -99; x <= 8; x += 5) bushList.push({ x, z: 18, scale: 0.85, rot: rand() * 6.28 });
    for (let x = 24; x <= 58; x += 4.8) bushList.push({ x, z: 18, scale: 0.85, rot: rand() * 6.28 });
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      bushList.push({ x: -118 + Math.cos(ang) * 7.2, z: 18 + Math.sin(ang) * 7.2, scale: 0.9, rot: ang });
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
