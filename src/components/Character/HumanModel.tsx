import { Fragment, useEffect, useMemo, useRef } from 'react';
import { createPortal, useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { CharacterConfig } from '../../store/gameStore';
import { playerState, type AnimState } from '../../game/GameManager';

interface Props {
  config: CharacterConfig;
  driver?: 'player' | 'preview' | 'custom';
  customAnim?: AnimState;
  customSpeed?: number;
  hideHead?: boolean;
}

const ANIM_CLIP_MAP: Record<AnimState, string> = {
  idle: 'Idle',
  walk: 'Walking',
  run: 'Running',
  sprint: 'Sprinting',
  jump: 'Jumping',
  fall: 'Falling',
  land: 'Landing',
  turn: 'Turning',
  sit: 'Sitting',
  standup: 'StandingUp',
  talk: 'Talking',
  wave: 'Waving',
};

export function HumanModel({
  config,
  driver = 'player',
  customAnim = 'idle',
  customSpeed = 0,
  hideHead = false,
}: Props) {
  const url = config.gender === 'female' ? '/models/characters/student-female.glb' : '/models/characters/student-male.glb';
  const gltf = useGLTF(url);

  // Clone skeleton & per-instance materials so player + studio + all NPCs animate & recolour independently
  const { root, bones, slotMats } = useMemo(() => {
    const cloned = cloneSkeleton(gltf.scene) as THREE.Group;
    const boneMap: Record<string, THREE.Bone> = {};
    const matMap: Record<string, THREE.MeshStandardMaterial> = {};

    cloned.traverse((obj) => {
      if ((obj as THREE.Bone).isBone) {
        boneMap[obj.name] = obj as THREE.Bone;
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false; // skinned mesh bounds move with hips
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((m) => {
            const cm = m.clone() as THREE.MeshStandardMaterial;
            matMap[cm.name] = cm;
            return cm;
          });
        } else if (mesh.material) {
          const cm = (mesh.material as THREE.MeshStandardMaterial).clone();
          matMap[cm.name] = cm;
          mesh.material = cm;
        }
      }
    });

    return { root: cloned, bones: boneMap, slotMats: matMap };
  }, [gltf.scene]);

  // Apply dynamic skin / top / sleeve / bottom colours to the rigged GLB material slots
  useEffect(() => {
    const fullSleeve = config.topStyle === 'hoodie' || config.topStyle === 'sweatshirt' || config.topStyle === 'shirt';
    const isShorts = config.bottomStyle === 'shorts';

    if (slotMats.MatSkin) slotMats.MatSkin.color.set(config.skin);
    if (slotMats.MatTop) slotMats.MatTop.color.set(config.shirtColor);
    if (slotMats.MatSleeveUpper) slotMats.MatSleeveUpper.color.set(config.shirtColor);
    if (slotMats.MatSleeveLower) {
      slotMats.MatSleeveLower.color.set(fullSleeve ? config.shirtColor : config.skin);
      slotMats.MatSleeveLower.roughness = fullSleeve ? 0.88 : 0.62;
    }
    if (slotMats.MatBottomUpper) slotMats.MatBottomUpper.color.set(config.pantsColor);
    if (slotMats.MatBottomLower) {
      slotMats.MatBottomLower.color.set(isShorts ? config.skin : config.pantsColor);
      slotMats.MatBottomLower.roughness = isShorts ? 0.62 : 0.86;
    }
  }, [
    slotMats,
    config.skin,
    config.shirtColor,
    config.pantsColor,
    config.topStyle,
    config.bottomStyle,
  ]);

  // Apply Face Preset bone proportion & first-person head visibility
  useEffect(() => {
    const head = bones.Head;
    if (!head) return;
    head.visible = !hideHead;
    const faceScales: Record<CharacterConfig['facePreset'], [number, number, number]> = {
      classic: [1.0, 1.0, 1.0],
      sharp: [0.94, 1.04, 1.02],
      soft: [1.02, 0.98, 0.99],
      round: [1.07, 0.95, 1.03],
    };
    const [sx, sy, sz] = faceScales[config.facePreset] ?? [1, 1, 1];
    head.scale.set(sx, sy, sz);
  }, [bones, config.facePreset, hideHead]);

  // Skeletal AnimationMixer with cross-fade blending & ground-speed matching (Part 5)
  const mixer = useMemo(() => new THREE.AnimationMixer(root), [root]);
  const actionsRef = useRef<Record<string, THREE.AnimationAction>>({});
  const currentClipRef = useRef<string>('');

  useEffect(() => {
    const map: Record<string, THREE.AnimationAction> = {};
    for (const clip of gltf.animations) {
      const act = mixer.clipAction(clip);
      if (clip.name === 'Landing' || clip.name === 'StandingUp') {
        act.setLoop(THREE.LoopOnce, 1);
        act.clampWhenFinished = true;
      }
      map[clip.name] = act;
    }
    actionsRef.current = map;
    const idle = map.Idle;
    if (idle) {
      idle.reset().fadeIn(0.1).play();
      currentClipRef.current = 'Idle';
    }
    return () => {
      mixer.stopAllAction();
    };
  }, [gltf.animations, mixer]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    let animState: AnimState = 'idle';
    let speed = 0;

    if (driver === 'player') {
      animState = playerState.anim;
      speed = playerState.speed;
    } else {
      animState = customAnim;
      speed =
        customSpeed > 0
          ? customSpeed
          : customAnim === 'walk'
            ? 3.2
            : customAnim === 'run'
              ? 5.2
              : customAnim === 'sprint'
                ? 7.8
                : 0;
    }

    const nextClip = ANIM_CLIP_MAP[animState] ?? 'Idle';
    const actions = actionsRef.current;

    if (nextClip !== currentClipRef.current && actions[nextClip]) {
      const prev = actions[currentClipRef.current];
      const next = actions[nextClip];
      next.reset();
      next.enabled = true;
      next.setEffectiveWeight(1);
      if (prev) {
        prev.crossFadeTo(next, 0.18, false);
      } else {
        next.fadeIn(0.18);
      }
      next.play();
      currentClipRef.current = nextClip;
    }

    // Match animation cadence directly to horizontal movement speed so feet never slide!
    const active = actions[currentClipRef.current];
    if (active) {
      if (currentClipRef.current === 'Walking') {
        active.timeScale = Math.max(0.65, Math.min(1.55, speed / 2.6));
      } else if (currentClipRef.current === 'Running') {
        active.timeScale = Math.max(0.75, Math.min(1.45, speed / 4.8));
      } else if (currentClipRef.current === 'Sprinting') {
        active.timeScale = Math.max(0.85, Math.min(1.38, speed / 7.2));
      } else {
        active.timeScale = 1.0;
      }
    }

    mixer.update(dt);
  });

  // Body height & build scaling
  const heightScale = config.heightPreset === 'compact' ? 0.94 : config.heightPreset === 'tall' ? 1.06 : 1.0;
  const buildScale =
    (config.buildPreset === 'lean' ? 0.93 : config.buildPreset === 'broad' ? 1.08 : 1.0) *
    (config.proportion || 1.0);

  const H = config.gender === 'female' ? 0.103 : 0.109;
  const trimColor = useMemo(() => new THREE.Color(config.shirtColor).multiplyScalar(0.72).getStyle(), [config.shirtColor]);
  const lipColor = useMemo(() => new THREE.Color(config.skin).multiplyScalar(0.7).getStyle(), [config.skin]);

  // Eye shape dimensions
  const eyeScale: [number, number] =
    config.eyeShape === 'round'
      ? [0.019, 0.017]
      : config.eyeShape === 'hooded'
        ? [0.021, 0.011]
        : config.eyeShape === 'upturned'
          ? [0.020, 0.013]
          : [0.020, 0.014];
  const eyeTilt = config.eyeShape === 'upturned' ? 0.14 : config.eyeShape === 'hooded' ? -0.05 : 0.02;

  // Eyebrow dimensions
  const browThick = config.eyebrowStyle === 'thick' ? 0.0095 : 0.006;
  const browTilt = config.eyebrowStyle === 'arched' ? 0.18 : config.eyebrowStyle === 'straight' ? 0.0 : 0.08;

  return (
    <group scale={[buildScale, heightScale, buildScale]}>
      <primitive object={root} />

      {/* 1. HEAD PORTAL: Eyes, Eyebrows, Mouth, Facial Details, 10 Hairstyles & Glasses */}
      {bones.Head &&
        createPortal(
          <group position={[0, H * 0.86, 0]}>
            {/* Eyes & Eyebrows */}
            {([-1, 1] as const).map((s) => (
              <group key={s} position={[s * H * 0.36, H * 0.05, -H * 0.86]}>
                <mesh rotation={[0, 0, s * -eyeTilt]} scale={[eyeScale[0], eyeScale[1], 0.01]}>
                  <sphereGeometry args={[1, 12, 10]} />
                  <meshStandardMaterial color="#f5f3ed" roughness={0.25} />
                </mesh>
                <mesh position={[0, 0, -0.006]} scale={[0.009, 0.01, 0.006]}>
                  <sphereGeometry args={[1, 10, 8]} />
                  <meshStandardMaterial color="#26170e" roughness={0.18} />
                </mesh>
                <mesh
                  position={[0, H * 0.24, 0.003]}
                  rotation={[0, 0, s * -browTilt]}
                  scale={[0.036, browThick, 0.009]}
                >
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial color={config.hairColor} roughness={0.6} />
                </mesh>
              </group>
            ))}

            {/* Mouth */}
            <mesh position={[0, -H * 0.42, -H * 0.84]} scale={[0.034, 0.0085, 0.01]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={lipColor} roughness={0.48} />
            </mesh>

            {/* Facial Details */}
            {config.facialDetail === 'bindi' && (
              <mesh position={[0, H * 0.22, -H * 0.92]}>
                <sphereGeometry args={[0.0055, 10, 8]} />
                <meshStandardMaterial color="#8c1919" roughness={0.4} />
              </mesh>
            )}
            {config.facialDetail === 'moustache' && (
              <mesh position={[0, -H * 0.31, -H * 0.88]} scale={[0.046, 0.011, 0.014]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshStandardMaterial color={config.hairColor} roughness={0.7} />
              </mesh>
            )}
            {config.facialDetail === 'stubble' && (
              <mesh position={[0, -H * 0.46, -H * 0.2]} scale={[H * 0.69, H * 0.45, H * 0.75]}>
                <sphereGeometry args={[1, 14, 10]} />
                <meshStandardMaterial color={config.hairColor} roughness={0.9} transparent opacity={0.45} />
              </mesh>
            )}
            {config.facialDetail === 'freckles' &&
              [-0.048, -0.036, 0.036, 0.048].map((fx, i) => (
                <mesh key={i} position={[fx, -H * 0.1, -H * 0.88]}>
                  <sphereGeometry args={[0.0032, 6, 6]} />
                  <meshStandardMaterial color="#7a482a" roughness={0.8} />
                </mesh>
              ))}

            {/* 10 Hairstyles */}
            <HairAttachment style={config.hairStyle} color={config.hairColor} H={H} />

            {/* Glasses Accessory */}
            {config.glasses !== 'none' && <GlassesAttachment style={config.glasses} H={H} />}
          </group>,
          bones.Head,
        )}

      {/* 2. CHEST PORTAL: Top Clothing Collars/Hoods/Oversized Hem, Backpack, SRM ID Lanyard & Neck Accessories */}
      {bones.Chest &&
        createPortal(
          <group>
            {config.topStyle === 'hoodie' && (
              <>
                <mesh position={[0, 0.25, 0.085]} scale={[0.145, 0.085, 0.09]} castShadow>
                  <sphereGeometry args={[1, 14, 10]} />
                  <meshStandardMaterial color={trimColor} roughness={0.9} />
                </mesh>
                <mesh position={[0, -0.1, -0.115]} scale={[0.19, 0.1, 0.03]}>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial color={trimColor} roughness={0.9} />
                </mesh>
              </>
            )}
            {config.topStyle === 'shirt' && (
              <>
                <mesh position={[0, 0.27, -0.005]} rotation={[Math.PI / 2 - 0.22, 0, 0]} scale={[1, 0.9, 1.4]}>
                  <torusGeometry args={[0.062, 0.016, 6, 16]} />
                  <meshStandardMaterial color={config.shirtColor} roughness={0.85} />
                </mesh>
                <mesh position={[0, 0.03, -0.12]} scale={[0.016, 0.42, 0.012]}>
                  <boxGeometry args={[1, 1, 1]} />
                  <meshStandardMaterial color={trimColor} roughness={0.85} />
                </mesh>
              </>
            )}
            {config.topStyle === 'sweatshirt' && (
              <mesh position={[0, 0.275, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.058, 0.017, 6, 16]} />
                <meshStandardMaterial color={trimColor} roughness={0.88} />
              </mesh>
            )}
            {config.topStyle === 'oversized' && (
              <mesh position={[0, -0.24, 0]} scale={[0.195, 0.12, 0.135]} castShadow>
                <cylinderGeometry args={[0.92, 1.04, 1, 18]} />
                <meshStandardMaterial color={config.shirtColor} roughness={0.9} />
              </mesh>
            )}

            {/* SRM Student ID Card Lanyard */}
            {config.idCard && (
              <group>
                <mesh position={[-0.036, 0.16, -0.105]} rotation={[0.14, 0, -0.22]}>
                  <boxGeometry args={[0.013, 0.23, 0.006]} />
                  <meshStandardMaterial color="#102d63" roughness={0.7} />
                </mesh>
                <mesh position={[0.036, 0.16, -0.105]} rotation={[0.14, 0, 0.22]}>
                  <boxGeometry args={[0.013, 0.23, 0.006]} />
                  <meshStandardMaterial color="#102d63" roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.02, -0.128]}>
                  <boxGeometry args={[0.054, 0.078, 0.006]} />
                  <meshStandardMaterial color="#f4f6f9" roughness={0.4} />
                </mesh>
                <mesh position={[0, 0.045, -0.132]}>
                  <boxGeometry args={[0.05, 0.018, 0.004]} />
                  <meshStandardMaterial color="#ebb938" roughness={0.4} />
                </mesh>
              </group>
            )}

            {/* Neck Accessory: Headphones or Scarf */}
            {config.neckAccessory === 'headphones' && (
              <group position={[0, 0.27, -0.01]}>
                <mesh rotation={[Math.PI / 2 + 0.2, 0, 0]}>
                  <torusGeometry args={[0.078, 0.012, 8, 18, Math.PI * 1.35]} />
                  <meshStandardMaterial color="#23272e" roughness={0.4} metalness={0.5} />
                </mesh>
                <mesh position={[-0.072, -0.01, -0.045]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.028, 0.028, 0.024, 12]} />
                  <meshStandardMaterial color="#1b1f26" roughness={0.35} metalness={0.6} />
                </mesh>
                <mesh position={[0.072, -0.01, -0.045]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.028, 0.028, 0.024, 12]} />
                  <meshStandardMaterial color="#1b1f26" roughness={0.35} metalness={0.6} />
                </mesh>
              </group>
            )}
            {config.neckAccessory === 'scarf' && (
              <mesh position={[0, 0.265, -0.005]} rotation={[Math.PI / 2 + 0.1, 0, 0]}>
                <torusGeometry args={[0.075, 0.026, 8, 18]} />
                <meshStandardMaterial color="#8c2d2d" roughness={0.88} />
              </mesh>
            )}

            {/* Backpack Accessory */}
            {config.backpack !== 'none' && (
              <group position={[0, 0.07, 0.145]}>
                <mesh castShadow>
                  <boxGeometry
                    args={config.backpack === 'laptopBag' ? [0.27, 0.36, 0.11] : [0.28, 0.34, 0.14]}
                  />
                  <meshStandardMaterial
                    color={config.backpack === 'laptopBag' ? '#252930' : '#2f4562'}
                    roughness={0.78}
                  />
                </mesh>
                <mesh position={[0, -0.06, 0.072]}>
                  <boxGeometry args={[0.22, 0.15, 0.03]} />
                  <meshStandardMaterial color="#1d2229" roughness={0.8} />
                </mesh>
                {/* Shoulder straps */}
                {[-0.085, 0.085].map((sx) => (
                  <mesh key={sx} position={[sx, 0.06, -0.12]}>
                    <boxGeometry args={[0.036, 0.28, 0.18]} />
                    <meshStandardMaterial color="#1d2026" roughness={0.85} />
                  </mesh>
                ))}
              </group>
            )}
          </group>,
          bones.Chest,
        )}

      {/* 3. LEFT FOREARM PORTAL: Watch / Smartwatch */}
      {bones.LeftForeArm &&
        config.watch !== 'none' &&
        createPortal(
          <group position={[0, -0.21, 0]}>
            <mesh>
              <cylinderGeometry args={[0.043, 0.043, 0.024, 14]} />
              <meshStandardMaterial color="#1e2228" roughness={0.5} />
            </mesh>
            <mesh position={[-0.04, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.02, 0.02, 0.012, 14]} />
              <meshStandardMaterial
                color={config.watch === 'smartwatch' ? '#121820' : '#f5f2ea'}
                emissive={config.watch === 'smartwatch' ? '#2ca8ff' : '#000000'}
                emissiveIntensity={config.watch === 'smartwatch' ? 0.55 : 0}
                metalness={0.4}
                roughness={0.25}
              />
            </mesh>
          </group>,
          bones.LeftForeArm,
        )}

      {/* 4. JOGGER / JEANS CUFFS ON LOWER LEGS */}
      {config.bottomStyle === 'joggers' &&
        (['LeftLeg', 'RightLeg'] as const).map(
          (bn) =>
            bones[bn] && (
              <Fragment key={`jog-${bn}`}>
                {createPortal(
                  <mesh position={[0, -0.36, 0]}>
                    <cylinderGeometry args={[0.056, 0.052, 0.06, 12]} />
                    <meshStandardMaterial color="#1b1d22" roughness={0.85} />
                  </mesh>,
                  bones[bn],
                )}
              </Fragment>
            ),
        )}

      {/* 5. FOOTWEAR PORTALS: Sneakers, Casual, Sports Shoes, or Open Sandals */}
      {(['LeftFoot', 'RightFoot'] as const).map(
        (bn) =>
          bones[bn] && (
            <Fragment key={`foot-${bn}`}>
              {createPortal(
                <FootwearAttachment style={config.footwearStyle} color={config.shoeColor} />,
                bones[bn],
              )}
            </Fragment>
          ),
      )}
    </group>
  );
}

