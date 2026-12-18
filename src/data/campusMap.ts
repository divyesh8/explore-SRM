/**
 * Prototype campus layout — single source of truth used by the 3D world,
 * the minimap and the zone/landmark system.
 *
 * IMPORTANT: Phase 1 uses a PROTOTYPE TEST LAYOUT. None of these positions
 * are claimed to match the real SRM KTR campus. Phase 2 replaces this file
 * with geography verified from aerial imagery and official maps
 * (see docs/PHASE2_REFERENCE_PLAN.md).
 *
 * Coordinate system: metres. +X = east, -Z = north, Y = up.
 */

export interface Rect {
  /** min x, min z, max x, max z */
  x1: number;
  z1: number;
  x2: number;
  z2: number;
}

export interface RoadDef extends Rect {
  id: string;
  /** 'x' when the road runs east-west, 'z' when it runs north-south */
  axis: 'x' | 'z';
  lanes: number;
  median?: number;
}

export const WORLD_BOUNDS: Rect = { x1: -120, z1: -110, x2: 120, z2: 160 };
export const CAMPUS_WALL_Z = 118;
export const GATE_HALF_WIDTH = 10;

export const ROADS: RoadDef[] = [
  // Public road outside the campus wall
  { id: 'outer-road', x1: -120, z1: 132, x2: 120, z2: 142, axis: 'x', lanes: 2 },
  // Gate apron
  { id: 'gate-apron', x1: -7, z1: 118, x2: 7, z2: 132, axis: 'z', lanes: 2 },
  // Main avenue (dual carriageway with planted median)
  { id: 'main-avenue', x1: -7, z1: -60, x2: 7, z2: 118, axis: 'z', lanes: 2, median: 2 },
  // Cross road
  { id: 'cross-road', x1: -100, z1: 16, x2: 100, z2: 24, axis: 'x', lanes: 2 },
  // Service road to block B
  { id: 'service-road', x1: 62, z1: -50, x2: 69, z2: 16, axis: 'z', lanes: 2 },
];

export const FOOTPATHS: Rect[] = [
  { x1: -10, z1: -60, x2: -7, z2: 118 },
  { x1: 7, z1: -60, x2: 10, z2: 118 },
  { x1: -100, z1: 24, x2: -10, z2: 27 },
  { x1: 10, z1: 24, x2: 100, z2: 27 },
  { x1: -100, z1: 13, x2: -10, z2: 16 },
  { x1: 10, z1: 13, x2: 100, z2: 16 },
  // Walkway to academic block entrance
  { x1: 10, z1: 59, x2: 22, z2: 65 },
  // Walkway to canteen
  { x1: -20, z1: 66, x2: -10, z2: 72 },
  // Outer road footpath
  { x1: -120, z1: 128, x2: 120, z2: 132 },
  { x1: -120, z1: 142, x2: 120, z2: 145 },
  // Lawn loop
  { x1: -58, z1: 96, x2: -14, z2: 99 },
];

export interface BuildingFootprint extends Rect {
  id: string;
  name: string;
  color: string;
  floors: number;
  enterable: boolean;
}

export const BUILDINGS: BuildingFootprint[] = [
  { id: 'academic-block', name: 'Academic Block (Prototype)', x1: 22, z1: 46, x2: 58, z2: 78, color: '#d9c9a8', floors: 3, enterable: true },
  { id: 'canteen', name: 'Canteen Pavilion (Prototype)', x1: -42, z1: 58, x2: -20, z2: 80, color: '#c9a77c', floors: 1, enterable: true },
  { id: 'block-b', name: 'Block B (Prototype)', x1: 18, z1: -48, x2: 58, z2: -6, color: '#cbbfae', floors: 5, enterable: false },
  { id: 'gatehouse', name: 'Security Cabin', x1: 11, z1: 113, x2: 16, z2: 117, color: '#e0d6c2', floors: 1, enterable: false },
];

export interface GreenArea extends Rect {
  id: string;
  kind: 'lawn' | 'field';
}

export const GREEN_AREAS: GreenArea[] = [
  { id: 'central-lawn', x1: -60, z1: 86, x2: -12, z2: 112, kind: 'lawn' },
  { id: 'sports-ground', x1: -95, z1: -60, x2: -30, z2: 0, kind: 'field' },
];

export const PARKING: Rect[] = [{ x1: 14, z1: 88, x2: 52, z2: 110 }];

export function insideRect(x: number, z: number, r: Rect, pad = 0) {
  return x >= r.x1 - pad && x <= r.x2 + pad && z >= r.z1 - pad && z <= r.z2 + pad;
}

/** True when (x,z) is on a road, path, building, parking or field (used to keep trees off). */
export function isOccupied(x: number, z: number, pad = 1.5) {
  if (ROADS.some((r) => insideRect(x, z, r, pad))) return true;
  if (FOOTPATHS.some((r) => insideRect(x, z, r, pad))) return true;
  if (BUILDINGS.some((r) => insideRect(x, z, r, pad + 2))) return true;
  if (PARKING.some((r) => insideRect(x, z, r, pad))) return true;
  if (GREEN_AREAS.some((r) => r.kind === 'field' && insideRect(x, z, r, pad))) return true;
  if (Math.abs(z - CAMPUS_WALL_Z) < 3) return true;
  return false;
}
