import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { CharacterConfig } from '../../store/gameStore';
import { playerState, type AnimState } from '../../game/GameManager';

/**
 * Procedurally built, procedurally animated human character.
 * Smooth capsule/lathe anatomy (no blocky limbs) with a joint hierarchy:
 * hips → spine → chest → neck → head ; shoulders → elbows → hands ;
 * hip joints → knees → ankles. Faces -Z, feet at y = 0.
 *
 * Phase 4 can replace this with a rigged GLB (Mixamo/Blender) while keeping
 * the same AnimState interface.
 */

interface Props {
  config: CharacterConfig;
  /** 'player' reads animation from playerState, 'preview' runs a showcase loop. */
  driver?: 'player' | 'preview';
  previewAnim?: AnimState;
  /** Hide head in first-person so it doesn't block the camera. */
  hideHead?: boolean;
}

interface Proportions {
  hipY: number;
  thigh: number;
  shin: number;
  ankle: number;
  torso: number;
  neck: number;
  headR: number;
  shoulderX: number;
  hipX: number;
  upperArm: number;
  forearm: number;
  thighR: number;
  shinR: number;
  armR: number;
  forearmR: number;
  torsoProfile: [number, number][]; // [radius, height fraction]
  depth: number;
}

const MALE: Proportions = {
  hipY: 0.93, thigh: 0.45, shin: 0.41, ankle: 0.07, torso: 0.53, neck: 0.07, headR: 0.108,
  shoulderX: 0.205, hipX: 0.095, upperArm: 0.29, forearm: 0.26,
  thighR: 0.078, shinR: 0.058, armR: 0.05, forearmR: 0.042,
  torsoProfile: [[0.0, 0], [0.165, 0.02], [0.17, 0.12], [0.152, 0.32], [0.175, 0.62], [0.19, 0.8], [0.17, 0.92], [0.09, 0.99], [0.05, 1]],
  depth: 0.62,
};

const FEMALE: Proportions = {
  hipY: 0.88, thigh: 0.43, shin: 0.385, ankle: 0.065, torso: 0.49, neck: 0.075, headR: 0.102,
  shoulderX: 0.178, hipX: 0.098, upperArm: 0.27, forearm: 0.24,
  thighR: 0.077, shinR: 0.053, armR: 0.042, forearmR: 0.036,
  torsoProfile: [[0.0, 0], [0.175, 0.02], [0.18, 0.14], [0.13, 0.38], [0.15, 0.62], [0.16, 0.76], [0.148, 0.9], [0.08, 0.99], [0.045, 1]],
  depth: 0.64,
};

interface Pose {
  hipsY: number; hipsYaw: number; spineX: number; spineYaw: number; headX: number;
  lThigh: number; rThigh: number; lKnee: number; rKnee: number; lAnkle: number; rAnkle: number;
  lThighZ: number; rThighZ: number;
  lArm: number; rArm: number; lArmZ: number; rArmZ: number; lElbow: number; rElbow: number;
}

const zeroPose = (): Pose => ({
  hipsY: 0, hipsYaw: 0, spineX: 0, spineYaw: 0, headX: 0,
  lThigh: 0, rThigh: 0, lKnee: 0, rKnee: 0, lAnkle: 0, rAnkle: 0, lThighZ: 0, rThighZ: 0,
  lArm: 0, rArm: 0, lArmZ: 0, rArmZ: 0, lElbow: 0.15, rElbow: 0.15,
});

function capsule(r: number, len: number) {
  return new THREE.CapsuleGeometry(r, Math.max(0.01, len - r * 1.2), 6, 14);
}

