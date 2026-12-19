// AUTO-GENERATED — Unified SRM KTR Geographical Coordinate System (Section 2)
export const CAMPUS_GEO_ANCHOR = {
  lat: 12.8236,
  lon: 80.0441,
  metersPerDegLat: 110630.0,
  metersPerDegLon: 108543.46,
  worldScale: 0.72,
} as const;

export function geoToWorld(lat: number, lon: number): { x: number; z: number } {
  return {
    x: Number(((lon - CAMPUS_GEO_ANCHOR.lon) * CAMPUS_GEO_ANCHOR.metersPerDegLon * CAMPUS_GEO_ANCHOR.worldScale).toFixed(1)),
    z: Number((-(lat - CAMPUS_GEO_ANCHOR.lat) * CAMPUS_GEO_ANCHOR.metersPerDegLat * CAMPUS_GEO_ANCHOR.worldScale).toFixed(1)),
  };
}

export function worldToGeo(x: number, z: number): { lat: number; lon: number } {
  return {
    lat: Number((CAMPUS_GEO_ANCHOR.lat - z / (CAMPUS_GEO_ANCHOR.metersPerDegLat * CAMPUS_GEO_ANCHOR.worldScale)).toFixed(6)),
    lon: Number((CAMPUS_GEO_ANCHOR.lon + x / (CAMPUS_GEO_ANCHOR.metersPerDegLon * CAMPUS_GEO_ANCHOR.worldScale)).toFixed(6)),
  };
}
