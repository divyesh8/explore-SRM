import { CAMPUS_STRUCTURES, type CampusStructure, type MapCategory } from './buildings';
import { ROAD_CENTRELINES, ROUNDABOUTS } from './campusRoads';

export interface Rect {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
}

export interface RoadDef extends Rect {
  id: string;
  name: string;
  axis: 'x' | 'z';
  lanes: number;
  median?: number;
}

export const WORLD_BOUNDS: Rect = { x1: -565, z1: -285, x2: 365, z2: 295 };
export const CAMPUS_WALL_X = -470;
export const GATE_Z_CENTER = 136;
export const GATE_Z_HALF = 15.5;

/** Convert centreline road segments into axis-aligned road slabs for rendering & occupancy checks. */
export const ROADS: RoadDef[] = ROAD_CENTRELINES.flatMap((rc) => {
  const segs: RoadDef[] = [];
  const hw = rc.width * 0.5;
  for (let i = 0; i < rc.points.length - 1; i++) {
    const [xa, za] = rc.points[i];
    const [xb, zb] = rc.points[i + 1];
    const alongX = Math.abs(xb - xa) >= Math.abs(zb - za);
    segs.push({
      id: rc.points.length > 2 ? `${rc.id}-${i}` : rc.id,
      name: rc.name,
      x1: Math.min(xa, xb) - (alongX ? 0 : hw),
      x2: Math.max(xa, xb) + (alongX ? 0 : hw),
      z1: Math.min(za, zb) - (alongX ? hw : 0),
      z2: Math.max(za, zb) + (alongX ? hw : 0),
      axis: alongX ? 'x' : 'z',
      lanes: rc.width >= 15 ? 4 : 2,
      median: rc.median ? 1.4 : undefined,
    });
  }
  return segs;
});

export { ROUNDABOUTS };

export const FOOTPATHS: Rect[] = [
  // GST Road pedestrian promenade between Potheri Station & Pink Arch Gate
  { x1: -520, z1: 90, x2: -510, z2: 185 },
  { x1: -494, z1: 120, x2: -470, z2: 129.5 },
  { x1: -494, z1: 142.5, x2: -470, z2: 152 },
  // Entrance Avenue & Central Boulevard North/South Sidewalks
  { x1: -468, z1: 126.5, x2: -303, z2: 129.5 },
  { x1: -468, z1: 142.5, x2: -303, z2: 145.5 },
  { x1: -267, z1: 126.5, x2: 229, z2: 129.5 },
  { x1: -267, z1: 142.5, x2: 229, z2: 145.5 },
  // Vendhar Square & Java Food Court Plazas
  { x1: -376, z1: 117, x2: -336, z2: 126.5 },
  { x1: -273, z1: 119.5, x2: -235, z2: 126.5 },
  // University Building & Central Library Connecting Plaza
  { x1: -228, z1: 92, x2: -118, z2: 102 },
  { x1: -228, z1: 42, x2: -156, z2: 52 },
  // Auditorium & Campus Park Walkways
  { x1: -92, z1: -44, x2: -24, z2: 26 },
  // Tech Park 1 & Tech Park 2 Grand Concourse
  { x1: 4, z1: -102, x2: 152, z2: -88 },
  // Main Campus Engineering & Hangar Connecting Walkways
  { x1: -12, z1: 42, x2: 182, z2: 48 },
  { x1: -12, z1: 91, x2: 182, z2: 96 },
  { x1: -24, z1: 145.5, x2: 196, z2: 153 },
  // Hostel Cluster Courtyards
  { x1: -428, z1: 217, x2: -184, z2: 232 },
  { x1: 42, z1: 201, x2: 336, z2: 215 },
];