export function HumanModel({ config, driver = 'player', previewAnim = 'idle', hideHead = false }: Props) {
  const P = config.gender === 'female' ? FEMALE : MALE;

  const mats = useMemo(() => {
    const skin = new THREE.MeshStandardMaterial({ color: config.skin, roughness: 0.62 });
    const shirt = new THREE.MeshStandardMaterial({ color: config.shirtColor, roughness: 0.92 });
    const pants = new THREE.MeshStandardMaterial({ color: config.pantsColor, roughness: 0.88 });
    const shoe = new THREE.MeshStandardMaterial({ color: config.shoeColor, roughness: 0.55 });
    const sole = new THREE.MeshStandardMaterial({ color: '#e9e6df', roughness: 0.7 });
    const hair = new THREE.MeshStandardMaterial({ color: config.hairColor, roughness: 0.55 });
    const eyeWhite = new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.3 });
    const iris = new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: 0.2 });
    const lip = new THREE.MeshStandardMaterial({ color: new THREE.Color(config.skin).multiplyScalar(0.72), roughness: 0.5 });
    const trim = new THREE.MeshStandardMaterial({ color: new THREE.Color(config.shirtColor).multiplyScalar(0.75), roughness: 0.9 });
    return { skin, shirt, pants, shoe, sole, hair, eyeWhite, iris, lip, trim };
  }, [config]);

  const geo = useMemo(() => {
    const profile = P.torsoProfile.map(([r, f]) => new THREE.Vector2(r, f * P.torso));
    const torso = new THREE.LatheGeometry(profile, 20);
    const hemProfile = [
      new THREE.Vector2(0.17, 0.08),
      new THREE.Vector2(0.185, -0.1),
      new THREE.Vector2(0.215, -0.32),
      new THREE.Vector2(0.235, -0.42),
    ];
    const kurtaHem = new THREE.LatheGeometry(hemProfile, 20);
    return {
      torso,
      kurtaHem,
      pelvis: new THREE.SphereGeometry(1, 16, 12),
      thigh: capsule(P.thighR, P.thigh),
      shin: capsule(P.shinR, P.shin),
      upperArm: capsule(P.armR, P.upperArm),
      sleeve: capsule(P.armR * 1.25, P.upperArm * 0.55),
      forearm: capsule(P.forearmR, P.forearm),
      hand: new THREE.SphereGeometry(1, 12, 10),
      neck: new THREE.CylinderGeometry(P.headR * 0.42, P.headR * 0.5, P.neck + 0.06, 12),
      head: new THREE.SphereGeometry(P.headR, 24, 18),
      sphere: new THREE.SphereGeometry(1, 12, 10),
      shoe: new THREE.CapsuleGeometry(0.048, 0.15, 4, 10),
      sole: new THREE.BoxGeometry(0.1, 0.022, 0.25),
      hairCap: (thetaLen: number) => new THREE.SphereGeometry(P.headR * 1.09, 24, 14, 0, Math.PI * 2, 0, thetaLen),
      collar: new THREE.TorusGeometry(P.headR * 0.55, 0.018, 6, 16),
      box: new THREE.BoxGeometry(1, 1, 1),
    };
  }, [P]);

  const r = {
    root: useRef<THREE.Group>(null),
    hips: useRef<THREE.Group>(null),
    spine: useRef<THREE.Group>(null),
    head: useRef<THREE.Group>(null),
    lShoulder: useRef<THREE.Group>(null),
    rShoulder: useRef<THREE.Group>(null),
    lElbow: useRef<THREE.Group>(null),
    rElbow: useRef<THREE.Group>(null),
    lHip: useRef<THREE.Group>(null),
    rHip: useRef<THREE.Group>(null),
    lKnee: useRef<THREE.Group>(null),
    rKnee: useRef<THREE.Group>(null),
    lAnkle: useRef<THREE.Group>(null),
    rAnkle: useRef<THREE.Group>(null),
  };

  const anim = useRef({ phase: 0, t: 0, pose: zeroPose(), target: zeroPose() });

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const a = anim.current;
    a.t += dt;
    let state: AnimState;
    let speed: number;
    if (driver === 'player') {
      state = playerState.anim;
      speed = playerState.speed;
    } else {
      state = previewAnim;
      speed = previewAnim === 'walk' ? 2.4 : previewAnim === 'run' ? 6 : 0;
    }

    const T = a.target;
    Object.assign(T, zeroPose());
    const breathe = Math.sin(a.t * 1.6);

    if (state === 'walk' || state === 'run') {
      const run = state === 'run' ? 1 : 0;
      const stride = run ? 2.7 : 1.75;
      a.phase += ((Math.PI * 2 * Math.max(speed, 0.8)) / stride) * dt;
      const s = Math.sin(a.phase);
      const c = Math.cos(a.phase);
      const legAmp = run ? 0.85 : 0.5;
      const kneeAmp = run ? 1.45 : 0.85;
      T.lThigh = s * legAmp + run * 0.15;
      T.rThigh = -s * legAmp + run * 0.15;
      T.lKnee = -(Math.max(0, c) * kneeAmp + 0.06 + run * 0.25);
      T.rKnee = -(Math.max(0, -c) * kneeAmp + 0.06 + run * 0.25);
      T.lAnkle = -T.lThigh * 0.4 - T.lKnee * 0.55;
      T.rAnkle = -T.rThigh * 0.4 - T.rKnee * 0.55;
      const armAmp = run ? 0.9 : 0.45;
      T.lArm = -s * armAmp;
      T.rArm = s * armAmp;
      T.lElbow = run ? 1.35 : 0.3 + Math.max(0, -s) * 0.3;
      T.rElbow = run ? 1.35 : 0.3 + Math.max(0, s) * 0.3;
      T.lArmZ = 0.08;
      T.rArmZ = -0.08;
      const bob = run ? 0.055 : 0.03;
      T.hipsY = -bob * (0.5 + 0.5 * Math.cos(a.phase * 2)) - run * 0.04;
      T.hipsYaw = s * (run ? 0.12 : 0.08);
      T.spineYaw = -s * (run ? 0.18 : 0.1);
      T.spineX = run ? -0.22 : -0.04;
      T.headX = run ? 0.15 : 0.02;
    } else if (state === 'jump' || state === 'fall') {
      const up = state === 'jump';
      T.lThigh = up ? 0.75 : 0.3;
      T.rThigh = up ? 0.1 : -0.1;
      T.lKnee = up ? -1.2 : -0.5;
      T.rKnee = up ? -0.45 : -0.35;
      T.lAnkle = 0.3;
      T.rAnkle = 0.2;
      T.lArm = up ? 0.5 : 0.2;
      T.rArm = up ? -0.3 : 0.2;
      T.lArmZ = up ? 0.35 : 0.9;
      T.rArmZ = up ? -0.35 : -0.9;
      T.lElbow = 0.6;
      T.rElbow = 0.6;
      T.spineX = up ? -0.1 : 0.05;
      a.phase = 0;
    } else if (state === 'sit') {
      T.hipsY = -(P.hipY - 0.47);
      T.lThigh = T.rThigh = 1.5;
      T.lKnee = T.rKnee = -1.45;
      T.lAnkle = T.rAnkle = -0.05;
      T.lThighZ = 0.06;
      T.rThighZ = -0.06;
      T.lArm = T.rArm = 0.45;
      T.lElbow = T.rElbow = 0.75;
      T.lArmZ = 0.12;
      T.rArmZ = -0.12;
      T.spineX = 0.04 + breathe * 0.01;
      T.headX = 0.05;
    } else {
      // idle: breathing + subtle weight shift
      const sway = Math.sin(a.t * 0.7);
      T.spineX = breathe * 0.015;
      T.hipsY = breathe * 0.004;
      T.hipsYaw = sway * 0.03;
      T.lArm = 0.04 + breathe * 0.02;
      T.rArm = 0.04 - breathe * 0.02;
      T.lArmZ = 0.07;
      T.rArmZ = -0.07;
      T.lElbow = T.rElbow = 0.18;
      T.lThigh = 0.02;
      T.rThigh = -0.02;
      T.lKnee = -0.04;
      T.rKnee = -0.06;
      T.headX = Math.sin(a.t * 0.4) * 0.03;
      a.phase = 0;
    }

    // Blend current pose toward target for smooth transitions
    const k = 1 - Math.exp(-(state === 'walk' || state === 'run' ? 22 : 10) * dt);
    const Pz = a.pose;
    (Object.keys(T) as (keyof Pose)[]).forEach((key) => {
      Pz[key] += (T[key] - Pz[key]) * k;
    });

    const g = r;
    if (!g.hips.current) return;
    g.hips.current.position.y = P.hipY + Pz.hipsY;
    g.hips.current.rotation.y = Pz.hipsYaw;
    g.spine.current!.rotation.set(Pz.spineX, Pz.spineYaw, 0);
    g.head.current!.rotation.x = Pz.headX;
    g.lHip.current!.rotation.set(Pz.lThigh, 0, Pz.lThighZ);
    g.rHip.current!.rotation.set(Pz.rThigh, 0, Pz.rThighZ);
    g.lKnee.current!.rotation.x = Pz.lKnee;
    g.rKnee.current!.rotation.x = Pz.rKnee;
    g.lAnkle.current!.rotation.x = Pz.lAnkle;
    g.rAnkle.current!.rotation.x = Pz.rAnkle;
    g.lShoulder.current!.rotation.set(Pz.lArm, 0, Pz.lArmZ);
    g.rShoulder.current!.rotation.set(Pz.rArm, 0, Pz.rArmZ);
    g.lElbow.current!.rotation.x = Pz.lElbow;
    g.rElbow.current!.rotation.x = Pz.rElbow;
  });

  const fullSleeve = config.shirtStyle === 'hoodie' || config.shirtStyle === 'kurta';
  const H = P.headR;

  const Leg = (side: 1 | -1) => (
    <group ref={side === 1 ? r.lHip : r.rHip} position={[-side * P.hipX, -0.02, 0]}>
      <mesh geometry={geo.thigh} material={mats.pants} position={[0, -P.thigh / 2, 0]} castShadow />
      <group ref={side === 1 ? r.lKnee : r.rKnee} position={[0, -P.thigh, 0]}>
        <mesh geometry={geo.shin} material={mats.pants} position={[0, -P.shin / 2, 0]} castShadow />
        <group ref={side === 1 ? r.lAnkle : r.rAnkle} position={[0, -P.shin, 0]}>
          <mesh geometry={geo.shoe} material={mats.shoe} position={[0, -P.ankle + 0.05, -0.045]} rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 1, 0.95]} castShadow />
          <mesh geometry={geo.sole} material={mats.sole} position={[0, -P.ankle + 0.011, -0.045]} castShadow />
        </group>
      </group>
    </group>
  );

  const Arm = (side: 1 | -1) => (
    <group ref={side === 1 ? r.lShoulder : r.rShoulder} position={[-side * P.shoulderX, P.torso * 0.9, 0]}>
      <mesh geometry={geo.upperArm} material={fullSleeve ? mats.shirt : mats.skin} position={[0, -P.upperArm / 2, 0]} castShadow />
      <mesh geometry={geo.sleeve} material={mats.shirt} position={[0, -P.upperArm * 0.25, 0]} castShadow />
      <group ref={side === 1 ? r.lElbow : r.rElbow} position={[0, -P.upperArm, 0]}>
        <mesh geometry={geo.forearm} material={config.shirtStyle === 'hoodie' ? mats.shirt : mats.skin} position={[0, -P.forearm / 2, 0]} castShadow />
        {config.shirtStyle === 'kurta' && (
          <mesh geometry={geo.sleeve} material={mats.shirt} position={[0, -P.forearm * 0.2, 0]} scale={[0.95, 0.6, 0.95]} castShadow />
        )}
        <mesh geometry={geo.hand} material={mats.skin} position={[0, -P.forearm - 0.045, -0.005]} scale={[0.038, 0.06, 0.026]} castShadow />
      </group>
    </group>
  );

  return (
    <group ref={r.root}>
      <group ref={r.hips} position={[0, P.hipY, 0]}>
        {/* pelvis */}
        <mesh geometry={geo.pelvis} material={mats.pants} scale={[P.hipX + 0.085, 0.11, 0.115]} position={[0, 0.01, 0]} castShadow />
        {Leg(1)}
        {Leg(-1)}

        <group ref={r.spine} position={[0, 0.02, 0]}>
          {/* torso */}
          <mesh geometry={geo.torso} material={mats.shirt} scale={[1, 1, P.depth]} castShadow />
          {/* belt line */}
          {config.shirtStyle !== 'kurta' && config.shirtStyle !== 'hoodie' && (
            <mesh geometry={geo.sphere} material={mats.trim} scale={[P.hipX + 0.072, 0.02, 0.105]} position={[0, 0.02, 0]} />
          )}
          {config.shirtStyle === 'kurta' && <mesh geometry={geo.kurtaHem} material={mats.shirt} scale={[1, 1, P.depth * 1.05]} castShadow />}
          {config.shirtStyle === 'shirt' && (
            <>
              <mesh geometry={geo.collar} material={mats.shirt} position={[0, P.torso * 0.97, -0.005]} rotation={[Math.PI / 2 - 0.25, 0, 0]} scale={[1, 0.9, 1.5]} />
              <mesh geometry={geo.box} material={mats.trim} position={[0, P.torso * 0.55, -P.depth * 0.19 + 0.004]} scale={[0.012, P.torso * 0.75, 0.01]} />
            </>
          )}
          {config.shirtStyle === 'hoodie' && (
            <>
              <mesh geometry={geo.sphere} material={mats.trim} position={[0, P.torso * 0.95, 0.07]} scale={[0.14, 0.08, 0.08]} castShadow />
              <mesh geometry={geo.box} material={mats.trim} position={[0, P.torso * 0.28, -P.depth * 0.17]} scale={[0.2, 0.1, 0.03]} />
            </>
          )}
          {config.shirtStyle === 'tshirt' && (
            <mesh geometry={geo.collar} material={mats.trim} position={[0, P.torso * 0.985, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.95, 0.75, 1]} />
          )}

          {Arm(1)}
          {Arm(-1)}

          {/* neck + head */}
          <mesh geometry={geo.neck} material={mats.skin} position={[0, P.torso + P.neck / 2 - 0.01, 0]} castShadow />
          <group ref={r.head} position={[0, P.torso + P.neck + H * 0.85, 0]} visible={!hideHead}>
            <mesh geometry={geo.head} material={mats.skin} scale={[0.9, 1.06, 0.98]} castShadow />
            {/* jaw */}
            <mesh geometry={geo.sphere} material={mats.skin} position={[0, -H * 0.42, -H * 0.12]} scale={[H * (config.gender === 'male' ? 0.7 : 0.62), H * 0.5, H * 0.72]} castShadow />
            {/* ears */}
            <mesh geometry={geo.sphere} material={mats.skin} position={[H * 0.9, -H * 0.05, 0.005]} scale={[0.014, 0.03, 0.022]} />
            <mesh geometry={geo.sphere} material={mats.skin} position={[-H * 0.9, -H * 0.05, 0.005]} scale={[0.014, 0.03, 0.022]} />
            {/* nose */}
            <mesh geometry={geo.sphere} material={mats.skin} position={[0, -H * 0.16, -H * 0.98]} scale={[0.016, 0.026, 0.02]} />
            {/* eyes */}
            {[1, -1].map((s) => (
              <group key={s} position={[s * H * 0.36, H * 0.06, -H * 0.86]}>
                <mesh geometry={geo.sphere} material={mats.eyeWhite} scale={[0.019, 0.013, 0.01]} />
                <mesh geometry={geo.sphere} material={mats.iris} position={[0, 0, -0.006]} scale={[0.0085, 0.0095, 0.006]} />
                <mesh geometry={geo.box} material={mats.hair} position={[0, H * 0.25, 0.004]} rotation={[0, 0, s * -0.08]} scale={[0.036, config.gender === 'male' ? 0.008 : 0.005, 0.008]} />
              </group>
            ))}
            {/* mouth */}
            <mesh geometry={geo.box} material={mats.lip} position={[0, -H * 0.45, -H * 0.83]} scale={[0.034, 0.008, 0.01]} />
            <Hair style={config.hairStyle} mat={mats.hair} H={H} geo={geo} />
          </group>
        </group>
      </group>
    </group>
  );
}

