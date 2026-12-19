import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import { cameraState, playerState } from '../../game/GameManager';
import { applyLookInput, CAMERA } from '../../game/CameraController';
import { CAMERA_RAY_FILTER } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';

const target = new THREE.Vector3();
const smoothTarget = new THREE.Vector3();
const dir = new THREE.Vector3();
const right = new THREE.Vector3();
const desiredPos = new THREE.Vector3();
const euler = new THREE.Euler(0, 0, 0, 'YXZ');

/**
 * Third-person orbit camera with collision (Rapier ray cast so the camera
 * never clips into buildings), scroll zoom, smooth follow and an optional
 * first-person mode.
 */
export function ThirdPersonCamera() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { world, rapier } = useRapier();
  const fov = useGameStore((s) => s.settings.fov);
  const collidedDist = useRef(cameraState.distance);
  const initialised = useRef(false);

  useEffect(() => {
    camera.fov = fov;
    camera.near = 0.08;
    camera.far = 1400;
    camera.updateProjectionMatrix();
  }, [camera, fov]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const st = useGameStore.getState();
    const firstPerson = st.cameraMode === 'first';
    if (!st.paused && !st.sign) applyLookInput(st.settings.mouseSensitivity, st.settings.invertY, firstPerson);

    const seated = playerState.anim === 'sit';
    target.copy(playerState.position);
    target.y += firstPerson ? (seated ? 1.18 : CAMERA.eyeHeight) : seated ? 1.15 : CAMERA.shoulderHeight;

    if (!initialised.current) {
      smoothTarget.copy(target);
      initialised.current = true;
    }
    // Smooth follow: tight on XZ, softer on Y so stair steps don't jolt the view
    const kxz = 1 - Math.exp(-CAMERA.followSharpness * dt);
    const ky = 1 - Math.exp(-10 * dt);
    smoothTarget.x += (target.x - smoothTarget.x) * kxz;
    smoothTarget.z += (target.z - smoothTarget.z) * kxz;
    smoothTarget.y += (target.y - smoothTarget.y) * ky;
    if (smoothTarget.distanceTo(target) > 6) smoothTarget.copy(target);

    if (firstPerson) {
      // eye slightly in front of the head centre
      const fwdX = -Math.sin(cameraState.yaw) * 0.12;
      const fwdZ = -Math.cos(cameraState.yaw) * 0.12;
      camera.position.set(smoothTarget.x + fwdX, smoothTarget.y, smoothTarget.z + fwdZ);
      euler.set(cameraState.pitch, cameraState.yaw, 0);
      camera.quaternion.setFromEuler(euler);
      return;
    }

    // Zoom smoothing
    cameraState.distance += (cameraState.targetDistance - cameraState.distance) * (1 - Math.exp(-CAMERA.zoomSharpness * dt));

    const cp = Math.cos(cameraState.pitch);
    dir.set(Math.sin(cameraState.yaw) * cp, -Math.sin(cameraState.pitch), Math.cos(cameraState.yaw) * cp).normalize();
    // Over-the-shoulder offset (scaled with distance so close-up stays centred)
    right.set(Math.cos(cameraState.yaw), 0, -Math.sin(cameraState.yaw));
    const shoulder = Math.min(0.45, cameraState.distance * 0.06);
    const origin = smoothTarget.clone().addScaledVector(right, shoulder);

    // Collision: ray cast from the pivot toward the desired camera position
    let maxDist = cameraState.distance;
    const ray = new rapier.Ray({ x: origin.x, y: origin.y, z: origin.z }, { x: dir.x, y: dir.y, z: dir.z });
    const hit = world.castRay(ray, maxDist + CAMERA.collisionPadding, true, rapier.QueryFilterFlags.EXCLUDE_SENSORS, CAMERA_RAY_FILTER);
    if (hit) {
      maxDist = Math.max(0.35, hit.timeOfImpact - CAMERA.collisionPadding);
    }
    // Snap in instantly when obstructed, ease back out when clear
    if (maxDist < collidedDist.current) collidedDist.current = maxDist;
    else collidedDist.current += (maxDist - collidedDist.current) * (1 - Math.exp(-5 * dt));

    desiredPos.copy(origin).addScaledVector(dir, collidedDist.current);
    camera.position.copy(desiredPos);
    camera.lookAt(origin.x, origin.y + 0.05, origin.z);
  });

  return null;
}
