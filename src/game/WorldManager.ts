import { findZone, LANDMARKS } from '../data/landmarks';
import { useGameStore } from '../store/gameStore';
import { playerState } from './GameManager';

/**
 * Zone tracking + landmark discovery. Called a few times per second
 * (not every frame) from the CampusScene.
 */
export function updateWorld() {
  const p = playerState.position;
  const zone = findZone(p.x, p.y, p.z);
  const store = useGameStore.getState();
  if (!zone) {
    store.setZone('Campus Grounds', null);
    return;
  }
  store.setZone(zone.landmark.name, zone.floor);
  if (zone.landmark.discoverable && store.discover(zone.landmark.id)) {
    const total = LANDMARKS.filter((l) => l.discoverable).length;
    const count = useGameStore.getState().discovered.length;
    store.notify({
      kind: 'discovery',
      title: `Discovered: ${zone.landmark.name}`,
      body: `${zone.landmark.description}  (${count}/${total})`,
    });
  }
}
