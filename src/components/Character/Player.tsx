import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CapsuleCollider, RigidBody, useRapier, type RapierCollider, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { HumanModel } from './HumanModel';
import { useGameStore } from '../../store/gameStore';
import { cameraState, findNearestInteractable, playerState, SPAWN_POSITION } from '../../game/GameManager';
import { consumeInteract, consumeJump, getMoveIntent } from '../../game/input';
import { createMotor, postCollide, resolveAnim, stepMotor, angleDelta } from '../../game/PlayerController';
import { PLAYER_CAPSULE, PLAYER_COLLISION } from '../../game/PhysicsManager';

const KCC_OFFSET = 0.04;
const tmpVec = new THREE.Vector3();

export function Player() {
  const character = useGameStore((s) => s.character);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const { world, rapier } = useRapier();

  const bodyRef = useRef<RapierRigidBody>(null);
  const colliderRef = useRef<RapierCollider>(null);
  const visualRef = useRef<THREE.Group>(null);
  const motor = useRef(createMotor(playerState.facing));
  const controller = useRef<ReturnType<typeof world.createCharacterController> | null>(null);

  useEffect(() => {
    const c = world.createCharacterController(KCC_OFFSET);
    c.setUp({ x: 0, y: 1, z: 0 });
    c.enableAutostep(0.45, 0.16, false);
    c.enableSnapToGround(0.35);
    c.setMaxSlopeClimbAngle((52 * Math.PI) / 180);
    c.setMinSlopeSlideAngle((38 * Math.PI) / 180);
    c.setSlideEnabled(true);
    c.setApplyImpulsesToDynamicBodies(true);
    c.setCharacterMass(70);
    controller.current = c;
    return () => {
      world.removeCharacterController(c);
      controller.current = null;
    };
  }, [world]);

  useFrame((_, rawDt) => {
    const body = bodyRef.current;
    const collider = colliderRef.current;
    const kcc = controller.current;
    if (!body || !collider || !kcc) return;
    const dt = Math.min(rawDt, 1 / 20);
    const store = useGameStore.getState();
    const inOverlay = store.paused || Boolean(store.sign) || Boolean(store.dialogue) || store.inspectMode !== 'play';
    const enabled = playerState.controlsEnabled && !inOverlay;
    const m = motor.current;
    const firstPerson = store.cameraMode === 'first';

    playerState.emoteTimer = Math.max(0, playerState.emoteTimer - dt);

    // Teleport requests
    if (playerState.teleport) {
      const t = playerState.teleport;
      const ny = t.position.y + PLAYER_CAPSULE.centerOffset + 0.1;
      body.setTranslation({ x: t.position.x, y: ny, z: t.position.z }, true);
      body.setNextKinematicTranslation({ x: t.position.x, y: ny, z: t.position.z });
      if (t.facing !== undefined) {
        m.facing = t.facing;
        cameraState.yaw = t.facing;
      }
      m.velocity.set(0, 0, 0);
      playerState.teleport = null;
      playerState.seat = null;
      store.setSeated(false);
    }

    const jump = consumeJump();
    const interact = consumeInteract();

    // Dialogue advance with E
    if (store.dialogue) {
      if (interact) store.advanceDialogue();
      playerState.speed = 0;
      playerState.anim = 'talk';
      return;
    }

    // Seated state (with StandUp skeletal transition when rising!)
    if (playerState.seat) {
      const intent = getMoveIntent();
      if (enabled && (interact || jump || Math.hypot(intent.x, intent.y) > 0.3)) {
        playerState.seat = null;
        m.standUpTimer = 0.5;
        store.setSeated(false);
      } else {
        const seat = playerState.seat;
        playerState.position.copy(seat.position);
        playerState.facing = seat.facing;
        playerState.anim = 'sit';
        playerState.speed = 0;
        m.velocity.set(0, 0, 0);
        m.facing = seat.facing;
        if (visualRef.current) {
          visualRef.current.position.copy(seat.position);
          visualRef.current.rotation.y = seat.facing;
        }
        store.setPrompt('Press E to stand up');
        return;
      }
    }

    // Movement & Rapier KCC collision resolution
    const desired = stepMotor(m, dt, cameraState.yaw, enabled, enabled && jump, firstPerson);
    kcc.computeColliderMovement(collider, desired, rapier.QueryFilterFlags.EXCLUDE_SENSORS, PLAYER_COLLISION);
    const mv = kcc.computedMovement();
    const actual = tmpVec.set(mv.x, mv.y, mv.z);
    postCollide(m, kcc.computedGrounded(), actual, desired, dt);

    const cur = body.translation();
    let nx = cur.x + mv.x;
    let ny = cur.y + mv.y;
    let nz = cur.z + mv.z;

    if (ny < -25) {
      nx = SPAWN_POSITION.x;
      ny = SPAWN_POSITION.y + PLAYER_CAPSULE.centerOffset;
      nz = SPAWN_POSITION.z;
      m.velocity.set(0, 0, 0);
      body.setTranslation({ x: nx, y: ny, z: nz }, true);
    }
    body.setNextKinematicTranslation({ x: nx, y: ny, z: nz });

    const feetY = ny - PLAYER_CAPSULE.centerOffset - KCC_OFFSET;
    playerState.position.set(nx, feetY, nz);
    playerState.velocity.copy(m.velocity);
    playerState.speed = Math.hypot(m.velocity.x, m.velocity.z);
    playerState.grounded = m.grounded;
    playerState.facing = m.facing;
    playerState.turnRate = m.turnRate;
    playerState.anim = resolveAnim(m, Boolean(store.dialogue), playerState.emoteTimer, playerState.emoteKind);

    if (visualRef.current) {
      const v = visualRef.current.position;
      v.x = nx;
      v.z = nz;
      const targetVisY = feetY + 0.065;
      const stepK = 1 - Math.exp(-(m.grounded ? 25 : 60) * dt);
      v.y += (targetVisY - v.y) * stepK;
      if (Math.abs(targetVisY - v.y) > 1) v.y = targetVisY;
      visualRef.current.rotation.y += angleDelta(visualRef.current.rotation.y, m.facing);
    }

    const near = findNearestInteractable(playerState.position);
    store.setPrompt(near && enabled ? near.label : null);
    if (near && interact && enabled) near.onInteract();
  });

  const startY = playerState.position.y + PLAYER_CAPSULE.centerOffset + 0.1;
  return (
    <>
      <RigidBody
        ref={bodyRef}
        type="kinematicPosition"
        colliders={false}
        position={[playerState.position.x, startY, playerState.position.z]}
        enabledRotations={[false, false, false]}
        ccd
      >
        <CapsuleCollider
          ref={colliderRef}
          args={[PLAYER_CAPSULE.halfHeight, PLAYER_CAPSULE.radius]}
          collisionGroups={PLAYER_COLLISION}
        />
      </RigidBody>
      <group ref={visualRef} position={playerState.position.toArray()} rotation={[0, playerState.facing, 0]} visible={cameraMode !== 'first'}>
        <HumanModel config={character} driver="player" hideHead={cameraMode === 'first'} />
      </group>
    </>
  );
}
