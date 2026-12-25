import { CAMPUS_STRUCTURES, type ArchitecturalPreset, type CampusStructure, type MapCategory } from './buildings';
import { EXTERNAL_ROADS } from './external/externalRoads';
import { PEDESTRIAN_OVERBRIDGE } from './external/highways';
import {
  CAMPUS_WALL_SEGMENTS,
  COVERED_WALKWAYS,
  ORIENTED_GREEN_ZONES,
  ORIENTED_PARKING_ZONES,
  RAILWAY_CORRIDOR,
  ROAD_CENTRELINES,
  ROUNDABOUTS,
  WATER_POLYGONS,
  type CoveredWalkwayDef,
  type OrientedZoneBox,
  type WaterPolygonDef,
} from './campusRoads';

export interface Rect {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
}

export interface RoadSegmentDef {
  id: string;
  roadId: string;
  name: string;
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  cx: number;
  cz: number;
  length: number;
  width: number;
  /** Yaw around +Y so local Z axis aligns along (x2-x1, z2-z1): yaw = atan2(dx, dz) */
  yaw: number;
  lanes: number;
  median: boolean;
}

export const WORLD_BOUNDS: Rect = { x1: -1280, z1: -640, x2: 960, z2: 720 };

export {
  CAMPUS_WALL_SEGMENTS,
  COVERED_WALKWAYS,
  ORIENTED_GREEN_ZONES,
  ORIENTED_PARKING_ZONES,
  RAILWAY_CORRIDOR,
  ROAD_CENTRELINES,
  ROUNDABOUTS,
  WATER_POLYGONS,
};
export type { CoveredWalkwayDef, OrientedZoneBox, WaterPolygonDef };

/** Arbitrary-angle road segments derived directly from WGS84 road polylines. */
export const ROAD_SEGMENTS: RoadSegmentDef[] = ROAD_CENTRELINES.flatMap((rc) => {
  const segs: RoadSegmentDef[] = [];
  for (let i = 0; i < rc.points.length - 1; i++) {
    const [x1, z1] = rc.points[i];
    const [x2, z2] = rc.points[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const length = Math.hypot(dx, dz);
    if (length < 0.1) continue;
    segs.push({
      id: rc.points.length > 2 ? `${rc.id}-${i}` : rc.id,
      roadId: rc.id,
      name: rc.name,
      x1,
      z1,
      x2,
      z2,
      cx: (x1 + x2) * 0.5,
      cz: (z1 + z2) * 0.5,
      length,
      width: rc.width,
      yaw: Math.atan2(dx, dz),
      lanes: rc.width >= 15 ? 4 : 2,
      median: rc.median,
    });
  }
  return segs;
});

/** Unique road junction nodes so diagonal road bends render seamless asphalt collars. */
export const ROAD_JUNCTIONS: { x: number; z: number; radius: number }[] = (() => {
  const nodes: { x: number; z: number; radius: number }[] = [];
  for (const rc of ROAD_CENTRELINES) {
    const r = rc.width * 0.5;
    for (const [px, pz] of rc.points) {
      const hit = nodes.find((n) => Math.hypot(n.x - px, n.z - pz) < 1.5);
      if (hit) hit.radius = Math.max(hit.radius, r);
      else nodes.push({ x: px, z: pz, radius: r });
    }
  }
  return nodes;
})();

export function localToWorldXZ(cx: number, cz: number, rotY: number, lx: number, lz: number): [number, number] {
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  return [
    Number((cx + lx * c + lz * s).toFixed(2)),
    Number((cz - lx * s + lz * c).toFixed(2)),
  ];
}

export function worldToLocalXZ(cx: number, cz: number, rotY: number, wx: number, wz: number): [number, number] {
  const dx = wx - cx;
  const dz = wz - cz;
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  return [dx * c - dz * s, dx * s + dz * c];
}

export interface CampusBuildingPlacement extends Rect {
  id: string;
  glb: string;
  name: string;
  shortName: string;
  zone: CampusStructure['zone'];
  category: MapCategory;
  archPreset: ArchitecturalPreset;
  footprintShape: string;
  localFootprint: [number, number][];
  worldFootprint: [number, number][];
  lat: number;
  lon: number;
  position: [number, number, number];
  width: number;
  depth: number;
  rotY: number;
  floors: number;
  floorLabel: string;
  height: number;
  enterable: boolean;
  verificationStatus: CampusStructure['verificationStatus'];
  officialSqFt: number | null;
  notes: string;
  color: string;
  frontingRoadId: string;
  entranceLocal: [number, number];
  entranceWorld: [number, number];
  sidewalkPoint: [number, number];
  navPoint: [number, number];
  accessWalkway: { cx: number; cz: number; width: number; length: number; yaw: number } | null;
}

const CAT_COLORS: Record<MapCategory, string> = {
  Landmarks: '#eab308',
  'Academic Buildings': '#60a5fa',
  'Food & Cafeterias': '#34d399',
  Hostels: '#f59e0b',
  Sports: '#4ade80',
  Facilities: '#c084fc',
  Transport: '#38bdf8',
};

function distPointToSeg(px: number, pz: number, x1: number, z1: number, x2: number, z2: number) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const l2 = dx * dx + dz * dz;
  if (l2 < 1e-6) return { d: Math.hypot(px - x1, pz - z1), qx: x1, qz: z1 };
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / l2));
  const qx = x1 + t * dx;
  const qz = z1 + t * dz;
  return { d: Math.hypot(px - qx, pz - qz), qx, qz };
}

