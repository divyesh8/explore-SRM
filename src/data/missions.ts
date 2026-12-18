export interface CampusMission {
  id: string;
  title: string;
  description: string;
  targetLandmarkId: string;
}

export const CAMPUS_MISSIONS: CampusMission[] = [
  {
    id: 'm-welcome-ktr',
    title: 'Orientation Walk: Vendhar Square',
    description: 'Enter through the SRM Main Arch Gate and reach the iconic Clock Tower at Vendhar Square.',
    targetLandmarkId: 'clock-tower',
  },
  {
    id: 'm-ub-atrium',
    title: 'Administrative Heart',
    description: 'Visit the G+15 University Administrative Building (UB) and step into its central atrium.',
    targetLandmarkId: 'university-building',
  },
  {
    id: 'm-central-library',
    title: '1.5 Lakh Sq. Ft. of Knowledge',
    description: 'Pass through the RFID gates into the SRM Central Library in the UB East Wing.',
    targetLandmarkId: 'central-library',
  },
  {
    id: 'm-java-green',
    title: 'Filter Coffee at Java Green',
    description: 'Head east down Main Avenue to the open-air Java Green Food Court.',
    targetLandmarkId: 'java-green',
  },
  {
    id: 'm-tech-park',
    title: 'Tech Park Skylit Atrium',
    description: 'Follow Tech Park Avenue north-east to the G+15 SRM Tech Park.',
    targetLandmarkId: 'tech-park',
  },
  {
    id: 'm-auditorium',
    title: 'Grand Convocation Hall',
    description: 'Explore Dr. T. P. Ganesan Auditorium and climb its exterior ceremonial ramps.',
    targetLandmarkId: 'tp-ganesan-auditorium',
  },
];

export interface CollectibleDef {
  id: string;
  name: string;
  hint: string;
  position: [number, number, number];
}

export const CAMPUS_COLLECTIBLES: CollectibleDef[] = [
  { id: 'col-clock', name: 'Vendhar Founder Medallion', hint: 'At the base of the SRM Clock Tower', position: [-118, 1.1, 9.0] },
  { id: 'col-library', name: 'Golden Library RFID Card', hint: 'Inside SRM Central Library reading hall', position: [-21, 1.35, -18] },
  { id: 'col-java', name: 'Java Green Brass Coffee Davara', hint: 'Inside Java Green Food Court pavilion', position: [33, 1.2, -16] },
  { id: 'col-audi-ramp', name: 'Milan Cultural Fest Crest', hint: 'Atop the North Exterior Ramp of T. P. Ganesan Auditorium', position: [120, 6.1, -7.4] },
  { id: 'col-techpark', name: 'Aaruush Robotics Core', hint: 'Inside SRM Tech Park East AI & Computing Lab', position: [152, 1.35, -148] },
  { id: 'col-crc-balcony', name: 'Dean’s Merit Pin', hint: 'Upstairs on the CRC Academic Block 1st-Floor Balcony', position: [-18, 5.2, 63] },
  { id: 'col-lake', name: 'Potheri Lake Lotus Token', hint: 'Along the Potheri Lake Vista promenade', position: [-164, 1.0, -122] },
  { id: 'col-sports', name: 'Chancellor’s Trophy Emblem', hint: 'In the SRM Main Sports Ground covered bleachers', position: [186, 3.6, 18] },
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
      title: 'Explore 5 SRM KTR Landmarks',
      current: Math.min(5, state.discovered.length),
      goal: 5,
      done: state.discovered.length >= 5,
    },
    {
      id: 'dc-npcs',
      title: 'Chat with 2 Campus Students',
      current: Math.min(2, state.talkedNpcs.length),
      goal: 2,
      done: state.talkedNpcs.length >= 2,
    },
    {
      id: 'dc-collect',
      title: 'Find 2 Campus Collectibles',
      current: Math.min(2, state.collectedIds.length),
      goal: 2,
      done: state.collectedIds.length >= 2,
    },
  ];
}