export interface CampusBuildingPlacement extends Rect {
  id: string;
  glb: string;
  name: string;
  shortName: string;
  zone: CampusStructure['zone'];
  category: MapCategory;
  lat: number;
  lon: number;
  position: [number, number, number];
  rotY: number;
  floors: number;
  floorLabel: string;
  height: number;
  enterable: boolean;
  verificationStatus: CampusStructure['verificationStatus'];
  officialSqFt: number | null;
  notes: string;
  color: string;
  navPoint: [number, number];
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

function computeApproachPoint(s: CampusStructure): [number, number] {
  // Choose nearest road edge just outside the structure's front/south/north face
  let best: [number, number] = [s.x, s.z + s.depth * 0.5 + 4];
  let bestDist = Infinity;
  const candidates: [number, number][] = [
    [s.x, s.z + s.depth * 0.5 + 4.5],
    [s.x, s.z - s.depth * 0.5 - 4.5],
    [s.x - s.width * 0.5 - 4.5, s.z],
    [s.x + s.width * 0.5 + 4.5, s.z],
  ];
  for (const [cx, cz] of candidates) {
    for (const r of ROADS) {
      const rx = Math.max(r.x1, Math.min(r.x2, cx));
      const rz = Math.max(r.z1, Math.min(r.z2, cz));
      const d = Math.hypot(cx - rx, cz - rz);
      if (d < bestDist) {
        bestDist = d;
        best = [cx, cz];
      }
    }
  }
  return [Number(best[0].toFixed(1)), Number(best[1].toFixed(1))];
}

export const BUILDINGS: CampusBuildingPlacement[] = CAMPUS_STRUCTURES.map((s) => ({
  id: s.id,
  glb: s.glb,
  name: s.name,
  shortName: s.shortName,
  zone: s.zone,
  category: s.category,
  lat: s.lat,
  lon: s.lon,
  position: [s.x, 0, s.z],
  rotY: s.rotY,
  x1: s.x - s.width / 2,
  x2: s.x + s.width / 2,
  z1: s.z - s.depth / 2,
  z2: s.z + s.depth / 2,
  floors: s.floors,
  floorLabel: s.floorLabel,
  height: s.height,
  enterable: s.enterable,
  verificationStatus: s.verificationStatus,
  officialSqFt: s.officialSqFt,
  notes: s.notes,
  color: CAT_COLORS[s.category],
  navPoint: s.id === 'main-arch-gate' ? [-458, 136] : s.id === 'clock-tower' ? [-285, 115] : computeApproachPoint(s),
}));

export interface GreenArea extends Rect {
  id: string;
  name: string;
  kind: 'lawn' | 'field' | 'water';
}

export const GREEN_AREAS: GreenArea[] = [
  { id: 'potheri-lake', name: 'Potheri Lake', x1: -555, z1: -265, x2: -514, z2: -80, kind: 'water' },
  { id: 'campus-park-lawn', name: 'Central Campus Park Lawn', x1: -92, z1: -150, x2: -36, z2: -98, kind: 'lawn' },
  { id: 'ub-lawn', name: 'University Building Heritage Garden', x1: -226, z1: 103, x2: -158, z2: 125, kind: 'lawn' },
  { id: 'sports-pitch', name: 'SRM Main Football & Athletics Turf', x1: 112, z1: -32, x2: 180, z2: 24, kind: 'field' },
];

export const PARKING: Rect[] = [
  { x1: -446, z1: 72, x2: -404, z2: 92 },   // Arch Gate & Bus Stand Two-Wheeler/Car Parking
  { x1: -16, z1: -146, x2: 4, z2: -104 },   // Tech Park Two-Wheeler Parking
  { x1: 244, z1: -10, x2: 268, z2: 16 },    // Medical & Global Hospital Visitor Parking
];

export function insideRect(x: number, z: number, r: Rect, pad = 0) {
  return x >= r.x1 - pad && x <= r.x2 + pad && z >= r.z1 - pad && z <= r.z2 + pad;
}

/** Ensures zero trees or props are ever placed on road surfaces, roundabouts, walkways, or buildings! */
export function isOccupied(x: number, z: number, pad = 2.2) {
  if (ROADS.some((r) => insideRect(x, z, r, pad + 0.8))) return true;
  if (ROUNDABOUTS.some((rb) => Math.hypot(x - rb.x, z - rb.z) <= rb.outerR + pad)) return true;
  if (FOOTPATHS.some((r) => insideRect(x, z, r, pad))) return true;
  if (BUILDINGS.some((r) => insideRect(x, z, r, pad + 2.5))) return true;
  if (PARKING.some((r) => insideRect(x, z, r, pad))) return true;
  if (GREEN_AREAS.some((r) => (r.kind === 'field' || r.kind === 'water') && insideRect(x, z, r, pad + 2))) return true;
  if (Math.abs(x - CAMPUS_WALL_X) < 4) return true;
  return false;
}

/* -------------------------------------------------------------------------- */
/* Automated Road-Intersection Waypoint Router (Follows actual road network!) */
/* -------------------------------------------------------------------------- */

interface RoadGraphNode {
  id: string;
  x: number;
  z: number;
}

const ROAD_GRAPH = (() => {
  const pts: RoadGraphNode[] = [];
  const edges: [number, number][] = [];

  const addPt = (x: number, z: number) => {
    const rx = Math.round(x * 2) / 2;
    const rz = Math.round(z * 2) / 2;
    const hit = pts.findIndex((p) => Math.hypot(p.x - rx, p.z - rz) < 3.0);
    if (hit >= 0) return hit;
    pts.push({ id: `n${pts.length}`, x: rx, z: rz });
    return pts.length - 1;
  };

  // Sample every road centreline every 22m + all segment intersections so any turn is connected!
  for (const rc of ROAD_CENTRELINES) {
    for (let i = 0; i < rc.points.length - 1; i++) {
      const [x1, z1] = rc.points[i];
      const [x2, z2] = rc.points[i + 1];
      const len = Math.hypot(x2 - x1, z2 - z1);
      const steps = Math.max(1, Math.ceil(len / 22));
      let prev = addPt(x1, z1);
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const cur = addPt(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t);
        if (cur !== prev) edges.push([prev, cur]);
        prev = cur;
      }
    }
  }

  // Link nearby intersection nodes (including across roundabouts)
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].z - pts[j].z);
      if (d < 34) {
        // Connect if close or on the same roundabout ring
        const onRb = ROUNDABOUTS.some(
          (rb) => Math.hypot(pts[i].x - rb.x, pts[i].z - rb.z) < rb.outerR + 8 && Math.hypot(pts[j].x - rb.x, pts[j].z - rb.z) < rb.outerR + 8,
        );
        if (d < 16 || onRb) edges.push([i, j]);
      }
    }
  }

  return { pts, edges };
})();

export function computeCampusRoute(sx: number, sz: number, tx: number, tz: number): [number, number][] {
  const { pts, edges } = ROAD_GRAPH;
  if (pts.length === 0) return [[sx, sz], [tx, tz]];

  const nearest = (x: number, z: number) => {
    let bi = 0;
    let bd = Infinity;
    pts.forEach((p, idx) => {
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
  if (sIdx === gIdx) return [[sx, sz], [tx, tz]];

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

  const out: [number, number][] = [];
  let cur = gIdx;
  while (cur >= 0) {
    out.unshift([pts[cur].x, pts[cur].z]);
    if (cur === sIdx) break;
    cur = prev[cur];
  }
  return [[sx, sz], ...out, [tx, tz]];
}
