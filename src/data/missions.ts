export interface CampusMission {
  id: string;
  title: string;
  description: string;
  targetLandmarkId: string;
}

export const CAMPUS_MISSIONS: CampusMission[] = [
  {
    id: 'm-pink-gate-clock',
    title: 'Pink Arch Gate to Clock Tower',
    description: 'Walk east through the pink-and-white SRM Main Arch Gate past Vendhar Square to the Clock Tower roundabout.',
    targetLandmarkId: 'clock-tower',
  },
  {
    id: 'm-ub-canteen',
    title: 'University Building (G+15) & Canteen',
    description: 'Enter the distinctive 15-storey University Building atrium and visit its Ground Floor Canteen.',
    targetLandmarkId: 'university-building',
  },
  {
    id: 'm-standalone-library',
    title: 'SRM Central Library',
    description: 'Walk east of University Building to enter the standalone glazed SRM Central Library reading hall.',
    targetLandmarkId: 'central-library',
  },
  {
    id: 'm-java-food-court',
    title: 'Java Food Court',
    description: 'Explore the 20-stall open-air Java Green Food Court near the Clock Tower.',
    targetLandmarkId: 'java-food-court',
  },
  {
    id: 'm-tech-parks',
    title: 'Tech Park 1 & Orange Tech Park 2',
    description: 'Reach Annexure I to visit the yellow-blue-pink G+15 SRM Tech Park and adjacent orange Tech Park 2.',
    targetLandmarkId: 'tech-park',
  },
  {
    id: 'm-hangars',
    title: 'Engineering Hangars',
    description: 'Inspect the wide-span Mechanical & Aerospace Engineering Hangars in Main Campus.',
    targetLandmarkId: 'aerospace-hangar',
  },
];

export interface CollectibleDef {
  id: string;
  name: string;
  hint: string;
  position: [number, number, number];
}

export const CAMPUS_COLLECTIBLES: CollectibleDef[] = [
  { id: 'col-potheri', name: 'Potheri Suburban Rail Pass', hint: 'On Potheri Station East Platform', position: [-523.5, 1.85, 136] },
  { id: 'col-vendhar', name: 'Vendhar Square Emblem', hint: 'Under the Vendhar Square courtyard pergola', position: [-356, 1.15, 108] },
  { id: 'col-java', name: 'Java Green Brass Davara', hint: 'Inside Java Food Court open dining courtyard', position: [-254, 1.15, 112] },
  { id: 'col-library', name: 'Golden Library RFID Card', hint: 'Inside the standalone SRM Central Library', position: [-134, 1.35, 86] },
  { id: 'col-audi', name: 'Milan Convocation Crest', hint: 'Inside Dr. T. P. Ganesan Auditorium Foyer', position: [-78, 1.55, -18] },
  { id: 'col-tp1', name: 'Tech Park AI Core', hint: 'Inside SRM Tech Park Skylit Central Atrium', position: [38, 1.35, -116] },
  { id: 'col-aero', name: 'Aerospace Wing Pin', hint: 'Beside the trainer aircraft in the Aerospace Hangar', position: [146, 1.25, 158] },
  { id: 'col-aquatic', name: 'Aquatic Championship Medal', hint: 'On the SRM Aquatic Complex pool deck', position: [156, 1.2, -181] },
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