function segmentCrossesAnyBuilding(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  ignoreId?: string,
  pad = 0.15,
): boolean {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const steps = Math.max(2, Math.ceil(len / 2.0));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const pz = z1 + (z2 - z1) * t;
    for (const st of CAMPUS_STRUCTURES) {
      if (st.id === ignoreId || st.id === 'main-arch-gate' || st.id === 'gate-4-out-gate') continue;
      const [lx, lz] = worldToLocalXZ(st.x, st.z, st.rotY, px, pz);
      if (Math.abs(lx) <= st.width * 0.5 + pad && Math.abs(lz) <= st.depth * 0.5 + pad) {
        return true;
      }
    }
  }
  return false;
}

export const BUILDINGS: CampusBuildingPlacement[] = CAMPUS_STRUCTURES.map((s) => {
  const worldPoly = s.footprint.map(([lx, lz]) => localToWorldXZ(s.x, s.z, s.rotY, lx, lz));
  const xs = worldPoly.map((p) => p[0]);
  const zs = worldPoly.map((p) => p[1]);

  // Verified building entrance position in local & world space (from registry `entranceLocal`)
  const entLocal: [number, number] = s.entranceLocal ?? [0, Number((s.depth * 0.5).toFixed(2))];
  const frontDoor = localToWorldXZ(s.x, s.z, s.rotY, entLocal[0], entLocal[1]);

  // Fronting-road segment selection: prioritize the building's registered `frontingRoadId` (never blind nearest-road!)
  const frontingSegs = ROAD_SEGMENTS.filter((seg) => seg.roadId === s.frontingRoadId);
  const candidateSegs = frontingSegs.length > 0 ? frontingSegs : ROAD_SEGMENTS;

  let bestSeg: RoadSegmentDef | null = null;
  let bestD = Infinity;
  let bestQ: [number, number] = [frontDoor[0], frontDoor[1]];
  for (const seg of candidateSegs) {
    const hit = distPointToSeg(frontDoor[0], frontDoor[1], seg.x1, seg.z1, seg.x2, seg.z2);
    if (hit.d < bestD) {
      bestD = hit.d;
      bestQ = [hit.qx, hit.qz];
      bestSeg = seg;
    }
  }

  // Fallback to all internal segments only if registered fronting road is unexpectedly far (> 48m)
  if (bestD > 48 && frontingSegs.length > 0) {
    for (const seg of ROAD_SEGMENTS) {
      const hit = distPointToSeg(frontDoor[0], frontDoor[1], seg.x1, seg.z1, seg.x2, seg.z2);
      if (hit.d < bestD) {
        bestD = hit.d;
        bestQ = [hit.qx, hit.qz];
        bestSeg = seg;
      }
    }
  }

  const roadHalf = bestSeg ? bestSeg.width * 0.5 : 5.0;
  const hasRaisedBrickSidewalk =
    bestSeg !== null && bestSeg.width >= 10.5 && bestSeg.roadId !== 'nh-service-road' && bestSeg.length > 26;
  // Terminate strictly at the outer sidewalk / kerb edge — NEVER inside a road carriageway or median!
  const kerbOffsetFromCenter = hasRaisedBrickSidewalk ? roadHalf + 1.45 : roadHalf + 0.15;

  let sidewalkPt: [number, number] = frontDoor;
  let accessWalkway: CampusBuildingPlacement['accessWalkway'] = null;

  if (
    s.id !== 'main-arch-gate' &&
    s.id !== 'gate-4-out-gate' &&
    s.id !== 'clock-tower' &&
    s.id !== 'potheri-station' &&
    bestSeg &&
    bestD > roadHalf + 0.8 &&
    bestD < roadHalf + 36.0
  ) {
    const vx = bestQ[0] - frontDoor[0];
    const vz = bestQ[1] - frontDoor[1];
    const ux = vx / bestD;
    const uz = vz / bestD;
    const walkLen = Math.max(1.2, bestD - kerbOffsetFromCenter);
    const candSidewalk: [number, number] = [
      Number((frontDoor[0] + ux * walkLen).toFixed(2)),
      Number((frontDoor[1] + uz * walkLen).toFixed(2)),
    ];
    if (!segmentCrossesAnyBuilding(frontDoor[0], frontDoor[1], candSidewalk[0], candSidewalk[1], s.id)) {
      sidewalkPt = candSidewalk;
      accessWalkway = {
        cx: frontDoor[0] + ux * (walkLen * 0.5),
        cz: frontDoor[1] + uz * (walkLen * 0.5),
        width: s.enterable ? 5.0 : 3.4,
        length: walkLen,
        yaw: Math.atan2(ux, uz),
      };
    }
  } else if (s.id === 'potheri-station') {
    sidewalkPt = localToWorldXZ(s.x, s.z, s.rotY, 8.0, 20.5);
  }

  const navPt: [number, number] =
    s.id === 'main-arch-gate' || s.id === 'gate-4-out-gate'
      ? localToWorldXZ(s.x, s.z, s.rotY, 8.5, 0)
      : s.id === 'clock-tower'
        ? [s.x, s.z + 22]
        : s.id === 'potheri-station'
          ? sidewalkPt
          : accessWalkway
            ? [
                Number(((frontDoor[0] + sidewalkPt[0]) * 0.5).toFixed(2)),
                Number(((frontDoor[1] + sidewalkPt[1]) * 0.5).toFixed(2)),
              ]
            : frontDoor;

  return {
    id: s.id,
    glb: s.glb,
    name: s.name,
    shortName: s.shortName,
    zone: s.zone,
    category: s.category,
    archPreset: s.archPreset,
    footprintShape: s.footprintShape,
    localFootprint: s.footprint,
    worldFootprint: worldPoly,
    lat: s.lat,
    lon: s.lon,
    position: [s.x, 0, s.z],
    width: s.width,
    depth: s.depth,
    rotY: s.rotY,
    x1: Math.min(...xs),
    x2: Math.max(...xs),
    z1: Math.min(...zs),
    z2: Math.max(...zs),
    floors: s.floors,
    floorLabel: s.floorLabel,
    height: s.height,
    enterable: s.enterable,
    verificationStatus: s.verificationStatus,
    officialSqFt: s.officialSqFt,
    notes: s.notes,
    color: CAT_COLORS[s.category],
    frontingRoadId: s.frontingRoadId,
    entranceLocal: entLocal,
    entranceWorld: frontDoor,
    sidewalkPoint: sidewalkPt,
    navPoint: navPt,
    accessWalkway,
  };
});

