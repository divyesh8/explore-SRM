import { BUILDINGS, insideOrientedBox, isOccupied, localToWorldXZ, ORIENTED_GREEN_ZONES, ROUNDABOUTS } from '../campusMap';
import { EXTERNAL_ROADS } from './externalRoads';
import { GST_HIGHWAY_CENTERLINE, HIGHWAY_TOTAL_WIDTH, PEDESTRIAN_OVERBRIDGE } from './highways';
import { RAILWAY_CENTERLINE_XZ } from './railways';
import { EXTERNAL_BUILDINGS } from './surroundings';

export type TreeSpecies = 'palm' | 'shade' | 'gulmohar' | 'bush';

export interface CuratedTreeDef {
  x: number;
  z: number;
  scale: number;
  rot: number;
  species: TreeSpecies;
  zone: string;
}

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function distToPoly(px: number, pz: number, pts: [number, number][]): number {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i];
    const [x2, z2] = pts[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const l2 = dx * dx + dz * dz;
    const t = l2 > 1e-6 ? Math.max(0, Math.min(1, ((px - x1) * dx + (pz - z1) * dz) / l2)) : 0;
    const d = Math.hypot(px - (x1 + t * dx), pz - (z1 + t * dz));
    if (d < best) best = d;
  }
  return best;
}

/** Strict verification that no tree EVER lands on roads, tracks, NH32, overbridge, station, or building entrances! */
export function isBlockedForVegetation(x: number, z: number, pad = 2.8): boolean {
  if (isOccupied(x, z, pad)) return true;
  if (distToPoly(x, z, GST_HIGHWAY_CENTERLINE) <= HIGHWAY_TOTAL_WIDTH * 0.5 + pad + 4.5) return true;
  if (distToPoly(x, z, RAILWAY_CENTERLINE_XZ) <= 18.0 + pad) return true;
  if (Math.hypot(x - PEDESTRIAN_OVERBRIDGE.centerX, z - PEDESTRIAN_OVERBRIDGE.centerZ) <= 34.0) return true;
  for (const er of EXTERNAL_ROADS) {
    if (distToPoly(x, z, er.points) <= er.width * 0.5 + pad + 1.5) return true;
  }
  for (const eb of EXTERNAL_BUILDINGS) {
    if (insideOrientedBox(x, z, eb.x, eb.z, eb.width, eb.depth, eb.rotY, pad + 2.5)) return true;
  }
  // Keep front entrances (+Z local) of all campus structures completely unobstructed!
  for (const b of BUILDINGS) {
    const [ex, ez] = localToWorldXZ(b.position[0], b.position[2], b.rotY, 0, b.depth * 0.5 + 5.0);
    if (Math.hypot(x - ex, z - ez) < 8.5) return true;
  }
  return false;
}

/**
 * Curated Satellite-Supported Tropical Vegetation (Section 7).
 * COMPLETELY REMOVES the old random 260-tree scatter loop & identical robotic road rows.
 * Places organic, size-varied Indian tropical trees ONLY in real landscaped zones:
 *   1. SRM Campus Park (lush central park grove clear of crossing paths)
 *   2. Vendhar Square Lawn & Clock Tower Roundabout garden
 *   3. UB / Library & Tech Park landscaped courtyards (keeping facades unobstructed!)
 *   4. Lakeshore embankments (Western Lake, Potheri Lake & Eastern Lake)
 *   5. Hostel courtyard shade pockets
 *   6. Natural Potheri village backyard & roadside green pockets
 */
