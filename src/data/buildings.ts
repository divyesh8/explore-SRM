// AUTO-GENERATED — Master WGS84 Registry of all 89 SRM KTR Buildings & Facilities
export type MapCategory = 'Academic Buildings' | 'Food & Cafeterias' | 'Hostels' | 'Sports' | 'Facilities' | 'Transport' | 'Landmarks';
export type CampusZoneName = 'Main Campus' | 'Annexure I' | 'Annexure II' | 'Hostels' | 'Medical & Facilities' | 'Transit & Frontage';
export type VerificationStatus = 'Verified' | 'Partially verified' | 'Approximate' | 'Missing';
export type ArchitecturalPreset =
  | 'Academic block'
  | 'Tall academic tower'
  | 'Technology tower'
  | 'Research building'
  | 'Hostel'
  | 'Cafeteria'
  | 'Auditorium'
  | 'Industrial hangar'
  | 'Laboratory'
  | 'Small administrative facility';

export interface CampusStructure {
  id: string;
  name: string;
  shortName: string;
  zone: CampusZoneName;
  category: MapCategory;
  lat: number;
  lon: number;
  x: number;
  z: number;
  width: number;
  depth: number;
  rotY: number;
  floors: number;
  floorLabel: string;
  height: number;
  archPreset: ArchitecturalPreset;
  archType: string;
  palette: string;
  footprintShape: string;
  footprint: [number, number][];
  enterable: boolean;
  verificationStatus: VerificationStatus;
  officialSqFt: number | null;
  notes: string;
  glb: string;
}