export function insideOrientedBox(
  px: number,
  pz: number,
  cx: number,
  cz: number,
  width: number,
  depth: number,
  rotY: number,
  pad = 0,
): boolean {
  const [lx, lz] = worldToLocalXZ(cx, cz, rotY, px, pz);
  return Math.abs(lx) <= width * 0.5 + pad && Math.abs(lz) <= depth * 0.5 + pad;
}

export function pointInPolygon(px: number, pz: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    const intersect = zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/** True OBB, Arbitrary-Angle Road & 3-Lake Water Polygon occupancy check — zero trees on roads, lakes, or inside buildings! */
export function isOccupied(x: number, z: number, pad = 2.2): boolean {
  for (const seg of ROAD_SEGMENTS) {
    const hit = distPointToSeg(x, z, seg.x1, seg.z1, seg.x2, seg.z2);
    if (hit.d <= seg.width * 0.5 + pad + 1.4) return true;
  }
  for (const rb of ROUNDABOUTS) {
    if (Math.hypot(x - rb.x, z - rb.z) <= rb.outerR + pad) return true;
  }
  for (const wp of WATER_POLYGONS) {
    if (pointInPolygon(x, z, wp.points)) return true;
    for (let i = 0; i < wp.points.length; i++) {
      const a = wp.points[i];
      const b = wp.points[(i + 1) % wp.points.length];
      if (distPointToSeg(x, z, a[0], a[1], b[0], b[1]).d <= pad + 3.5) return true;
    }
  }
  for (const cw of COVERED_WALKWAYS) {
    if (distPointToSeg(x, z, cw.p1[0], cw.p1[1], cw.p2[0], cw.p2[1]).d <= cw.width * 0.5 + pad + 1.0) return true;
  }
  for (const wall of CAMPUS_WALL_SEGMENTS) {
    for (let i = 0; i < wall.length - 1; i++) {
      const hit = distPointToSeg(x, z, wall[i][0], wall[i][1], wall[i + 1][0], wall[i + 1][1]);
      if (hit.d <= 3.0 + pad) return true;
    }
  }
  const railHit = distPointToSeg(x, z, RAILWAY_CORRIDOR[0][0], RAILWAY_CORRIDOR[0][1], RAILWAY_CORRIDOR[1][0], RAILWAY_CORRIDOR[1][1]);
  if (railHit.d <= 6.5 + pad) return true;

  for (const b of BUILDINGS) {
    if (insideOrientedBox(x, z, b.position[0], b.position[2], b.width, b.depth, b.rotY, pad + 2.4)) return true;
  }
  for (const p of ORIENTED_PARKING_ZONES) {
    if (insideOrientedBox(x, z, p.x, p.z, p.width, p.depth, p.rotY, pad + 0.8)) return true;
  }
  for (const g of ORIENTED_GREEN_ZONES) {
    if ((g.kind === 'field' || g.kind === 'stadium' || g.kind === 'water') && insideOrientedBox(x, z, g.x, g.z, g.width, g.depth, g.rotY, pad + 1.8)) {
      return true;
    }
  }
  return false;
}

/* -------------------------------------------------------------------------- */
/* Automated Road-Following Waypoint Router (Follows diagonal & curved roads) */
/* -------------------------------------------------------------------------- */

interface RoadGraphNode {
  id: string;
  x: number;
  y: number;
  z: number;
  domain: 'west_station' | 'overbridge' | 'campus';
  roadId?: string;
}

export const ROAD_GRAPH = (() => {
  const pts: RoadGraphNode[] = [];
  const edges: [number, number][] = [];

  const addPt = (x: number, z: number, domain: RoadGraphNode['domain'] = 'campus', y = 0.32, roadId?: string) => {
    const rx = Math.round(x * 2) / 2;
    const rz = Math.round(z * 2) / 2;
    const hit = pts.findIndex(
      (p) => p.domain === domain && Math.abs(p.y - y) < 1.2 && Math.hypot(p.x - rx, p.z - rz) < 3.2,
    );
    if (hit >= 0) return hit;
    pts.push({ id: `n${pts.length}`, x: rx, y, z: rz, domain, roadId });
    return pts.length - 1;
  };

  const addChain = (poly: [number, number][], domain: RoadGraphNode['domain'], stepM = 18, y = 0.32, roadId?: string) => {
    const chainIds: number[] = [];
    for (let i = 0; i < poly.length - 1; i++) {
      const [x1, z1] = poly[i];
      const [x2, z2] = poly[i + 1];
      const len = Math.hypot(x2 - x1, z2 - z1);
      const steps = Math.max(1, Math.ceil(len / stepM));
      let prev = addPt(x1, z1, domain, y, roadId);
      if (chainIds.length === 0) chainIds.push(prev);
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const cur = addPt(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t, domain, y, roadId);
        if (cur !== prev) edges.push([prev, cur]);
        chainIds.push(cur);
        prev = cur;
      }
    }
    return chainIds;
  };

  // 1. All 25 Internal SRM Campus Roads + NH Service Road
  for (const rc of ROAD_CENTRELINES) {
    addChain(rc.points, 'campus', 18, 0.32, rc.id);
  }

  // 2. Potheri Station Forecourt Lane ( strictly on West / Station side of 6-lane NH32 so routes NEVER jaywalk NH32!)
  const stationForecourt = EXTERNAL_ROADS.find((r) => r.id === 'potheri-station-forecourt-rd');
  if (stationForecourt) {
    addChain(stationForecourt.points, 'west_station', 16, 0.32, stationForecourt.id);
  }

  // 3. Stitch same-domain campus road intersections & roundabouts (strictly verified not to cross buildings!)
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      if (pts[i].domain !== pts[j].domain) continue;
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].z - pts[j].z);
      if (d < 34) {
        const onRb = ROUNDABOUTS.some(
          (rb) =>
            Math.hypot(pts[i].x - rb.x, pts[i].z - rb.z) < rb.outerR + 8 &&
            Math.hypot(pts[j].x - rb.x, pts[j].z - rb.z) < rb.outerR + 8,
        );
        if ((d < 15 || onRb) && !segmentCrossesAnyBuilding(pts[i].x, pts[i].z, pts[j].x, pts[j].z)) {
          edges.push([i, j]);
        }
      }
    }
  }

  // 4. Walkable NHAI Pedestrian Foot Overbridge Graph Chain:
  //    Potheri Station Forecourt -> NW Stair Foot -> Elevated 6.2m Skywalk Deck -> SE Stair Foot -> Gate 4 Wicket -> Arch Gate Avenue!
  const fob = PEDESTRIAN_OVERBRIDGE;
  const stChain = addChain(fob.stationAccessPath, 'west_station', 10, 0.32, 'fob-station-path');
  const nwFootIdx = stChain[stChain.length - 1];
  const nwTopIdx = addPt(fob.nwDeckWorld[0], fob.nwDeckWorld[1], 'overbridge', fob.deckHeight + 0.3, 'fob-deck');
  const midDeckIdx = addPt(fob.centerX, fob.centerZ, 'overbridge', fob.deckHeight + 0.3, 'fob-deck');
  const seTopIdx = addPt(fob.seDeckWorld[0], fob.seDeckWorld[1], 'overbridge', fob.deckHeight + 0.3, 'fob-deck');
  const g4Chain = addChain(fob.gate4AccessPath, 'campus', 12, 0.32, 'arch-gate-avenue');
  const seFootIdx = g4Chain[0];
  const g4EndIdx = g4Chain[g4Chain.length - 1];

  edges.push([nwFootIdx, nwTopIdx], [nwTopIdx, midDeckIdx], [midDeckIdx, seTopIdx], [seTopIdx, seFootIdx]);

  // Connect Potheri Station Forecourt lane to stationAccessPath, and gate4AccessPath end into arch-gate-avenue!
  pts.forEach((p, idx) => {
    if (p.domain === 'west_station' && p.roadId === 'potheri-station-forecourt-rd') {
      if (Math.hypot(p.x - pts[stChain[0]].x, p.z - pts[stChain[0]].z) < 24) edges.push([idx, stChain[0]]);
      if (Math.hypot(p.x - pts[nwFootIdx].x, p.z - pts[nwFootIdx].z) < 22) edges.push([idx, nwFootIdx]);
    }
    if (p.domain === 'campus' && p.roadId === 'arch-gate-avenue') {
      if (Math.hypot(p.x - pts[g4EndIdx].x, p.z - pts[g4EndIdx].z) < 20) edges.push([idx, g4EndIdx]);
    }
  });

  // 5. Explicit Building Entrance-to-Fronting-Road Connectors (so destination snapping hits the building's true entrance!)
  const baseNodeCount = pts.length;
  for (const b of BUILDINGS) {
    const dom: RoadGraphNode['domain'] = b.id === 'potheri-station' ? 'west_station' : 'campus';
    let bestIdx = -1;
    let bestD = Infinity;
    for (let i = 0; i < baseNodeCount; i++) {
      const n = pts[i];
      if (n.domain !== dom) continue;
      if (b.id !== 'potheri-station' && n.roadId && n.roadId !== b.frontingRoadId) continue;
      const d = Math.hypot(n.x - b.sidewalkPoint[0], n.z - b.sidewalkPoint[1]);
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) {
      for (let i = 0; i < baseNodeCount; i++) {
        const n = pts[i];
        if (n.domain !== dom) continue;
        const d = Math.hypot(n.x - b.sidewalkPoint[0], n.z - b.sidewalkPoint[1]);
        if (d < bestD) {
          bestD = d;
          bestIdx = i;
        }
      }
    }
    if (bestIdx >= 0) {
      const entNode = addPt(b.navPoint[0], b.navPoint[1], dom, 0.32, b.frontingRoadId);
      if (
        entNode !== bestIdx &&
        !segmentCrossesAnyBuilding(pts[entNode].x, pts[entNode].z, pts[bestIdx].x, pts[bestIdx].z, b.id)
      ) {
        edges.push([entNode, bestIdx]);
      }
    }
  }

  return { pts, edges };
})();

