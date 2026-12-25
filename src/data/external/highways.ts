import { worldToGeo } from '../campus/coordinates';
import { RAILWAY_ALONG_MAX, RAILWAY_ALONG_MIN, RAILWAY_ROT_Y, railPoint } from './railways';

export interface HighwayCarriageway {
  id: string;
  name: string;
  osmWay: string;
  direction: 'NE' | 'SW'; // NE = Chennai/Tambaram, SW = Chengalpattu
  lanes: number;
  width: number;          // 3 lanes (10.5m) + 1.5m paved outer shoulder = 12.0m
  centerOffsetM: number;  // Offset from highway centerline (+SE, -NW)
  points: [number, number][];
}

export interface HighwayGantrySign {
  id: string;
  alongM: number;
  x: number;
  z: number;
  rotY: number;
  direction: 'NE' | 'SW';
  lines: [string, string];
}

export interface PedestrianOverbridgeDef {
  id: string;
  name: string;
  reference: string;
  centerX: number;
  centerZ: number;
  lat: number;
  lon: number;
  /** RotY aligned to highway tangent (local +X = NE along NH32, local +Z = SE orthogonally across NH32!) */
  rotY: number;
  deckHeight: number;      // 6.2m deck -> >5.8m clear vertical headroom above 6-lane NH32 traffic
  deckWidth: number;       // 4.4m wide walkway
  spanStartZ: number;      // NW Station-side landing offset from NH32 centerline (-20.5m)
  spanEndZ: number;        // SE Gate-4-side landing offset from NH32 centerline (+31.0m, clearing NH32 + NH Service Road!)
  nwDeckWorld: [number, number];
  seDeckWorld: [number, number];
  /** Exact ground-level (y = 0) foot of the NW Station-side walkable staircase (local x = -18.2, z = -20.5) */
  nwLandingWorld: [number, number];
  /** Exact ground-level (y = 0) foot of the SE Gate-4-side walkable staircase (local x = +18.2, z = +31.0) */
  seLandingWorld: [number, number];
  stationAccessPath: [number, number][];
  gate4AccessPath: [number, number][];
}

/**
 * 6-Lane Divided Grand Southern Trunk Road (GST Road / National Highway 32, formerly NH45).
 * Verified OSM offset: ~55m SE of Potheri Railway Station central track, running along 34.6° NE!
 * Total highway right-of-way width = 26.8m (12.0m NW carriageway + 2.8m raised concrete median + 12.0m SE carriageway).
 */
export const HIGHWAY_OFFSET_FROM_RAIL_M = 55.0;
export const HIGHWAY_TOTAL_WIDTH = 26.8;
export const HIGHWAY_MEDIAN_WIDTH = 2.8;
export const HIGHWAY_CARRIAGEWAY_WIDTH = 12.0; // 3 x 3.5m lanes + 1.5m paved outer shoulder

export function highwayPoint(alongM: number, crossM = 0): [number, number] {
  return railPoint(alongM, HIGHWAY_OFFSET_FROM_RAIL_M + crossM);
}

export const GST_HIGHWAY_CENTERLINE: [number, number][] = [
  highwayPoint(RAILWAY_ALONG_MIN),
  highwayPoint(-268), // SW Junction toward Potheri Village & Level Crossing
  highwayPoint(0),    // Opposite Potheri Railway Station (12.82045°N, 80.03730°E)
  highwayPoint(46),   // NHAI Pedestrian Overbridge (Km 40.420) crossing to SRM Gate No. 4!
  highwayPoint(340),  // Opposite Western Triangular Lake
  highwayPoint(680),  // Opposite SRM North Gate & SRM University Bus Stop
  highwayPoint(RAILWAY_ALONG_MAX),
];

export const GST_HIGHWAY_GEO = GST_HIGHWAY_CENTERLINE.map(([x, z]) => {
  const g = worldToGeo(x, z);
  return [g.lat, g.lon] as [number, number];
});

export const GST_CARRIAGEWAYS: HighwayCarriageway[] = [
  {
    id: 'nh32-ne-bound',
    name: 'GST Road (NH32) — Northbound to Tambaram & Chennai (3 Lanes + Shoulder)',
    osmWay: 'way/95222417',
    direction: 'NE',
    lanes: 3,
    width: HIGHWAY_CARRIAGEWAY_WIDTH,
    centerOffsetM: -(HIGHWAY_MEDIAN_WIDTH * 0.5 + HIGHWAY_CARRIAGEWAY_WIDTH * 0.5), // -7.4m NW of median
    points: [
      highwayPoint(RAILWAY_ALONG_MIN, -(HIGHWAY_MEDIAN_WIDTH * 0.5 + HIGHWAY_CARRIAGEWAY_WIDTH * 0.5)),
      highwayPoint(RAILWAY_ALONG_MAX, -(HIGHWAY_MEDIAN_WIDTH * 0.5 + HIGHWAY_CARRIAGEWAY_WIDTH * 0.5)),
    ],
  },
  {
    id: 'nh32-sw-bound',
    name: 'GST Road (NH32) — Southbound to Chengalpattu & Tindivanam (3 Lanes + Shoulder)',
    osmWay: 'way/47572742',
    direction: 'SW',
    lanes: 3,
    width: HIGHWAY_CARRIAGEWAY_WIDTH,
    centerOffsetM: HIGHWAY_MEDIAN_WIDTH * 0.5 + HIGHWAY_CARRIAGEWAY_WIDTH * 0.5, // +7.4m SE of median
    points: [
      highwayPoint(RAILWAY_ALONG_MIN, HIGHWAY_MEDIAN_WIDTH * 0.5 + HIGHWAY_CARRIAGEWAY_WIDTH * 0.5),
      highwayPoint(RAILWAY_ALONG_MAX, HIGHWAY_MEDIAN_WIDTH * 0.5 + HIGHWAY_CARRIAGEWAY_WIDTH * 0.5),
    ],
  },
];

