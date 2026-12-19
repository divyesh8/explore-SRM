import { Suspense, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SRMCampusBuildings } from '../components/Buildings/SRMCampusBuildings';
import { GroundAndRoads } from '../components/Environment/GroundAndRoads';
import { MainGateAndWall } from '../components/Environment/MainGateAndWall';
import { SkyAndLighting } from '../components/Environment/SkyAndLighting';
import { Vegetation } from '../components/Environment/Vegetation';
import { SettingsPanel } from '../components/UI/SettingsPanel';
import { cameraState, playerState, resetRuntimeState } from '../game/GameManager';
import { useGameStore } from '../store/gameStore';

function AnimatedMenuCamera() {
  const camera = useThree((s) => s.camera);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.1;
    // Cinematic drone sweep overlooking the Pink-and-White SRM Main Arch Gate, Vendhar Square, Clock Tower & G+15 UB!
    camera.position.set(-496 + Math.sin(t) * 18, 17 + Math.sin(t * 0.8) * 2.5, 158 + Math.cos(t) * 14);
    camera.lookAt(-240, 14, 108);
  });
  return null;
}

const QUICK_SPAWNS: { id: string; name: string; sub: string; pos: [number, number, number]; yaw: number }[] = [
  { id: 'gate', name: 'Pink Main Arch Gate & Potheri Station', sub: 'Primary Campus Entrance off GST Road', pos: [-490, 0.8, 136], yaw: -Math.PI / 2 },
  { id: 'ub', name: 'University Building (G+15) & Central Library', sub: 'Annexure II Atrium, UB Canteens & Standalone Library', pos: [-164, 0.8, 105], yaw: 0 },
  { id: 'clock-java', name: 'Clock Tower, Java Food Court & Vendhar Square', sub: 'Central Roundabout & 20-Stall Food Street', pos: [-264, 0.8, 130], yaw: 0 },
  { id: 'techpark', name: 'SRM Tech Park 1 & Orange Tech Park 2', sub: 'Yellow/Blue/Pink G+15 Atrium & Orange Tower (Annexure I)', pos: [66, 0.8, -90], yaw: 0 },
  { id: 'auditorium', name: 'Dr. T. P. Ganesan Auditorium & Main Campus', sub: '3,000+ Hall, Ramps, CRC & 20 Engineering Blocks', pos: [-96, 0.8, -18], yaw: -Math.PI / 2 },
  { id: 'hangars', name: 'Mechanical & Aerospace Engineering Hangars', sub: 'Barrel-Vault Workshop & Trainer Aircraft Bay', pos: [125, 0.8, 146], yaw: Math.PI },
  { id: 'hostels', name: 'Hostel Enclaves (Paari, Sannasi & M-Block)', sub: 'All 22 Boys, Girls & International Hostels', pos: [-350, 0.8, 212], yaw: Math.PI },
  { id: 'medical', name: 'Hospitals, Sports Ground & Aquatic Complex', sub: 'Medical/Global Hospitals, Dental & Olympic Pool', pos: [232, 0.8, 0], yaw: -Math.PI / 2 },
];

