/**
 * SRM LIFE 2.0 — Unified SRM KTR Campus Coordinate System & Navigation Graph.
 *
 * Anchored to surveyed GPS coordinates of SRM Institute of Science and Technology,
 * Kattankulathur (12.823° N, 80.044° E) at a walkable architectural scale.
 * Coordinate convention: 1 unit = 1 metre. +X = East, -Z = North, +Y = Up.
 */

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

export const WORLD_BOUNDS: Rect = { x1: -240, z1: -215, x2: 285, z2: 165 };
export const CAMPUS_WALL_X = -185;
export const GATE_Z_CENTER = 18;
export const GATE_Z_HALF = 14.5;

export const ROADS: RoadDef[] = [
  // GST Road (NH-32) running N-S outside the western Main Arch Gate
  { id: 'gst-road', name: 'GST Road (NH-32)', x1: -210, z1: -210, x2: -196, z2: 160, axis: 'z', lanes: 4, median: 1.4 },
  // Gate Approach Apron
  { id: 'gate-apron', name: 'Arch Gate Approach', x1: -196, z1: 11, x2: -185, z2: 25, axis: 'x', lanes: 2 },
  // SRM Main Avenue (West segment: Arch Gate -> Vendhar Square)
  { id: 'main-ave-west', name: 'SRM Main Avenue', x1: -185, z1: 11, x2: -132, z2: 25, axis: 'x', lanes: 2, median: 1.6 },
  // SRM Main Avenue (Central-East segment: Vendhar Square -> UB -> Java Green -> Auditorium Plaza)
  { id: 'main-ave-east', name: 'SRM Main Avenue', x1: -104, z1: 11, x2: 80, z2: 25, axis: 'x', lanes: 2, median: 1.6 },
  // Hospital & Dental North Road (Vendhar Square -> Dental College)
  { id: 'dental-road', name: 'Health Sciences Road', x1: -122, z1: -86, x2: -114, z2: 4, axis: 'z', lanes: 2 },
  // Tech Park Avenue (Main Avenue -> SAID Architecture -> Tech Park Plaza)
  { id: 'tech-park-ave', name: 'Tech Park Avenue', x1: 62, z1: -116, x2: 72, z2: 11, axis: 'z', lanes: 2 },
  // Tech Park Boulevard (East-West along Tech Park 1 & Tech Park 2)
  { id: 'tech-park-blvd', name: 'Tech Park Boulevard', x1: 62, z1: -116, x2: 244, z2: -106, axis: 'x', lanes: 2 },
  // Eastern Campus Connector (Tech Park Blvd -> Bioengineering -> Auditorium Rear -> Sports Ground -> Hostels)
  { id: 'east-connector', name: 'Eastern Campus Road', x1: 166, z1: -106, x2: 175, z2: 80, axis: 'z', lanes: 2 },
  // Engineering Quadrangle Link (Main Avenue -> Quadrangle)
  { id: 'quad-link', name: 'Quadrangle Link', x1: 12, z1: 25, x2: 20, z2: 46, axis: 'z', lanes: 2 },
  // Engineering Quadrangle Avenue (CRC Block & FET Engineering)
  { id: 'quad-ave', name: 'Engineering Quadrangle Road', x1: -52, z1: 46, x2: 166, z2: 54, axis: 'x', lanes: 2 },
  // Hostel Road (Sports Ground & Paari/Kaari/Nelson Mandela Hostels)
  { id: 'hostel-road', name: 'Hostel Avenue', x1: 136, z1: 72, x2: 246, z2: 80, axis: 'x', lanes: 2 },
];

