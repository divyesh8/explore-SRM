import type { MapCategory } from './buildings';
import { BUILDINGS, insideOrientedBox, ORIENTED_GREEN_ZONES, type Rect } from '../campusMap';
import { FOOD_LOCATIONS } from './food';

export interface Landmark {
  id: string;
  name: string;
  shortName: string;
  zone: string;
  mapCategory: MapCategory;
  description: string;
  area: Rect;
  obb?: { cx: number; cz: number; width: number; depth: number; rotY: number };
  priority: number;
  discoverable: boolean;
  verified: boolean;
  lat: number;
  lon: number;
  floors?: { minY: number; label: string }[];
  mapLabel?: { x: number; z: number };
  navTarget?: [number, number];
}

const campusParkZone = ORIENTED_GREEN_ZONES.find((g) => g.id === 'campus-park');
const northStadiumZone = ORIENTED_GREEN_ZONES.find((g) => g.id === 'north-stadium-field');

export const LANDMARKS: Landmark[] = [
  ...BUILDINGS.map((b): Landmark => ({
    id: b.id,
    name: b.name,
    shortName: b.shortName,
    zone: b.zone,
    mapCategory: b.category,
    description: `${b.zone} • ${b.floorLabel}${b.officialSqFt && !b.floorLabel.includes('sq. ft.') ? ` (${b.officialSqFt.toLocaleString()} sq. ft.)` : ''}`,
    area: { x1: b.x1 - 3, z1: b.z1 - 3, x2: b.x2 + 3, z2: b.z2 + 3 },
    obb: { cx: b.position[0], cz: b.position[2], width: b.width + 6, depth: b.depth + 6, rotY: b.rotY },
    priority: b.enterable ? 2 : 3,
    discoverable: true,
    verified: b.verificationStatus === 'VERIFIED',
    lat: b.lat,
    lon: b.lon,
    floors:
      b.id === 'university-building'
        ? [{ minY: -5, label: 'Ground Atrium & UB Canteen (G+15)' }]
        : b.id === 'central-library'
          ? [{ minY: -5, label: 'Ground RFID Reading & Stack Hall (G+3)' }]
          : b.id === 'tech-park'
            ? [{ minY: -5, label: 'Skylit Atrium, 650-Seat Tech Park Canteen & CSE Lab (G+15)' }]
            : b.id === 'vendhar-museum'
              ? [{ minY: -5, label: 'Makers of the Modern World — Sculpture & AI Gallery (Oct 2024)' }]
              : b.id === 'n-block-hostel'
                ? [{ minY: -5, label: 'N Block G+19 Reception Lobby & Lift Core (20 Floors)' }]
                : b.id === 'nelson-mandela-hostel'
                  ? [{ minY: -5, label: 'Nelson Mandela AC Hostel Reception Lobby (G+9)' }]
                  : b.id === 'campus-stores'
                    ? [{ minY: -5, label: 'Balaji Stores, Bookshop & Xerox Counter' }]
                    : b.id === 'crc-block'
                      ? [
                          { minY: -5, label: 'Ground Verandah & Lecture Hall CRC-101' },
                          { minY: 3.5, label: 'First Floor Quadrangle Balcony' },
                        ]
                      : b.id === 'tp-ganesan-auditorium'
                        ? [
                            { minY: -5, label: 'Grand Colonnade & Mini Halls I/II' },
                            { minY: 2.8, label: 'Upper Ceremonial Ramp Terrace' },
                          ]
                        : [{ minY: -5, label: b.floorLabel }],
    mapLabel: { x: b.position[0], z: b.position[2] },
    navTarget: b.navPoint,
  })),
  // Landscaped SRM Campus Park (OSM Quadrant A — ZERO buildings placed inside!)
  ...(campusParkZone
    ? [
        {
          id: 'campus-park',
          name: 'SRM Campus Park (Landscaped Green Space)',
          shortName: 'Campus Park',
          zone: 'Annexure II',
          mapCategory: 'Landmarks' as MapCategory,
          description: 'OSM-verified landscaped open green space south of UB & west of Meenakshi Hostel (zero buildings inside)',
          area: {
            x1: campusParkZone.x - campusParkZone.width * 0.5,
            z1: campusParkZone.z - campusParkZone.depth * 0.5,
            x2: campusParkZone.x + campusParkZone.width * 0.5,
            z2: campusParkZone.z + campusParkZone.depth * 0.5,
          },
          obb: {
            cx: campusParkZone.x,
            cz: campusParkZone.z,
            width: campusParkZone.width,
            depth: campusParkZone.depth,
            rotY: campusParkZone.rotY,
          },
          priority: 3,
          discoverable: true,
          verified: true,
          lat: campusParkZone.lat,
          lon: campusParkZone.lon,
          floors: [{ minY: -5, label: 'Open Landscaped Lawn & Shaded Walkways' }],
          mapLabel: { x: campusParkZone.x, z: campusParkZone.z },
          navTarget: [campusParkZone.x, campusParkZone.z - campusParkZone.depth * 0.5 - 6] as [number, number],
        },
      ]
    : []),
  ...(northStadiumZone
    ? [
        {
          id: 'north-stadium-field',
          name: 'A.G. Milkha Singh Stadium (North Cricket & Athletics Ground)',
          shortName: 'North Stadium',
          zone: 'Main Campus',
          mapCategory: 'Sports' as MapCategory,
          description: 'OSM-verified terracotta athletics & cricket ground south of TP Ganesan Auditorium',
          area: {
            x1: northStadiumZone.x - northStadiumZone.width * 0.5,
            z1: northStadiumZone.z - northStadiumZone.depth * 0.5,
            x2: northStadiumZone.x + northStadiumZone.width * 0.5,
            z2: northStadiumZone.z + northStadiumZone.depth * 0.5,
          },
          obb: {
            cx: northStadiumZone.x,
            cz: northStadiumZone.z,
            width: northStadiumZone.width,
            depth: northStadiumZone.depth,
            rotY: northStadiumZone.rotY,
          },
          priority: 3,
          discoverable: true,
          verified: true,
          lat: northStadiumZone.lat,
          lon: northStadiumZone.lon,
          floors: [{ minY: -5, label: 'Open Athletics & Cricket Ground' }],
          mapLabel: { x: northStadiumZone.x, z: northStadiumZone.z },
          navTarget: [northStadiumZone.x, northStadiumZone.z + northStadiumZone.depth * 0.5 + 14] as [number, number],
        },
      ]
    : []),
  // Interior food locations inside UB (Ground/5F/6F/8F), Tech Park I (650-Seat Canteen), SRM General Hospital F-Block, NRI Hostel & SRM Hotel!
  ...FOOD_LOCATIONS.filter((f) => f.isInterior).map((f): Landmark => {
    const parent = BUILDINGS.find((b) => b.id === f.buildingId);
    return {
      id: f.id,
      name: f.name,
      shortName: f.name
        .replace('University Building ', 'UB ')
        .replace('Ground Floor ', '')
        .replace('SRMIST ', ''),
      zone: parent?.zone ?? 'Annexure II',
      mapCategory: 'Food & Cafeterias',
      description: `${f.floor} • ${f.highlights.join(' • ')}`,
      area: { x1: f.x - 10, z1: f.z - 10, x2: f.x + 10, z2: f.z + 10 },
      obb: { cx: f.x, cz: f.z, width: 18, depth: 18, rotY: parent?.rotY ?? 0 },
      priority: f.id === 'ub-ground-canteen' || f.id === 'tech-park-canteen' ? 1 : 4,
      discoverable: true,
      verified: true,
      lat: f.lat,
      lon: f.lon,
      floors: [{ minY: -5, label: f.floor }],
      mapLabel: { x: f.x, z: f.z },
      navTarget: parent?.navPoint ?? [f.x, f.z + 14],
    };
  }),
];

export function findZone(x: number, y: number, z: number): { landmark: Landmark; floor: string | null } | null {
  let best: Landmark | null = null;
  for (const l of LANDMARKS) {
    const hit = l.obb
      ? insideOrientedBox(x, z, l.obb.cx, l.obb.cz, l.obb.width, l.obb.depth, l.obb.rotY, 0)
      : x >= l.area.x1 && x <= l.area.x2 && z >= l.area.z1 && z <= l.area.z2;
    if (hit) {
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