export function buildCuratedVegetation(quality: 'low' | 'medium' | 'high'): {
  palms: CuratedTreeDef[];
  shadeTrees: CuratedTreeDef[];
  gulmoharTrees: CuratedTreeDef[];
  bushes: CuratedTreeDef[];
} {
  const rand = seeded(202604);
  const palms: CuratedTreeDef[] = [];
  const shadeTrees: CuratedTreeDef[] = [];
  const gulmoharTrees: CuratedTreeDef[] = [];
  const bushes: CuratedTreeDef[] = [];

  const density = quality === 'low' ? 0.55 : quality === 'medium' ? 0.8 : 1.0;

  const tryPlace = (x: number, z: number, species: TreeSpecies, zone: string, minGap = 9.5) => {
    if (species !== 'bush' && isBlockedForVegetation(x, z, 2.2)) return;
    const allTrees = [...palms, ...shadeTrees, ...gulmoharTrees];
    if (species !== 'bush' && allTrees.some((t) => Math.hypot(t.x - x, t.z - z) < minGap)) return;
    const item: CuratedTreeDef = {
      x: Number(x.toFixed(1)),
      z: Number(z.toFixed(1)),
      scale: species === 'bush' ? 0.72 + rand() * 0.28 : 0.78 + rand() * 0.44,
      rot: rand() * Math.PI * 2,
      species,
      zone,
    };
    if (species === 'palm') palms.push(item);
    else if (species === 'gulmohar') gulmoharTrees.push(item);
    else if (species === 'bush') bushes.push(item);
    else shadeTrees.push(item);
  };

  // 1. SRM Campus Park — lush varied tropical park grove (strictly clear of the 2.6m stone crossing footpaths!)
  const park = ORIENTED_GREEN_ZONES.find((g) => g.id === 'campus-park');
  if (park) {
    const parkSpots: [number, number, TreeSpecies][] = [
      [-48, -28, 'shade'], [-32, -26, 'gulmohar'], [-14, -22, 'palm'], [14, -24, 'shade'], [36, -28, 'palm'], [48, -20, 'shade'],
      [-46, 26, 'palm'], [-26, 24, 'shade'], [-12, 18, 'gulmohar'], [16, 22, 'shade'], [34, 28, 'gulmohar'], [50, 20, 'palm'],
      [-38, -10, 'shade'], [38, -10, 'palm'], [-24, 12, 'palm'], [26, 12, 'shade'],
    ];
    parkSpots.forEach(([lx, lz, sp], i) => {
      if (i / parkSpots.length > density) return;
      const [tx, tz] = localToWorldXZ(park.x, park.z, park.rotY, lx + (rand() - 0.5) * 4, lz + (rand() - 0.5) * 4);
      tryPlace(tx, tz, sp, 'campus-park', 10.5);
    });
  }

  // 2. Vendhar Square Lawn & Clock Tower Roundabout Shrub Garden
  const vLawn = ORIENTED_GREEN_ZONES.find((g) => g.id === 'vendhar-lawn');
  if (vLawn) {
    const lawnSpots: [number, number, TreeSpecies][] = [
      [-18, -40, 'palm'], [18, -42, 'gulmohar'], [-16, -12, 'shade'], [16, 14, 'palm'], [-18, 38, 'palm'], [16, 42, 'shade'],
    ];
    lawnSpots.forEach(([lx, lz, sp]) => {
      const [tx, tz] = localToWorldXZ(vLawn.x, vLawn.z, vLawn.rotY, lx, lz);
      tryPlace(tx, tz, sp, 'vendhar-lawn', 11.0);
    });
  }
  const clockRb = ROUNDABOUTS.find((rb) => rb.id === 'clock-tower-roundabout');
  if (clockRb) {
    for (let a = 0; a < 10; a++) {
      const ang = (a / 10) * Math.PI * 2;
      bushes.push({
        x: Number((clockRb.x + Math.cos(ang) * (clockRb.innerR - 0.6)).toFixed(1)),
        z: Number((clockRb.z + Math.sin(ang) * (clockRb.innerR - 0.6)).toFixed(1)),
        scale: 0.85,
        rot: ang,
        species: 'bush',
        zone: 'clock-tower-roundabout',
      });
    }
  }

  // 3. Curated Landscaping Groves along Campus Plazas & Lakeshores (non-uniform organic spacing!)
  const curatedGroves: { zone: string; cx: number; cz: number; rx: number; rz: number; count: number; palette: TreeSpecies[] }[] = [
    // Potheri Lakefront shaded trees along southern perimeter road
    { zone: 'potheri-lakeshore', cx: -120, cz: 350, rx: 140, rz: 8, count: 10, palette: ['palm', 'shade', 'gulmohar'] },
    { zone: 'potheri-lakeshore-east', cx: 210, cz: 350, rx: 140, rz: 8, count: 10, palette: ['palm', 'shade', 'shade'] },
    // Western Triangular Lake east shore grove
    { zone: 'west-lake-shore', cx: -358, cz: -70, rx: 10, rz: 65, count: 7, palette: ['palm', 'shade'] },
    // Hostel Courtyard pockets (Men's Hostels, Sannasi & Girls Hostels)
    { zone: 'hostel-courtyard-west', cx: -125, cz: 155, rx: 32, rz: 85, count: 10, palette: ['shade', 'palm', 'gulmohar'] },
    { zone: 'hostel-courtyard-sannasi', cx: 12, cz: 145, rx: 30, rz: 70, count: 8, palette: ['shade', 'palm'] },
    // Eastern Hospital landscaped garden border
    { zone: 'hospital-garden', cx: 392, cz: 82, rx: 28, rz: 36, count: 6, palette: ['palm', 'gulmohar', 'shade'] },
    // North Annexure / Research Park greenery
    { zone: 'research-grove', cx: -60, cz: -230, rx: 80, rz: 32, count: 10, palette: ['shade', 'palm', 'gulmohar'] },
    // Natural Potheri Village tropical backyard clusters (outside campus, south of SW Main Campus)
    { zone: 'potheri-village-trees', cx: -610, cz: 505, rx: 110, rz: 55, count: 14, palette: ['palm', 'shade', 'shade'] },
    // West Potheri suburban greenery pockets
    { zone: 'west-potheri-trees', cx: -920, cz: 195, rx: 85, rz: 120, count: 12, palette: ['palm', 'shade'] },
  ];

  for (const g of curatedGroves) {
    const target = Math.max(2, Math.round(g.count * density));
    let placed = 0;
    for (let tries = 0; tries < target * 14 && placed < target; tries++) {
      const tx = g.cx + (rand() * 2 - 1) * g.rx;
      const tz = g.cz + (rand() * 2 - 1) * g.rz;
      const sp = g.palette[Math.floor(rand() * g.palette.length)];
      const before = palms.length + shadeTrees.length + gulmoharTrees.length;
      tryPlace(tx, tz, sp, g.zone, 12.0);
      if (palms.length + shadeTrees.length + gulmoharTrees.length > before) placed++;
    }
  }

  return { palms, shadeTrees, gulmoharTrees, bushes };
}