function HairAttachment({ style, color, H }: { style: CharacterConfig['hairStyle']; color: string; H: number }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.56 }), [color]);
  const capTheta = style === 'buzz' ? Math.PI * 0.48 : Math.PI * 0.58;

  return (
    <group>
      <mesh material={mat} rotation={[0.48, 0, 0]} position={[0, H * 0.07, H * 0.03]} scale={[0.94, 1.03, 1.03]} castShadow>
        <sphereGeometry args={[H * 1.09, 20, 14, 0, Math.PI * 2, 0, capTheta]} />
      </mesh>

      {style === 'short' && (
        <mesh material={mat} position={[0, H * 0.78, -H * 0.5]} rotation={[0.38, 0, 0]} scale={[H * 0.74, H * 0.24, H * 0.42]} castShadow>
          <sphereGeometry args={[1, 14, 10]} />
        </mesh>
      )}
      {style === 'side' && (
        <mesh material={mat} position={[H * 0.26, H * 0.8, -H * 0.54]} rotation={[0.3, 0, -0.38]} scale={[H * 0.66, H * 0.26, H * 0.4]} castShadow>
          <sphereGeometry args={[1, 14, 10]} />
        </mesh>
      )}
      {style === 'mediumWavy' && (
        <>
          <mesh material={mat} position={[H * 0.88, -H * 0.18, 0.02]} scale={[H * 0.28, H * 0.68, H * 0.62]} castShadow>
            <sphereGeometry args={[1, 12, 10]} />
          </mesh>
          <mesh material={mat} position={[-H * 0.88, -H * 0.18, 0.02]} scale={[H * 0.28, H * 0.68, H * 0.62]} castShadow>
            <sphereGeometry args={[1, 12, 10]} />
          </mesh>
          <mesh material={mat} position={[0, -H * 0.22, H * 0.78]} scale={[H * 0.86, H * 0.65, H * 0.4]} castShadow>
            <sphereGeometry args={[1, 12, 10]} />
          </mesh>
        </>
      )}
      {style === 'bob' && (
        <>
          <mesh material={mat} position={[H * 0.86, -H * 0.3, -0.02]} scale={[H * 0.24, H * 0.82, H * 0.74]} castShadow>
            <sphereGeometry args={[1, 12, 10]} />
          </mesh>
          <mesh material={mat} position={[-H * 0.86, -H * 0.3, -0.02]} scale={[H * 0.24, H * 0.82, H * 0.74]} castShadow>
            <sphereGeometry args={[1, 12, 10]} />
          </mesh>
          <mesh material={mat} position={[0, -H * 0.28, H * 0.72]} scale={[H * 0.92, H * 0.78, H * 0.44]} castShadow>
            <sphereGeometry args={[1, 12, 10]} />
          </mesh>
        </>
      )}
      {(style === 'long' || style === 'ponytail' || style === 'bun') && (
        <mesh material={mat} position={[0, -H * 0.05, H * 0.28]} scale={[H * 0.98, H * 0.95, H * 0.78]} castShadow>
          <sphereGeometry args={[1, 14, 10]} />
        </mesh>
      )}
      {style === 'long' && (
        <>
          <mesh material={mat} position={[0, -H * 1.48, H * 0.52]} scale={[H * 0.96, H * 1.55, H * 0.4]} castShadow>
            <sphereGeometry args={[1, 14, 10]} />
          </mesh>
          <mesh material={mat} position={[H * 0.8, -H * 0.85, -H * 0.04]} scale={[H * 0.23, H * 1.12, H * 0.42]} castShadow>
            <sphereGeometry args={[1, 12, 10]} />
          </mesh>
          <mesh material={mat} position={[-H * 0.8, -H * 0.85, -H * 0.04]} scale={[H * 0.23, H * 1.12, H * 0.42]} castShadow>
            <sphereGeometry args={[1, 12, 10]} />
          </mesh>
        </>
      )}
      {style === 'ponytail' && (
        <>
          <mesh material={mat} position={[0, H * 0.12, H * 1.06]} scale={[H * 0.28, H * 0.28, H * 0.28]} castShadow>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
          <mesh material={mat} position={[0, -H * 0.92, H * 1.2]} rotation={[-0.14, 0, 0]} scale={[H * 0.32, H * 1.22, H * 0.32]} castShadow>
            <sphereGeometry args={[1, 12, 10]} />
          </mesh>
        </>
      )}
      {style === 'bun' && (
        <mesh material={mat} position={[0, H * 0.82, H * 0.68]} scale={[H * 0.48, H * 0.45, H * 0.48]} castShadow>
          <sphereGeometry args={[1, 14, 10]} />
        </mesh>
      )}
      {(style === 'curlyCrop' || style === 'curlyLong') && (
        <group>
          {[
            [0, 0.92, -0.35],
            [-0.45, 0.82, -0.25],
            [0.45, 0.82, -0.25],
            [-0.75, 0.48, 0.05],
            [0.75, 0.48, 0.05],
            [0, 0.86, 0.35],
            [-0.5, 0.55, 0.55],
            [0.5, 0.55, 0.55],
          ].map(([cx, cy, cz], idx) => (
            <mesh key={idx} material={mat} position={[cx * H, cy * H, cz * H]} castShadow>
              <sphereGeometry args={[H * 0.38, 10, 8]} />
            </mesh>
          ))}
          {style === 'curlyLong' &&
            [-0.65, 0, 0.65].map((cx, i) => (
              <mesh key={`cl-${i}`} material={mat} position={[cx * H, -H * 0.95, H * 0.48]} scale={[1, 1.8, 0.9]} castShadow>
                <sphereGeometry args={[H * 0.42, 10, 8]} />
              </mesh>
            ))}
        </group>
      )}
    </group>
  );
}