export const FOOTPATHS: Rect[] = [
  // GST Road Potheri station sidewalk
  { x1: -196, z1: -120, x2: -191, z2: 120 },
  // Main Avenue north & south sidewalks
  { x1: -183, z1: 7.5, x2: 80, z2: 11 },
  { x1: -183, z1: 25, x2: 80, z2: 28.5 },
  // Vendhar Square circular-style plaza apron
  { x1: -134, z1: 2, x2: -102, z2: 34 },
  // University Building & Central Library Grand Forecourt
  { x1: -84, z1: -4, x2: -12, z2: 7.5 },
  // Java Green Forecourt
  { x1: 4, z1: -1, x2: 40, z2: 7.5 },
  // Dr. T. P. Ganesan Auditorium Convocation Plaza
  { x1: 76, z1: -8, x2: 90, z2: 44 },
  // Tech Park Avenue sidewalk & Tech Park 1 / 2 Grand Plaza
  { x1: 58.5, z1: -116, x2: 62, z2: 8 },
  { x1: 92, z1: -125, x2: 244, z2: -116 },
  // Bioengineering forecourt
  { x1: 175, z1: -82, x2: 193, z2: -54 },
  // CRC & FET Engineering Quadrangle walkways
  { x1: -48, z1: 54, x2: 90, z2: 61 },
  // Dental College forecourt
  { x1: -146, z1: -92, x2: -104, z2: -84 },
  // Hostel courtyard apron
  { x1: 168, z1: 80, x2: 240, z2: 89 },
];

export interface CampusBuildingPlacement extends Rect {
  id: string;
  glb: string;
  name: string;
  shortName: string;
  position: [number, number, number];
  rotY?: number;
  floors: number;
  floorLabel: string;
  enterable: boolean;
  sector: 'west' | 'central' | 'northeast' | 'southeast';
  color: string;
  navPoint: [number, number];
}

