// AUTO-GENERATED — True 1:1 OpenStreetMap Road Centrelines, Lakes, Walkways & Open Spaces
export interface RoadCentreline {
  id: string;
  name: string;
  width: number;
  median: boolean;
  kind: 'arterial' | 'primary' | 'secondary';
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
export interface WaterPolygonDef {
  id: string;
  name: string;
  points: [number, number][];
}
export interface CoveredWalkwayDef {
  id: string;
  name: string;
  p1: [number, number];
  p2: [number, number];
  width: number;
}
export interface OrientedZoneBox {
  id: string;
  name: string;
  kind: 'lawn' | 'field' | 'stadium' | 'water' | 'parking';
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
    "id": "nh-service-road",
    "name": "NH32 Service Road (Potheri \u2013 SRM Frontage)",
    "width": 8.0,
    "median": false,
    "kind": "primary",
    "points": [
      [
        -995.0,
        578.0
      ],
      [
        -845.0,
        480.0
      ],
      [
        -725.0,
        306.0
      ],
      [
        -691.0,
        256.0
      ],
      [
        -540.0,
        38.0
      ],
      [
        -360.0,
        -220.0
      ],
      [
        -185.0,
        -472.0
      ]
    ],
    "geoPoints": [
      [
        12.817975,
        80.035033
      ],
      [
        12.818861,
        80.036415
      ],
      [
        12.820434,
        80.037521
      ],
      [
        12.820886,
        80.037834
      ],
      [
        12.822857,
        80.039225
      ],
      [
        12.825189,
        80.040883
      ],
      [
        12.827466,
        80.042496
      ]
    ]
  },
  {
    "id": "arch-gate-avenue",
    "name": "SRM Gate No. 4 / Main Arch Gate Avenue",
    "width": 13.0,
    "median": true,
    "kind": "primary",
    "points": [
      [
        -691.0,
        256.0
      ],
      [
        -575.0,
        255.0
      ]
    ],
    "geoPoints": [
      [
        12.820886,
        80.037834
      ],
      [
        12.820895,
        80.038903
      ]
    ]
  },
  {
    "id": "sw-main-north-rd",
    "name": "Hi-Tech & Mechanical Road",
    "width": 10.5,
    "median": false,
    "kind": "primary",
    "points": [
      [
        -575.0,
        255.0
      ],
      [
        -460.0,
        175.0
      ],
      [
        -365.0,
        240.0
      ]
    ],
    "geoPoints": [
      [
        12.820895,
        80.038903
      ],
      [
        12.821618,
        80.039962
      ],
      [
        12.821031,
        80.040837
      ]
    ]
  },
  {
    "id": "sw-main-spine-rd",
    "name": "Main Campus College Road",
    "width": 11.0,
    "median": false,
    "kind": "primary",
    "points": [
      [
        -575.0,
        255.0
      ],
      [
        -465.0,
        325.0
      ],
      [
        -355.0,
        255.0
      ]
    ],
    "geoPoints": [
      [
        12.820895,
        80.038903
      ],
      [
        12.820262,
        80.039916
      ],
      [
        12.820895,
        80.040929
      ]
    ]
  },
  {
    "id": "sw-main-south-rd",
    "name": "Electrical Sciences & Workshop Road",
    "width": 10.0,
    "median": false,
    "kind": "secondary",
    "points": [
      [
        -640.0,
        345.0
      ],
      [
        -505.0,
        425.0
      ],
      [
        -355.0,
        335.0
      ]
    ],
    "geoPoints": [
      [
        12.820081,
        80.038304
      ],
      [
        12.819358,
        80.039547
      ],
      [
        12.820172,
        80.040929
      ]
    ]
  },
  {
    "id": "sw-main-cross-rd",
    "name": "CRC & Main Block Cross Lane",
    "width": 9.5,
    "median": false,
    "kind": "secondary",
    "points": [
      [
        -575.0,
        255.0
      ],
      [
        -640.0,
        345.0
      ]
    ],
    "geoPoints": [
      [
        12.820895,
        80.038903
      ],
      [
        12.820081,
        80.038304
      ]
    ]
  },
  {
    "id": "sw-hangar-connector",
    "name": "Automobile & Hangar Connector",
    "width": 10.0,
    "median": false,
    "kind": "secondary",
    "points": [
      [
        -465.0,
        325.0
      ],
      [
        -505.0,
        425.0
      ]
    ],
    "geoPoints": [
      [
        12.820262,
        80.039916
      ],
      [
        12.819358,
        80.039547
      ]
    ]
  },
  {
    "id": "west-lake-road",
    "name": "SRM West Lake & Out Gate Road",
    "width": 12.0,
    "median": false,
    "kind": "primary",
    "points": [
      [
        -360.0,
        -220.0
      ],
      [
        -375.0,
        -155.0
      ],
      [
        -380.0,
        0.0
      ],
      [
        -365.0,
        240.0
      ],
      [
        -355.0,
        255.0
      ],
      [
        -355.0,
        335.0
      ]
    ],
    "geoPoints": [
      [
        12.825189,
        80.040883
      ],
      [
        12.824601,
        80.040745
      ],
      [
        12.8232,
        80.040699
      ],
      [
        12.821031,
        80.040837
      ],
      [
        12.820895,
        80.040929
      ],
      [
        12.820172,
        80.040929
      ]
    ]
  },
  {
    "id": "main-central-avenue",
    "name": "SRM Central Avenue (UB \u2013 Clock Tower \u2013 Hospital Road)",
    "width": 14.0,
    "median": true,
    "kind": "arterial",
    "points": [
      [
        -380.0,
        0.0
      ],
      [
        -170.0,
        0.0
      ],
      [
        68.0,
        0.0
      ],
      [
        340.0,
        0.0
      ],
      [
        420.0,
        0.0
      ]
    ],
    "geoPoints": [
      [
        12.8232,
        80.040699
      ],
      [
        12.8232,
        80.042634
      ],
      [
        12.8232,
        80.044826
      ],
      [
        12.8232,
        80.047332
      ],
      [
        12.8232,
        80.048069
      ]
    ]
  },
  {
    "id": "srm-auditorium-road",
    "name": "SRM Auditorium Road",
    "width": 12.0,
    "median": true,
    "kind": "primary",
    "points": [
      [
        -375.0,
        -155.0
      ],
      [
        -170.0,
        -155.0
      ],
      [
        68.0,
        -155.0
      ],
      [
        340.0,
        -155.0
      ]
    ],
    "geoPoints": [
      [
        12.824601,
        80.040745
      ],
      [
        12.824601,
        80.042634
      ],
      [
        12.824601,
        80.044826
      ],
      [
        12.824601,
        80.047332
      ]
    ]
  },
  {
    "id": "ub-hostels-ns-avenue",
    "name": "University & Men's Hostels Avenue",
    "width": 11.0,
    "median": false,
    "kind": "primary",
    "points": [
      [
        -170.0,
        -320.0
      ],
      [
        -170.0,
        -155.0
      ],
      [
        -170.0,
        0.0
      ],
      [
        -170.0,
        335.0
      ]
    ],
    "geoPoints": [
      [
        12.826093,
        80.042634
      ],
      [
        12.824601,
        80.042634
      ],
      [
        12.8232,
        80.042634
      ],
      [
        12.820172,
        80.042634
      ]
    ]
  },
  {
    "id": "clock-tower-ns-spine",
    "name": "Swami Vivekananda & Clock Tower Road",
    "width": 12.0,
    "median": false,
    "kind": "primary",
    "points": [
      [
        68.0,
        -320.0
      ],
      [
        68.0,
        -155.0
      ],
      [
        68.0,
        0.0
      ],
      [
        68.0,
        215.0
      ],
      [
        68.0,
        335.0
      ]
    ],
    "geoPoints": [
      [
        12.826093,
        80.044826
      ],
      [
        12.824601,
        80.044826
      ],
      [
        12.8232,
        80.044826
      ],
      [
        12.821257,
        80.044826
      ],
      [
        12.820172,
        80.044826
      ]
    ]
  },
  {
    "id": "hostel-inner-lane",
    "name": "Sannasi & Men's Hostel Lane",
    "width": 9.5,
    "median": false,
    "kind": "secondary",
    "points": [
      [
        -56.0,
        0.0
      ],
      [
        -56.0,
        215.0
      ],
      [
        -56.0,
        335.0
      ]
    ],
    "geoPoints": [
      [
        12.8232,
        80.043684
      ],
      [
        12.821257,
        80.043684
      ],
      [
        12.820172,
        80.043684
      ]
    ]
  },
  {
    "id": "south-hostel-avenue",
    "name": "M-Block & N-Block Hostel Avenue",
    "width": 10.5,
    "median": false,
    "kind": "secondary",
    "points": [
      [
        -56.0,
        215.0
      ],
      [
        68.0,
        215.0
      ],
      [
        340.0,
        215.0
      ]
    ],
    "geoPoints": [
      [
        12.821257,
        80.043684
      ],
      [
        12.821257,
        80.044826
      ],
      [
        12.821257,
        80.047332
      ]
    ]
  },
  {
    "id": "potheri-lake-perimeter-road",
    "name": "Potheri Lakefront Perimeter Road",
    "width": 11.5,
    "median": false,
    "kind": "primary",
    "points": [
      [
        -355.0,
        335.0
      ],
      [
        -170.0,
        335.0
      ],
      [
        -56.0,
        335.0
      ],
      [
        68.0,
        335.0
      ],
      [
        340.0,
        335.0
      ],
      [
        610.0,
        365.0
      ]
    ],
    "geoPoints": [
      [
        12.820172,
        80.040929
      ],
      [
        12.820172,
        80.042634
      ],
      [
        12.820172,
        80.043684
      ],
      [
        12.820172,
        80.044826
      ],
      [
        12.820172,
        80.047332
      ],
      [
        12.819901,
        80.04982
      ]
    ]
  },
  {
    "id": "pf-hostel-road",
    "name": "PF HOSTEL ROAD",
    "width": 12.5,
    "median": false,
    "kind": "arterial",
    "points": [
      [
        340.0,
        335.0
      ],
      [
        340.0,
        215.0
      ],
      [
        340.0,
        0.0
      ],
      [
        340.0,
        -105.0
      ],
      [
        340.0,
        -155.0
      ],
      [
        340.0,
        -295.0
      ],
      [
        510.0,
        -295.0
      ],
      [
        565.0,
        -425.0
      ]
    ],
    "geoPoints": [
      [
        12.820172,
        80.047332
      ],
      [
        12.821257,
        80.047332
      ],
      [
        12.8232,
        80.047332
      ],
      [
        12.824149,
        80.047332
      ],
      [
        12.824601,
        80.047332
      ],
      [
        12.825867,
        80.047332
      ],
      [
        12.825867,
        80.048899
      ],
      [
        12.827042,
        80.049405
      ]
    ]
  },
  {
    "id": "global-hospital-side-road",
    "name": "Global Hospital side road",
    "width": 10.5,
    "median": false,
    "kind": "primary",
    "points": [
      [
        340.0,
        -105.0
      ],
      [
        620.0,
        -105.0
      ]
    ],
    "geoPoints": [
      [
        12.824149,
        80.047332
      ],
      [
        12.824149,
        80.049912
      ]
    ]
  },
  {
    "id": "hospital-south-road",
    "name": "Medical College & Maintenance Road",
    "width": 10.0,
    "median": false,
    "kind": "secondary",
    "points": [
      [
        340.0,
        145.0
      ],
      [
        555.0,
        145.0
      ],
      [
        555.0,
        -105.0
      ]
    ],
    "geoPoints": [
      [
        12.821889,
        80.047332
      ],
      [
        12.821889,
        80.049313
      ],
      [
        12.824149,
        80.049313
      ]
    ]
  },
  {
    "id": "hospital-east-connector",
    "name": "Maintenance & Medical South Link",
    "width": 9.5,
    "median": false,
    "kind": "secondary",
    "points": [
      [
        495.0,
        145.0
      ],
      [
        495.0,
        352.0
      ]
    ],
    "geoPoints": [
      [
        12.821889,
        80.04876
      ],
      [
        12.820018,
        80.04876
      ]
    ]
  },
  {
    "id": "north-research-road",
    "name": "C. V. Raman Research Park Avenue",
    "width": 10.5,
    "median": false,
    "kind": "primary",
    "points": [
      [
        -295.0,
        -295.0
      ],
      [
        -170.0,
        -295.0
      ],
      [
        68.0,
        -295.0
      ],
      [
        340.0,
        -295.0
      ]
    ],
    "geoPoints": [
      [
        12.825867,
        80.041482
      ],
      [
        12.825867,
        80.042634
      ],
      [
        12.825867,
        80.044826
      ],
      [
        12.825867,
        80.047332
      ]
    ]
  },
  {
    "id": "nw-campus-connector",
    "name": "Law & Biotech West Connector",
    "width": 9.5,
    "median": false,
    "kind": "secondary",
    "points": [
      [
        -295.0,
        -295.0
      ],
      [
        -295.0,
        -155.0
      ]
    ],
    "geoPoints": [
      [
        12.825867,
        80.041482
      ],
      [
        12.824601,
        80.041482
      ]
    ]
  },
  {
    "id": "ne-hostel-road",
    "name": "International & ESQ Hostel Road",
    "width": 10.0,
    "median": false,
    "kind": "secondary",
    "points": [
      [
        340.0,
        -210.0
      ],
      [
        560.0,
        -210.0
      ],
      [
        560.0,
        -295.0
      ]
    ],
    "geoPoints": [
      [
        12.825098,
        80.047332
      ],
      [
        12.825098,
        80.049359
      ],
      [
        12.825867,
        80.049359
      ]
    ]
  },
  {
    "id": "vendhar-promenade-ns",
    "name": "Vendhar Square Promenade",
    "width": 9.5,
    "median": false,
    "kind": "secondary",
    "points": [
      [
        165.0,
        -155.0
      ],
      [
        165.0,
        0.0
      ]
    ],
    "geoPoints": [
      [
        12.824601,
        80.04572
      ],
      [
        12.8232,
        80.04572
      ]
    ]
  },
  {
    "id": "bel-mba-academic-lane",
    "name": "BEL & School of Management Lane",
    "width": 9.5,
    "median": false,
    "kind": "secondary",
    "points": [
      [
        -170.0,
        -76.0
      ],
      [
        68.0,
        -76.0
      ]
    ],
    "geoPoints": [
      [
        12.823887,
        80.042634
      ],
      [
        12.823887,
        80.044826
      ]
    ]
  },
  {
    "id": "general-hospital-drive",
    "name": "SRM General Hospital Ambulance & Clinical Drive",
    "width": 10.0,
    "median": false,
    "kind": "secondary",
    "points": [
      [
        420.0,
        0.0
      ],
      [
        426.0,
        24.0
      ],
      [
        426.0,
        145.0
      ]
    ],
    "geoPoints": [
      [
        12.8232,
        80.048069
      ],
      [
        12.822983,
        80.048125
      ],
      [
        12.821889,
        80.048125
      ]
    ]
  }
];
export const ROUNDABOUTS: RoundaboutDef[] = [
  {
    "id": "clock-tower-roundabout",
    "name": "Clock Tower Roundabout",
    "x": 68.0,
    "z": 0.0,
    "outerR": 20.0,
    "innerR": 8.5,
    "lat": 12.8232,
    "lon": 80.044826
  },
  {
    "id": "ganesh-junction-circle",
    "name": "Ganesh Temple & UB Circle",
    "x": -170.0,
    "z": 0.0,
    "outerR": 14.0,
    "innerR": 5.0,
    "lat": 12.8232,
    "lon": 80.042634
  },
  {
    "id": "arch-plaza-circle",
    "name": "Main Arch Gate Circle",
    "x": -575.0,
    "z": 255.0,
    "outerR": 13.5,
    "innerR": 5.0,
    "lat": 12.820895,
    "lon": 80.038903
  },
  {
    "id": "hospital-junction-circle",
    "name": "SRM Hospital Junction",
    "x": 340.0,
    "z": 0.0,
    "outerR": 14.5,
    "innerR": 5.2,
    "lat": 12.8232,
    "lon": 80.047332
  }
];
export const CAMPUS_WALL_SEGMENTS: [number, number][][] = [
  [
    [
      -654,
      276
    ],
    [
      -646,
      271
    ]
  ],
  [
    [
      -646,
      240
    ],
    [
      -634,
      224
    ]
  ],
  [
    [
      -374,
      -198
    ],
    [
      -348,
      -236
    ]
  ]
];
export const RAILWAY_CORRIDOR: [number, number][] = [
  [
    -1088,
    654
  ],
  [
    -203,
    -585
  ]
];
export const WATER_POLYGONS: WaterPolygonDef[] = [
  {
    "id": "west-srm-lake",
    "name": "SRM Western Lake (Potheri Tank)",
    "points": [
      [
        -394,
        -185
      ],
      [
        -540,
        75
      ],
      [
        -396,
        152
      ],
      [
        -398,
        5
      ]
    ]
  },
  {
    "id": "potheri-lake",
    "name": "Potheri Lake",
    "points": [
      [
        -325,
        368
      ],
      [
        565,
        385
      ],
      [
        535,
        625
      ],
      [
        -345,
        625
      ]
    ]
  },
  {
    "id": "east-hospital-lake",
    "name": "SRM Eastern Lake",
    "points": [
      [
        650,
        -185
      ],
      [
        845,
        -335
      ],
      [
        895,
        -240
      ],
      [
        670,
        265
      ],
      [
        608,
        225
      ]
    ]
  }
];
export const COVERED_WALKWAYS: CoveredWalkwayDef[] = [
  {
    "id": "cw-ub-library",
    "name": "UB to Central Library Covered Walkway",
    "p1": [
      -285,
      -10.5
    ],
    "p2": [
      -185,
      -10.5
    ],
    "width": 3.4
  },
  {
    "id": "cw-java-clock",
    "name": "Java to Clock Tower Covered Promenade",
    "p1": [
      -38,
      -10.5
    ],
    "p2": [
      42,
      -10.5
    ],
    "width": 3.4
  },
  {
    "id": "cw-tp1-tp2",
    "name": "Tech Park I \u2013 Tech Park II Skyway Canopy",
    "p1": [
      105,
      -165.0
    ],
    "p2": [
      225,
      -165.0
    ],
    "width": 3.4
  },
  {
    "id": "cw-hospital-entry",
    "name": "Hospital Covered Patient Ramp Walkway",
    "p1": [
      350,
      -10.0
    ],
    "p2": [
      415,
      -10.0
    ],
    "width": 3.6
  }
];
export const ORIENTED_GREEN_ZONES: OrientedZoneBox[] = [
  {
    "id": "campus-park",
    "name": "SRM Campus Park",
    "kind": "lawn",
    "lat": 12.822585,
    "lon": 80.04151,
    "x": -292.0,
    "z": 68.0,
    "width": 125.0,
    "depth": 86.0,
    "rotY": 0.0
  },
  {
    "id": "nw-sports-courts",
    "name": "NW Tennis & Basketball Courts",
    "kind": "field",
    "lat": 12.824972,
    "lon": 80.041851,
    "x": -255.0,
    "z": -196.0,
    "width": 84.0,
    "depth": 48.0,
    "rotY": 0.0
  },
  {
    "id": "vendhar-lawn",
    "name": "Vendhar Square Lawn",
    "kind": "lawn",
    "lat": 12.823905,
    "lon": 80.045287,
    "x": 118.0,
    "z": -78.0,
    "width": 66.0,
    "depth": 118.0,
    "rotY": 0.0
  },
  {
    "id": "north-stadium-field",
    "name": "A.G. Milkha Singh Stadium (North Ground)",
    "kind": "stadium",
    "lat": 12.823869,
    "lon": 80.046522,
    "x": 252.0,
    "z": -74.0,
    "width": 132.0,
    "depth": 108.0,
    "rotY": 0.0
  },
  {
    "id": "sports-ground-field",
    "name": "SRM Main Sports Ground Turf",
    "kind": "field",
    "lat": 12.822224,
    "lon": 80.045812,
    "x": 175.0,
    "z": 108.0,
    "width": 164.0,
    "depth": 152.0,
    "rotY": 0.0
  }
];
export const ORIENTED_PARKING_ZONES: OrientedZoneBox[] = [
  {
    "id": "bel-central-parking",
    "name": "Central Academic Parking (OSM 'P')",
    "kind": "parking",
    "lat": 12.824176,
    "lon": 80.043076,
    "x": -122.0,
    "z": -108.0,
    "width": 54.0,
    "depth": 42.0,
    "rotY": 0.0
  },
  {
    "id": "gate-parking",
    "name": "Arch Gate & Two-Wheeler Parking",
    "kind": "parking",
    "lat": 12.820579,
    "lon": 80.039409,
    "x": -520.0,
    "z": 290.0,
    "width": 34.0,
    "depth": 18.0,
    "rotY": -0.56
  },
  {
    "id": "hospital-parking",
    "name": "SRM Global Hospitals Parking",
    "kind": "parking",
    "lat": 12.82376,
    "lon": 80.047811,
    "x": 392.0,
    "z": -62.0,
    "width": 34.0,
    "depth": 22.0,
    "rotY": 0.0
  }
];
