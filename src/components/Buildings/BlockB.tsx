import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playerState } from '../../game/GameManager';
import { Builder } from '../../utils/geometryBuilder';
import { makeSignTexture } from '../../utils/textures';
import { BuilderGroup } from '../Environment/BuilderGroup';

/**
 * 5-Storey Campus Block B (Prototype exterior building with distance-based LOD).
 * Footprint: x = 18..58 (40m), z = -48..-6 (42m).
 *
 * Uses two detail levels:
 * - High detail (< 95m from player): full chajja window hoods, vertical fins,
 *   entrance portico, rooftop equipment & glazing mullions.
 * - Low detail (>= 95m): clean massing + window bands + physics collider.
 */
export function BlockB({ includePhysics = true }: { includePhysics?: boolean }) {
  const [near, setNear] = useState(true);
  const checkTimer = useRef(0);

  useFrame((_, dt) => {
    checkTimer.current += dt;
    if (checkTimer.current < 0.35) return;
    checkTimer.current = 0;
    const d = Math.hypot(playerState.position.x - 38, playerState.position.z - -27);
    const shouldBeNear = d < 98;
    if (shouldBeNear !== near) setNear(shouldBeNear);
  });

  const signMat = useMemo(() => {
    const tex = makeSignTexture(['BLOCK B — ENGINEERING ANNEX', 'EXTERIOR PROTOTYPE  •  INTERIOR IN PHASE 3'], {
      bg: '#132f5e',
      fg: '#ffffff',
      accent: '#f5c542',
      w: 1024,
      h: 256,
    });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
  }, []);

  const core = useMemo(() => {
    const b = new Builder();
    const X1 = 18;
    const X2 = 58;
    const Z1 = -48;
    const Z2 = -6;
    const H = 18.6; // 5 floors

    // Granite plinth + main building volume (single solid collider for exterior-only block)
    b.boxMinMax(X1, 0, Z1, X2, 0.5, Z2, 'granite', true);
    b.boxMinMax(X1 + 0.15, 0.5, Z1 + 0.15, X2 - 0.15, H, Z2 - 0.15, 'plaster', true);

    // Floor slab bands & parapet
    for (let f = 1; f <= 5; f++) {
      const fy = 0.5 + f * 3.6;
      b.boxMinMax(X1 - 0.1, fy - 0.22, Z1 - 0.1, X2 + 0.1, fy, Z2 + 0.1, 'trim', false);
    }
    b.boxMinMax(X1, H, Z1, X2, H + 1.0, Z1 + 0.3, 'plasterAlt', false);
    b.boxMinMax(X1, H, Z2 - 0.3, X2, H + 1.0, Z2, 'plasterAlt', false);
    b.boxMinMax(X1, H, Z1, X1 + 0.3, H + 1.0, Z2, 'plasterAlt', false);
    b.boxMinMax(X2 - 0.3, H, Z1, X2, H + 1.0, Z2, 'plasterAlt', false);
    // Central stair tower accent on West facade
    b.boxMinMax(X1 - 0.6, 0.5, -31, X1 + 0.3, H + 3.2, -23, 'paintBlue', true);
    b.boxMinMax(X1 - 0.7, 3.0, -30, X1 - 0.55, H + 2.0, -24, 'glass', false);

    // West entrance canopy & steps
    b.stairs({ x: 15.6, z: -27, y: 0, rise: 0.5, run: 2.4, steps: 3, width: 6.0, dir: '+x', mat: 'granite' });
    b.boxMinMax(14.8, 3.9, -31.2, 18.0, 4.25, -22.8, 'trim', true);
    b.cyl(15.4, 1.95, -30.5, 0.24, 0.26, 3.9, 'cream', { collide: true });
    b.cyl(15.4, 1.95, -23.5, 0.24, 0.26, 3.9, 'cream', { collide: true });

    // Window strip bands (visible at all distances)
    for (let f = 0; f < 5; f++) {
      const wy = 0.5 + f * 3.6 + 1.75;
      // West & East
      b.box(X1 + 0.1, wy, -39.5, 0.12, 1.45, 13.5, 'glass');
      b.box(X1 + 0.1, wy, -14.5, 0.12, 1.45, 13.5, 'glass');
      b.box(X2 - 0.1, wy, -27.0, 0.12, 1.45, 36.0, 'glass');
      // North & South
      b.box(38.0, wy, Z1 + 0.1, 34.0, 1.45, 0.12, 'glass');
      b.box(38.0, wy, Z2 - 0.1, 34.0, 1.45, 0.12, 'glass');
    }

    return { meshes: b.build(), colliders: b.colliders };
  }, []);

  const detail = useMemo(() => {
    const b = new Builder();
    const X1 = 18;
    const X2 = 58;
    const Z1 = -48;
    const Z2 = -6;

    // High-LOD architectural vertical fins, sunshade chajjas, and rooftop tanks
    for (let z = -45; z <= -9; z += 4.5) {
      if (z > -31.5 && z < -22.5) continue;
      b.box(X1 - 0.12, 9.5, z, 0.38, 17.8, 0.28, 'cream');
      b.box(X2 + 0.12, 9.5, z, 0.38, 17.8, 0.28, 'cream');
    }
    for (let x = 22; x <= 54; x += 4.5) {
      b.box(x, 9.5, Z1 - 0.12, 0.28, 17.8, 0.38, 'cream');
      b.box(x, 9.5, Z2 + 0.12, 0.28, 17.8, 0.38, 'cream');
    }
    for (let f = 0; f < 5; f++) {
      const cy = 0.5 + f * 3.6 + 2.58;
      b.box(X1 - 0.32, cy, -39.5, 0.65, 0.1, 14.2, 'trim');
      b.box(X1 - 0.32, cy, -14.5, 0.65, 0.1, 14.2, 'trim');
      b.box(38.0, cy, Z2 + 0.32, 35.0, 0.1, 0.65, 'trim');
      b.box(38.0, cy, Z1 - 0.32, 35.0, 0.1, 0.65, 'trim');
    }
    // Entrance double glass doors (visual, locked)
    b.box(17.95, 1.65, -27, 0.12, 2.3, 2.4, 'wood');
    b.box(17.9, 1.7, -27, 0.14, 1.7, 1.9, 'glass');

    // Rooftop lift machine room & twin water tanks
    b.boxMinMax(22, 18.6, -31, 30, 21.4, -23, 'cream', false);
    b.cyl(44, 19.6, -24, 1.6, 1.6, 2.0, 'tank');
    b.cyl(48, 19.6, -24, 1.6, 1.6, 2.0, 'tank');

    return { meshes: b.build() };
  }, []);

  return (
    <group>
      <BuilderGroup meshes={core.meshes} colliders={core.colliders} includePhysics={includePhysics} />
      {near && <BuilderGroup meshes={detail.meshes} includePhysics={false} />}
      <mesh position={[14.78, 4.5, -27]} rotation={[0, -Math.PI / 2, 0]} material={signMat}>
        <planeGeometry args={[7.2, 0.78]} />
      </mesh>
    </group>
  );
}