export const BUILDINGS: CampusBuildingPlacement[] = [
  {
    id: 'main-arch-gate',
    glb: '/models/buildings/main-arch-gate.glb',
    name: 'SRM Main Arch Gate',
    shortName: 'Main Arch Gate',
    position: [-185, 0, 18],
    x1: -188, z1: 3, x2: -176, z2: 34,
    floors: 1,
    floorLabel: 'Monumental Gateway',
    enterable: true,
    sector: 'west',
    color: '#183a73',
    navPoint: [-176, 18],
  },
  {
    id: 'clock-tower',
    glb: '/models/buildings/clock-tower.glb',
    name: 'SRM Clock Tower & Vendhar Square',
    shortName: 'Clock Tower',
    position: [-118, 0, 18],
    x1: -126, z1: 10, x2: -110, z2: 26,
    floors: 1,
    floorLabel: '17.8m Spire Monument',
    enterable: false,
    sector: 'west',
    color: '#e6d6b8',
    navPoint: [-104, 18],
  },
  {
    id: 'university-building',
    glb: '/models/buildings/university-building.glb',
    name: 'University Administrative Building & Central Library',
    shortName: 'University Building (UB)',
    position: [-48, 0, -26],
    x1: -85, z1: -48, x2: -11, z2: -4,
    floors: 16,
    floorLabel: 'G + 15 Floors (Atrium & Central Library Open)',
    enterable: true,
    sector: 'west',
    color: '#dfc798',
    navPoint: [-48, 6],
  },
  {
    id: 'dental-college',
    glb: '/models/buildings/dental-college.glb',
    name: 'SRM Kattankulathur Dental College & Hospital',
    shortName: 'Dental College',
    position: [-126, 0, -108],
    x1: -152, z1: -124, x2: -100, z2: -92,
    floors: 5,
    floorLabel: 'G + 4 Floors (Health Sciences)',
    enterable: false,
    sector: 'west',
    color: '#cbd9ea',
    navPoint: [-122, -85],
  },
  {
    id: 'java-green',
    glb: '/models/buildings/java-green.glb',
    name: 'Java Green Food Court',
    shortName: 'Java Green',
    position: [22, 0, -14],
    x1: 6, z1: -27, x2: 38, z2: -1,
    floors: 1,
    floorLabel: 'Open-Air Food Court Pavilion',
    enterable: true,
    sector: 'central',
    color: '#2e7d52',
    navPoint: [22, 6],
  },
  {
    id: 'architecture-block',
    glb: '/models/buildings/architecture-block.glb',
    name: 'School of Architecture & Interior Design (SAID)',
    shortName: 'Architecture (SAID)',
    position: [34, 0, -92],
    x1: 14, z1: -106, x2: 55, z2: -77,
    floors: 4,
    floorLabel: 'G + 3 Floors',
    enterable: false,
    sector: 'central',
    color: '#b8644a',
    navPoint: [60, -92],
  },
  {
    id: 'tp-ganesan-auditorium',
    glb: '/models/buildings/tp-ganesan-auditorium.glb',
    name: 'Dr. T. P. Ganesan Auditorium',
    shortName: 'T. P. Ganesan Auditorium',
    position: [112, 0, 18],
    x1: 86, z1: -10, x2: 138, z2: 46,
    floors: 3,
    floorLabel: 'G + 2 Floors (Foyer & Exterior Ramps Open)',
    enterable: true,
    sector: 'central',
    color: '#d8b78e',
    navPoint: [81, 18],
  },
  {
    id: 'main-academic-crc',
    glb: '/models/buildings/main-academic-crc.glb',
    name: 'CRC Block (Main Academic Classroom Complex)',
    shortName: 'CRC Academic Block',
    position: [-18, 0, 78],
    x1: -44, z1: 61, x2: 8, z2: 95,
    floors: 9,
    floorLabel: 'G + 8 Floors (Lecture Hall & 1F Balcony Open)',
    enterable: true,
    sector: 'central',
    color: '#dfc292',
    navPoint: [-18, 55],
  },
  {
    id: 'fet-engineering',
    glb: '/models/buildings/fet-engineering.glb',
    name: 'Faculty of Engineering & Technology (Hi-Tech & ESB)',
    shortName: 'FET / Hi-Tech & ESB',
    position: [56, 0, 78],
    x1: 28, z1: 62, x2: 85, z2: 94,
    floors: 7,
    floorLabel: 'G + 6 Hi-Tech / G + 3 ESB',
    enterable: false,
    sector: 'central',
    color: '#b7c2cf',
    navPoint: [47, 55],
  },
  {
    id: 'tech-park',
    glb: '/models/buildings/tech-park.glb',
    name: 'SRM Tech Park',
    shortName: 'SRM Tech Park',
    position: [128, 0, -148],
    x1: 94, z1: -171, x2: 162, z2: -125,
    floors: 16,
    floorLabel: 'G + 15 Floors (Central Atrium & CSE Lab Open)',
    enterable: true,
    sector: 'northeast',
    color: '#7da5c8',
    navPoint: [128, -118],
  },
  {
    id: 'tech-park-2',
    glb: '/models/buildings/tech-park-2.glb',
    name: 'SRM Tech Park 2 (Tech Tower 02)',
    shortName: 'Tech Park 2',
    position: [214, 0, -148],
    x1: 186, z1: -169, x2: 242, z2: -127,
    floors: 16,
    floorLabel: 'G + 15 Floors',
    enterable: false,
    sector: 'northeast',
    color: '#6bb0cf',
    navPoint: [214, -118],
  },
  {
    id: 'bioengineering-block',
    glb: '/models/buildings/bioengineering-block.glb',
    name: 'School of Bioengineering Block',
    shortName: 'Bioengineering Block',
    position: [216, 0, -68],
    x1: 193, z1: -83, x2: 239, z2: -53,
    floors: 7,
    floorLabel: 'G + 6 Floors',
    enterable: false,
    sector: 'northeast',
    color: '#66a89e',
    navPoint: [177, -68],
  },
  {
    id: 'sports-arena',
    glb: '/models/buildings/sports-arena.glb',
    name: 'SRM Main Sports Ground & Athletic Arena',
    shortName: 'Sports Ground',
    position: [224, 0, 18],
    x1: 182, z1: -14, x2: 266, z2: 50,
    floors: 1,
    floorLabel: 'Outdoor Stadium & Turf Pitch',
    enterable: true,
    sector: 'southeast',
    color: '#4e853a',
    navPoint: [176, 18],
  },
  {
    id: 'hostel-towers',
    glb: '/models/buildings/hostel-towers.glb',
    name: 'Student Hostel Towers (Paari, Kaari & Nelson Mandela)',
    shortName: 'Hostel Towers (G+9)',
    position: [204, 0, 108],
    x1: 168, z1: 90, x2: 240, z2: 126,
    floors: 10,
    floorLabel: 'G + 9 Residential Towers',
    enterable: false,
    sector: 'southeast',
    color: '#cfa574',
    navPoint: [204, 82],
  },
];

