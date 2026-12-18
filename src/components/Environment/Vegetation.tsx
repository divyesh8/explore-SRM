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
  // Slightly tapered ringed palm trunk (0 .. 7.5m)
  const trunk = new THREE.CylinderGeometry(0.16, 0.28, 7.4, 9, 6);
  trunk.translate(0, 3.7, 0);

  // Crown of 9 drooping palm fronds merged into a single instanced geometry
  const fronds: THREE.BufferGeometry[] = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (let i = 0; i < 9; i++) {
    const yaw = (i / 9) * Math.PI * 2 + (i % 2) * 0.14;
    // inner rachis + outer drooping blade
    const seg1 = new THREE.BoxGeometry(0.36, 0.05, 1.5);
    seg1.translate(0, 0.2, 0.75);
    e.set(-0.28, yaw, 0, 'YXZ');
    q.setFromEuler(e);
    m.makeRotationFromQuaternion(q);
    m.setPosition(0, 7.35, 0);
    seg1.applyMatrix4(m);
    fronds.push(seg1);

    const seg2 = new THREE.ConeGeometry(0.32, 1.65, 5);
    seg2.scale(1, 1, 0.22);
    seg2.rotateX(Math.PI / 2 + 0.42);
    seg2.translate(0, 0.28, 2.05);
    e.set(-0.1, yaw, 0, 'YXZ');
    q.setFromEuler(e);
    m.makeRotationFromQuaternion(q);
    m.setPosition(0, 7.35, 0);
    seg2.applyMatrix4(m);
    fronds.push(seg2);
  }
  const crownHub = new THREE.SphereGeometry(0.28, 8, 6);
  crownHub.translate(0, 7.3, 0);
  fronds.push(crownHub);

  return { trunk, crown: mergeGeometries(fronds, false)! };
}

function makeShadeTreeGeometries() {
  // Neem / Rain-tree trunk + forked boughs
  const parts: THREE.BufferGeometry[] = [];
  const main = new THREE.CylinderGeometry(0.22, 0.34, 2.9, 9);
  main.translate(0, 1.45, 0);
  parts.push(main);
  for (let i = 0; i < 3; i++) {
    const ang = (i / 3) * Math.PI * 2 + 0.3;
    const bough = new THREE.CylinderGeometry(0.11, 0.18, 1.9, 7);
    bough.translate(0, 0.95, 0);
    bough.rotateZ(0.46);
    bough.rotateY(ang);
    bough.translate(0, 2.6, 0);
    parts.push(bough);
  }
  const trunk = mergeGeometries(parts, false)!;

  // Layered spreading foliage canopy
  const lobes: THREE.BufferGeometry[] = [];
  const specs: [number, number, number, number, number][] = [
    [0, 4.7, 0, 2.55, 0.72],
    [1.35, 4.2, 0.7, 1.85, 0.68],
    [-1.3, 4.25, 0.8, 1.8, 0.68],
    [0.2, 4.15, -1.35, 1.9, 0.66],
    [-0.4, 5.35, -0.2, 1.75, 0.7],
  ];
  for (const [x, y, z, r, sy] of specs) {
    const g = new THREE.IcosahedronGeometry(r, 1);
    g.scale(1, sy, 1);
    g.translate(x, y, z);
    lobes.push(g);
  }
  const canopy = mergeGeometries(lobes, false)!;
  return { trunk, canopy };
}

