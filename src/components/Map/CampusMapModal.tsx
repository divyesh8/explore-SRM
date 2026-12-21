import { useMemo, useState } from 'react';
import * as THREE from 'three';
import type { MapCategory } from '../../data/buildings';
import { LANDMARKS } from '../../data/campusLandmarks';
import {
  BUILDINGS,
  CAMPUS_WALL_SEGMENTS,
  computeCampusRoute,
  localToWorldXZ,
  ORIENTED_GREEN_ZONES,
  ORIENTED_PARKING_ZONES,
  RAILWAY_CORRIDOR,
  ROAD_CENTRELINES,
  ROUNDABOUTS,
  WORLD_BOUNDS,
} from '../../data/campusMap';
import { playerState, SPAWN_POSITION, SPAWN_YAW } from '../../game/GameManager';
import { requestLock } from '../../hooks/useGameInput';
import { useGameStore } from '../../store/gameStore';

const CATEGORY_FILTERS: ('All' | MapCategory)[] = [
  'All',
  'Landmarks',
  'Academic Buildings',
  'Food & Cafeterias',
  'Hostels',
  'Sports',
  'Facilities',
  'Transport',
];

function orientedBoxPoints(cx: number, cz: number, w: number, d: number, rotY: number): string {
  const hw = w * 0.5;
  const hd = d * 0.5;
  return [
    localToWorldXZ(cx, cz, rotY, -hw, -hd),
    localToWorldXZ(cx, cz, rotY, hw, -hd),
    localToWorldXZ(cx, cz, rotY, hw, hd),
    localToWorldXZ(cx, cz, rotY, -hw, hd),
  ]
    .map(([x, z]) => `${x},${z}`)
    .join(' ');
}

