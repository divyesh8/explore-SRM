import * as THREE from 'three';

/**
 * Mutable runtime state shared between game systems (player, camera, HUD,
 * minimap, interactions). Lives outside React state on purpose: it changes
 * every frame and must never trigger React renders.
 */
export type AnimState = 'idle' | 'walk' | 'run' | 'jump' | 'fall' | 'sit';

export const SPAWN_POSITION = new THREE.Vector3(0, 1.2, 128);
export const SPAWN_YAW = 0; // facing -Z (north, into campus)

export const playerState = {
  position: SPAWN_POSITION.clone(),
  velocity: new THREE.Vector3(),
  /** Horizontal speed in m/s (for animation blending). */
  speed: 0,
  /** Direction the character model faces (radians, 0 = -Z). */
  facing: SPAWN_YAW,
  grounded: true,
  anim: 'idle' as AnimState,
  /** Seat target when sitting. */
  seat: null as null | { position: THREE.Vector3; facing: number },
  /** Teleport request handled by the player controller next frame. */
  teleport: null as null | { position: THREE.Vector3; facing?: number },
  /** Set false while the game is paused / UI open. */
  controlsEnabled: true,
};

export const cameraState = {
  yaw: SPAWN_YAW,
  pitch: -0.18,
  distance: 5.5,
  targetDistance: 5.5,
  minDistance: 1.8,
  maxDistance: 12,
};

export function resetRuntimeState() {
  playerState.position.copy(SPAWN_POSITION);
  playerState.velocity.set(0, 0, 0);
  playerState.speed = 0;
  playerState.facing = SPAWN_YAW;
  playerState.grounded = true;
  playerState.anim = 'idle';
  playerState.seat = null;
  playerState.teleport = null;
  playerState.controlsEnabled = true;
  cameraState.yaw = SPAWN_YAW;
  cameraState.pitch = -0.18;
  cameraState.distance = cameraState.targetDistance = 5.5;
}

/* ------------------------------------------------------------------ */
/* Interactables registry                                              */
/* ------------------------------------------------------------------ */

export interface Interactable {
  id: string;
  position: THREE.Vector3;
  radius: number;
  label: string;
  /** Optional: only interactable when the player is roughly facing it. */
  onInteract: () => void;
  enabled?: () => boolean;
}

const interactables = new Map<string, Interactable>();

export function registerInteractable(i: Interactable) {
  interactables.set(i.id, i);
  return () => {
    interactables.delete(i.id);
  };
}

export function findNearestInteractable(pos: THREE.Vector3): Interactable | null {
  let best: Interactable | null = null;
  let bestD = Infinity;
  for (const i of interactables.values()) {
    if (i.enabled && !i.enabled()) continue;
    const dx = i.position.x - pos.x;
    const dz = i.position.z - pos.z;
    const dy = Math.abs(i.position.y - pos.y);
    if (dy > 2.2) continue;
    const d = Math.hypot(dx, dz);
    if (d < i.radius && d < bestD) {
      best = i;
      bestD = d;
    }
  }
  return best;
}

if (typeof window !== 'undefined' && import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__SRM_DEBUG__ = {
    playerState,
    cameraState,
  };
}
