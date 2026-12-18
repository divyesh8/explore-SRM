import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import * as THREE from 'three';
import { ThirdPersonCamera } from '../components/Camera/ThirdPersonCamera';
import { Player } from '../components/Character/Player';
import { AcademicBlock } from '../components/Buildings/AcademicBlock';
import { BlockB } from '../components/Buildings/BlockB';
import { CanteenPavilion } from '../components/Buildings/CanteenPavilion';
import { CampusProps } from '../components/Environment/CampusProps';
import { GroundAndRoads } from '../components/Environment/GroundAndRoads';
import { MainGateAndWall } from '../components/Environment/MainGateAndWall';
import { SkyAndLighting } from '../components/Environment/SkyAndLighting';
import { Vegetation } from '../components/Environment/Vegetation';
import { updateWorld } from '../game/WorldManager';
import { useGameInput, requestLock } from '../hooks/useGameInput';
import { useGameStore } from '../store/gameStore';

function WorldSimulationTick({ onProgress }: { onProgress: (stage: number) => void }) {
  const timer = useRef(0);
  const stageRef = useRef(0);

  useFrame((_, dt) => {
    // Progressive loading stages over the first frames so GPU upload doesn't hitch
    if (stageRef.current < 3) {
      stageRef.current += 1;
      onProgress(stageRef.current);
      if (stageRef.current === 3) {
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
        if (!paused && !sign) requestLock();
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
        camera={{ fov: 60, near: 0.08, far: 900, position: [0, 3.2, 134] }}
      >
        <Suspense fallback={null}>
          <SkyAndLighting followPlayer />
          <Physics gravity={[0, -24, 0]} timeStep="vary" paused={paused}>
            <GroundAndRoads />
            <MainGateAndWall />
            <AcademicBlock />
            <CanteenPavilion />
            {loadStage >= 1 && <Vegetation />}
            {loadStage >= 2 && (
              <>
                <CampusProps />
                <BlockB />
              </>
            )}
            <Player />
            <ThirdPersonCamera />
          </Physics>
          <WorldSimulationTick onProgress={setLoadStage} />
        </Suspense>
      </Canvas>
    </div>
  );
}
