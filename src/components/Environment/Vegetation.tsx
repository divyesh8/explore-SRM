import { useEffect, useMemo, useRef } from 'react';
import { CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { isOccupied, localToWorldXZ, ORIENTED_GREEN_ZONES, ROAD_SEGMENTS, ROUNDABOUTS, WORLD_BOUNDS } from '../../data/campusMap';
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

  const { palms, shadeTrees, gulmoharTrees, bushes } = useMemo(() => {
    const rand = seeded(2031);
    const palmList: TreePlacement[] = [];
    const bushList: TreePlacement[] = [];

    const tryAddPalm = (x: number, z: number) => {
      if (!isOccupied(x, z, 1.4) && !palmList.some((p) => Math.hypot(p.x - x, p.z - z) < 12)) {
        palmList.push({ x, z, scale: 0.94 + rand() * 0.18, rot: rand() * 6.28 });
      }
    };

    // Royal Palms & Median Shrubs placed cleanly along the true diagonal/curved median avenues!
    for (const seg of ROAD_SEGMENTS) {
      if (!seg.median || seg.length < 36) continue;
      const ux = (seg.x2 - seg.x1) / seg.length;
      const uz = (seg.z2 - seg.z1) / seg.length;
      const nx = -uz;
      const nz = ux;
      const vergeOffset = seg.width * 0.5 + 3.8;
      const pCount = Math.floor((seg.length - 20) / 24);
      for (let i = 1; i <= pCount; i++) {
        const d = 10 + i * 24;
        const bx = seg.x1 + ux * d;
        const bz = seg.z1 + uz * d;
        tryAddPalm(bx + nx * vergeOffset, bz + nz * vergeOffset);
        tryAddPalm(bx - nx * vergeOffset, bz - nz * vergeOffset);
      }
      // Planted median shrubs on raised central kerb
      const sCount = Math.floor((seg.length - 26) / 9);
      for (let i = 0; i <= sCount; i++) {
        const d = 13 + i * 9;
        const sx = seg.x1 + ux * d;
        const sz = seg.z1 + uz * d;
        if (!ROUNDABOUTS.some((rb) => Math.hypot(sx - rb.x, sz - rb.z) < rb.outerR + 3)) {
          bushList.push({ x: sx, z: sz, scale: 0.82, rot: rand() * 6.28 });
        }
      }
    }

    // Ring of shrubs around Clock Tower Roundabout central island
    const clockRb = ROUNDABOUTS.find((rb) => rb.id === 'clock-tower-roundabout');
    if (clockRb) {
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        bushList.push({
          x: clockRb.x + Math.cos(ang) * (clockRb.innerR - 0.5),
          z: clockRb.z + Math.sin(ang) * (clockRb.innerR - 0.5),
          scale: 0.86,
          rot: ang,
        });
      }
    }

    const shadeList: TreePlacement[] = [];

    // Landscaped shade trees inside SRM Campus Park (keeping the crossing 2.6m stone footpaths clear!)
    const park = ORIENTED_GREEN_ZONES.find((g) => g.id === 'campus-park');
    if (park) {
      for (const [lx, lz] of [
        [-15, -9], [-15, 9], [15, -9], [15, 9],
        [-7, -9], [7, -9], [-7, 9], [7, 9],
      ] as const) {
        const [tx, tz] = localToWorldXZ(park.x, park.z, park.rotY, lx, lz);
        if (!isOccupied(tx, tz, 1.5)) {
          shadeList.push({ x: tx, z: tz, scale: 1.0 + rand() * 0.25, rot: rand() * Math.PI * 2 });
        }
      }
    }

    const targetTrees = graphics === 'low' ? 110 : graphics === 'medium' ? 185 : 260;
    let tries = 0;
    const bw = WORLD_BOUNDS.x2 - WORLD_BOUNDS.x1 - 40;
    const bd = WORLD_BOUNDS.z2 - WORLD_BOUNDS.z1 - 40;
    while (shadeList.length < targetTrees && tries < 3600) {
      tries++;
      const x = WORLD_BOUNDS.x1 + 20 + rand() * bw;
      const z = WORLD_BOUNDS.z1 + 20 + rand() * bd;
      if (isOccupied(x, z, 3.8)) continue;
      if (shadeList.some((t) => Math.hypot(t.x - x, t.z - z) < 14)) continue;
      if (palmList.some((t) => Math.hypot(t.x - x, t.z - z) < 7)) continue;
      shadeList.push({ x, z, scale: 0.9 + rand() * 0.38, rot: rand() * Math.PI * 2 });
    }

    // Separate ~18% as Chennai Red-Flowering Gulmohar (Delonix regia) ornamental trees!
    const gulmohars: TreePlacement[] = [];
    const greenShades: TreePlacement[] = [];
    shadeList.forEach((t, idx) => {
      if (idx % 6 === 0) gulmohars.push(t);
      else greenShades.push(t);
    });

    return { palms: palmList, shadeTrees: greenShades, gulmoharTrees: gulmohars, bushes: bushList };
  }, [graphics]);

  const geos = useMemo(() => {
    const palm = makePalmGeometries();
    const shade = makeShadeTreeGeometries();
    const bush = new THREE.DodecahedronGeometry(0.62, 1);
    bush.scale(1.15, 0.78, 1.15);
    bush.translate(0, 0.45, 0);
    const planter = new THREE.CylinderGeometry(0.62, 0.56, 0.45, 10);
    planter.translate(0, 0.22, 0);
    return { palm, shade, bush, planter };
  }, []);

  const mats = useMemo(
    () => ({
      palmTrunk: new THREE.MeshStandardMaterial({ color: '#7d6e5d', roughness: 0.92 }),
      palmCrown: new THREE.MeshStandardMaterial({ color: '#3e7031', roughness: 0.8 }),
      bark: new THREE.MeshStandardMaterial({ color: '#5b4634', roughness: 0.95 }),
      canopy: new THREE.MeshStandardMaterial({ color: '#3c6b2c', roughness: 0.86 }),
      gulmohar: new THREE.MeshStandardMaterial({ color: '#d4482e', roughness: 0.82 }),
      planter: new THREE.MeshStandardMaterial({ color: '#b55b3c', roughness: 0.84 }),
      bush: new THREE.MeshStandardMaterial({ color: '#4d7f34', roughness: 0.85 }),
    }),
    [],
  );

  const palmTrunkRef = useRef<THREE.InstancedMesh>(null);
  const palmCrownRef = useRef<THREE.InstancedMesh>(null);
  const palmPlanterRef = useRef<THREE.InstancedMesh>(null);
  const shadeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const shadeCanopyRef = useRef<THREE.InstancedMesh>(null);
  const gulTrunkRef = useRef<THREE.InstancedMesh>(null);
  const gulCanopyRef = useRef<THREE.InstancedMesh>(null);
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
    fill(palms, palmTrunkRef.current, palmCrownRef.current, palmPlanterRef.current);
    fill(shadeTrees, shadeTrunkRef.current, shadeCanopyRef.current);
    fill(gulmoharTrees, gulTrunkRef.current, gulCanopyRef.current);
    fill(bushes, bushRef.current);
  }, [palms, shadeTrees, gulmoharTrees, bushes]);

  return (
    <group>
      <instancedMesh ref={palmPlanterRef} args={[geos.planter, mats.planter, palms.length]} receiveShadow={shadowsOn} />
      <instancedMesh ref={palmTrunkRef} args={[geos.palm.trunk, mats.palmTrunk, palms.length]} castShadow={shadowsOn} />
      <instancedMesh ref={palmCrownRef} args={[geos.palm.crown, mats.palmCrown, palms.length]} castShadow={shadowsOn} />
      <instancedMesh ref={shadeTrunkRef} args={[geos.shade.trunk, mats.bark, shadeTrees.length]} castShadow={shadowsOn} />
      <instancedMesh ref={shadeCanopyRef} args={[geos.shade.canopy, mats.canopy, shadeTrees.length]} castShadow={shadowsOn} />
      <instancedMesh ref={gulTrunkRef} args={[geos.shade.trunk, mats.bark, gulmoharTrees.length]} castShadow={shadowsOn} />
      <instancedMesh ref={gulCanopyRef} args={[geos.shade.canopy, mats.gulmohar, gulmoharTrees.length]} castShadow={shadowsOn} />
      <instancedMesh ref={bushRef} args={[geos.bush, mats.bush, bushes.length]} castShadow={shadowsOn} />

      {includePhysics && (
        <RigidBody type="fixed" colliders={false}>
          {palms.map((t, i) => (
            <CylinderCollider key={`p-${i}`} args={[3.5, 0.28]} position={[t.x, 3.5, t.z]} collisionGroups={SOFT_COLLISION} />
          ))}
          {shadeTrees.map((t, i) => (
            <CylinderCollider key={`s-${i}`} args={[2.0, 0.38]} position={[t.x, 2.0, t.z]} collisionGroups={SOFT_COLLISION} />
          ))}
          {gulmoharTrees.map((t, i) => (
            <CylinderCollider key={`g-${i}`} args={[2.0, 0.38]} position={[t.x, 2.0, t.z]} collisionGroups={SOFT_COLLISION} />
          ))}
        </RigidBody>
      )}
    </group>
  );
}
