import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMPUS_GEO_ANCHOR, worldToGeo } from '../../data/campusCoordinates';
import {
  BUILDINGS,
  COVERED_WALKWAYS,
  localToWorldXZ,
  ROAD_CENTRELINES,
  ROAD_SEGMENTS,
  ROUNDABOUTS,
  WATER_POLYGONS,
  WORLD_BOUNDS,
} from '../../data/campusMap';
import { BUILDING_COLLIDERS } from '../../data/generatedBuildingColliders';
import { EXTERNAL_ROADS } from '../../data/external/externalRoads';
import { GST_CARRIAGEWAYS, GST_HIGHWAY_CENTERLINE, PEDESTRIAN_OVERBRIDGE } from '../../data/external/highways';
import { RAILWAY_TRACKS } from '../../data/external/railways';
import { POTHERI_STATION } from '../../data/external/station';
import { STREETLIGHTS } from '../../data/external/streetlights';
import { EXTERNAL_BUILDINGS, EXTERNAL_WATER_POLYGONS } from '../../data/external/surroundings';
import { buildCuratedVegetation } from '../../data/external/vegetation';
import { EXTERNAL_WALLS } from '../../data/external/walls';
import { playerState } from '../../game/GameManager';
import { useGameStore } from '../../store/gameStore';

function makeBadgeTexture(line1: string, line2: string, border = '#facc15') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = 'rgba(7, 13, 25, 0.88)';
  ctx.fillRect(4, 4, 504, 120);
  ctx.strokeStyle = border;
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 504, 120);
  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 32px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(line1.slice(0, 30), 256, 44);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 23px Consolas, monospace';
  ctx.fillText(line2.slice(0, 38), 256, 88);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeTextPlane(text: string, bg: string, fg: string) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 96);
  ctx.fillStyle = fg;
  ctx.font = 'bold 38px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 48);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function createLineSegmentsGeo(pairs: number[]): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pairs, 3));
  return geo;
}

function pushPolySegments(out: number[], pts: [number, number][], y: number, closed = false) {
  for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    out.push(a[0], y, a[1], b[0], y, b[1]);
  }
}

function pushOrientedBoxWireframe(
  out: number[],
  bx: number,
  bz: number,
  bRotY: number,
  px: number,
  py: number,
  pz: number,
  hx: number,
  hy: number,
  hz: number,
) {
  const cornersLocal: [number, number][] = [
    [px - hx, pz - hz],
    [px + hx, pz - hz],
    [px + hx, pz + hz],
    [px - hx, pz + hz],
  ];
  const cw = cornersLocal.map(([lx, lz]) => localToWorldXZ(bx, bz, bRotY, lx, lz));
  const y0 = py - hy;
  const y1 = py + hy;
  for (let i = 0; i < 4; i++) {
    const a = cw[i];
    const b = cw[(i + 1) % 4];
    out.push(a[0], y0, a[1], b[0], y0, b[1]);
    out.push(a[0], y1, a[1], b[0], y1, b[1]);
    out.push(a[0], y0, a[1], a[0], y1, a[1]);
  }
}

/**
 * Section 8 & 12 — Full Architectural Inspection + Developer Alignment Debug Overlay.
 * Displays:
 *   - Building footprints, centre points, entrance markers, and orientation arrows
 *   - Road centre lines AND road width kerb boundary edges
 *   - Pedestrian paths (fronting-road access walkways, covered walkways, overbridge footpaths)
 *   - Rapier collision boundary wireframes (`colliders` toggle)
 *   - WGS84 geographic coordinate grid + Focused 360° Building Inspection highlights
 */
