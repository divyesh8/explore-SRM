import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import { applyLookInput, CAMERA } from '../../game/CameraController';
import { cameraState, playerState } from '../../game/GameManager';
import { input } from '../../game/input';
import { CAMERA_RAY_FILTER } from '../../game/PhysicsManager';
import { useGameStore } from '../../store/gameStore';

const target = new THREE.Vector3();
const smoothTarget = new THREE.Vector3();
const dir = new THREE.Vector3();
const right = new THREE.Vector3();
const desiredPos = new THREE.Vector3();
const euler = new THREE.Euler(0, 0, 0, 'YXZ');

/**
 * Third-person orbit camera with Rapier collision, scroll zoom, first-person mode,
 * AND Phase 9 Top-Down Nadir Inspection Camera (narrow 14° telephoto FOV looking straight down -Y
 * with True North = UP so the entire SRM KTR layout can be inspected without perspective distortion).
 */
export function ThirdPersonCamera() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { world, rapier } = useRapier();
  const fov = useGameStore((s) => s.settings.fov);
  const topDownCamera = useGameStore((s) => s.topDownCamera);
  const collidedDist = useRef(cameraState.distance);
  const initialised = useRef(false);

  useEffect(() => {
    if (topDownCamera) {
      // Narrow 14° FOV nadir view eliminates perspective distortion; near=250 guarantees crisp 24-bit Z precision on all roads!
      camera.fov = 14;
      camera.near = 250;
      camera.far = 5500;
      camera.up.set(0, 0, -1); // True North (-Z) is UP on screen!
      camera.updateProjectionMatrix();
      cameraState.topDownHeight = 3550;
      cameraState.topDownCenter.set(-30, 35);
    } else {
      camera.fov = fov;
      camera.near = 0.08;
      camera.far = 1600;
      camera.up.set(0, 1, 0);
      camera.updateProjectionMatrix();
    }
  }, [camera, fov, topDownCamera]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const st = useGameStore.getState();

    if (st.topDownCamera) {
      // Pan top-down inspection view with WASD / arrows & zoom altitude with scroll wheel
      const panSpeed = (cameraState.topDownHeight * 0.22) * (input.sprint ? 1.8 : 1.0);
      if (!st.paused) {
        if (input.forward) cameraState.topDownCenter.y -= panSpeed * dt;
        if (input.backward) cameraState.topDownCenter.y += panSpeed * dt;
        if (input.left) cameraState.topDownCenter.x -= panSpeed * dt;
        if (input.right) cameraState.topDownCenter.x += panSpeed * dt;
        if (input.zoomDelta !== 0) {
          cameraState.topDownHeight = Math.max(700, Math.min(4600, cameraState.topDownHeight + input.zoomDelta * 2.2));
          input.zoomDelta = 0;
        }
        input.lookDX = 0;
        input.lookDY = 0;
      }
      cameraState.topDownCenter.x = Math.max(-540, Math.min(480, cameraState.topDownCenter.x));
      cameraState.topDownCenter.y = Math.max(-340, Math.min(400, cameraState.topDownCenter.y));
      camera.up.set(0, 0, -1);
      camera.position.set(cameraState.topDownCenter.x, cameraState.topDownHeight, cameraState.topDownCenter.y);
      camera.lookAt(cameraState.topDownCenter.x, 0, cameraState.topDownCenter.y);
      return;
    }

    const firstPerson = st.cameraMode === 'first';
    if (!st.paused && !st.sign && !st.dialogue) {
      applyLookInput(st.settings.mouseSensitivity, st.settings.invertY, firstPerson);
    }

    const seated = playerState.anim === 'sit';
    target.copy(playerState.position);
    target.y += firstPerson ? (seated ? 1.18 : CAMERA.eyeHeight) : seated ? 1.15 : CAMERA.shoulderHeight;

    if (!initialised.current) {
      smoothTarget.copy(target);
      initialised.current = true;
    }
    const kxz = 1 - Math.exp(-CAMERA.followSharpness * dt);
    const ky = 1 - Math.exp(-10 * dt);
    smoothTarget.x += (target.x - smoothTarget.x) * kxz;
    smoothTarget.z += (target.z - smoothTarget.z) * kxz;
    smoothTarget.y += (target.y - smoothTarget.y) * ky;
    if (smoothTarget.distanceTo(target) > 6) smoothTarget.copy(target);

    if (firstPerson) {
      const fwdX = -Math.sin(cameraState.yaw) * 0.12;
      const fwdZ = -Math.cos(cameraState.yaw) * 0.12;
      camera.position.set(smoothTarget.x + fwdX, smoothTarget.y, smoothTarget.z + fwdZ);
      euler.set(cameraState.pitch, cameraState.yaw, 0);
      camera.quaternion.setFromEuler(euler);
      return;
    }

    cameraState.distance += (cameraState.targetDistance - cameraState.distance) * (1 - Math.exp(-CAMERA.zoomSharpness * dt));

    const cp = Math.cos(cameraState.pitch);
    dir.set(Math.sin(cameraState.yaw) * cp, -Math.sin(cameraState.pitch), Math.cos(cameraState.yaw) * cp).normalize();
    right.set(Math.cos(cameraState.yaw), 0, -Math.sin(cameraState.yaw));
    const shoulder = Math.min(0.45, cameraState.distance * 0.06);
    const origin = smoothTarget.clone().addScaledVector(right, shoulder);

    let maxDist = cameraState.distance;
    const ray = new rapier.Ray({ x: origin.x, y: origin.y, z: origin.z }, { x: dir.x, y: dir.y, z: dir.z });
    const hit = world.castRay(ray, maxDist + CAMERA.collisionPadding, true, rapier.QueryFilterFlags.EXCLUDE_SENSORS, CAMERA_RAY_FILTER);
    if (hit) {
      maxDist = Math.max(0.35, hit.timeOfImpact - CAMERA.collisionPadding);
    }
    if (maxDist < collidedDist.current) collidedDist.current = maxDist;
    else collidedDist.current += (maxDist - collidedDist.current) * (1 - Math.exp(-5 * dt));

    desiredPos.copy(origin).addScaledVector(dir, collidedDist.current);
    camera.position.copy(desiredPos);
    camera.lookAt(origin.x, origin.y + 0.05, origin.z);
  });

  return null;
}
