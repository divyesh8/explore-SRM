import { worldToGeo } from '../campus/coordinates';
import { highwayPoint } from './highways';
import { railPoint } from './railways';

export interface ExternalRoadDef {
  id: string;
  name: string;
  width: number;
  kind: 'local' | 'connector' | 'village';
  points: [number, number][];
  geoPoints: [number, number][];
}

export interface ExternalBusStopDef {
  id: string;
  name: string;
  osmNode: string;
  x: number;
  z: number;
  lat: number;
  lon: number;
  rotY: number;
}

function makeExtRoad(id: string, name: string, width: number, kind: ExternalRoadDef['kind'], points: [number, number][]): ExternalRoadDef {
  return {
    id,
    name,
    width,
    kind,
    points,
    geoPoints: points.map(([x, z]) => {
      const g = worldToGeo(x, z);
      return [g.lat, g.lon];
    }),
  };
}

/**
 * Verified OpenStreetMap External Local Road Network outside SRM KTR:
 *  - Potheri Village roads (SE of NH32, south of SW Main Campus)
 *  - Kakkan Street / Abode Valley access road
 *  - West-of-Tracks parallel access road & Potheri West / Kundrathur residential cross-streets
 *  - SW Railway Level Crossing connecting West Potheri -> NH32 -> Potheri Village
 *  - SRM North Gate connector from NH32 Service Road into West Lake Rd
 */
export const EXTERNAL_ROADS: ExternalRoadDef[] = [
  // 1. SW Level Crossing & Potheri Village Main Road (connects West Potheri across tracks & NH32 into Potheri village!)
  makeExtRoad('potheri-level-crossing-rd', 'Potheri Level Crossing & Station Approach Rd', 9.0, 'connector', [
    railPoint(-268, -145),
    railPoint(-268, -22),
    railPoint(-268, 0),
    highwayPoint(-268, 28),
    [-770, 505],
    [-590, 580],
  ]),
  // 2. Potheri Bazaar Street (OSM way/188578614 — parallels NH Service Road through Potheri village SE of NH32!)
  makeExtRoad('potheri-bazaar-street', 'Potheri Bazaar & Commercial Street', 8.0, 'village', [
    [-810, 468],
    [-695, 535],
    [-555, 455],
    [-440, 385],
  ]),
  // 3. Kakkan Street / Abode Valley Residential Road (OSM way/634223403 area)
  makeExtRoad('kakkan-abode-valley-rd', 'Kakkan Street (Abode Valley Road)', 8.0, 'village', [
    [-695, 535],
    [-620, 625],
    [-465, 555],
    [-405, 415],
  ]),
  // 4. Potheri Station Forecourt Auto & Drop-Off Loop (between Potheri Station Platform 3 & NH32 NW edge!)
  makeExtRoad('potheri-station-forecourt-rd', 'Potheri Railway Station Drop-Off Lane', 7.5, 'connector', [
    railPoint(-120, 24),
    railPoint(0, 24),
    railPoint(95, 24),
  ]),
  // 5. West-of-Tracks Parallel Road (OSM unnamed street running along NW border of Track 1!)
  makeExtRoad('west-tracks-parallel-rd', 'Potheri West Railway Border Road', 7.5, 'local', [
    railPoint(-440, -24),
    railPoint(-268, -24),
    railPoint(0, -24),
    railPoint(320, -24),
    railPoint(680, -24),
  ]),
  // 6. West Potheri / Kundrathur Gridded Residential Streets (OSM west of railway corridor!)
  makeExtRoad('west-potheri-cross-1', 'Potheri West Residential Street 1', 6.5, 'local', [
    railPoint(-120, -24),
    railPoint(-120, -195),
  ]),
  makeExtRoad('west-potheri-cross-2', 'Potheri West Residential Street 2', 6.5, 'local', [
    railPoint(45, -24),
    railPoint(45, -185),
  ]),
  makeExtRoad('west-potheri-cross-3', 'Potheri West Residential Street 3', 6.5, 'local', [
    railPoint(210, -24),
    railPoint(210, -170),
  ]),
  makeExtRoad('west-potheri-spine', 'Kundrathur Link Avenue (West Potheri)', 7.0, 'local', [
    railPoint(-268, -125),
    railPoint(-120, -125),
    railPoint(45, -125),
    railPoint(210, -125),
  ]),
  // 7. SRM North Gate NH32 Service Connector (connecting NH32 at North Gate to West Lake Rd)
  makeExtRoad('srm-north-gate-connector', 'SRM University North Gate Connector', 10.5, 'connector', [
    highwayPoint(675, 16),
    [-360, -220],
  ]),
];

function makeBusStop(id: string, name: string, osmNode: string, pt: [number, number], rotY: number): ExternalBusStopDef {
  const g = worldToGeo(pt[0], pt[1]);
  return { id, name, osmNode, x: pt[0], z: pt[1], lat: g.lat, lon: g.lon, rotY };
}

/** Verified OSM External Bus Stops along GST Road (NH32) & NH Service Road */
export const EXTERNAL_BUS_STOPS: ExternalBusStopDef[] = [
  makeBusStop('bus-potheri-sw', 'Potheri Bus Stop (GST Road SW)', 'osm/sw-bus', highwayPoint(-155, 28), 0.9669),
  makeBusStop('bus-srm-potheri-stop', 'SRM Potheri Station Bus Stop', 'node/5831452935', highwayPoint(145, 29), 0.9669),
  makeBusStop('bus-srm-university-nw', 'SRM University Bus Stop (NH32 Chennai Bound)', 'node/415884492', highwayPoint(710, -18), 0.9669 + Math.PI),
];
