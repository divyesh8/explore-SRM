import type { Rect } from './campusMap';

export interface Landmark {
  id: string;
  name: string;
  shortName: string;
  category: 'gateway' | 'admin' | 'academic' | 'canteen' | 'auditorium' | 'hostel' | 'sports' | 'garden';
  description: string;
  area: Rect;
  priority: number;
  discoverable: boolean;
  verified: boolean;
  floors?: { minY: number; label: string }[];
  mapLabel?: { x: number; z: number };
  navTarget?: [number, number];
}

export const LANDMARKS: Landmark[] = [
  {
    id: 'gst-road-approach',
    name: 'GST Road & Potheri Approach',
    shortName: 'GST Road (Potheri)',
    category: 'gateway',
    description: 'National Highway 32 frontage outside SRM Main Arch Gate opposite Potheri suburban station.',
    area: { x1: -240, z1: -215, x2: -186, z2: 165 },
    priority: 9,
    discoverable: false,
    verified: true,
  },
  {
    id: 'main-arch-gate',
    name: 'SRM Main Arch Gate',
    shortName: 'Main Arch Gate',
    category: 'gateway',
    description: 'The grand ceremonial gateway welcoming students and visitors from GST Road into SRM KTR.',
    area: { x1: -192, z1: 2, x2: -170, z2: 35 },
    priority: 3,
    discoverable: true,
    verified: true,
    mapLabel: { x: -184, z: 18 },
    navTarget: [-176, 18],
  },
  {
    id: 'clock-tower',
    name: 'SRM Clock Tower & Vendhar Square',
    shortName: 'Clock Tower',
    category: 'garden',
    description: 'Iconic four-faced campus clock spire and central student roundabout junction.',
    area: { x1: -136, z1: 0, x2: -100, z2: 36 },
    priority: 3,
    discoverable: true,
    verified: true,
    mapLabel: { x: -118, z: 18 },
    navTarget: [-104, 18],
  },
  {
    id: 'central-library',
    name: 'SRM Central Library',
    shortName: 'Central Library',
    category: 'admin',
    description: '1.50 lakh sq. ft. RFID-automated research library & reading halls inside the University Building East Wing.',
    area: { x1: -37, z1: -48, x2: -11, z2: -4 },
    priority: 1,
    discoverable: true,
    verified: true,
    floors: [
      { minY: -5, label: 'Ground Reading & RFID Stack Hall' },
      { minY: 4.0, label: 'Upper Reference Mezzanine' },
    ],
    mapLabel: { x: -24, z: -26 },
    navTarget: [-48, 6],
  },
  {
    id: 'university-building',
    name: 'University Administrative Building (UB)',
    shortName: 'University Building',
    category: 'admin',
    description: 'Monumental G+15 (16-level) administrative core featuring a sweeping central atrium and elevator concourse.',
    area: { x1: -85, z1: -48, x2: -11, z2: 2 },
    priority: 2,
    discoverable: true,
    verified: true,
    floors: [
      { minY: -5, label: 'Ground Floor Central Atrium (G+15)' },
    ],
    mapLabel: { x: -56, z: -26 },
    navTarget: [-48, 6],
  },
  {
    id: 'java-green',
    name: 'Java Green Food Court',
    shortName: 'Java Green',
    category: 'canteen',
    description: 'Bustling open-air green-canopy food court serving South Indian tiffin, shakes, meals, and filter coffee.',
    area: { x1: 5, z1: -28, x2: 39, z2: 2 },
    priority: 2,
    discoverable: true,
    verified: true,
    mapLabel: { x: 22, z: -14 },
    navTarget: [22, 6],
  },
  {
    id: 'tp-ganesan-auditorium',
    name: 'Dr. T. P. Ganesan Auditorium',
    shortName: 'T. P. Ganesan Auditorium',
    category: 'auditorium',
    description: 'Colossal G+2 clear-span convocation auditorium (~3,000+ seats) with grand pillars and Mini Halls under exterior ramps.',
    area: { x1: 80, z1: -12, x2: 140, z2: 48 },
    priority: 2,
    discoverable: true,
    verified: true,
    floors: [
      { minY: -5, label: 'Grand Portico & Foyer' },
      { minY: 2.8, label: 'Upper Ceremonial Ramp Terrace' },
    ],
    mapLabel: { x: 112, z: 18 },
    navTarget: [81, 18],
  },
  {
    id: 'tech-park',
    name: 'SRM Tech Park',
    shortName: 'SRM Tech Park',
    category: 'academic',
    description: 'Signature G+15 corporate-style engineering high-rise with a skylit central atrium, collaborative terraces, and CSE/AI labs.',
    area: { x1: 93, z1: -172, x2: 163, z2: -119 },
    priority: 1,
    discoverable: true,
    verified: true,
    floors: [
      { minY: -5, label: 'Ground Skylit Atrium & CSE/AI Lab (G+15)' },
    ],
    mapLabel: { x: 128, z: -148 },
    navTarget: [128, -118],
  },
  {
    id: 'tech-park-2',
    name: 'SRM Tech Park 2 (Tech Tower 02)',
    shortName: 'Tech Park 2',
    category: 'academic',
    description: 'Next-generation G+15 unitized-glass academic tower equipped with internal escalators and student breakout spaces.',
    area: { x1: 184, z1: -171, x2: 244, z2: -120 },
    priority: 2,
    discoverable: true,
    verified: true,
    mapLabel: { x: 214, z: -148 },
    navTarget: [214, -118],
  },
  {
    id: 'bioengineering-block',
    name: 'School of Bioengineering Block',
    shortName: 'Bioengineering Block',
    category: 'academic',
    description: 'G+6 biotechnology and life-sciences research facility housing Prof. G. N. Ramachandran Hall.',
    area: { x1: 188, z1: -85, x2: 241, z2: -51 },
    priority: 2,
    discoverable: true,
    verified: true,
    mapLabel: { x: 216, z: -68 },
    navTarget: [177, -68],
  },
  {
    id: 'architecture-block',
    name: 'School of Architecture & Interior Design (SAID)',
    shortName: 'School of Architecture',
    category: 'academic',
    description: 'Expressive G+3 brick-and-concrete design block featuring cantilevered studios and north-light skylights.',
    area: { x1: 12, z1: -108, x2: 58, z2: -75 },
    priority: 2,
    discoverable: true,
    verified: true,
    mapLabel: { x: 34, z: -92 },
    navTarget: [60, -92],
  },
  {
    id: 'main-academic-crc',
    name: 'CRC Block (Main Academic Classroom Complex)',
    shortName: 'CRC Academic Block',
    category: 'academic',
    description: 'G+8 smart lecture-hall complex in the Engineering Quadrangle with open verandah corridors and classrooms.',
    area: { x1: -45, z1: 57, x2: 9, z2: 96 },
    priority: 1,
    discoverable: true,
    verified: true,
    floors: [
      { minY: -5, label: 'Ground Verandah & Lecture Hall CRC-101' },
      { minY: 3.5, label: 'First Floor Quadrangle Balcony' },
    ],
    mapLabel: { x: -18, z: 78 },
    navTarget: [-18, 55],
  },
  {
    id: 'fet-engineering',
    name: 'Faculty of Engineering & Technology (Hi-Tech & ESB)',
    shortName: 'FET / Hi-Tech & ESB',
    category: 'academic',
    description: 'Core engineering laboratories combining the G+6 Hi-Tech research wing and G+3 Electrical/Mechanical Sciences wing.',
    area: { x1: 26, z1: 58, x2: 87, z2: 96 },
    priority: 2,
    discoverable: true,
    verified: true,
    mapLabel: { x: 56, z: 78 },
    navTarget: [47, 55],
  },
  {
    id: 'dental-college',
    name: 'SRM Kattankulathur Dental College & Hospital',
    shortName: 'Dental College',
    category: 'academic',
    description: 'Clinical and academic dental hospital block situated in the north-western Health Sciences precinct.',
    area: { x1: -154, z1: -126, x2: -98, z2: -86 },
    priority: 2,
    discoverable: true,
    verified: false,
    mapLabel: { x: -126, z: -108 },
    navTarget: [-122, -85],
  },
  {
    id: 'sports-arena',
    name: 'SRM Main Sports Ground & Athletic Arena',
    shortName: 'Sports Ground',
    category: 'sports',
    description: 'Outdoor turf football/athletics stadium with covered bleachers and floodlight towers.',
    area: { x1: 180, z1: -16, x2: 268, z2: 52 },
    priority: 3,
    discoverable: true,
    verified: true,
    mapLabel: { x: 224, z: 18 },
    navTarget: [176, 18],
  },
  {
    id: 'hostel-towers',
    name: 'Student Hostel Towers (Paari, Kaari & Nelson Mandela)',
    shortName: 'Hostel Towers',
    category: 'hostel',
    description: 'G+9 ten-level student residential towers with courtyard mess and bicycle stands along Hostel Avenue.',
    area: { x1: 165, z1: 82, x2: 243, z2: 129 },
    priority: 2,
    discoverable: true,
    verified: true,
    mapLabel: { x: 204, z: 108 },
    navTarget: [204, 82],
  },
  {
    id: 'potheri-lake-vista',
    name: 'Potheri Lake Vista & Botanical Garden',
    shortName: 'Lake Vista Garden',
    category: 'garden',
    description: 'Tranquil waterfront garden overlooking Potheri Lake on the north-western campus fringe.',
    area: { x1: -185, z1: -175, x2: -128, z2: -125 },
    priority: 3,
    discoverable: true,
    verified: true,
    mapLabel: { x: -152, z: -148 },
    navTarget: [-145, -125],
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