export function computeCampusRoute3D(sx: number, sz: number, tx: number, tz: number): [number, number, number][] {
  const { pts, edges } = ROAD_GRAPH;
  if (pts.length === 0) return [[sx, 0.32, sz], [tx, 0.32, tz]];

  const nearest = (x: number, z: number) => {
    let bi = 0;
    let bd = Infinity;
    pts.forEach((p, idx) => {
      if (p.domain === 'overbridge') return; // Snap ground positions to ground nodes
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < bd) {
        bd = d;
        bi = idx;
      }
    });
    return bi;
  };

  const sIdx = nearest(sx, sz);
  const gIdx = nearest(tx, tz);
  if (sIdx === gIdx) return [[sx, 0.32, sz], [tx, 0.32, tz]];

  const adj = new Map<number, number[]>();
  for (const [a, b] of edges) {
    adj.set(a, [...(adj.get(a) ?? []), b]);
    adj.set(b, [...(adj.get(b) ?? []), a]);
  }

  const dist = new Float64Array(pts.length).fill(Infinity);
  const prev = new Int32Array(pts.length).fill(-1);
  const vis = new Uint8Array(pts.length);
  dist[sIdx] = 0;

  for (let step = 0; step < pts.length; step++) {
    let u = -1;
    let best = Infinity;
    for (let i = 0; i < pts.length; i++) {
      if (!vis[i] && dist[i] < best) {
        best = dist[i];
        u = i;
      }
    }
    if (u < 0 || u === gIdx) break;
    vis[u] = 1;
    for (const v of adj.get(u) ?? []) {
      const alt = best + Math.hypot(pts[v].x - pts[u].x, pts[v].z - pts[u].z);
      if (alt < dist[v]) {
        dist[v] = alt;
        prev[v] = u;
      }
    }
  }

  const chain: [number, number, number][] = [[tx, 0.32, tz]];
  let cur = gIdx;
  let guard = 0;
  while (cur >= 0 && guard++ < 600) {
    chain.push([pts[cur].x, pts[cur].y, pts[cur].z]);
    if (cur === sIdx) break;
    cur = prev[cur];
  }
  chain.push([sx, 0.32, sz]);
  return chain.reverse();
}

export function computeCampusRoute(sx: number, sz: number, tx: number, tz: number): [number, number][] {
  return computeCampusRoute3D(sx, sz, tx, tz).map(([x, , z]) => [x, z]);
}
