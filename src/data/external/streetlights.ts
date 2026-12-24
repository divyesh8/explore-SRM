import { BUILDINGS, insideOrientedBox, ROAD_SEGMENTS, ROUNDABOUTS } from '../campusMap';
import { highwayPoint } from './highways';
import { RAILWAY_ALONG_MAX, RAILWAY_ALONG_MIN, RAILWAY_ROT_Y, railPoint } from './railways';

export type StreetlightKind = 'highway_median_dual' | 'campus_avenue' | 'station_platform';

export interface StreetlightDef {
  id: string;
  kind: StreetlightKind;
  x: number;
  z: number;
  rotY: number;
}

const MAJOR_CAMPUS_AVENUES = new Set([
  'main-central-avenue',
  'srm-auditorium-road',
  'pf-hostel-road',
  'west-lake-road',
  'clock-tower-ns-spine',
  'arch-gate-avenue',
]);

/**
 * Reference-Grounded Streetlight Inventory (Section 8).
 * Replaces excessive uniform procedural poles with 3 distinct real-world lighting types:
 *  1. `highway_median_dual` — 10.5m NHAI galvanized dual-arm masts mounted ONLY on GST Road / NH32 central median (46m spacing)
 *  2. `campus_avenue` — 6.2m single-arm dark-steel poles ONLY on major campus avenues (48m spacing, clear of entrances/walkways)
 *  3. `station_platform` — 4.5m Southern Railway platform & overbridge landing lamps at Potheri Station
 */
export const STREETLIGHTS: StreetlightDef[] = (() => {
  const out: StreetlightDef[] = [];

  // 1. NHAI Highway Median Dual-Arm Masts along 6-Lane GST Road (NH32)
  let hIdx = 0;
  for (let s = RAILWAY_ALONG_MIN + 40; s <= RAILWAY_ALONG_MAX - 40; s += 46) {
    // Skip SW level-crossing junction & immediate FOB deck center
    if (Math.abs(s + 268) < 22 || Math.abs(s - 58) < 12) continue;
    const [x, z] = highwayPoint(s, 0);
    out.push({ id: `sl-nh32-${hIdx++}`, kind: 'highway_median_dual', x, z, rotY: RAILWAY_ROT_Y });
  }

  // 2. Major Internal Campus Avenue Poles (Single-sided alternating at realistic 48m spacing — zero clutter!)
  let cIdx = 0;
  for (const seg of ROAD_SEGMENTS) {
    if (!MAJOR_CAMPUS_AVENUES.has(seg.roadId) || seg.length < 44) continue;
    const ux = (seg.x2 - seg.x1) / seg.length;
    const uz = (seg.z2 - seg.z1) / seg.length;
    const nx = -uz;
    const nz = ux;
    const offset = seg.width * 0.5 + 0.55; // Mounted right at kerb edge, NEVER in the middle of sidewalks!
    const count = Math.max(1, Math.floor((seg.length - 30) / 48));
    for (let i = 1; i <= count; i++) {
      const dist = 16 + (i - 0.5) * ((seg.length - 32) / count);
      const bx = seg.x1 + ux * dist;
      const bz = seg.z1 + uz * dist;
      const side = i % 2 === 0 ? 1 : -1;
      const lx = bx + side * nx * offset;
      const lz = bz + side * nz * offset;
      if (ROUNDABOUTS.some((rb) => Math.hypot(lx - rb.x, lz - rb.z) < rb.outerR + 6)) continue;
      if (out.some((o) => Math.hypot(o.x - lx, o.z - lz) < 26)) continue;
      if (BUILDINGS.some((b) => insideOrientedBox(lx, lz, b.position[0], b.position[2], b.width, b.depth, b.rotY, 4.5))) {
        continue;
      }
      const rotY = Math.atan2(side * nz, -side * nx);
      out.push({ id: `sl-campus-${cIdx++}`, kind: 'campus_avenue', x: Number(lx.toFixed(1)), z: Number(lz.toFixed(1)), rotY });
    }
  }

  // 3. Potheri Railway Station Platform & Forecourt Lamps
  let sIdx = 0;
  for (const along of [-54, -18, 18, 54]) {
    for (const cross of [-10.8, 10.6]) {
      const [x, z] = railPoint(along, cross);
      out.push({ id: `sl-poti-${sIdx++}`, kind: 'station_platform', x, z, rotY: RAILWAY_ROT_Y });
    }
  }

  return out;
})();
