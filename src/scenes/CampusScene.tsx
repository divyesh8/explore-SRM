import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';
import { SRMCampusBuildings } from '../components/Buildings/SRMCampusBuildings';
import { ThirdPersonCamera } from '../components/Camera/ThirdPersonCamera';
import { CampusNPCs } from '../components/Character/CampusNPCs';
import { Player } from '../components/Character/Player';
import { AlignmentDebugOverlay } from '../components/Environment/AlignmentDebugOverlay';
import { CampusProps } from '../components/Environment/CampusProps';
import { GroundAndRoads } from '../components/Environment/GroundAndRoads';
import { MainGateAndWall } from '../components/Environment/MainGateAndWall';
import { SkyAndLighting } from '../components/Environment/SkyAndLighting';
import { Vegetation } from '../components/Environment/Vegetation';
import { CampusCollectibles } from '../components/Interactions/CampusCollectibles';
import { NavigationGuide3D } from '../components/Map/NavigationGuide3D';
import { SPAWN_POSITION } from '../game/GameManager';
import { updateWorld } from '../game/WorldManager';
import { requestLock, useGameInput } from '../hooks/useGameInput';
import { useGameStore } from '../store/gameStore';

function WorldSimulationTick({ onProgress }: { onProgress: (stage: number) => void }) {
  const timer = useRef(0);
  const stageRef = useRef(0);

  useFrame((_, dt) => {
    if (stageRef.current < 4) {
      stageRef.current += 1;
      onProgress(stageRef.current);
      if (stageRef.current === 4) {
        useGameStore.getState().setLoaded(true);
        updateWorld();
      }
    }

    timer.current += dt;
    if (timer.current >= 0.25) {
      timer.current = 0;
      updateWorld();
    }
  });

  return null;
}

export function CampusScene() {
  useGameInput();
  const graphics = useGameStore((s) => s.settings.graphics);
  const paused = useGameStore((s) => s.paused);
  const sign = useGameStore((s) => s.sign);
  const dialogue = useGameStore((s) => s.dialogue);
  const alignmentDebug = useGameStore((s) => s.alignmentDebug);
  const topDownCamera = useGameStore((s) => s.topDownCamera);
  const [loadStage, setLoadStage] = useState(0);

  useEffect(() => {
    setLoadStage(0);
  }, []);

  const dpr: [number, number] = graphics === 'low' ? [0.8, 1] : graphics === 'medium' ? [1, 1.5] : [1, 2];

  return (
    <div
      id="game-canvas"
      className="fixed inset-0 select-none bg-[#0b1220]"
      onMouseDown={() => {
        if (!paused && !sign && !dialogue && !topDownCamera) requestLock();
      }}
    >
      <Canvas
        shadows={graphics !== 'low'}
        dpr={dpr}
        gl={{
          antialias: graphics !== 'low',
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
        camera={{ fov: 60, near: 0.08, far: 1600, position: [SPAWN_POSITION.x - 6, 3.2, SPAWN_POSITION.z] }}
      >
        <Suspense fallback={null}>
          <SkyAndLighting followPlayer />
          <Physics gravity={[0, -24, 0]} timeStep="vary" paused={paused}>
            <GroundAndRoads />
            <MainGateAndWall />
            {/* Stage 0+: All 85 distance-streamed campus structures */}
            <SRMCampusBuildings />
            {/* Stage 1+: Instanced Palms & Shade Trees */}
            {loadStage >= 1 && <Vegetation />}
            {/* Stage 2+: Streetlights, Buses, Vehicles, Bicycles & Collectibles */}
            {loadStage >= 2 && (
              <>
                <CampusProps />
                <CampusCollectibles />
              </>
            )}
            {/* Stage 3+: Rigged Student NPCs & Road-Following Navigation Guide */}
            {loadStage >= 3 && (
              <>
                <CampusNPCs />
                <NavigationGuide3D />
              </>
            )}
            <Player />
            <ThirdPersonCamera />
          </Physics>
          {alignmentDebug && <AlignmentDebugOverlay />}
          <WorldSimulationTick onProgress={setLoadStage} />
        </Suspense>
      </Canvas>
    </div>
  );
}
