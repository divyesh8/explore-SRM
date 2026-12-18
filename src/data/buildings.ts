/**
 * Phase 2 research inventory for the real SRM KTR campus.
 * Every entry starts UNVERIFIED. Do not model a building until its status is
 * 'verified' with at least 3 independent references from different angles.
 */
export type VerificationStatus = 'unverified' | 'researching' | 'verified';

export interface BuildingResearchEntry {
  id: string;
  name: string;
  status: VerificationStatus;
  /** Floors / height / facade notes, filled in during Phase 2 research. */
  floors?: number;
  notes: string[];
  references: { source: string; url?: string; angle?: string }[];
  phase2Priority: number;
}

export const SRM_BUILDING_INVENTORY: BuildingResearchEntry[] = [
  { id: 'main-entrance', name: 'SRM Main Entrance', status: 'unverified', notes: [], references: [], phase2Priority: 1 },
  { id: 'university-building', name: 'University Administrative Building', status: 'unverified', notes: [], references: [], phase2Priority: 1 },
  { id: 'tech-park', name: 'SRM Tech Park', status: 'unverified', notes: [], references: [], phase2Priority: 1 },
  { id: 'tpg-auditorium', name: 'Dr. T. P. Ganesan Auditorium', status: 'unverified', notes: [], references: [], phase2Priority: 1 },
  { id: 'central-library', name: 'Central Library', status: 'unverified', notes: [], references: [], phase2Priority: 2 },
  { id: 'fet-blocks', name: 'Faculty of Engineering & Technology blocks', status: 'unverified', notes: [], references: [], phase2Priority: 2 },
  { id: 'architecture', name: 'SRM School of Architecture', status: 'unverified', notes: [], references: [], phase2Priority: 3 },
  { id: 'bioengineering', name: 'Bioengineering Block', status: 'unverified', notes: [], references: [], phase2Priority: 3 },
  { id: 'dental-college', name: 'SRM Dental College', status: 'unverified', notes: [], references: [], phase2Priority: 3 },
  { id: 'hostels', name: 'Student hostels', status: 'unverified', notes: [], references: [], phase2Priority: 3 },
  { id: 'canteens', name: 'Campus canteens', status: 'unverified', notes: [], references: [], phase2Priority: 2 },
  { id: 'sports', name: 'Sports grounds', status: 'unverified', notes: [], references: [], phase2Priority: 3 },
];
