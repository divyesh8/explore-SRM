import { useState } from 'react';
import * as THREE from 'three';
import { BUILDINGS, CAMPUS_WALL_Z, FOOTPATHS, GATE_HALF_WIDTH, GREEN_AREAS, PARKING, ROADS, WORLD_BOUNDS } from '../../data/campusMap';
import { LANDMARKS } from '../../data/landmarks';
import { playerState, SPAWN_POSITION, SPAWN_YAW } from '../../game/GameManager';
import { requestLock } from '../../hooks/useGameInput';
import { useGameStore } from '../../store/gameStore';

export function CampusMapModal({ onClose }: { onClose: () => void }) {
  const discovered = useGameStore((s) => s.discovered);
  const setPaused = useGameStore((s) => s.setPaused);

  const [zoom, setZoom] = useState(1.15);
  const [pan, setPan] = useState({ x: 0, y: -15 });
  const [drag, setDrag] = useState<null | { sx: number; sy: number; px: number; py: number }>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const discoverables = LANDMARKS.filter((l) => l.discoverable);
  const px = playerState.position.x;
  const pz = playerState.position.z;

  const baseW = WORLD_BOUNDS.x2 - WORLD_BOUNDS.x1; // 240
  const baseH = WORLD_BOUNDS.z2 - WORLD_BOUNDS.z1; // 270
  const vw = baseW / zoom;
  const vh = baseH / zoom;
  const cx = (WORLD_BOUNDS.x1 + WORLD_BOUNDS.x2) / 2 - pan.x;
  const cz = (WORLD_BOUNDS.z1 + WORLD_BOUNDS.z2) / 2 - pan.y;
  const viewBox = `${cx - vw / 2} ${cz - vh / 2} ${vw} ${vh}`;

  const selected = LANDMARKS.find((l) => l.id === selectedId) ?? null;

  const handleReturnToGate = () => {
    playerState.teleport = { position: SPAWN_POSITION.clone(), facing: SPAWN_YAW };
    setPaused(false);
    onClose();
    requestLock();
  };

  const handleTeleportLandmark = (x: number, z: number) => {
    // Place player safely outside building centers if needed
    const safePos =
      selectedId === 'academic-block'
        ? new THREE.Vector3(16, 0.2, 62)
        : selectedId === 'canteen'
          ? new THREE.Vector3(-16, 0.2, 69)
          : selectedId === 'block-b'
            ? new THREE.Vector3(13, 0.2, -27)
            : selectedId === 'hidden-water-tank'
              ? new THREE.Vector3(80, 0.2, -55)
              : new THREE.Vector3(x, 0.2, z + 3);
    playerState.teleport = { position: safePos };
    setPaused(false);
    onClose();
    requestLock();
  };

  return (
    <div className="flex h-full max-h-[84vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950/92 text-slate-100 shadow-2xl backdrop-blur-xl md:flex-row">
      {/* Interactive SVG Map Viewport */}
      <div className="relative flex-1 overflow-hidden bg-[#1a261d]">
        <div className="pointer-events-none absolute top-3 left-3 z-10 rounded-lg border border-amber-400/30 bg-slate-950/80 px-3 py-1.5 backdrop-blur">
          <div className="text-xs font-bold tracking-wider text-amber-300 uppercase">Campus Map (Phase 1 Prototype)</div>
          <div className="text-[11px] text-slate-400">Drag to pan • Scroll to zoom • Click a landmark</div>
        </div>

        {/* Zoom & recenter controls */}
        <div className="absolute right-3 bottom-3 z-10 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(3.2, z * 1.25))}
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
              setPan({ x: -px, y: 25 - pz });
              setZoom(1.6);
            }}
            title="Center on Player"
            className="rounded-lg border border-white/15 bg-slate-900/90 px-2 py-1 text-[10px] font-semibold hover:border-sky-400/60"
          >
            YOU
          </button>
        </div>

        <svg
          viewBox={viewBox}
          className="h-[46vh] w-full cursor-grab active:cursor-grabbing md:h-full"
          onWheel={(e) => {
            e.preventDefault();
            setZoom((z) => Math.max(0.85, Math.min(3.4, z * (e.deltaY < 0 ? 1.12 : 0.89))));
          }}
          onPointerDown={(e) => {
            (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
            setDrag({ sx: e.clientX, sy: e.clientY, px: pan.x, py: pan.y });
          }}
          onPointerMove={(e) => {
            if (!drag) return;
            const scale = 0.42 / zoom;
            setPan({
              x: drag.px + (e.clientX - drag.sx) * scale,
              y: drag.py + (e.clientY - drag.sy) * scale,
            });
          }}
          onPointerUp={() => setDrag(null)}
        >
          {/* Base ground */}
          <rect
            x={WORLD_BOUNDS.x1}
            y={WORLD_BOUNDS.z1}
            width={baseW}
            height={baseH}
            fill="#233426"
          />

          {/* Green areas */}
          {GREEN_AREAS.map((g) => (
            <rect
              key={g.id}
              x={g.x1}
              y={g.z1}
              width={g.x2 - g.x1}
              height={g.z2 - g.z1}
              fill={g.kind === 'field' ? '#365e30' : '#2e522a'}
              stroke="#487842"
              strokeWidth={0.5}
            />
          ))}

          {/* Parking */}
          {PARKING.map((p, i) => (
            <rect key={i} x={p.x1} y={p.z1} width={p.x2 - p.x1} height={p.z2 - p.z1} fill="#393f48" />
          ))}

          {/* Footpaths */}
          {FOOTPATHS.map((f, i) => (
            <rect key={i} x={f.x1} y={f.z1} width={f.x2 - f.x1} height={f.z2 - f.z1} fill="#706b63" />
          ))}

          {/* Roads */}
          {ROADS.map((r) => (
            <rect key={r.id} x={r.x1} y={r.z1} width={r.x2 - r.x1} height={r.z2 - r.z1} fill="#4b515c" />
          ))}

          {/* Boundary wall */}
          <line x1={WORLD_BOUNDS.x1} y1={CAMPUS_WALL_Z} x2={-GATE_HALF_WIDTH} y2={CAMPUS_WALL_Z} stroke="#e2d3b5" strokeWidth={1.3} />
          <line x1={GATE_HALF_WIDTH} y1={CAMPUS_WALL_Z} x2={WORLD_BOUNDS.x2} y2={CAMPUS_WALL_Z} stroke="#e2d3b5" strokeWidth={1.3} />

          {/* Buildings */}
          {BUILDINGS.map((b) => (
            <g key={b.id}>
              <rect
                x={b.x1}
                y={b.z1}
                width={b.x2 - b.x1}
                height={b.z2 - b.z1}
                fill={b.enterable ? '#ddb871' : '#9c9385'}
                stroke="#0f172a"
                strokeWidth={0.8}
                rx={0.8}
              />
            </g>
          ))}

          {/* Landmark markers & labels */}
          {discoverables.map((lm) => {
            if (!lm.mapLabel) return null;
            const isDisc = discovered.includes(lm.id);
            const isSel = selectedId === lm.id;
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
                  r={isSel ? 4.2 : 3}
                  fill={isDisc ? '#f5c542' : '#64748b'}
                  stroke="#0b1220"
                  strokeWidth={0.9}
                />
                <text
                  x={lm.mapLabel.x}
                  y={lm.mapLabel.z - 4.8}
                  textAnchor="middle"
                  fill={isDisc ? '#fef3c7' : '#cbd5e1'}
                  fontSize={3.6}
                  fontWeight={700}
                  style={{ paintOrder: 'stroke', stroke: '#0b1220', strokeWidth: '1.1px' }}
                >
                  {isDisc || lm.id !== 'hidden-water-tank' ? lm.name : '??? Hidden Spot'}
                </text>
              </g>
            );
          })}

          {/* Player marker */}
          <g transform={`translate(${px}, ${pz}) rotate(${(-playerState.facing * 180) / Math.PI})`}>
            <circle r={5.2} fill="rgba(56,189,248,0.22)" />
            <polygon points="0,-4.4 3.2,3.4 0,1.6 -3.2,3.4" fill="#38bdf8" stroke="#0b1220" strokeWidth={0.8} />
          </g>
        </svg>
      </div>

      {/* Sidebar: Discovery Progress & Landmark Directory */}
      <div className="flex w-full flex-col justify-between border-t border-white/10 p-5 md:w-80 md:border-t-0 md:border-l">
        <div className="overflow-y-auto pr-1">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold tracking-wide text-white">Discovered Locations</h3>
            <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-300">
              {discovered.length} / {discoverables.length}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-amber-400 transition-all"
              style={{ width: `${(discovered.length / Math.max(1, discoverables.length)) * 100}%` }}
            />
          </div>

          <div className="mt-4 space-y-1.5">
            {discoverables.map((lm) => {
              const isDisc = discovered.includes(lm.id);
              const hiddenSecret = lm.id === 'hidden-water-tank' && !isDisc;
              return (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(lm.id);
                    if (lm.mapLabel) setPan({ x: -lm.mapLabel.x, y: 25 - lm.mapLabel.z });
                  }}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                    selectedId === lm.id
                      ? 'border-amber-400/70 bg-amber-400/15 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span className="font-medium">{hiddenSecret ? 'Undiscovered Hidden Spot' : lm.name}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isDisc ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700/60 text-slate-400'
                    }`}
                  >
                    {isDisc ? 'Visited' : 'Unvisited'}
                  </span>
                </button>
              );
            })}
          </div>

          {selected && (
            <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
              <div className="font-semibold text-amber-300">
                {selected.id === 'hidden-water-tank' && !discovered.includes(selected.id) ? 'Hidden Campus Location' : selected.name}
              </div>
              <p className="mt-1 leading-relaxed text-slate-300">
                {selected.id === 'hidden-water-tank' && !discovered.includes(selected.id)
                  ? 'Explore behind Block B in the north-east corner to uncover this spot.'
                  : selected.description}
              </p>
              {discovered.includes(selected.id) && selected.mapLabel && (
                <button
                  type="button"
                  onClick={() => handleTeleportLandmark(selected.mapLabel!.x, selected.mapLabel!.z)}
                  className="mt-2.5 w-full rounded-lg bg-amber-400/20 py-1.5 text-[11px] font-semibold text-amber-200 transition hover:bg-amber-400/30"
                >
                  Fast Travel Here
                </button>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 flex gap-2 border-t border-white/10 pt-3">
          <button
            type="button"
            onClick={handleReturnToGate}
            className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            Spawn at Main Gate
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
