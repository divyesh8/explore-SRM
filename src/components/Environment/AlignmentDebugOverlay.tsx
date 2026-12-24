import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMPUS_GEO_ANCHOR, worldToGeo } from '../../data/campusCoordinates';
import {
  BUILDINGS,
  CAMPUS_WALL_SEGMENTS,
  localToWorldXZ,
  RAILWAY_CORRIDOR,
  ROAD_CENTRELINES,
  ROUNDABOUTS,
  WATER_POLYGONS,
  WORLD_BOUNDS,
} from '../../data/campusMap';
import { playerState } from '../../game/GameManager';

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
  ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(line1.slice(0, 28), 256, 44);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 24px Consolas, monospace';
  ctx.fillText(line2.slice(0, 36), 256, 88);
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
  ctx.font = 'bold 42px Consolas, monospace';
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

/**
 * Phase 9 — Developer-Only Alignment Debug Mode Overlay.
 * Displays:
 *  - North Arrow (-Z = True North)
 *  - World Coordinate Grid (50m minor / 100m major) & Geographic (lat, lon) Anchor Markers
 *  - Campus Boundary Perimeter & NW Compound Wall
 *  - Road Centre Lines & Roundabout Rings
 *  - Building Polygon Footprints, 3D Bounding Boxes & Front-Entrance Rotation Indicators (+Z)
 *  - Building IDs, Names & WGS84 Coordinate Badges
 *  - Live Player Position Beacon
 */
