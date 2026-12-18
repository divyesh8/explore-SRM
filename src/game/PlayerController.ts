import * as THREE from 'three';
import { getMoveIntent, input } from './input';
import type { AnimState } from './GameManager';

/** Movement tuning (metres, seconds). */
export const MOVE = {
  walkSpeed: 3.2,
  runSpeed: 6.6,
  groundAccel: 14,
  groundDecel: 16,
  airAccel: 3.5,
  gravity: -24,
  jumpVelocity: 7.6,
  terminalVelocity: -40,
  turnSpeed: 12, // rad/s style smoothing
  coyoteTime: 0.12,
  jumpBuffer: 0.15,
};

export interface MotorState {
  velocity: THREE.Vector3;
  grounded: boolean;
  timeSinceGrounded: number;
  jumpBufferTimer: number;
  facing: number;
  jumping: boolean;
}

export function createMotor(facing = 0): MotorState {
  return {
    velocity: new THREE.Vector3(),
    grounded: true,
    timeSinceGrounded: 0,
    jumpBufferTimer: 0,
    facing,
    jumping: false,
  };
}

const tmpDir = new THREE.Vector3();

/** Shortest signed angle difference a -> b. */
export function angleDelta(a: number, b: number) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Advances the movement model. Returns the desired translation for this frame
 * (to be resolved against collisions by Rapier's character controller).
 *
 * @param cameraYaw yaw of the camera; movement is camera-relative
 * @param firstPerson in first-person the body always faces the camera direction
 */
export function stepMotor(
  m: MotorState,
  dt: number,
  cameraYaw: number,
  enabled: boolean,
  jumpPressed: boolean,
  firstPerson: boolean,
): THREE.Vector3 {
  const intent = enabled ? getMoveIntent() : { x: 0, y: 0 };
  const sprint = enabled && (input.sprint || input.mobileSprint);
  const mag = Math.min(1, Math.hypot(intent.x, intent.y));

  // Camera-relative direction. Yaw 0 looks toward -Z.
  const sin = Math.sin(cameraYaw);
  const cos = Math.cos(cameraYaw);
  // forward = (-sin, 0, -cos), right = (cos, 0, -sin)
  tmpDir.set(-sin * intent.y + cos * intent.x, 0, -cos * intent.y - sin * intent.x);
  if (tmpDir.lengthSq() > 1e-6) tmpDir.normalize();

  const maxSpeed = (sprint ? MOVE.runSpeed : MOVE.walkSpeed) * mag;
  const targetVX = tmpDir.x * maxSpeed;
  const targetVZ = tmpDir.z * maxSpeed;

  // Smooth acceleration / deceleration
  const accel = m.grounded ? (mag > 0.01 ? MOVE.groundAccel : MOVE.groundDecel) : MOVE.airAccel;
  const k = 1 - Math.exp(-accel * dt);
  m.velocity.x += (targetVX - m.velocity.x) * k;
  m.velocity.z += (targetVZ - m.velocity.z) * k;

  // Facing
  if (firstPerson) {
    m.facing = cameraYaw;
  } else if (mag > 0.05) {
    const targetFacing = Math.atan2(-tmpDir.x, -tmpDir.z);
    const turnK = 1 - Math.exp(-MOVE.turnSpeed * dt);
    m.facing += angleDelta(m.facing, targetFacing) * turnK;
  }

  // Jumping with coyote time + input buffering
  if (jumpPressed) m.jumpBufferTimer = MOVE.jumpBuffer;
  else m.jumpBufferTimer = Math.max(0, m.jumpBufferTimer - dt);

  if (m.grounded) m.timeSinceGrounded = 0;
  else m.timeSinceGrounded += dt;

  if (m.jumpBufferTimer > 0 && m.timeSinceGrounded < MOVE.coyoteTime && !m.jumping) {
    m.velocity.y = MOVE.jumpVelocity;
    m.jumpBufferTimer = 0;
    m.jumping = true;
    m.grounded = false;
    m.timeSinceGrounded = MOVE.coyoteTime;
  }

  // Gravity
  if (m.grounded && !m.jumping) {
    m.velocity.y = -2; // small stick-to-ground force
  } else {
    m.velocity.y = Math.max(MOVE.terminalVelocity, m.velocity.y + MOVE.gravity * dt);
  }

  return new THREE.Vector3(m.velocity.x * dt, m.velocity.y * dt, m.velocity.z * dt);
}

/** Called after the physics controller resolves movement. */
export function postCollide(m: MotorState, grounded: boolean, actual: THREE.Vector3, desired: THREE.Vector3, dt: number) {
  // Hit ceiling → kill upward velocity
  if (m.velocity.y > 0 && actual.y < desired.y * 0.5) m.velocity.y = 0;
  // Wall slide: reduce horizontal velocity to what actually happened
  if (dt > 0) {
    const ax = actual.x / dt;
    const az = actual.z / dt;
    if (Math.abs(ax) < Math.abs(m.velocity.x)) m.velocity.x = ax;
    if (Math.abs(az) < Math.abs(m.velocity.z)) m.velocity.z = az;
  }
  if (grounded && m.velocity.y <= 0) {
    m.jumping = false;
  }
  m.grounded = grounded && !(m.jumping && m.velocity.y > 0);
}

export function resolveAnim(m: MotorState): AnimState {
  const hs = Math.hypot(m.velocity.x, m.velocity.z);
  if (!m.grounded && m.timeSinceGrounded > 0.08) return m.velocity.y > 0 ? 'jump' : 'fall';
  if (hs > MOVE.walkSpeed + 0.6) return 'run';
  if (hs > 0.25) return 'walk';
  return 'idle';
}
