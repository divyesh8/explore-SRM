import { useEffect, useMemo, useRef } from 'react';
import { CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { buildCuratedVegetation, type CuratedTreeDef } from '../../data/external/vegetation';
import { SOFT_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';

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

/**
 * Stage 9 Curated Tropical Vegetation Renderer (Section 7):
 * Consumes `buildCuratedVegetation()` from `src/data/external/vegetation.ts`.
 * ZERO random bounding-box scatter and ZERO trees on roads, NH32, tracks, station platforms, or entrances.
 */
export function Vegetation({ includePhysics = true }: { includePhysics?: boolean }) {
  const graphics = useGameStore((s) => s.settings.graphics);
  const shadowsOn = graphics !== 'low';

  const { palms, shadeTrees, gulmoharTrees, bushes } = useMemo(() => buildCuratedVegetation(graphics), [graphics]);

  const geos = useMemo(() => {
    const palm = makePalmGeometries();
    const shade = makeShadeTreeGeometries();
    const bush = new THREE.DodecahedronGeometry(0.62, 1);
    bush.scale(1.15, 0.78, 1.15);
    bush.translate(0, 0.45, 0);
    const planter = new THREE.CylinderGeometry(0.62, 0.56, 0.42, 10);
    planter.translate(0, 0.21, 0);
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
    const fill = (list: CuratedTreeDef[], ...meshes: (THREE.InstancedMesh | null)[]) => {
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
      {palms.length > 0 && (
        <>
          <instancedMesh ref={palmPlanterRef} args={[geos.planter, mats.planter, palms.length]} receiveShadow={shadowsOn} />
          <instancedMesh ref={palmTrunkRef} args={[geos.palm.trunk, mats.palmTrunk, palms.length]} castShadow={shadowsOn} />
          <instancedMesh ref={palmCrownRef} args={[geos.palm.crown, mats.palmCrown, palms.length]} castShadow={shadowsOn} />
        </>
      )}
      {shadeTrees.length > 0 && (
        <>
          <instancedMesh ref={shadeTrunkRef} args={[geos.shade.trunk, mats.bark, shadeTrees.length]} castShadow={shadowsOn} />
          <instancedMesh ref={shadeCanopyRef} args={[geos.shade.canopy, mats.canopy, shadeTrees.length]} castShadow={shadowsOn} />
        </>
      )}
      {gulmoharTrees.length > 0 && (
        <>
          <instancedMesh ref={gulTrunkRef} args={[geos.shade.trunk, mats.bark, gulmoharTrees.length]} castShadow={shadowsOn} />
          <instancedMesh ref={gulCanopyRef} args={[geos.shade.canopy, mats.gulmohar, gulmoharTrees.length]} castShadow={shadowsOn} />
        </>
      )}
      {bushes.length > 0 && <instancedMesh ref={bushRef} args={[geos.bush, mats.bush, bushes.length]} castShadow={shadowsOn} />}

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
