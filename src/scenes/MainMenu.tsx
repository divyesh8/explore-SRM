import { Suspense, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SRMCampusBuildings } from '../components/Buildings/SRMCampusBuildings';
import { GroundAndRoads } from '../components/Environment/GroundAndRoads';
import { MainGateAndWall } from '../components/Environment/MainGateAndWall';
import { SkyAndLighting } from '../components/Environment/SkyAndLighting';
import { Vegetation } from '../components/Environment/Vegetation';
import { SettingsPanel } from '../components/UI/SettingsPanel';
import { BUILDINGS, localToWorldXZ } from '../data/campusMap';
import { cameraState, playerState, resetRuntimeState, SPAWN_POSITION, SPAWN_YAW } from '../game/GameManager';
import { useGameStore } from '../store/gameStore';

const MENU_GATE = BUILDINGS.find((b) => b.id === 'main-arch-gate');
const MENU_LOOK = BUILDINGS.find((b) => b.id === 'university-building');
const MENU_CAM_ORIGIN = MENU_GATE
  ? localToWorldXZ(MENU_GATE.position[0], MENU_GATE.position[2], MENU_GATE.rotY, -34, 24)
  : [-450, 220];

function AnimatedMenuCamera() {
  const camera = useThree((s) => s.camera);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.1;
    camera.position.set(
      MENU_CAM_ORIGIN[0] + Math.sin(t) * 18,
      20 + Math.sin(t * 0.8) * 2.5,
      MENU_CAM_ORIGIN[1] + Math.cos(t) * 14,
    );
    camera.lookAt(MENU_LOOK?.position[0] ?? -150, 14, MENU_LOOK?.position[2] ?? 60);
  });
  return null;
}

function spawnFacing(id: string, distOutside = 8): { pos: [number, number, number]; yaw: number } {
  const b = BUILDINGS.find((s) => s.id === id);
  if (!b) return { pos: [SPAWN_POSITION.x, SPAWN_POSITION.y, SPAWN_POSITION.z], yaw: SPAWN_YAW };
  const [px, pz] = localToWorldXZ(b.position[0], b.position[2], b.rotY, 0, b.depth * 0.5 + distOutside);
  const dx = b.position[0] - px;
  const dz = b.position[2] - pz;
  return { pos: [px, 0.8, pz], yaw: Math.atan2(-dx, -dz) };
}

const QUICK_SPAWNS: { id: string; name: string; sub: string; pos: [number, number, number]; yaw: number }[] = [
  { id: 'gate', name: 'Pink Main Arch Gate & Potheri Station', sub: 'Primary Campus Entrance off Diagonal GST Road', pos: [SPAWN_POSITION.x, SPAWN_POSITION.y, SPAWN_POSITION.z], yaw: SPAWN_YAW },
  { id: 'ub', name: 'University Building (G+15) & Central Library', sub: 'Annexure II (R2FR) Atrium, UB Canteens & Standalone Library', ...spawnFacing('university-building', 11) },
  { id: 'clock-java', name: 'Clock Tower, Java Food Court & Vendhar Square', sub: 'Central Roundabout (R2FV) & Multi-Stall Food Court', ...spawnFacing('java-food-court', 8) },
  { id: 'techpark', name: 'SRM Tech Park I & Orange Tech Park II', sub: 'Annexure I (G+15 Yellow/Blue/Pink + Tech Park Canteen & Orange Tower)', ...spawnFacing('tech-park', 10) },
  { id: 'auditorium', name: 'Dr. T. P. Ganesan Auditorium', sub: 'R2FW+WM3 Wide Auditorium, Front Ramps & Mini Halls I & II', ...spawnFacing('tp-ganesan-auditorium', 10) },
  { id: 'hangars', name: 'Main Campus Engineering & Hangars', sub: 'Hi-Tech, Main Block, CRC (G+8), Mechanical & Aerospace Hangars', ...spawnFacing('aerospace-hangar', 9) },
  { id: 'hostels', name: 'Hostel Enclaves (Paari, Meenakshi & Sannasi)', sub: 'All 24 Hostels (incl. Began & Kopperundevi G+15) in 3 Clusters', ...spawnFacing('kaari-hostel', 8) },
  { id: 'medical', name: 'Global Hospitals, Sports & Aquatic Complex', sub: 'Mahatma Gandhi Road Hospitals (R2CX) & Dr. T. R. Paarivendhar Pool', ...spawnFacing('srm-global-hospitals', 10) },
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
          camera={{ fov: 50, near: 0.2, far: 1400, position: [MENU_CAM_ORIGIN[0], 20, MENU_CAM_ORIGIN[1]] }}
        >
          <Suspense fallback={null}>
            <SkyAndLighting followPlayer={false} />
            <GroundAndRoads includePhysics={false} />
            <MainGateAndWall includePhysics={false} />
            <SRMCampusBuildings includePhysics={false} zoneFilter={['Transit & Frontage', 'Main Campus', 'Annexure II']} />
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
            SRMIST Kattankulathur  •  89 Road-Aligned Campus Structures
          </div>
          <div className="hidden rounded-full border border-white/10 bg-slate-950/60 px-3 py-1 text-[11px] text-slate-300 backdrop-blur sm:block">
            Main Campus  •  Annexure I  •  Annexure II  •  24 Hostels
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
            Step off Potheri Station across diagonal GST Road through the Pink-and-White Main Arch Gate into a WGS84-aligned 3D digital twin of SRM KTR — 89 road-oriented buildings, 22 roads, 24 hostels, and iconic G+15 towers.
          </p>

          <div className="mt-7 flex w-full max-w-xs flex-col gap-2.5">
            <button
              type="button"
              onClick={() => launchAt([SPAWN_POSITION.x, SPAWN_POSITION.y, SPAWN_POSITION.z], SPAWN_YAW)}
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
