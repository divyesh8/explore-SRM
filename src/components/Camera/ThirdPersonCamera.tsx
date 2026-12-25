import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useRapier } from '@react-three/rapier';
import * as THREE from 'three';
import { BUILDINGS } from '../../data/campusMap';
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
 * 3-Mode Camera Controller (Section 14):
 *  1. 'play'     — Third-person orbit with Rapier collision, scroll zoom & first-person mode
 *  2. 'ortho'    — Zero-distortion 12° telephoto nadir top-down campus map camera (True North = UP)
 *  3. 'building' — 360° Building Inspection Orbit Camera inspecting any of the 96 campus structures
 */
export function ThirdPersonCamera() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { world, rapier } = useRapier();
  const fov = useGameStore((s) => s.settings.fov);
  const inspectMode = useGameStore((s) => s.inspectMode);
  const inspectBuildingId = useGameStore((s) => s.inspectBuildingId);
  const collidedDist = useRef(cameraState.distance);
  const initialised = useRef(false);
  const orbitRef = useRef({ yaw: 0.65, pitch: 0.42, radius: 72 });

  useEffect(() => {
    if (inspectMode === 'ortho') {
      // Narrow 12° telephoto nadir view covers Potheri Station + 6-lane NH32 + full 1:1 SRM KTR campus
      camera.fov = 12;
      camera.near = 400;
      camera.far = 11500;
      camera.up.set(0, 0, -1); // True North (-Z) is UP on screen!
      camera.updateProjectionMatrix();
      cameraState.topDownHeight = 6800;
      cameraState.topDownCenter.set(-140, 55);
    } else if (inspectMode === 'building') {
      camera.fov = 45;
      camera.near = 0.25;
      camera.far = 3200;
      camera.up.set(0, 1, 0);
      camera.updateProjectionMatrix();
      const b = BUILDINGS.find((s) => s.id === inspectBuildingId) ?? BUILDINGS[0];
      const span = Math.max(b.width, b.depth, b.height * 1.15);
      orbitRef.current = {
        yaw: b.rotY + 0.52,
        pitch: 0.38,
        radius: Math.max(24, Math.min(180, span * 1.48)),
      };
    } else {
      camera.fov = fov;
      camera.near = 0.08;
      camera.far = 3000;
      camera.up.set(0, 1, 0);
      camera.updateProjectionMatrix();
    }
  }, [camera, fov, inspectMode, inspectBuildingId]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const st = useGameStore.getState();

    if (st.inspectMode === 'ortho') {
      // Pan top-down inspection view with WASD / arrows & zoom altitude with scroll wheel
      const panSpeed = cameraState.topDownHeight * 0.22 * (input.sprint ? 1.8 : 1.0);
      if (!st.paused) {
        if (input.forward) cameraState.topDownCenter.y -= panSpeed * dt;
        if (input.backward) cameraState.topDownCenter.y += panSpeed * dt;
        if (input.left) cameraState.topDownCenter.x -= panSpeed * dt;
        if (input.right) cameraState.topDownCenter.x += panSpeed * dt;
        if (input.zoomDelta !== 0) {
          cameraState.topDownHeight = Math.max(900, Math.min(9200, cameraState.topDownHeight + input.zoomDelta * 3.8));
          input.zoomDelta = 0;
        }
        input.lookDX = 0;
        input.lookDY = 0;
      }
      cameraState.topDownCenter.x = Math.max(-1220, Math.min(920, cameraState.topDownCenter.x));
      cameraState.topDownCenter.y = Math.max(-620, Math.min(700, cameraState.topDownCenter.y));
      camera.up.set(0, 0, -1);
      camera.position.set(cameraState.topDownCenter.x, cameraState.topDownHeight, cameraState.topDownCenter.y);
      camera.lookAt(cameraState.topDownCenter.x, 0, cameraState.topDownCenter.y);
      return;
    }

    if (st.inspectMode === 'building') {
      const b = BUILDINGS.find((s) => s.id === st.inspectBuildingId) ?? BUILDINGS[0];
      const orb = orbitRef.current;
      if (cameraState.buildingInspectPreset) {
        const span = Math.max(b.width, b.depth, b.height * 1.15);
        const baseR = Math.max(24, Math.min(185, span * 1.45));
        switch (cameraState.buildingInspectPreset) {
          case 'front':
            orb.yaw = b.rotY;
            orb.pitch = 0.22;
            orb.radius = baseR;
            break;
          case 'right':
            orb.yaw = b.rotY + Math.PI * 0.5;
            orb.pitch = 0.24;
            orb.radius = baseR;
            break;
          case 'rear':
            orb.yaw = b.rotY + Math.PI;
            orb.pitch = 0.24;
            orb.radius = baseR;
            break;
          case 'left':
            orb.yaw = b.rotY - Math.PI * 0.5;
            orb.pitch = 0.24;
            orb.radius = baseR;
            break;
          case 'elevated':
            orb.yaw = b.rotY + 0.58;
            orb.pitch = 0.62;
            orb.radius = baseR * 1.15;
            break;
          case 'top':
            orb.yaw = b.rotY;
            orb.pitch = 1.46;
            orb.radius = Math.max(46, span * 1.85);
            break;
        }
        cameraState.buildingInspectPreset = null;
      }
      if (!st.paused) {
        orb.yaw -= input.lookDX * 0.0045;
        orb.pitch = Math.max(0.06, Math.min(1.5, orb.pitch + input.lookDY * 0.004));
        input.lookDX = 0;
        input.lookDY = 0;
        if (input.left) orb.yaw -= 1.3 * dt;
        if (input.right) orb.yaw += 1.3 * dt;
        if (input.forward) orb.pitch = Math.min(1.5, orb.pitch + 0.9 * dt);
        if (input.backward) orb.pitch = Math.max(0.06, orb.pitch - 0.9 * dt);
        if (input.zoomDelta !== 0) {
          orb.radius = Math.max(14, Math.min(280, orb.radius + input.zoomDelta * 0.08));
          input.zoomDelta = 0;
        }
      }
      const cy = Math.max(3.5, b.height * 0.42);
      const cp = Math.cos(orb.pitch);
      const cx = b.position[0] + Math.sin(orb.yaw) * cp * orb.radius;
      const cz = b.position[2] + Math.cos(orb.yaw) * cp * orb.radius;
      const camY = cy + Math.sin(orb.pitch) * orb.radius;
      camera.up.set(0, 1, 0);
      camera.position.set(cx, camY, cz);
      camera.lookAt(b.position[0], cy, b.position[2]);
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