export interface GreenArea extends Rect {
  id: string;
  name: string;
  kind: 'lawn' | 'field' | 'water';
}

export const GREEN_AREAS: GreenArea[] = [
  { id: 'potheri-lake', name: 'Potheri Lake Waterfront', x1: -232, z1: -185, x2: -168, z2: -102, kind: 'water' },
  { id: 'lake-vista-garden', name: 'Lake Vista Botanical Garden', x1: -166, z1: -165, x2: -130, z2: -130, kind: 'lawn' },
  { id: 'ub-south-lawn', name: 'Vendhar Heritage Lawn', x1: -96, z1: 31, x2: -56, z2: 66, kind: 'lawn' },
  { id: 'central-quad-lawn', name: 'Central Academic Garden', x1: 24, z1: 30, x2: 58, z2: 44, kind: 'lawn' },
  { id: 'tech-park-garden', name: 'Tech Park Green Commons', x1: 76, z1: -102, x2: 158, z2: -64, kind: 'lawn' },
  { id: 'sports-pitch', name: 'SRM Football & Athletics Turf', x1: 192, z1: -12, x2: 264, z2: 48, kind: 'field' },
];

export const PARKING: Rect[] = [
  { x1: -168, z1: 31, x2: -138, z2: 54 }, // Visitor & Two-Wheeler Parking inside Arch Gate
  { x1: 76, z1: -144, x2: 92, z2: -122 },  // Tech Park Two-Wheeler & Faculty Parking
  { x1: 120, z1: 82, x2: 162, z2: 102 },   // Hostel & Cycle Parking Zone
];

export function insideRect(x: number, z: number, r: Rect, pad = 0) {
  return x >= r.x1 - pad && x <= r.x2 + pad && z >= r.z1 - pad && z <= r.z2 + pad;
}

export function isOccupied(x: number, z: number, pad = 2.0) {
  if (ROADS.some((r) => insideRect(x, z, r, pad))) return true;
  if (FOOTPATHS.some((r) => insideRect(x, z, r, pad))) return true;
  if (BUILDINGS.some((r) => insideRect(x, z, r, pad + 3))) return true;
  if (PARKING.some((r) => insideRect(x, z, r, pad))) return true;
  if (GREEN_AREAS.some((r) => (r.kind === 'field' || r.kind === 'water') && insideRect(x, z, r, pad + 2))) return true;
  if (Math.abs(x - CAMPUS_WALL_X) < 3.5) return true;
  return false;
}

/* -------------------------------------------------------------------------- */
/* Walkable Road-Network Waypoint Graph (Part 9 — Never cuts through walls!)  */
/* -------------------------------------------------------------------------- */

interface NavNode {
  id: string;
  x: number;
  z: number;
}

