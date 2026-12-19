// AUTO-GENERATED — SRM KTR Road Centrelines & Roundabouts
export interface RoadCentreline {
  id: string;
  name: string;
  width: number;
  median: boolean;
  points: [number, number][];
}
export interface RoundaboutDef {
  id: string;
  name: string;
  x: number;
  z: number;
  outerR: number;
  innerR: number;
}
export const ROAD_CENTRELINES: RoadCentreline[] = [
  {
    "id": "gst-highway",
    "name": "GST Road (NH-32)",
    "width": 16.0,
    "median": true,
    "points": [
      [
        -502,
        -280
      ],
      [
        -502,
        300
      ]
    ]
  },
  {
    "id": "gate-approach",
    "name": "SRM Arch Gate Approach",
    "width": 13.0,
    "median": false,
    "points": [
      [
        -494,
        136
      ],
      [
        -470,
        136
      ]
    ]
  },
  {
    "id": "main-ave-west",
    "name": "Intra-College Entrance Avenue",
    "width": 13.0,
    "median": true,
    "points": [
      [
        -470,
        136
      ],
      [
        -300,
        136
      ]
    ]
  },
  {
    "id": "clock-spine-ns",
    "name": "Clock Tower Avenue",
    "width": 11.0,
    "median": false,
    "points": [
      [
        -285,
        -40
      ],
      [
        -285,
        121
      ]
    ]
  },
  {
    "id": "clock-spine-south",
    "name": "West Hostel Access Road",
    "width": 10.0,
    "median": false,
    "points": [
      [
        -285,
        151
      ],
      [
        -285,
        255
      ]
    ]
  },
  {
    "id": "central-blvd",
    "name": "SRM Central Boulevard",
    "width": 13.0,
    "median": true,
    "points": [
      [
        -270,
        136
      ],
      [
        235,
        136
      ]
    ]
  },
  {
    "id": "ub-north-ave",
    "name": "University Avenue",
    "width": 11.0,
    "median": false,
    "points": [
      [
        -285,
        36
      ],
      [
        190,
        36
      ]
    ]
  },
  {
    "id": "ub-east-link",
    "name": "Library Connector Road",
    "width": 9.5,
    "median": false,
    "points": [
      [
        -110,
        36
      ],
      [
        -110,
        136
      ]
    ]
  },
  {
    "id": "main-campus-west-ns",
    "name": "Auditorium Avenue",
    "width": 11.0,
    "median": false,
    "points": [
      [
        -18,
        -162
      ],
      [
        -18,
        136
      ]
    ]
  },
  {
    "id": "main-campus-mid-ew",
    "name": "Engineering Quadrangle Road",
    "width": 9.5,
    "median": false,
    "points": [
      [
        -18,
        86
      ],
      [
        190,
        86
      ]
    ]
  },
  {
    "id": "hangar-lane-ns",
    "name": "Workshop & Hangar Lane",
    "width": 9.5,
    "median": false,
    "points": [
      [
        96,
        36
      ],
      [
        96,
        136
      ]
    ]
  },
  {
    "id": "tech-park-blvd",
    "name": "Tech Park Boulevard",
    "width": 12.0,
    "median": true,
    "points": [
      [
        -180,
        -82
      ],
      [
        235,
        -82
      ]
    ]
  },
  {
    "id": "tech-park-north-ew",
    "name": "Annexure-I Research Road",
    "width": 10.0,
    "median": false,
    "points": [
      [
        -180,
        -162
      ],
      [
        190,
        -162
      ]
    ]
  },
  {
    "id": "sannasi-hostel-ns",
    "name": "Sannasi & M-Block Hostel Road",
    "width": 9.5,
    "median": false,
    "points": [
      [
        -180,
        -235
      ],
      [
        -180,
        -40
      ]
    ]
  },
  {
    "id": "annexure-east-ns",
    "name": "Sports & Tech Park East Road",
    "width": 10.5,
    "median": false,
    "points": [
      [
        190,
        -162
      ],
      [
        190,
        136
      ]
    ]
  },
  {
    "id": "hospital-ave-ns",
    "name": "Medical & Global Hospital Avenue",
    "width": 11.5,
    "median": false,
    "points": [
      [
        235,
        -120
      ],
      [
        235,
        245
      ]
    ]
  },
  {
    "id": "paari-hostel-ew",
    "name": "Men's Hostel Loop Road",
    "width": 9.5,
    "median": false,
    "points": [
      [
        -430,
        212
      ],
      [
        -110,
        212
      ]
    ]
  },
  {
    "id": "womens-hostel-ew",
    "name": "Eastern Hostel Boulevard",
    "width": 10.0,
    "median": false,
    "points": [
      [
        40,
        196
      ],
      [
        340,
        196
      ]
    ]
  },
  {
    "id": "outer-potheri-service",
    "name": "SRM Nagar Market Lane",
    "width": 9.0,
    "median": false,
    "points": [
      [
        -455,
        -20
      ],
      [
        -455,
        136
      ]
    ]
  }
];
export const ROUNDABOUTS: RoundaboutDef[] = [
  {
    "id": "clock-tower-roundabout",
    "name": "Clock Tower Circle",
    "x": -285.0,
    "z": 136.0,
    "outerR": 18.5,
    "innerR": 8.5
  },
  {
    "id": "auditorium-circle",
    "name": "Auditorium Plaza Circle",
    "x": -18.0,
    "z": 36.0,
    "outerR": 14.0,
    "innerR": 5.5
  },
  {
    "id": "tech-park-circle",
    "name": "Tech Park Junction",
    "x": -18.0,
    "z": -82.0,
    "outerR": 14.0,
    "innerR": 5.5
  }
];