export const CAMPUS_STRUCTURES: CampusStructure[] = [
  {
    "id": "potheri-station",
    "name": "Potheri Suburban Railway Station",
    "shortName": "Potheri Station",
    "zone": "Transit & Frontage",
    "category": "Transport",
    "lat": 12.821884,
    "lon": 80.038123,
    "x": -467.1,
    "z": 136.7,
    "width": 86.0,
    "depth": 22.0,
    "rotY": 0.9531,
    "floors": 2,
    "floorLabel": "Platforms 1 & 2 + Pedestrian FOB",
    "height": 9.5,
    "archPreset": "Small administrative facility",
    "archType": "railway_station",
    "palette": "station",
    "footprintShape": "RECT",
    "footprint": [
      [
        -43.0,
        -11.0
      ],
      [
        43.0,
        -11.0
      ],
      [
        43.0,
        11.0
      ],
      [
        -43.0,
        11.0
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Verified 12.8214 N, 80.0376 E along ~35.2 deg NE Chennai-Chengalpattu rail line across GST Road",
    "glb": "/models/buildings/potheri-station.glb"
  },
  {
    "id": "main-arch-gate",
    "name": "SRM Main Arch Gate (Pink & White Entrance)",
    "shortName": "SRM Main Arch Gate",
    "zone": "Transit & Frontage",
    "category": "Landmarks",
    "lat": 12.821165,
    "lon": 80.038601,
    "x": -429.8,
    "z": 194.0,
    "width": 10.0,
    "depth": 28.0,
    "rotY": -0.4046,
    "floors": 1,
    "floorLabel": "Monumental Pink & White Gateway",
    "height": 11.5,
    "archPreset": "Small administrative facility",
    "archType": "pink_arch_gate",
    "palette": "pinkWhite",
    "footprintShape": "RECT",
    "footprint": [
      [
        -5.0,
        -14.0
      ],
      [
        5.0,
        -14.0
      ],
      [
        5.0,
        14.0
      ],
      [
        -5.0,
        14.0
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Verified 12.8212 N, 80.0386 E right off GST Road opposite Potheri Station; primary spawn",
    "glb": "/models/buildings/main-arch-gate.glb"
  },
  {
    "id": "police-outpost",
    "name": "Campus Security & Police Outpost",
    "shortName": "Police Outpost",
    "zone": "Main Campus",
    "category": "Facilities",
    "lat": 12.820834,
    "lon": 80.038862,
    "x": -409.4,
    "z": 220.3,
    "width": 10.0,
    "depth": 8.5,
    "rotY": 2.737,
    "floors": 1,
    "floorLabel": "Ground (880 sq. ft.)",
    "height": 4.2,
    "archPreset": "Small administrative facility",
    "archType": "pavilion_small",
    "palette": "creamBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -5.0,
        -4.25
      ],
      [
        5.0,
        -4.25
      ],
      [
        5.0,
        4.25
      ],
      [
        -5.0,
        4.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 880,
    "notes": "Official schedule: Ground, 880 sq. ft. security outpost inside Main Arch Gate",
    "glb": "/models/buildings/police-outpost.glb"
  },
  {
    "id": "ganesh-temple",
    "name": "SRM Sri Vinayagar (Ganesh) Temple",
    "shortName": "Ganesh Temple",
    "zone": "Transit & Frontage",
    "category": "Facilities",
    "lat": 12.820514,
    "lon": 80.038128,
    "x": -466.7,
    "z": 245.8,
    "width": 15.0,
    "depth": 13.0,
    "rotY": -2.1872,
    "floors": 1,
    "floorLabel": "Dravidian Pillared Shrine & Gopuram",
    "height": 10.0,
    "archPreset": "Small administrative facility",
    "archType": "temple_gopuram",
    "palette": "temple",
    "footprintShape": "T",
    "footprint": [
      [
        -7.5,
        -6.5
      ],
      [
        7.5,
        -6.5
      ],
      [
        7.5,
        -0.52
      ],
      [
        3.15,
        -0.52
      ],
      [
        3.15,
        6.5
      ],
      [
        -3.15,
        6.5
      ],
      [
        -3.15,
        -0.52
      ],
      [
        -7.5,
        -0.52
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Traditional South Indian pillared mandapam & gopuram near Main Arch Gate",
    "glb": "/models/buildings/ganesh-temple.glb"
  },
  {
    "id": "main-bus-stand",
    "name": "SRM Main Campus Bus Stand & Terminus",
    "shortName": "Main Bus Stand",
    "zone": "Transit & Frontage",
    "category": "Transport",
    "lat": 12.821889,
    "lon": 80.039272,
    "x": -377.3,
    "z": 136.3,
    "width": 32.0,
    "depth": 14.0,
    "rotY": 1.4318,
    "floors": 1,
    "floorLabel": "Covered University Bus Bays",
    "height": 5.8,
    "archPreset": "Small administrative facility",
    "archType": "bus_terminus",
    "palette": "transit",
    "footprintShape": "RECT",
    "footprint": [
      [
        -16.0,
        -7.0
      ],
      [
        16.0,
        -7.0
      ],
      [
        16.0,
        7.0
      ],
      [
        -16.0,
        7.0
      ]
    ],
    "enterable": true,
    "verificationStatus": "Partially verified",
    "officialSqFt": null,
    "notes": "Covered university bus bays along western intra-college frontage road",
    "glb": "/models/buildings/main-bus-stand.glb"
  },
  {
    "id": "durga-sami-market",
    "name": "Durga Sami Student Market Arcade",
    "shortName": "Durga Sami Market",
    "zone": "Transit & Frontage",
    "category": "Facilities",
    "lat": 12.822374,
    "lon": 80.039459,
    "x": -362.7,
    "z": 97.7,
    "width": 28.0,
    "depth": 13.0,
    "rotY": -2.1885,
    "floors": 2,
    "floorLabel": "G + 1 Stationery & Student Shops",
    "height": 7.6,
    "archPreset": "Cafeteria",
    "archType": "market_arcade",
    "palette": "ochre",
    "footprintShape": "L",
    "footprint": [
      [
        -14.0,
        -6.5
      ],
      [
        14.0,
        -6.5
      ],
      [
        14.0,
        -0.26
      ],
      [
        -1.68,
        -0.26
      ],
      [
        -1.68,
        6.5
      ],
      [
        -14.0,
        6.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Approximate",
    "officialSqFt": null,
    "notes": "Student daily-needs & stationery arcade along Potheri / Gate 4 frontage",
    "glb": "/models/buildings/durga-sami-market.glb"
  },
  {
    "id": "main-entrance-food-joint",
    "name": "Main Entrance & Gate 4 Student Food Joint",
    "shortName": "Entrance Food Joint",
    "zone": "Transit & Frontage",
    "category": "Food & Cafeterias",
    "lat": 12.823004,
    "lon": 80.039915,
    "x": -327.1,
    "z": 47.5,
    "width": 22.0,
    "depth": 13.0,
    "rotY": -2.1885,
    "floors": 1,
    "floorLabel": "Roadside Student Tiffin & Juice Stalls",
    "height": 5.4,
    "archPreset": "Cafeteria",
    "archType": "java_food_court",
    "palette": "terracottaCream",
    "footprintShape": "L",
    "footprint": [
      [
        -11.0,
        -6.5
      ],
      [
        11.0,
        -6.5
      ],
      [
        11.0,
        -0.26
      ],
      [
        -1.32,
        -0.26
      ],
      [
        -1.32,
        6.5
      ],
      [
        -11.0,
        6.5
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Documented food joint near main entrance & Gate 4 opposite Potheri railway station",
    "glb": "/models/buildings/main-entrance-food-joint.glb"
  },
  {
    "id": "srm-hotel",
    "name": "SRM Hotel (Kattankulathur)",
    "shortName": "SRM Hotel",
    "zone": "Transit & Frontage",
    "category": "Facilities",
    "lat": 12.825697,
    "lon": 80.041968,
    "x": -166.6,
    "z": -167.0,
    "width": 42.0,
    "depth": 24.0,
    "rotY": -2.1889,
    "floors": 5,
    "floorLabel": "G + 4 Hospitality Wing & Restaurant",
    "height": 18.5,
    "archPreset": "Hostel",
    "archType": "hotel_complex",
    "palette": "creamGold",
    "footprintShape": "U",
    "footprint": [
      [
        -21.0,
        -12.0
      ],
      [
        21.0,
        -12.0
      ],
      [
        21.0,
        12.0
      ],
      [
        9.24,
        12.0
      ],
      [
        9.24,
        -0.48
      ],
      [
        -9.24,
        -0.48
      ],
      [
        -9.24,
        12.0
      ],
      [
        -21.0,
        12.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Verified Plus Code R2HX/GST Road northern campus frontage",
    "glb": "/models/buildings/srm-hotel.glb"
  },
  {
    "id": "hitech-block",
    "name": "Hi-Tech Engineering Block",
    "shortName": "Hi-Tech Block (G+6)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.821509,
    "lon": 80.040057,
    "x": -316.0,
    "z": 166.6,
    "width": 46.0,
    "depth": 25.0,
    "rotY": 0.4114,
    "floors": 7,
    "floorLabel": "G + 6 (103,345 sq. ft.)",
    "height": 26.2,
    "archPreset": "Academic block",
    "archType": "stepped_fins",
    "palette": "blueSilver",
    "footprintShape": "H",
    "footprint": [
      [
        -23.0,
        -12.5
      ],
      [
        -10.12,
        -12.5
      ],
      [
        -10.12,
        -4.5
      ],
      [
        10.12,
        -4.5
      ],
      [
        10.12,
        -12.5
      ],
      [
        23.0,
        -12.5
      ],
      [
        23.0,
        12.5
      ],
      [
        10.12,
        12.5
      ],
      [
        10.12,
        4.5
      ],
      [
        -10.12,
        4.5
      ],
      [
        -10.12,
        12.5
      ],
      [
        -23.0,
        12.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 103345,
    "notes": "Verified Plus Code R2CQ+CH7 on College Road; major 7-storey 103,345 sq. ft. academic complex",
    "glb": "/models/buildings/hitech-block.glb"
  },
  {
    "id": "main-block",
    "name": "Main Academic Block (Main Campus)",
    "shortName": "Main Block (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.82187,
    "lon": 80.040947,
    "x": -246.4,
    "z": 137.8,
    "width": 44.0,
    "depth": 22.0,
    "rotY": 0.4114,
    "floors": 4,
    "floorLabel": "G + 3 (41,127 sq. ft.)",
    "height": 15.4,
    "archPreset": "Academic block",
    "archType": "courtyard_academic",
    "palette": "sandTerracotta",
    "footprintShape": "U",
    "footprint": [
      [
        -22.0,
        -11.0
      ],
      [
        22.0,
        -11.0
      ],
      [
        22.0,
        11.0
      ],
      [
        9.68,
        11.0
      ],
      [
        9.68,
        -0.44
      ],
      [
        -9.68,
        -0.44
      ],
      [
        -9.68,
        11.0
      ],
      [
        -22.0,
        11.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 41127,
    "notes": "Foundational G+3 institutional courtyard academic block on College Road",
    "glb": "/models/buildings/main-block.glb"
  },
  {
    "id": "estate-office",
    "name": "Campus Estate Office",
    "shortName": "Estate Office (G+2)",
    "zone": "Main Campus",
    "category": "Facilities",
    "lat": 12.820867,
    "lon": 80.039893,
    "x": -328.8,
    "z": 217.7,
    "width": 11.0,
    "depth": 7.5,
    "rotY": -2.7302,
    "floors": 3,
    "floorLabel": "G + 2 (1,628 sq. ft.)",
    "height": 11.0,
    "archPreset": "Small administrative facility",
    "archType": "pavilion_small",
    "palette": "ochre",
    "footprintShape": "RECT",
    "footprint": [
      [
        -5.5,
        -3.75
      ],
      [
        5.5,
        -3.75
      ],
      [
        5.5,
        3.75
      ],
      [
        -5.5,
        3.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 1628,
    "notes": "Official schedule: G+2, 1,628 sq. ft. compact administrative maintenance office",
    "glb": "/models/buildings/estate-office.glb"
  },
  {
    "id": "admin-block-main",
    "name": "Main Campus Admin Block",
    "shortName": "Admin Block (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.821093,
    "lon": 80.040492,
    "x": -282.0,
    "z": 199.7,
    "width": 16.0,
    "depth": 11.0,
    "rotY": -2.7302,
    "floors": 4,
    "floorLabel": "G + 3 (5,666 sq. ft.)",
    "height": 14.8,
    "archPreset": "Small administrative facility",
    "archType": "glass_office",
    "palette": "creamBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -8.0,
        -5.5
      ],
      [
        8.0,
        -5.5
      ],
      [
        8.0,
        5.5
      ],
      [
        -8.0,
        5.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 5666,
    "notes": "Official schedule: G+3, 5,666 sq. ft. (~132 m2/floor) administrative building",
    "glb": "/models/buildings/admin-block-main.glb"
  },
  {
    "id": "aarush-block",
    "name": "Aarush Student Innovation Block",
    "shortName": "Aarush Block (G+2)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.821322,
    "lon": 80.04094,
    "x": -247.0,
    "z": 181.5,
    "width": 8.5,
    "depth": 6.5,
    "rotY": -2.7302,
    "floors": 3,
    "floorLabel": "G + 2 (780 sq. ft.)",
    "height": 10.6,
    "archPreset": "Small administrative facility",
    "archType": "pavilion_small",
    "palette": "creamGold",
    "footprintShape": "RECT",
    "footprint": [
      [
        -4.25,
        -3.25
      ],
      [
        4.25,
        -3.25
      ],
      [
        4.25,
        3.25
      ],
      [
        -4.25,
        3.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 780,
    "notes": "Official schedule: G+2, 780 sq. ft. small low-rise institutional structure",
    "glb": "/models/buildings/aarush-block.glb"
  },
  {
    "id": "old-library-civil",
    "name": "Old Library / Civil Engineering Block",
    "shortName": "Old Library / Civil (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.82218,
    "lon": 80.04172,
    "x": -186.0,
    "z": 113.1,
    "width": 27.0,
    "depth": 16.0,
    "rotY": 0.4717,
    "floors": 4,
    "floorLabel": "G + 3 (17,736 sq. ft.)",
    "height": 15.2,
    "archPreset": "Academic block",
    "archType": "academic_verandah",
    "palette": "ochre",
    "footprintShape": "L",
    "footprint": [
      [
        -13.5,
        -8.0
      ],
      [
        13.5,
        -8.0
      ],
      [
        13.5,
        -0.32
      ],
      [
        -1.62,
        -0.32
      ],
      [
        -1.62,
        8.0
      ],
      [
        -13.5,
        8.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 17736,
    "notes": "Official schedule: G+3, 17,736 sq. ft.; distinct from standalone Central Library",
    "glb": "/models/buildings/old-library-civil.glb"
  },
  {
    "id": "main-canteen-block",
    "name": "Main Campus Canteen Block",
    "shortName": "Canteen Block (G+4)",
    "zone": "Main Campus",
    "category": "Food & Cafeterias",
    "lat": 12.822433,
    "lon": 80.042294,
    "x": -141.1,
    "z": 93.0,
    "width": 17.0,
    "depth": 12.0,
    "rotY": 0.4717,
    "floors": 5,
    "floorLabel": "G + 4 (8,374 sq. ft.)",
    "height": 18.2,
    "archPreset": "Cafeteria",
    "archType": "canteen_tower",
    "palette": "terracottaCream",
    "footprintShape": "RECT",
    "footprint": [
      [
        -8.5,
        -6.0
      ],
      [
        8.5,
        -6.0
      ],
      [
        8.5,
        6.0
      ],
      [
        -8.5,
        6.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 8374,
    "notes": "Official schedule: G+4, 8,374 sq. ft. multi-storey Main Campus dining facility",
    "glb": "/models/buildings/main-canteen-block.glb"
  },
  {
    "id": "crc-block",
    "name": "CRC Block (Class Room Complex)",
    "shortName": "CRC Block (G+8)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.821761,
    "lon": 80.042079,
    "x": -157.9,
    "z": 146.5,
    "width": 28.0,
    "depth": 17.0,
    "rotY": -2.6699,
    "floors": 9,
    "floorLabel": "G + 8 (40,018 sq. ft.)",
    "height": 33.8,
    "archPreset": "Tall academic tower",
    "archType": "crc_enterable",
    "palette": "sandTerracotta",
    "footprintShape": "T",
    "footprint": [
      [
        -14.0,
        -8.5
      ],
      [
        14.0,
        -8.5
      ],
      [
        14.0,
        -0.68
      ],
      [
        5.88,
        -0.68
      ],
      [
        5.88,
        8.5
      ],
      [
        -5.88,
        8.5
      ],
      [
        -5.88,
        -0.68
      ],
      [
        -14.0,
        -0.68
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": 40018,
    "notes": "Tall 9-level (G+8) classroom complex tower; enterable verandah, CRC-101 & stairs",
    "glb": "/models/buildings/crc-block.glb"
  },
  {
    "id": "abdul-kalam-block",
    "name": "Dr. A.P.J. Abdul Kalam Block",
    "shortName": "Dr. Abdul Kalam Block (G+1)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.822061,
    "lon": 80.042593,
    "x": -117.8,
    "z": 122.6,
    "width": 18.0,
    "depth": 12.0,
    "rotY": -2.6699,
    "floors": 2,
    "floorLabel": "G + 1 (4,470 sq. ft.)",
    "height": 8.2,
    "archPreset": "Laboratory",
    "archType": "modern_lab",
    "palette": "creamBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -9.0,
        -6.0
      ],
      [
        9.0,
        -6.0
      ],
      [
        9.0,
        6.0
      ],
      [
        -9.0,
        6.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 4470,
    "notes": "Official schedule: G+1, 4,470 sq. ft. low-rise institutional structure",
    "glb": "/models/buildings/abdul-kalam-block.glb"
  },
  {
    "id": "es-block",
    "name": "Electrical Sciences Block (ES Block)",
    "shortName": "Electrical Sciences (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.822269,
    "lon": 80.043792,
    "x": -24.1,
    "z": 106.0,
    "width": 44.0,
    "depth": 24.0,
    "rotY": -0.5154,
    "floors": 4,
    "floorLabel": "G + 3 (55,483 sq. ft.)",
    "height": 15.6,
    "archPreset": "Academic block",
    "archType": "courtyard_academic",
    "palette": "creamBlue",
    "footprintShape": "U",
    "footprint": [
      [
        -22.0,
        -12.0
      ],
      [
        22.0,
        -12.0
      ],
      [
        22.0,
        12.0
      ],
      [
        9.68,
        12.0
      ],
      [
        9.68,
        -0.48
      ],
      [
        -9.68,
        -0.48
      ],
      [
        -9.68,
        12.0
      ],
      [
        -22.0,
        12.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 55483,
    "notes": "Official schedule: G+3, 55,483 sq. ft. U-courtyard electrical sciences block",
    "glb": "/models/buildings/es-block.glb"
  },
  {
    "id": "mech-pg-block",
    "name": "PG Block (Mechanical PG)",
    "shortName": "PG Block (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.821408,
    "lon": 80.042187,
    "x": -149.5,
    "z": 174.6,
    "width": 18.0,
    "depth": 11.5,
    "rotY": -0.7037,
    "floors": 4,
    "floorLabel": "G + 3 (7,487 sq. ft.)",
    "height": 14.8,
    "archPreset": "Academic block",
    "archType": "glass_office",
    "palette": "creamBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -9.0,
        -5.75
      ],
      [
        9.0,
        -5.75
      ],
      [
        9.0,
        5.75
      ],
      [
        -9.0,
        5.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 7487,
    "notes": "Official schedule: G+3, 7,487 sq. ft. compact postgraduate academic block",
    "glb": "/models/buildings/mech-pg-block.glb"
  },
  {
    "id": "mech-a-block",
    "name": "Mechanical 'A' Block",
    "shortName": "Mechanical A (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.820578,
    "lon": 80.040133,
    "x": -310.0,
    "z": 240.7,
    "width": 26.0,
    "depth": 15.0,
    "rotY": -0.6388,
    "floors": 4,
    "floorLabel": "G + 3 (18,212 sq. ft.)",
    "height": 15.0,
    "archPreset": "Academic block",
    "archType": "academic_verandah",
    "palette": "sandBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -13.0,
        -7.5
      ],
      [
        13.0,
        -7.5
      ],
      [
        13.0,
        7.5
      ],
      [
        -13.0,
        7.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 18212,
    "notes": "",
    "glb": "/models/buildings/mech-a-block.glb"
  },
  {
    "id": "mech-b-block",
    "name": "Mechanical 'B' Block",
    "shortName": "Mechanical B (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.820476,
    "lon": 80.040917,
    "x": -248.8,
    "z": 248.8,
    "width": 33.0,
    "depth": 19.0,
    "rotY": 0.3137,
    "floors": 4,
    "floorLabel": "G + 3 (29,201 sq. ft.)",
    "height": 15.2,
    "archPreset": "Academic block",
    "archType": "courtyard_academic",
    "palette": "sandTerracotta",
    "footprintShape": "L",
    "footprint": [
      [
        -16.5,
        -9.5
      ],
      [
        16.5,
        -9.5
      ],
      [
        16.5,
        -0.38
      ],
      [
        -1.98,
        -0.38
      ],
      [
        -1.98,
        9.5
      ],
      [
        -16.5,
        9.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 29201,
    "notes": "",
    "glb": "/models/buildings/mech-b-block.glb"
  },
  {
    "id": "mech-c-block",
    "name": "Mechanical 'C' Block",
    "shortName": "Mechanical C (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.820714,
    "lon": 80.041738,
    "x": -184.6,
    "z": 229.9,
    "width": 27.0,
    "depth": 15.5,
    "rotY": 0.3137,
    "floors": 4,
    "floorLabel": "G + 3 (18,998 sq. ft.)",
    "height": 15.0,
    "archPreset": "Academic block",
    "archType": "academic_verandah",
    "palette": "ochre",
    "footprintShape": "RECT",
    "footprint": [
      [
        -13.5,
        -7.75
      ],
      [
        13.5,
        -7.75
      ],
      [
        13.5,
        7.75
      ],
      [
        -13.5,
        7.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 18998,
    "notes": "",
    "glb": "/models/buildings/mech-c-block.glb"
  },
  {
    "id": "mech-d-block",
    "name": "Mechanical 'D' Block",
    "shortName": "Mechanical D (G+2)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.820042,
    "lon": 80.041182,
    "x": -228.0,
    "z": 283.4,
    "width": 24.0,
    "depth": 13.5,
    "rotY": -2.8279,
    "floors": 3,
    "floorLabel": "G + 2 (9,948 sq. ft.)",
    "height": 11.4,
    "archPreset": "Laboratory",
    "archType": "industrial_academic",
    "palette": "sandBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -12.0,
        -6.75
      ],
      [
        12.0,
        -6.75
      ],
      [
        12.0,
        6.75
      ],
      [
        -12.0,
        6.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 9948,
    "notes": "Shorter G+2 mechanical block clearly lower than Mechanical A, B, and C",
    "glb": "/models/buildings/mech-d-block.glb"
  },
  {
    "id": "mech-e-block",
    "name": "Mechanical 'E' Workshop Block",
    "shortName": "Mechanical E (Ground)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.820278,
    "lon": 80.042028,
    "x": -161.9,
    "z": 264.6,
    "width": 32.0,
    "depth": 18.5,
    "rotY": -2.8279,
    "floors": 1,
    "floorLabel": "Ground Floor (7,866 sq. ft.)",
    "height": 5.8,
    "archPreset": "Laboratory",
    "archType": "sawtooth_workshop",
    "palette": "brickConcrete",
    "footprintShape": "RECT",
    "footprint": [
      [
        -16.0,
        -9.25
      ],
      [
        16.0,
        -9.25
      ],
      [
        16.0,
        9.25
      ],
      [
        -16.0,
        9.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 7866,
    "notes": "Wide horizontal single-storey engineering workshop (7,866 sq. ft.)",
    "glb": "/models/buildings/mech-e-block.glb"
  },
  {
    "id": "automobile-block",
    "name": "Automobile Engineering Block",
    "shortName": "Automobile Block (G+2)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.821274,
    "lon": 80.043271,
    "x": -64.8,
    "z": 185.3,
    "width": 38.0,
    "depth": 22.0,
    "rotY": 0.3423,
    "floors": 3,
    "floorLabel": "G + 2 (33,963 sq. ft.)",
    "height": 11.8,
    "archPreset": "Laboratory",
    "archType": "industrial_academic",
    "palette": "ochre",
    "footprintShape": "L",
    "footprint": [
      [
        -19.0,
        -11.0
      ],
      [
        19.0,
        -11.0
      ],
      [
        19.0,
        -0.44
      ],
      [
        -2.28,
        -0.44
      ],
      [
        -2.28,
        11.0
      ],
      [
        -19.0,
        11.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 33963,
    "notes": "Medium-height G+2 engineering & vehicle laboratory structure",
    "glb": "/models/buildings/automobile-block.glb"
  },
  {
    "id": "mechanical-hangar",
    "name": "Mechanical Engineering Hangar",
    "shortName": "Mechanical Hangar (G+1)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.820662,
    "lon": 80.043313,
    "x": -61.5,
    "z": 234.0,
    "width": 45.0,
    "depth": 24.0,
    "rotY": -2.7993,
    "floors": 2,
    "floorLabel": "G + 1 Industrial Workshop (28,554 sq. ft.)",
    "height": 11.5,
    "archPreset": "Industrial hangar",
    "archType": "barrel_hangar",
    "palette": "hangarBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -22.5,
        -12.0
      ],
      [
        22.5,
        -12.0
      ],
      [
        22.5,
        12.0
      ],
      [
        -22.5,
        12.0
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": 28554,
    "notes": "Wide-span barrel-vault industrial workshop hangar with high rolling bay doors",
    "glb": "/models/buildings/mechanical-hangar.glb"
  },
  {
    "id": "aerospace-hangar",
    "name": "Aerospace Engineering Hangar",
    "shortName": "Aerospace Hangar (G+1)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.820984,
    "lon": 80.044233,
    "x": 10.4,
    "z": 208.4,
    "width": 45.0,
    "depth": 24.0,
    "rotY": -2.7993,
    "floors": 2,
    "floorLabel": "G + 1 Steel-Truss Hangar (28,238 sq. ft.)",
    "height": 12.2,
    "archPreset": "Industrial hangar",
    "archType": "truss_hangar",
    "palette": "hangarSilver",
    "footprintShape": "RECT",
    "footprint": [
      [
        -22.5,
        -12.0
      ],
      [
        22.5,
        -12.0
      ],
      [
        22.5,
        12.0
      ],
      [
        -22.5,
        12.0
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": 28238,
    "notes": "Separate wide-span pitched steel-truss aircraft hangar housing trainer aircraft",
    "glb": "/models/buildings/aerospace-hangar.glb"
  },
  {
    "id": "structural-testing-lab",
    "name": "Structural Lab & Structural Testing Lab",
    "shortName": "Structural Testing Lab (G+1)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.821679,
    "lon": 80.045292,
    "x": 93.2,
    "z": 153.0,
    "width": 36.0,
    "depth": 22.0,
    "rotY": -2.3463,
    "floors": 2,
    "floorLabel": "G + 1 High-Bay Lab (21,329 sq. ft.)",
    "height": 10.4,
    "archPreset": "Laboratory",
    "archType": "sawtooth_workshop",
    "palette": "concreteTeal",
    "footprintShape": "RECT",
    "footprint": [
      [
        -18.0,
        -11.0
      ],
      [
        18.0,
        -11.0
      ],
      [
        18.0,
        11.0
      ],
      [
        -18.0,
        11.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 21329,
    "notes": "Wide industrial academic reaction-floor & structural testing laboratory",
    "glb": "/models/buildings/structural-testing-lab.glb"
  },
  {
    "id": "university-building",
    "name": "University Administrative Building (UB)",
    "shortName": "University Building (G+15)",
    "zone": "Annexure II",
    "category": "Landmarks",
    "lat": 12.823722,
    "lon": 80.041808,
    "x": -179.1,
    "z": -9.7,
    "width": 70.0,
    "depth": 38.0,
    "rotY": -0.1225,
    "floors": 16,
    "floorLabel": "G + 15 (466,419 sq. ft.)",
    "height": 58.5,
    "archPreset": "Tall academic tower",
    "archType": "university_building",
    "palette": "ubFacade",
    "footprintShape": "H",
    "footprint": [
      [
        -35.0,
        -19.0
      ],
      [
        -15.4,
        -19.0
      ],
      [
        -15.4,
        -6.84
      ],
      [
        15.4,
        -6.84
      ],
      [
        15.4,
        -19.0
      ],
      [
        35.0,
        -19.0
      ],
      [
        35.0,
        19.0
      ],
      [
        15.4,
        19.0
      ],
      [
        15.4,
        6.84
      ],
      [
        -15.4,
        6.84
      ],
      [
        -15.4,
        19.0
      ],
      [
        -35.0,
        19.0
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": 466419,
    "notes": "Verified Plus Code R2FR+CRC; monumental G+15 stepped multi-wing tower with Ground/5F/8F food outlets",
    "glb": "/models/buildings/university-building.glb"
  },
  {
    "id": "central-library",
    "name": "SRM Central Library",
    "shortName": "SRM Library (G+3)",
    "zone": "Annexure II",
    "category": "Landmarks",
    "lat": 12.823462,
    "lon": 80.042862,
    "x": -96.8,
    "z": 11.0,
    "width": 34.0,
    "depth": 25.0,
    "rotY": -0.1225,
    "floors": 4,
    "floorLabel": "G + 3 Standalone Central Library",
    "height": 16.8,
    "archPreset": "Academic block",
    "archType": "central_library",
    "palette": "libraryGlass",
    "footprintShape": "T",
    "footprint": [
      [
        -17.0,
        -12.5
      ],
      [
        17.0,
        -12.5
      ],
      [
        17.0,
        -1.0
      ],
      [
        7.14,
        -1.0
      ],
      [
        7.14,
        12.5
      ],
      [
        -7.14,
        12.5
      ],
      [
        -7.14,
        -1.0
      ],
      [
        -17.0,
        -1.0
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Verified Plus Code R2FR+CXX; standalone library a short walk (~65m) ESE of University Building",
    "glb": "/models/buildings/central-library.glb"
  },
  {
    "id": "chemical-block-annex2",
    "name": "Chemical Block (Annexure II)",
    "shortName": "Chemical Block (G+2)",
    "zone": "Annexure II",
    "category": "Academic Buildings",
    "lat": 12.824044,
    "lon": 80.040765,
    "x": -260.6,
    "z": -35.4,
    "width": 28.0,
    "depth": 18.0,
    "rotY": 0.8902,
    "floors": 3,
    "floorLabel": "G + 2 (17,252 sq. ft.)",
    "height": 11.6,
    "archPreset": "Laboratory",
    "archType": "academic_verandah",
    "palette": "sandTerracotta",
    "footprintShape": "L",
    "footprint": [
      [
        -14.0,
        -9.0
      ],
      [
        14.0,
        -9.0
      ],
      [
        14.0,
        -0.36
      ],
      [
        -1.68,
        -0.36
      ],
      [
        -1.68,
        9.0
      ],
      [
        -14.0,
        9.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 17252,
    "notes": "Official schedule Annexure-II: G+2, 17,252.20 sq. ft.",
    "glb": "/models/buildings/chemical-block-annex2.glb"
  },
  {
    "id": "fab-lab",
    "name": "SRM Fab Lab (Rapid Prototyping Center)",
    "shortName": "Fab Lab",
    "zone": "Annexure II",
    "category": "Academic Buildings",
    "lat": 12.823076,
    "lon": 80.041024,
    "x": -240.4,
    "z": 41.7,
    "width": 22.0,
    "depth": 14.0,
    "rotY": 3.0191,
    "floors": 2,
    "floorLabel": "G + 1 DEI Maker Lab",
    "height": 8.2,
    "archPreset": "Laboratory",
    "archType": "modern_lab",
    "palette": "tealWhite",
    "footprintShape": "RECT",
    "footprint": [
      [
        -11.0,
        -7.0
      ],
      [
        11.0,
        -7.0
      ],
      [
        11.0,
        7.0
      ],
      [
        -11.0,
        7.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/fab-lab.glb"
  },
  {
    "id": "siic-incubation",
    "name": "SRM Innovation and Incubation Centre (SIIC)",
    "shortName": "SIIC Incubation Centre",
    "zone": "Annexure II",
    "category": "Academic Buildings",
    "lat": 12.822988,
    "lon": 80.041652,
    "x": -191.3,
    "z": 48.7,
    "width": 25.0,
    "depth": 16.0,
    "rotY": 3.0191,
    "floors": 4,
    "floorLabel": "G + 3 Startup & Research Facility",
    "height": 15.0,
    "archPreset": "Research building",
    "archType": "glass_office",
    "palette": "cyanWhite",
    "footprintShape": "L",
    "footprint": [
      [
        -12.5,
        -8.0
      ],
      [
        12.5,
        -8.0
      ],
      [
        12.5,
        -0.32
      ],
      [
        -1.5,
        -0.32
      ],
      [
        -1.5,
        8.0
      ],
      [
        -12.5,
        8.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/siic-incubation.glb"
  },
  {
    "id": "bank-atm-arcade",
    "name": "SBI / City Union Bank & Campus ATMs",
    "shortName": "Bank & ATMs",
    "zone": "Annexure II",
    "category": "Facilities",
    "lat": 12.822966,
    "lon": 80.042225,
    "x": -146.5,
    "z": 50.5,
    "width": 14.0,
    "depth": 9.5,
    "rotY": 3.0191,
    "floors": 2,
    "floorLabel": "G + 1 Bank Branch & ATM Lobby",
    "height": 7.2,
    "archPreset": "Small administrative facility",
    "archType": "retail_strip",
    "palette": "blueCream",
    "footprintShape": "RECT",
    "footprint": [
      [
        -7.0,
        -4.75
      ],
      [
        7.0,
        -4.75
      ],
      [
        7.0,
        4.75
      ],
      [
        -7.0,
        4.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Compact standalone bank & ATM facility near UB / Central Library",
    "glb": "/models/buildings/bank-atm-arcade.glb"
  },
  {
    "id": "campus-post-office",
    "name": "SRM Campus Post Office",
    "shortName": "Post Office",
    "zone": "Annexure II",
    "category": "Facilities",
    "lat": 12.822927,
    "lon": 80.042603,
    "x": -117.0,
    "z": 53.6,
    "width": 10.5,
    "depth": 8.5,
    "rotY": 3.0191,
    "floors": 1,
    "floorLabel": "Ground India Post Branch",
    "height": 4.4,
    "archPreset": "Small administrative facility",
    "archType": "pavilion_small",
    "palette": "terracottaCream",
    "footprintShape": "RECT",
    "footprint": [
      [
        -5.25,
        -4.25
      ],
      [
        5.25,
        -4.25
      ],
      [
        5.25,
        4.25
      ],
      [
        -5.25,
        4.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Compact standalone India Post facility",
    "glb": "/models/buildings/campus-post-office.glb"
  },
  {
    "id": "campus-stores",
    "name": "Campus Bookshop, Stationery & Xerox Stores",
    "shortName": "Campus Stores",
    "zone": "Annexure II",
    "category": "Facilities",
    "lat": 12.822878,
    "lon": 80.042981,
    "x": -87.5,
    "z": 57.5,
    "width": 13.5,
    "depth": 9.0,
    "rotY": 3.0191,
    "floors": 1,
    "floorLabel": "Ground Student Retail Shops",
    "height": 4.6,
    "archPreset": "Small administrative facility",
    "archType": "retail_strip",
    "palette": "ochre",
    "footprintShape": "RECT",
    "footprint": [
      [
        -6.75,
        -4.5
      ],
      [
        6.75,
        -4.5
      ],
      [
        6.75,
        4.5
      ],
      [
        -6.75,
        4.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Partially verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/campus-stores.glb"
  },
  {
    "id": "clock-tower",
    "name": "SRM Clock Tower",
    "shortName": "Clock Tower",
    "zone": "Annexure II",
    "category": "Landmarks",
    "lat": 12.823,
    "lon": 80.0437,
    "x": -31.3,
    "z": 47.8,
    "width": 13.0,
    "depth": 13.0,
    "rotY": 0.0,
    "floors": 1,
    "floorLabel": "18m Four-Face Monumental Spire",
    "height": 18.2,
    "archPreset": "Small administrative facility",
    "archType": "clock_tower",
    "palette": "clockCream",
    "footprintShape": "OCT",
    "footprint": [
      [
        6.01,
        2.49
      ],
      [
        2.49,
        6.01
      ],
      [
        -2.49,
        6.01
      ],
      [
        -6.01,
        2.49
      ],
      [
        -6.01,
        -2.49
      ],
      [
        -2.49,
        -6.01
      ],
      [
        2.49,
        -6.01
      ],
      [
        6.01,
        -2.49
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Verified Plus Code R2FV+5WG central roundabout monument",
    "glb": "/models/buildings/clock-tower.glb"
  },
  {
    "id": "java-food-court",
    "name": "Java Green Food Court",
    "shortName": "Java Food Court",
    "zone": "Annexure II",
    "category": "Food & Cafeterias",
    "lat": 12.823555,
    "lon": 80.044361,
    "x": 20.4,
    "z": 3.6,
    "width": 36.0,
    "depth": 24.0,
    "rotY": 0.3272,
    "floors": 1,
    "floorLabel": "Multi-Stall Open-Air Food Court Complex",
    "height": 6.4,
    "archPreset": "Cafeteria",
    "archType": "java_food_court",
    "palette": "javaGreen",
    "footprintShape": "U",
    "footprint": [
      [
        -18.0,
        -12.0
      ],
      [
        18.0,
        -12.0
      ],
      [
        18.0,
        12.0
      ],
      [
        7.92,
        12.0
      ],
      [
        7.92,
        -0.48
      ],
      [
        -7.92,
        -0.48
      ],
      [
        -7.92,
        12.0
      ],
      [
        -18.0,
        12.0
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Positioned near Clock Tower; multi-stall food-court complex with open seating courtyard",
    "glb": "/models/buildings/java-food-court.glb"
  },
  {
    "id": "vendhar-square",
    "name": "Vendhar Square Food & Commercial Plaza",
    "shortName": "Vendhar Square",
    "zone": "Annexure II",
    "category": "Food & Cafeterias",
    "lat": 12.823035,
    "lon": 80.044792,
    "x": 54.1,
    "z": 45.0,
    "width": 35.0,
    "depth": 23.0,
    "rotY": -2.8144,
    "floors": 2,
    "floorLabel": "Open Courtyard Food Outlets & Seating",
    "height": 7.8,
    "archPreset": "Cafeteria",
    "archType": "vendhar_square",
    "palette": "terracottaCream",
    "footprintShape": "U",
    "footprint": [
      [
        -17.5,
        -11.5
      ],
      [
        17.5,
        -11.5
      ],
      [
        17.5,
        11.5
      ],
      [
        7.7,
        11.5
      ],
      [
        7.7,
        -0.46
      ],
      [
        -7.7,
        -0.46
      ],
      [
        -7.7,
        11.5
      ],
      [
        -17.5,
        11.5
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Verified Plus Code R2FW+83 separate food & hangout plaza",
    "glb": "/models/buildings/vendhar-square.glb"
  },
  {
    "id": "basic-engineering-lab",
    "name": "Basic Engineering Lab (BEL Block)",
    "shortName": "Basic Engineering Lab (G+5)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.824766,
    "lon": 80.042083,
    "x": -157.6,
    "z": -92.9,
    "width": 42.0,
    "depth": 25.0,
    "rotY": -2.2295,
    "floors": 6,
    "floorLabel": "G + 5 (80,842 sq. ft.)",
    "height": 22.4,
    "archPreset": "Laboratory",
    "archType": "courtyard_academic",
    "palette": "sandBlue",
    "footprintShape": "U",
    "footprint": [
      [
        -21.0,
        -12.5
      ],
      [
        21.0,
        -12.5
      ],
      [
        21.0,
        12.5
      ],
      [
        9.24,
        12.5
      ],
      [
        9.24,
        -0.5
      ],
      [
        -9.24,
        -0.5
      ],
      [
        -9.24,
        12.5
      ],
      [
        -21.0,
        12.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 80842,
    "notes": "Official Annexure-I schedule: G+5, 80,842.22 sq. ft.",
    "glb": "/models/buildings/basic-engineering-lab.glb"
  },
  {
    "id": "mba-block",
    "name": "School of Management (MBA Block)",
    "shortName": "MBA Block (G+4)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.825564,
    "lon": 80.042713,
    "x": -108.4,
    "z": -156.4,
    "width": 40.0,
    "depth": 25.0,
    "rotY": -2.2295,
    "floors": 5,
    "floorLabel": "G + 4 (66,933 sq. ft.)",
    "height": 18.8,
    "archPreset": "Academic block",
    "archType": "glass_office",
    "palette": "creamGold",
    "footprintShape": "L",
    "footprint": [
      [
        -20.0,
        -12.5
      ],
      [
        20.0,
        -12.5
      ],
      [
        20.0,
        -0.5
      ],
      [
        -2.4,
        -0.5
      ],
      [
        -2.4,
        12.5
      ],
      [
        -20.0,
        12.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 66933,
    "notes": "Official Annexure-I schedule: G+4, 66,933.34 sq. ft.",
    "glb": "/models/buildings/mba-block.glb"
  },
  {
    "id": "architecture-block",
    "name": "School of Architecture (B.Arch Main Studio)",
    "shortName": "B.Arch Block (G+5)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.826517,
    "lon": 80.043255,
    "x": -66.0,
    "z": -232.3,
    "width": 24.0,
    "depth": 16.0,
    "rotY": 0.0531,
    "floors": 6,
    "floorLabel": "G + 5 (23,788 sq. ft.)",
    "height": 22.0,
    "archPreset": "Academic block",
    "archType": "arch_studio",
    "palette": "brickConcrete",
    "footprintShape": "L",
    "footprint": [
      [
        -12.0,
        -8.0
      ],
      [
        12.0,
        -8.0
      ],
      [
        12.0,
        -0.32
      ],
      [
        -1.44,
        -0.32
      ],
      [
        -1.44,
        8.0
      ],
      [
        -12.0,
        8.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 23788,
    "notes": "Official Annexure-I schedule: separate B.Arch building (G+5, 23,787.62 sq. ft.)",
    "glb": "/models/buildings/architecture-block.glb"
  },
  {
    "id": "barch-a-block",
    "name": "B.Arch 'A' Design Studio Block",
    "shortName": "B.Arch A Block (G+5)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.826543,
    "lon": 80.043825,
    "x": -21.5,
    "z": -234.4,
    "width": 22.0,
    "depth": 15.5,
    "rotY": 0.0531,
    "floors": 6,
    "floorLabel": "G + 5 (20,726 sq. ft.)",
    "height": 21.8,
    "archPreset": "Academic block",
    "archType": "arch_studio",
    "palette": "terracottaCream",
    "footprintShape": "RECT",
    "footprint": [
      [
        -11.0,
        -7.75
      ],
      [
        11.0,
        -7.75
      ],
      [
        11.0,
        7.75
      ],
      [
        -11.0,
        7.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 20726,
    "notes": "Official Annexure-I schedule: separate Architecture Block - A (G+5, 20,726 sq. ft.)",
    "glb": "/models/buildings/barch-a-block.glb"
  },
  {
    "id": "barch-b-block",
    "name": "B.Arch 'B' Studio Block",
    "shortName": "B.Arch B Block (G+4)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.826585,
    "lon": 80.044394,
    "x": 23.0,
    "z": -237.8,
    "width": 25.0,
    "depth": 17.5,
    "rotY": 0.0531,
    "floors": 5,
    "floorLabel": "G + 4 (24,364 sq. ft.)",
    "height": 18.4,
    "archPreset": "Academic block",
    "archType": "arch_studio",
    "palette": "brickConcrete",
    "footprintShape": "L",
    "footprint": [
      [
        -12.5,
        -8.75
      ],
      [
        12.5,
        -8.75
      ],
      [
        12.5,
        -0.35
      ],
      [
        -1.5,
        -0.35
      ],
      [
        -1.5,
        8.75
      ],
      [
        -12.5,
        8.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 24364,
    "notes": "Official Annexure-I schedule: separate Architecture Block - B (G+4, 24,364 sq. ft.)",
    "glb": "/models/buildings/barch-b-block.glb"
  },
  {
    "id": "bioengineering-block",
    "name": "Biotechnology / Bioengineering Block",
    "shortName": "Biotechnology Block (G+6)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.824906,
    "lon": 80.043893,
    "x": -16.2,
    "z": -104.0,
    "width": 45.0,
    "depth": 26.0,
    "rotY": 1.2193,
    "floors": 7,
    "floorLabel": "G + 6 (120,554 sq. ft.)",
    "height": 26.2,
    "archPreset": "Laboratory",
    "archType": "stepped_fins",
    "palette": "tealWhite",
    "footprintShape": "H",
    "footprint": [
      [
        -22.5,
        -13.0
      ],
      [
        -9.9,
        -13.0
      ],
      [
        -9.9,
        -4.68
      ],
      [
        9.9,
        -4.68
      ],
      [
        9.9,
        -13.0
      ],
      [
        22.5,
        -13.0
      ],
      [
        22.5,
        13.0
      ],
      [
        9.9,
        13.0
      ],
      [
        9.9,
        4.68
      ],
      [
        -9.9,
        4.68
      ],
      [
        -9.9,
        13.0
      ],
      [
        -22.5,
        13.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 120554,
    "notes": "Official Annexure-I schedule: G+6, 120,554 sq. ft. major laboratory complex",
    "glb": "/models/buildings/bioengineering-block.glb"
  },
  {
    "id": "tech-park",
    "name": "SRM Tech Park \u2014 Tech Park I",
    "shortName": "SRM Tech Park I (G+15)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.824718,
    "lon": 80.045183,
    "x": 84.6,
    "z": -89.1,
    "width": 60.0,
    "depth": 36.0,
    "rotY": 3.1007,
    "floors": 16,
    "floorLabel": "G + 15 (271,076 sq. ft.)",
    "height": 59.0,
    "archPreset": "Technology tower",
    "archType": "tech_park_1",
    "palette": "yellowBluePink",
    "footprintShape": "H",
    "footprint": [
      [
        -30.0,
        -18.0
      ],
      [
        -13.2,
        -18.0
      ],
      [
        -13.2,
        -6.48
      ],
      [
        13.2,
        -6.48
      ],
      [
        13.2,
        -18.0
      ],
      [
        30.0,
        -18.0
      ],
      [
        30.0,
        18.0
      ],
      [
        13.2,
        18.0
      ],
      [
        13.2,
        6.48
      ],
      [
        -13.2,
        6.48
      ],
      [
        -13.2,
        18.0
      ],
      [
        -30.0,
        18.0
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": 271076,
    "notes": "Verified 12.82472 N, 80.04500 E; yellow/blue G+15 tower with pink horizontal bands & Ground Tech Park Canteen",
    "glb": "/models/buildings/tech-park.glb"
  },
  {
    "id": "tech-park-2",
    "name": "SRM Tech Park II (Orange Tower)",
    "shortName": "Tech Park II (G+15)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.825479,
    "lon": 80.045165,
    "x": 83.2,
    "z": -149.7,
    "width": 46.0,
    "depth": 30.0,
    "rotY": -0.0409,
    "floors": 16,
    "floorLabel": "G + 15 Separate Technology Tower",
    "height": 57.5,
    "archPreset": "Technology tower",
    "archType": "tech_park_2",
    "palette": "orangeTower",
    "footprintShape": "L",
    "footprint": [
      [
        -23.0,
        -15.0
      ],
      [
        23.0,
        -15.0
      ],
      [
        23.0,
        -0.6
      ],
      [
        -2.76,
        -0.6
      ],
      [
        -2.76,
        15.0
      ],
      [
        -23.0,
        15.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Separate orange-toned G+15 technology/academic tower beside Tech Park I",
    "glb": "/models/buildings/tech-park-2.glb"
  },
  {
    "id": "tp-ganesan-auditorium",
    "name": "Dr. T. P. Ganesan Auditorium",
    "shortName": "TP Ganesan Auditorium",
    "zone": "Annexure I",
    "category": "Landmarks",
    "lat": 12.824375,
    "lon": 80.046951,
    "x": 222.8,
    "z": -61.7,
    "width": 56.0,
    "depth": 44.0,
    "rotY": -2.167,
    "floors": 3,
    "floorLabel": "G + 2 (3,000+ Hall, Ramps & Mini Halls)",
    "height": 20.5,
    "archPreset": "Auditorium",
    "archType": "auditorium",
    "palette": "audiCream",
    "footprintShape": "TRAP",
    "footprint": [
      [
        -28.0,
        -22.0
      ],
      [
        28.0,
        -22.0
      ],
      [
        22.96,
        22.0
      ],
      [
        -22.96,
        22.0
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Verified Plus Code R2FW+WM3; wide horizontal auditorium, front ramps & twin mini halls beneath ramps",
    "glb": "/models/buildings/tp-ganesan-auditorium.glb"
  },
  {
    "id": "raman-research-park",
    "name": "Sir C. V. Raman Research Park",
    "shortName": "C. V. Raman Research Park (G+9)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.826123,
    "lon": 80.046327,
    "x": 174.0,
    "z": -201.0,
    "width": 34.0,
    "depth": 22.0,
    "rotY": -3.0971,
    "floors": 10,
    "floorLabel": "G + 9 (81,727 sq. ft.)",
    "height": 36.5,
    "archPreset": "Research building",
    "archType": "research_tower",
    "palette": "blueSilver",
    "footprintShape": "T",
    "footprint": [
      [
        -17.0,
        -11.0
      ],
      [
        17.0,
        -11.0
      ],
      [
        17.0,
        -0.88
      ],
      [
        7.14,
        -0.88
      ],
      [
        7.14,
        11.0
      ],
      [
        -7.14,
        11.0
      ],
      [
        -7.14,
        -0.88
      ],
      [
        -17.0,
        -0.88
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 81727,
    "notes": "Official Annexure-I schedule: G+9, 81,727 sq. ft. tall research building",
    "glb": "/models/buildings/raman-research-park.glb"
  },
  {
    "id": "chemistry-research",
    "name": "Chemistry Research Building",
    "shortName": "Chemistry Research (Ground)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.826629,
    "lon": 80.045475,
    "x": 107.5,
    "z": -241.3,
    "width": 26.0,
    "depth": 16.5,
    "rotY": 0.0445,
    "floors": 1,
    "floorLabel": "Ground Floor (4,556 sq. ft.)",
    "height": 5.2,
    "archPreset": "Research building",
    "archType": "modern_lab",
    "palette": "creamBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -13.0,
        -8.25
      ],
      [
        13.0,
        -8.25
      ],
      [
        13.0,
        8.25
      ],
      [
        -13.0,
        8.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": 4556,
    "notes": "Official Annexure-I schedule: Ground floor, 4,556 sq. ft. low-rise laboratory",
    "glb": "/models/buildings/chemistry-research.glb"
  },
  {
    "id": "aquatic-complex",
    "name": "Dr. T. R. Paarivendhar Aquatic Complex",
    "shortName": "Aquatic Complex (Pool)",
    "zone": "Main Campus",
    "category": "Sports",
    "lat": 12.823891,
    "lon": 80.045349,
    "x": 97.6,
    "z": -23.2,
    "width": 38.0,
    "depth": 25.0,
    "rotY": 0.3272,
    "floors": 1,
    "floorLabel": "Olympic 8-Lane Swimming Pool & Spectator Deck",
    "height": 7.2,
    "archPreset": "Cafeteria",
    "archType": "aquatic_pool",
    "palette": "cyanWhite",
    "footprintShape": "RECT",
    "footprint": [
      [
        -19.0,
        -12.5
      ],
      [
        19.0,
        -12.5
      ],
      [
        19.0,
        12.5
      ],
      [
        -19.0,
        12.5
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Verified ~12.8239 N, 80.0450-80.0455 E Olympic-standard swimming pool complex",
    "glb": "/models/buildings/aquatic-complex.glb"
  },
  {
    "id": "indoor-game-studio",
    "name": "SRM Indoor Game Studio & Badminton Arena",
    "shortName": "Indoor Game Studio",
    "zone": "Main Campus",
    "category": "Sports",
    "lat": 12.823811,
    "lon": 80.04685,
    "x": 214.9,
    "z": -16.8,
    "width": 26.0,
    "depth": 18.0,
    "rotY": -0.2366,
    "floors": 2,
    "floorLabel": "Indoor Courts & Table Tennis Hall",
    "height": 10.5,
    "archPreset": "Industrial hangar",
    "archType": "barrel_hangar",
    "palette": "creamGold",
    "footprintShape": "RECT",
    "footprint": [
      [
        -13.0,
        -9.0
      ],
      [
        13.0,
        -9.0
      ],
      [
        13.0,
        9.0
      ],
      [
        -13.0,
        9.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Partially verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/indoor-game-studio.glb"
  },
  {
    "id": "campus-gymnasium",
    "name": "SRM Central Student Gymnasium",
    "shortName": "Campus Gymnasium",
    "zone": "Main Campus",
    "category": "Sports",
    "lat": 12.823673,
    "lon": 80.047299,
    "x": 250.0,
    "z": -5.8,
    "width": 20.0,
    "depth": 14.0,
    "rotY": -0.2366,
    "floors": 2,
    "floorLabel": "G + 1 Strength & Conditioning Gym",
    "height": 8.0,
    "archPreset": "Small administrative facility",
    "archType": "modern_lab",
    "palette": "sandBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -10.0,
        -7.0
      ],
      [
        10.0,
        -7.0
      ],
      [
        10.0,
        7.0
      ],
      [
        -10.0,
        7.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Partially verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/campus-gymnasium.glb"
  },
  {
    "id": "director-sports",
    "name": "Directorate of Sports Building",
    "shortName": "Director Sports",
    "zone": "Main Campus",
    "category": "Sports",
    "lat": 12.823567,
    "lon": 80.047675,
    "x": 279.4,
    "z": 2.6,
    "width": 17.0,
    "depth": 11.5,
    "rotY": -0.2366,
    "floors": 2,
    "floorLabel": "G + 1 Sports Administration",
    "height": 8.2,
    "archPreset": "Small administrative facility",
    "archType": "glass_office",
    "palette": "creamBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -8.5,
        -5.75
      ],
      [
        8.5,
        -5.75
      ],
      [
        8.5,
        5.75
      ],
      [
        -8.5,
        5.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Partially verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/director-sports.glb"
  },
  {
    "id": "sports-ground",
    "name": "SRM Sports Ground Pavilion & Covered Bleachers",
    "shortName": "Sports Ground Pavilion",
    "zone": "Main Campus",
    "category": "Sports",
    "lat": 12.822364,
    "lon": 80.046363,
    "x": 176.9,
    "z": 98.5,
    "width": 34.0,
    "depth": 11.0,
    "rotY": -0.2608,
    "floors": 1,
    "floorLabel": "Athletics & Football Field Grandstand",
    "height": 8.8,
    "archPreset": "Small administrative facility",
    "archType": "sports_pavilion",
    "palette": "park",
    "footprintShape": "RECT",
    "footprint": [
      [
        -17.0,
        -5.5
      ],
      [
        17.0,
        -5.5
      ],
      [
        17.0,
        5.5
      ],
      [
        -17.0,
        5.5
      ]
    ],
    "enterable": true,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Perimeter pavilion overlooking the open Sports Ground field",
    "glb": "/models/buildings/sports-ground.glb"
  },
  {
    "id": "dental-college",
    "name": "SRM Kattankulathur Dental College & Hospital",
    "shortName": "Dental College & Hospital",
    "zone": "Medical & Facilities",
    "category": "Academic Buildings",
    "lat": 12.822627,
    "lon": 80.048099,
    "x": 312.5,
    "z": 77.5,
    "width": 44.0,
    "depth": 25.0,
    "rotY": -1.7014,
    "floors": 5,
    "floorLabel": "G + 4 Dental College & Clinics",
    "height": 19.2,
    "archPreset": "Academic block",
    "archType": "hospital_wing",
    "palette": "blueCream",
    "footprintShape": "L",
    "footprint": [
      [
        -22.0,
        -12.5
      ],
      [
        22.0,
        -12.5
      ],
      [
        22.0,
        -0.5
      ],
      [
        -2.64,
        -0.5
      ],
      [
        -2.64,
        12.5
      ],
      [
        -22.0,
        12.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/dental-college.glb"
  },
  {
    "id": "srm-global-hospitals",
    "name": "SRM Global Hospitals (Super Specialty)",
    "shortName": "SRM Global Hospitals",
    "zone": "Medical & Facilities",
    "category": "Facilities",
    "lat": 12.821373,
    "lon": 80.048092,
    "x": 312.0,
    "z": 177.4,
    "width": 52.0,
    "depth": 30.0,
    "rotY": -1.4243,
    "floors": 8,
    "floorLabel": "G + 7 Super-Specialty Hospital Complex",
    "height": 30.0,
    "archPreset": "Research building",
    "archType": "hospital_wing",
    "palette": "cyanWhite",
    "footprintShape": "H",
    "footprint": [
      [
        -26.0,
        -15.0
      ],
      [
        -11.44,
        -15.0
      ],
      [
        -11.44,
        -5.4
      ],
      [
        11.44,
        -5.4
      ],
      [
        11.44,
        -15.0
      ],
      [
        26.0,
        -15.0
      ],
      [
        26.0,
        15.0
      ],
      [
        11.44,
        15.0
      ],
      [
        11.44,
        5.4
      ],
      [
        -11.44,
        5.4
      ],
      [
        -11.44,
        15.0
      ],
      [
        -26.0,
        15.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Major super-specialty hospital complex on Mahatma Gandhi Road eastern medical tract",
    "glb": "/models/buildings/srm-global-hospitals.glb"
  },
  {
    "id": "medical-college-hospital",
    "name": "SRM Medical College Hospital & Research Centre",
    "shortName": "Medical College Hospital",
    "zone": "Medical & Facilities",
    "category": "Facilities",
    "lat": 12.820415,
    "lon": 80.048249,
    "x": 324.2,
    "z": 253.7,
    "width": 56.0,
    "depth": 32.0,
    "rotY": -1.4243,
    "floors": 7,
    "floorLabel": "G + 6 Teaching Hospital Complex",
    "height": 26.5,
    "archPreset": "Research building",
    "archType": "hospital_wing",
    "palette": "hospitalWhite",
    "footprintShape": "H",
    "footprint": [
      [
        -28.0,
        -16.0
      ],
      [
        -12.32,
        -16.0
      ],
      [
        -12.32,
        -5.76
      ],
      [
        12.32,
        -5.76
      ],
      [
        12.32,
        -16.0
      ],
      [
        28.0,
        -16.0
      ],
      [
        28.0,
        16.0
      ],
      [
        12.32,
        16.0
      ],
      [
        12.32,
        5.76
      ],
      [
        -12.32,
        5.76
      ],
      [
        -12.32,
        16.0
      ],
      [
        -28.0,
        16.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Verified Plus Code R2CX+777 on southeastern healthcare campus",
    "glb": "/models/buildings/medical-college-hospital.glb"
  },
  {
    "id": "transport-service-station",
    "name": "SRM Transport Service Station & Bus Depot",
    "shortName": "Transport Service Station",
    "zone": "Medical & Facilities",
    "category": "Transport",
    "lat": 12.820257,
    "lon": 80.047581,
    "x": 272.0,
    "z": 266.3,
    "width": 34.0,
    "depth": 20.0,
    "rotY": 1.7173,
    "floors": 1,
    "floorLabel": "University Fleet Maintenance Bay",
    "height": 7.4,
    "archPreset": "Industrial hangar",
    "archType": "sawtooth_workshop",
    "palette": "transit",
    "footprintShape": "RECT",
    "footprint": [
      [
        -17.0,
        -10.0
      ],
      [
        17.0,
        -10.0
      ],
      [
        17.0,
        10.0
      ],
      [
        -17.0,
        10.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Partially verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/transport-service-station.glb"
  },
  {
    "id": "campus-mosque",
    "name": "Campus Masjid & Prayer Hall",
    "shortName": "Mosque & Prayer Hall",
    "zone": "Medical & Facilities",
    "category": "Facilities",
    "lat": 12.822212,
    "lon": 80.047042,
    "x": 229.9,
    "z": 110.6,
    "width": 15.0,
    "depth": 14.0,
    "rotY": -0.2608,
    "floors": 1,
    "floorLabel": "Domed Prayer Hall & Minaret",
    "height": 12.0,
    "archPreset": "Small administrative facility",
    "archType": "mosque_dome",
    "palette": "offwhiteGreen",
    "footprintShape": "RECT",
    "footprint": [
      [
        -7.5,
        -7.0
      ],
      [
        7.5,
        -7.0
      ],
      [
        7.5,
        7.0
      ],
      [
        -7.5,
        7.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Approximate",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/campus-mosque.glb"
  },
  {
    "id": "campus-church",
    "name": "Campus Chapel & Christian Prayer Hall",
    "shortName": "Church",
    "zone": "Medical & Facilities",
    "category": "Facilities",
    "lat": 12.821787,
    "lon": 80.046656,
    "x": 199.8,
    "z": 144.4,
    "width": 15.0,
    "depth": 17.0,
    "rotY": 2.8808,
    "floors": 1,
    "floorLabel": "Gabled Chapel & Steeple",
    "height": 12.5,
    "archPreset": "Small administrative facility",
    "archType": "church_steeple",
    "palette": "creamGold",
    "footprintShape": "T",
    "footprint": [
      [
        -7.5,
        -8.5
      ],
      [
        7.5,
        -8.5
      ],
      [
        7.5,
        -0.68
      ],
      [
        3.15,
        -0.68
      ],
      [
        3.15,
        8.5
      ],
      [
        -3.15,
        8.5
      ],
      [
        -3.15,
        -0.68
      ],
      [
        -7.5,
        -0.68
      ]
    ],
    "enterable": false,
    "verificationStatus": "Approximate",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/campus-church.glb"
  },
  {
    "id": "paari-hostel",
    "name": "Paari Men's Hostel (G-Block)",
    "shortName": "Paari Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.819038,
    "lon": 80.039931,
    "x": -325.8,
    "z": 363.4,
    "width": 30.0,
    "depth": 16.5,
    "rotY": -3.0715,
    "floors": 10,
    "floorLabel": "G + 9 Men's Hostel",
    "height": 34.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "ochre",
    "footprintShape": "L",
    "footprint": [
      [
        -15.0,
        -8.25
      ],
      [
        15.0,
        -8.25
      ],
      [
        15.0,
        -0.33
      ],
      [
        -1.8,
        -0.33
      ],
      [
        -1.8,
        8.25
      ],
      [
        -15.0,
        8.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Situated near Arch Gate / western entrance side",
    "glb": "/models/buildings/paari-hostel.glb"
  },
  {
    "id": "kaari-hostel",
    "name": "Kaari Men's Hostel",
    "shortName": "Kaari Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.81909,
    "lon": 80.040685,
    "x": -266.9,
    "z": 359.2,
    "width": 30.0,
    "depth": 16.5,
    "rotY": -3.0715,
    "floors": 10,
    "floorLabel": "G + 9 Men's Hostel",
    "height": 34.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "sandTerracotta",
    "footprintShape": "RECT",
    "footprint": [
      [
        -15.0,
        -8.25
      ],
      [
        15.0,
        -8.25
      ],
      [
        15.0,
        8.25
      ],
      [
        -15.0,
        8.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/kaari-hostel.glb"
  },
  {
    "id": "oori-hostel",
    "name": "Oori Men's Hostel",
    "shortName": "Oori Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.819141,
    "lon": 80.041439,
    "x": -208.0,
    "z": 355.2,
    "width": 30.0,
    "depth": 16.5,
    "rotY": -3.0715,
    "floors": 10,
    "floorLabel": "G + 9 AC Men's Hostel",
    "height": 34.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "ochre",
    "footprintShape": "L",
    "footprint": [
      [
        -15.0,
        -8.25
      ],
      [
        15.0,
        -8.25
      ],
      [
        15.0,
        -0.33
      ],
      [
        -1.8,
        -0.33
      ],
      [
        -1.8,
        8.25
      ],
      [
        -15.0,
        8.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/oori-hostel.glb"
  },
  {
    "id": "adhiyaman-hostel",
    "name": "Adhiyaman Men's Hostel",
    "shortName": "Adhiyaman Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.819189,
    "lon": 80.042135,
    "x": -153.6,
    "z": 351.4,
    "width": 30.0,
    "depth": 16.5,
    "rotY": -3.0715,
    "floors": 10,
    "floorLabel": "G + 9 Men's Hostel",
    "height": 34.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "creamBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -15.0,
        -8.25
      ],
      [
        15.0,
        -8.25
      ],
      [
        15.0,
        8.25
      ],
      [
        -15.0,
        8.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/adhiyaman-hostel.glb"
  },
  {
    "id": "west-hostel-mess",
    "name": "Annapoorna West Men's Hostel Mess",
    "shortName": "West Hostel Mess",
    "zone": "Hostels",
    "category": "Food & Cafeterias",
    "lat": 12.819593,
    "lon": 80.040999,
    "x": -242.3,
    "z": 319.2,
    "width": 28.0,
    "depth": 15.0,
    "rotY": 0.0701,
    "floors": 2,
    "floorLabel": "G + 1 Central Hostel Dining Hall",
    "height": 8.4,
    "archPreset": "Cafeteria",
    "archType": "mess_hall",
    "palette": "terracottaCream",
    "footprintShape": "RECT",
    "footprint": [
      [
        -14.0,
        -7.5
      ],
      [
        14.0,
        -7.5
      ],
      [
        14.0,
        7.5
      ],
      [
        -14.0,
        7.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/west-hostel-mess.glb"
  },
  {
    "id": "meenakshi-hostel",
    "name": "Meenakshi Women's Hostel",
    "shortName": "Meenakshi Hostel (G+4)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.819461,
    "lon": 80.04347,
    "x": -49.2,
    "z": 329.7,
    "width": 27.0,
    "depth": 15.5,
    "rotY": -3.0433,
    "floors": 5,
    "floorLabel": "G + 4 Women's Hostel",
    "height": 17.8,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "pinkWhite",
    "footprintShape": "U",
    "footprint": [
      [
        -13.5,
        -7.75
      ],
      [
        13.5,
        -7.75
      ],
      [
        13.5,
        7.75
      ],
      [
        5.94,
        7.75
      ],
      [
        5.94,
        -0.31
      ],
      [
        -5.94,
        -0.31
      ],
      [
        -5.94,
        7.75
      ],
      [
        -13.5,
        7.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Verified Plus Code R2CR women's residential zone south of Main Block/UB",
    "glb": "/models/buildings/meenakshi-hostel.glb"
  },
  {
    "id": "manoranjitham-hostel",
    "name": "Manoranjitham Hostel (K-Block)",
    "shortName": "Manoranjitham Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.819533,
    "lon": 80.044276,
    "x": 13.8,
    "z": 324.0,
    "width": 28.0,
    "depth": 16.5,
    "rotY": -3.0433,
    "floors": 10,
    "floorLabel": "G + 9 Hostel",
    "height": 34.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "ochre",
    "footprintShape": "L",
    "footprint": [
      [
        -14.0,
        -8.25
      ],
      [
        14.0,
        -8.25
      ],
      [
        14.0,
        -0.33
      ],
      [
        -1.68,
        -0.33
      ],
      [
        -1.68,
        8.25
      ],
      [
        -14.0,
        8.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/manoranjitham-hostel.glb"
  },
  {
    "id": "kalpana-chawla-hostel",
    "name": "Kalpana Chawla AC Women's Hostel",
    "shortName": "Kalpana Chawla Hostel (G+5)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.819617,
    "lon": 80.045082,
    "x": 76.7,
    "z": 317.3,
    "width": 27.0,
    "depth": 15.5,
    "rotY": -3.0433,
    "floors": 6,
    "floorLabel": "G + 5 AC Women's Hostel",
    "height": 21.0,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "blueCream",
    "footprintShape": "RECT",
    "footprint": [
      [
        -13.5,
        -7.75
      ],
      [
        13.5,
        -7.75
      ],
      [
        13.5,
        7.75
      ],
      [
        -13.5,
        7.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/kalpana-chawla-hostel.glb"
  },
  {
    "id": "senbagam-hostel",
    "name": "Senbagam Women's Hostel",
    "shortName": "Senbagam Hostel (G+5)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.819689,
    "lon": 80.045826,
    "x": 134.9,
    "z": 311.5,
    "width": 26.0,
    "depth": 15.5,
    "rotY": -3.0433,
    "floors": 6,
    "floorLabel": "G + 5 Women's Hostel",
    "height": 21.0,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "pinkWhite",
    "footprintShape": "RECT",
    "footprint": [
      [
        -13.0,
        -7.75
      ],
      [
        13.0,
        -7.75
      ],
      [
        13.0,
        7.75
      ],
      [
        -13.0,
        7.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/senbagam-hostel.glb"
  },
  {
    "id": "mullai-hostel",
    "name": "Mullai Women's Hostel",
    "shortName": "Mullai Hostel (G+6)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.819957,
    "lon": 80.04367,
    "x": -33.6,
    "z": 290.2,
    "width": 25.0,
    "depth": 15.0,
    "rotY": 0.0983,
    "floors": 7,
    "floorLabel": "G + 6 Women's Hostel",
    "height": 24.2,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "sandTerracotta",
    "footprintShape": "L",
    "footprint": [
      [
        -12.5,
        -7.5
      ],
      [
        12.5,
        -7.5
      ],
      [
        12.5,
        -0.3
      ],
      [
        -1.5,
        -0.3
      ],
      [
        -1.5,
        7.5
      ],
      [
        -12.5,
        7.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/mullai-hostel.glb"
  },
  {
    "id": "thamarai-hostel",
    "name": "Thamarai Women's Hostel",
    "shortName": "Thamarai Hostel (G+6)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.820029,
    "lon": 80.044414,
    "x": 24.5,
    "z": 284.4,
    "width": 25.0,
    "depth": 15.0,
    "rotY": 0.0983,
    "floors": 7,
    "floorLabel": "G + 6 Women's Hostel",
    "height": 24.2,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "pinkWhite",
    "footprintShape": "RECT",
    "footprint": [
      [
        -12.5,
        -7.5
      ],
      [
        12.5,
        -7.5
      ],
      [
        12.5,
        7.5
      ],
      [
        -12.5,
        7.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/thamarai-hostel.glb"
  },
  {
    "id": "malligai-hostel",
    "name": "Malligai Women's Hostel",
    "shortName": "Malligai Hostel (G+6)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.820101,
    "lon": 80.045158,
    "x": 82.7,
    "z": 278.7,
    "width": 25.0,
    "depth": 15.0,
    "rotY": 0.0983,
    "floors": 7,
    "floorLabel": "G + 6 Women's Hostel",
    "height": 24.2,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "creamGold",
    "footprintShape": "RECT",
    "footprint": [
      [
        -12.5,
        -7.5
      ],
      [
        12.5,
        -7.5
      ],
      [
        12.5,
        7.5
      ],
      [
        -12.5,
        7.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/malligai-hostel.glb"
  },
  {
    "id": "east-hostel-mess",
    "name": "Meenakshi & Women's Hostel Mess",
    "shortName": "Women's Hostel Mess",
    "zone": "Hostels",
    "category": "Food & Cafeterias",
    "lat": 12.820573,
    "lon": 80.045148,
    "x": 81.9,
    "z": 241.1,
    "width": 25.0,
    "depth": 14.5,
    "rotY": 2.3125,
    "floors": 2,
    "floorLabel": "G + 1 Women's Dining Hall",
    "height": 8.4,
    "archPreset": "Cafeteria",
    "archType": "mess_hall",
    "palette": "terracottaCream",
    "footprintShape": "RECT",
    "footprint": [
      [
        -12.5,
        -7.25
      ],
      [
        12.5,
        -7.25
      ],
      [
        12.5,
        7.25
      ],
      [
        -12.5,
        7.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/east-hostel-mess.glb"
  },
  {
    "id": "sannasi-a-hostel",
    "name": "Sannasi Hostel Block A",
    "shortName": "Sannasi A Block (G+5)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.824885,
    "lon": 80.047505,
    "x": 266.1,
    "z": -102.4,
    "width": 27.0,
    "depth": 15.5,
    "rotY": -3.0199,
    "floors": 6,
    "floorLabel": "G + 5 Men's Hostel",
    "height": 21.0,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "sandTerracotta",
    "footprintShape": "L",
    "footprint": [
      [
        -13.5,
        -7.75
      ],
      [
        13.5,
        -7.75
      ],
      [
        13.5,
        -0.31
      ],
      [
        -1.62,
        -0.31
      ],
      [
        -1.62,
        7.75
      ],
      [
        -13.5,
        7.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/sannasi-a-hostel.glb"
  },
  {
    "id": "sannasi-b-hostel",
    "name": "Sannasi Hostel Block B",
    "shortName": "Sannasi B Block (G+5)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.824972,
    "lon": 80.04823,
    "x": 322.8,
    "z": -109.3,
    "width": 27.0,
    "depth": 15.5,
    "rotY": -3.0199,
    "floors": 6,
    "floorLabel": "G + 5 Men's Hostel",
    "height": 21.0,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "ochre",
    "footprintShape": "RECT",
    "footprint": [
      [
        -13.5,
        -7.75
      ],
      [
        13.5,
        -7.75
      ],
      [
        13.5,
        7.75
      ],
      [
        -13.5,
        7.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/sannasi-b-hostel.glb"
  },
  {
    "id": "sannasi-c-hostel",
    "name": "Sannasi Hostel Block C",
    "shortName": "Sannasi C Block (G+5)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.825056,
    "lon": 80.04893,
    "x": 377.5,
    "z": -116.0,
    "width": 27.0,
    "depth": 15.5,
    "rotY": -3.0199,
    "floors": 6,
    "floorLabel": "G + 5 Men's Hostel",
    "height": 21.0,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "sandTerracotta",
    "footprintShape": "L",
    "footprint": [
      [
        -13.5,
        -7.75
      ],
      [
        13.5,
        -7.75
      ],
      [
        13.5,
        -0.31
      ],
      [
        -1.62,
        -0.31
      ],
      [
        -1.62,
        7.75
      ],
      [
        -13.5,
        7.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/sannasi-c-hostel.glb"
  },
  {
    "id": "sannasi-mess",
    "name": "Sannasi Hostel Mess",
    "shortName": "Sannasi Hostel Mess",
    "zone": "Hostels",
    "category": "Food & Cafeterias",
    "lat": 12.823158,
    "lon": 80.048392,
    "x": 335.4,
    "z": 35.2,
    "width": 27.0,
    "depth": 15.5,
    "rotY": -2.9482,
    "floors": 2,
    "floorLabel": "G + 1 Sannasi Dining & Steam Kitchen",
    "height": 8.2,
    "archPreset": "Cafeteria",
    "archType": "mess_hall",
    "palette": "terracottaCream",
    "footprintShape": "RECT",
    "footprint": [
      [
        -13.5,
        -7.75
      ],
      [
        13.5,
        -7.75
      ],
      [
        13.5,
        7.75
      ],
      [
        -13.5,
        7.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/sannasi-mess.glb"
  },
  {
    "id": "began-hostel",
    "name": "Began Men's Hostel",
    "shortName": "Began Hostel (G+4)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.82444,
    "lon": 80.049001,
    "x": 383.0,
    "z": -66.9,
    "width": 26.0,
    "depth": 15.5,
    "rotY": 1.4624,
    "floors": 5,
    "floorLabel": "G + 4 Residential Hostel",
    "height": 17.8,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "creamGold",
    "footprintShape": "RECT",
    "footprint": [
      [
        -13.0,
        -7.75
      ],
      [
        13.0,
        -7.75
      ],
      [
        13.0,
        7.75
      ],
      [
        -13.0,
        7.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Documented G+4 Began Hostel block in inner residential cluster",
    "glb": "/models/buildings/began-hostel.glb"
  },
  {
    "id": "nelson-mandela-hostel",
    "name": "Nelson Mandela AC Men's Hostel",
    "shortName": "Nelson Mandela Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.825404,
    "lon": 80.047668,
    "x": 278.8,
    "z": -143.7,
    "width": 33.0,
    "depth": 17.5,
    "rotY": 0.1217,
    "floors": 10,
    "floorLabel": "G + 9 Premium AC Hostel",
    "height": 34.5,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "blueCream",
    "footprintShape": "U",
    "footprint": [
      [
        -16.5,
        -8.75
      ],
      [
        16.5,
        -8.75
      ],
      [
        16.5,
        8.75
      ],
      [
        7.26,
        8.75
      ],
      [
        7.26,
        -0.35
      ],
      [
        -7.26,
        -0.35
      ],
      [
        -7.26,
        8.75
      ],
      [
        -16.5,
        8.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/nelson-mandela-hostel.glb"
  },
  {
    "id": "kopperundevi-m-block",
    "name": "M Block / Kopperundevi Hostel",
    "shortName": "M Block / Kopperundevi (G+15)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.825537,
    "lon": 80.048616,
    "x": 352.9,
    "z": -154.3,
    "width": 34.0,
    "depth": 19.5,
    "rotY": 0.1217,
    "floors": 16,
    "floorLabel": "G + 15 High-Rise Hostel",
    "height": 55.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "pinkWhite",
    "footprintShape": "H",
    "footprint": [
      [
        -17.0,
        -9.75
      ],
      [
        -7.48,
        -9.75
      ],
      [
        -7.48,
        -3.51
      ],
      [
        7.48,
        -3.51
      ],
      [
        7.48,
        -9.75
      ],
      [
        17.0,
        -9.75
      ],
      [
        17.0,
        9.75
      ],
      [
        7.48,
        9.75
      ],
      [
        7.48,
        3.51
      ],
      [
        -7.48,
        3.51
      ],
      [
        -7.48,
        9.75
      ],
      [
        -17.0,
        9.75
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "Verified G+15 high-rise residential tower",
    "glb": "/models/buildings/kopperundevi-m-block.glb"
  },
  {
    "id": "agasthiyar-hostel",
    "name": "Agasthiyar Men's Hostel",
    "shortName": "Agasthiyar Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.826774,
    "lon": 80.04769,
    "x": 280.6,
    "z": -252.8,
    "width": 29.0,
    "depth": 16.5,
    "rotY": 0.1267,
    "floors": 10,
    "floorLabel": "G + 9 Residential Tower",
    "height": 34.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "creamGold",
    "footprintShape": "RECT",
    "footprint": [
      [
        -14.5,
        -8.25
      ],
      [
        14.5,
        -8.25
      ],
      [
        14.5,
        8.25
      ],
      [
        -14.5,
        8.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/agasthiyar-hostel.glb"
  },
  {
    "id": "esq-a-hostel",
    "name": "ESQ Hostel Block A",
    "shortName": "ESQ Hostel A (G+4)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.82686,
    "lon": 80.04846,
    "x": 340.7,
    "z": -259.7,
    "width": 24.0,
    "depth": 15.0,
    "rotY": 0.1267,
    "floors": 5,
    "floorLabel": "G + 4 Engineering Staff Quarters Hostel",
    "height": 17.5,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "creamBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -12.0,
        -7.5
      ],
      [
        12.0,
        -7.5
      ],
      [
        12.0,
        7.5
      ],
      [
        -12.0,
        7.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Partially verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/esq-a-hostel.glb"
  },
  {
    "id": "esq-b-hostel",
    "name": "ESQ Hostel Block B",
    "shortName": "ESQ Hostel B (G+4)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.826944,
    "lon": 80.049132,
    "x": 393.3,
    "z": -266.4,
    "width": 24.0,
    "depth": 15.0,
    "rotY": 0.1267,
    "floors": 5,
    "floorLabel": "G + 4 Engineering Staff Quarters Hostel",
    "height": 17.5,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "creamBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -12.0,
        -7.5
      ],
      [
        12.0,
        -7.5
      ],
      [
        12.0,
        7.5
      ],
      [
        -12.0,
        7.5
      ]
    ],
    "enterable": false,
    "verificationStatus": "Partially verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/esq-b-hostel.glb"
  },
  {
    "id": "n-block-hostel",
    "name": "N Block Hostel",
    "shortName": "N Block Hostel (G+6)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.826257,
    "lon": 80.049658,
    "x": 434.4,
    "z": -211.6,
    "width": 26.0,
    "depth": 16.0,
    "rotY": -1.6406,
    "floors": 7,
    "floorLabel": "G + 6 Hostel Block",
    "height": 24.0,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "ochre",
    "footprintShape": "RECT",
    "footprint": [
      [
        -13.0,
        -8.0
      ],
      [
        13.0,
        -8.0
      ],
      [
        13.0,
        8.0
      ],
      [
        -13.0,
        8.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Partially verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/n-block-hostel.glb"
  },
  {
    "id": "d-block-hostel",
    "name": "D Block Hostel",
    "shortName": "D Block Hostel (G+6)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.825697,
    "lon": 80.049619,
    "x": 431.3,
    "z": -167.0,
    "width": 26.0,
    "depth": 16.0,
    "rotY": -1.6406,
    "floors": 7,
    "floorLabel": "G + 6 Hostel Block",
    "height": 24.0,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "sandBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -13.0,
        -8.0
      ],
      [
        13.0,
        -8.0
      ],
      [
        13.0,
        8.0
      ],
      [
        -13.0,
        8.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Partially verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/d-block-hostel.glb"
  },
  {
    "id": "campus-laundry",
    "name": "Central Student Laundry Facility",
    "shortName": "Central Laundry",
    "zone": "Hostels",
    "category": "Facilities",
    "lat": 12.823703,
    "lon": 80.048782,
    "x": 365.9,
    "z": -8.2,
    "width": 18.0,
    "depth": 12.0,
    "rotY": 0.1934,
    "floors": 2,
    "floorLabel": "G + 1 Automated Hostel Laundry",
    "height": 7.6,
    "archPreset": "Small administrative facility",
    "archType": "modern_lab",
    "palette": "sandBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -9.0,
        -6.0
      ],
      [
        9.0,
        -6.0
      ],
      [
        9.0,
        6.0
      ],
      [
        -9.0,
        6.0
      ]
    ],
    "enterable": false,
    "verificationStatus": "Partially verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/campus-laundry.glb"
  },
  {
    "id": "nri-premium-hostel",
    "name": "NRI Premium International Hostel",
    "shortName": "NRI Premium Hostel (G+8)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.82478,
    "lon": 80.049567,
    "x": 427.3,
    "z": -94.0,
    "width": 33.0,
    "depth": 18.5,
    "rotY": -1.6792,
    "floors": 9,
    "floorLabel": "G + 8 International Residence",
    "height": 31.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "cyanWhite",
    "footprintShape": "L",
    "footprint": [
      [
        -16.5,
        -9.25
      ],
      [
        16.5,
        -9.25
      ],
      [
        16.5,
        -0.37
      ],
      [
        -1.98,
        -0.37
      ],
      [
        -1.98,
        9.25
      ],
      [
        -16.5,
        9.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/nri-premium-hostel.glb"
  },
  {
    "id": "green-pearl-hostel",
    "name": "Green Pearl International Hostel",
    "shortName": "Green Pearl Hostel (G+7)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.823988,
    "lon": 80.049479,
    "x": 420.4,
    "z": -30.9,
    "width": 31.0,
    "depth": 18.5,
    "rotY": -1.6792,
    "floors": 8,
    "floorLabel": "G + 7 Off-Campus International Hostel",
    "height": 27.8,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "tealWhite",
    "footprintShape": "RECT",
    "footprint": [
      [
        -15.5,
        -9.25
      ],
      [
        15.5,
        -9.25
      ],
      [
        15.5,
        9.25
      ],
      [
        -15.5,
        9.25
      ]
    ],
    "enterable": false,
    "verificationStatus": "Verified",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/green-pearl-hostel.glb"
  }
];
