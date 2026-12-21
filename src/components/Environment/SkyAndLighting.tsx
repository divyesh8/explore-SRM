import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sky } from '@react-three/drei';
import * as THREE from 'three';
import { useGameStore, type GraphicsQuality, type TimeOfDay } from '../../store/gameStore';
import { playerState } from '../../game/GameManager';

interface LightingPreset {
  sunOffset: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambientIntensity: number;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  turbidity: number;
  rayleigh: number;
  mieCoefficient: number;
  mieDirectionalG: number;
}

/**
 * Convincing Chennai coastal-plain daylight presets:
 * - Morning: warm golden low eastern sun, soft cool haze
 * - Afternoon: bright warm-white high tropical sun, crisp shadows (default)
 * - Evening: deep amber western sunset, indigo sky dome, warm streetlights
 */
const PRESETS: Record<TimeOfDay, LightingPreset> = {
  morning: {
    sunOffset: [85, 48, 35],
    sunColor: '#ffd9a8',
    sunIntensity: 2.3,
    hemiSky: '#9ec8ff',
    hemiGround: '#8b7355',
    hemiIntensity: 0.75,
    ambientIntensity: 0.3,
    fogColor: '#cfe0f0',
    fogNear: 180,
    fogFar: 720,
    turbidity: 6.5,
    rayleigh: 1.6,
    mieCoefficient: 0.006,
    mieDirectionalG: 0.82,
  },
  afternoon: {
    sunOffset: [55, 110, 42],
    sunColor: '#fff5e4',
    sunIntensity: 2.9,
    hemiSky: '#87bfff',
    hemiGround: '#917a5c',
    hemiIntensity: 0.85,
    ambientIntensity: 0.32,
    fogColor: '#d7e6f5',
    fogNear: 230,
    fogFar: 860,
    turbidity: 4.5,
    rayleigh: 1.2,
    mieCoefficient: 0.004,
    mieDirectionalG: 0.8,
  },
  evening: {
    sunOffset: [-95, 22, 30],
    sunColor: '#ff9654',
    sunIntensity: 1.85,
    hemiSky: '#6e7fb5',
    hemiGround: '#594437',
    hemiIntensity: 0.62,
    ambientIntensity: 0.26,
    fogColor: '#c99b84',
    fogNear: 150,
    fogFar: 640,
    turbidity: 9,
    rayleigh: 2.8,
    mieCoefficient: 0.01,
    mieDirectionalG: 0.86,
  },
};

const SHADOW_RES: Record<GraphicsQuality, number> = {
  low: 512,
  medium: 1536,
  high: 2048,
};

export function SkyAndLighting({ followPlayer = true }: { followPlayer?: boolean }) {
  const timeOfDay = useGameStore((s) => s.settings.timeOfDay);
  const graphics = useGameStore((s) => s.settings.graphics);
  const topDownCamera = useGameStore((s) => s.topDownCamera);
  const preset = PRESETS[timeOfDay];

  const sunRef = useRef<THREE.DirectionalLight>(null);
  const targetRef = useRef<THREE.Object3D>(new THREE.Object3D());

  // Move shadow frustum along with the player in quantized steps to prevent shadow shimmer
  useFrame(() => {
    const light = sunRef.current;
    if (!light) return;
    const px = followPlayer ? Math.round(playerState.position.x / 4) * 4 : 0;
    const pz = followPlayer ? Math.round(playerState.position.z / 4) * 4 : 70;
    light.position.set(px + preset.sunOffset[0], preset.sunOffset[1], pz + preset.sunOffset[2]);
    targetRef.current.position.set(px, 0, pz);
    targetRef.current.updateMatrixWorld();
  });

  const shadowMapSize = SHADOW_RES[graphics];
  const shadowExtent = graphics === 'high' ? 68 : 52;

  return (
    <>
      <color attach="background" args={[topDownCamera ? '#162018' : preset.fogColor]} />
      {!topDownCamera && (
        <fog attach="fog" args={[preset.fogColor, preset.fogNear, graphics === 'low' ? preset.fogFar * 0.8 : preset.fogFar]} />
      )}

      <Sky
        distance={4500}
        sunPosition={preset.sunOffset}
        turbidity={preset.turbidity}
        rayleigh={preset.rayleigh}
        mieCoefficient={preset.mieCoefficient}
        mieDirectionalG={preset.mieDirectionalG}
      />

      <ambientLight intensity={preset.ambientIntensity} color="#ffffff" />
      <hemisphereLight args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]} />

      <primitive object={targetRef.current} />
      <directionalLight
        ref={sunRef}
        target={targetRef.current}
        position={preset.sunOffset}
        color={preset.sunColor}
        intensity={preset.sunIntensity}
        castShadow={graphics !== 'low'}
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-bias={-0.00035}
        shadow-normalBias={0.03}
        shadow-camera-near={10}
        shadow-camera-far={260}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
      />
    </>
  );
}
