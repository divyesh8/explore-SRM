import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { worldToGeo } from '../../data/campusCoordinates';
import { LANDMARKS } from '../../data/campusLandmarks';
import { BUILDINGS } from '../../data/campusMap';
import { CAMPUS_COLLECTIBLES, CAMPUS_MISSIONS, getDailyChallenges } from '../../data/missions';
import { playerState, triggerWaveEmote, cameraState } from '../../game/GameManager';
import { isTouchDevice } from '../../game/input';
import { releaseLock, requestLock } from '../../hooks/useGameInput';
import { useGameStore } from '../../store/gameStore';
import { MiniMap } from '../Map/MiniMap';

function FpsBadge() {
  const [fps, setFps] = useState(60);
  useEffect(() => {
    let frames = 0;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      frames++;
      if (now - last >= 500) {
        setFps(Math.round((frames * 1000) / (now - last)));
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="rounded-lg border border-white/10 bg-slate-950/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300 backdrop-blur">
      {fps} FPS
    </div>
  );
}

export function HUD() {
  const currentZone = useGameStore((s) => s.currentZone);
  const currentZoneSub = useGameStore((s) => s.currentZoneSub);
  const prompt = useGameStore((s) => s.prompt);
  const sign = useGameStore((s) => s.sign);
  const setSign = useGameStore((s) => s.setSign);
  const dialogue = useGameStore((s) => s.dialogue);
  const advanceDialogue = useGameStore((s) => s.advanceDialogue);
  const setDialogue = useGameStore((s) => s.setDialogue);
  const notifications = useGameStore((s) => s.notifications);
  const discovered = useGameStore((s) => s.discovered);
  const collectedIds = useGameStore((s) => s.collectedIds);
  const completedMissions = useGameStore((s) => s.completedMissions);
  const talkedNpcs = useGameStore((s) => s.talkedNpcs);
  const satCount = useGameStore((s) => s.satCount);
  const seated = useGameStore((s) => s.seated);
  const navTargetId = useGameStore((s) => s.navTargetId);
  const setNavTarget = useGameStore((s) => s.setNavTarget);
  const cameraMode = useGameStore((s) => s.cameraMode);
  const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
  const alignmentDebug = useGameStore((s) => s.alignmentDebug);
  const toggleAlignmentDebug = useGameStore((s) => s.toggleAlignmentDebug);
  const topDownCamera = useGameStore((s) => s.topDownCamera);
  const toggleTopDownCamera = useGameStore((s) => s.toggleTopDownCamera);
  const inspectMode = useGameStore((s) => s.inspectMode);
  const inspectBuildingId = useGameStore((s) => s.inspectBuildingId);
  const setInspectMode = useGameStore((s) => s.setInspectMode);
  const setInspectBuildingId = useGameStore((s) => s.setInspectBuildingId);
  const debugLayers = useGameStore((s) => s.debugLayers);
  const toggleDebugLayer = useGameStore((s) => s.toggleDebugLayer);
  const currentZoneId = useGameStore((s) => s.currentZoneId);
  const timeOfDay = useGameStore((s) => s.settings.timeOfDay);
  const showFps = useGameStore((s) => s.settings.showFps);
  const paused = useGameStore((s) => s.paused);
  const setPaused = useGameStore((s) => s.setPaused);
  const openMapDirect = useGameStore((s) => s.openMapDirect);

  const [locked, setLocked] = useState(Boolean(document.pointerLockElement));
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [coordsTick, setCoordsTick] = useState({ x: 0, z: 0, lat: 12.8236, lon: 80.0441 });
  const touch = isTouchDevice();

  useEffect(() => {
    if (!alignmentDebug && inspectMode === 'play') return;
    const id = window.setInterval(() => {
      const px = playerState.position.x;
      const pz = playerState.position.z;
      const g = worldToGeo(px, pz);
      setCoordsTick({ x: Math.round(px), z: Math.round(pz), lat: g.lat, lon: g.lon });
    }, 200);
    return () => window.clearInterval(id);
  }, [alignmentDebug, inspectMode]);

  const inspectedBuilding = BUILDINGS.find((b) => b.id === inspectBuildingId) ?? BUILDINGS[0];
  const inspectedIdx = BUILDINGS.findIndex((b) => b.id === inspectedBuilding.id);

  useEffect(() => {
    const onLock = () => setLocked(Boolean(document.pointerLockElement));
    document.addEventListener('pointerlockchange', onLock);
    return () => document.removeEventListener('pointerlockchange', onLock);
  }, []);

  const totalDiscoverable = LANDMARKS.filter((l) => l.discoverable).length;
  const activeMission = CAMPUS_MISSIONS.find((m) => !completedMissions.includes(m.id)) ?? null;
  const daily = getDailyChallenges({ talkedNpcs, satCount, collectedIds, discovered });
  const navLm = LANDMARKS.find((l) => l.id === navTargetId);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3.5 sm:p-5">
      {/* Top Row */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-Left: Location Identity, Player Status & Collapsible Missions Tracker */}
        <div className="flex max-w-xs flex-col gap-2">
          <div className="rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-2.5 shadow-lg backdrop-blur-md">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_#f5c542]" />
                <span className="text-[10px] font-bold tracking-widest text-amber-300/95 uppercase">
                  SRMIST KATTANKULATHUR
                </span>
              </div>
              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase text-slate-300">
                {seated ? 'Seated' : dialogue ? 'Conversing' : 'Exploring'}
              </span>
            </div>
            <div className="mt-0.5 text-sm font-extrabold text-white sm:text-base">
              {currentZone ?? 'GST Road & Potheri Approach'}
            </div>
            {currentZoneSub && <div className="text-xs font-semibold text-sky-300">{currentZoneSub}</div>}
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
              <span className="capitalize">{timeOfDay}</span>
              <span>•</span>
              <span>
                Landmarks <strong className="text-slate-200">{discovered.length}/{totalDiscoverable}</strong>
              </span>
              <span>•</span>
              <span>
                Tokens <strong className="text-amber-300">{collectedIds.length}/{CAMPUS_COLLECTIBLES.length}</strong>
              </span>
            </div>
          </div>

          {/* Active Navigation Guide Pill */}
          {navLm && (
            <div className="pointer-events-auto flex items-center justify-between rounded-xl border border-sky-400/40 bg-slate-950/80 px-3 py-1.5 text-xs backdrop-blur-md">
              <span className="truncate font-semibold text-sky-300">Guide: {navLm.shortName}</span>
              <button
                type="button"
                onClick={() => setNavTarget(null)}
                className="ml-2 text-[11px] font-bold text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
          )}

          {/* Compact Campus Missions & Daily Challenges Drawer */}
          <div className="pointer-events-auto">
            <button
              type="button"
              onClick={() => setMissionsOpen((o) => !o)}
              className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2 text-left text-xs backdrop-blur-md transition hover:border-amber-400/60"
            >
              <div>
                <div className="text-[10px] font-bold tracking-wider text-amber-300 uppercase">
                  Campus Missions ({completedMissions.length}/{CAMPUS_MISSIONS.length})
                </div>
                <div className="truncate font-medium text-slate-200">
                  {activeMission ? activeMission.title : 'All Core Missions Complete!'}
                </div>
              </div>
              <span className="ml-2 text-slate-400">{missionsOpen ? '▲' : '▼'}</span>
            </button>

            {missionsOpen && (
              <div className="mt-1.5 max-h-64 space-y-2.5 overflow-y-auto rounded-2xl border border-white/15 bg-slate-950/90 p-3 text-xs shadow-xl backdrop-blur-xl">
                <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                  Click any mission to set 3D Route Guide
                </div>
                {CAMPUS_MISSIONS.map((m) => {
                  const done = completedMissions.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setNavTarget(m.targetLandmarkId)}
                      className={`w-full rounded-xl border p-2 text-left transition ${
                        done
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                          : 'border-white/10 bg-white/5 text-slate-200 hover:border-amber-400/50'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>{m.title}</span>
                        <span className="text-[10px]">{done ? '✓' : 'Guide →'}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">{m.description}</div>
                    </button>
                  );
                })}

                <div className="border-t border-white/10 pt-2">
                  <div className="text-[10px] font-bold tracking-wider text-amber-300 uppercase">
                    Daily Campus Challenges
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {daily.map((d) => (
                      <div key={d.id} className="flex items-center justify-between text-[11px]">
                        <span className={d.done ? 'text-emerald-300 line-through' : 'text-slate-300'}>{d.title}</span>
                        <span className="font-mono text-slate-400">
                          {d.current}/{d.goal}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {showFps && (
            <div className="w-fit">
              <FpsBadge />
            </div>
          )}

          {(alignmentDebug || inspectMode !== 'play') && (
            <div className="pointer-events-auto rounded-xl border border-cyan-400/50 bg-slate-950/92 px-3 py-2.5 font-mono text-[10px] text-cyan-100 shadow-lg backdrop-blur">
              <div className="flex items-center justify-between font-bold text-cyan-300">
                <span>DEV CAMPUS INSPECTOR (1:1)</span>
                <span className="text-amber-300">NORTH ↑ (-Z)</span>
              </div>
              {/* 3-Mode Camera Switcher (Section 14) */}
              <div className="mt-1.5 grid grid-cols-3 gap-1">
                {([
                  ['play', 'Play'],
                  ['ortho', 'Top [T]'],
                  ['building', '360° [B]'],
                ] as const).map(([m, label]) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setInspectMode(m);
                      if (m !== 'play') releaseLock();
                    }}
                    className={`rounded-md px-1.5 py-1 text-[10px] font-bold transition ${
                      inspectMode === m
                        ? 'bg-cyan-400 text-slate-950'
                        : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="mt-1.5 text-slate-200">
                Player: ({coordsTick.x}m, {coordsTick.z}m) • {coordsTick.lat.toFixed(5)}°N, {coordsTick.lon.toFixed(5)}°E
              </div>
              {inspectMode === 'building' && inspectedBuilding && (
                <div className="mt-2 space-y-1.5 border-t border-white/10 pt-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setInspectBuildingId(BUILDINGS[(inspectedIdx - 1 + BUILDINGS.length) % BUILDINGS.length].id)}
                      className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-bold hover:bg-white/15"
                    >
                      ◀
                    </button>
                    <select
                      value={inspectedBuilding.id}
                      onChange={(e) => setInspectBuildingId(e.target.value)}
                      className="min-w-0 flex-1 rounded border border-white/15 bg-slate-900 px-1.5 py-0.5 text-[10px] text-amber-200 outline-none"
                    >
                      {BUILDINGS.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.shortName}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setInspectBuildingId(BUILDINGS[(inspectedIdx + 1) % BUILDINGS.length].id)}
                      className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-bold hover:bg-white/15"
                    >
                      ▶
                    </button>
                  </div>
                  <div className="text-[9.5px] leading-relaxed text-slate-300">
                    <div className="font-bold text-amber-200">{inspectedBuilding.name}</div>
                    <div>
                      <span className="text-slate-400">ID:</span> {inspectedBuilding.id} ({inspectedBuilding.verificationStatus})
                    </div>
                    <div>
                      <span className="text-slate-400">Floors & Height:</span> {inspectedBuilding.floorLabel} • {inspectedBuilding.height}m
                    </div>
                    <div>
                      <span className="text-slate-400">Footprint:</span> {inspectedBuilding.width}m × {inspectedBuilding.depth}m ({inspectedBuilding.footprintShape})
                    </div>
                    <div>
                      <span className="text-slate-400">Entrance & Road:</span> ({inspectedBuilding.entranceWorld[0]}m, {inspectedBuilding.entranceWorld[1]}m) → {inspectedBuilding.frontingRoadId}
                    </div>
                    <div>
                      <span className="text-slate-400">WGS84:</span> {inspectedBuilding.lat.toFixed(5)}°N, {inspectedBuilding.lon.toFixed(5)}°E • Rot {Math.round((inspectedBuilding.rotY * 180) / Math.PI)}°
                    </div>
                  </div>
                  {/* One-click 4-Side + Elevated + Top Camera Angle Presets (Section 8) */}
                  <div className="grid grid-cols-6 gap-1 pt-0.5">
                    {([
                      ['front', 'Front'],
                      ['right', 'Right'],
                      ['rear', 'Rear'],
                      ['left', 'Left'],
                      ['elevated', 'Elev'],
                      ['top', 'Top'],
                    ] as const).map(([preset, lbl]) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          cameraState.buildingInspectPreset = preset;
                        }}
                        className="rounded border border-cyan-400/40 bg-cyan-500/15 px-1 py-0.5 text-[9px] font-bold text-cyan-100 hover:bg-cyan-400/30"
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const dx = inspectedBuilding.position[0] - inspectedBuilding.navPoint[0];
                      const dz = inspectedBuilding.position[2] - inspectedBuilding.navPoint[1];
                      playerState.teleport = {
                        position: new THREE.Vector3(inspectedBuilding.navPoint[0], 0.35, inspectedBuilding.navPoint[1]),
                        facing: Math.atan2(-dx, -dz),
                      };
                      setInspectMode('play');
                    }}
                    className="w-full rounded border border-emerald-400/50 bg-emerald-500/15 px-2 py-0.5 text-[9.5px] font-bold text-emerald-200 hover:bg-emerald-500/30"
                  >
                    Walk Here (Teleport to Entrance)
                  </button>
                  <div className="text-[9px] text-amber-200">Drag / A-D-W-S orbit • Scroll zoom • Emerald = Entrance • B exit</div>
                </div>
              )}
              {inspectMode === 'ortho' && (
                <div className="mt-1.5 space-y-1">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        cameraState.topDownCenter.set(-705, 245);
                        cameraState.topDownHeight = 1650;
                      }}
                      className="flex-1 rounded border border-amber-400/50 bg-amber-400/15 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-200 hover:bg-amber-400/25"
                    >
                      Station → NH32 → Gate 4
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        cameraState.topDownCenter.set(-140, 55);
                        cameraState.topDownHeight = 6800;
                      }}
                      className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[9.5px] font-bold text-slate-200 hover:bg-white/15"
                    >
                      Full 1:1
                    </button>
                  </div>
                  <div className="text-[9px] text-amber-200">
                    Ortho Map: WASD pan • Scroll zoom • T exit
                  </div>
                </div>
              )}
              {alignmentDebug && (
                <div className="mt-2 border-t border-white/10 pt-1.5">
                  <div className="mb-1 text-[9px] font-bold text-cyan-300 uppercase">Debug Layers (13 Toggles)</div>
                  <div className="flex flex-wrap gap-1">
                    {([
                      ['campusBoundary', 'Footprints+Rds'],
                      ['pedestrianPaths', 'Walkways'],
                      ['colliders', 'Colliders'],
                      ['gstHighway', 'NH32'],
                      ['railwayTracks', 'Tracks'],
                      ['railwayStation', 'Station'],
                      ['overbridge', 'FOB'],
                      ['externalRoads', 'ExtRds'],
                      ['externalBuildings', 'Potheri'],
                      ['walls', 'Walls'],
                      ['trees', 'Trees'],
                      ['streetlights', 'Lights'],
                      ['geoGrid', 'Grid'],
                    ] as const).map(([key, lbl]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => toggleDebugLayer(key)}
                        className={`rounded px-1.5 py-0.5 text-[9px] font-bold transition ${
                          debugLayers[key]
                            ? 'bg-cyan-400/30 text-cyan-100 ring-1 ring-cyan-400/60'
                            : 'bg-white/5 text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top-Center Discovery & Mission Toasts */}
        <div className="flex max-w-md flex-col items-center gap-2 pt-1">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`animate-[fadeIn_0.25s_ease-out] rounded-2xl border px-4 py-2.5 text-center shadow-2xl backdrop-blur-md ${
                n.kind === 'mission'
                  ? 'border-emerald-400/55 bg-slate-950/92'
                  : 'border-amber-400/45 bg-slate-950/88'
              }`}
            >
              <div className={`text-xs font-extrabold tracking-wide ${n.kind === 'mission' ? 'text-emerald-300' : 'text-amber-300'}`}>
                {n.title}
              </div>
              {n.body && <div className="mt-0.5 text-[11px] text-slate-300">{n.body}</div>}
            </div>
          ))}
        </div>

        {/* Top-Right MiniMap & Quick Controls */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <MiniMap
            onOpenFullMap={() => {
              releaseLock();
              openMapDirect();
            }}
          />
          <div className="flex flex-wrap justify-end gap-1.5">
            <button
              type="button"
              onClick={triggerWaveEmote}
              className="rounded-xl border border-white/15 bg-slate-950/75 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 backdrop-blur transition hover:border-amber-400/60"
              title="Wave Greeting Emote (H)"
            >
              Wave [H]
            </button>
            <button
              type="button"
              onClick={toggleCameraMode}
              className="rounded-xl border border-white/15 bg-slate-950/75 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 backdrop-blur transition hover:border-amber-400/60"
              title="Switch Camera Perspective (V)"
            >
              {cameraMode === 'third' ? '3rd [V]' : '1st [V]'}
            </button>
            <button
              type="button"
              onClick={() => {
                toggleTopDownCamera();
                if (!topDownCamera) releaseLock();
              }}
              className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur transition ${
                inspectMode === 'ortho'
                  ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                  : 'border-white/15 bg-slate-950/75 text-slate-200 hover:border-cyan-400/60'
              }`}
              title="Top-Down Orthographic Campus Camera (T)"
            >
              Top [T]
            </button>
            <button
              type="button"
              onClick={() => {
                if (inspectMode === 'building') {
                  setInspectMode('play');
                } else {
                  setInspectMode('building', currentZoneId ?? inspectBuildingId ?? 'university-building');
                  releaseLock();
                }
              }}
              className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur transition ${
                inspectMode === 'building'
                  ? 'border-amber-400 bg-amber-500/25 text-amber-100'
                  : 'border-white/15 bg-slate-950/75 text-slate-200 hover:border-amber-400/60'
              }`}
              title="360° Building Inspection Camera (B)"
            >
              Inspect [B]
            </button>
            <button
              type="button"
              onClick={toggleAlignmentDebug}
              className={`rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold backdrop-blur transition ${
                alignmentDebug
                  ? 'border-cyan-400 bg-cyan-500/25 text-cyan-100'
                  : 'border-white/15 bg-slate-950/75 text-slate-200 hover:border-cyan-400/60'
              }`}
              title="Toggle Alignment Debug Overlay (F3)"
            >
              Grid [F3]
            </button>
            <button
              type="button"
              onClick={() => {
                releaseLock();
                setPaused(true);
              }}
              className="rounded-xl border border-white/15 bg-slate-950/75 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 backdrop-blur transition hover:border-amber-400/60"
              title="Pause Menu (ESC)"
            >
              Menu [ESC]
            </button>
          </div>
        </div>
      </div>

      {cameraMode === 'first' && !paused && !sign && !dialogue && (
        <div className="pointer-events-none fixed top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80 shadow-[0_0_4px_rgba(0,0,0,0.9)]" />
      )}

      {/* Bottom Row: Interaction Prompt, NPC Dialogue Box, or Controls Hint */}
      <div className="flex flex-col items-center gap-2.5 pb-1">
        {dialogue && (
          <div className="pointer-events-auto w-full max-w-xl rounded-2xl border border-amber-400/45 bg-slate-950/94 p-5 text-slate-100 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-extrabold text-amber-300">{dialogue.npcName}</div>
                <div className="text-[11px] text-slate-400">{dialogue.role}</div>
              </div>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-slate-300">
                {dialogue.index + 1} / {dialogue.lines.length}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">“{dialogue.lines[dialogue.index]}”</p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDialogue(null);
                  requestLock();
                }}
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
              >
                Leave
              </button>
              <button
                type="button"
                onClick={() => {
                  advanceDialogue();
                  if (!useGameStore.getState().dialogue) requestLock();
                }}
                className="rounded-xl bg-amber-400 px-4 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
              >
                {dialogue.index + 1 < dialogue.lines.length ? 'Next [E]' : 'Finish [E]'}
              </button>
            </div>
          </div>
        )}

        {prompt && !paused && !sign && !dialogue && (
          <div className="flex items-center gap-2 rounded-full border border-amber-400/50 bg-slate-950/90 px-4 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-md sm:text-sm">
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-amber-400 px-1.5 text-[11px] font-extrabold text-slate-950">
              E
            </span>
            <span>{prompt}</span>
          </div>
        )}

        {!touch && !locked && !paused && !sign && !dialogue && (
          <button
            type="button"
            onClick={() => requestLock()}
            className="pointer-events-auto rounded-full border border-white/20 bg-slate-950/80 px-3.5 py-1 text-[11px] font-medium text-slate-200 shadow-lg backdrop-blur transition hover:border-amber-400/60"
          >
            Click screen to lock camera • WASD Move • Shift Sprint • Space Jump • E Interact • M Map • H Wave
          </button>
        )}
      </div>

      {/* Campus Signboard Reader Modal */}
      {sign && (
        <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-amber-400/35 bg-slate-950/95 p-6 text-slate-100 shadow-2xl">
            <div className="text-[11px] font-bold tracking-widest text-amber-300 uppercase">Campus Directory & Info</div>
            <h3 className="mt-1 text-lg font-bold text-white">{sign.title}</h3>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-300">{sign.body}</p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSign(null);
                  requestLock();
                }}
                className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300"
              >
                Close [E]
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
