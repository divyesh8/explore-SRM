import { interactionGroups } from '@react-three/rapier';

/**
 * Collision groups.
 *  0 = static world, 1 = player, 2 = camera-transparent props (foliage etc.)
 */
export const GROUP_WORLD = 0;
export const GROUP_PLAYER = 1;
export const GROUP_SOFT = 2;

export const WORLD_COLLISION = interactionGroups(GROUP_WORLD, [GROUP_PLAYER, GROUP_WORLD]);
export const PLAYER_COLLISION = interactionGroups(GROUP_PLAYER, [GROUP_WORLD, GROUP_SOFT]);
/** Props the player bumps into but the camera ignores (thin poles, tree trunks). */
export const SOFT_COLLISION = interactionGroups(GROUP_SOFT, [GROUP_PLAYER]);
/** Filter used by the camera raycast — only hits solid world geometry. */
export const CAMERA_RAY_FILTER = interactionGroups(GROUP_PLAYER, [GROUP_WORLD]);

export const PLAYER_CAPSULE = {
  radius: 0.32,
  halfHeight: 0.56,
  get centerOffset() {
    return this.halfHeight + this.radius; // capsule centre above feet
  },
};
