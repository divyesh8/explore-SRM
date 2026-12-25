import { useMemo, useState } from 'react';
import * as THREE from 'three';
import type { MapCategory } from '../../data/buildings';
import { LANDMARKS } from '../../data/campusLandmarks';
import {
  BUILDINGS,
  CAMPUS_WALL_SEGMENTS,
  computeCampusRoute,
  COVERED_WALKWAYS,
  localToWorldXZ,
  ORIENTED_GREEN_ZONES,
  ORIENTED_PARKING_ZONES,
  ROAD_CENTRELINES,
  ROUNDABOUTS,
  WATER_POLYGONS,
  WORLD_BOUNDS,
} from '../../data/campusMap';
import { EXTERNAL_ROADS } from '../../data/external/externalRoads';
import { GST_CARRIAGEWAYS, PEDESTRIAN_OVERBRIDGE } from '../../data/external/highways';
import { RAILWAY_TRACKS } from '../../data/external/railways';
import { EXTERNAL_BUILDINGS, EXTERNAL_WATER_POLYGONS } from '../../data/external/surroundings';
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
  const setInspectMode = useGameStore((s) => s.setInspectMode);

  const [category, setCategory] = useState<'All' | MapCategory>('All');
  const [query, setQuery] = useState('');
  const [zoom, setZoom] = useState(1.06);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [drag, setDrag] = useState<null | { sx: number; sy: number; px: number; py: number }>(null);
  const [selectedId, setSelectedId] = useState<string | null>(navTargetId ?? 'university-building');
  const [compareOsm, setCompareOsm] = useState(false);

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

  const resumeToWorld = () => {
    setInspectMode('play');
    setPaused(false);
    window.setTimeout(() => requestLock(), 50);
  };

  const handleSetGuide = (id: string) => {
    setNavTarget(id);
    resumeToWorld();
  };

  const handleTeleport = (pt: [number, number], targetCenter?: { x: number; z: number }) => {
    let facing: number | undefined;
    if (targetCenter) {
      const dx = targetCenter.x - pt[0];
      const dz = targetCenter.z - pt[1];
      if (Math.hypot(dx, dz) > 0.5) {
        facing = Math.atan2(-dx, -dz);
      }
    }
    playerState.teleport = { position: new THREE.Vector3(pt[0], 0.35, pt[1]), facing };
    resumeToWorld();
  };

  const handleInspect3D = (id: string) => {
    const b = BUILDINGS.find((s) => s.id === id);
    if (!b) return;
    setInspectMode('building', b.id);
    setPaused(false);
  };

  return (
    <div className="flex h-[86vh] w-[95vw] max-w-7xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-slate-950/96 text-slate-100 shadow-2xl backdrop-blur-xl md:flex-row">
      {/* Left Interactive Campus Map Viewport (1:1 Metric WGS84 Parity + Side-by-Side OSM Comparison!) */}
      <div className="relative flex min-h-[280px] min-w-0 flex-1 flex-col overflow-hidden bg-[#162219]">
        <div className="z-10 flex flex-wrap items-center justify-between gap-1.5 border-b border-white/10 bg-slate-950/90 px-3 py-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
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
          <button
            type="button"
            onClick={() => setCompareOsm((v) => !v)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
              compareOsm
                ? 'border-cyan-400 bg-cyan-400 text-slate-950'
                : 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200 hover:bg-cyan-500/20'
            }`}
            title="Compare our 1:1 Campus Map side-by-side against live OpenStreetMap SRM KTR"
          >
            {compareOsm ? 'Hide OSM Compare' : 'Compare OSM'}
          </button>
        </div>

        <div className={`relative min-h-0 flex-1 overflow-hidden ${compareOsm ? 'grid grid-cols-1 lg:grid-cols-2' : 'flex'}`}>
          <div className="relative h-full min-h-0 min-w-0 flex-1 overflow-hidden">
            <div className="pointer-events-none absolute top-2.5 right-3 left-3 z-10 truncate rounded-xl border border-white/10 bg-slate-950/85 px-3 py-1.5 text-[10px] text-slate-300 backdrop-blur">
              <span className="font-bold text-amber-300">1:1 WGS84: 12.8232°N, 80.0442°E (N ↑)</span> • 96 Structures • 25 Roads • 3 Lakes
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

            {/* 3 Parallel Electrified Broad-Gauge Railway Tracks (Chennai Beach <-> Chengalpattu) */}
            {RAILWAY_TRACKS.map((tr) => (
              <polyline
                key={tr.id}
                points={tr.points.map(([rx, rz]) => `${rx},${rz}`).join(' ')}
                fill="none"
                stroke="#cbd5e1"
                strokeWidth={2.0}
                strokeDasharray="6 4"
              />
            ))}

            {/* All 4 OpenStreetMap Water Bodies (3 Campus Lakes + Unnamed NW Lake) */}
            {[...WATER_POLYGONS, ...EXTERNAL_WATER_POLYGONS].map((wp) => {
              const wcx = wp.points.reduce((a, p) => a + p[0], 0) / wp.points.length;
              const wcz = wp.points.reduce((a, p) => a + p[1], 0) / wp.points.length;
              return (
                <g key={wp.id}>
                  <polygon
                    points={wp.points.map(([wx, wz]) => `${wx},${wz}`).join(' ')}
                    fill="#1a587e"
                    stroke="#60a5fa"
                    strokeWidth={1.6}
                  />
                  <text
                    x={wcx}
                    y={wcz}
                    textAnchor="middle"
                    fill="#bae6fd"
                    fontSize={10}
                    fontWeight={700}
                    style={{ paintOrder: 'stroke', stroke: '#0b1220', strokeWidth: '2.5px' }}
                  >
                    {wp.name}
                  </text>
                </g>
              );
            })}

            {/* External Local Roads (Potheri Village, Abode Valley, West Potheri) */}
            {EXTERNAL_ROADS.map((er) => (
              <polyline
                key={er.id}
                points={er.points.map(([rx, rz]) => `${rx},${rz}`).join(' ')}
                fill="none"
                stroke="#5b6472"
                strokeWidth={er.width}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}

            {/* 6-Lane Divided GST Road / National Highway 32 (Orange Dual Carriageway matching OSM!) */}
            {GST_CARRIAGEWAYS.map((cw) => (
              <polyline
                key={cw.id}
                points={cw.points.map(([rx, rz]) => `${rx},${rz}`).join(' ')}
                fill="none"
                stroke="#e07a52"
                strokeWidth={cw.width}
                strokeLinecap="round"
              />
            ))}

            {/* External Potheri Village, Abode Valley, West Potheri & Estancia/Zoho Surroundings */}
            {EXTERNAL_BUILDINGS.map((eb) => (
              <polygon
                key={eb.id}
                points={orientedBoxPoints(eb.x, eb.z, eb.width, eb.depth, eb.rotY)}
                fill="#475569"
                stroke="#1e293b"
                strokeWidth={1.0}
                opacity={0.85}
              />
            ))}

            {/* Oriented Green Zones, North Terracotta Stadium, Campus Park & South Sports Field */}
            {ORIENTED_GREEN_ZONES.map((g) => (
              <g key={g.id}>
                <polygon
                  points={orientedBoxPoints(g.x, g.z, g.width, g.depth, g.rotY)}
                  fill={
                    g.kind === 'water'
                      ? '#1c4f6e'
                      : g.kind === 'stadium'
                        ? '#9e5c34'
                        : g.kind === 'field'
                          ? '#386331'
                          : '#2c5028'
                  }
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth={1.2}
                />
                <text
                  x={g.x}
                  y={g.z}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize={8.5}
                  fontWeight={700}
                  style={{ paintOrder: 'stroke', stroke: '#0b1220', strokeWidth: '2.2px' }}
                >
                  {g.name}
                </text>
              </g>
            ))}

            {/* 4 Covered Walkways */}
            {COVERED_WALKWAYS.map((cw) => (
              <line
                key={cw.id}
                x1={cw.p1[0]}
                y1={cw.p1[1]}
                x2={cw.p2[0]}
                y2={cw.p2[1]}
                stroke="#93c5fd"
                strokeWidth={cw.width}
                strokeLinecap="round"
              />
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

            {/* NHAI Elevated Pedestrian Overbridge (FOB) across 6-Lane NH32 + Footpaths */}
            <g>
              <polyline
                points={[
                  ...PEDESTRIAN_OVERBRIDGE.stationAccessPath,
                  PEDESTRIAN_OVERBRIDGE.nwDeckWorld,
                ]
                  .map(([rx, rz]) => `${rx},${rz}`)
                  .join(' ')}
                fill="none"
                stroke="#22d3ee"
                strokeWidth={4.2}
                strokeLinecap="round"
              />
              <polyline
                points={[
                  PEDESTRIAN_OVERBRIDGE.seDeckWorld,
                  ...PEDESTRIAN_OVERBRIDGE.gate4AccessPath,
                ]
                  .map(([rx, rz]) => `${rx},${rz}`)
                  .join(' ')}
                fill="none"
                stroke="#22d3ee"
                strokeWidth={4.2}
                strokeLinecap="round"
              />
              <line
                x1={PEDESTRIAN_OVERBRIDGE.nwDeckWorld[0]}
                y1={PEDESTRIAN_OVERBRIDGE.nwDeckWorld[1]}
                x2={PEDESTRIAN_OVERBRIDGE.seDeckWorld[0]}
                y2={PEDESTRIAN_OVERBRIDGE.seDeckWorld[1]}
                stroke="#fde047"
                strokeWidth={6.5}
                strokeLinecap="round"
              />
              <text
                x={PEDESTRIAN_OVERBRIDGE.centerX}
                y={PEDESTRIAN_OVERBRIDGE.centerZ - 12}
                textAnchor="middle"
                fill="#fde047"
                fontSize={8.5}
                fontWeight={800}
                style={{ paintOrder: 'stroke', stroke: '#0b1220', strokeWidth: '2.5px' }}
              >
                NH32 Pedestrian Overbridge
              </text>
            </g>

            {/* Verified Short SRM Entrance Frontage Walls */}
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

          {compareOsm && (
            <div className="relative flex h-full min-h-[220px] min-w-0 flex-col overflow-hidden border-t border-cyan-400/30 bg-slate-900 lg:border-t-0 lg:border-l">
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-slate-950/90 px-3 py-1.5 text-[10px] text-cyan-200">
                <span className="truncate font-bold">OpenStreetMap Reference — SRM KTR</span>
                <a
                  href="https://www.openstreetmap.org/#map=16/12.8232/80.0442"
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 font-semibold text-amber-300 underline hover:text-amber-200"
                >
                  Open OSM ↗
                </a>
              </div>
              <iframe
                title="OpenStreetMap SRM KTR Reference"
                src="https://www.openstreetmap.org/export/embed.html?bbox=80.0320%2C12.8165%2C80.0535%2C12.8295&layer=mapnik"
                className="block h-full min-h-0 w-full flex-1 border-0 bg-[#f2efe9]"
              />
            </div>
          )}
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
              <div className="mt-2.5 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => handleSetGuide(selected.id)}
                  className="flex-1 rounded-lg bg-amber-400 py-1.5 text-[11px] font-extrabold text-slate-950 transition hover:bg-amber-300"
                >
                  Navigate
                </button>
                {BUILDINGS.some((b) => b.id === selected.id) && (
                  <button
                    type="button"
                    onClick={() => handleInspect3D(selected.id)}
                    className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2 py-1.5 text-[11px] font-bold text-cyan-200 transition hover:bg-cyan-500/25"
                    title="Inspect this building in 360° 3D Orbit Camera"
                  >
                    Inspect 3D
                  </button>
                )}
                {selected.navTarget && (
                  <button
                    type="button"
                    onClick={() => handleTeleport(selected.navTarget!, selected.mapLabel)}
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
              resumeToWorld();
            }}
            className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            Spawn at Potheri Station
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
