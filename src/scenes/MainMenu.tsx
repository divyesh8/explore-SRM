import { Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { AcademicBlock } from '../components/Buildings/AcademicBlock';
import { CanteenPavilion } from '../components/Buildings/CanteenPavilion';
import { GroundAndRoads } from '../components/Environment/GroundAndRoads';
import { MainGateAndWall } from '../components/Environment/MainGateAndWall';
import { SkyAndLighting } from '../components/Environment/SkyAndLighting';
import { Vegetation } from '../components/Environment/Vegetation';
import { SettingsPanel } from '../components/UI/SettingsPanel';
import { resetRuntimeState } from '../game/GameManager';
import { useGameStore } from '../store/gameStore';

function AnimatedMenuCamera() {
  const camera = useThree((s) => s.camera);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.14;
    camera.position.set(Math.sin(t) * 18 - 4, 9.5 + Math.sin(t * 0.7) * 1.6, 124 + Math.cos(t) * 11);
    camera.lookAt(4, 3.8, 72);
  });
  return null;
}

export function MainMenu() {
  const screen = useGameStore((s) => s.screen);
  const setScreen = useGameStore((s) => s.setScreen);
  const graphics = useGameStore((s) => s.settings.graphics);

  const startExploring = () => {
    resetRuntimeState();
    setScreen('playing');
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0b1220] text-white select-none">
      {/* Live 3D Campus Backdrop with Gentle Orbiting Camera */}
      <div className="absolute inset-0">
        <Canvas
          shadows={graphics === 'high'}
          dpr={[1, 1.5]}
          gl={{
            antialias: graphics !== 'low',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
          camera={{ fov: 54, near: 0.2, far: 600, position: [-8, 10, 132] }}
        >
          <Suspense fallback={null}>
            <SkyAndLighting followPlayer={false} />
            <GroundAndRoads includePhysics={false} />
            <MainGateAndWall includePhysics={false} />
            <AcademicBlock includePhysics={false} />
            <CanteenPavilion includePhysics={false} />
            <Vegetation includePhysics={false} />
            <AnimatedMenuCamera />
          </Suspense>
        </Canvas>
      </div>

      {/* Subtle Vignette Gradient so Menu Stays Legible Without Hiding the 3D World */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/45 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/30" />

      {/* Main Menu Foreground */}
      <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-12">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-slate-950/65 px-3.5 py-1 text-[11px] font-semibold tracking-wider text-amber-300 uppercase backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            SRM KTR Campus  •  Phase 1 Playable Prototype
          </div>
          <div className="hidden rounded-full border border-white/10 bg-slate-950/60 px-3 py-1 text-[11px] text-slate-300 backdrop-blur sm:block">
            Single-Player Open-World Sandbox
          </div>
        </div>

        {/* Title & Primary Menu Buttons */}
        <div className="my-auto max-w-md">
          <h1 className="text-5xl font-black tracking-tight text-white drop-shadow-lg sm:text-7xl">
            SRM <span className="text-amber-400">LIFE</span>
          </h1>
          <p className="mt-2 text-lg font-medium tracking-wide text-slate-200 sm:text-xl">
            Your Campus. Your World.
          </p>
          <p className="mt-3 text-xs leading-relaxed text-slate-300/90 sm:text-sm">
            Step through the campus gates, customize your student avatar, and freely roam an interactive 3D university world.
          </p>

          <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
            <button
              type="button"
              onClick={startExploring}
              className="group flex items-center justify-between rounded-2xl bg-amber-400 px-6 py-3.5 text-sm font-black tracking-wider text-slate-950 shadow-xl shadow-amber-500/20 transition hover:translate-x-0.5 hover:bg-amber-300"
            >
              <span>PLAY</span>
              <span className="text-base transition group-hover:translate-x-1">→</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('customize')}
              className="flex items-center justify-between rounded-2xl border border-white/20 bg-slate-950/70 px-6 py-3 text-xs font-bold tracking-wider text-white backdrop-blur-md transition hover:border-amber-400/60 hover:bg-slate-900/80 sm:text-sm"
            >
              <span>CHARACTER CUSTOMIZATION</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('settings')}
              className="flex items-center justify-between rounded-2xl border border-white/15 bg-slate-950/60 px-6 py-3 text-xs font-bold tracking-wider text-slate-200 backdrop-blur-md transition hover:border-white/35 hover:bg-slate-900/75 sm:text-sm"
            >
              <span>SETTINGS</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('about')}
              className="flex items-center justify-between rounded-2xl border border-white/15 bg-slate-950/60 px-6 py-3 text-xs font-bold tracking-wider text-slate-200 backdrop-blur-md transition hover:border-white/35 hover:bg-slate-900/75 sm:text-sm"
            >
              <span>ABOUT</span>
            </button>
          </div>
        </div>

        {/* Footer Controls Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <div>Controls: WASD Move • Shift Sprint • Space Jump • Mouse Look • E Interact • V Camera • M Map</div>
          <div>React • Three.js • Rapier Physics</div>
        </div>
      </div>

      {/* Settings Overlay on Main Menu */}
      {screen === 'settings' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
          <SettingsPanel onClose={() => setScreen('menu')} />
        </div>
      )}

      {/* About Overlay on Main Menu */}
      {screen === 'about' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-slate-950/95 p-6 text-slate-100 shadow-2xl">
            <div className="text-[11px] font-bold tracking-widest text-amber-400 uppercase">About Project</div>
            <h2 className="mt-1 text-2xl font-extrabold text-white">SRM LIFE</h2>
            <p className="text-xs font-medium text-amber-200/90">Your Campus. Your World.</p>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
              <p>
                <strong>SRM LIFE</strong> is a browser-based 3D open-world campus exploration game set in the SRM Institute of Science and Technology, Kattankulathur (SRM KTR) campus in Tamil Nadu, India.
              </p>
              <p>
                <strong>Current Build — Phase 1 Playable Prototype:</strong> Features the complete Rapier character physics controller, stair climbing, third-person collision-aware & first-person cameras, customizable male and female student characters, Chennai morning/afternoon/evening lighting, landmark discovery, campus minimap, and enterable prototype buildings (Academic Block & Canteen Pavilion).
              </p>
              <p className="text-slate-400">
                Phase 2 replaces the prototype test layout with photo-verified reconstructions of real SRM KTR landmarks (Main Arch, University Administrative Building, Tech Park, Dr. T. P. Ganesan Auditorium, and Central Library).
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setScreen('menu')}
                className="rounded-xl bg-amber-400 px-5 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300"
              >
                Back to Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
