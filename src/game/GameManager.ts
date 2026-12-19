import * as THREE from 'three';

/**
 * Mutable per-frame runtime state (kept outside React to guarantee 60 FPS).
 */
export type AnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'sprint'
  | 'jump'
  | 'fall'
  | 'land'
  | 'turn'
  | 'sit'
  | 'standup'
  | 'talk'
  | 'wave';

/** Spawn outside the Pink-and-White SRM Main Arch Gate (-470, 136) with Potheri Station (-532, 136) behind! */
export const SPAWN_POSITION = new THREE.Vector3(-490, 0.8, 136);
export const SPAWN_YAW = -Math.PI / 2; // Facing +X (East, straight through Pink Arch Gate)

export const playerState = {
  position: SPAWN_POSITION.clone(),
  velocity: new THREE.Vector3(),
  speed: 0,
  facing: SPAWN_YAW,
  turnRate: 0,
  grounded: true,
  anim: 'idle' as AnimState,
  emoteTimer: 0,
  emoteKind: 'wave' as 'wave' | 'talk',
  seat: null as null | { position: THREE.Vector3; facing: number },
  teleport: null as null | { position: THREE.Vector3; facing?: number },
  controlsEnabled: true,
};

export const cameraState = {
  yaw: SPAWN_YAW,
  pitch: -0.15,
  distance: 5.4,
  targetDistance: 5.4,
  minDistance: 1.7,
  maxDistance: 13.5,
};

export function triggerWaveEmote() {
  if (!playerState.seat && playerState.grounded) {
    playerState.emoteKind = 'wave';
    playerState.emoteTimer = 1.6;
  }
}

export function resetRuntimeState() {
  playerState.position.copy(SPAWN_POSITION);
  playerState.velocity.set(0, 0, 0);
  playerState.speed = 0;
  playerState.facing = SPAWN_YAW;
  playerState.turnRate = 0;
  playerState.grounded = true;
  playerState.anim = 'idle';
  playerState.emoteTimer = 0;
  playerState.seat = null;
  playerState.teleport = null;
  playerState.controlsEnabled = true;
  cameraState.yaw = SPAWN_YAW;
  cameraState.pitch = -0.15;
  cameraState.distance = cameraState.targetDistance = 5.4;
}

/* ------------------------------------------------------------------ */
/* Interactables registry                                              */
/* ------------------------------------------------------------------ */

export interface Interactable {
  id: string;
  position: THREE.Vector3;
  radius: number;
  label: string;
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
    if (dy > 2.8) continue;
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
