import { CAMPUS_WALL_SEGMENTS } from '../campus/roads';
import { highwayPoint } from './highways';
import { RAILWAY_ALONG_MAX, RAILWAY_ALONG_MIN, railPoint } from './railways';

export type WallKind = 'campus_boundary' | 'railway_safety' | 'highway_divider' | 'retaining_wall';

export interface WallSegmentDef {
  id: string;
  name: string;
  kind: WallKind;
  height: number;
  thickness: number;
  points: [number, number][];
}

/**
 * Classified Wall & Barrier Inventory (Section 6).
 * Unnecessary continuous walls (~960m of artificial pink wall) have been REMOVED.
 * Only geographically verified barriers remain:
 *   1. Short SRM Entrance Frontage Walls flanking Gate No. 4 / Arch Gate & North Gate
 *   2. Low Precast Railway Safety Fencing bordering the 3-track corridor (open at Potheri Station & level crossing)
 *   3. Concrete New Jersey Crash-Barrier Median Divider along the center of 6-lane GST Road / NH32
 */
export const EXTERNAL_WALLS: WallSegmentDef[] = [
  // 1. Verified short SRM Entrance Frontage Compound Walls
  ...CAMPUS_WALL_SEGMENTS.map((seg, idx): WallSegmentDef => ({
    id: `campus-frontage-wall-${idx + 1}`,
    name: idx < 2 ? 'SRM Gate No. 4 Entrance Frontage Wall' : 'SRM North Gate Entrance Wall',
    kind: 'campus_boundary',
    height: 2.1,
    thickness: 0.32,
    points: seg,
  })),

  // 2. Precast Concrete Railway Safety Boundary Fence (SE edge of tracks, open along 156m Potheri Station & SW level crossing)
  {
    id: 'rail-safety-se-sw',
    name: 'Railway Safety Barrier (SW of Potheri Station)',
    kind: 'railway_safety',
    height: 1.35,
    thickness: 0.18,
    points: [railPoint(RAILWAY_ALONG_MIN + 20, 14.5), railPoint(-282, 14.5)],
  },
  {
    id: 'rail-safety-se-mid',
    name: 'Railway Safety Barrier (Level Crossing to Station SW)',
    kind: 'railway_safety',
    height: 1.35,
    thickness: 0.18,
    points: [railPoint(-254, 14.5), railPoint(-80, 14.5)],
  },
  {
    id: 'rail-safety-se-ne',
    name: 'Railway Safety Barrier (NE of Potheri Station)',
    kind: 'railway_safety',
    height: 1.35,
    thickness: 0.18,
    points: [railPoint(82, 14.5), railPoint(RAILWAY_ALONG_MAX - 20, 14.5)],
  },
  {
    id: 'rail-safety-nw-ne',
    name: 'Railway Safety Barrier (NW Track Edge)',
    kind: 'railway_safety',
    height: 1.35,
    thickness: 0.18,
    points: [railPoint(82, -14.5), railPoint(RAILWAY_ALONG_MAX - 20, -14.5)],
  },

  // 3. GST Road / NH32 Central Concrete New Jersey Crash-Barrier Median Divider (open at SW junction)
  {
    id: 'nh32-median-sw',
    name: 'GST Road (NH32) Concrete Median Barrier (South)',
    kind: 'highway_divider',
    height: 0.92,
    thickness: 0.72,
    points: [highwayPoint(RAILWAY_ALONG_MIN + 10, 0), highwayPoint(-284, 0)],
  },
  {
    id: 'nh32-median-main',
    name: 'GST Road (NH32) Concrete Median Barrier (Main 6-Lane Stretch)',
    kind: 'highway_divider',
    height: 0.92,
    thickness: 0.72,
    points: [highwayPoint(-252, 0), highwayPoint(RAILWAY_ALONG_MAX - 10, 0)],
  },
];
