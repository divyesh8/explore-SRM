/**
 * SRM LIFE 2.0 — Verified SRM KTR Building Registry (synced with `references/`).
 */
export type VerificationConfidence = 'verified' | 'high-approx' | 'medium-approx';

export interface BuildingAccuracyRecord {
  id: string;
  officialName: string;
  glbPath: string;
  floorsLabel: string;
  heightMeters: number;
  confidence: VerificationConfidence;
  enterableInterior: boolean;
  keyArchitecturalFeatures: string[];
}

export const SRM_BUILDING_REGISTRY: BuildingAccuracyRecord[] = [
  {
    id: 'main-arch-gate',
    officialName: 'SRM Main Arch Gate (GST Road / Potheri)',
    glbPath: '/models/buildings/main-arch-gate.glb',
    floorsLabel: 'Monumental Gateway',
    heightMeters: 10.5,
    confidence: 'verified',
    enterableInterior: true,
    keyArchitecturalFeatures: ['Stepped twin piers', 'SRM blue & crimson fascia beam', 'Pedestrian wicket arches', 'Security cabin'],
  },
  {
    id: 'clock-tower',
    officialName: 'SRM Clock Tower & Vendhar Square',
    glbPath: '/models/buildings/clock-tower.glb',
    floorsLabel: '17.8m Monument Spire',
    heightMeters: 17.8,
    confidence: 'verified',
    enterableInterior: false,
    keyArchitecturalFeatures: ['Red granite stepped base', 'Fluted cream shaft', '4 illuminated navy-gold clock dials', 'Pyramidal finial'],
  },
  {
    id: 'university-building',
    officialName: 'University Administrative Building & Central Library',
    glbPath: '/models/buildings/university-building.glb',
    floorsLabel: 'Ground + 15 Floors (G+15)',
    heightMeters: 58.0,
    confidence: 'verified',
    enterableInterior: true,
    keyArchitecturalFeatures: ['G+15 twin wings + central glass curtain core', 'Walkable double-height central atrium', 'Elevator lobby', 'Integrated RFID Central Library'],
  },
  {
    id: 'tech-park',
    officialName: 'SRM Tech Park (Tech Park 1)',
    glbPath: '/models/buildings/tech-park.glb',
    floorsLabel: 'Ground + 15 Floors (G+15)',
    heightMeters: 59.0,
    confidence: 'verified',
    enterableInterior: true,
    keyArchitecturalFeatures: ['Silver ACP & cobalt curtain glazing', 'Skylit central atrium with vertical sky-bridge terraces', 'Enterable CSE/AI workstation lab'],
  },
  {
    id: 'tech-park-2',
    officialName: 'SRM Tech Park 2 (Tech Tower 02)',
    glbPath: '/models/buildings/tech-park-2.glb',
    floorsLabel: 'Ground + 15 Floors (G+15)',
    heightMeters: 58.5,
    confidence: 'high-approx',
    enterableInterior: false,
    keyArchitecturalFeatures: ['Unitized cyan glass skin', 'White ACP exoskeleton grid', 'Escalator podium motif'],
  },
  {
    id: 'tp-ganesan-auditorium',
    officialName: 'Dr. T. P. Ganesan Auditorium',
    glbPath: '/models/buildings/tp-ganesan-auditorium.glb',
    floorsLabel: 'Ground + 2 Floors (G+2)',
    heightMeters: 20.5,
    confidence: 'verified',
    enterableInterior: true,
    keyArchitecturalFeatures: ['8-column monumental portico', 'Enterable acoustic foyer', 'Twin sweeping exterior ramps with Mini Hall I & II beneath'],
  },
  {
    id: 'main-academic-crc',
    officialName: 'CRC Block (Main Academic Classroom Complex)',
    glbPath: '/models/buildings/main-academic-crc.glb',
    floorsLabel: 'Ground + 8 Floors (G+8)',
    heightMeters: 34.1,
    confidence: 'verified',
    enterableInterior: true,
    keyArchitecturalFeatures: ['South Indian chajja sunshades', 'Verandah colonnade', 'Smart Lecture Hall CRC-101 with hinged door', 'Climbable U-staircase to 1st-floor balcony'],
  },
  {
    id: 'fet-engineering',
    officialName: 'Faculty of Engineering & Technology (Hi-Tech G+6 / ESB G+3)',
    glbPath: '/models/buildings/fet-engineering.glb',
    floorsLabel: 'G+6 Hi-Tech / G+3 ESB',
    heightMeters: 26.5,
    confidence: 'high-approx',
    enterableInterior: false,
    keyArchitecturalFeatures: ['Stepped L-wing engineering massing', 'Slate-blue spandrel bands', 'Rooftop communications mast'],
  },
  {
    id: 'architecture-block',
    officialName: 'School of Architecture & Interior Design (SAID)',
    glbPath: '/models/buildings/architecture-block.glb',
    floorsLabel: 'Ground + 3 Floors (G+3)',
    heightMeters: 17.5,
    confidence: 'high-approx',
    enterableInterior: false,
    keyArchitecturalFeatures: ['Exposed terracotta brick base', 'Cantilevered fair-faced concrete studio box', 'Sawtooth north-light skylights'],
  },
  {
    id: 'bioengineering-block',
    officialName: 'School of Bioengineering Block',
    glbPath: '/models/buildings/bioengineering-block.glb',
    floorsLabel: 'Ground + 6 Floors (G+6)',
    heightMeters: 27.4,
    confidence: 'verified',
    enterableInterior: false,
    keyArchitecturalFeatures: ['Bio-teal vertical sun-breakers', 'Crisp lab fenestration', 'Rooftop fume-hood exhaust stacks'],
  },
  {
    id: 'dental-college',
    officialName: 'SRM Kattankulathur Dental College & Hospital',
    glbPath: '/models/buildings/dental-college.glb',
    floorsLabel: 'Ground + 4 Floors (G+4 Approx.)',
    heightMeters: 22.6,
    confidence: 'medium-approx',
    enterableInterior: false,
    keyArchitecturalFeatures: ['Clinical white & medical blue banding', 'Patient drop-off portico', 'Healthcare cross parapet emblem'],
  },
  {
    id: 'java-green',
    officialName: 'Java Green Food Court',
    glbPath: '/models/buildings/java-green.glb',
    floorsLabel: 'Open-Air Multi-Counter Pavilion',
    heightMeters: 6.0,
    confidence: 'verified',
    enterableInterior: true,
    keyArchitecturalFeatures: ['Twin-gable forest-green metal canopy', '4 multi-cuisine counters', 'Shaded open-air dining tables'],
  },
  {
    id: 'hostel-towers',
    officialName: 'Student Hostel Towers (Paari, Kaari & Nelson Mandela)',
    glbPath: '/models/buildings/hostel-towers.glb',
    floorsLabel: 'Ground + 9 Floors (G+9)',
    heightMeters: 36.4,
    confidence: 'verified',
    enterableInterior: false,
    keyArchitecturalFeatures: ['Twin 10-level ochre & cream towers', 'Recessed residential balcony grids', 'Central warden archway & solar tanks'],
  },
  {
    id: 'sports-arena',
    officialName: 'SRM Main Sports Ground & Athletic Arena',
    glbPath: '/models/buildings/sports-arena.glb',
    floorsLabel: 'Outdoor Stadium & Turf',
    heightMeters: 19.5,
    confidence: 'verified',
    enterableInterior: true,
    keyArchitecturalFeatures: ['5-tier spectator bleachers with cantilevered canopy', 'Regulation goalposts', '4 stadium floodlight towers'],
  },
];
