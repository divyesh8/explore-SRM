import type { Rect } from './campusMap';

/**
 * Landmark / zone definitions for the discovery system.
 * Phase 1: prototype zones only. `verified` marks whether location and
 * identity have been confirmed against real SRM KTR references (Phase 2).
 */
export interface Landmark {
  id: string;
  name: string;
  description: string;
  area: Rect;
  /** Smaller number wins when zones overlap (interiors beat exteriors). */
  priority: number;
  discoverable: boolean;
  verified: boolean;
  /** Optional floor lookup for interiors: returns floor label from player Y. */
  floors?: { minY: number; label: string }[];
  mapLabel?: { x: number; z: number };
}

export const LANDMARKS: Landmark[] = [
  {
    id: 'outside',
    name: 'Outer Road',
    description: 'The public road outside the campus wall.',
    area: { x1: -120, z1: 119, x2: 120, z2: 160 },
    priority: 9,
    discoverable: false,
    verified: false,
  },
  {
    id: 'main-gate',
    name: 'Main Gate',
    description: 'The arched main entrance into the campus.',
    area: { x1: -16, z1: 108, x2: 16, z2: 126 },
    priority: 3,
    discoverable: true,
    verified: false,
    mapLabel: { x: 0, z: 118 },
  },
  {
    id: 'main-avenue',
    name: 'Main Avenue',
    description: 'Palm-lined boulevard leading into the heart of campus.',
    area: { x1: -10, z1: -60, x2: 10, z2: 108 },
    priority: 5,
    discoverable: true,
    verified: false,
    mapLabel: { x: 0, z: 50 },
  },
  {
    id: 'academic-block',
    name: 'Academic Block',
    description: 'Prototype three-storey teaching block with verandah corridors.',
    area: { x1: 22, z1: 46, x2: 58, z2: 78 },
    priority: 1,
    discoverable: true,
    verified: false,
    floors: [
      { minY: -10, label: 'Ground Floor' },
      { minY: 3.4, label: 'First Floor' },
      { minY: 7.4, label: 'Second Floor' },
    ],
    mapLabel: { x: 40, z: 62 },
  },
  {
    id: 'academic-forecourt',
    name: 'Academic Block Forecourt',
    description: 'Entrance plaza of the academic block.',
    area: { x1: 10, z1: 40, x2: 22, z2: 84 },
    priority: 4,
    discoverable: false,
    verified: false,
  },
  {
    id: 'canteen',
    name: 'Canteen Pavilion',
    description: 'Open-sided canteen with tables, a serving counter and tea stall.',
    area: { x1: -42, z1: 58, x2: -20, z2: 80 },
    priority: 2,
    discoverable: true,
    verified: false,
    mapLabel: { x: -31, z: 69 },
  },
  {
    id: 'central-lawn',
    name: 'Central Lawn',
    description: 'Shaded lawn with benches under neem and rain trees.',
    area: { x1: -60, z1: 86, x2: -12, z2: 112 },
    priority: 4,
    discoverable: true,
    verified: false,
    mapLabel: { x: -36, z: 100 },
  },
  {
    id: 'parking',
    name: 'Two-Wheeler & Car Parking',
    description: 'Visitor parking area near the gate.',
    area: { x1: 14, z1: 88, x2: 52, z2: 110 },
    priority: 4,
    discoverable: true,
    verified: false,
    mapLabel: { x: 33, z: 99 },
  },
  {
    id: 'sports-ground',
    name: 'Sports Ground',
    description: 'Open football ground with goal posts.',
    area: { x1: -95, z1: -60, x2: -30, z2: 0 },
    priority: 4,
    discoverable: true,
    verified: false,
    mapLabel: { x: -62, z: -30 },
  },
  {
    id: 'block-b',
    name: 'Block B',
    description: 'Prototype five-storey block (exterior only).',
    area: { x1: 14, z1: -52, x2: 62, z2: -2 },
    priority: 4,
    discoverable: true,
    verified: false,
    mapLabel: { x: 38, z: -27 },
  },
  {
    id: 'hidden-water-tank',
    name: 'Hidden Spot: Old Water Tank',
    description: 'A quiet corner behind Block B with an old overhead water tank.',
    area: { x1: 76, z1: -70, x2: 96, z2: -50 },
    priority: 3,
    discoverable: true,
    verified: false,
    mapLabel: { x: 86, z: -60 },
  },
];

export function findZone(x: number, y: number, z: number): { landmark: Landmark; floor: string | null } | null {
  let best: Landmark | null = null;
  for (const l of LANDMARKS) {
    const a = l.area;
    if (x >= a.x1 && x <= a.x2 && z >= a.z1 && z <= a.z2) {
      if (!best || l.priority < best.priority) best = l;
    }
  }
  if (!best) return null;
  let floor: string | null = null;
  if (best.floors) {
    for (const f of best.floors) if (y >= f.minY) floor = f.label;
  }
  return { landmark: best, floor };
}