export function CampusMapModal({ onClose }: { onClose: () => void }) {
  const discovered = useGameStore((s) => s.discovered);
  const navTargetId = useGameStore((s) => s.navTargetId);
  const setNavTarget = useGameStore((s) => s.setNavTarget);
  const setPaused = useGameStore((s) => s.setPaused);

  const [category, setCategory] = useState<'All' | MapCategory>('All');
  const [query, setQuery] = useState('');
  const [zoom, setZoom] = useState(1.02);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState<null | { sx: number; sy: number; px: number; py: number }>(null);
  const [selectedId, setSelectedId] = useState<string | null>(navTargetId ?? 'university-building');

  const px = playerState.position.x;
  const pz = playerState.position.z;

  const filteredLandmarks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LANDMARKS.filter((lm) => {
      if (!lm.discoverable) return false;
      if (category !== 'All' && lm.mapCategory !== category) return false;
      if (q && !lm.name.toLowerCase().includes(q) && !lm.zone.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [category, query]);

  const filteredIds = useMemo(() => new Set(filteredLandmarks.map((l) => l.id)), [filteredLandmarks]);

  const baseW = WORLD_BOUNDS.x2 - WORLD_BOUNDS.x1;
  const baseH = WORLD_BOUNDS.z2 - WORLD_BOUNDS.z1;
  const mapMidX = (WORLD_BOUNDS.x1 + WORLD_BOUNDS.x2) / 2;
  const mapMidZ = (WORLD_BOUNDS.z1 + WORLD_BOUNDS.z2) / 2;
  const vw = baseW / zoom;
  const vh = baseH / zoom;
  const cx = mapMidX - pan.x;
  const cz = mapMidZ - pan.y;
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
    playerState.teleport = { position: new THREE.Vector3(pt[0], 0.35, pt[1]) };
    setPaused(false);
    onClose();
    requestLock();
  };

  return (
    <div className="flex h-[86vh] w-[95vw] max-w-7xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950/96 text-slate-100 shadow-2xl backdrop-blur-xl md:flex-row">
      {/* Left Interactive Campus Map Viewport (1:1 WGS84 Parity with 3D Scene) */}
      <div className="relative flex min-h-[280px] min-w-0 flex-1 flex-col overflow-hidden bg-[#162219]">
        <div className="z-10 flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-slate-950/90 px-3 py-2.5">
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                category === cat
                  ? 'bg-amber-400 text-slate-950'
                  : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-h-0 flex-1 overflow-hidden">
          <div className="pointer-events-none absolute top-2.5 left-3 right-14 z-10 truncate rounded-xl border border-white/10 bg-slate-950/85 px-3 py-1.5 text-[10px] text-slate-300 backdrop-blur">
            <span className="font-bold text-amber-300">WGS84 Anchor: 12.8236°N, 80.0441°E (North ↑)</span> • NW: ~35° GST Road & Potheri • SW: Main Campus • Center: UB, Library, Clock Tower & Java • NE: Tech Park & Auditorium • SE: Medical & Hostels
          </div>

          <div className="absolute right-3 bottom-3 z-10 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(4.8, z * 1.28))}
              className="h-8 w-8 rounded-lg border border-white/15 bg-slate-900/90 text-sm font-bold hover:border-amber-400/60"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.85, z / 1.28))}
              className="h-8 w-8 rounded-lg border border-white/15 bg-slate-900/90 text-sm font-bold hover:border-amber-400/60"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => {
                setPan({ x: mapMidX - px, y: mapMidZ - pz });
                setZoom(2.1);
              }}
              className="rounded-lg border border-white/15 bg-slate-900/90 px-2 py-1 text-[10px] font-bold hover:border-sky-400/60"
            >
              YOU
            </button>
          </div>

          <svg
            viewBox={viewBox}
            className="h-full w-full cursor-grab active:cursor-grabbing"
            onWheel={(e) => {
              e.preventDefault();
              setZoom((z) => Math.max(0.85, Math.min(4.8, z * (e.deltaY < 0 ? 1.14 : 0.88))));
            }}
            onPointerDown={(e) => {
              (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
              setDrag({ sx: e.clientX, sy: e.clientY, px: pan.x, py: pan.y });
            }}
            onPointerMove={(e) => {
              if (!drag) return;
              const scale = 1.1 / zoom;
              setPan({
                x: drag.px + (e.clientX - drag.sx) * scale,
                y: drag.py + (e.clientY - drag.sy) * scale,
              });
            }}
            onPointerUp={() => setDrag(null)}
          >
            <rect x={WORLD_BOUNDS.x1} y={WORLD_BOUNDS.z1} width={baseW} height={baseH} fill="#1d2d21" />

            {/* Diagonal Chennai-Chengalpattu Suburban Railway Track */}
            <line
              x1={RAILWAY_CORRIDOR[0][0]}
              y1={RAILWAY_CORRIDOR[0][1]}
              x2={RAILWAY_CORRIDOR[1][0]}
              y2={RAILWAY_CORRIDOR[1][1]}
              stroke="#94a3b8"
              strokeWidth={3.2}
              strokeDasharray="7 4"
            />

            {/* Oriented Green Zones, Potheri Lake (SW), Campus Park & Sports Field */}
            {ORIENTED_GREEN_ZONES.map((g) => (
              <g key={g.id}>
                <polygon
                  points={orientedBoxPoints(g.x, g.z, g.width, g.depth, g.rotY)}
                  fill={g.kind === 'water' ? '#1c4f6e' : g.kind === 'field' ? '#386331' : '#2c5028'}
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth={1.2}
                />
                <text
                  x={g.x}
                  y={g.z}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize={7.2}
                  fontWeight={600}
                  style={{ paintOrder: 'stroke', stroke: '#0b1220', strokeWidth: '2px' }}
                >
                  {g.name}
                </text>
              </g>
            ))}

            {/* Oriented Parking Areas */}
            {ORIENTED_PARKING_ZONES.map((p) => (
              <polygon
                key={p.id}
                points={orientedBoxPoints(p.x, p.z, p.width, p.depth, p.rotY)}
                fill="#383e47"
              />
            ))}

            {/* True Diagonal & Curved WGS84 Road Polylines */}
            {ROAD_CENTRELINES.map((rc) => (
              <polyline
                key={rc.id}
                points={rc.points.map(([rx, rz]) => `${rx},${rz}`).join(' ')}
                fill="none"
                stroke="#4a525e"
                strokeWidth={rc.width}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}

            {/* Circular Roundabouts */}
            {ROUNDABOUTS.map((rb) => (
              <g key={rb.id}>
                <circle cx={rb.x} cy={rb.z} r={rb.outerR} fill="#4a525e" stroke="#cbd5e1" strokeWidth={0.9} />
                <circle cx={rb.x} cy={rb.z} r={rb.innerR} fill="#2c5028" />
              </g>
            ))}

            {/* Diagonal NW Campus Boundary Wall along GST Road */}
            {CAMPUS_WALL_SEGMENTS.map((seg, idx) => (
              <polyline
                key={idx}
                points={seg.map(([wx, wz]) => `${wx},${wz}`).join(' ')}
                fill="none"
                stroke="#f472b6"
                strokeWidth={2.5}
              />
            ))}

            {/* All 89 Rotated Building Polygon Footprints (1:1 identical to 3D scene!) */}
            {BUILDINGS.map((b) => {
              const active = category === 'All' || filteredIds.has(b.id);
              const isSel = selectedId === b.id;
              return (
                <g
                  key={b.id}
                  className="cursor-pointer"
                  opacity={active ? 1 : 0.22}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(b.id);
                  }}
                >
                  <polygon
                    points={b.worldFootprint.map(([fx, fz]) => `${fx},${fz}`).join(' ')}
                    fill={isSel ? '#fde047' : b.color}
                    stroke={isSel ? '#ffffff' : '#0b1220'}
                    strokeWidth={isSel ? 2.6 : 1.1}
                  />
                  {active &&
                    (zoom >= 1.35 ||
                      b.floors >= 7 ||
                      b.category === 'Landmarks' ||
                      b.category === 'Food & Cafeterias' ||
                      isSel) && (
                      <text
                        x={b.position[0]}
                        y={b.position[2] - Math.min(b.width, b.depth) * 0.45 - 3.5}
                        textAnchor="middle"
                        fill={isSel ? '#fde047' : '#f8fafc'}
                        fontSize={isSel ? 8.5 : 7.0}
                        fontWeight={700}
                        style={{ paintOrder: 'stroke', stroke: '#0b1220', strokeWidth: '2.4px' }}
                      >
                        {b.shortName}
                      </text>
                    )}
                </g>
              );
            })}

            {/* Road-Following Navigation Route Preview */}
            {previewRoute && previewRoute.length > 1 && (
              <polyline
                points={previewRoute.map(([rx, rz]) => `${rx},${rz}`).join(' ')}
                fill="none"
                stroke="#f5c542"
                strokeWidth={3.4}
                strokeDasharray="7 4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Player Location Marker */}
            <g transform={`translate(${px}, ${pz}) rotate(${(-playerState.facing * 180) / Math.PI})`}>
              <circle r={11} fill="rgba(56,189,248,0.25)" />
              <polygon points="0,-9 6.5,7 0,3 -6.5,7" fill="#38bdf8" stroke="#0b1220" strokeWidth={1.6} />
            </g>
          </svg>
        </div>
      </div>

      {/* Right Directory, Search & Selected Structure Inspector */}
      <div className="flex w-full shrink-0 flex-col justify-between border-t border-white/10 p-4 sm:p-5 md:w-88 md:border-t-0 md:border-l">
        <div className="flex flex-col overflow-hidden">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-white">Campus Directory</h3>
            <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-300">
              {filteredLandmarks.length} Locations
            </span>
          </div>

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search UB, Hangar, Java, Began, Aarush..."
            className="mt-2.5 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs text-white placeholder-slate-400 outline-none focus:border-amber-400"
          />

          <div className="mt-2.5 max-h-52 space-y-1.5 overflow-y-auto pr-1">
            {filteredLandmarks.map((lm) => {
              const isDisc = discovered.includes(lm.id);
              return (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(lm.id);
                    if (lm.mapLabel) {
                      setPan({ x: mapMidX - lm.mapLabel.x, y: mapMidZ - lm.mapLabel.z });
                    }
                  }}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                    selectedId === lm.id
                      ? 'border-amber-400 bg-amber-400/15 text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="truncate font-bold">{lm.shortName}</div>
                    <div className="truncate text-[10px] text-slate-400">
                      {lm.zone} • {lm.mapCategory}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isDisc ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isDisc ? 'Visited' : 'Map'}
                  </span>
                </button>
              );
            })}
          </div>

          {selected && (
            <div className="mt-3 rounded-xl border border-amber-400/30 bg-white/5 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-amber-300">{selected.name}</span>
              </div>
              <div className="mt-1 flex flex-wrap gap-1.5 text-[10px] text-slate-400">
                <span className="rounded bg-white/10 px-1.5 py-0.5 text-slate-200">{selected.mapCategory}</span>
                <span className="rounded bg-white/10 px-1.5 py-0.5 text-sky-300">{selected.zone}</span>
                <span className="font-mono">
                  {selected.lat.toFixed(4)}°N, {selected.lon.toFixed(4)}°E
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-slate-300">{selected.description}</p>
              <div className="mt-2.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleSetGuide(selected.id)}
                  className="flex-1 rounded-lg bg-amber-400 py-1.5 text-[11px] font-extrabold text-slate-950 transition hover:bg-amber-300"
                >
                  Navigate Here
                </button>
                {selected.navTarget && (
                  <button
                    type="button"
                    onClick={() => handleTeleport(selected.navTarget!)}
                    className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-white/20"
                  >
                    Teleport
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
            Spawn at Pink Arch Gate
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
