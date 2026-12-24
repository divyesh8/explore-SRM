import { BUILDINGS, localToWorldXZ } from './campusMap';

export interface CampusMission {
  id: string;
  title: string;
  description: string;
  targetLandmarkId: string;
}

export const CAMPUS_MISSIONS: CampusMission[] = [
  {
    id: 'm-potheri-overbridge-gate4',
    title: 'Potheri Station → Overbridge → Gate 4',
    description: 'Walk from Potheri Railway Station across the elevated NHAI Pedestrian Overbridge over 6-lane GST Road (NH32) and enter SRM Gate No. 4!',
    targetLandmarkId: 'main-arch-gate',
  },
  {
    id: 'm-pink-gate-clock',
    title: 'Gate 4 to Clock Tower',
    description: 'Walk from SRM Gate No. 4 / Arch Gate past SW Main Campus & University Building to the Clock Tower roundabout.',
    targetLandmarkId: 'clock-tower',
  },
  {
    id: 'm-ub-canteen',
    title: 'University Building (G+15) & Canteen',
    description: 'Enter the 15-storey University Building in Annexure II and visit its Ground Floor Canteen.',
    targetLandmarkId: 'university-building',
  },
  {
    id: 'm-standalone-library',
    title: 'SRM Central Library',
    description: 'Walk a short distance from University Building to explore the standalone glazed SRM Central Library.',
    targetLandmarkId: 'central-library',
  },
  {
    id: 'm-java-food-court',
    title: 'Java Food Court',
    description: 'Explore the multi-stall open-air Java Green Food Court right beside the Clock Tower roundabout.',
    targetLandmarkId: 'java-food-court',
  },
  {
    id: 'm-vendhar-museum',
    title: 'Vendhar Museum (Oct 2024)',
    description: 'Walk along Swami Vivekananda Rd near Clock Tower to enter the newly inaugurated 14,000 sq.ft. Vendhar Museum.',
    targetLandmarkId: 'vendhar-museum',
  },
  {
    id: 'm-tech-parks',
    title: 'Tech Park I & Orange Tech Park II',
    description: 'Head north along SRM Auditorium Road to visit SRM Tech Park I (650-seat Canteen), orange Tech Park II & Auditorium.',
    targetLandmarkId: 'tech-park',
  },
  {
    id: 'm-nblock-g19',
    title: 'N Block G+19 & Hostel Cluster',
    description: 'Explore the southern Potheri Lakefront hostels and enter the 20-floor N Block Premium AC Hostel lobby.',
    targetLandmarkId: 'n-block-hostel',
  },
];

export interface CollectibleDef {
  id: string;
  name: string;
  hint: string;
  position: [number, number, number];
}

function bLocal(id: string, lx: number, y: number, lz: number): [number, number, number] {
  const b = BUILDINGS.find((s) => s.id === id);
  if (!b) return [0, y, 0];
  const [wx, wz] = localToWorldXZ(b.position[0], b.position[2], b.rotY, lx, lz);
  return [wx, y, wz];
}

export const CAMPUS_COLLECTIBLES: CollectibleDef[] = [
  { id: 'col-potheri', name: 'Potheri Suburban Rail Pass', hint: 'On Potheri Station Platform 1', position: bLocal('potheri-station', 0, 1.85, 7.2) },
  { id: 'col-vendhar', name: 'Vendhar Square Emblem', hint: 'Inside the Vendhar Square food courtyard', position: bLocal('vendhar-square', 0, 1.15, 3.5) },
  { id: 'col-java', name: 'Java Green Brass Davara', hint: 'Inside Java Food Court open dining pavilion', position: bLocal('java-food-court', 0, 1.15, 4.0) },
  { id: 'col-library', name: 'Golden Library RFID Card', hint: 'Inside the standalone SRM Central Library', position: bLocal('central-library', 0, 1.35, 3.5) },
  { id: 'col-audi', name: 'Milan Convocation Crest', hint: 'Inside Dr. T. P. Ganesan Auditorium Foyer', position: bLocal('tp-ganesan-auditorium', 0, 1.55, 14.5) },
  { id: 'col-tp1', name: 'Tech Park AI Core', hint: 'Inside SRM Tech Park I Skylit Central Atrium', position: bLocal('tech-park', 0, 1.35, 5.0) },
  { id: 'col-aero', name: 'Aerospace Wing Pin', hint: 'Beside the trainer aircraft in the Aerospace Hangar', position: bLocal('aerospace-hangar', 0, 1.25, 6.0) },
  { id: 'col-museum', name: 'Vendhar Museum Space Medallion', hint: 'Inside Vendhar Museum (Oct 2024) central exhibition gallery', position: bLocal('vendhar-museum', 0, 1.35, 3.5) },
  { id: 'col-aquatic', name: 'Aquatic Championship Medal', hint: 'On Dr. T. R. Paarivendhar Aquatic Complex pool deck', position: bLocal('aquatic-complex', 0, 1.2, 10.6) },
];

export interface DailyChallengeSummary {
  id: string;
  title: string;
  current: number;
  goal: number;
  done: boolean;
}

export function getDailyChallenges(state: {
  talkedNpcs: string[];
  satCount: number;
  collectedIds: string[];
  discovered: string[];
}): DailyChallengeSummary[] {
  return [
    {
      id: 'dc-landmarks',
      title: 'Discover 8 SRM KTR Structures',
      current: Math.min(8, state.discovered.length),
      goal: 8,
      done: state.discovered.length >= 8,
    },
    {
      id: 'dc-npcs',
      title: 'Talk to 2 Campus Students',
      current: Math.min(2, state.talkedNpcs.length),
      goal: 2,
      done: state.talkedNpcs.length >= 2,
    },
    {
      id: 'dc-collect',
      title: 'Collect 2 Campus Memorabilia',
      current: Math.min(2, state.collectedIds.length),
      goal: 2,
      done: state.collectedIds.length >= 2,
    },
  ];
}
