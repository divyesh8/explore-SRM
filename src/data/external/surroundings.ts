import { worldToGeo } from '../campus/coordinates';
import { highwayPoint } from './highways';
import { RAILWAY_ROT_Y, railPoint } from './railways';

export type ExternalBuildingKind = 'commercial' | 'apartment' | 'residential' | 'skyline_tech' | 'skyline_township';

export interface ExternalBuildingDef {
  id: string;
  name: string;
  area: 'Potheri Village' | 'Abode Valley' | 'Potheri West' | 'Estancia & Zoho NE';
  kind: ExternalBuildingKind;
  x: number;
  z: number;
  lat: number;
  lon: number;
  width: number;
  depth: number;
  height: number;
  floors: number;
  rotY: number;
  color: string;
  accent: string;
  nearDetail: boolean;
  verificationStatus: 'VERIFIED' | 'APPROXIMATE';
}

export interface ExternalWaterDef {
  id: string;
  name: string;
  points: [number, number][];
}

function extB(
  id: string,
  name: string,
  area: ExternalBuildingDef['area'],
  kind: ExternalBuildingKind,
  pt: [number, number],
  width: number,
  depth: number,
  floors: number,
  rotY: number,
  color: string,
  accent: string,
  nearDetail = true,
  verificationStatus: 'VERIFIED' | 'APPROXIMATE' = 'APPROXIMATE',
): ExternalBuildingDef {
  const g = worldToGeo(pt[0], pt[1]);
  return {
    id,
    name,
    area,
    kind,
    x: Number(pt[0].toFixed(1)),
    z: Number(pt[1].toFixed(1)),
    lat: g.lat,
    lon: g.lon,
    width,
    depth,
    height: Number((floors * 3.3 + 0.8).toFixed(1)),
    floors,
    rotY: Number(rotY.toFixed(4)),
    color,
    accent,
    nearDetail,
    verificationStatus,
  };
}

/**
 * Geographically Supported Surrounding Environment Outside SRM KTR (Section 9, verified on OSM Zoom-16/18):
 *  - Potheri commercial shops along NH Service Road SE flank (south of SW Main Campus)
 *  - Abode Valley apartment complex (SE of Potheri village near Potheri Lake)
 *  - Potheri West / Kundrathur residential neighborhood west of the 3-track railway corridor
 *  - Distant NE skyline: Estancia - Arun Excello residential towers & Zoho Corporation campus
 */