export function AlignmentDebugOverlay() {
  const alignmentDebug = useGameStore((s) => s.alignmentDebug);
  const inspectMode = useGameStore((s) => s.inspectMode);
  const inspectBuildingId = useGameStore((s) => s.inspectBuildingId);
  const layers = useGameStore((s) => s.debugLayers);
  const graphics = useGameStore((s) => s.settings.graphics);
  const playerMarkerRef = useRef<THREE.Group>(null);

  const geometries = useMemo(() => {
    const minorGrid: number[] = [];
    const majorGrid: number[] = [];
    for (let x = -1250; x <= 950; x += 50) {
      const target = x % 100 === 0 ? majorGrid : minorGrid;
      target.push(x, 0.25, WORLD_BOUNDS.z1, x, 0.25, WORLD_BOUNDS.z2);
    }
    for (let z = -600; z <= 700; z += 50) {
      const target = z % 100 === 0 ? majorGrid : minorGrid;
      target.push(WORLD_BOUNDS.x1, 0.25, z, WORLD_BOUNDS.x2, 0.25, z);
    }

    // Campus boundary perimeter + 3 campus lakes + NW lake
    const boundary: number[] = [
      WORLD_BOUNDS.x1, 0.65, WORLD_BOUNDS.z1, WORLD_BOUNDS.x2, 0.65, WORLD_BOUNDS.z1,
      WORLD_BOUNDS.x2, 0.65, WORLD_BOUNDS.z1, WORLD_BOUNDS.x2, 0.65, WORLD_BOUNDS.z2,
      WORLD_BOUNDS.x2, 0.65, WORLD_BOUNDS.z2, WORLD_BOUNDS.x1, 0.65, WORLD_BOUNDS.z2,
      WORLD_BOUNDS.x1, 0.65, WORLD_BOUNDS.z2, WORLD_BOUNDS.x1, 0.65, WORLD_BOUNDS.z1,
    ];
    const waterOutlines: number[] = [];
    for (const wp of [...WATER_POLYGONS, ...EXTERNAL_WATER_POLYGONS]) {
      pushPolySegments(waterOutlines, wp.points, 0.85, true);
    }

    // Internal Campus Road Centre Lines + Parallel Road Width Edges + Roundabouts
    const campusRoads: number[] = [];
    const roadWidthEdges: number[] = [];
    for (const rc of ROAD_CENTRELINES) pushPolySegments(campusRoads, rc.points, 0.55);
    for (const seg of ROAD_SEGMENTS) {
      const dx = seg.x2 - seg.x1;
      const dz = seg.z2 - seg.z1;
      const len = Math.hypot(dx, dz);
      if (len < 0.5) continue;
      const nx = (-dz / len) * (seg.width * 0.5);
      const nz = (dx / len) * (seg.width * 0.5);
      roadWidthEdges.push(seg.x1 + nx, 0.48, seg.z1 + nz, seg.x2 + nx, 0.48, seg.z2 + nz);
      roadWidthEdges.push(seg.x1 - nx, 0.48, seg.z1 - nz, seg.x2 - nx, 0.48, seg.z2 - nz);
    }
    for (const rb of ROUNDABOUTS) {
      for (let i = 0; i < 32; i++) {
        const a0 = (i / 32) * Math.PI * 2;
        const a1 = ((i + 1) / 32) * Math.PI * 2;
        campusRoads.push(
          rb.x + Math.cos(a0) * rb.outerR, 0.55, rb.z + Math.sin(a0) * rb.outerR,
          rb.x + Math.cos(a1) * rb.outerR, 0.55, rb.z + Math.sin(a1) * rb.outerR,
        );
        roadWidthEdges.push(
          rb.x + Math.cos(a0) * rb.innerR, 0.48, rb.z + Math.sin(a0) * rb.innerR,
          rb.x + Math.cos(a1) * rb.innerR, 0.48, rb.z + Math.sin(a1) * rb.innerR,
        );
      }
    }

    // Pedestrian Paths (Fronting-Road Access Walkways + Covered Walkways + Overbridge Footpaths)
    const pedPaths: number[] = [];
    for (const cw of COVERED_WALKWAYS) {
      pedPaths.push(cw.p1[0], 0.85, cw.p1[1], cw.p2[0], 0.85, cw.p2[1]);
    }
    pushPolySegments(pedPaths, PEDESTRIAN_OVERBRIDGE.stationAccessPath, 0.95);
    pushPolySegments(pedPaths, PEDESTRIAN_OVERBRIDGE.gate4AccessPath, 0.95);
    for (const b of BUILDINGS) {
      const aw = b.accessWalkway;
      if (!aw) continue;
      const hw = aw.width * 0.5;
      const hl = aw.length * 0.5;
      const corners: [number, number][] = [
        localToWorldXZ(aw.cx, aw.cz, aw.yaw, -hw, -hl),
        localToWorldXZ(aw.cx, aw.cz, aw.yaw, hw, -hl),
        localToWorldXZ(aw.cx, aw.cz, aw.yaw, hw, hl),
        localToWorldXZ(aw.cx, aw.cz, aw.yaw, -hw, hl),
      ];
      pushPolySegments(pedPaths, corners, 0.65, true);
      pedPaths.push(b.entranceWorld[0], 0.72, b.entranceWorld[1], b.sidewalkPoint[0], 0.72, b.sidewalkPoint[1]);
    }

    // External Local Roads
    const extRoads: number[] = [];
    for (const er of EXTERNAL_ROADS) pushPolySegments(extRoads, er.points, 0.65);

    // 6-Lane GST Highway (NH32) dual carriageways + centerline
    const gstHw: number[] = [];
    pushPolySegments(gstHw, GST_HIGHWAY_CENTERLINE, 0.9);
    for (const cw of GST_CARRIAGEWAYS) pushPolySegments(gstHw, cw.points, 0.9);

    // 3 Electrified Railway Tracks
    const railLines: number[] = [];
    for (const tr of RAILWAY_TRACKS) pushPolySegments(railLines, tr.points, 1.0);

    // Potheri Railway Station Footprint
    const stFoot: number[] = [];
    const stB = BUILDINGS.find((b) => b.id === 'potheri-station');
    if (stB) pushPolySegments(stFoot, stB.worldFootprint, 1.35, true);

    // NHAI Pedestrian Overbridge Footprint & Station->Gate4 Crossing Corridor
    const fobLines: number[] = [];
    const fob = PEDESTRIAN_OVERBRIDGE;
    const fCorners: [number, number][] = [
      localToWorldXZ(fob.centerX, fob.centerZ, fob.rotY, -fob.deckWidth * 0.5, fob.spanStartZ),
      localToWorldXZ(fob.centerX, fob.centerZ, fob.rotY, fob.deckWidth * 0.5, fob.spanStartZ),
      localToWorldXZ(fob.centerX, fob.centerZ, fob.rotY, fob.deckWidth * 0.5, fob.spanEndZ),
      localToWorldXZ(fob.centerX, fob.centerZ, fob.rotY, -fob.deckWidth * 0.5, fob.spanEndZ),
    ];
    pushPolySegments(fobLines, fCorners, fob.deckHeight + 3.2, true);
    pushPolySegments(fobLines, fob.stationAccessPath, 1.4);
    pushPolySegments(fobLines, fob.gate4AccessPath, 1.4);

    // Classified Walls
    const wallLines: number[] = [];
    for (const w of EXTERNAL_WALLS) pushPolySegments(wallLines, w.points, w.height + 0.8);

    // Campus Building Footprints, Centre Points, Entrance Diamonds & Orientation Arrows
    const footprints: number[] = [];
    const centerCrosses: number[] = [];
    const entranceDiamonds: number[] = [];
    const rotArrows: number[] = [];
    for (const b of BUILDINGS) {
      if (b.id === 'potheri-station') continue;
      pushPolySegments(footprints, b.worldFootprint, 0.72, true);

      // Centre point cross (+)
      const [cx, cz] = [b.position[0], b.position[2]];
      centerCrosses.push(cx - 2.4, 0.9, cz, cx + 2.4, 0.9, cz, cx, 0.9, cz - 2.4, cx, 0.9, cz + 2.4);

      // Entrance diamond marker at `b.entranceWorld`
      const [ex, ez] = b.entranceWorld;
      const rE = 1.65;
      entranceDiamonds.push(
        ex, 1.15, ez - rE, ex + rE, 1.15, ez,
        ex + rE, 1.15, ez, ex, 1.15, ez + rE,
        ex, 1.15, ez + rE, ex - rE, 1.15, ez,
        ex - rE, 1.15, ez, ex, 1.15, ez - rE,
      );

      // Orientation arrow pointing outward from entrance toward fronting road
      const yA = 1.25;
      const vx = b.sidewalkPoint[0] - ex;
      const vz = b.sidewalkPoint[1] - ez;
      const vLen = Math.hypot(vx, vz);
      const [tx, tz] =
        vLen > 1.0
          ? [ex + (vx / vLen) * Math.min(11, vLen + 2.5), ez + (vz / vLen) * Math.min(11, vLen + 2.5)]
          : localToWorldXZ(cx, cz, b.rotY, 0, b.depth * 0.5 + 8.5);
      rotArrows.push(ex, yA, ez, tx, yA, tz);
      const adx = tx - ex;
      const adz = tz - ez;
      const aL = Math.max(0.01, Math.hypot(adx, adz));
      const ux = adx / aL;
      const uz = adz / aL;
      const px = -uz;
      const pz = ux;
      rotArrows.push(tx, yA, tz, tx - ux * 2.2 + px * 1.2, yA, tz - uz * 2.2 + pz * 1.2);
      rotArrows.push(tx, yA, tz, tx - ux * 2.2 - px * 1.2, yA, tz - uz * 2.2 - pz * 1.2);
    }

    // Rapier Collision Boundaries Wireframe (all 1,201 generated building cuboid colliders)
    const colliderLines: number[] = [];
    for (const b of BUILDINGS) {
      const cols = BUILDING_COLLIDERS[b.id] ?? [];
      for (const col of cols) {
        pushOrientedBoxWireframe(
          colliderLines,
          b.position[0],
          b.position[2],
          b.rotY,
          col.p[0],
          col.p[1],
          col.p[2],
          col.h[0],
          col.h[1],
          col.h[2],
        );
      }
    }

    // External Buildings Footprints
    const extBldgs: number[] = [];
    for (const eb of EXTERNAL_BUILDINGS) {
      const hw = eb.width * 0.5;
      const hd = eb.depth * 0.5;
      const poly: [number, number][] = [
        localToWorldXZ(eb.x, eb.z, eb.rotY, -hw, -hd),
        localToWorldXZ(eb.x, eb.z, eb.rotY, hw, -hd),
        localToWorldXZ(eb.x, eb.z, eb.rotY, hw, hd),
        localToWorldXZ(eb.x, eb.z, eb.rotY, -hw, hd),
      ];
      pushPolySegments(extBldgs, poly, eb.height + 0.8, true);
    }

    // Curated Trees & Streetlights crosshairs
    const veg = buildCuratedVegetation(graphics);
    const treeCross: number[] = [];
    for (const t of [...veg.palms, ...veg.shadeTrees, ...veg.gulmoharTrees]) {
      treeCross.push(t.x - 2.2, 1.5, t.z, t.x + 2.2, 1.5, t.z, t.x, 1.5, t.z - 2.2, t.x, 1.5, t.z + 2.2);
    }
    const lightCross: number[] = [];
    for (const l of STREETLIGHTS) {
      lightCross.push(l.x - 1.8, 11.2, l.z, l.x + 1.8, 11.2, l.z, l.x, 11.2, l.z - 1.8, l.x, 11.2, l.z + 1.8);
    }

    return {
      minorGrid: createLineSegmentsGeo(minorGrid),
      majorGrid: createLineSegmentsGeo(majorGrid),
      boundary: createLineSegmentsGeo(boundary),
      waterOutlines: createLineSegmentsGeo(waterOutlines),
      campusRoads: createLineSegmentsGeo(campusRoads),
      roadWidthEdges: createLineSegmentsGeo(roadWidthEdges),
      pedPaths: createLineSegmentsGeo(pedPaths),
      extRoads: createLineSegmentsGeo(extRoads),
      gstHw: createLineSegmentsGeo(gstHw),
      railLines: createLineSegmentsGeo(railLines),
      stFoot: createLineSegmentsGeo(stFoot),
      fobLines: createLineSegmentsGeo(fobLines),
      wallLines: createLineSegmentsGeo(wallLines),
      footprints: createLineSegmentsGeo(footprints),
      centerCrosses: createLineSegmentsGeo(centerCrosses),
      entranceDiamonds: createLineSegmentsGeo(entranceDiamonds),
      rotArrows: createLineSegmentsGeo(rotArrows),
      colliderLines: createLineSegmentsGeo(colliderLines),
      extBldgs: createLineSegmentsGeo(extBldgs),
      treeCross: createLineSegmentsGeo(treeCross),
      lightCross: createLineSegmentsGeo(lightCross),
    };
  }, [graphics]);

  const geoMarkers = useMemo(() => {
    const pts: { x: number; z: number; tex: THREE.CanvasTexture }[] = [];
    for (const [gx, gz] of [
      [0, 0],
      [-800, 270],
      [-600, 0],
      [-300, 0],
      [300, 0],
      [600, 0],
      [0, -300],
      [0, 300],
    ] as const) {
      const { lat, lon } = worldToGeo(gx, gz);
      pts.push({ x: gx, z: gz, tex: makeTextPlane(`${lat.toFixed(4)}N, ${lon.toFixed(4)}E`, 'rgba(14,116,144,0.88)', '#e0f2fe') });
    }
    return pts;
  }, []);

  const buildingBadges = useMemo(() => {
    return BUILDINGS.map((b) => {
      const rotDeg = Math.round((b.rotY * 180) / Math.PI);
      const tex = makeBadgeTexture(
        b.shortName,
        `${b.id} | ${Math.round(b.width)}x${Math.round(b.depth)}x${Math.round(b.height)}m ${rotDeg}°`,
        b.color,
      );
      return { b, tex };
    });
  }, []);

  const fobTex = useMemo(
    () =>
      makeBadgeTexture(
        'NHAI PEDESTRIAN OVERBRIDGE (FOB)',
        `${PEDESTRIAN_OVERBRIDGE.lat.toFixed(5)}N ${PEDESTRIAN_OVERBRIDGE.lon.toFixed(5)}E • 6.2m CLR`,
        '#22d3ee',
      ),
    [],
  );
  const stationBadgeTex = useMemo(
    () =>
      makeBadgeTexture(
        'POTHERI RAILWAY STATION (POTI)',
        `${POTHERI_STATION.lat.toFixed(5)}N ${POTHERI_STATION.lon.toFixed(5)}E • 3 TRACKS`,
        '#38bdf8',
      ),
    [],
  );
  const northTex = useMemo(() => makeTextPlane('NORTH (-Z)', '#991b1b', '#fef08a'), []);
  const anchorTex = useMemo(
    () => makeTextPlane(`${CAMPUS_GEO_ANCHOR.lat}N ${CAMPUS_GEO_ANCHOR.lon}E`, '#854d0e', '#fef9c3'),
    [],
  );

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      geoMarkers.forEach((m) => m.tex.dispose());
      buildingBadges.forEach((m) => m.tex.dispose());
      fobTex.dispose();
      stationBadgeTex.dispose();
      northTex.dispose();
      anchorTex.dispose();
    };
  }, [geometries, geoMarkers, buildingBadges, fobTex, stationBadgeTex, northTex, anchorTex]);

  // Dedicated 360° Building Inspection Geometry (footprint ring, entrance beacon, floor-height ticks)
  const inspectedGeo = useMemo(() => {
    if (inspectMode !== 'building') return null;
    const b = BUILDINGS.find((s) => s.id === inspectBuildingId) ?? BUILDINGS[0];
    const fp: number[] = [];
    pushPolySegments(fp, b.worldFootprint, 0.35, true);
    pushPolySegments(fp, b.worldFootprint, b.height + 0.15, true);
    for (const [vx, vz] of b.worldFootprint) {
      fp.push(vx, 0.35, vz, vx, b.height + 0.15, vz);
    }
    // Vertical height & floor-level ruler pole outside corner 0
    const rx = b.x2 + 2.8;
    const rz = b.z2 + 2.8;
    const ruler: number[] = [rx, 0, rz, rx, b.height, rz];
    const fh = b.height / Math.max(1, b.floors);
    for (let f = 0; f <= b.floors; f++) {
      const fy = f * fh;
      ruler.push(rx - 1.1, fy, rz, rx + 1.1, fy, rz);
    }
    return {
      b,
      fpGeo: createLineSegmentsGeo(fp),
      rulerGeo: createLineSegmentsGeo(ruler),
    };
  }, [inspectMode, inspectBuildingId]);

  useEffect(() => {
    return () => {
      inspectedGeo?.fpGeo.dispose();
      inspectedGeo?.rulerGeo.dispose();
    };
  }, [inspectedGeo]);

  useFrame(() => {
    if (playerMarkerRef.current) {
      playerMarkerRef.current.position.set(playerState.position.x, 2.0, playerState.position.z);
    }
  });

  return (
    <group>
      {/* Dedicated 360° Building Architectural Inspection Highlight (Always visible in Inspect [B] mode!) */}
      {inspectedGeo && (
        <group>
          <lineSegments geometry={inspectedGeo.fpGeo}>
            <lineBasicMaterial color="#fde047" />
          </lineSegments>
          <lineSegments geometry={inspectedGeo.rulerGeo}>
            <lineBasicMaterial color="#38bdf8" />
          </lineSegments>
          {/* Glowing Emerald Entrance Portal Beacon */}
          <mesh
            position={[inspectedGeo.b.entranceWorld[0], 0.32, inspectedGeo.b.entranceWorld[1]]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[1.4, 2.3, 24]} />
            <meshBasicMaterial color="#10b981" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[inspectedGeo.b.entranceWorld[0], 2.2, inspectedGeo.b.entranceWorld[1]]}>
            <octahedronGeometry args={[0.75, 0]} />
            <meshBasicMaterial color="#34d399" />
          </mesh>
        </group>
      )}

      {alignmentDebug && layers.geoGrid && (
        <>
          <lineSegments geometry={geometries.minorGrid}>
            <lineBasicMaterial color="#475569" transparent opacity={0.32} />
          </lineSegments>
          <lineSegments geometry={geometries.majorGrid}>
            <lineBasicMaterial color="#94a3b8" transparent opacity={0.62} />
          </lineSegments>
          {geoMarkers.map((m, idx) => (
            <mesh key={idx} position={[m.x, 12, m.z]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[52, 16]} />
              <meshBasicMaterial map={m.tex} transparent side={THREE.DoubleSide} />
            </mesh>
          ))}
        </>
      )}

      {alignmentDebug && layers.campusBoundary && (
        <>
          <lineSegments geometry={geometries.boundary}>
            <lineBasicMaterial color="#f472b6" />
          </lineSegments>
          <lineSegments geometry={geometries.waterOutlines}>
            <lineBasicMaterial color="#38bdf8" />
          </lineSegments>
          <lineSegments geometry={geometries.campusRoads}>
            <lineBasicMaterial color="#22d3ee" />
          </lineSegments>
          <lineSegments geometry={geometries.roadWidthEdges}>
            <lineBasicMaterial color="#0d9488" transparent opacity={0.72} />
          </lineSegments>
          <lineSegments geometry={geometries.footprints}>
            <lineBasicMaterial color="#facc15" />
          </lineSegments>
          <lineSegments geometry={geometries.centerCrosses}>
            <lineBasicMaterial color="#e879f9" />
          </lineSegments>
          <lineSegments geometry={geometries.entranceDiamonds}>
            <lineBasicMaterial color="#10b981" />
          </lineSegments>
          <lineSegments geometry={geometries.rotArrows}>
            <lineBasicMaterial color="#4ade80" />
          </lineSegments>
          {buildingBadges
            .filter(({ b }) => b.id !== 'potheri-station')
            .map(({ b, tex }) => (
              <mesh key={b.id} position={[b.position[0], b.height + 2.8, b.position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[Math.min(44, Math.max(22, b.width * 0.72)), 9.6]} />
                <meshBasicMaterial map={tex} transparent depthTest={false} side={THREE.DoubleSide} />
              </mesh>
            ))}
        </>
      )}

      {alignmentDebug && layers.pedestrianPaths && (
        <lineSegments geometry={geometries.pedPaths}>
          <lineBasicMaterial color="#86efac" />
        </lineSegments>
      )}

      {alignmentDebug && layers.colliders && (
        <lineSegments geometry={geometries.colliderLines}>
          <lineBasicMaterial color="#ff4d6d" transparent opacity={0.78} />
        </lineSegments>
      )}

      {alignmentDebug && layers.gstHighway && (
        <lineSegments geometry={geometries.gstHw}>
          <lineBasicMaterial color="#fb923c" />
        </lineSegments>
      )}

      {alignmentDebug && layers.railwayTracks && (
        <lineSegments geometry={geometries.railLines}>
          <lineBasicMaterial color="#e2e8f0" />
        </lineSegments>
      )}

      {alignmentDebug && layers.railwayStation && (
        <>
          <lineSegments geometry={geometries.stFoot}>
            <lineBasicMaterial color="#38bdf8" />
          </lineSegments>
          <mesh position={[POTHERI_STATION.x, 16, POTHERI_STATION.z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[68, 16]} />
            <meshBasicMaterial map={stationBadgeTex} transparent depthTest={false} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}

      {alignmentDebug && layers.overbridge && (
        <>
          <lineSegments geometry={geometries.fobLines}>
            <lineBasicMaterial color="#22d3ee" />
          </lineSegments>
          <mesh position={[PEDESTRIAN_OVERBRIDGE.centerX, 18, PEDESTRIAN_OVERBRIDGE.centerZ]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[62, 14]} />
            <meshBasicMaterial map={fobTex} transparent depthTest={false} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}

      {alignmentDebug && layers.externalRoads && (
        <lineSegments geometry={geometries.extRoads}>
          <lineBasicMaterial color="#a78bfa" />
        </lineSegments>
      )}

      {alignmentDebug && layers.walls && (
        <lineSegments geometry={geometries.wallLines}>
          <lineBasicMaterial color="#f43f5e" />
        </lineSegments>
      )}

      {alignmentDebug && layers.externalBuildings && (
        <lineSegments geometry={geometries.extBldgs}>
          <lineBasicMaterial color="#cbd5e1" transparent opacity={0.75} />
        </lineSegments>
      )}

      {alignmentDebug && layers.trees && (
        <lineSegments geometry={geometries.treeCross}>
          <lineBasicMaterial color="#4ade80" />
        </lineSegments>
      )}

      {alignmentDebug && layers.streetlights && (
        <lineSegments geometry={geometries.lightCross}>
          <lineBasicMaterial color="#fde047" />
        </lineSegments>
      )}

      {alignmentDebug && (
        <>
          {/* Monumental True North Arrow (-Z = North) */}
          <group position={[120, 28, -480]}>
            <mesh position={[0, 0, 24]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[10, 48]} />
              <meshBasicMaterial color="#ef4444" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0.2, -14]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[22, 3]} />
              <meshBasicMaterial color="#facc15" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 1.0, -38]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[64, 24]} />
              <meshBasicMaterial map={northTex} transparent side={THREE.DoubleSide} />
            </mesh>
          </group>

          {/* WGS84 Origin Anchor Pin */}
          <group position={[0, 1.5, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[5.5, 7.2, 24]} />
              <meshBasicMaterial color="#facc15" side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[52, 16]} />
              <meshBasicMaterial map={anchorTex} transparent side={THREE.DoubleSide} />
            </mesh>
          </group>
        </>
      )}

      {/* Live Player Position Marker */}
      <group ref={playerMarkerRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 22, 0]}>
          <ringGeometry args={[7, 10.5, 24]} />
          <meshBasicMaterial color="#38bdf8" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 14, 0]}>
          <cylinderGeometry args={[0.9, 0.9, 28, 10]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.75} />
        </mesh>
      </group>
    </group>
  );
}
