import { useMemo } from 'react';
import { CAMPUS_WALL_X, GATE_Z_CENTER, GATE_Z_HALF, WORLD_BOUNDS } from '../../data/campusMap';
import { Builder } from '../../utils/geometryBuilder';
import { BuilderGroup } from './BuilderGroup';

/**
 * Western campus compound boundary wall along GST Road (x = -470), flanking
 * the Pink-and-White SRM Main Arch Gate (`z = 120.5 .. 151.5`).
 */
export function MainGateAndWall({ includePhysics = true }: { includePhysics?: boolean }) {
  const built = useMemo(() => {
    const b = new Builder();
    const x = CAMPUS_WALL_X;

    const buildWallSpan = (zStart: number, zEnd: number) => {
      const span = zEnd - zStart;
      const bays = Math.max(1, Math.round(span / 8));
      const bayD = span / bays;
      for (let i = 0; i <= bays; i++) {
        const pz = zStart + i * bayD;
        b.box(x, 1.35, pz, 0.55, 2.7, 0.55, 'cream', { collide: true });
        b.box(x, 2.76, pz, 0.66, 0.14, 0.66, 'terracotta');
        if (i < bays) {
          const cz = pz + bayD / 2;
          b.box(x, 0.9, cz, 0.3, 1.8, bayD - 0.5, 'plaster', { collide: true });
          b.box(x, 2.45, cz, 0.06, 0.06, bayD - 0.5, 'darkSteel', { collide: true });
        }
      }
    };

    buildWallSpan(WORLD_BOUNDS.z1 + 10, GATE_Z_CENTER - GATE_Z_HALF);
    buildWallSpan(GATE_Z_CENTER + GATE_Z_HALF + 1.5, WORLD_BOUNDS.z2 - 10);

    return { meshes: b.build(), colliders: b.colliders };
  }, []);

  return <BuilderGroup meshes={built.meshes} colliders={built.colliders} includePhysics={includePhysics} />;
}
