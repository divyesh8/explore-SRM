import type { MapCategory } from './buildings';
import { BUILDINGS, type Rect } from './campusMap';
import { FOOD_LOCATIONS } from './foodLocations';

export interface Landmark {
  id: string;
  name: string;
  shortName: string;
  zone: string;
  mapCategory: MapCategory;
  description: string;
  area: Rect;
  priority: number;
  discoverable: boolean;
  verified: boolean;
  lat: number;
  lon: number;
  floors?: { minY: number; label: string }[];
  mapLabel?: { x: number; z: number };
  navTarget?: [number, number];
}

export const LANDMARKS: Landmark[] = [
  ...BUILDINGS.map((b): Landmark => ({
    id: b.id,
    name: b.name,
    shortName: b.shortName,
    zone: b.zone,
    mapCategory: b.category,
    description: `${b.zone} • ${b.floorLabel}${b.officialSqFt ? ` (${b.officialSqFt.toLocaleString()} sq. ft.)` : ''}`,
    area: { x1: b.x1 - 3, z1: b.z1 - 3, x2: b.x2 + 3, z2: b.z2 + 3 },
    priority: b.enterable ? 2 : 3,
    discoverable: true,
    verified: b.verificationStatus === 'Verified',
    lat: b.lat,
    lon: b.lon,
    floors:
      b.id === 'university-building'
        ? [{ minY: -5, label: 'Ground Atrium & UB Canteen (G+15)' }]
        : b.id === 'central-library'
          ? [{ minY: -5, label: 'Ground RFID Reading & Stack Hall (G+3)' }]
          : b.id === 'tech-park'
            ? [{ minY: -5, label: 'Skylit Atrium & CSE Lab (G+15)' }]
            : b.id === 'crc-block'
              ? [
                  { minY: -5, label: 'Ground Verandah & Lecture Hall CRC-101' },
                  { minY: 3.5, label: 'First Floor Quadrangle Balcony' },
                ]
              : b.id === 'tp-ganesan-auditorium'
                ? [
                    { minY: -5, label: 'Grand Colonnade & Foyer' },
                    { minY: 2.8, label: 'Upper Ceremonial Ramp Terrace' },
                  ]
                : [{ minY: -5, label: b.floorLabel }],
    mapLabel: { x: b.position[0], z: b.position[2] },
    navTarget: b.navPoint,
  })),
  // Interior food locations inside University Building (Ground Canteen, 5th & 8th Floor Outlets) & SRM Hotel!
  ...FOOD_LOCATIONS.filter((f) => f.isInterior).map((f): Landmark => {
    const parent = BUILDINGS.find((b) => b.id === f.buildingId);
    return {
      id: f.id,
      name: f.name,
      shortName: f.name.replace('University Building ', 'UB '),
      zone: parent?.zone ?? 'Annexure II',
      mapCategory: 'Food & Cafeterias',
      description: `${f.floor} • ${f.highlights.join(' • ')}`,
      area: { x1: f.x - 10, z1: f.z - 12, x2: f.x + 10, z2: f.z + 12 },
      priority: f.id === 'ub-ground-canteen' ? 1 : 4,
      discoverable: true,
      verified: true,
      lat: parent?.lat ?? 12.823,
      lon: parent?.lon ?? 80.042,
      floors: [{ minY: -5, label: f.floor }],
      mapLabel: { x: f.x, z: f.z },
      navTarget: parent?.navPoint ?? [f.x, f.z + 14],
    };
  }),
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
