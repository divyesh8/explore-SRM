import { worldToGeo } from '../campus/coordinates';

export interface RailwayTrackDef {
  id: string;
  name: string;
  osmWay: string;
  offsetM: number; // Perpendicular SE offset from central track (+SE, -NW)
  points: [number, number][];
  geoPoints: [number, number][];
}

export interface OheMastDef {
  x: number;
  z: number;
  rotY: number;
}

/** Verified OSM bearing of Chennai Beach–Chengalpattu South Line through Potheri: 34.6° NNE */
export const RAILWAY_BEARING_DEG = 34.6;
/** Three.js Y-rotation so local +X points 34.6° NE along track and local +Z faces 124.6° SE toward NH32 & SRM */
export const RAILWAY_ROT_Y = Number(Math.atan2(Math.cos((34.6 * Math.PI) / 180), Math.sin((34.6 * Math.PI) / 180)).toFixed(4));

// Unit tangent pointing NE along tracks & orthogonal SE normal pointing toward GST Road / SRM
export const RAIL_TX = Math.sin((RAILWAY_BEARING_DEG * Math.PI) / 180); // +0.5678
export const RAIL_TZ = -Math.cos((RAILWAY_BEARING_DEG * Math.PI) / 180); // -0.8231
export const RAIL_NX = -RAIL_TZ; // +0.8231 (SE toward NH32)
export const RAIL_NZ = RAIL_TX;  // +0.5678 (SE toward NH32)

/** Centerline of Track 2 (Central Broad-Gauge Electrified Line) passing right through OSM Potheri Station (-795, +272) */
export const RAILWAY_ORIGIN: [number, number] = [-795.0, 272.0];

function railPoint(alongM: number, crossM = 0): [number, number] {
  return [
    Number((RAILWAY_ORIGIN[0] + alongM * RAIL_TX + crossM * RAIL_NX).toFixed(1)),
    Number((RAILWAY_ORIGIN[1] + alongM * RAIL_TZ + crossM * RAIL_NZ).toFixed(1)),
  ];
}

/** 1.6 km corridor spanning from SW beyond level crossing (-520m) through Potheri Station (0m) to NE (+1060m) */
export const RAILWAY_ALONG_MIN = -520;
export const RAILWAY_ALONG_MAX = 1060;
export const RAILWAY_CENTERLINE_XZ: [number, number][] = [
  railPoint(RAILWAY_ALONG_MIN),
  railPoint(-268), // SW Level Crossing (~12.8188°N, 80.0353°E)
  railPoint(0),    // Potheri Railway Station Center (OSM node/5311775878)
  railPoint(400),
  railPoint(RAILWAY_ALONG_MAX),
];

function makeTrack(id: string, name: string, osmWay: string, offsetM: number): RailwayTrackDef {
  const pts: [number, number][] = [
    railPoint(RAILWAY_ALONG_MIN, offsetM),
    railPoint(0, offsetM),
    railPoint(RAILWAY_ALONG_MAX, offsetM),
  ];
  return {
    id,
    name,
    osmWay,
    offsetM,
    points: pts,
    geoPoints: pts.map(([x, z]) => {
      const g = worldToGeo(x, z);
      return [g.lat, g.lon];
    }),
  };
}

/** 3 Parallel Broad-Gauge (1676 mm), 25 kV AC Electrified Suburban Tracks (OSM verified!) */
export const RAILWAY_TRACKS: RailwayTrackDef[] = [
  makeTrack('rail-line-1-nw', 'Chennai Beach Bound Line (Track 1)', 'way/86665391', -7.4),
  makeTrack('rail-line-2-mid', 'Central Express / Suburban Line (Track 2)', 'way/96724085', 0.0),
  makeTrack('rail-line-3-se', 'Chengalpattu Bound Line (Track 3)', 'way/96944714', 4.4),
];

/** 25 kV AC Overhead Electrification (OHE) steel portal masts every 48m (clear of Potheri Station roof canopy!) */
export const OHE_MASTS: OheMastDef[] = (() => {
  const out: OheMastDef[] = [];
  for (let s = RAILWAY_ALONG_MIN + 24; s <= RAILWAY_ALONG_MAX - 24; s += 48) {
    if (Math.abs(s) < 76) continue; // Station roof portal handles OHE inside the 148m platform canopy
    const [x, z] = railPoint(s, -1.5);
    out.push({ x, z, rotY: RAILWAY_ROT_Y });
  }
  return out;
})();

/** Verified OSM SW Level Crossing (~268m SW of Potheri Station: 12.81882°N, 80.03531°E) */
export const SW_LEVEL_CROSSING = (() => {
  const [x, z] = railPoint(-268, 0);
  const g = worldToGeo(x, z);
  return { id: 'potheri-sw-level-crossing', name: 'Potheri SW Railway Level Crossing', x, z, lat: g.lat, lon: g.lon, rotY: RAILWAY_ROT_Y };
})();

export { railPoint };