export function Vegetation({ includePhysics = true }: { includePhysics?: boolean }) {
  const graphics = useGameStore((s) => s.settings.graphics);
  const shadowsOn = graphics !== 'low';

  const { palms, shadeTrees, bushes } = useMemo(() => {
    const rand = seeded(2026);
    const palmList: TreePlacement[] = [];
    // Royal palms lining Main Avenue footpaths & median
    for (let z = 110; z >= -52; z -= 11) {
      if (z > 13 && z < 27) continue; // skip cross-road intersection
      palmList.push({ x: -10.9, z, scale: 0.92 + rand() * 0.18, rot: rand() * Math.PI * 2 });
      palmList.push({ x: 10.9, z, scale: 0.92 + rand() * 0.18, rot: rand() * Math.PI * 2 });
      if (z % 22 === 0) {
        palmList.push({ x: 0, z, scale: 0.85 + rand() * 0.12, rot: rand() * Math.PI * 2 });
      }
    }
    // Palms flanking the outer entrance approach
    for (const x of [-16, -24, 18, 26]) {
      palmList.push({ x, z: 126.5, scale: 0.96, rot: rand() * 6.28 });
    }

    // Spreading Neem / Rain trees around lawns, footpaths and grounds
    const shadeList: TreePlacement[] = [
      { x: -18, z: 105, scale: 1.05, rot: 0.4 },
      { x: -34, z: 107, scale: 1.15, rot: 1.5 },
      { x: -50, z: 104, scale: 1.0, rot: 2.3 },
      { x: -54, z: 90, scale: 1.1, rot: 0.9 },
      { x: -24, z: 89, scale: 0.95, rot: 3.1 },
      { x: -46, z: 76, scale: 1.08, rot: 4.0 },
      { x: -46, z: 54, scale: 1.0, rot: 1.2 },
      { x: 16, z: 81, scale: 0.95, rot: 2.7 },
      { x: 16, z: 43, scale: 1.05, rot: 0.5 },
      { x: 63, z: 62, scale: 1.12, rot: 1.9 },
      { x: 56, z: 104, scale: 1.04, rot: 2.2 },
      { x: -24, z: -12, scale: 1.14, rot: 0.8 },
      { x: -24, z: -42, scale: 1.06, rot: 3.5 },
    ];

    const extraCount = graphics === 'low' ? 14 : graphics === 'medium' ? 28 : 42;
    let tries = 0;
    while (shadeList.length < 13 + extraCount && tries < 400) {
      tries++;
      const x = -105 + rand() * 210;
      const z = -95 + rand() * 210;
      if (isOccupied(x, z, 3.5)) continue;
      if (shadeList.some((t) => Math.hypot(t.x - x, t.z - z) < 9)) continue;
      if (palmList.some((t) => Math.hypot(t.x - x, t.z - z) < 5)) continue;
      shadeList.push({ x, z, scale: 0.85 + rand() * 0.38, rot: rand() * Math.PI * 2 });
    }

    // Ornamental bushes along avenue median and building forecourts
    const bushList: TreePlacement[] = [];
    for (let z = 108; z >= -50; z -= 4.4) {
      if (z > 14 && z < 26) continue;
      bushList.push({ x: 0, z: z + 2.2, scale: 0.85 + rand() * 0.25, rot: rand() * 6.28 });
    }
    for (let z = 49; z <= 75; z += 3.2) {
      if (z > 58 && z < 66) continue; // leave academic block entrance clear
      bushList.push({ x: 21.1, z, scale: 0.9, rot: rand() * 6.28 });
    }
    for (let x = -56; x <= -16; x += 5) {
      bushList.push({ x, z: 111.1, scale: 0.95, rot: rand() * 6.28 });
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
      palmCrown: new THREE.MeshStandardMaterial({ color: '#3f7032', roughness: 0.8 }),
      bark: new THREE.MeshStandardMaterial({ color: '#5b4634', roughness: 0.95 }),
      canopy: new THREE.MeshStandardMaterial({ color: '#3d6b2c', roughness: 0.86 }),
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
      <instancedMesh ref={palmTrunkRef} args={[geos.palm.trunk, mats.palmTrunk, palms.length]} castShadow={shadowsOn} receiveShadow={shadowsOn} />
      <instancedMesh ref={palmCrownRef} args={[geos.palm.crown, mats.palmCrown, palms.length]} castShadow={shadowsOn} />
      <instancedMesh ref={shadeTrunkRef} args={[geos.shade.trunk, mats.bark, shadeTrees.length]} castShadow={shadowsOn} receiveShadow={shadowsOn} />
      <instancedMesh ref={shadeCanopyRef} args={[geos.shade.canopy, mats.canopy, shadeTrees.length]} castShadow={shadowsOn} />
      <instancedMesh ref={bushRef} args={[geos.bush, mats.bush, bushes.length]} castShadow={shadowsOn} receiveShadow={shadowsOn} />

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          {palms.map((t, i) => (
            <CylinderCollider
              key={`p-${i}`}
              args={[2.2, 0.26 * t.scale]}
              position={[t.x, 2.2, t.z]}
              collisionGroups={SOFT_COLLISION}
            />
          ))}
          {shadeTrees.map((t, i) => (
            <CylinderCollider
              key={`s-${i}`}
              args={[1.8, 0.34 * t.scale]}
              position={[t.x, 1.8, t.z]}
              collisionGroups={SOFT_COLLISION}
            />
          ))}
        </RigidBody>
      )}
    </group>
  );
}