function GlassesAttachment({ style, H }: { style: CharacterConfig['glasses']; H: number }) {
  const frameColor = style === 'aviator' ? '#d4af37' : style === 'roundWire' ? '#cfd6de' : '#1b1d22';
  return (
    <group position={[0, H * 0.05, -H * 0.93]}>
      {([-1, 1] as const).map((s) => (
        <group key={s} position={[s * H * 0.36, 0, 0]}>
          {style === 'wayfarer' ? (
            <mesh>
              <boxGeometry args={[0.044, 0.028, 0.008]} />
              <meshStandardMaterial color={frameColor} roughness={0.35} />
            </mesh>
          ) : (
            <mesh>
              <torusGeometry args={[0.019, 0.0028, 6, 16]} />
              <meshStandardMaterial color={frameColor} metalness={0.8} roughness={0.25} />
            </mesh>
          )}
          <mesh position={[0, 0, -0.002]}>
            <planeGeometry args={[0.034, 0.022]} />
            <meshStandardMaterial color="#2b4558" roughness={0.1} metalness={0.6} transparent opacity={0.55} />
          </mesh>
        </group>
      ))}
      <mesh>
        <boxGeometry args={[0.022, 0.004, 0.005]} />
        <meshStandardMaterial color={frameColor} metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
}

function FootwearAttachment({ style, color }: { style: CharacterConfig['footwearStyle']; color: string }) {
  if (style === 'sandals') {
    return (
      <group position={[0, -0.055, -0.042]}>
        <mesh castShadow>
          <boxGeometry args={[0.098, 0.018, 0.24]} />
          <meshStandardMaterial color="#3a271c" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.03, -0.045]}>
          <boxGeometry args={[0.096, 0.016, 0.036]} />
          <meshStandardMaterial color={color} roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.035, 0.035]}>
          <boxGeometry args={[0.096, 0.016, 0.036]} />
          <meshStandardMaterial color={color} roughness={0.65} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={[0, -0.04, -0.045]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[1.05, 1, style === 'casual' ? 0.85 : 0.98]} castShadow>
        <capsuleGeometry args={[0.048, 0.14, 4, 10]} />
        <meshStandardMaterial color={color} roughness={0.58} />
      </mesh>
      <mesh position={[0, -0.024, 0]} castShadow>
        <boxGeometry args={[0.102, style === 'sports' ? 0.032 : 0.022, 0.25]} />
        <meshStandardMaterial color={style === 'casual' ? '#2c241d' : '#eeece6'} roughness={0.65} />
      </mesh>
      {style === 'sports' && (
        <mesh position={[0, -0.004, 0.095]}>
          <boxGeometry args={[0.104, 0.024, 0.06]} />
          <meshStandardMaterial color="#ebb938" roughness={0.45} />
        </mesh>
      )}
    </group>
  );
}