export const EXTERNAL_BUILDINGS: ExternalBuildingDef[] = [
  // --- A. Potheri Roadside Commercial Strip along NH Service Road (verified OSM shops: My Cake Valley, Malabar Kitchen, Raga Dental) ---
  extB('potheri-shop-1', 'My Cake Valley & Potheri Bakery', 'Potheri Village', 'commercial', highwayPoint(-120, 46), 16, 11, 2, RAILWAY_ROT_Y, '#ece4d6', '#c85a3b', true, 'VERIFIED'),
  extB('potheri-shop-2', 'Malabar Kitchen & Student Mess', 'Potheri Village', 'commercial', highwayPoint(-145, 46), 18, 12, 2, RAILWAY_ROT_Y, '#e6dcc8', '#2a6345', true, 'VERIFIED'),
  extB('potheri-shop-3', 'Raga Dental Clinic & Pharmacy', 'Potheri Village', 'commercial', highwayPoint(-172, 46), 16, 11, 3, RAILWAY_ROT_Y, '#eef2f5', '#235789', true, 'VERIFIED'),
  extB('potheri-shop-4', 'Potheri Supermarket & Xerox Plaza', 'Potheri Village', 'commercial', highwayPoint(-200, 46), 20, 12, 2, RAILWAY_ROT_Y, '#e9d8ba', '#9c3e2f', true, 'APPROXIMATE'),
  extB('potheri-shop-5', 'Potheri Bazaar Commercial Complex', 'Potheri Village', 'commercial', highwayPoint(-232, 46), 22, 13, 3, RAILWAY_ROT_Y, '#dfd7ca', '#395b80', true, 'APPROXIMATE'),

  // Potheri Village Local Residential Houses (south of SW Main Campus, SE of Potheri Bazaar Street)
  extB('potheri-res-1', 'Potheri Street House 1', 'Potheri Village', 'residential', [-735, 470], 14, 11, 2, 0.52, '#eadbc2', '#a85a3a'),
  extB('potheri-res-2', 'Potheri Street House 2', 'Potheri Village', 'residential', [-705, 488], 15, 11, 2, 0.52, '#dce6ea', '#3b6485'),
  extB('potheri-res-3', 'Potheri Street House 3', 'Potheri Village', 'residential', [-668, 470], 14, 12, 3, 0.52, '#f0e7d8', '#b86a42'),
  extB('potheri-res-4', 'Potheri Student PG Block A', 'Potheri Village', 'residential', [-635, 452], 18, 13, 4, 0.52, '#e2d7c5', '#2d517a'),
  extB('potheri-res-5', 'Potheri Student PG Block B', 'Potheri Village', 'residential', [-595, 432], 18, 13, 4, 0.52, '#ead6c2', '#8f3f48'),
  extB('potheri-res-6', 'Potheri Evangelical Church & Hall', 'Potheri Village', 'residential', [-565, 502], 18, 13, 2, 0.45, '#f2eee6', '#a33d32', true, 'VERIFIED'),
  extB('potheri-res-7', 'Potheri Kakkan St Residency', 'Potheri Village', 'residential', [-655, 558], 16, 12, 3, 0.45, '#e8e0d0', '#4f6d7a'),

  // --- B. Abode Valley Apartment Complex (OSM way/634223403 — iconic student apartment cluster SE of Potheri!) ---
  extB('abode-valley-1', 'Abode Valley — Block A–D', 'Abode Valley', 'apartment', [-530, 540], 34, 18, 8, 0.44, '#e6d4b8', '#a14c35', false, 'VERIFIED'),
  extB('abode-valley-2', 'Abode Valley — Block E–J', 'Abode Valley', 'apartment', [-485, 515], 34, 18, 8, 0.44, '#e8dac2', '#a14c35', false, 'VERIFIED'),
  extB('abode-valley-3', 'Abode Valley — Block K–N', 'Abode Valley', 'apartment', [-445, 486], 32, 18, 8, 0.44, '#e6d4b8', '#2a567d', false, 'VERIFIED'),
  extB('abode-valley-4', 'Abode Valley — Block R (Kakkan St)', 'Abode Valley', 'apartment', [-555, 595], 32, 18, 8, 0.44, '#ebe0cc', '#a14c35', false, 'VERIFIED'),

  // --- C. Potheri West / Kundrathur Residential Neighborhood (West of the 3-track Railway Corridor!) ---
  extB('west-potheri-1', 'West Potheri Shop & Residence 1', 'Potheri West', 'residential', railPoint(-72, -52), 18, 12, 2, RAILWAY_ROT_Y, '#ece2d0', '#4b7399'),
  extB('west-potheri-2', 'West Potheri Shop & Residence 2', 'Potheri West', 'residential', railPoint(-32, -52), 16, 12, 2, RAILWAY_ROT_Y, '#e3d5c1', '#a6513c'),
  extB('west-potheri-3', 'West Potheri Station Plaza Building', 'Potheri West', 'commercial', railPoint(8, -52), 20, 13, 3, RAILWAY_ROT_Y, '#f0ece4', '#2a527c'),
  extB('west-potheri-4', 'West Potheri Apartments 1', 'Potheri West', 'residential', railPoint(90, -54), 20, 13, 3, RAILWAY_ROT_Y, '#e8dfd0', '#386641'),
  extB('west-potheri-5', 'West Potheri Apartments 2', 'Potheri West', 'residential', railPoint(145, -54), 18, 12, 3, RAILWAY_ROT_Y, '#e0e7ec', '#3e6285'),
  extB('west-potheri-6', 'West Potheri Villa Block A', 'Potheri West', 'residential', railPoint(-65, -92), 16, 12, 2, RAILWAY_ROT_Y, '#ead9c4', '#9e4736', false),
  extB('west-potheri-7', 'West Potheri Villa Block B', 'Potheri West', 'residential', railPoint(-5, -92), 18, 12, 2, RAILWAY_ROT_Y, '#e8e4da', '#4a6e58', false),
  extB('west-potheri-8', 'West Potheri Villa Block C', 'Potheri West', 'residential', railPoint(95, -92), 18, 12, 2, RAILWAY_ROT_Y, '#dfd8cc', '#526a82', false),
  extB('west-potheri-9', 'West Potheri Villa Block D', 'Potheri West', 'residential', railPoint(155, -92), 18, 12, 2, RAILWAY_ROT_Y, '#ece0ce', '#a85a3a', false),
  extB('west-potheri-10', 'Kundrathur Suburban Block 1', 'Potheri West', 'residential', railPoint(-185, -82), 22, 14, 3, RAILWAY_ROT_Y, '#e5dccb', '#3f6382', false),
  extB('west-potheri-11', 'Kundrathur Suburban Block 2', 'Potheri West', 'residential', railPoint(-185, -162), 24, 15, 3, RAILWAY_ROT_Y, '#ece4d7', '#8c4c3a', false),
  extB('west-potheri-12', 'Kundrathur Suburban Block 3', 'Potheri West', 'residential', railPoint(-25, -162), 24, 15, 2, RAILWAY_ROT_Y, '#e2e6e9', '#3f6382', false),
  extB('west-potheri-13', 'Kundrathur Suburban Block 4', 'Potheri West', 'residential', railPoint(125, -162), 24, 15, 3, RAILWAY_ROT_Y, '#e9decb', '#4d6b52', false),
  extB('west-potheri-14', 'NH32 West Frontage Commercial', 'Potheri West', 'commercial', railPoint(310, -54), 24, 14, 3, RAILWAY_ROT_Y, '#e8e4dc', '#2a567d', false),
  extB('west-potheri-15', 'NH32 North-West Residency', 'Potheri West', 'residential', railPoint(460, -56), 24, 14, 4, RAILWAY_ROT_Y, '#e5d8c5', '#964734', false),

  // --- D. Distant North-East Skyline Landmarks (OSM verified top-right of Zoom-16 screenshot!) ---
  extB('estancia-tower-1', 'Estancia — Arun Excello Tower A', 'Estancia & Zoho NE', 'skyline_township', [675, -425], 36, 22, 16, 0.25, '#e6dfd4', '#8f4c36', false, 'VERIFIED'),
  extB('estancia-tower-2', 'Estancia — Arun Excello Tower B', 'Estancia & Zoho NE', 'skyline_township', [735, -445], 36, 22, 16, 0.25, '#e8e2d8', '#8f4c36', false, 'VERIFIED'),
  extB('estancia-tower-3', 'Estancia — Arun Excello Tower C', 'Estancia & Zoho NE', 'skyline_township', [795, -410], 34, 22, 14, 0.25, '#e2dcd2', '#345878', false, 'VERIFIED'),
  extB('zoho-campus-main', 'Zoho Corporation Campus (Estancia IT Park)', 'Estancia & Zoho NE', 'skyline_tech', [680, -545], 95, 42, 7, 0.12, '#dce6ef', '#1f5387', false, 'VERIFIED'),
];

/** Large Unnamed NW Lake observed on OSM Zoom-16 west of Kundrathur / Potheri West residential streets */
export const EXTERNAL_WATER_POLYGONS: ExternalWaterDef[] = [
  {
    id: 'nw-kundrathur-lake',
    name: 'Kundrathur / Potheri West Lake',
    points: [
      [-1255, -240],
      [-1035, -420],
      [-985, -340],
      [-1130, 85],
      [-1260, 145],
    ],
  },
];