export function AlignmentDebugOverlay() {
  const playerMarkerRef = useRef<THREE.Group>(null);

  const geometries = useMemo(() => {
    // 1. World Coordinate Grid across full 1:1 metric WORLD_BOUNDS (50m minor, 100m major)
    const minorGrid: number[] = [];
    const majorGrid: number[] = [];
    const yG = 0.25;
    for (let x = -850; x <= 900; x += 50) {
      const target = x % 100 === 0 ? majorGrid : minorGrid;
      target.push(x, yG, WORLD_BOUNDS.z1, x, yG, WORLD_BOUNDS.z2);
    }
    for (let z = -450; z <= 650; z += 50) {
      const target = z % 100 === 0 ? majorGrid : minorGrid;
      target.push(WORLD_BOUNDS.x1, yG, z, WORLD_BOUNDS.x2, yG, z);
    }

    // 1b. Lake Polygon Outlines (3 OpenStreetMap Lakes)
    const waterOutlines: number[] = [];
    for (const wp of WATER_POLYGONS) {
      for (let i = 0; i < wp.points.length; i++) {
        const a = wp.points[i];
        const b = wp.points[(i + 1) % wp.points.length];
        waterOutlines.push(a[0], 0.85, a[1], b[0], 0.85, b[1]);
      }
    }

    // 2. Campus Boundary + NW GST Boundary Wall
    const boundary: number[] = [];
    const yB = 0.65;
    boundary.push(
      WORLD_BOUNDS.x1, yB, WORLD_BOUNDS.z1, WORLD_BOUNDS.x2, yB, WORLD_BOUNDS.z1,
      WORLD_BOUNDS.x2, yB, WORLD_BOUNDS.z1, WORLD_BOUNDS.x2, yB, WORLD_BOUNDS.z2,
      WORLD_BOUNDS.x2, yB, WORLD_BOUNDS.z2, WORLD_BOUNDS.x1, yB, WORLD_BOUNDS.z2,
      WORLD_BOUNDS.x1, yB, WORLD_BOUNDS.z2, WORLD_BOUNDS.x1, yB, WORLD_BOUNDS.z1,
    );
    for (const seg of CAMPUS_WALL_SEGMENTS) {
      for (let i = 0; i < seg.length - 1; i++) {
        boundary.push(seg[i][0], 3.2, seg[i][1], seg[i + 1][0], 3.2, seg[i + 1][1]);
      }
    }
    boundary.push(RAILWAY_CORRIDOR[0][0], 1.2, RAILWAY_CORRIDOR[0][1], RAILWAY_CORRIDOR[1][0], 1.2, RAILWAY_CORRIDOR[1][1]);

    // 3. Road Centre Lines + Roundabout Circles
    const roads: number[] = [];
    const yR = 0.55;
    for (const rc of ROAD_CENTRELINES) {
      for (let i = 0; i < rc.points.length - 1; i++) {
        roads.push(rc.points[i][0], yR, rc.points[i][1], rc.points[i + 1][0], yR, rc.points[i + 1][1]);
      }
    }
    for (const rb of ROUNDABOUTS) {
      const segs = 32;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        roads.push(
          rb.x + Math.cos(a0) * rb.outerR, yR, rb.z + Math.sin(a0) * rb.outerR,
          rb.x + Math.cos(a1) * rb.outerR, yR, rb.z + Math.sin(a1) * rb.outerR,
        );
      }
    }

    // 4. Building Polygon Footprints, 3D Oriented Bounding Boxes & Front Rotation Indicators
    const footprints: number[] = [];
    const bboxes: number[] = [];
    const rotArrows: number[] = [];
    const yF = 0.72;

    for (const b of BUILDINGS) {
      const poly = b.worldFootprint;
      for (let i = 0; i < poly.length; i++) {
        const [x1, z1] = poly[i];
        const [x2, z2] = poly[(i + 1) % poly.length];
        footprints.push(x1, yF, z1, x2, yF, z2);
      }

      // Oriented 3D Bounding Box (12 edges)
      const hw = b.width * 0.5;
      const hd = b.depth * 0.5;
      const h = b.height;
      const corners = [
        localToWorldXZ(b.position[0], b.position[2], b.rotY, -hw, -hd),
        localToWorldXZ(b.position[0], b.position[2], b.rotY, hw, -hd),
        localToWorldXZ(b.position[0], b.position[2], b.rotY, hw, hd),
        localToWorldXZ(b.position[0], b.position[2], b.rotY, -hw, hd),
      ];
      for (let i = 0; i < 4; i++) {
        const [ax, az] = corners[i];
        const [bx, bz] = corners[(i + 1) % 4];
        bboxes.push(ax, h, az, bx, h, bz); // top ring
        bboxes.push(ax, 0.4, az, ax, h, az); // vertical edges
      }

      // Rotation / Front-Entrance Indicator Arrow (+Z local -> fronting road!)
      const tipDist = hd + 9.0;
      const [sx, sz] = [b.position[0], b.position[2]];
      const [tx, tz] = localToWorldXZ(sx, sz, b.rotY, 0, tipDist);
      const [l1x, l1z] = localToWorldXZ(sx, sz, b.rotY, -2.2, tipDist - 3.0);
      const [r1x, r1z] = localToWorldXZ(sx, sz, b.rotY, 2.2, tipDist - 3.0);
      const yA = Math.min(b.height + 1.2, 6.0);
      rotArrows.push(sx, yA, sz, tx, yA, tz);
      rotArrows.push(tx, yA, tz, l1x, yA, l1z);
      rotArrows.push(tx, yA, tz, r1x, yA, r1z);
    }

    return {
      minorGrid: createLineSegmentsGeo(minorGrid),
      majorGrid: createLineSegmentsGeo(majorGrid),
      waterOutlines: createLineSegmentsGeo(waterOutlines),
      boundary: createLineSegmentsGeo(boundary),
      roads: createLineSegmentsGeo(roads),
      footprints: createLineSegmentsGeo(footprints),
      bboxes: createLineSegmentsGeo(bboxes),
      rotArrows: createLineSegmentsGeo(rotArrows),
    };
  }, []);

  // Geographic (lat, lon) grid markers across true 1:1 extent + Building ID/Name/Dimensions/Rotation badges
  const geoMarkers = useMemo(() => {
    const pts: { x: number; z: number; label: string; tex: THREE.CanvasTexture }[] = [];
    for (const [gx, gz] of [
      [0, 0],
      [-600, 200],
      [-300, 0],
      [300, 0],
      [600, 0],
      [0, -300],
      [0, 300],
      [400, -300],
      [400, 300],
    ] as const) {
      const { lat, lon } = worldToGeo(gx, gz);
      const label = `${lat.toFixed(4)}N, ${lon.toFixed(4)}E`;
      pts.push({ x: gx, z: gz, label, tex: makeTextPlane(label, 'rgba(14,116,144,0.88)', '#e0f2fe') });
    }
    return pts;
  }, []);

  const buildingBadges = useMemo(() => {
    return BUILDINGS.map((b) => {
      const rotDeg = Math.round((b.rotY * 180) / Math.PI);
      const tex = makeBadgeTexture(
        `${b.shortName}`,
        `${b.id} | ${Math.round(b.width)}x${Math.round(b.depth)}x${Math.round(b.height)}m ${rotDeg}°`,
        b.color,
      );
      return { b, tex };
    });
  }, []);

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
      northTex.dispose();
      anchorTex.dispose();
    };
  }, [geometries, geoMarkers, buildingBadges, northTex, anchorTex]);

  useFrame(() => {
    if (playerMarkerRef.current) {
      playerMarkerRef.current.position.set(playerState.position.x, 2.0, playerState.position.z);
    }
  });

  return (
    <group>
      {/* Coordinate Grid */}
      <lineSegments geometry={geometries.minorGrid}>
        <lineBasicMaterial color="#475569" transparent opacity={0.35} />
      </lineSegments>
      <lineSegments geometry={geometries.majorGrid}>
        <lineBasicMaterial color="#94a3b8" transparent opacity={0.65} />
      </lineSegments>

      {/* Campus Boundary & NW Wall */}
      <lineSegments geometry={geometries.boundary}>
        <lineBasicMaterial color="#f472b6" />
      </lineSegments>

      {/* Lake Polygon Boundaries */}
      <lineSegments geometry={geometries.waterOutlines}>
        <lineBasicMaterial color="#38bdf8" />
      </lineSegments>

      {/* Road Centre Lines & Roundabouts */}
      <lineSegments geometry={geometries.roads}>
        <lineBasicMaterial color="#22d3ee" />
      </lineSegments>

      {/* Building Footprints (Yellow), Bounding Boxes (Amber), Rotation Arrows (Bright Green) */}
      <lineSegments geometry={geometries.footprints}>
        <lineBasicMaterial color="#facc15" />
      </lineSegments>
      <lineSegments geometry={geometries.bboxes}>
        <lineBasicMaterial color="#fb923c" transparent opacity={0.55} />
      </lineSegments>
      <lineSegments geometry={geometries.rotArrows}>
        <lineBasicMaterial color="#4ade80" />
      </lineSegments>

      {/* Monumental True North Arrow at Top-Center-Right of Campus (-Z = North, clear of HUD & buildings) */}
      <group position={[120, 28, -420]}>
        <mesh position={[0, 0, 22]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[8, 44]} />
          <meshBasicMaterial color="#ef4444" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.2, -12]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[20, 3]} />
          <meshBasicMaterial color="#facc15" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 1.0, -34]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[58, 22]} />
          <meshBasicMaterial map={northTex} transparent side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* WGS84 Origin Anchor Pin (12.8236°N, 80.0441°E -> (0,0)) */}
      <group position={[0, 1.5, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.5, 7.2, 24]} />
          <meshBasicMaterial color="#facc15" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[48, 16]} />
          <meshBasicMaterial map={anchorTex} transparent side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Geographic Coordinate Grid Markers */}
      {geoMarkers.map((m, idx) => (
        <mesh key={idx} position={[m.x, 12, m.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[44, 15]} />
          <meshBasicMaterial map={m.tex} transparent side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Building ID, Name & WGS84 Coordinate Badges (Flat-Readable in Top-Down Mode) */}
      {buildingBadges.map(({ b, tex }) => (
        <mesh
          key={b.id}
          position={[b.position[0], b.height + 2.8, b.position[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[Math.min(40, Math.max(22, b.width * 0.72)), 9.2]} />
          <meshBasicMaterial map={tex} transparent depthTest={false} side={THREE.DoubleSide} />
        </mesh>
      ))}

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