/** Overhead NHAI Green/Blue National Highway 32 Gantry Signboards */
export const GST_GANTRY_SIGNS: HighwayGantrySign[] = [
  {
    id: 'gantry-potheri-ne',
    alongM: -95,
    x: highwayPoint(-95, 0)[0],
    z: highwayPoint(-95, 0)[1],
    rotY: RAILWAY_ROT_Y,
    direction: 'NE',
    lines: ['NH 32 (GST ROAD)  ↑  TAMBARAM  •  CHENNAI', '← POTHERI RAILWAY STATION   |   SRMIST GATE 4 →'],
  },
  {
    id: 'gantry-srm-sw',
    alongM: 210,
    x: highwayPoint(210, 0)[0],
    z: highwayPoint(210, 0)[1],
    rotY: RAILWAY_ROT_Y,
    direction: 'SW',
    lines: ['NH 32 (GST ROAD)  ↓  MARAIMALAI NAGAR  •  CHENGALPATTU', 'SRMIST KATTANKULATHUR GATE 4  •  POTHERI FOB AHEAD'],
  },
  {
    id: 'gantry-north-gate',
    alongM: 615,
    x: highwayPoint(615, 0)[0],
    z: highwayPoint(615, 0)[1],
    rotY: RAILWAY_ROT_Y,
    direction: 'NE',
    lines: ['SRM UNIVERSITY NORTH GATE →   |   ESTANCIA / ZOHO →', 'NH 32 CHENNAI BOUND (6-LANE DIVIDED CORRIDOR)'],
  },
];

/**
 * NHAI Elevated Pedestrian Overbridge (FOB — Km 40.420, Opened Mid-2023).
 * Spans orthogonally across ALL 6 lanes of GST Road (NH32) + raised median + NH Service Road
 * directly linking Potheri Railway Station SE Forecourt to SRM Gate No. 4 / Main Arch Gate!
 */
const FOB_ALONG_M = 46.0; // NW stairs foot lands opposite Potheri Platform 3; SE stairs foot lands directly at SRM Gate No. 4 promenade!
const [fobCx, fobCz] = highwayPoint(FOB_ALONG_M, 0);
const fobGeo = worldToGeo(fobCx, fobCz);
const nwDeck = highwayPoint(FOB_ALONG_M, -20.5);
const seDeck = highwayPoint(FOB_ALONG_M, 31.0); // Clears BOTH 26.8m NH32 AND 8.0m NH Service Road!
// Ground-level foot of each 16m staircase (NW stairs descend along -X to x_local = -18.2; SE stairs descend along +X to x_local = +18.2)
const nwStairFoot = highwayPoint(FOB_ALONG_M - 18.2, -20.5);
const seStairFoot = highwayPoint(FOB_ALONG_M + 18.2, 31.0);

export const PEDESTRIAN_OVERBRIDGE: PedestrianOverbridgeDef = {
  id: 'potheri-nh32-overbridge',
  name: 'Potheri – SRM Gate No. 4 Pedestrian Overbridge (NHAI FOB Km 40.420)',
  reference: 'NHAI Foot Overbridge across NH32 (GST Road) linking Potheri Railway Station & SRMIST Gate 4',
  centerX: fobCx,
  centerZ: fobCz,
  lat: fobGeo.lat,
  lon: fobGeo.lon,
  rotY: RAILWAY_ROT_Y,
  deckHeight: 6.2,
  deckWidth: 4.4,
  spanStartZ: -20.5,
  spanEndZ: 31.0,
  nwDeckWorld: nwDeck,
  seDeckWorld: seDeck,
  nwLandingWorld: nwStairFoot,
  seLandingWorld: seStairFoot,
  // Continuous walkable footpath from Potheri Station Platform 3 Stairs -> Forecourt -> exact NW Stair Foot!
  stationAccessPath: [
    railPoint(8, 15.2),
    railPoint(18, 20.5),
    nwStairFoot,
  ],
  // Continuous walkable pedestrian promenade from exact SE Stair Foot -> through SRM Gate No. 4 South Pedestrian Wicket -> Campus Sidewalk!
  gate4AccessPath: [
    seStairFoot,
    [-674.0, 266.0],
    [-642.3, 266.0],
    [-618.0, 263.8],
  ],
};
