/**
 * Central input state. Keyboard, mouse and touch handlers write here;
 * the PlayerController / CameraController read from it every frame.
 * Kept outside React so input never causes re-renders.
 */
export const input = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  sprint: false,
  /** Analog stick from mobile joystick, x = right, y = forward. Range -1..1 */
  stick: { x: 0, y: 0 },
  /** Accumulated look delta in pixels since last frame. */
  lookDX: 0,
  lookDY: 0,
  /** Accumulated zoom delta (wheel / pinch). */
  zoomDelta: 0,
  /** Edge-triggered actions (consumed by the game loop). */
  jumpQueued: false,
  interactQueued: false,
  /** Mobile sprint toggle. */
  mobileSprint: false,
};

export function consumeJump() {
  const j = input.jumpQueued;
  input.jumpQueued = false;
  return j;
}

export function consumeInteract() {
  const i = input.interactQueued;
  input.interactQueued = false;
  return i;
}

export function resetInput() {
  input.forward = input.backward = input.left = input.right = input.sprint = false;
  input.stick.x = input.stick.y = 0;
  input.lookDX = input.lookDY = input.zoomDelta = 0;
  input.jumpQueued = input.interactQueued = false;
  input.mobileSprint = false;
}

/** Returns movement intent in local space (x = right, y = forward), length <= 1. */
export function getMoveIntent(): { x: number; y: number } {
  let x = (input.right ? 1 : 0) - (input.left ? 1 : 0) + input.stick.x;
  let y = (input.forward ? 1 : 0) - (input.backward ? 1 : 0) + input.stick.y;
  const len = Math.hypot(x, y);
  if (len > 1) {
    x /= len;
    y /= len;
  }
  return { x, y };
}

export const isTouchDevice = () =>
  typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
