import { useEffect, useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import type { BuiltMesh, ColliderDef, MatKey } from '../../utils/geometryBuilder';
import { glassMat, stdMat, texMat } from '../../utils/materials';
import { SOFT_COLLISION, WORLD_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';

const matPaletteCache = new Map<MatKey, THREE.Material>();

export function getBuilderMaterial(key: MatKey): THREE.Material {
  const cached = matPaletteCache.get(key);
  if (cached) return cached;
  let m: THREE.Material;
  switch (key) {
    case 'plaster':
      m = texMat('plaster', [1, 1], '#eadfcd', 0.88);
      break;
    case 'plasterAlt':
      m = texMat('plaster', [1, 1], '#d2b48c', 0.88);
      break;
    case 'cream':
      m = texMat('plaster', [1, 1], '#f3ece0', 0.86);
      break;
    case 'paint':
      m = texMat('plaster', [1, 1], '#c97a53', 0.85);
      break;
    case 'paintBlue':
      m = texMat('plaster', [1, 1], '#1d3b6e', 0.82);
      break;
    case 'terracotta':
      m = texMat('redtile', [1, 1], '#b65c3e', 0.82);
      break;
    case 'brick':
      m = texMat('redtile', [1, 1], '#a5523b', 0.9);
      break;
    case 'granite':
      m = texMat('granite', [1, 1], '#8c8680', 0.42);
      break;
    case 'concrete':
      m = texMat('concrete', [1, 1], '#b4afa7', 0.92);
      break;
    case 'kerb':
      m = texMat('concrete', [1, 1], '#cfc9be', 0.88);
      break;
    case 'pavers':
      m = texMat('pavers', [1, 1], '#ffffff', 0.9);
      break;
    case 'redtile':
      m = texMat('redtile', [1, 1], '#b36b4f', 0.78);
      break;
    case 'asphalt':
      m = texMat('asphalt', [1, 1], '#ffffff', 0.92);
      break;
    case 'grass':
      m = texMat('grass', [1, 1], '#ffffff', 0.95);
      break;
    case 'soil':
      m = texMat('soil', [1, 1], '#ffffff', 0.96);
      break;
    case 'wood':
      m = texMat('wood', [1, 1], '#9a6840', 0.72);
      break;
    case 'trim':
      m = stdMat('#f2ede4', 0.8, 0.02);
      break;
    case 'glass':
      m = glassMat('#517388');
      break;
    case 'steel':
      m = stdMat('#9ea6ae', 0.35, 0.78);
      break;
    case 'chrome':
      m = stdMat('#d4dae0', 0.2, 0.9);
      break;
    case 'darkSteel':
      m = stdMat('#353941', 0.46, 0.68);
      break;
    case 'black':
      m = stdMat('#1c1e22', 0.65, 0.15);
      break;
    case 'greenboard':
      m = stdMat('#1e4a38', 0.78, 0.05);
      break;
    case 'whiteboard':
      m = stdMat('#f5f7f8', 0.28, 0.05);
      break;
    case 'lamp':
      m = new THREE.MeshStandardMaterial({
        color: '#fff6dc',
        emissive: '#ffcf78',
        emissiveIntensity: 0.75,
        roughness: 0.25,
      });
      break;
    case 'fabricBlue':
      m = stdMat('#2c4d75', 0.88, 0.02);
      break;
    case 'plastic':
      m = stdMat('#386994', 0.55, 0.08);
      break;
    case 'tank':
      m = stdMat('#25282c', 0.5, 0.1);
      break;
    case 'yellow':
      m = stdMat('#e6b422', 0.55, 0.1);
      break;
  }
  matPaletteCache.set(key, m);
  return m;
}

interface BuilderGroupProps {
  meshes: BuiltMesh[];
  colliders?: ColliderDef[];
  castShadow?: boolean;
  receiveShadow?: boolean;
  includePhysics?: boolean;
}

export function BuilderGroup({
  meshes,
  colliders = [],
  castShadow = true,
  receiveShadow = true,
  includePhysics = true,
}: BuilderGroupProps) {
  const graphics = useGameStore((s) => s.settings.graphics);
  const shadowsOn = graphics !== 'low';

  useEffect(() => {
    return () => {
      meshes.forEach((m) => m.geometry.dispose());
    };
  }, [meshes]);

  const items = useMemo(
    () =>
      meshes.map((m, idx) => ({
        key: `${m.mat}-${idx}`,
        geometry: m.geometry,
        material: getBuilderMaterial(m.mat),
        noCast: m.mat === 'glass' || m.mat === 'pavers' || m.mat === 'asphalt' || m.mat === 'grass',
      })),
    [meshes],
  );

  return (
    <group>
      {items.map((it) => (
        <mesh
          key={it.key}
          geometry={it.geometry}
          material={it.material}
          castShadow={shadowsOn && castShadow && !it.noCast}
          receiveShadow={shadowsOn && receiveShadow}
        />
      ))}
      {includePhysics && colliders.length > 0 && (
        <RigidBody type="fixed" colliders={false}>
          {colliders.map((c, i) => (
            <CuboidCollider
              key={i}
              args={c.half}
              position={c.position}
              rotation={c.rotation}
              collisionGroups={c.soft ? SOFT_COLLISION : WORLD_COLLISION}
            />
          ))}
        </RigidBody>
      )}
    </group>
  );
}
