import { useMemo } from 'react';
import { CAMPUS_WALL_Z, GATE_HALF_WIDTH, WORLD_BOUNDS } from '../../data/campusMap';
import { Builder } from '../../utils/geometryBuilder';
import { makeSignTexture } from '../../utils/textures';
import { BuilderGroup } from './BuilderGroup';
import * as THREE from 'three';

/**
 * Campus perimeter compound wall, arched main entrance portal, pedestrian
 * wicket gate, boom barrier, and security gatehouse cabin.
 *
 * Note: Phase 1 uses a representative South Indian university entrance portal.
 * Phase 2 replaces this with the exact verified SRM KTR Main Arch geometry.
 */
export function MainGateAndWall({ includePhysics = true }: { includePhysics?: boolean }) {
  const archSignMat = useMemo(() => {
    const tex = makeSignTexture(
      ['SRM INSTITUTE OF SCIENCE & TECHNOLOGY', 'KATTANKULATHUR CAMPUS  •  PROTOTYPE GATE'],
      { bg: '#0e2756', fg: '#ffffff', accent: '#f5c542', w: 1536, h: 320 },
    );
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, metalness: 0.1 });
  }, []);

  const cabinSignMat = useMemo(() => {
    const tex = makeSignTexture(['SECURITY & VISITOR PASS'], {
      bg: '#16356d',
      fg: '#ffffff',
      accent: '#f5c542',
      w: 512,
      h: 160,
    });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
  }, []);

  const built = useMemo(() => {
    const b = new Builder();
    const z = CAMPUS_WALL_Z;

    // Compound wall segments left (-118 .. -10) and right (10 .. 118)
    const buildWallSpan = (xStart: number, xEnd: number) => {
      const span = xEnd - xStart;
      const bays = Math.round(span / 6);
      const bayW = span / bays;
      for (let i = 0; i <= bays; i++) {
        const px = xStart + i * bayW;
        // Masonry pier with cap
        b.box(px, 1.35, z, 0.55, 2.7, 0.55, 'cream', { collide: true });
        b.box(px, 2.76, z, 0.66, 0.12, 0.66, 'terracotta');
        if (i < bays) {
          const cx = px + bayW / 2;
          // Lower plaster masonry + decorative iron grille above
          b.box(cx, 0.85, z, bayW - 0.5, 1.7, 0.3, 'plaster', { collide: true });
          b.box(cx, 1.74, z, bayW - 0.46, 0.08, 0.36, 'granite');
          // Top rail + grille pickets
          b.box(cx, 2.45, z, bayW - 0.5, 0.06, 0.06, 'darkSteel', { collide: true });
          for (let p = 1; p < 8; p++) {
            const bx = px + (bayW * p) / 8;
            b.box(bx, 2.1, z, 0.04, 0.72, 0.04, 'darkSteel');
          }
        }
      }
    };

    buildWallSpan(WORLD_BOUNDS.x1 + 2, -GATE_HALF_WIDTH);
    buildWallSpan(GATE_HALF_WIDTH, WORLD_BOUNDS.x2 - 2);

    // Main Entrance Monumental Portal Pillars (x = -9.2, -7.4 and x = 7.4, 9.2)
    for (const side of [-1, 1] as const) {
      const innerX = side * 7.6;
      const outerX = side * 9.8;
      // Clad granite plinth + twin columns
      b.box(innerX, 3.4, z, 1.35, 6.8, 1.55, 'granite', { collide: true });
      b.box(outerX, 2.9, z, 1.15, 5.8, 1.35, 'cream', { collide: true });
      // Side pedestrian portal lintel between innerX & outerX
      b.box((innerX + outerX) / 2, 4.3, z, 2.4, 0.65, 1.25, 'cream');
      // Accent bands
      b.box(innerX, 6.95, z, 1.55, 0.3, 1.75, 'trim');
      // Gate lantern on outer pillar
      b.box(outerX, 6.05, z, 0.38, 0.45, 0.38, 'lamp');
    }

    // Main overhead fascia beam spanning the roadway (-8.3 .. +8.3)
    b.box(0, 6.35, z, 17.6, 1.45, 1.5, 'paintBlue', { collide: true });
    b.box(0, 7.22, z, 18.4, 0.32, 1.9, 'trim');
    b.box(0, 5.55, z, 17.2, 0.18, 1.65, 'granite');

    // Raised boom barrier on inbound & outbound lanes (open so player can walk/run freely)
    for (const side of [-1, 1] as const) {
      const bx = side * 6.5;
      const bz = z - 2.2;
      b.box(bx, 0.55, bz, 0.38, 1.1, 0.38, 'yellow', { collide: true });
      // angled open barrier arm
      b.box(bx - side * 1.4, 2.15, bz, 3.2, 0.1, 0.08, 'trim', { rotZ: side * 0.72 });
    }

    // Security Cabin (x: 11..16, z: 113..117)
    b.boxMinMax(10.8, 0, 112.8, 16.2, 0.2, 117.2, 'granite', true);
    b.wall(11, 117, 16, 117, 0.2, 2.8, 0.24, 'cream', [{ at: 2.5, w: 2.4, bottom: 0.95, top: 2.25, kind: 'window' }], { chajja: true });
    b.wall(11, 113, 16, 113, 0.2, 2.8, 0.24, 'cream', [{ at: 2.5, w: 1.8, bottom: 0.95, top: 2.2, kind: 'window' }], { chajja: true });
    b.wall(11, 113, 11, 117, 0.2, 2.8, 0.24, 'cream', [
      { at: 1.3, w: 1.5, bottom: 0.95, top: 2.25, kind: 'window' },
      { at: 3.1, w: 0.95, bottom: 0, top: 2.15, kind: 'door' },
    ]);
    b.wall(16, 113, 16, 117, 0.2, 2.8, 0.24, 'cream', []);
    // Cabin roof slab + overhang
    b.boxMinMax(10.5, 3.0, 112.5, 16.5, 3.22, 117.5, 'trim', true);
    b.boxMinMax(10.6, 3.22, 112.6, 16.4, 3.42, 117.4, 'paintBlue', false);

    return { meshes: b.build(), colliders: b.colliders };
  }, []);

  return (
    <group>
      <BuilderGroup meshes={built.meshes} colliders={built.colliders} includePhysics={includePhysics} />
      {/* Front & rear fascia signboards on the Main Entrance arch */}
      <mesh position={[0, 6.36, CAMPUS_WALL_Z + 0.77]} material={archSignMat}>
        <planeGeometry args={[14.4, 1.18]} />
      </mesh>
      <mesh position={[0, 6.36, CAMPUS_WALL_Z - 0.77]} rotation={[0, Math.PI, 0]} material={archSignMat}>
        <planeGeometry args={[14.4, 1.18]} />
      </mesh>
      {/* Security cabin sign */}
      <mesh position={[11 - 0.14, 2.68, 115]} rotation={[0, -Math.PI / 2, 0]} material={cabinSignMat}>
        <planeGeometry args={[2.8, 0.48]} />
      </mesh>
    </group>
  );
}
