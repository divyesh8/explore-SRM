import { useMemo, useState } from 'react';
import * as THREE from 'three';
import {
  BUILDINGS,
  CAMPUS_WALL_X,
  computeCampusRoute,
  FOOTPATHS,
  GATE_Z_CENTER,
  GATE_Z_HALF,
  GREEN_AREAS,
  PARKING,
  ROADS,
  WORLD_BOUNDS,
} from '../../data/campusMap';
import { LANDMARKS } from '../../data/landmarks';
import { playerState, SPAWN_POSITION, SPAWN_YAW } from '../../game/GameManager';
import { requestLock } from '../../hooks/useGameInput';
import { useGameStore } from '../../store/gameStore';

export function CampusMapModal({ onClose }: { onClose: () => void }) {
  const discovered = useGameStore((s) => s.discovered);
  const navTargetId = useGameStore((s) => s.navTargetId);
  const setNavTarget = useGameStore((s) => s.setNavTarget);
  const setPaused = useGameStore((s) => s.setPaused);

  const [zoom, setZoom] = useState(1.08);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState<null | { sx: number; sy: number; px: number; py: number }>(null);
  const [selectedId, setSelectedId] = useState<string | null>(navTargetId ?? 'university-building');

  const discoverables = LANDMARKS.filter((l) => l.discoverable);
  const px = playerState.position.x;
  const pz = playerState.position.z;

  const baseW = WORLD_BOUNDS.x2 - WORLD_BOUNDS.x1; // 525
  const baseH = WORLD_BOUNDS.z2 - WORLD_BOUNDS.z1; // 380
  const vw = baseW / zoom;
  const vh = baseH / zoom;
  const cx = (WORLD_BOUNDS.x1 + WORLD_BOUNDS.x2) / 2 - pan.x;
  const cz = (WORLD_BOUNDS.z1 + WORLD_BOUNDS.z2) / 2 - pan.y;
  const viewBox = `${cx - vw / 2} ${cz - vh / 2} ${vw} ${vh}`;

  const selected = LANDMARKS.find((l) => l.id === selectedId) ?? null;

  const previewRoute = useMemo(() => {
    const activeId = selectedId ?? navTargetId;
    const lm = LANDMARKS.find((l) => l.id === activeId);
    const pt = lm?.navTarget ?? (lm?.mapLabel ? [lm.mapLabel.x, lm.mapLabel.z] : null);
    if (!pt) return null;
    return computeCampusRoute(px, pz, pt[0], pt[1]);
  }, [selectedId, navTargetId, px, pz]);

  const handleSetGuide = (id: string) => {
    setNavTarget(id);
    setPaused(false);
    onClose();
    requestLock();
  };

  const handleTeleport = (pt: [number, number]) => {
    playerState.teleport = { position: new THREE.Vector3(pt[0], 0.3, pt[1]) };
    setPaused(false);
    onClose();
    requestLock();
  };

  return (
    <div className="flex h-full max-h-[86vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950/95 text-slate-100 shadow-2xl backdrop-blur-xl md:flex-row">
      {/* Interactive SVG Campus Map */}
      <div className="relative flex-1 overflow-hidden bg-[#17231a]">
        <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-xl border border-amber-400/30 bg-slate-950/85 px-3.5 py-2 backdrop-blur">
          <div className="text-xs font-extrabold tracking-wider text-amber-300 uppercase">
            SRM KTR Interactive Campus Map
          </div>
          <div className="text-[11px] text-slate-400">
            Select any landmark to preview road route, set 3D guide, or fast-travel
          </div>
        </div>

        <div className="absolute right-3 bottom-3 z-10 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3.5, z * 1.25))}
            className="h-8 w-8 rounded-lg border border-white/15 bg-slate-900/90 text-sm font-bold hover:border-amber-400/60"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, z / 1.25))}
            className="h-8 w-8 rounded-lg border border-white/15 bg-slate-900/90 text-sm font-bold hover:border-amber-400/60"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => {
              setPan({ x: 22.5 - px, y: -25 - pz });
              setZoom(1.7);
            }}
            className="rounded-lg border border-white/15 bg-slate-900/90 px-2 py-1 text-[10px] font-bold hover:border-sky-400/60"
          >
            YOU
          </button>
        </div>

        <svg
          viewBox={viewBox}
          className="h-[44vh] w-full cursor-grab active:cursor-grabbing md:h-full"
          onWheel={(e) => {
            e.preventDefault();
            setZoom((z) => Math.max(0.85, Math.min(3.6, z * (e.deltaY < 0 ? 1.12 : 0.89))));
          }}
          onPointerDown={(e) => {
            (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
            setDrag({ sx: e.clientX, sy: e.clientY, px: pan.x, py: pan.y });
          }}
          onPointerMove={(e) => {
            if (!drag) return;
            const scale = 0.72 / zoom;
            setPan({
              x: drag.px + (e.clientX - drag.sx) * scale,
              y: drag.py + (e.clientY - drag.sy) * scale,
            });
          }}
          onPointerUp={() => setDrag(null)}
        >
          <rect x={WORLD_BOUNDS.x1} y={WORLD_BOUNDS.z1} width={baseW} height={baseH} fill="#1f3023" />

          {GREEN_AREAS.map((g) => (
            <rect
              key={g.id}
              x={g.x1}
              y={g.z1}
              width={g.x2 - g.x1}
              height={g.z2 - g.z1}
              fill={g.kind === 'water' ? '#1c4f6e' : g.kind === 'field' ? '#386331' : '#2d5129'}
              stroke={g.kind === 'water' ? '#38bdf8' : '#4a7a43'}
              strokeWidth={0.7}
            />
          ))}

          {PARKING.map((p, i) => (
            <rect key={i} x={p.x1} y={p.z1} width={p.x2 - p.x1} height={p.z2 - p.z1} fill="#383e47" />
          ))}

          {FOOTPATHS.map((f, i) => (
            <rect key={i} x={f.x1} y={f.z1} width={f.x2 - f.x1} height={f.z2 - f.z1} fill="#6e6961" />
          ))}

          {ROADS.map((r) => (
            <rect key={r.id} x={r.x1} y={r.z1} width={r.x2 - r.x1} height={r.z2 - r.z1} fill="#4a515d" />
          ))}

          {/* Boundary wall */}
          <line x1={CAMPUS_WALL_X} y1={WORLD_BOUNDS.z1} x2={CAMPUS_WALL_X} y2={GATE_Z_CENTER - GATE_Z_HALF} stroke="#e5d6b8" strokeWidth={1.8} />
          <line x1={CAMPUS_WALL_X} y1={GATE_Z_CENTER + GATE_Z_HALF} x2={CAMPUS_WALL_X} y2={WORLD_BOUNDS.z2} stroke="#e5d6b8" strokeWidth={1.8} />

          {/* Buildings */}
          {BUILDINGS.map((b) => (
            <rect
              key={b.id}
              x={b.x1}
              y={b.z1}
              width={b.x2 - b.x1}
              height={b.z2 - b.z1}
              fill={b.color}
              stroke="#0b1220"
              strokeWidth={1.1}
              rx={1.2}
            />
          ))}

          {/* Walkable Road Navigation Route Preview */}
          {previewRoute && previewRoute.length > 1 && (
            <polyline
              points={previewRoute.map(([rx, rz]) => `${rx},${rz}`).join(' ')}
              fill="none"
              stroke="#f5c542"
              strokeWidth={2.6}
              strokeDasharray="5 3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Landmark Pins & Labels */}
          {discoverables.map((lm) => {
            if (!lm.mapLabel) return null;
            const isDisc = discovered.includes(lm.id);
            const isSel = selectedId === lm.id;
            const isNav = navTargetId === lm.id;
            return (
              <g
                key={lm.id}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedId(lm.id);
                }}
              >
                <circle
                  cx={lm.mapLabel.x}
                  cy={lm.mapLabel.z}
                  r={isSel ? 6.2 : 4.5}
                  fill={isNav ? '#38bdf8' : isDisc ? '#f5c542' : '#94a3b8'}
                  stroke="#0b1220"
                  strokeWidth={1.4}
                />
                <text
                  x={lm.mapLabel.x}
                  y={lm.mapLabel.z - 7.2}
                  textAnchor="middle"
                  fill={isSel ? '#fde68a' : '#f8fafc'}
                  fontSize={6.2}
                  fontWeight={700}
                  style={{ paintOrder: 'stroke', stroke: '#0b1220', strokeWidth: '2px' }}
                >
                  {lm.shortName}
                </text>
              </g>
            );
          })}

          {/* Player Marker */}
          <g transform={`translate(${px}, ${pz}) rotate(${(-playerState.facing * 180) / Math.PI})`}>
            <circle r={8.5} fill="rgba(56,189,248,0.22)" />
            <polygon points="0,-7 5,5.5 0,2.5 -5,5.5" fill="#38bdf8" stroke="#0b1220" strokeWidth={1.3} />
          </g>
        </svg>
      </div>

      {/* Right Navigation & Discovery Panel */}
      <div className="flex w-full flex-col justify-between border-t border-white/10 p-5 md:w-88 md:border-t-0 md:border-l">
        <div className="flex flex-col overflow-hidden">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-white">SRM KTR Landmarks</h3>
            <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-300">
              {discovered.length} / {discoverables.length} Visited
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-amber-400 transition-all"
              style={{ width: `${(discovered.length / Math.max(1, discoverables.length)) * 100}%` }}
            />
          </div>

          {navTargetId && (
            <div className="mt-3 flex items-center justify-between rounded-xl border border-sky-400/40 bg-sky-500/10 px-3 py-2 text-xs">
              <span className="font-semibold text-sky-200">
                Guiding to: {LANDMARKS.find((l) => l.id === navTargetId)?.shortName}
              </span>
              <button
                type="button"
                onClick={() => setNavTarget(null)}
                className="font-bold text-sky-300 hover:text-white"
              >
                Clear
              </button>
            </div>
          )}

          <div className="mt-3 max-h-56 space-y-1.5 overflow-y-auto pr-1">
            {discoverables.map((lm) => {
              const isDisc = discovered.includes(lm.id);
              return (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => setSelectedId(lm.id)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                    selectedId === lm.id
                      ? 'border-amber-400/75 bg-amber-400/15 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span className="truncate pr-2 font-semibold">{lm.shortName}</span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isDisc ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isDisc ? 'Visited' : 'New'}
                  </span>
                </button>
              );
            })}
          </div>

          {selected && (
            <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-300">{selected.shortName}</span>
                <span className="text-[10px] text-slate-400">
                  {selected.verified ? 'Verified KTR' : 'Approx. Zone'}
                </span>
              </div>
              <p className="mt-1 leading-relaxed text-slate-300">{selected.description}</p>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleSetGuide(selected.id)}
                  className="flex-1 rounded-lg bg-amber-400 py-1.5 text-[11px] font-extrabold text-slate-950 transition hover:bg-amber-300"
                >
                  Set 3D Route Guide
                </button>
                {selected.navTarget && (
                  <button
                    type="button"
                    onClick={() => handleTeleport(selected.navTarget!)}
                    className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/20"
                  >
                    Jump Here
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="mt-3 flex gap-2 border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={() => {
              playerState.teleport = { position: SPAWN_POSITION.clone(), facing: SPAWN_YAW };
              setPaused(false);
              onClose();
              requestLock();
            }}
            className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            Main Arch Gate
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
