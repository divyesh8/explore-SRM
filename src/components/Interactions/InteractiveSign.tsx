import { useEffect, useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { registerInteractable } from '../../game/GameManager';
import { WORLD_COLLISION } from '../../game/PhysicsManager';
import { releaseLock } from '../../hooks/useGameInput';
import { useGameStore } from '../../store/gameStore';
import { stdMat } from '../../utils/materials';
import { makeSignTexture } from '../../utils/textures';

interface InteractiveSignProps {
  id: string;
  position: [number, number, number];
  rotationY?: number;
  boardLines: string[];
  title: string;
  body: string;
  width?: number;
  height?: number;
  wallMounted?: boolean;
  bg?: string;
}

export function InteractiveSign({
  id,
  position,
  rotationY = 0,
  boardLines,
  title,
  body,
  width = 1.9,
  height = 0.95,
  wallMounted = false,
  bg = '#0f2a5c',
}: InteractiveSignProps) {
  useEffect(() => {
    return registerInteractable({
      id,
      position: new THREE.Vector3(position[0], position[1] + (wallMounted ? 0 : 1.0), position[2]),
      radius: wallMounted ? 3.0 : 4.2,
      label: `Read: ${title}`,
      onInteract: () => {
        releaseLock();
        useGameStore.getState().setSign({ title, body });
      },
    });
  }, [id, position, title, body, wallMounted]);

  const faceMat = useMemo(() => {
    const tex = makeSignTexture(boardLines, { bg, fg: '#ffffff', accent: '#f5c542', w: 1024, h: 512 });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
  }, [boardLines, bg]);

  const postMat = stdMat('#343942', 0.45, 0.72);
  const frameMat = stdMat('#dfe3e8', 0.35, 0.78);
  const boardY = wallMounted ? 0 : 1.55;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {!wallMounted && (
        <>
          <mesh position={[-width * 0.4, 0.85, 0]} material={postMat} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 1.7, 10]} />
          </mesh>
          <mesh position={[width * 0.4, 0.85, 0]} material={postMat} castShadow>
            <cylinderGeometry args={[0.04, 0.04, 1.7, 10]} />
          </mesh>
          <RigidBody type="fixed" colliders={false}>
            <CuboidCollider args={[width * 0.46, 1.0, 0.08]} position={[0, 1.0, 0]} collisionGroups={WORLD_COLLISION} />
          </RigidBody>
        </>
      )}
      <mesh position={[0, boardY, 0]} material={frameMat} castShadow>
        <boxGeometry args={[width + 0.08, height + 0.08, 0.06]} />
      </mesh>
      <mesh position={[0, boardY, 0.033]} material={faceMat}>
        <planeGeometry args={[width, height]} />
      </mesh>
      {!wallMounted && (
        <mesh position={[0, boardY, -0.033]} rotation={[0, Math.PI, 0]} material={faceMat}>
          <planeGeometry args={[width, height]} />
        </mesh>
      )}
    </group>
  );
}
