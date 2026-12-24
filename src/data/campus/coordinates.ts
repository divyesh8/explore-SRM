// AUTO-GENERATED — True 1:1 Uncompressed WGS84 Geographic Coordinate System (Section 5)
export const CAMPUS_GEO_ANCHOR = {
  lat: 12.8232,
  lon: 80.0442,
  metersPerDegLat: 110630.0,
  metersPerDegLon: 108543.63,
  worldScale: 1.0,
} as const;

/** Forward tangent-plane projection (1:1 real metres): WGS84 (lat, lon) -> Three.js (x = East, z = South, -z = North) */
export function geoToWorld(lat: number, lon: number): { x: number; z: number } {
  return {
    x: Number(((lon - CAMPUS_GEO_ANCHOR.lon) * CAMPUS_GEO_ANCHOR.metersPerDegLon * CAMPUS_GEO_ANCHOR.worldScale).toFixed(1)),
    z: Number((-(lat - CAMPUS_GEO_ANCHOR.lat) * CAMPUS_GEO_ANCHOR.metersPerDegLat * CAMPUS_GEO_ANCHOR.worldScale).toFixed(1)),
  };
}

/** Inverse tangent-plane projection (1:1 real metres): Three.js (x, z) -> WGS84 (lat, lon) */
export function worldToGeo(x: number, z: number): { lat: number; lon: number } {
  return {
    lat: Number((CAMPUS_GEO_ANCHOR.lat - z / (CAMPUS_GEO_ANCHOR.metersPerDegLat * CAMPUS_GEO_ANCHOR.worldScale)).toFixed(6)),
    lon: Number((CAMPUS_GEO_ANCHOR.lon + x / (CAMPUS_GEO_ANCHOR.metersPerDegLon * CAMPUS_GEO_ANCHOR.worldScale)).toFixed(6)),
  };
}