export function MainMenu() {
  const screen = useGameStore((s) => s.screen);
  const setScreen = useGameStore((s) => s.setScreen);
  const graphics = useGameStore((s) => s.settings.graphics);
  const [exploreModal, setExploreModal] = useState(false);

  const launchAt = (pos: [number, number, number], yaw: number) => {
    resetRuntimeState();
    playerState.position.set(pos[0], pos[1], pos[2]);
    playerState.facing = yaw;
    cameraState.yaw = yaw;
    setExploreModal(false);
    setScreen('playing');
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0b1220] text-white select-none">
      <div className="absolute inset-0">
        <Canvas
          shadows={graphics === 'high'}
          dpr={[1, 1.5]}
          gl={{
            antialias: graphics !== 'low',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
          camera={{ fov: 50, near: 0.2, far: 1200, position: [-496, 17, 158] }}
        >
          <Suspense fallback={null}>
            <SkyAndLighting followPlayer={false} />
            <GroundAndRoads includePhysics={false} />
            <MainGateAndWall includePhysics={false} />
            <SRMCampusBuildings includePhysics={false} zoneFilter={['Transit & Frontage', 'Annexure II', 'Annexure I']} />
            <Vegetation includePhysics={false} />
            <AnimatedMenuCamera />
          </Suspense>
        </Canvas>
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/50 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/35" />

      <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-12">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 rounded-full border border-pink-400/40 bg-slate-950/75 px-3.5 py-1 text-[11px] font-bold tracking-wider text-pink-200 uppercase backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-pink-400" />
            SRMIST Kattankulathur  •  85 Reconstructed Campus Structures
          </div>
          <div className="hidden rounded-full border border-white/10 bg-slate-950/60 px-3 py-1 text-[11px] text-slate-300 backdrop-blur sm:block">
            Main Campus  •  Annexure I  •  Annexure II  •  22 Hostels
          </div>
        </div>

        <div className="my-auto max-w-md">
          <h1 className="text-5xl font-black tracking-tight text-white drop-shadow-lg sm:text-7xl">
            SRM <span className="text-amber-400">LIFE</span>
          </h1>
          <p className="mt-1.5 text-lg font-semibold tracking-wide text-slate-200 sm:text-xl">
            Your Campus. Your World.
          </p>
          <p className="mt-2.5 text-xs leading-relaxed text-slate-300/90 sm:text-sm">
            Step off Potheri Station through the Pink-and-White Main Arch Gate into a geographically faithful 3D recreation of SRM KTR — 26 academic & hangar blocks, 22 hostels, 10 dining spots, and iconic G+15 towers.
          </p>

          <div className="mt-7 flex w-full max-w-xs flex-col gap-2.5">
            <button
              type="button"
              onClick={() => launchAt([-490, 0.8, 136], -Math.PI / 2)}
              className="group flex items-center justify-between rounded-2xl bg-amber-400 px-6 py-3.5 text-sm font-black tracking-wider text-slate-950 shadow-xl shadow-amber-500/20 transition hover:translate-x-0.5 hover:bg-amber-300"
            >
              <span>PLAY</span>
              <span className="text-base transition group-hover:translate-x-1">→</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('customize', false)}
              className="flex items-center justify-between rounded-2xl border border-white/20 bg-slate-950/75 px-6 py-2.5 text-xs font-bold tracking-wider text-white backdrop-blur-md transition hover:border-amber-400/60 hover:bg-slate-900/85 sm:text-sm"
            >
              <span>CHARACTER STUDIO</span>
            </button>

            <button
              type="button"
              onClick={() => setExploreModal(true)}
              className="flex items-center justify-between rounded-2xl border border-white/20 bg-slate-950/70 px-6 py-2.5 text-xs font-bold tracking-wider text-amber-200 backdrop-blur-md transition hover:border-amber-400/60 hover:bg-slate-900/85 sm:text-sm"
            >
              <span>EXPLORE CAMPUS</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('settings')}
              className="flex items-center justify-between rounded-2xl border border-white/15 bg-slate-950/60 px-6 py-2.5 text-xs font-bold tracking-wider text-slate-200 backdrop-blur-md transition hover:border-white/35 hover:bg-slate-900/75 sm:text-sm"
            >
              <span>SETTINGS</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('about')}
              className="flex items-center justify-between rounded-2xl border border-white/15 bg-slate-950/60 px-6 py-2.5 text-xs font-bold tracking-wider text-slate-200 backdrop-blur-md transition hover:border-white/35 hover:bg-slate-900/75 sm:text-sm"
            >
              <span>ABOUT</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
          <div>WASD Move • Shift Sprint • Space Jump • E Interact • M Map (7 Filters) • V Camera</div>
          <div>Anchor: 12.8236°N, 80.0441°E</div>
        </div>
      </div>

      {exploreModal && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-slate-950/96 p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold tracking-widest text-amber-400 uppercase">Campus Zones</div>
                <h2 className="text-xl font-extrabold text-white">Jump to SRM KTR Zone</h2>
              </div>
              <button
                type="button"
                onClick={() => setExploreModal(false)}
                className="rounded-lg border border-white/15 px-3 py-1 text-xs text-slate-300 hover:bg-white/10"
              >
                Close
              </button>
            </div>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {QUICK_SPAWNS.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => launchAt(q.pos, q.yaw)}
                  className="rounded-xl border border-white/10 bg-white/5 p-3 text-left transition hover:border-amber-400/65 hover:bg-amber-400/10"
                >
                  <div className="text-xs font-extrabold text-white">{q.name}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{q.sub}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {screen === 'settings' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
          <SettingsPanel onClose={() => setScreen('menu')} />
        </div>
      )}

      {screen === 'about' && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-slate-950/95 p-6 text-slate-100 shadow-2xl">
            <div className="text-[11px] font-bold tracking-widest text-amber-400 uppercase">Phase 2 Reconstruction</div>
            <h2 className="mt-1 text-2xl font-extrabold text-white">SRM LIFE</h2>
            <p className="text-xs font-medium text-amber-200/90">Your Campus. Your World.</p>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-300 sm:text-sm">
              <p>
                <strong>SRM LIFE</strong> reconstructs **85 real buildings and facilities** across the SRM Institute of Science and Technology, Kattankulathur campus anchored to `12.8236° N, 80.0441° E`.
              </p>
              <p>
                Includes **Main Campus** (20 engineering blocks, Mechanical & Aerospace Hangars, Dr. T. P. Ganesan Auditorium), **Annexure I** (Yellow/Blue/Pink G+15 Tech Park, Orange Tech Park 2, Bioengineering, Raman Research Park, MBA, BEL, Architecture), **Annexure II** (G+15 University Building with Ground/5F/8F food outlets, standalone Central Library, Clock Tower, Java Food Court, Vendhar Square), **22 Hostels**, **Hospitals**, **Aquatic Complex**, and **Potheri Railway Station**.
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
