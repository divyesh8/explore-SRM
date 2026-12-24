import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMPUS_GEO_ANCHOR, worldToGeo } from '../../data/campusCoordinates';
import {
  BUILDINGS,
  localToWorldXZ,
  ROAD_CENTRELINES,
  ROUNDABOUTS,
  WATER_POLYGONS,
  WORLD_BOUNDS,
} from '../../data/campusMap';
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

/**
 * Section 12 — Full External + Campus Developer Alignment Debug Overlay.
 * Supports individual live toggles for all 11 layers:
 *   geoGrid, campusBoundary, gstHighway, railwayTracks, railwayStation,
 *   overbridge, externalRoads, walls, trees, streetlights, externalBuildings.
 */
export function AlignmentDebugOverlay() {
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

    // Internal Campus Roads & Roundabouts
    const campusRoads: number[] = [];
    for (const rc of ROAD_CENTRELINES) pushPolySegments(campusRoads, rc.points, 0.55);
    for (const rb of ROUNDABOUTS) {
      for (let i = 0; i < 32; i++) {
        const a0 = (i / 32) * Math.PI * 2;
        const a1 = ((i + 1) / 32) * Math.PI * 2;
        campusRoads.push(
          rb.x + Math.cos(a0) * rb.outerR, 0.55, rb.z + Math.sin(a0) * rb.outerR,
          rb.x + Math.cos(a1) * rb.outerR, 0.55, rb.z + Math.sin(a1) * rb.outerR,
        );
      }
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

    // Campus Building Footprints & Rotation Arrows
    const footprints: number[] = [];
    const rotArrows: number[] = [];
    for (const b of BUILDINGS) {
      if (b.id === 'potheri-station') continue;
      pushPolySegments(footprints, b.worldFootprint, 0.72, true);
      const tipDist = b.depth * 0.5 + 9.0;
      const [sx, sz] = [b.position[0], b.position[2]];
      const [tx, tz] = localToWorldXZ(sx, sz, b.rotY, 0, tipDist);
      const yA = Math.min(b.height + 1.2, 6.0);
      rotArrows.push(sx, yA, sz, tx, yA, tz);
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
      extRoads: createLineSegmentsGeo(extRoads),
      gstHw: createLineSegmentsGeo(gstHw),
      railLines: createLineSegmentsGeo(railLines),
      stFoot: createLineSegmentsGeo(stFoot),
      fobLines: createLineSegmentsGeo(fobLines),
      wallLines: createLineSegmentsGeo(wallLines),
      footprints: createLineSegmentsGeo(footprints),
      rotArrows: createLineSegmentsGeo(rotArrows),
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

  useFrame(() => {
    if (playerMarkerRef.current) {
      playerMarkerRef.current.position.set(playerState.position.x, 2.0, playerState.position.z);
    }
  });

  return (
    <group>
      {layers.geoGrid && (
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

      {layers.campusBoundary && (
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
          <lineSegments geometry={geometries.footprints}>
            <lineBasicMaterial color="#facc15" />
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

      {layers.gstHighway && (
        <lineSegments geometry={geometries.gstHw}>
          <lineBasicMaterial color="#fb923c" />
        </lineSegments>
      )}

      {layers.railwayTracks && (
        <lineSegments geometry={geometries.railLines}>
          <lineBasicMaterial color="#e2e8f0" />
        </lineSegments>
      )}

      {layers.railwayStation && (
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

      {layers.overbridge && (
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

      {layers.externalRoads && (
        <lineSegments geometry={geometries.extRoads}>
          <lineBasicMaterial color="#a78bfa" />
        </lineSegments>
      )}

      {layers.walls && (
        <lineSegments geometry={geometries.wallLines}>
          <lineBasicMaterial color="#f43f5e" />
        </lineSegments>
      )}

      {layers.externalBuildings && (
        <lineSegments geometry={geometries.extBldgs}>
          <lineBasicMaterial color="#cbd5e1" transparent opacity={0.75} />
        </lineSegments>
      )}

      {layers.trees && (
        <lineSegments geometry={geometries.treeCross}>
          <lineBasicMaterial color="#4ade80" />
        </lineSegments>
      )}

      {layers.streetlights && (
        <lineSegments geometry={geometries.lightCross}>
          <lineBasicMaterial color="#fde047" />
        </lineSegments>
      )}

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
