import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CAMPUS_COLLECTIBLES } from '../../data/missions';
import { playerState } from '../../game/GameManager';
import { useGameStore } from '../../store/gameStore';

export function CampusCollectibles() {
  const collectedIds = useGameStore((s) => s.collectedIds);
  const groupRefs = useRef<Record<string, THREE.Group | null>>({});

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const px = playerState.position.x;
    const py = playerState.position.y;
    const pz = playerState.position.z;
    const st = useGameStore.getState();

    for (const item of CAMPUS_COLLECTIBLES) {
      if (st.collectedIds.includes(item.id)) continue;
      const g = groupRefs.current[item.id];
      if (g) {
        g.rotation.y = t * 1.8;
        g.position.y = item.position[1] + Math.sin(t * 2.5 + item.position[0]) * 0.14;
      }
      const d = Math.hypot(px - item.position[0], pz - item.position[2]);
      const dy = Math.abs(py + 1.0 - item.position[1]);
      if (d < 2.1 && dy < 2.2) {
        st.collectItem(item.id, item.name);
      }
    }
  });

  return (
    <group>
      {CAMPUS_COLLECTIBLES.map((c) => {
        if (collectedIds.includes(c.id)) return null;
        return (
          <group
            key={c.id}
            ref={(el) => {
              groupRefs.current[c.id] = el;
            }}
            position={c.position}
          >
            {/* Glowing Golden SRM Collectible Medallion */}
            <mesh castShadow>
              <octahedronGeometry args={[0.32, 0]} />
              <meshStandardMaterial
                color="#f5c542"
                emissive="#f59e0b"
                emissiveIntensity={0.85}
                metalness={0.75}
                roughness={0.2}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.46, 0.03, 8, 24]} />
              <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.7} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
