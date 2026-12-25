import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { computeCampusRoute3D } from '../../data/campusMap';
import { LANDMARKS } from '../../data/landmarks';
import { playerState } from '../../game/GameManager';
import { useGameStore } from '../../store/gameStore';

/**
 * 3D Road-Following Waypoint Navigation Guide (Part 9).
 * Computes a walkable campus-avenue path from the player to the chosen destination
 * and displays animated golden chevron beacons + a vertical destination pillar.
 */
export function NavigationGuide3D() {
  const navTargetId = useGameStore((s) => s.navTargetId);
  const [route, setRoute] = useState<[number, number, number][]>([]);
  const recomputeTimer = useRef(0);
  const beaconRef = useRef<THREE.Mesh>(null);

  const targetLm = useMemo(() => LANDMARKS.find((l) => l.id === navTargetId) ?? null, [navTargetId]);
  const destPt = targetLm?.navTarget ?? (targetLm?.mapLabel ? [targetLm.mapLabel.x, targetLm.mapLabel.z] : null);

  useFrame(({ clock }, dt) => {
    if (!destPt) return;
    recomputeTimer.current += dt;
    if (recomputeTimer.current > 0.6 || route.length === 0) {
      recomputeTimer.current = 0;
      setRoute(computeCampusRoute3D(playerState.position.x, playerState.position.z, destPt[0], destPt[1]));
    }
    if (beaconRef.current) {
      beaconRef.current.position.y = 3.5 + Math.sin(clock.getElapsedTime() * 3) * 0.45;
      beaconRef.current.rotation.y = clock.getElapsedTime() * 1.6;
    }
  });

  const markers = useMemo(() => {
    if (route.length < 2) return [];
    const out: { x: number; y: number; z: number; yaw: number }[] = [];
    for (let i = 0; i < route.length - 1; i++) {
      const [x1, y1, z1] = route[i];
      const [x2, y2, z2] = route[i + 1];
      const segLen = Math.hypot(x2 - x1, z2 - z1);
      if (segLen < 2) continue;
      const yaw = Math.atan2(-(x2 - x1), -(z2 - z1));
      const steps = Math.max(1, Math.floor(segLen / 9));
      for (let s = 1; s <= steps; s++) {
        const f = s / (steps + 1);
        out.push({ x: x1 + (x2 - x1) * f, y: y1 + (y2 - y1) * f, z: z1 + (z2 - z1) * f, yaw });
      }
    }
    return out.slice(0, 52);
  }, [route]);

  if (!navTargetId || !destPt) return null;

  return (
    <group>
      {markers.map((m, idx) => (
        <mesh key={idx} position={[m.x, m.y, m.z]} rotation={[-Math.PI / 2, 0, m.yaw]}>
          <coneGeometry args={[0.55, 1.35, 3]} />
          <meshStandardMaterial color="#f5c542" emissive="#f59e0b" emissiveIntensity={0.9} transparent opacity={0.88} />
        </mesh>
      ))}

      {/* Destination Arrival Beacon */}
      <group position={[destPt[0], 0, destPt[1]]}>
        <mesh ref={beaconRef} position={[0, 3.5, 0]}>
          <octahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.1} />
        </mesh>
        <mesh position={[0, 9, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 18, 12, 1, true]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.25} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}
