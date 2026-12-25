import { worldToGeo } from '../campus/coordinates';
import { RAILWAY_BEARING_DEG, RAILWAY_ORIGIN, RAILWAY_ROT_Y, railPoint } from './railways';

const originGeo = worldToGeo(RAILWAY_ORIGIN[0], RAILWAY_ORIGIN[1]);

// Arrival spawn: Potheri Railway Station SE Forecourt right outside Platform 3 ticket building,
// facing ENE toward the Station + 3 Electrified Tracks + 6-Lane GST Highway + Elevated Overbridge + Gate No. 4!
const [spawnX, spawnZ] = railPoint(18, 20.5);
const [lookX, lookZ] = railPoint(34, 42.0); // Looking straight down the forecourt footpath toward the Overbridge stairs & SRM Gate No. 4!

export const POTHERI_STATION = {
  id: 'potheri-station',
  code: 'POTI',
  name: 'Potheri Suburban Railway Station (POTI)',
  osmNode: 'node/5311775878',
  verifiedOsmLat: 12.820757,
  verifiedOsmLon: 80.036875,
  x: RAILWAY_ORIGIN[0],
  z: RAILWAY_ORIGIN[1],
  lat: originGeo.lat,
  lon: originGeo.lon,
  bearingDeg: RAILWAY_BEARING_DEG,
  rotY: RAILWAY_ROT_Y,
  length: 148, // Platform length along 34.6° NE track corridor
  width: 26,   // Total span across all 3 platforms & 3 broad-gauge tracks
  platforms: [
    { id: 'plat-1', label: 'Platform 1 (NW — West Potheri / Chennai Beach)', offsetM: -10.6, width: 3.4 },
    { id: 'plat-2', label: 'Platform 2 (Central Island — Express / Suburban)', offsetM: -3.5, width: 4.4 },
    { id: 'plat-3', label: 'Platform 3 (SE — SRM Campus / GST Highway Side)', offsetM: 9.4, width: 5.4 },
  ],
  trackFootbridge: {
    osmWay: 'way/35460492',
    alongM: 31.0, // Verified ~31m NE of station center
    spanWidth: 25.0,
    clearanceY: 6.0,
  },
  arrivalSpawn: {
    x: spawnX,
    y: 0.8,
    z: spawnZ,
    yaw: Math.atan2(-(lookX - spawnX), -(lookZ - spawnZ)),
  },
  // SE forecourt exit connecting Platform 3 directly to the NW stair base of the NHAI Highway Overbridge
  forecourtExit: railPoint(27.8, 24.0),
} as const;
