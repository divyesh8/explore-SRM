// AUTO-GENERATED — Forward WGS84 Road Centrelines, Roundabouts, Boundary & Green Zones
export interface RoadCentreline {
  id: string;
  name: string;
  width: number;
  median: boolean;
  geoPoints: [number, number][];
  points: [number, number][];
}
export interface RoundaboutDef {
  id: string;
  name: string;
  lat: number;
  lon: number;
  x: number;
  z: number;
  outerR: number;
  innerR: number;
}
export interface OrientedZoneBox {
  id: string;
  name: string;
  kind: 'lawn' | 'field' | 'water' | 'parking';
  lat: number;
  lon: number;
  x: number;
  z: number;
  width: number;
  depth: number;
  rotY: number;
}
export const ROAD_CENTRELINES: RoadCentreline[] = [
  {
    "id": "gst-highway",
    "name": "GST Road (NH-32 / NH-45)",
    "width": 16.0,
    "median": true,
    "geoPoints": [
      [
        12.8186,
        80.03633
      ],
      [
        12.8213,
        80.03828
      ],
      [
        12.82355,
        80.03991
      ],
      [
        12.8266,
        80.04212
      ],
      [
        12.828,
        80.04314
      ]
    ],
    "points": [
      [
        -607.2,
        398.3
      ],
      [
        -454.8,
        183.2
      ],
      [
        -327.5,
        4.0
      ],
      [
        -154.7,
        -239.0
      ],
      [
        -75.0,
        -350.5
      ]
    ]
  },
  {
    "id": "arch-gate-avenue",
    "name": "Main Arch Gate Entrance Road",
    "width": 13.0,
    "median": true,
    "geoPoints": [
      [
        12.8213,
        80.03828
      ],
      [
        12.82085,
        80.03935
      ]
    ],
    "points": [
      [
        -454.8,
        183.2
      ],
      [
        -371.2,
        219.0
      ]
    ]
  },
  {
    "id": "college-road-main",
    "name": "College Road (Main Campus Spine)",
    "width": 12.0,
    "median": true,
    "geoPoints": [
      [
        12.82085,
        80.03935
      ],
      [
        12.82175,
        80.04145
      ],
      [
        12.82245,
        80.04285
      ],
      [
        12.823,
        80.0437
      ]
    ],
    "points": [
      [
        -371.2,
        219.0
      ],
      [
        -207.1,
        147.4
      ],
      [
        -97.7,
        91.6
      ],
      [
        -31.3,
        47.8
      ]
    ]
  },
  {
    "id": "west-intra-connector",
    "name": "Intra-College Bus & Frontage Road",
    "width": 10.0,
    "median": false,
    "geoPoints": [
      [
        12.82085,
        80.03935
      ],
      [
        12.82225,
        80.03955
      ],
      [
        12.82338,
        80.04055
      ]
    ],
    "points": [
      [
        -371.2,
        219.0
      ],
      [
        -355.6,
        107.5
      ],
      [
        -277.4,
        17.5
      ]
    ]
  },
  {
    "id": "gate4-ub-avenue",
    "name": "University Building & Gate 4 Avenue",
    "width": 12.0,
    "median": true,
    "geoPoints": [
      [
        12.82355,
        80.03991
      ],
      [
        12.82338,
        80.04055
      ],
      [
        12.823,
        80.0437
      ]
    ],
    "points": [
      [
        -327.5,
        4.0
      ],
      [
        -277.4,
        17.5
      ],
      [
        -31.3,
        47.8
      ]
    ]
  },
  {
    "id": "ub-north-service",
    "name": "Annexure-II North Loop",
    "width": 9.5,
    "median": false,
    "geoPoints": [
      [
        12.82338,
        80.04055
      ],
      [
        12.82435,
        80.04135
      ],
      [
        12.82435,
        80.04405
      ]
    ],
    "points": [
      [
        -277.4,
        17.5
      ],
      [
        -214.9,
        -59.7
      ],
      [
        -3.9,
        -59.7
      ]
    ]
  },
  {
    "id": "engg-quad-loop",
    "name": "Main Campus Engineering & Hangar Road",
    "width": 10.0,
    "median": false,
    "geoPoints": [
      [
        12.82085,
        80.03935
      ],
      [
        12.82005,
        80.04045
      ],
      [
        12.82075,
        80.04265
      ],
      [
        12.82145,
        80.04465
      ],
      [
        12.82235,
        80.04555
      ]
    ],
    "points": [
      [
        -371.2,
        219.0
      ],
      [
        -285.3,
        282.8
      ],
      [
        -113.3,
        227.0
      ],
      [
        43.0,
        171.3
      ],
      [
        113.3,
        99.6
      ]
    ]
  },
  {
    "id": "engg-mid-cross",
    "name": "CRC & Mechanical Connector Lane",
    "width": 8.5,
    "median": false,
    "geoPoints": [
      [
        12.82175,
        80.04145
      ],
      [
        12.82075,
        80.04265
      ]
    ],
    "points": [
      [
        -207.1,
        147.4
      ],
      [
        -113.3,
        227.0
      ]
    ]
  },
  {
    "id": "engg-east-cross",
    "name": "ESB & Hangar Cross Road",
    "width": 8.5,
    "median": false,
    "geoPoints": [
      [
        12.82245,
        80.04285
      ],
      [
        12.82145,
        80.04465
      ]
    ],
    "points": [
      [
        -97.7,
        91.6
      ],
      [
        43.0,
        171.3
      ]
    ]
  },
  {
    "id": "java-vendhar-ave",
    "name": "Java Green & Vendhar Square Promenade",
    "width": 11.5,
    "median": false,
    "geoPoints": [
      [
        12.823,
        80.0437
      ],
      [
        12.82375,
        80.04595
      ]
    ],
    "points": [
      [
        -31.3,
        47.8
      ],
      [
        144.6,
        -11.9
      ]
    ]
  },
  {
    "id": "tech-park-spine",
    "name": "Annexure-I & Tech Park Boulevard",
    "width": 12.5,
    "median": true,
    "geoPoints": [
      [
        12.823,
        80.0437
      ],
      [
        12.82435,
        80.04405
      ],
      [
        12.82515,
        80.04435
      ],
      [
        12.82635,
        80.04475
      ]
    ],
    "points": [
      [
        -31.3,
        47.8
      ],
      [
        -3.9,
        -59.7
      ],
      [
        19.5,
        -123.5
      ],
      [
        50.8,
        -219.0
      ]
    ]
  },
  {
    "id": "annexure1-west-loop",
    "name": "BEL, MBA & Architecture Studio Road",
    "width": 10.0,
    "median": false,
    "geoPoints": [
      [
        12.82435,
        80.04135
      ],
      [
        12.82625,
        80.04285
      ],
      [
        12.82635,
        80.04475
      ]
    ],
    "points": [
      [
        -214.9,
        -59.7
      ],
      [
        -97.7,
        -211.1
      ],
      [
        50.8,
        -219.0
      ]
    ]
  },
  {
    "id": "hotel-gst-link",
    "name": "SRM Hotel & North Gate Road",
    "width": 10.0,
    "median": false,
    "geoPoints": [
      [
        12.8266,
        80.04212
      ],
      [
        12.82625,
        80.04285
      ]
    ],
    "points": [
      [
        -154.7,
        -239.0
      ],
      [
        -97.7,
        -211.1
      ]
    ]
  },
  {
    "id": "tech-park-concourse",
    "name": "Tech Park & Auditorium Concourse",
    "width": 11.5,
    "median": false,
    "geoPoints": [
      [
        12.82515,
        80.04435
      ],
      [
        12.82505,
        80.04685
      ],
      [
        12.82375,
        80.04595
      ]
    ],
    "points": [
      [
        19.5,
        -123.5
      ],
      [
        214.9,
        -115.5
      ],
      [
        144.6,
        -11.9
      ]
    ]
  },
  {
    "id": "raman-research-road",
    "name": "Raman Research Park North Avenue",
    "width": 10.0,
    "median": false,
    "geoPoints": [
      [
        12.82635,
        80.04475
      ],
      [
        12.82645,
        80.04705
      ],
      [
        12.82505,
        80.04685
      ]
    ],
    "points": [
      [
        50.8,
        -219.0
      ],
      [
        230.5,
        -227.0
      ],
      [
        214.9,
        -115.5
      ]
    ]
  },
  {
    "id": "sports-east-ave",
    "name": "Aquatic & Sports Complex Road",
    "width": 10.5,
    "median": false,
    "geoPoints": [
      [
        12.82375,
        80.04595
      ],
      [
        12.8233,
        80.04785
      ]
    ],
    "points": [
      [
        144.6,
        -11.9
      ],
      [
        293.1,
        23.9
      ]
    ]
  },
  {
    "id": "mahatma-gandhi-hospital-rd",
    "name": "Mahatma Gandhi Hospital Avenue",
    "width": 12.0,
    "median": true,
    "geoPoints": [
      [
        12.823,
        80.0437
      ],
      [
        12.82235,
        80.04555
      ],
      [
        12.8218,
        80.04765
      ]
    ],
    "points": [
      [
        -31.3,
        47.8
      ],
      [
        113.3,
        99.6
      ],
      [
        277.4,
        143.4
      ]
    ]
  },
  {
    "id": "medical-precinct-spine",
    "name": "SRM Global & Medical Hospital Spine",
    "width": 11.5,
    "median": false,
    "geoPoints": [
      [
        12.8233,
        80.04785
      ],
      [
        12.8218,
        80.04765
      ],
      [
        12.8198,
        80.04795
      ]
    ],
    "points": [
      [
        293.1,
        23.9
      ],
      [
        277.4,
        143.4
      ],
      [
        300.9,
        302.7
      ]
    ]
  },
  {
    "id": "west-mens-hostel-loop",
    "name": "Paari, Kaari & Oori Hostel Road",
    "width": 9.5,
    "median": false,
    "geoPoints": [
      [
        12.82005,
        80.04045
      ],
      [
        12.81925,
        80.03945
      ],
      [
        12.81945,
        80.04235
      ],
      [
        12.82075,
        80.04265
      ]
    ],
    "points": [
      [
        -285.3,
        282.8
      ],
      [
        -363.4,
        346.5
      ],
      [
        -136.8,
        330.6
      ],
      [
        -113.3,
        227.0
      ]
    ]
  },
  {
    "id": "womens-hostel-loop",
    "name": "Meenakshi & Manoranjitham Hostel Road",
    "width": 9.5,
    "median": false,
    "geoPoints": [
      [
        12.82075,
        80.04265
      ],
      [
        12.81965,
        80.04295
      ],
      [
        12.81995,
        80.04605
      ],
      [
        12.82145,
        80.04465
      ]
    ],
    "points": [
      [
        -113.3,
        227.0
      ],
      [
        -89.9,
        314.6
      ],
      [
        152.4,
        290.7
      ],
      [
        43.0,
        171.3
      ]
    ]
  },
  {
    "id": "sannasi-east-hostel-loop",
    "name": "Sannasi, Kopperundevi & International Hostel Road",
    "width": 10.0,
    "median": false,
    "geoPoints": [
      [
        12.82505,
        80.04685
      ],
      [
        12.82535,
        80.04935
      ],
      [
        12.82355,
        80.04915
      ],
      [
        12.8233,
        80.04785
      ]
    ],
    "points": [
      [
        214.9,
        -115.5
      ],
      [
        410.3,
        -139.4
      ],
      [
        394.7,
        4.0
      ],
      [
        293.1,
        23.9
      ]
    ]
  },
  {
    "id": "north-hostel-spur",
    "name": "Agasthiyar, Kopperundevi & ESQ Hostel Road",
    "width": 9.0,
    "median": false,
    "geoPoints": [
      [
        12.82645,
        80.04705
      ],
      [
        12.82675,
        80.04945
      ],
      [
        12.82535,
        80.04935
      ]
    ],
    "points": [
      [
        230.5,
        -227.0
      ],
      [
        418.1,
        -250.9
      ],
      [
        410.3,
        -139.4
      ]
    ]
  }
];
export const ROUNDABOUTS: RoundaboutDef[] = [
  {
    "id": "clock-tower-roundabout",
    "name": "Clock Tower Roundabout",
    "lat": 12.823,
    "lon": 80.0437,
    "x": -31.3,
    "z": 47.8,
    "outerR": 17.5,
    "innerR": 7.8
  },
  {
    "id": "entrance-plaza-circle",
    "name": "Main Entrance Circle",
    "lat": 12.82085,
    "lon": 80.03935,
    "x": -371.2,
    "z": 219.0,
    "outerR": 12.0,
    "innerR": 4.8
  },
  {
    "id": "tech-park-circle",
    "name": "Tech Park Junction Circle",
    "lat": 12.82515,
    "lon": 80.04435,
    "x": 19.5,
    "z": -123.5,
    "outerR": 12.5,
    "innerR": 5.0
  },
  {
    "id": "auditorium-circle",
    "name": "Auditorium & Sports Circle",
    "lat": 12.82375,
    "lon": 80.04595,
    "x": 144.6,
    "z": -11.9,
    "outerR": 12.0,
    "innerR": 4.8
  }
];
export const CAMPUS_WALL_SEGMENTS: [number, number][][] = [
  [
    [
      -587.7,
      406.2
    ],
    [
      -447.0,
      208.7
    ]
  ],
  [
    [
      -424.4,
      176.8
    ],
    [
      -314.2,
      22.3
    ]
  ],
  [
    [
      -294.6,
      -4.8
    ],
    [
      -59.4,
      -334.5
    ]
  ]
];
export const RAILWAY_CORRIDOR: [number, number][] = [
  [
    -642.4,
    378.4
  ],
  [
    -109.4,
    -370.4
  ]
];
export const ORIENTED_GREEN_ZONES: OrientedZoneBox[] = [
  {
    "id": "potheri-lake",
    "name": "Potheri Lake",
    "kind": "water",
    "lat": 12.820184,
    "lon": 80.036502,
    "x": -593.8,
    "z": 272.1,
    "width": 95,
    "depth": 64,
    "rotY": 0.9544
  },
  {
    "id": "campus-park",
    "name": "SRM Campus Park",
    "kind": "lawn",
    "lat": 12.824026,
    "lon": 80.042862,
    "x": -96.8,
    "z": -33.9,
    "width": 48,
    "depth": 30,
    "rotY": 3.1416
  },
  {
    "id": "ub-front-garden",
    "name": "University Building Heritage Lawn",
    "kind": "lawn",
    "lat": 12.823398,
    "lon": 80.041767,
    "x": -182.3,
    "z": 16.1,
    "width": 56,
    "depth": 10,
    "rotY": -0.1225
  },
  {
    "id": "sports-ground-field",
    "name": "SRM Sports Ground Turf",
    "kind": "field",
    "lat": 12.822677,
    "lon": 80.046583,
    "x": 194.0,
    "z": 73.5,
    "width": 58,
    "depth": 36,
    "rotY": -0.2608
  }
];
export const ORIENTED_PARKING_ZONES: OrientedZoneBox[] = [
  {
    "id": "gate-parking",
    "name": "Arch Gate & Bus Stand Parking",
    "kind": "parking",
    "lat": 12.822619,
    "lon": 80.040164,
    "x": -307.6,
    "z": 78.1,
    "width": 24,
    "depth": 13,
    "rotY": -2.2862
  },
  {
    "id": "tech-park-parking",
    "name": "Tech Park Two-Wheeler Parking",
    "kind": "parking",
    "lat": 12.825845,
    "lon": 80.044336,
    "x": 18.4,
    "z": -178.8,
    "width": 24,
    "depth": 13,
    "rotY": 1.2541
  },
  {
    "id": "hospital-parking",
    "name": "Global Hospitals Visitor Parking",
    "kind": "parking",
    "lat": 12.822504,
    "lon": 80.047515,
    "x": 266.9,
    "z": 87.3,
    "width": 22,
    "depth": 13,
    "rotY": 1.4402
  }
];
