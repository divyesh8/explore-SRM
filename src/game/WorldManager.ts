import { findZone, LANDMARKS } from '../data/landmarks';
import { CAMPUS_MISSIONS } from '../data/missions';
import { useGameStore } from '../store/gameStore';
import { playerState } from './GameManager';

export function updateWorld() {
  const p = playerState.position;
  const zone = findZone(p.x, p.y, p.z);
  const store = useGameStore.getState();

  if (!zone) {
    store.setZone('SRM KTR Campus Grounds', null, null);
  } else {
    store.setZone(zone.landmark.name, zone.floor, zone.landmark.id);
    if (zone.landmark.discoverable && store.discover(zone.landmark.id)) {
      const total = LANDMARKS.filter((l) => l.discoverable).length;
      const count = useGameStore.getState().discovered.length;
      store.notify({
        kind: 'discovery',
        title: `Discovered: ${zone.landmark.shortName}`,
        body: `${zone.landmark.description} (${count}/${total})`,
      });
    }

    // Check mission completion for current landmark
    for (const m of CAMPUS_MISSIONS) {
      if (m.targetLandmarkId === zone.landmark.id && !store.completedMissions.includes(m.id)) {
        store.completeMission(m.id, m.title);
      }
    }
  }

  // Auto-clear 3D navigation guide upon reaching destination
  if (store.navTargetId) {
    const targetLm = LANDMARKS.find((l) => l.id === store.navTargetId);
    const pt = targetLm?.navTarget ?? (targetLm?.mapLabel ? [targetLm.mapLabel.x, targetLm.mapLabel.z] : null);
    if (pt && Math.hypot(p.x - pt[0], p.z - pt[1]) < 15) {
      store.setNavTarget(null);
      store.notify({
        kind: 'info',
        title: `Arrived: ${targetLm?.shortName ?? 'Destination'}`,
        body: 'Navigation guide completed.',
      });
    }
  }
}
