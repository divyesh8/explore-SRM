import { cameraState } from './GameManager';
import { input } from './input';

export const CAMERA = {
  pitchMin: -1.25,
  pitchMax: 0.75,
  fpPitchMin: -1.45,
  fpPitchMax: 1.4,
  baseSensitivity: 0.0024,
  touchSensitivity: 0.005,
  zoomStep: 0.0045,
  followSharpness: 18,
  zoomSharpness: 10,
  collisionPadding: 0.25,
  shoulderHeight: 1.55,
  eyeHeight: 1.62,
};

/** Applies accumulated look/zoom input to the camera state. */
export function applyLookInput(sensitivity: number, invertY: boolean, firstPerson: boolean) {
  const s = CAMERA.baseSensitivity * sensitivity;
  cameraState.yaw -= input.lookDX * s;
  cameraState.pitch -= input.lookDY * s * (invertY ? -1 : 1);
  input.lookDX = 0;
  input.lookDY = 0;

  const min = firstPerson ? CAMERA.fpPitchMin : CAMERA.pitchMin;
  const max = firstPerson ? CAMERA.fpPitchMax : CAMERA.pitchMax;
  cameraState.pitch = Math.max(min, Math.min(max, cameraState.pitch));
  // keep yaw bounded to avoid float drift
  if (cameraState.yaw > Math.PI * 4 || cameraState.yaw < -Math.PI * 4) cameraState.yaw %= Math.PI * 2;

  if (input.zoomDelta !== 0) {
    cameraState.targetDistance = Math.max(
      cameraState.minDistance,
      Math.min(cameraState.maxDistance, cameraState.targetDistance + input.zoomDelta * CAMERA.zoomStep),
    );
    input.zoomDelta = 0;
  }
}