const NAV_NODES: NavNode[] = [
  { id: 'spawn', x: -204, z: 18 },
  { id: 'gate', x: -176, z: 18 },
  { id: 'vendhar-w', x: -134, z: 18 },
  { id: 'vendhar-n', x: -118, z: 3 },
  { id: 'vendhar-e', x: -102, z: 18 },
  { id: 'dental', x: -118, z: -85 },
  { id: 'lake-garden', x: -145, z: -125 },
  { id: 'ub', x: -48, z: 14 },
  { id: 'quad-jct', x: 16, z: 18 },
  { id: 'java', x: 22, z: 12 },
  { id: 'tp-jct', x: 67, z: 18 },
  { id: 'auditorium', x: 81, z: 18 },
  { id: 'said', x: 67, z: -92 },
  { id: 'tp-corner', x: 67, z: -111 },
  { id: 'tp1', x: 128, z: -111 },
  { id: 'tp-east-jct', x: 170, z: -111 },
  { id: 'tp2', x: 214, z: -111 },
  { id: 'bioeng', x: 170, z: -68 },
  { id: 'sports', x: 170, z: 18 },
  { id: 'quad-center', x: 16, z: 50 },
  { id: 'crc', x: -18, z: 50 },
  { id: 'fet', x: 52, z: 50 },
  { id: 'east-quad-jct', x: 170, z: 50 },
  { id: 'hostel-jct', x: 170, z: 76 },
  { id: 'hostels', x: 204, z: 76 },
];

const NAV_EDGES: [string, string][] = [
  ['spawn', 'gate'],
  ['gate', 'vendhar-w'],
  ['vendhar-w', 'vendhar-n'],
  ['vendhar-n', 'vendhar-e'],
  ['vendhar-w', 'vendhar-e'],
  ['vendhar-n', 'dental'],
  ['dental', 'lake-garden'],
  ['vendhar-e', 'ub'],
  ['ub', 'quad-jct'],
  ['quad-jct', 'java'],
  ['java', 'tp-jct'],
  ['quad-jct', 'tp-jct'],
  ['tp-jct', 'auditorium'],
  ['tp-jct', 'said'],
  ['said', 'tp-corner'],
  ['tp-corner', 'tp1'],
  ['tp1', 'tp-east-jct'],
  ['tp-east-jct', 'tp2'],
  ['tp-east-jct', 'bioeng'],
  ['bioeng', 'sports'],
  ['quad-jct', 'quad-center'],
  ['quad-center', 'crc'],
  ['quad-center', 'fet'],
  ['fet', 'east-quad-jct'],
  ['sports', 'east-quad-jct'],
  ['east-quad-jct', 'hostel-jct'],
  ['hostel-jct', 'hostels'],
];

/** Computes a safe road-following waypoint polyline from (sx, sz) to (tx, tz). */
export function computeCampusRoute(sx: number, sz: number, tx: number, tz: number): [number, number][] {
  const nearest = (x: number, z: number) => {
    let best = NAV_NODES[0];
    let bd = Infinity;
    for (const n of NAV_NODES) {
      const d = Math.hypot(n.x - x, n.z - z);
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    return best;
  };

  const start = nearest(sx, sz);
  const goal = nearest(tx, tz);
  if (start.id === goal.id) return [[sx, sz], [tx, tz]];

  const nodeMap = new Map(NAV_NODES.map((n) => [n.id, n]));
  const adj = new Map<string, string[]>();
  for (const [a, b] of NAV_EDGES) {
    adj.set(a, [...(adj.get(a) ?? []), b]);
    adj.set(b, [...(adj.get(b) ?? []), a]);
  }

  const dist = new Map<string, number>([[start.id, 0]]);
  const prev = new Map<string, string>();
  const visited = new Set<string>();

  while (visited.size < NAV_NODES.length) {
    let u: string | null = null;
    let best = Infinity;
    for (const [id, d] of dist) {
      if (!visited.has(id) && d < best) {
        best = d;
        u = id;
      }
    }
    if (!u || u === goal.id) break;
    visited.add(u);
    const un = nodeMap.get(u)!;
    for (const v of adj.get(u) ?? []) {
      const vn = nodeMap.get(v)!;
      const alt = best + Math.hypot(vn.x - un.x, vn.z - un.z);
      if (alt < (dist.get(v) ?? Infinity)) {
        dist.set(v, alt);
        prev.set(v, u);
      }
    }
  }

  const chain: [number, number][] = [];
  let cur: string | undefined = goal.id;
  while (cur) {
    const n = nodeMap.get(cur)!;
    chain.unshift([n.x, n.z]);
    cur = prev.get(cur);
  }
  return [[sx, sz], ...chain, [tx, tz]];
}
