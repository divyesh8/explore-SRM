import { useEffect } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { playerState, registerInteractable } from '../../game/GameManager';
import { WORLD_COLLISION } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';
import { stdMat, texMat } from '../../utils/materials';

interface InteractiveBenchProps {
  id: string;
  position: [number, number, number];
  /** Bench rotation around Y. When rotationY = 0, the bench faces -Z (backrest at +Z). */
  rotationY?: number;
  variant?: 'garden' | 'granite';
}

export function InteractiveBench({ id, position, rotationY = 0, variant = 'garden' }: InteractiveBenchProps) {
  useEffect(() => {
    const seatPos = new THREE.Vector3(
      position[0] - Math.sin(rotationY) * 0.05,
      position[1],
      position[2] - Math.cos(rotationY) * 0.05,
    );
    return registerInteractable({
      id,
      position: new THREE.Vector3(position[0], position[1] + 0.5, position[2]),
      radius: 2.0,
      label: 'Sit on Bench',
      enabled: () => !playerState.seat,
      onInteract: () => {
        playerState.seat = { position: seatPos.clone(), facing: rotationY };
        useGameStore.getState().setSeated(true);
      },
    });
  }, [id, position, rotationY]);

  const wood = texMat('wood', [1, 1], '#935e38', 0.7);
  const iron = stdMat('#2c3036', 0.5, 0.72);
  const stone = texMat('granite', [1, 1], '#968f88', 0.48);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {variant === 'granite' ? (
        <>
          <mesh position={[0, 0.44, 0]} material={stone} castShadow receiveShadow>
            <boxGeometry args={[1.85, 0.09, 0.52]} />
          </mesh>
          <mesh position={[-0.7, 0.2, 0]} material={stone} castShadow>
            <boxGeometry args={[0.18, 0.4, 0.44]} />
          </mesh>
          <mesh position={[0.7, 0.2, 0]} material={stone} castShadow>
            <boxGeometry args={[0.18, 0.4, 0.44]} />
          </mesh>
        </>
      ) : (
        <>
          {/* Cast-iron side frames */}
          {[-0.78, 0.78].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <mesh position={[0, 0.22, -0.17]} material={iron} castShadow>
                <boxGeometry args={[0.06, 0.44, 0.06]} />
              </mesh>
              <mesh position={[0, 0.45, 0.19]} material={iron} castShadow>
                <boxGeometry args={[0.06, 0.9, 0.06]} />
              </mesh>
              <mesh position={[0, 0.42, 0.01]} material={iron}>
                <boxGeometry args={[0.06, 0.05, 0.44]} />
              </mesh>
            </group>
          ))}
          {/* Seat slats */}
          {[-0.14, 0, 0.14].map((z) => (
            <mesh key={z} position={[0, 0.45, z]} material={wood} castShadow receiveShadow>
              <boxGeometry args={[1.76, 0.038, 0.11]} />
            </mesh>
          ))}
          {/* Backrest slats */}
          {[0.64, 0.8].map((y) => (
            <mesh key={y} position={[0, y, 0.2]} rotation={[0.12, 0, 0]} material={wood} castShadow>
              <boxGeometry args={[1.76, 0.11, 0.035]} />
            </mesh>
          ))}
        </>
      )}

      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.92, 0.24, 0.26]} position={[0, 0.24, 0]} collisionGroups={WORLD_COLLISION} />
      </RigidBody>
    </group>
  );
}