function Hair({ style, mat, H, geo }: { style: CharacterConfig['hairStyle']; mat: THREE.Material; H: number; geo: { hairCap: (t: number) => THREE.BufferGeometry; sphere: THREE.BufferGeometry } }) {
  const cap = useMemo(() => geo.hairCap(style === 'buzz' ? Math.PI * 0.5 : Math.PI * 0.56), [geo, style]);
  const capScale = style === 'buzz' ? 0.96 : 1;
  return (
    <group>
      <mesh geometry={cap} material={mat} rotation={[0.5, 0, 0]} position={[0, H * 0.06, H * 0.02]} scale={[0.93 * capScale, 1.02 * capScale, 1.02 * capScale]} castShadow />
      {style === 'side' && (
        <mesh geometry={geo.sphere} material={mat} position={[H * 0.25, H * 0.78, -H * 0.55]} rotation={[0.3, 0, -0.4]} scale={[H * 0.62, H * 0.26, H * 0.38]} castShadow />
      )}
      {style === 'short' && (
        <mesh geometry={geo.sphere} material={mat} position={[0, H * 0.78, -H * 0.5]} rotation={[0.4, 0, 0]} scale={[H * 0.72, H * 0.22, H * 0.4]} castShadow />
      )}
      {(style === 'long' || style === 'ponytail' || style === 'bun') && (
        // fuller back of head
        <mesh geometry={geo.sphere} material={mat} position={[0, -H * 0.05, H * 0.28]} scale={[H * 0.98, H * 0.95, H * 0.78]} castShadow />
      )}
      {style === 'long' && (
        <>
          <mesh geometry={geo.sphere} material={mat} position={[0, -H * 1.45, H * 0.5]} scale={[H * 0.95, H * 1.5, H * 0.38]} castShadow />
          <mesh geometry={geo.sphere} material={mat} position={[H * 0.78, -H * 0.85, -H * 0.05]} scale={[H * 0.22, H * 1.1, H * 0.42]} castShadow />
          <mesh geometry={geo.sphere} material={mat} position={[-H * 0.78, -H * 0.85, -H * 0.05]} scale={[H * 0.22, H * 1.1, H * 0.42]} castShadow />
        </>
      )}
      {style === 'ponytail' && (
        <>
          <mesh geometry={geo.sphere} material={mat} position={[0, H * 0.1, H * 1.05]} scale={[H * 0.28, H * 0.28, H * 0.28]} castShadow />
          <mesh geometry={geo.sphere} material={mat} position={[0, -H * 0.9, H * 1.18]} rotation={[-0.12, 0, 0]} scale={[H * 0.3, H * 1.2, H * 0.3]} castShadow />
        </>
      )}
      {style === 'bun' && (
        <mesh geometry={geo.sphere} material={mat} position={[0, H * 0.75, H * 0.72]} scale={[H * 0.45, H * 0.42, H * 0.45]} castShadow />
      )}
    </group>
  );
}
