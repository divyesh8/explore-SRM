import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { registerInteractable } from '../../game/GameManager';
import { WORLD_COLLISION } from '../../game/PhysicsManager';
import { glassMat, stdMat, texMat } from '../../utils/materials';

interface InteractiveDoorProps {
  id: string;
  /** World position of the hinge at floor level. */
  hingePosition: [number, number, number];
  /** Closed rotation around Y in radians (leaf extends along +X in local space when yaw = 0). */
  closedYaw?: number;
  /** Swing angle in radians when opened (default +1.5 rad). */
  openAngle?: number;
  width?: number;
  height?: number;
  label?: string;
  initialOpen?: boolean;
}

const woodMat = () => texMat('wood', [1, 2], '#8e5c36', 0.68);
const handleMat = () => stdMat('#cfd4da', 0.25, 0.88);
const paneMat = () => glassMat('#5f8096');
const qTmp = new THREE.Quaternion();
const eTmp = new THREE.Euler();

export function InteractiveDoor({
  id,
  hingePosition,
  closedYaw = 0,
  openAngle = 1.52,
  width = 1.05,
  height = 2.15,
  label = 'Door',
  initialOpen = false,
}: InteractiveDoorProps) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const openRef = useRef(initialOpen);
  openRef.current = isOpen;

  const currentYaw = useRef(initialOpen ? closedYaw + openAngle : closedYaw);
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<RapierRigidBody>(null);

  useEffect(() => {
    // Place interaction centre at the middle of the closed doorway
    const cx = hingePosition[0] + Math.cos(closedYaw) * (width * 0.5);
    const cz = hingePosition[2] - Math.sin(closedYaw) * (width * 0.5);
    return registerInteractable({
      id,
      position: new THREE.Vector3(cx, hingePosition[1] + 1.0, cz),
      radius: 2.3,
      label: `${openRef.current ? 'Close' : 'Open'} ${label}`,
      onInteract: () => {
        setIsOpen((prev) => !prev);
      },
    });
  }, [id, hingePosition, closedYaw, width, label, isOpen]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const target = closedYaw + (isOpen ? openAngle : 0);
    currentYaw.current += (target - currentYaw.current) * (1 - Math.exp(-10 * dt));

    if (groupRef.current) {
      groupRef.current.rotation.y = currentYaw.current;
    }
    if (bodyRef.current) {
      const yaw = currentYaw.current;
      const cx = hingePosition[0] + Math.cos(yaw) * (width / 2);
      const cz = hingePosition[2] - Math.sin(yaw) * (width / 2);
      bodyRef.current.setNextKinematicTranslation({
        x: cx,
        y: hingePosition[1] + height / 2,
        z: cz,
      });
      eTmp.set(0, yaw, 0);
      qTmp.setFromEuler(eTmp);
      bodyRef.current.setNextKinematicRotation({ x: qTmp.x, y: qTmp.y, z: qTmp.z, w: qTmp.w });
    }
  });

  const initCx = hingePosition[0] + Math.cos(currentYaw.current) * (width / 2);
  const initCz = hingePosition[2] - Math.sin(currentYaw.current) * (width / 2);

  return (
    <>
      <group ref={groupRef} position={hingePosition} rotation={[0, currentYaw.current, 0]}>
        {/* Main wooden door leaf */}
        <mesh position={[width / 2, height / 2, 0]} material={woodMat()} castShadow receiveShadow>
          <boxGeometry args={[width, height, 0.055]} />
        </mesh>
        {/* Vision glass slot */}
        <mesh position={[width * 0.52, height * 0.66, 0]} material={paneMat()}>
          <boxGeometry args={[width * 0.34, 0.58, 0.062]} />
        </mesh>
        {/* Lever handles both sides */}
        <mesh position={[width - 0.12, 1.02, 0.055]} material={handleMat()}>
          <boxGeometry args={[0.12, 0.025, 0.05]} />
        </mesh>
        <mesh position={[width - 0.12, 1.02, -0.055]} material={handleMat()}>
          <boxGeometry args={[0.12, 0.025, 0.05]} />
        </mesh>
      </group>

      <RigidBody
        ref={bodyRef}
        type="kinematicPosition"
        colliders={false}
        position={[initCx, hingePosition[1] + height / 2, initCz]}
        rotation={[0, currentYaw.current, 0]}
      >
        <CuboidCollider args={[width / 2, height / 2, 0.04]} collisionGroups={WORLD_COLLISION} />
      </RigidBody>
    </>
  );
}
