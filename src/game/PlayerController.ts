import * as THREE from 'three';
import { getMoveIntent, input } from './input';
import type { AnimState } from './GameManager';

/** Movement tuning (metres, seconds) for campus exploration across 500m scale. */
export const MOVE = {
  walkSpeed: 3.6,
  runSpeed: 5.6,
  sprintSpeed: 8.2,
  groundAccel: 15,
  groundDecel: 17,
  airAccel: 4.0,
  gravity: -24,
  jumpVelocity: 7.8,
  terminalVelocity: -40,
  turnSpeed: 12,
  coyoteTime: 0.13,
  jumpBuffer: 0.15,
};

export interface MotorState {
  velocity: THREE.Vector3;
  grounded: boolean;
  wasGrounded: boolean;
  timeSinceGrounded: number;
  jumpBufferTimer: number;
  landTimer: number;
  standUpTimer: number;
  facing: number;
  turnRate: number;
  jumping: boolean;
  sprinting: boolean;
}

export function createMotor(facing = 0): MotorState {
  return {
    velocity: new THREE.Vector3(),
    grounded: true,
    wasGrounded: true,
    timeSinceGrounded: 0,
    jumpBufferTimer: 0,
    landTimer: 0,
    standUpTimer: 0,
    facing,
    turnRate: 0,
    jumping: false,
    sprinting: false,
  };
}

const tmpDir = new THREE.Vector3();

export function angleDelta(a: number, b: number) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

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
  m.sprinting = sprint && mag > 0.35;

  m.landTimer = Math.max(0, m.landTimer - dt);
  m.standUpTimer = Math.max(0, m.standUpTimer - dt);

  const sin = Math.sin(cameraYaw);
  const cos = Math.cos(cameraYaw);
  tmpDir.set(-sin * intent.y + cos * intent.x, 0, -cos * intent.y - sin * intent.x);
  if (tmpDir.lengthSq() > 1e-6) tmpDir.normalize();

  // Analog stick < 0.65 walks; full stick / WASD jogs smoothly; Shift sprints!
  const topSpeed = sprint ? MOVE.sprintSpeed : mag > 0.85 ? MOVE.walkSpeed : MOVE.walkSpeed;
  const maxSpeed = topSpeed * mag;
  const targetVX = tmpDir.x * maxSpeed;
  const targetVZ = tmpDir.z * maxSpeed;

  const accel = m.grounded ? (mag > 0.01 ? MOVE.groundAccel : MOVE.groundDecel) : MOVE.airAccel;
  const k = 1 - Math.exp(-accel * dt);
  m.velocity.x += (targetVX - m.velocity.x) * k;
  m.velocity.z += (targetVZ - m.velocity.z) * k;

  const prevFacing = m.facing;
  if (firstPerson) {
    m.facing = cameraYaw;
  } else if (mag > 0.05) {
    const targetFacing = Math.atan2(-tmpDir.x, -tmpDir.z);
    const turnK = 1 - Math.exp(-MOVE.turnSpeed * dt);
    m.facing += angleDelta(m.facing, targetFacing) * turnK;
  }
  m.turnRate = dt > 1e-4 ? Math.abs(angleDelta(prevFacing, m.facing)) / dt : 0;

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

  if (m.grounded && !m.jumping) {
    const moving = mag > 0.02 || Math.hypot(m.velocity.x, m.velocity.z) > 0.08;
    m.velocity.y = moving ? -1.5 : -0.02;
  } else {
    m.velocity.y = Math.max(MOVE.terminalVelocity, m.velocity.y + MOVE.gravity * dt);
  }

  return new THREE.Vector3(m.velocity.x * dt, m.velocity.y * dt, m.velocity.z * dt);
}

export function postCollide(m: MotorState, grounded: boolean, actual: THREE.Vector3, desired: THREE.Vector3, dt: number) {
  const impactVy = m.velocity.y;
  if (m.velocity.y > 0 && actual.y < desired.y * 0.5) m.velocity.y = 0;

  const climbingSlope = grounded && actual.y > 0.0005;
  if (dt > 0 && !climbingSlope) {
    const ax = actual.x / dt;
    const az = actual.z / dt;
    if (Math.abs(ax) < Math.abs(m.velocity.x)) m.velocity.x = ax;
    if (Math.abs(az) < Math.abs(m.velocity.z)) m.velocity.z = az;
  }

  const nowGrounded = grounded && !(m.jumping && m.velocity.y > 0);
  if (nowGrounded && !m.wasGrounded && impactVy < -5.5) {
    m.landTimer = 0.24;
  }
  if (nowGrounded && m.velocity.y <= 0) {
    m.jumping = false;
  }
  m.wasGrounded = nowGrounded;
  m.grounded = nowGrounded;
}

export function resolveAnim(m: MotorState, isTalking: boolean, emoteTimer: number, emoteKind: 'wave' | 'talk'): AnimState {
  if (m.standUpTimer > 0) return 'standup';
  if (!m.grounded && m.timeSinceGrounded > 0.08) return m.velocity.y > 0 ? 'jump' : 'fall';
  if (m.landTimer > 0) return 'land';

  const hs = Math.hypot(m.velocity.x, m.velocity.z);
  if (hs > MOVE.runSpeed + 0.6) return 'sprint';
  if (hs > MOVE.walkSpeed + 0.5) return 'run';
  if (hs > 0.24) return 'walk';
  if (m.turnRate > 2.2) return 'turn';
  if (isTalking) return 'talk';
  if (emoteTimer > 0) return emoteKind;
  return 'idle';
}
