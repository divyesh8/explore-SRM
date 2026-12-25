// AUTO-GENERATED — Master 2026 OSM-Calibrated Registry of 96 SRM KTR Structures
export type MapCategory = 'Academic Buildings' | 'Food & Cafeterias' | 'Hostels' | 'Sports' | 'Facilities' | 'Transport' | 'Landmarks';
export type CampusZoneName = 'Main Campus' | 'Annexure I' | 'Annexure II' | 'Hostels' | 'Medical & Facilities' | 'Transit & Frontage';
export type VerificationStatus = 'VERIFIED' | 'APPROXIMATE' | 'UNKNOWN';
export type ArchitecturalPreset =
  | 'Academic block'
  | 'Large academic tower'
  | 'Technology tower'
  | 'Research building'
  | 'Hostel'
  | 'Food court'
  | 'Cafeteria'
  | 'Auditorium'
  | 'Workshop / Hangar'
  | 'Hospital'
  | 'Sports facility'
  | 'Small commercial shop'
  | 'Administrative building';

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
  frontingRoadId: string;
  entranceLocal: [number, number];
  enterable: boolean;
  verificationStatus: VerificationStatus;
  officialSqFt: number | null;
  notes: string;
  glb: string;
}

export const CAMPUS_STRUCTURES: CampusStructure[] = [
  {
    "id": "potheri-station",
    "name": "Potheri Suburban Railway Station (POTI)",
    "shortName": "Potheri Railway Station",
    "zone": "Transit & Frontage",
    "category": "Transport",
    "lat": 12.820741,
    "lon": 80.036876,
    "x": -795.0,
    "z": 272.0,
    "width": 148.0,
    "depth": 26.0,
    "rotY": 0.9669,
    "floors": 2,
    "floorLabel": "3 Platforms \u2022 3 Electrified Tracks \u2022 Track Footbridge",
    "height": 10.2,
    "archPreset": "Administrative building",
    "archType": "railway_station",
    "palette": "station",
    "footprintShape": "RECT",
    "footprint": [
      [
        -74.0,
        -13.0
      ],
      [
        74.0,
        -13.0
      ],
      [
        74.0,
        13.0
      ],
      [
        -74.0,
        13.0
      ]
    ],
    "frontingRoadId": "nh-service-road",
    "entranceLocal": [
      8.0,
      13.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM node/5311775878 (12.820757\u00b0N, 80.036875\u00b0E) verified ~55m NW of 6-lane GST Road (NH32) & ~618m SW of UB",
    "glb": "/models/buildings/potheri-station.glb"
  },
  {
    "id": "main-arch-gate",
    "name": "SRM Gate No. 4 / Main Arch Gate (Potheri Entrance)",
    "shortName": "SRM Gate No. 4 / Arch Gate",
    "zone": "Transit & Frontage",
    "category": "Landmarks",
    "lat": 12.82089,
    "lon": 80.038283,
    "x": -642.3,
    "z": 255.6,
    "width": 10.0,
    "depth": 28.0,
    "rotY": 0.0086,
    "floors": 1,
    "floorLabel": "Monumental Pink & White Gateway (Overbridge Landing)",
    "height": 11.5,
    "archPreset": "Administrative building",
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
    "frontingRoadId": "arch-gate-avenue",
    "entranceLocal": [
      -5.0,
      0.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "Primary Gate No. 4 / Arch Gate campus entrance connected to Potheri Station via NHAI Pedestrian Overbridge across NH32",
    "glb": "/models/buildings/main-arch-gate.glb"
  },
  {
    "id": "gate-4-out-gate",
    "name": "SRM Out Gate (University Building Entrance)",
    "shortName": "SRM Out Gate (UB)",
    "zone": "Transit & Frontage",
    "category": "Landmarks",
    "lat": 12.8232,
    "lon": 80.040902,
    "x": -358.0,
    "z": 0.0,
    "width": 9.0,
    "depth": 24.0,
    "rotY": 0.0,
    "floors": 1,
    "floorLabel": "West Central Campus Gateway (SRM Out Gate Bus Stop)",
    "height": 9.2,
    "archPreset": "Administrative building",
    "archType": "pink_arch_gate",
    "palette": "pinkWhite",
    "footprintShape": "RECT",
    "footprint": [
      [
        -4.5,
        -12.0
      ],
      [
        4.5,
        -12.0
      ],
      [
        4.5,
        12.0
      ],
      [
        -4.5,
        12.0
      ]
    ],
    "frontingRoadId": "main-central-avenue",
    "entranceLocal": [
      -4.5,
      0.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM node/14191104724 verified SRM Out Gate on Main Central Avenue directly west of University Building",
    "glb": "/models/buildings/gate-4-out-gate.glb"
  },
  {
    "id": "police-outpost",
    "name": "Campus Security & Police Outpost",
    "shortName": "Police Outpost",
    "zone": "Main Campus",
    "category": "Facilities",
    "lat": 12.821043,
    "lon": 80.038559,
    "x": -612.3,
    "z": 238.6,
    "width": 10.0,
    "depth": 8.5,
    "rotY": 0.0086,
    "floors": 1,
    "floorLabel": "Ground (880 sq. ft.)",
    "height": 4.2,
    "archPreset": "Administrative building",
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
    "frontingRoadId": "arch-gate-avenue",
    "entranceLocal": [
      0.0,
      4.25
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 880,
    "notes": "",
    "glb": "/models/buildings/police-outpost.glb"
  },
  {
    "id": "main-entrance-food-joint",
    "name": "SRM Gate 4 Entrance Food Joint & Tea Stalls",
    "shortName": "Entrance Food Joint",
    "zone": "Transit & Frontage",
    "category": "Food & Cafeterias",
    "lat": 12.820059,
    "lon": 80.037458,
    "x": -731.8,
    "z": 347.5,
    "width": 24.0,
    "depth": 13.0,
    "rotY": -2.1745,
    "floors": 1,
    "floorLabel": "Roadside Tiffin, Parotta & Juice Stalls",
    "height": 5.4,
    "archPreset": "Cafeteria",
    "archType": "java_food_court",
    "palette": "terracottaCream",
    "footprintShape": "L",
    "footprint": [
      [
        -12.0,
        -6.5
      ],
      [
        12.0,
        -6.5
      ],
      [
        12.0,
        -0.26
      ],
      [
        -1.44,
        -0.26
      ],
      [
        -1.44,
        6.5
      ],
      [
        -12.0,
        6.5
      ]
    ],
    "frontingRoadId": "nh-service-road",
    "entranceLocal": [
      -6.7,
      6.5
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "Student eatery strip on NH Service Road right outside SRM Gate No. 4 opposite Potheri Station",
    "glb": "/models/buildings/main-entrance-food-joint.glb"
  },
  {
    "id": "durga-sami-market",
    "name": "Durga Sami & Potheri Student Market",
    "shortName": "Durga Sami Market",
    "zone": "Transit & Frontage",
    "category": "Facilities",
    "lat": 12.819471,
    "lon": 80.037056,
    "x": -775.4,
    "z": 412.5,
    "width": 28.0,
    "depth": 14.0,
    "rotY": -2.1745,
    "floors": 2,
    "floorLabel": "G + 1 Stationery, Xerox & General Shops",
    "height": 7.6,
    "archPreset": "Small commercial shop",
    "archType": "market_arcade",
    "palette": "ochre",
    "footprintShape": "L",
    "footprint": [
      [
        -14.0,
        -7.0
      ],
      [
        14.0,
        -7.0
      ],
      [
        14.0,
        -0.28
      ],
      [
        -1.68,
        -0.28
      ],
      [
        -1.68,
        7.0
      ],
      [
        -14.0,
        7.0
      ]
    ],
    "frontingRoadId": "nh-service-road",
    "entranceLocal": [
      -7.8,
      7.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/durga-sami-market.glb"
  },
  {
    "id": "srm-hotel",
    "name": "SRM Hotel (Kattankulathur)",
    "shortName": "SRM Hotel",
    "zone": "Transit & Frontage",
    "category": "Facilities",
    "lat": 12.823948,
    "lon": 80.041019,
    "x": -345.3,
    "z": -82.7,
    "width": 46.0,
    "depth": 32.0,
    "rotY": -1.603,
    "floors": 5,
    "floorLabel": "G + 4 Hospitality Wing & Dining",
    "height": 18.5,
    "archPreset": "Hostel",
    "archType": "hotel_complex",
    "palette": "creamGold",
    "footprintShape": "U",
    "footprint": [
      [
        -23.0,
        -16.0
      ],
      [
        23.0,
        -16.0
      ],
      [
        23.0,
        16.0
      ],
      [
        10.12,
        16.0
      ],
      [
        10.12,
        -0.64
      ],
      [
        -10.12,
        -0.64
      ],
      [
        -10.12,
        16.0
      ],
      [
        -23.0,
        16.0
      ]
    ],
    "frontingRoadId": "west-lake-road",
    "entranceLocal": [
      0.0,
      16.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant A verified immediately east of West Lake Road & NW of UB",
    "glb": "/models/buildings/srm-hotel.glb"
  },
  {
    "id": "sai-temple",
    "name": "SRM Sri Sai Baba Temple",
    "shortName": "Sai Temple",
    "zone": "Transit & Frontage",
    "category": "Facilities",
    "lat": 12.824877,
    "lon": 80.041032,
    "x": -343.9,
    "z": -185.5,
    "width": 18.0,
    "depth": 15.0,
    "rotY": -1.7976,
    "floors": 1,
    "floorLabel": "Campus Sai Temple Shrine",
    "height": 9.4,
    "archPreset": "Administrative building",
    "archType": "temple_gopuram",
    "palette": "temple",
    "footprintShape": "T",
    "footprint": [
      [
        -9.0,
        -7.5
      ],
      [
        9.0,
        -7.5
      ],
      [
        9.0,
        -0.6
      ],
      [
        3.96,
        -0.6
      ],
      [
        3.96,
        7.5
      ],
      [
        -3.96,
        7.5
      ],
      [
        -3.96,
        -0.6
      ],
      [
        -9.0,
        -0.6
      ]
    ],
    "frontingRoadId": "west-lake-road",
    "entranceLocal": [
      0.0,
      7.5
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant A verified NW north of SRM Hotel beside the 5 green outdoor sports courts",
    "glb": "/models/buildings/sai-temple.glb"
  },
  {
    "id": "main-bus-stand",
    "name": "SRM Out Gate Bus Terminus & Shelters",
    "shortName": "Main Bus Stand",
    "zone": "Transit & Frontage",
    "category": "Transport",
    "lat": 12.823475,
    "lon": 80.040879,
    "x": -360.5,
    "z": -30.4,
    "width": 28.0,
    "depth": 12.0,
    "rotY": -1.603,
    "floors": 1,
    "floorLabel": "Covered University Bus Bays",
    "height": 5.8,
    "archPreset": "Administrative building",
    "archType": "bus_terminus",
    "palette": "transit",
    "footprintShape": "RECT",
    "footprint": [
      [
        -14.0,
        -6.0
      ],
      [
        14.0,
        -6.0
      ],
      [
        14.0,
        6.0
      ],
      [
        -14.0,
        6.0
      ]
    ],
    "frontingRoadId": "west-lake-road",
    "entranceLocal": [
      0.0,
      6.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM SRM Out Gate Bus Stop transit bay north of Central Avenue",
    "glb": "/models/buildings/main-bus-stand.glb"
  },
  {
    "id": "university-building",
    "name": "University Administrative Building (UB)",
    "shortName": "University Building (G+15)",
    "zone": "Annexure II",
    "category": "Landmarks",
    "lat": 12.82358,
    "lon": 80.041783,
    "x": -262.4,
    "z": -42.0,
    "width": 72.0,
    "depth": 46.0,
    "rotY": -0.0,
    "floors": 16,
    "floorLabel": "G + 15 (466,419 sq. ft.)",
    "height": 58.5,
    "archPreset": "Large academic tower",
    "archType": "university_building",
    "palette": "ubFacade",
    "footprintShape": "H",
    "footprint": [
      [
        -36.0,
        -23.0
      ],
      [
        -15.84,
        -23.0
      ],
      [
        -15.84,
        -8.28
      ],
      [
        15.84,
        -8.28
      ],
      [
        15.84,
        -23.0
      ],
      [
        36.0,
        -23.0
      ],
      [
        36.0,
        23.0
      ],
      [
        15.84,
        23.0
      ],
      [
        15.84,
        8.28
      ],
      [
        -15.84,
        8.28
      ],
      [
        -15.84,
        23.0
      ],
      [
        -36.0,
        23.0
      ]
    ],
    "frontingRoadId": "main-central-avenue",
    "entranceLocal": [
      0.0,
      23.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 466419,
    "notes": "OSM Quadrant A & R2FR+CRC verified north of University Building Bus Stop; Ground UB Canteen, 5F/6F Amul & Seema's Cafe, 8F outlets",
    "glb": "/models/buildings/university-building.glb"
  },
  {
    "id": "central-library",
    "name": "SRM Central Library",
    "shortName": "SRM Central Library (G+3)",
    "zone": "Annexure II",
    "category": "Landmarks",
    "lat": 12.823498,
    "lon": 80.042324,
    "x": -203.6,
    "z": -33.0,
    "width": 36.0,
    "depth": 28.0,
    "rotY": -0.0,
    "floors": 4,
    "floorLabel": "G + 3 Standalone Central Library (1.5L sq.ft.)",
    "height": 16.8,
    "archPreset": "Academic block",
    "archType": "central_library",
    "palette": "libraryGlass",
    "footprintShape": "T",
    "footprint": [
      [
        -18.0,
        -14.0
      ],
      [
        18.0,
        -14.0
      ],
      [
        18.0,
        -1.12
      ],
      [
        7.92,
        -1.12
      ],
      [
        7.92,
        14.0
      ],
      [
        -7.92,
        14.0
      ],
      [
        -7.92,
        -1.12
      ],
      [
        -18.0,
        -1.12
      ]
    ],
    "frontingRoadId": "main-central-avenue",
    "entranceLocal": [
      0.0,
      14.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM book icon & R2FR+CXX verified immediately east of University Building",
    "glb": "/models/buildings/central-library.glb"
  },
  {
    "id": "chemical-block-annex2",
    "name": "Chemical Engineering Block",
    "shortName": "Chemical Block (G+2)",
    "zone": "Annexure II",
    "category": "Academic Buildings",
    "lat": 12.824389,
    "lon": 80.042029,
    "x": -235.6,
    "z": -131.5,
    "width": 30.0,
    "depth": 19.0,
    "rotY": 3.1416,
    "floors": 3,
    "floorLabel": "G + 2 (17,252 sq. ft.)",
    "height": 11.6,
    "archPreset": "Academic block",
    "archType": "academic_verandah",
    "palette": "sandTerracotta",
    "footprintShape": "L",
    "footprint": [
      [
        -15.0,
        -9.5
      ],
      [
        15.0,
        -9.5
      ],
      [
        15.0,
        -0.38
      ],
      [
        -1.8,
        -0.38
      ],
      [
        -1.8,
        9.5
      ],
      [
        -15.0,
        9.5
      ]
    ],
    "frontingRoadId": "srm-auditorium-road",
    "entranceLocal": [
      0.0,
      9.5
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 17252,
    "notes": "",
    "glb": "/models/buildings/chemical-block-annex2.glb"
  },
  {
    "id": "ganesh-temple",
    "name": "SRM Sri Vinayagar (Ganesh) Temple",
    "shortName": "Ganesh Temple",
    "zone": "Annexure II",
    "category": "Facilities",
    "lat": 12.823368,
    "lon": 80.042809,
    "x": -151.0,
    "z": -18.6,
    "width": 14.0,
    "depth": 14.0,
    "rotY": -1.5708,
    "floors": 1,
    "floorLabel": "Dravidian Pillared Gopuram Shrine",
    "height": 10.2,
    "archPreset": "Administrative building",
    "archType": "temple_gopuram",
    "palette": "temple",
    "footprintShape": "T",
    "footprint": [
      [
        -7.0,
        -7.0
      ],
      [
        7.0,
        -7.0
      ],
      [
        7.0,
        -0.56
      ],
      [
        3.08,
        -0.56
      ],
      [
        3.08,
        7.0
      ],
      [
        -3.08,
        7.0
      ],
      [
        -3.08,
        -0.56
      ],
      [
        -7.0,
        -0.56
      ]
    ],
    "frontingRoadId": "ub-hostels-ns-avenue",
    "entranceLocal": [
      0.0,
      7.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant A Om-icon verified right at the UB / BEL junction!",
    "glb": "/models/buildings/ganesh-temple.glb"
  },
  {
    "id": "bank-atm-arcade",
    "name": "Indian Bank, HDFC & City Union Bank + ATMs",
    "shortName": "Campus Banks & ATMs",
    "zone": "Annexure II",
    "category": "Facilities",
    "lat": 12.823372,
    "lon": 80.043028,
    "x": -127.2,
    "z": -19.0,
    "width": 16.0,
    "depth": 10.0,
    "rotY": -0.0,
    "floors": 2,
    "floorLabel": "G + 1 Bank Branches & ATM Lobby",
    "height": 7.2,
    "archPreset": "Small commercial shop",
    "archType": "retail_strip",
    "palette": "blueCream",
    "footprintShape": "RECT",
    "footprint": [
      [
        -8.0,
        -5.0
      ],
      [
        8.0,
        -5.0
      ],
      [
        8.0,
        5.0
      ],
      [
        -8.0,
        5.0
      ]
    ],
    "frontingRoadId": "main-central-avenue",
    "entranceLocal": [
      0.0,
      5.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/bank-atm-arcade.glb"
  },
  {
    "id": "campus-post-office",
    "name": "SRM Campus Post Office",
    "shortName": "Post Office",
    "zone": "Annexure II",
    "category": "Facilities",
    "lat": 12.823365,
    "lon": 80.043247,
    "x": -103.4,
    "z": -18.2,
    "width": 11.0,
    "depth": 8.5,
    "rotY": -0.0,
    "floors": 1,
    "floorLabel": "Ground India Post Branch",
    "height": 4.4,
    "archPreset": "Small commercial shop",
    "archType": "pavilion_small",
    "palette": "terracottaCream",
    "footprintShape": "RECT",
    "footprint": [
      [
        -5.5,
        -4.25
      ],
      [
        5.5,
        -4.25
      ],
      [
        5.5,
        4.25
      ],
      [
        -5.5,
        4.25
      ]
    ],
    "frontingRoadId": "main-central-avenue",
    "entranceLocal": [
      0.0,
      4.25
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/campus-post-office.glb"
  },
  {
    "id": "campus-stores",
    "name": "Balaji Stores, Bookshop & DTP / Xerox Arcade",
    "shortName": "Balaji & Campus Stores",
    "zone": "Annexure II",
    "category": "Facilities",
    "lat": 12.823372,
    "lon": 80.043467,
    "x": -79.6,
    "z": -19.0,
    "width": 16.0,
    "depth": 10.0,
    "rotY": -0.0,
    "floors": 1,
    "floorLabel": "Ground Student Retail & Stationery",
    "height": 4.8,
    "archPreset": "Small commercial shop",
    "archType": "retail_strip",
    "palette": "ochre",
    "footprintShape": "RECT",
    "footprint": [
      [
        -8.0,
        -5.0
      ],
      [
        8.0,
        -5.0
      ],
      [
        8.0,
        5.0
      ],
      [
        -8.0,
        5.0
      ]
    ],
    "frontingRoadId": "main-central-avenue",
    "entranceLocal": [
      0.0,
      5.0
    ],
    "enterable": true,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/campus-stores.glb"
  },
  {
    "id": "hitech-block",
    "name": "Hi-Tech Engineering Block",
    "shortName": "Hi-Tech Block (G+6)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.82135,
    "lon": 80.039146,
    "x": -548.6,
    "z": 204.7,
    "width": 48.0,
    "depth": 26.0,
    "rotY": 0.6078,
    "floors": 7,
    "floorLabel": "G + 6 (103,345 sq. ft.)",
    "height": 26.2,
    "archPreset": "Academic block",
    "archType": "hitech_block",
    "palette": "blueSilver",
    "footprintShape": "H",
    "footprint": [
      [
        -24.0,
        -13.0
      ],
      [
        -10.56,
        -13.0
      ],
      [
        -10.56,
        -4.68
      ],
      [
        10.56,
        -4.68
      ],
      [
        10.56,
        -13.0
      ],
      [
        24.0,
        -13.0
      ],
      [
        24.0,
        13.0
      ],
      [
        10.56,
        13.0
      ],
      [
        10.56,
        4.68
      ],
      [
        -10.56,
        4.68
      ],
      [
        -10.56,
        13.0
      ],
      [
        -24.0,
        13.0
      ]
    ],
    "frontingRoadId": "sw-main-north-rd",
    "entranceLocal": [
      0.0,
      13.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 103345,
    "notes": "OSM Quadrant A verified NW corner of SW Main Campus south of West Lake (R2CQ+CH7)",
    "glb": "/models/buildings/hitech-block.glb"
  },
  {
    "id": "mech-a-block",
    "name": "Mechanical 'A' Block",
    "shortName": "Mechanical A (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.821566,
    "lon": 80.039559,
    "x": -503.8,
    "z": 180.8,
    "width": 27.0,
    "depth": 16.0,
    "rotY": 0.6078,
    "floors": 4,
    "floorLabel": "G + 3 (18,212 sq. ft.)",
    "height": 15.0,
    "archPreset": "Academic block",
    "archType": "mech_block_a",
    "palette": "sandBlue",
    "footprintShape": "RECT",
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
        8.0
      ],
      [
        -13.5,
        8.0
      ]
    ],
    "frontingRoadId": "sw-main-north-rd",
    "entranceLocal": [
      0.0,
      8.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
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
    "lat": 12.821256,
    "lon": 80.040146,
    "x": -440.0,
    "z": 215.1,
    "width": 33.0,
    "depth": 19.0,
    "rotY": 2.5415,
    "floors": 4,
    "floorLabel": "G + 3 (29,201 sq. ft.)",
    "height": 15.2,
    "archPreset": "Academic block",
    "archType": "mech_block_b",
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
    "frontingRoadId": "sw-main-north-rd",
    "entranceLocal": [
      -9.2,
      9.5
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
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
    "lat": 12.821063,
    "lon": 80.039476,
    "x": -512.8,
    "z": 236.4,
    "width": 27.0,
    "depth": 16.0,
    "rotY": -2.5338,
    "floors": 4,
    "floorLabel": "G + 3 (18,998 sq. ft.)",
    "height": 15.0,
    "archPreset": "Academic block",
    "archType": "mech_block_c",
    "palette": "ochre",
    "footprintShape": "RECT",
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
        8.0
      ],
      [
        -13.5,
        8.0
      ]
    ],
    "frontingRoadId": "sw-main-north-rd",
    "entranceLocal": [
      0.0,
      8.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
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
    "lat": 12.821302,
    "lon": 80.039809,
    "x": -476.6,
    "z": 210.0,
    "width": 24.0,
    "depth": 14.0,
    "rotY": -2.5338,
    "floors": 3,
    "floorLabel": "G + 2 (9,948 sq. ft.)",
    "height": 11.4,
    "archPreset": "Academic block",
    "archType": "mech_block_d",
    "palette": "sandBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -12.0,
        -7.0
      ],
      [
        12.0,
        -7.0
      ],
      [
        12.0,
        7.0
      ],
      [
        -12.0,
        7.0
      ]
    ],
    "frontingRoadId": "sw-main-north-rd",
    "entranceLocal": [
      0.0,
      7.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 9948,
    "notes": "",
    "glb": "/models/buildings/mech-d-block.glb"
  },
  {
    "id": "mech-e-block",
    "name": "Mechanical 'E' Workshop Block",
    "shortName": "Mechanical E (Ground)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.821025,
    "lon": 80.040499,
    "x": -401.7,
    "z": 240.6,
    "width": 30.0,
    "depth": 18.0,
    "rotY": 2.5415,
    "floors": 1,
    "floorLabel": "Ground Floor (7,866 sq. ft.)",
    "height": 5.8,
    "archPreset": "Workshop / Hangar",
    "archType": "sawtooth_workshop",
    "palette": "brickConcrete",
    "footprintShape": "RECT",
    "footprint": [
      [
        -15.0,
        -9.0
      ],
      [
        15.0,
        -9.0
      ],
      [
        15.0,
        9.0
      ],
      [
        -15.0,
        9.0
      ]
    ],
    "frontingRoadId": "sw-main-north-rd",
    "entranceLocal": [
      0.0,
      9.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 7866,
    "notes": "",
    "glb": "/models/buildings/mech-e-block.glb"
  },
  {
    "id": "main-block",
    "name": "Main Academic Block (Main Campus)",
    "shortName": "Main Block (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.82048,
    "lon": 80.039146,
    "x": -548.6,
    "z": 300.9,
    "width": 44.0,
    "depth": 22.0,
    "rotY": 2.5749,
    "floors": 4,
    "floorLabel": "G + 3 (41,127 sq. ft.)",
    "height": 15.4,
    "archPreset": "Academic block",
    "archType": "main_academic_block",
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
    "frontingRoadId": "sw-main-spine-rd",
    "entranceLocal": [
      0.0,
      11.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 41127,
    "notes": "OSM Quadrant A verified SW Main Campus foundational academic block",
    "glb": "/models/buildings/main-block.glb"
  },
  {
    "id": "crc-block",
    "name": "CRC Block (Class Room Complex)",
    "shortName": "CRC Block (G+8)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.820238,
    "lon": 80.039587,
    "x": -500.7,
    "z": 327.7,
    "width": 28.0,
    "depth": 17.0,
    "rotY": 2.5749,
    "floors": 9,
    "floorLabel": "G + 8 (40,018 sq. ft.)",
    "height": 33.8,
    "archPreset": "Large academic tower",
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
        6.16,
        -0.68
      ],
      [
        6.16,
        8.5
      ],
      [
        -6.16,
        8.5
      ],
      [
        -6.16,
        -0.68
      ],
      [
        -14.0,
        -0.68
      ]
    ],
    "frontingRoadId": "sw-main-spine-rd",
    "entranceLocal": [
      0.0,
      8.5
    ],
    "enterable": true,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 40018,
    "notes": "Tall 9-level academic classroom tower with enterable CRC-101 lecture hall",
    "glb": "/models/buildings/crc-block.glb"
  },
  {
    "id": "mechanical-hangar",
    "name": "Mechanical Engineering Hangar",
    "shortName": "Mechanical Hangar (G+1)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.821523,
    "lon": 80.04105,
    "x": -341.9,
    "z": 185.5,
    "width": 46.0,
    "depth": 25.0,
    "rotY": -1.5084,
    "floors": 2,
    "floorLabel": "G + 1 Barrel-Vault Workshop (28,554 sq. ft.)",
    "height": 11.5,
    "archPreset": "Workshop / Hangar",
    "archType": "barrel_hangar",
    "palette": "hangarBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -23.0,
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
        -23.0,
        12.5
      ]
    ],
    "frontingRoadId": "west-lake-road",
    "entranceLocal": [
      0.0,
      12.5
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 28554,
    "notes": "OSM Quadrant A/C verified east edge of SW Main Campus facing West Lake Road",
    "glb": "/models/buildings/mechanical-hangar.glb"
  },
  {
    "id": "aerospace-hangar",
    "name": "Aerospace Engineering Hangar",
    "shortName": "Aerospace Hangar (G+1)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.82062,
    "lon": 80.041174,
    "x": -328.5,
    "z": 285.4,
    "width": 46.0,
    "depth": 25.0,
    "rotY": -1.5708,
    "floors": 2,
    "floorLabel": "G + 1 Steel-Truss Aircraft Hangar (28,238 sq. ft.)",
    "height": 12.2,
    "archPreset": "Workshop / Hangar",
    "archType": "truss_hangar",
    "palette": "hangarSilver",
    "footprintShape": "RECT",
    "footprint": [
      [
        -23.0,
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
        -23.0,
        12.5
      ]
    ],
    "frontingRoadId": "west-lake-road",
    "entranceLocal": [
      0.0,
      12.5
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 28238,
    "notes": "OSM Quadrant A/C verified immediately south of Mechanical Hangar",
    "glb": "/models/buildings/aerospace-hangar.glb"
  },
  {
    "id": "es-block",
    "name": "Electrical Sciences Block (ES Block)",
    "shortName": "Electrical Sciences (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.819479,
    "lon": 80.03888,
    "x": -577.4,
    "z": 411.7,
    "width": 46.0,
    "depth": 25.0,
    "rotY": 2.6066,
    "floors": 4,
    "floorLabel": "G + 3 (55,483 sq. ft.)",
    "height": 15.6,
    "archPreset": "Academic block",
    "archType": "es_block",
    "palette": "creamBlue",
    "footprintShape": "U",
    "footprint": [
      [
        -23.0,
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
        -0.5
      ],
      [
        -10.12,
        -0.5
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
    "frontingRoadId": "sw-main-south-rd",
    "entranceLocal": [
      0.0,
      12.5
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 55483,
    "notes": "OSM Quadrant A/C verified south of Main Block in SW Main Campus",
    "glb": "/models/buildings/es-block.glb"
  },
  {
    "id": "automobile-block",
    "name": "Automobile Engineering Block",
    "shortName": "Automobile Block (G+2)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.819452,
    "lon": 80.040129,
    "x": -441.9,
    "z": 414.6,
    "width": 38.0,
    "depth": 22.0,
    "rotY": -2.6012,
    "floors": 3,
    "floorLabel": "G + 2 (33,963 sq. ft.)",
    "height": 11.8,
    "archPreset": "Workshop / Hangar",
    "archType": "automobile_block",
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
    "frontingRoadId": "sw-main-south-rd",
    "entranceLocal": [
      -10.6,
      11.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 33963,
    "notes": "",
    "glb": "/models/buildings/automobile-block.glb"
  },
  {
    "id": "structural-lab",
    "name": "Structural Engineering Laboratory",
    "shortName": "Structural Lab (G+1)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.819773,
    "lon": 80.040647,
    "x": -385.7,
    "z": 379.1,
    "width": 28.0,
    "depth": 19.0,
    "rotY": -2.6012,
    "floors": 2,
    "floorLabel": "G + 1 Structural Lab Bay",
    "height": 10.2,
    "archPreset": "Workshop / Hangar",
    "archType": "sawtooth_workshop",
    "palette": "concreteTeal",
    "footprintShape": "RECT",
    "footprint": [
      [
        -14.0,
        -9.5
      ],
      [
        14.0,
        -9.5
      ],
      [
        14.0,
        9.5
      ],
      [
        -14.0,
        9.5
      ]
    ],
    "frontingRoadId": "sw-main-south-rd",
    "entranceLocal": [
      0.0,
      9.5
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 10664,
    "notes": "",
    "glb": "/models/buildings/structural-lab.glb"
  },
  {
    "id": "structural-testing-lab",
    "name": "Structural Testing Laboratory",
    "shortName": "Structural Testing Lab (G+1)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.820001,
    "lon": 80.040245,
    "x": -429.3,
    "z": 353.9,
    "width": 28.0,
    "depth": 19.0,
    "rotY": 0.5404,
    "floors": 2,
    "floorLabel": "G + 1 Heavy Reaction-Floor Lab",
    "height": 10.4,
    "archPreset": "Workshop / Hangar",
    "archType": "sawtooth_workshop",
    "palette": "hangarBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -14.0,
        -9.5
      ],
      [
        14.0,
        -9.5
      ],
      [
        14.0,
        9.5
      ],
      [
        -14.0,
        9.5
      ]
    ],
    "frontingRoadId": "sw-main-south-rd",
    "entranceLocal": [
      0.0,
      9.5
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 10665,
    "notes": "",
    "glb": "/models/buildings/structural-testing-lab.glb"
  },
  {
    "id": "old-library-civil",
    "name": "Old Library / Civil Engineering Block",
    "shortName": "Old Library / Civil (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.820637,
    "lon": 80.038482,
    "x": -620.7,
    "z": 283.6,
    "width": 28.0,
    "depth": 16.0,
    "rotY": 0.9453,
    "floors": 4,
    "floorLabel": "G + 3 (17,736 sq. ft.)",
    "height": 15.2,
    "archPreset": "Academic block",
    "archType": "academic_verandah",
    "palette": "ochre",
    "footprintShape": "L",
    "footprint": [
      [
        -14.0,
        -8.0
      ],
      [
        14.0,
        -8.0
      ],
      [
        14.0,
        -0.32
      ],
      [
        -1.68,
        -0.32
      ],
      [
        -1.68,
        8.0
      ],
      [
        -14.0,
        8.0
      ]
    ],
    "frontingRoadId": "sw-main-cross-rd",
    "entranceLocal": [
      0.0,
      8.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 17736,
    "notes": "",
    "glb": "/models/buildings/old-library-civil.glb"
  },
  {
    "id": "admin-block-main",
    "name": "Main Campus Admin Block",
    "shortName": "Admin Block (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.820352,
    "lon": 80.038307,
    "x": -639.7,
    "z": 315.1,
    "width": 16.0,
    "depth": 11.0,
    "rotY": 0.9453,
    "floors": 4,
    "floorLabel": "G + 3 (5,666 sq. ft.)",
    "height": 14.8,
    "archPreset": "Administrative building",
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
    "frontingRoadId": "sw-main-cross-rd",
    "entranceLocal": [
      0.0,
      5.5
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 5666,
    "notes": "",
    "glb": "/models/buildings/admin-block-main.glb"
  },
  {
    "id": "main-canteen-block",
    "name": "Main Campus Canteen Block",
    "shortName": "Main Canteen (G+4)",
    "zone": "Main Campus",
    "category": "Food & Cafeterias",
    "lat": 12.820558,
    "lon": 80.04008,
    "x": -447.2,
    "z": 292.3,
    "width": 18.0,
    "depth": 12.0,
    "rotY": 0.5667,
    "floors": 5,
    "floorLabel": "G + 4 (8,374 sq. ft.)",
    "height": 18.2,
    "archPreset": "Cafeteria",
    "archType": "canteen_tower",
    "palette": "terracottaCream",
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
    "frontingRoadId": "sw-main-spine-rd",
    "entranceLocal": [
      0.0,
      6.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 8374,
    "notes": "",
    "glb": "/models/buildings/main-canteen-block.glb"
  },
  {
    "id": "mech-pg-block",
    "name": "PG Block (Mechanical PG)",
    "shortName": "PG Block (G+3)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.82074,
    "lon": 80.040376,
    "x": -415.1,
    "z": 272.2,
    "width": 18.0,
    "depth": 11.5,
    "rotY": 0.5667,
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
    "frontingRoadId": "sw-main-spine-rd",
    "entranceLocal": [
      0.0,
      5.75
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 7487,
    "notes": "",
    "glb": "/models/buildings/mech-pg-block.glb"
  },
  {
    "id": "abdul-kalam-block",
    "name": "Dr. A.P.J. Abdul Kalam Block",
    "shortName": "Dr. Abdul Kalam Block (G+1)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.819782,
    "lon": 80.038493,
    "x": -619.5,
    "z": 378.1,
    "width": 18.0,
    "depth": 12.0,
    "rotY": 2.6066,
    "floors": 2,
    "floorLabel": "G + 1 (4,470 sq. ft.)",
    "height": 8.2,
    "archPreset": "Research building",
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
    "frontingRoadId": "sw-main-south-rd",
    "entranceLocal": [
      0.0,
      6.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 4470,
    "notes": "",
    "glb": "/models/buildings/abdul-kalam-block.glb"
  },
  {
    "id": "estate-office",
    "name": "SRM University Estate Office",
    "shortName": "Estate Office (G+2)",
    "zone": "Main Campus",
    "category": "Facilities",
    "lat": 12.819338,
    "lon": 80.0393,
    "x": -531.9,
    "z": 427.3,
    "width": 11.0,
    "depth": 7.5,
    "rotY": 2.6066,
    "floors": 3,
    "floorLabel": "G + 2 (1,628 sq. ft.)",
    "height": 11.0,
    "archPreset": "Administrative building",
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
    "frontingRoadId": "sw-main-south-rd",
    "entranceLocal": [
      0.0,
      3.75
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 1628,
    "notes": "",
    "glb": "/models/buildings/estate-office.glb"
  },
  {
    "id": "aarush-block",
    "name": "Aarush Student Innovation Block",
    "shortName": "Aarush Block (G+2)",
    "zone": "Main Campus",
    "category": "Academic Buildings",
    "lat": 12.819932,
    "lon": 80.039635,
    "x": -495.5,
    "z": 361.5,
    "width": 9.0,
    "depth": 6.5,
    "rotY": 1.1903,
    "floors": 3,
    "floorLabel": "G + 2 (780 sq. ft.)",
    "height": 10.6,
    "archPreset": "Administrative building",
    "archType": "pavilion_small",
    "palette": "creamGold",
    "footprintShape": "RECT",
    "footprint": [
      [
        -4.5,
        -3.25
      ],
      [
        4.5,
        -3.25
      ],
      [
        4.5,
        3.25
      ],
      [
        -4.5,
        3.25
      ]
    ],
    "frontingRoadId": "sw-hangar-connector",
    "entranceLocal": [
      0.0,
      3.25
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 780,
    "notes": "",
    "glb": "/models/buildings/aarush-block.glb"
  },
  {
    "id": "clock-tower",
    "name": "SRM Clock Tower",
    "shortName": "Clock Tower",
    "zone": "Annexure II",
    "category": "Landmarks",
    "lat": 12.8232,
    "lon": 80.044826,
    "x": 68.0,
    "z": 0.0,
    "width": 14.0,
    "depth": 14.0,
    "rotY": 0.0,
    "floors": 1,
    "floorLabel": "18.5m Four-Face Monumental Spire",
    "height": 18.5,
    "archPreset": "Administrative building",
    "archType": "clock_tower",
    "palette": "clockCream",
    "footprintShape": "OCT",
    "footprint": [
      [
        6.47,
        2.68
      ],
      [
        2.68,
        6.47
      ],
      [
        -2.68,
        6.47
      ],
      [
        -6.47,
        2.68
      ],
      [
        -6.47,
        -2.68
      ],
      [
        -2.68,
        -6.47
      ],
      [
        2.68,
        -6.47
      ],
      [
        6.47,
        -2.68
      ]
    ],
    "frontingRoadId": "main-central-avenue",
    "entranceLocal": [
      0.0,
      7.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "Central 4-way roundabout monument east of Java & south of Vendhar Square (R2FV+5WG)",
    "glb": "/models/buildings/clock-tower.glb"
  },
  {
    "id": "java-food-court",
    "name": "Java Green / Java Food Court",
    "shortName": "Java Food Court",
    "zone": "Annexure II",
    "category": "Food & Cafeterias",
    "lat": 12.823489,
    "lon": 80.044344,
    "x": 15.6,
    "z": -32.0,
    "width": 44.0,
    "depth": 30.0,
    "rotY": -0.0,
    "floors": 1,
    "floorLabel": "20-Stall Open-Air Food Court Pavilion",
    "height": 6.4,
    "archPreset": "Food court",
    "archType": "java_food_court",
    "palette": "javaGreen",
    "footprintShape": "U",
    "footprint": [
      [
        -22.0,
        -15.0
      ],
      [
        22.0,
        -15.0
      ],
      [
        22.0,
        15.0
      ],
      [
        9.68,
        15.0
      ],
      [
        9.68,
        -0.6
      ],
      [
        -9.68,
        -0.6
      ],
      [
        -9.68,
        15.0
      ],
      [
        -22.0,
        15.0
      ]
    ],
    "frontingRoadId": "main-central-avenue",
    "entranceLocal": [
      0.0,
      15.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM fork/knife icon & SRM Java Bus Stop verified NW of Clock Tower Roundabout!",
    "glb": "/models/buildings/java-food-court.glb"
  },
  {
    "id": "vendhar-square",
    "name": "Vendhar Square Caf\u00e9 & Hangout Plaza",
    "shortName": "Vendhar Square",
    "zone": "Annexure II",
    "category": "Food & Cafeterias",
    "lat": 12.823901,
    "lon": 80.045473,
    "x": 138.2,
    "z": -77.5,
    "width": 42.0,
    "depth": 28.0,
    "rotY": 1.5708,
    "floors": 2,
    "floorLabel": "Open Courtyard Food Outlets & Caf\u00e9",
    "height": 7.8,
    "archPreset": "Food court",
    "archType": "vendhar_square",
    "palette": "terracottaCream",
    "footprintShape": "U",
    "footprint": [
      [
        -21.0,
        -14.0
      ],
      [
        21.0,
        -14.0
      ],
      [
        21.0,
        14.0
      ],
      [
        9.24,
        14.0
      ],
      [
        9.24,
        -0.56
      ],
      [
        -9.24,
        -0.56
      ],
      [
        -9.24,
        14.0
      ],
      [
        -21.0,
        14.0
      ]
    ],
    "frontingRoadId": "vendhar-promenade-ns",
    "entranceLocal": [
      0.0,
      14.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant B verified Vendhar Square immediately NE of Clock Tower Roundabout (R2FW+83)",
    "glb": "/models/buildings/vendhar-square.glb"
  },
  {
    "id": "vendhar-museum",
    "name": "Vendhar Museum \u2014 Makers of the Modern World (Oct 2024)",
    "shortName": "Vendhar Museum (2024)",
    "zone": "Annexure I",
    "category": "Landmarks",
    "lat": 12.824181,
    "lon": 80.04455,
    "x": 38.0,
    "z": -108.5,
    "width": 42.0,
    "depth": 31.0,
    "rotY": 1.5708,
    "floors": 2,
    "floorLabel": "14,000 sq. ft. \u2022 30 Zones \u2022 500+ Exhibits",
    "height": 11.5,
    "archPreset": "Research building",
    "archType": "vendhar_museum",
    "palette": "creamGold",
    "footprintShape": "U",
    "footprint": [
      [
        -21.0,
        -15.5
      ],
      [
        21.0,
        -15.5
      ],
      [
        21.0,
        15.5
      ],
      [
        9.24,
        15.5
      ],
      [
        9.24,
        -0.62
      ],
      [
        -9.24,
        -0.62
      ],
      [
        -9.24,
        15.5
      ],
      [
        -21.0,
        15.5
      ]
    ],
    "frontingRoadId": "clock-tower-ns-spine",
    "entranceLocal": [
      0.0,
      15.5
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 14000,
    "notes": "Inaugurated Oct 17, 2024; R2FV+QX7 on Swami Vivekananda Rd \u2014 enterable sculpture & AI exhibition hall!",
    "glb": "/models/buildings/vendhar-museum.glb"
  },
  {
    "id": "basic-engineering-lab",
    "name": "Basic Engineering Lab (BEL Lab)",
    "shortName": "BEL Lab (G+5)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.823645,
    "lon": 80.043117,
    "x": -117.6,
    "z": -49.2,
    "width": 38.0,
    "depth": 28.0,
    "rotY": 3.1416,
    "floors": 6,
    "floorLabel": "G + 5 (80,842 sq. ft.)",
    "height": 22.4,
    "archPreset": "Research building",
    "archType": "bel_lab",
    "palette": "sandBlue",
    "footprintShape": "U",
    "footprint": [
      [
        -19.0,
        -14.0
      ],
      [
        19.0,
        -14.0
      ],
      [
        19.0,
        14.0
      ],
      [
        8.36,
        14.0
      ],
      [
        8.36,
        -0.56
      ],
      [
        -8.36,
        -0.56
      ],
      [
        -8.36,
        14.0
      ],
      [
        -19.0,
        14.0
      ]
    ],
    "frontingRoadId": "bel-mba-academic-lane",
    "entranceLocal": [
      0.0,
      14.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 80842,
    "notes": "OSM Quadrant A/B verified east of UB & west of MBA Block along BEL & Management Lane",
    "glb": "/models/buildings/basic-engineering-lab.glb"
  },
  {
    "id": "mba-block",
    "name": "School of Management (MBA Block)",
    "shortName": "MBA Block (G+4)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.823645,
    "lon": 80.043862,
    "x": -36.7,
    "z": -49.2,
    "width": 38.0,
    "depth": 28.0,
    "rotY": 3.1416,
    "floors": 5,
    "floorLabel": "G + 4 (66,933 sq. ft.)",
    "height": 18.8,
    "archPreset": "Academic block",
    "archType": "mba_management",
    "palette": "creamGold",
    "footprintShape": "L",
    "footprint": [
      [
        -19.0,
        -14.0
      ],
      [
        19.0,
        -14.0
      ],
      [
        19.0,
        -0.56
      ],
      [
        -2.28,
        -0.56
      ],
      [
        -2.28,
        14.0
      ],
      [
        -19.0,
        14.0
      ]
    ],
    "frontingRoadId": "bel-mba-academic-lane",
    "entranceLocal": [
      -10.6,
      14.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 66933,
    "notes": "OSM Quadrant B verified immediately east of BEL Lab & south of Architecture Block",
    "glb": "/models/buildings/mba-block.glb"
  },
  {
    "id": "architecture-block",
    "name": "School of Architecture (Main Studio)",
    "shortName": "Architecture Block (G+5)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.824384,
    "lon": 80.04373,
    "x": -51.0,
    "z": -131.0,
    "width": 30.0,
    "depth": 20.0,
    "rotY": 3.1416,
    "floors": 6,
    "floorLabel": "G + 5 (23,788 sq. ft.)",
    "height": 22.0,
    "archPreset": "Academic block",
    "archType": "arch_studio",
    "palette": "brickConcrete",
    "footprintShape": "L",
    "footprint": [
      [
        -15.0,
        -10.0
      ],
      [
        15.0,
        -10.0
      ],
      [
        15.0,
        -0.4
      ],
      [
        -1.8,
        -0.4
      ],
      [
        -1.8,
        10.0
      ],
      [
        -15.0,
        10.0
      ]
    ],
    "frontingRoadId": "srm-auditorium-road",
    "entranceLocal": [
      -8.4,
      10.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 23788,
    "notes": "OSM Quadrant B verified directly north of MBA Block along SRM Auditorium Road",
    "glb": "/models/buildings/architecture-block.glb"
  },
  {
    "id": "barch-a-block",
    "name": "B.Arch 'A' Design Studio Block",
    "shortName": "B.Arch A Block (G+5)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.824402,
    "lon": 80.043247,
    "x": -103.4,
    "z": -133.0,
    "width": 24.0,
    "depth": 16.0,
    "rotY": 3.1416,
    "floors": 6,
    "floorLabel": "G + 5 (20,726 sq. ft.)",
    "height": 21.8,
    "archPreset": "Academic block",
    "archType": "arch_studio",
    "palette": "terracottaCream",
    "footprintShape": "RECT",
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
        8.0
      ],
      [
        -12.0,
        8.0
      ]
    ],
    "frontingRoadId": "srm-auditorium-road",
    "entranceLocal": [
      0.0,
      8.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 20726,
    "notes": "",
    "glb": "/models/buildings/barch-a-block.glb"
  },
  {
    "id": "barch-b-block",
    "name": "B.Arch 'B' Studio Block",
    "shortName": "B.Arch B Block (G+4)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.824393,
    "lon": 80.044169,
    "x": -3.4,
    "z": -132.0,
    "width": 26.0,
    "depth": 18.0,
    "rotY": 3.1416,
    "floors": 5,
    "floorLabel": "G + 4 (24,364 sq. ft.)",
    "height": 18.4,
    "archPreset": "Academic block",
    "archType": "arch_studio",
    "palette": "brickConcrete",
    "footprintShape": "L",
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
        -0.36
      ],
      [
        -1.56,
        -0.36
      ],
      [
        -1.56,
        9.0
      ],
      [
        -13.0,
        9.0
      ]
    ],
    "frontingRoadId": "srm-auditorium-road",
    "entranceLocal": [
      -7.3,
      9.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 24364,
    "notes": "",
    "glb": "/models/buildings/barch-b-block.glb"
  },
  {
    "id": "bioengineering-block",
    "name": "Biotechnology / Bioengineering Block",
    "shortName": "Biotech Block (G+6)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.824881,
    "lon": 80.043994,
    "x": -22.4,
    "z": -186.0,
    "width": 46.0,
    "depth": 30.0,
    "rotY": -0.0,
    "floors": 7,
    "floorLabel": "G + 6 (120,554 sq. ft.)",
    "height": 26.2,
    "archPreset": "Research building",
    "archType": "bioengineering_block",
    "palette": "tealWhite",
    "footprintShape": "H",
    "footprint": [
      [
        -23.0,
        -15.0
      ],
      [
        -10.12,
        -15.0
      ],
      [
        -10.12,
        -5.4
      ],
      [
        10.12,
        -5.4
      ],
      [
        10.12,
        -15.0
      ],
      [
        23.0,
        -15.0
      ],
      [
        23.0,
        15.0
      ],
      [
        10.12,
        15.0
      ],
      [
        10.12,
        5.4
      ],
      [
        -10.12,
        5.4
      ],
      [
        -10.12,
        15.0
      ],
      [
        -23.0,
        15.0
      ]
    ],
    "frontingRoadId": "srm-auditorium-road",
    "entranceLocal": [
      0.0,
      15.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 120554,
    "notes": "OSM Quadrant B verified directly north of Architecture Block across SRM Auditorium Road",
    "glb": "/models/buildings/bioengineering-block.glb"
  },
  {
    "id": "raman-research-park",
    "name": "Sir C. V. Raman Block & Research Park (SCIF)",
    "shortName": "C. V. Raman Research Park (G+9)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.825585,
    "lon": 80.043862,
    "x": -36.7,
    "z": -263.8,
    "width": 74.0,
    "depth": 34.0,
    "rotY": 3.1416,
    "floors": 10,
    "floorLabel": "G + 9 (81,727 sq. ft. + SCIF)",
    "height": 36.5,
    "archPreset": "Research building",
    "archType": "raman_research_park",
    "palette": "blueSilver",
    "footprintShape": "L",
    "footprint": [
      [
        -37.0,
        -17.0
      ],
      [
        37.0,
        -17.0
      ],
      [
        37.0,
        -0.68
      ],
      [
        -4.44,
        -0.68
      ],
      [
        -4.44,
        17.0
      ],
      [
        -37.0,
        17.0
      ]
    ],
    "frontingRoadId": "north-research-road",
    "entranceLocal": [
      -20.7,
      17.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 81727,
    "notes": "OSM Quadrant B verified L-shaped C V Raman Block north of Biotech Block",
    "glb": "/models/buildings/raman-research-park.glb"
  },
  {
    "id": "srm-school-of-law",
    "name": "SRM School of Law Building (2025)",
    "shortName": "School of Law (2025)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.82563,
    "lon": 80.042058,
    "x": -232.5,
    "z": -268.8,
    "width": 40.0,
    "depth": 24.0,
    "rotY": 3.1416,
    "floors": 5,
    "floorLabel": "G + 4 Modern Law & Moot Court Block (2025)",
    "height": 19.2,
    "archPreset": "Academic block",
    "archType": "law_moot_court",
    "palette": "creamGold",
    "footprintShape": "U",
    "footprint": [
      [
        -20.0,
        -12.0
      ],
      [
        20.0,
        -12.0
      ],
      [
        20.0,
        12.0
      ],
      [
        8.8,
        12.0
      ],
      [
        8.8,
        -0.48
      ],
      [
        -8.8,
        -0.48
      ],
      [
        -8.8,
        12.0
      ],
      [
        -20.0,
        12.0
      ]
    ],
    "frontingRoadId": "north-research-road",
    "entranceLocal": [
      0.0,
      12.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "Inaugurated 2025 \u2014 modern dedicated SRM School of Law building with moot court",
    "glb": "/models/buildings/srm-school-of-law.glb"
  },
  {
    "id": "siic-incubation",
    "name": "SRM Innovation and Incubation Centre (SIIC)",
    "shortName": "SIIC Incubation Centre",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.824818,
    "lon": 80.04316,
    "x": -112.9,
    "z": -179.0,
    "width": 28.0,
    "depth": 18.0,
    "rotY": -0.0,
    "floors": 4,
    "floorLabel": "G + 3 Startup & Innovation Hub",
    "height": 15.0,
    "archPreset": "Research building",
    "archType": "glass_office",
    "palette": "cyanWhite",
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
    "frontingRoadId": "srm-auditorium-road",
    "entranceLocal": [
      0.0,
      9.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/siic-incubation.glb"
  },
  {
    "id": "fab-lab",
    "name": "SRM Fab Lab (DEI Prototyping Lab)",
    "shortName": "Fab Lab",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.824804,
    "lon": 80.042218,
    "x": -215.1,
    "z": -177.5,
    "width": 22.0,
    "depth": 15.0,
    "rotY": -0.0,
    "floors": 2,
    "floorLabel": "G + 1 Rapid Prototyping Maker Lab",
    "height": 8.2,
    "archPreset": "Research building",
    "archType": "modern_lab",
    "palette": "tealWhite",
    "footprintShape": "RECT",
    "footprint": [
      [
        -11.0,
        -7.5
      ],
      [
        11.0,
        -7.5
      ],
      [
        11.0,
        7.5
      ],
      [
        -11.0,
        7.5
      ]
    ],
    "frontingRoadId": "srm-auditorium-road",
    "entranceLocal": [
      0.0,
      7.5
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/fab-lab.glb"
  },
  {
    "id": "chemistry-research",
    "name": "Chemistry Research Building",
    "shortName": "Chemistry Research (Ground)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.826064,
    "lon": 80.045428,
    "x": 133.3,
    "z": -316.8,
    "width": 26.0,
    "depth": 17.0,
    "rotY": -0.0,
    "floors": 1,
    "floorLabel": "Ground Floor (4,556 sq. ft.)",
    "height": 5.4,
    "archPreset": "Research building",
    "archType": "modern_lab",
    "palette": "creamBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -13.0,
        -8.5
      ],
      [
        13.0,
        -8.5
      ],
      [
        13.0,
        8.5
      ],
      [
        -13.0,
        8.5
      ]
    ],
    "frontingRoadId": "north-research-road",
    "entranceLocal": [
      0.0,
      8.5
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": 4556,
    "notes": "",
    "glb": "/models/buildings/chemistry-research.glb"
  },
  {
    "id": "tech-park",
    "name": "SRM Tech Park \u2014 Tech Park I",
    "shortName": "SRM Tech Park I (G+15)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.824917,
    "lon": 80.045428,
    "x": 133.3,
    "z": -190.0,
    "width": 58.0,
    "depth": 38.0,
    "rotY": -0.0,
    "floors": 16,
    "floorLabel": "G + 15 (271,076 sq. ft. + 650-Seat Canteen)",
    "height": 59.0,
    "archPreset": "Technology tower",
    "archType": "tech_park_1",
    "palette": "yellowBluePink",
    "footprintShape": "H",
    "footprint": [
      [
        -29.0,
        -19.0
      ],
      [
        -12.76,
        -19.0
      ],
      [
        -12.76,
        -6.84
      ],
      [
        12.76,
        -6.84
      ],
      [
        12.76,
        -19.0
      ],
      [
        29.0,
        -19.0
      ],
      [
        29.0,
        19.0
      ],
      [
        12.76,
        19.0
      ],
      [
        12.76,
        6.84
      ],
      [
        -12.76,
        6.84
      ],
      [
        -12.76,
        19.0
      ],
      [
        -29.0,
        19.0
      ]
    ],
    "frontingRoadId": "srm-auditorium-road",
    "entranceLocal": [
      0.0,
      19.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": 271076,
    "notes": "OSM Quadrant B verified north of SRM Auditorium Road; yellow/blue/pink facade + Ground Tech Park Canteen",
    "glb": "/models/buildings/tech-park.glb"
  },
  {
    "id": "tech-park-2",
    "name": "SRM Tech Park II (Tech Tower 2)",
    "shortName": "Tech Park II (G+15)",
    "zone": "Annexure I",
    "category": "Academic Buildings",
    "lat": 12.824899,
    "lon": 80.046055,
    "x": 201.3,
    "z": -188.0,
    "width": 42.0,
    "depth": 34.0,
    "rotY": -0.0,
    "floors": 16,
    "floorLabel": "G + 15 Separate Orange High-Rise Tower",
    "height": 58.0,
    "archPreset": "Technology tower",
    "archType": "tech_park_2",
    "palette": "orangeTower",
    "footprintShape": "L",
    "footprint": [
      [
        -21.0,
        -17.0
      ],
      [
        21.0,
        -17.0
      ],
      [
        21.0,
        -0.68
      ],
      [
        -2.52,
        -0.68
      ],
      [
        -2.52,
        17.0
      ],
      [
        -21.0,
        17.0
      ]
    ],
    "frontingRoadId": "srm-auditorium-road",
    "entranceLocal": [
      -8.0,
      17.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant B verified immediately east of SRM Tech Park I along SRM Auditorium Road",
    "glb": "/models/buildings/tech-park-2.glb"
  },
  {
    "id": "tp-ganesan-auditorium",
    "name": "Dr. T. P. Ganesan Auditorium",
    "shortName": "TP Ganesan Auditorium",
    "zone": "Annexure I",
    "category": "Landmarks",
    "lat": 12.824945,
    "lon": 80.046781,
    "x": 280.2,
    "z": -193.0,
    "width": 64.0,
    "depth": 44.0,
    "rotY": -0.0,
    "floors": 3,
    "floorLabel": "G + 2 (3,100 Seats, Ramps & Mini Halls)",
    "height": 20.5,
    "archPreset": "Auditorium",
    "archType": "auditorium",
    "palette": "audiCream",
    "footprintShape": "TRAP",
    "footprint": [
      [
        -32.0,
        -22.0
      ],
      [
        32.0,
        -22.0
      ],
      [
        26.24,
        22.0
      ],
      [
        -26.24,
        22.0
      ]
    ],
    "frontingRoadId": "srm-auditorium-road",
    "entranceLocal": [
      0.0,
      22.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant B & R2FW+WM3 verified wide hall immediately east of Tech Park 2 on SRM Auditorium Road",
    "glb": "/models/buildings/tp-ganesan-auditorium.glb"
  },
  {
    "id": "aquatic-complex",
    "name": "Dr. T. R. Paarivendhar Aquatic Complex",
    "shortName": "Aquatic Complex (Pool)",
    "zone": "Main Campus",
    "category": "Sports",
    "lat": 12.822748,
    "lon": 80.04663,
    "x": 263.8,
    "z": 50.0,
    "width": 54.0,
    "depth": 38.0,
    "rotY": 3.1416,
    "floors": 1,
    "floorLabel": "Olympic 8-Lane Swimming Pool & Spectator Canopy",
    "height": 7.4,
    "archPreset": "Sports facility",
    "archType": "aquatic_pool",
    "palette": "cyanWhite",
    "footprintShape": "RECT",
    "footprint": [
      [
        -27.0,
        -19.0
      ],
      [
        27.0,
        -19.0
      ],
      [
        27.0,
        19.0
      ],
      [
        -27.0,
        19.0
      ]
    ],
    "frontingRoadId": "main-central-avenue",
    "entranceLocal": [
      0.0,
      19.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant B/D verified blue rectangular Olympic pool in NE corner of South Sports Ground!",
    "glb": "/models/buildings/aquatic-complex.glb"
  },
  {
    "id": "sports-ground",
    "name": "A.G. Milkha Singh Stadium Pavilion & Bleachers",
    "shortName": "Sports Stadium Pavilion",
    "zone": "Main Campus",
    "category": "Sports",
    "lat": 12.824438,
    "lon": 80.046581,
    "x": 258.4,
    "z": -137.0,
    "width": 38.0,
    "depth": 12.0,
    "rotY": 3.1416,
    "floors": 1,
    "floorLabel": "North Athletics & Cricket Grandstand",
    "height": 8.8,
    "archPreset": "Sports facility",
    "archType": "sports_pavilion",
    "palette": "park",
    "footprintShape": "RECT",
    "footprint": [
      [
        -19.0,
        -6.0
      ],
      [
        19.0,
        -6.0
      ],
      [
        19.0,
        6.0
      ],
      [
        -19.0,
        6.0
      ]
    ],
    "frontingRoadId": "srm-auditorium-road",
    "entranceLocal": [
      0.0,
      6.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "Overlooks the large North Stadium athletics/cricket field between Vendhar Square & PF HOSTEL ROAD",
    "glb": "/models/buildings/sports-ground.glb"
  },
  {
    "id": "indoor-game-studio",
    "name": "SRM Indoor Stadium & Badminton Arena",
    "shortName": "Indoor Stadium",
    "zone": "Main Campus",
    "category": "Sports",
    "lat": 12.821457,
    "lon": 80.045428,
    "x": 133.3,
    "z": 192.8,
    "width": 30.0,
    "depth": 20.0,
    "rotY": -0.0,
    "floors": 2,
    "floorLabel": "Indoor Badminton, Table Tennis & Squash",
    "height": 10.5,
    "archPreset": "Sports facility",
    "archType": "barrel_hangar",
    "palette": "creamGold",
    "footprintShape": "RECT",
    "footprint": [
      [
        -15.0,
        -10.0
      ],
      [
        15.0,
        -10.0
      ],
      [
        15.0,
        10.0
      ],
      [
        -15.0,
        10.0
      ]
    ],
    "frontingRoadId": "south-hostel-avenue",
    "entranceLocal": [
      0.0,
      10.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/indoor-game-studio.glb"
  },
  {
    "id": "campus-gymnasium",
    "name": "SRM Central Gymnasium",
    "shortName": "Central Gym",
    "zone": "Main Campus",
    "category": "Sports",
    "lat": 12.82143,
    "lon": 80.045929,
    "x": 187.7,
    "z": 195.8,
    "width": 20.0,
    "depth": 14.0,
    "rotY": -0.0,
    "floors": 2,
    "floorLabel": "G + 1 Fitness & Weight Training Center",
    "height": 8.0,
    "archPreset": "Sports facility",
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
    "frontingRoadId": "south-hostel-avenue",
    "entranceLocal": [
      0.0,
      7.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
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
    "lat": 12.821421,
    "lon": 80.04638,
    "x": 236.6,
    "z": 196.8,
    "width": 18.0,
    "depth": 12.0,
    "rotY": -0.0,
    "floors": 2,
    "floorLabel": "G + 1 Sports Administration",
    "height": 8.2,
    "archPreset": "Administrative building",
    "archType": "glass_office",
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
    "frontingRoadId": "south-hostel-avenue",
    "entranceLocal": [
      0.0,
      6.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/director-sports.glb"
  },
  {
    "id": "srm-global-hospitals",
    "name": "SRM Global Hospitals (Super Specialty)",
    "shortName": "SRM Global Hospitals",
    "zone": "Medical & Facilities",
    "category": "Facilities",
    "lat": 12.823732,
    "lon": 80.047666,
    "x": 376.2,
    "z": -58.8,
    "width": 46.0,
    "depth": 32.0,
    "rotY": -1.5708,
    "floors": 8,
    "floorLabel": "G + 7 Super-Specialty Clinical Tower",
    "height": 30.0,
    "archPreset": "Hospital",
    "archType": "hospital_wing",
    "palette": "cyanWhite",
    "footprintShape": "H",
    "footprint": [
      [
        -23.0,
        -16.0
      ],
      [
        -10.12,
        -16.0
      ],
      [
        -10.12,
        -5.76
      ],
      [
        10.12,
        -5.76
      ],
      [
        10.12,
        -16.0
      ],
      [
        23.0,
        -16.0
      ],
      [
        23.0,
        16.0
      ],
      [
        10.12,
        16.0
      ],
      [
        10.12,
        5.76
      ],
      [
        -10.12,
        5.76
      ],
      [
        -10.12,
        16.0
      ],
      [
        -23.0,
        16.0
      ]
    ],
    "frontingRoadId": "pf-hostel-road",
    "entranceLocal": [
      0.0,
      16.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant D verified east of PF HOSTEL ROAD south of Global Hospital side road",
    "glb": "/models/buildings/srm-global-hospitals.glb"
  },
  {
    "id": "srm-general-hospital",
    "name": "SRM General Hospital (5-Spoke Radial Complex)",
    "shortName": "SRM General Hospital",
    "zone": "Medical & Facilities",
    "category": "Facilities",
    "lat": 12.822983,
    "lon": 80.048641,
    "x": 482.0,
    "z": 24.0,
    "width": 92.0,
    "depth": 86.0,
    "rotY": 0.0,
    "floors": 7,
    "floorLabel": "G + 6 Radial Multi-Wing Hospital + F-Block Food Court",
    "height": 26.5,
    "archPreset": "Hospital",
    "archType": "radial_hospital",
    "palette": "hospitalWhite",
    "footprintShape": "STAR",
    "footprint": [
      [
        -7.7,
        -42.31
      ],
      [
        7.7,
        -42.31
      ],
      [
        11.12,
        -15.31
      ],
      [
        37.86,
        -20.39
      ],
      [
        42.61,
        -5.75
      ],
      [
        17.99,
        5.85
      ],
      [
        31.09,
        29.7
      ],
      [
        18.64,
        38.75
      ],
      [
        0.0,
        18.92
      ],
      [
        -18.64,
        38.75
      ],
      [
        -31.09,
        29.7
      ],
      [
        -17.99,
        5.85
      ],
      [
        -42.61,
        -5.75
      ],
      [
        -37.86,
        -20.39
      ],
      [
        -11.12,
        -15.31
      ]
    ],
    "frontingRoadId": "general-hospital-drive",
    "entranceLocal": [
      -43.5,
      0.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant D iconic radiating 5-spoke star hospital footprint east of SRM Global Hospitals!",
    "glb": "/models/buildings/srm-general-hospital.glb"
  },
  {
    "id": "medical-college-hospital",
    "name": "SRM Medical College Hospital & Research Centre",
    "shortName": "Medical College Hospital",
    "zone": "Medical & Facilities",
    "category": "Facilities",
    "lat": 12.820758,
    "lon": 80.047795,
    "x": 390.2,
    "z": 270.2,
    "width": 68.0,
    "depth": 56.0,
    "rotY": -1.5708,
    "floors": 7,
    "floorLabel": "G + 6 Teaching Hospital (1,200 Beds)",
    "height": 26.5,
    "archPreset": "Hospital",
    "archType": "crescent_hospital",
    "palette": "hospitalWhite",
    "footprintShape": "CRESCENT",
    "footprint": [
      [
        -30.29,
        -12.71
      ],
      [
        -20.52,
        -22.32
      ],
      [
        -6.63,
        -27.46
      ],
      [
        8.58,
        -27.09
      ],
      [
        22.08,
        -21.29
      ],
      [
        31.15,
        -11.22
      ],
      [
        33.97,
        1.1
      ],
      [
        29.99,
        13.2
      ],
      [
        19.98,
        22.65
      ],
      [
        10.39,
        11.78
      ],
      [
        15.59,
        6.86
      ],
      [
        17.67,
        0.57
      ],
      [
        16.2,
        -5.83
      ],
      [
        11.48,
        -11.07
      ],
      [
        4.46,
        -14.09
      ],
      [
        -3.45,
        -14.28
      ],
      [
        -10.67,
        -11.61
      ],
      [
        -15.75,
        -6.61
      ]
    ],
    "frontingRoadId": "pf-hostel-road",
    "entranceLocal": [
      0.0,
      28.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant D & R2CX+777 verified curved crescent wing south of General Hospital",
    "glb": "/models/buildings/medical-college-hospital.glb"
  },
  {
    "id": "dental-college",
    "name": "SRM Kattankulathur Dental College & Hospital",
    "shortName": "Dental College & Hospital",
    "zone": "Medical & Facilities",
    "category": "Academic Buildings",
    "lat": 12.824404,
    "lon": 80.048416,
    "x": 457.6,
    "z": -133.2,
    "width": 48.0,
    "depth": 26.0,
    "rotY": -0.0,
    "floors": 5,
    "floorLabel": "G + 4 Clinical & BDS Block",
    "height": 19.2,
    "archPreset": "Hospital",
    "archType": "hospital_wing",
    "palette": "blueCream",
    "footprintShape": "L",
    "footprint": [
      [
        -24.0,
        -13.0
      ],
      [
        24.0,
        -13.0
      ],
      [
        24.0,
        -0.52
      ],
      [
        -2.88,
        -0.52
      ],
      [
        -2.88,
        13.0
      ],
      [
        -24.0,
        13.0
      ]
    ],
    "frontingRoadId": "global-hospital-side-road",
    "entranceLocal": [
      0.0,
      13.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/dental-college.glb"
  },
  {
    "id": "d-block-hostel",
    "name": "D-Block Men's Hostel",
    "shortName": "D-Block Mens Hostel (G+6)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.822097,
    "lon": 80.048759,
    "x": 494.8,
    "z": 122.0,
    "width": 30.0,
    "depth": 20.0,
    "rotY": -0.0,
    "floors": 7,
    "floorLabel": "G + 6 Men's Hostel (Lakeside)",
    "height": 24.0,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "sandBlue",
    "footprintShape": "RECT",
    "footprint": [
      [
        -15.0,
        -10.0
      ],
      [
        15.0,
        -10.0
      ],
      [
        15.0,
        10.0
      ],
      [
        -15.0,
        10.0
      ]
    ],
    "frontingRoadId": "hospital-south-road",
    "entranceLocal": [
      0.0,
      10.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant D verified SE of SRM General Hospital overlooking the Eastern Lake!",
    "glb": "/models/buildings/d-block-hostel.glb"
  },
  {
    "id": "transport-service-station",
    "name": "Maintenance Department & Transport Service Station",
    "shortName": "Maintenance & Transport",
    "zone": "Medical & Facilities",
    "category": "Transport",
    "lat": 12.8216,
    "lon": 80.049036,
    "x": 524.9,
    "z": 177.0,
    "width": 42.0,
    "depth": 26.0,
    "rotY": 3.1416,
    "floors": 2,
    "floorLabel": "G + 1 Campus Maintenance & Fleet Depot",
    "height": 8.2,
    "archPreset": "Workshop / Hangar",
    "archType": "sawtooth_workshop",
    "palette": "transit",
    "footprintShape": "RECT",
    "footprint": [
      [
        -21.0,
        -13.0
      ],
      [
        21.0,
        -13.0
      ],
      [
        21.0,
        13.0
      ],
      [
        -21.0,
        13.0
      ]
    ],
    "frontingRoadId": "hospital-south-road",
    "entranceLocal": [
      0.0,
      13.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant D verified Maintanence Department SE of Medical College overlooking Eastern Lake!",
    "glb": "/models/buildings/transport-service-station.glb"
  },
  {
    "id": "meenakshi-hostel",
    "name": "Meenakshi Women's Hostel Block",
    "shortName": "Meenakshi Hostel (G+4)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.822473,
    "lon": 80.04238,
    "x": -197.5,
    "z": 80.4,
    "width": 44.0,
    "depth": 24.0,
    "rotY": 1.5708,
    "floors": 5,
    "floorLabel": "G + 4 Women's Hostel",
    "height": 17.8,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "pinkWhite",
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
    "frontingRoadId": "ub-hostels-ns-avenue",
    "entranceLocal": [
      0.0,
      12.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant A/C verified Menakshi Hostel Block on east border of Campus Park",
    "glb": "/models/buildings/meenakshi-hostel.glb"
  },
  {
    "id": "campus-mosque",
    "name": "Campus Mosque & Prayer Hall",
    "shortName": "Mosque & Prayer Hall",
    "zone": "Medical & Facilities",
    "category": "Facilities",
    "lat": 12.822866,
    "lon": 80.04285,
    "x": -146.5,
    "z": 36.9,
    "width": 20.0,
    "depth": 16.0,
    "rotY": -1.5708,
    "floors": 1,
    "floorLabel": "Domed Mosque & Prayer Hall",
    "height": 12.2,
    "archPreset": "Administrative building",
    "archType": "mosque_dome",
    "palette": "offwhiteGreen",
    "footprintShape": "RECT",
    "footprint": [
      [
        -10.0,
        -8.0
      ],
      [
        10.0,
        -8.0
      ],
      [
        10.0,
        8.0
      ],
      [
        -10.0,
        8.0
      ]
    ],
    "frontingRoadId": "ub-hostels-ns-avenue",
    "entranceLocal": [
      0.0,
      8.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant C verified Mosque & Church site directly north of Kaari Hostel",
    "glb": "/models/buildings/campus-mosque.glb"
  },
  {
    "id": "campus-church",
    "name": "Campus Chapel / Evangelical Church",
    "shortName": "Campus Church",
    "zone": "Medical & Facilities",
    "category": "Facilities",
    "lat": 12.822889,
    "lon": 80.043483,
    "x": -77.8,
    "z": 34.4,
    "width": 16.0,
    "depth": 18.0,
    "rotY": 1.5708,
    "floors": 1,
    "floorLabel": "Gabled Chapel & Bell Steeple",
    "height": 12.5,
    "archPreset": "Administrative building",
    "archType": "church_steeple",
    "palette": "creamGold",
    "footprintShape": "T",
    "footprint": [
      [
        -8.0,
        -9.0
      ],
      [
        8.0,
        -9.0
      ],
      [
        8.0,
        -0.72
      ],
      [
        3.52,
        -0.72
      ],
      [
        3.52,
        9.0
      ],
      [
        -3.52,
        9.0
      ],
      [
        -3.52,
        -0.72
      ],
      [
        -8.0,
        -0.72
      ]
    ],
    "frontingRoadId": "hostel-inner-lane",
    "entranceLocal": [
      0.0,
      9.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant C verified beside Mosque north of Men's Hostels",
    "glb": "/models/buildings/campus-church.glb"
  },
  {
    "id": "kaari-hostel",
    "name": "Kaari Men's Hostel",
    "shortName": "Kaari Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.822473,
    "lon": 80.042869,
    "x": -144.5,
    "z": 80.4,
    "width": 34.0,
    "depth": 20.0,
    "rotY": -1.5708,
    "floors": 10,
    "floorLabel": "G + 9 Men's Hostel",
    "height": 34.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "sandTerracotta",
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
    "frontingRoadId": "ub-hostels-ns-avenue",
    "entranceLocal": [
      0.0,
      10.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant C verified Row 1 of Men's Hostel Column",
    "glb": "/models/buildings/kaari-hostel.glb"
  },
  {
    "id": "oori-hostel",
    "name": "Oori Men's Hostel",
    "shortName": "Oori Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.822079,
    "lon": 80.042869,
    "x": -144.5,
    "z": 124.0,
    "width": 34.0,
    "depth": 20.0,
    "rotY": -1.5708,
    "floors": 10,
    "floorLabel": "G + 9 AC Men's Hostel",
    "height": 34.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "ochre",
    "footprintShape": "L",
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
        -0.4
      ],
      [
        -2.04,
        -0.4
      ],
      [
        -2.04,
        10.0
      ],
      [
        -17.0,
        10.0
      ]
    ],
    "frontingRoadId": "ub-hostels-ns-avenue",
    "entranceLocal": [
      0.0,
      10.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant C verified Row 2 below Kaari Hostel",
    "glb": "/models/buildings/oori-hostel.glb"
  },
  {
    "id": "adhiyaman-hostel",
    "name": "Adhiyaman Men's Hostel",
    "shortName": "Adhiyaman Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.821686,
    "lon": 80.042869,
    "x": -144.5,
    "z": 167.5,
    "width": 34.0,
    "depth": 20.0,
    "rotY": -1.5708,
    "floors": 10,
    "floorLabel": "G + 9 Men's Hostel",
    "height": 34.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "creamBlue",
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
    "frontingRoadId": "ub-hostels-ns-avenue",
    "entranceLocal": [
      0.0,
      10.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant C verified Row 3 below Oori Hostel",
    "glb": "/models/buildings/adhiyaman-hostel.glb"
  },
  {
    "id": "nelson-mandela-hostel",
    "name": "Nelson Mandela AC Men's Hostel",
    "shortName": "Nelson Mandela Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.821262,
    "lon": 80.042878,
    "x": -143.5,
    "z": 214.4,
    "width": 36.0,
    "depth": 22.0,
    "rotY": -1.5708,
    "floors": 10,
    "floorLabel": "G + 9 Premium AC Hostel",
    "height": 34.5,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "blueCream",
    "footprintShape": "U",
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
        7.92,
        11.0
      ],
      [
        7.92,
        -0.44
      ],
      [
        -7.92,
        -0.44
      ],
      [
        -7.92,
        11.0
      ],
      [
        -18.0,
        11.0
      ]
    ],
    "frontingRoadId": "ub-hostels-ns-avenue",
    "entranceLocal": [
      0.0,
      11.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant C verified Row 4 below Adhiyaman Hostel \u2014 enterable ground reception lobby!",
    "glb": "/models/buildings/nelson-mandela-hostel.glb"
  },
  {
    "id": "agasthiyar-hostel",
    "name": "Agasthiyar Men's Hostel",
    "shortName": "Agasthiyar Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.820838,
    "lon": 80.042869,
    "x": -144.5,
    "z": 261.3,
    "width": 32.0,
    "depth": 20.0,
    "rotY": -1.5708,
    "floors": 10,
    "floorLabel": "G + 9 Men's Hostel",
    "height": 34.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "creamGold",
    "footprintShape": "RECT",
    "footprint": [
      [
        -16.0,
        -10.0
      ],
      [
        16.0,
        -10.0
      ],
      [
        16.0,
        10.0
      ],
      [
        -16.0,
        10.0
      ]
    ],
    "frontingRoadId": "ub-hostels-ns-avenue",
    "entranceLocal": [
      0.0,
      10.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant C verified Row 5 above Potheri Lake",
    "glb": "/models/buildings/agasthiyar-hostel.glb"
  },
  {
    "id": "paari-hostel",
    "name": "Paari Men's Hostel (G-Block)",
    "shortName": "Paari Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.82102,
    "lon": 80.042399,
    "x": -195.5,
    "z": 241.2,
    "width": 34.0,
    "depth": 20.0,
    "rotY": 1.5708,
    "floors": 10,
    "floorLabel": "G + 9 Men's Hostel",
    "height": 34.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "ochre",
    "footprintShape": "L",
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
        -0.4
      ],
      [
        -2.04,
        -0.4
      ],
      [
        -2.04,
        10.0
      ],
      [
        -17.0,
        10.0
      ]
    ],
    "frontingRoadId": "ub-hostels-ns-avenue",
    "entranceLocal": [
      0.0,
      10.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/paari-hostel.glb"
  },
  {
    "id": "west-hostel-mess",
    "name": "Annapoorna Men's Hostel Mess & Cool Bar",
    "shortName": "Men's Hostel Mess",
    "zone": "Hostels",
    "category": "Food & Cafeterias",
    "lat": 12.821686,
    "lon": 80.042408,
    "x": -194.5,
    "z": 167.5,
    "width": 30.0,
    "depth": 18.0,
    "rotY": 1.5708,
    "floors": 2,
    "floorLabel": "G + 1 Central Dining Hall & Cool Bar",
    "height": 8.4,
    "archPreset": "Cafeteria",
    "archType": "mess_hall",
    "palette": "terracottaCream",
    "footprintShape": "RECT",
    "footprint": [
      [
        -15.0,
        -9.0
      ],
      [
        15.0,
        -9.0
      ],
      [
        15.0,
        9.0
      ],
      [
        -15.0,
        9.0
      ]
    ],
    "frontingRoadId": "ub-hostels-ns-avenue",
    "entranceLocal": [
      0.0,
      9.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/west-hostel-mess.glb"
  },
  {
    "id": "sannasi-c-hostel",
    "name": "Sannasi Hostel Block C",
    "shortName": "Sannasi C Block (G+5)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.822462,
    "lon": 80.043903,
    "x": -32.2,
    "z": 81.7,
    "width": 32.0,
    "depth": 20.0,
    "rotY": -1.5708,
    "floors": 6,
    "floorLabel": "G + 5 Hostel Block",
    "height": 21.0,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "sandTerracotta",
    "footprintShape": "L",
    "footprint": [
      [
        -16.0,
        -10.0
      ],
      [
        16.0,
        -10.0
      ],
      [
        16.0,
        -0.4
      ],
      [
        -1.92,
        -0.4
      ],
      [
        -1.92,
        10.0
      ],
      [
        -16.0,
        10.0
      ]
    ],
    "frontingRoadId": "hostel-inner-lane",
    "entranceLocal": [
      0.0,
      10.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant C verified east of Kaari/Oori",
    "glb": "/models/buildings/sannasi-c-hostel.glb"
  },
  {
    "id": "sannasi-a-hostel",
    "name": "Sannasi Hostel Block A",
    "shortName": "Sannasi A Block (G+5)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.822539,
    "lon": 80.044605,
    "x": 44.0,
    "z": 73.1,
    "width": 28.0,
    "depth": 18.0,
    "rotY": 1.5708,
    "floors": 6,
    "floorLabel": "G + 5 Hostel Block",
    "height": 21.0,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "ochre",
    "footprintShape": "RECT",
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
        9.0
      ],
      [
        -14.0,
        9.0
      ]
    ],
    "frontingRoadId": "clock-tower-ns-spine",
    "entranceLocal": [
      0.0,
      9.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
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
    "lat": 12.822112,
    "lon": 80.044605,
    "x": 44.0,
    "z": 120.4,
    "width": 28.0,
    "depth": 18.0,
    "rotY": 1.5708,
    "floors": 6,
    "floorLabel": "G + 5 Hostel Block",
    "height": 21.0,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "sandTerracotta",
    "footprintShape": "RECT",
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
        9.0
      ],
      [
        -14.0,
        9.0
      ]
    ],
    "frontingRoadId": "clock-tower-ns-spine",
    "entranceLocal": [
      0.0,
      9.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/sannasi-b-hostel.glb"
  },
  {
    "id": "sannasi-mess",
    "name": "Sannasi Hostel Mess",
    "shortName": "Sannasi Hostel Mess",
    "zone": "Hostels",
    "category": "Food & Cafeterias",
    "lat": 12.821801,
    "lon": 80.043913,
    "x": -31.2,
    "z": 154.8,
    "width": 30.0,
    "depth": 22.0,
    "rotY": -1.5708,
    "floors": 2,
    "floorLabel": "G + 1 Sannasi Mess Complex",
    "height": 8.4,
    "archPreset": "Cafeteria",
    "archType": "mess_hall",
    "palette": "terracottaCream",
    "footprintShape": "RECT",
    "footprint": [
      [
        -15.0,
        -11.0
      ],
      [
        15.0,
        -11.0
      ],
      [
        15.0,
        11.0
      ],
      [
        -15.0,
        11.0
      ]
    ],
    "frontingRoadId": "hostel-inner-lane",
    "entranceLocal": [
      0.0,
      11.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant C verified directly south of Sannasi C Block",
    "glb": "/models/buildings/sannasi-mess.glb"
  },
  {
    "id": "shiva-temple",
    "name": "SRM Sri Shiva Temple",
    "shortName": "Shiva Temple",
    "zone": "Hostels",
    "category": "Facilities",
    "lat": 12.821568,
    "lon": 80.044647,
    "x": 48.5,
    "z": 180.6,
    "width": 13.0,
    "depth": 13.0,
    "rotY": 1.5708,
    "floors": 1,
    "floorLabel": "Shiva Temple Shrine",
    "height": 9.0,
    "archPreset": "Administrative building",
    "archType": "temple_gopuram",
    "palette": "temple",
    "footprintShape": "T",
    "footprint": [
      [
        -6.5,
        -6.5
      ],
      [
        6.5,
        -6.5
      ],
      [
        6.5,
        -0.52
      ],
      [
        2.86,
        -0.52
      ],
      [
        2.86,
        6.5
      ],
      [
        -2.86,
        6.5
      ],
      [
        -2.86,
        -0.52
      ],
      [
        -6.5,
        -0.52
      ]
    ],
    "frontingRoadId": "clock-tower-ns-spine",
    "entranceLocal": [
      0.0,
      6.5
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant C Om-icon verified SE of Sannasi Hostel Mess!",
    "glb": "/models/buildings/shiva-temple.glb"
  },
  {
    "id": "began-hostel",
    "name": "Began Men's Hostel",
    "shortName": "Began Hostel (G+4)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.820693,
    "lon": 80.043894,
    "x": -33.2,
    "z": 277.4,
    "width": 28.0,
    "depth": 18.0,
    "rotY": -1.5708,
    "floors": 5,
    "floorLabel": "G + 4 Residential Hostel",
    "height": 17.8,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "creamGold",
    "footprintShape": "RECT",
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
        9.0
      ],
      [
        -14.0,
        9.0
      ]
    ],
    "frontingRoadId": "hostel-inner-lane",
    "entranceLocal": [
      0.0,
      9.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/began-hostel.glb"
  },
  {
    "id": "kopperundevi-m-block",
    "name": "M Block / Kopperundevi Girls Hostel",
    "shortName": "M Block / Kopperundevi (G+15)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.821011,
    "lon": 80.045227,
    "x": 111.5,
    "z": 242.2,
    "width": 38.0,
    "depth": 26.0,
    "rotY": 3.1416,
    "floors": 16,
    "floorLabel": "G + 15 High-Rise Girls Hostel",
    "height": 55.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "pinkWhite",
    "footprintShape": "H",
    "footprint": [
      [
        -19.0,
        -13.0
      ],
      [
        -8.36,
        -13.0
      ],
      [
        -8.36,
        -4.68
      ],
      [
        8.36,
        -4.68
      ],
      [
        8.36,
        -13.0
      ],
      [
        19.0,
        -13.0
      ],
      [
        19.0,
        13.0
      ],
      [
        8.36,
        13.0
      ],
      [
        8.36,
        4.68
      ],
      [
        -8.36,
        4.68
      ],
      [
        -8.36,
        13.0
      ],
      [
        -19.0,
        13.0
      ]
    ],
    "frontingRoadId": "south-hostel-avenue",
    "entranceLocal": [
      0.0,
      13.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant C verified M Block (Girls Hostel) south of Sports Field overlooking Potheri Lake",
    "glb": "/models/buildings/kopperundevi-m-block.glb"
  },
  {
    "id": "n-block-hostel",
    "name": "N Block Premium AC Men's Hostel (G+19)",
    "shortName": "N Block Hostel (G+19)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.820911,
    "lon": 80.046831,
    "x": 285.6,
    "z": 253.2,
    "width": 36.0,
    "depth": 48.0,
    "rotY": 3.1416,
    "floors": 20,
    "floorLabel": "G + 19 Premium AC Skyscraper Hostel (2025\u201326)",
    "height": 66.5,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "ochre",
    "footprintShape": "H",
    "footprint": [
      [
        -18.0,
        -24.0
      ],
      [
        -7.92,
        -24.0
      ],
      [
        -7.92,
        -8.64
      ],
      [
        7.92,
        -8.64
      ],
      [
        7.92,
        -24.0
      ],
      [
        18.0,
        -24.0
      ],
      [
        18.0,
        24.0
      ],
      [
        7.92,
        24.0
      ],
      [
        7.92,
        8.64
      ],
      [
        -7.92,
        8.64
      ],
      [
        -7.92,
        24.0
      ],
      [
        -18.0,
        24.0
      ]
    ],
    "frontingRoadId": "south-hostel-avenue",
    "entranceLocal": [
      0.0,
      24.0
    ],
    "enterable": true,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "OSM Quadrant C/D & 2025-26 SRMIST verified G+19 (20-floor) north-facing flagship residential tower!",
    "glb": "/models/buildings/n-block-hostel.glb"
  },
  {
    "id": "kalpana-chawla-hostel",
    "name": "Kalpana Chawla AC Women's Hostel",
    "shortName": "Kalpana Chawla Hostel (G+5)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.821047,
    "lon": 80.045829,
    "x": 176.8,
    "z": 238.2,
    "width": 28.0,
    "depth": 18.0,
    "rotY": 3.1416,
    "floors": 6,
    "floorLabel": "G + 5 AC Women's Hostel",
    "height": 21.0,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "blueCream",
    "footprintShape": "RECT",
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
        9.0
      ],
      [
        -14.0,
        9.0
      ]
    ],
    "frontingRoadId": "south-hostel-avenue",
    "entranceLocal": [
      0.0,
      9.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/kalpana-chawla-hostel.glb"
  },
  {
    "id": "manoranjitham-hostel",
    "name": "Manoranjitham Hostel (K-Block)",
    "shortName": "Manoranjitham Hostel (G+9)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.821041,
    "lon": 80.04628,
    "x": 225.8,
    "z": 238.8,
    "width": 30.0,
    "depth": 19.0,
    "rotY": 3.1416,
    "floors": 10,
    "floorLabel": "G + 9 Hostel Tower",
    "height": 34.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "ochre",
    "footprintShape": "L",
    "footprint": [
      [
        -15.0,
        -9.5
      ],
      [
        15.0,
        -9.5
      ],
      [
        15.0,
        -0.38
      ],
      [
        -1.8,
        -0.38
      ],
      [
        -1.8,
        9.5
      ],
      [
        -15.0,
        9.5
      ]
    ],
    "frontingRoadId": "south-hostel-avenue",
    "entranceLocal": [
      0.0,
      9.5
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/manoranjitham-hostel.glb"
  },
  {
    "id": "mullai-hostel",
    "name": "Mullai Women's Hostel",
    "shortName": "Mullai Hostel (G+6)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.820369,
    "lon": 80.044004,
    "x": -21.3,
    "z": 313.2,
    "width": 25.0,
    "depth": 16.0,
    "rotY": -0.0,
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
    "frontingRoadId": "potheri-lake-perimeter-road",
    "entranceLocal": [
      0.0,
      8.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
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
    "lat": 12.820369,
    "lon": 80.044507,
    "x": 33.3,
    "z": 313.2,
    "width": 25.0,
    "depth": 16.0,
    "rotY": -0.0,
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
        -8.0
      ],
      [
        12.5,
        -8.0
      ],
      [
        12.5,
        8.0
      ],
      [
        -12.5,
        8.0
      ]
    ],
    "frontingRoadId": "potheri-lake-perimeter-road",
    "entranceLocal": [
      0.0,
      8.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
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
    "lat": 12.820369,
    "lon": 80.045879,
    "x": 182.2,
    "z": 313.2,
    "width": 26.0,
    "depth": 16.0,
    "rotY": -0.0,
    "floors": 7,
    "floorLabel": "G + 6 Women's Hostel",
    "height": 24.2,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "creamGold",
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
    "frontingRoadId": "potheri-lake-perimeter-road",
    "entranceLocal": [
      0.0,
      8.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/malligai-hostel.glb"
  },
  {
    "id": "senbagam-hostel",
    "name": "Senbagam Women's Hostel",
    "shortName": "Senbagam Hostel (G+5)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.820369,
    "lon": 80.04339,
    "x": -87.9,
    "z": 313.2,
    "width": 26.0,
    "depth": 16.0,
    "rotY": -0.0,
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
    "frontingRoadId": "potheri-lake-perimeter-road",
    "entranceLocal": [
      0.0,
      8.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/senbagam-hostel.glb"
  },
  {
    "id": "east-hostel-mess",
    "name": "Girls Hostel Central Mess & Vanga Laundry",
    "shortName": "Girls Hostel Mess",
    "zone": "Hostels",
    "category": "Food & Cafeterias",
    "lat": 12.820369,
    "lon": 80.042991,
    "x": -131.2,
    "z": 313.2,
    "width": 26.0,
    "depth": 16.0,
    "rotY": -0.0,
    "floors": 2,
    "floorLabel": "G + 1 Women's Dining Hall",
    "height": 8.4,
    "archPreset": "Cafeteria",
    "archType": "mess_hall",
    "palette": "terracottaCream",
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
    "frontingRoadId": "potheri-lake-perimeter-road",
    "entranceLocal": [
      0.0,
      8.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/east-hostel-mess.glb"
  },
  {
    "id": "esq-a-hostel",
    "name": "ESQ Hostel Block A",
    "shortName": "ESQ Hostel A (G+4)",
    "zone": "Hostels",
    "category": "Hostels",
    "lat": 12.825288,
    "lon": 80.047819,
    "x": 392.8,
    "z": -231.0,
    "width": 26.0,
    "depth": 16.0,
    "rotY": -0.0,
    "floors": 5,
    "floorLabel": "G + 4 Engineering Staff Quarters Hostel",
    "height": 17.5,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "creamBlue",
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
    "frontingRoadId": "ne-hostel-road",
    "entranceLocal": [
      0.0,
      8.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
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
    "lat": 12.825288,
    "lon": 80.048467,
    "x": 463.2,
    "z": -231.0,
    "width": 26.0,
    "depth": 16.0,
    "rotY": -0.0,
    "floors": 5,
    "floorLabel": "G + 4 Engineering Staff Quarters Hostel",
    "height": 17.5,
    "archPreset": "Hostel",
    "archType": "hostel_midrise",
    "palette": "creamBlue",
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
    "frontingRoadId": "ne-hostel-road",
    "entranceLocal": [
      0.0,
      8.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/esq-b-hostel.glb"
  },
  {
    "id": "campus-laundry",
    "name": "Vanga Laundry & Central Student Laundry",
    "shortName": "Vanga Central Laundry",
    "zone": "Hostels",
    "category": "Facilities",
    "lat": 12.825279,
    "lon": 80.049035,
    "x": 524.8,
    "z": -230.0,
    "width": 20.0,
    "depth": 14.0,
    "rotY": -0.0,
    "floors": 2,
    "floorLabel": "G + 1 Automated Hostel Laundry",
    "height": 7.6,
    "archPreset": "Small commercial shop",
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
    "frontingRoadId": "ne-hostel-road",
    "entranceLocal": [
      0.0,
      7.0
    ],
    "enterable": false,
    "verificationStatus": "APPROXIMATE",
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
    "lat": 12.824877,
    "lon": 80.04794,
    "x": 406.0,
    "z": -185.5,
    "width": 36.0,
    "depth": 22.0,
    "rotY": 3.1416,
    "floors": 9,
    "floorLabel": "G + 8 International Residence & Dining",
    "height": 31.0,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "cyanWhite",
    "footprintShape": "L",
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
        -0.44
      ],
      [
        -2.16,
        -0.44
      ],
      [
        -2.16,
        11.0
      ],
      [
        -18.0,
        11.0
      ]
    ],
    "frontingRoadId": "ne-hostel-road",
    "entranceLocal": [
      0.0,
      11.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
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
    "lat": 12.824877,
    "lon": 80.048792,
    "x": 498.4,
    "z": -185.5,
    "width": 34.0,
    "depth": 22.0,
    "rotY": 3.1416,
    "floors": 8,
    "floorLabel": "G + 7 International Residence",
    "height": 27.8,
    "archPreset": "Hostel",
    "archType": "hostel_tower",
    "palette": "tealWhite",
    "footprintShape": "RECT",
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
        11.0
      ],
      [
        -17.0,
        11.0
      ]
    ],
    "frontingRoadId": "ne-hostel-road",
    "entranceLocal": [
      0.0,
      11.0
    ],
    "enterable": false,
    "verificationStatus": "VERIFIED",
    "officialSqFt": null,
    "notes": "",
    "glb": "/models/buildings/green-pearl-hostel.glb"
  }
];
