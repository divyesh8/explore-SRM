import { useMemo } from 'react';
import { CAMPUS_WALL_X, GATE_Z_CENTER, GATE_Z_HALF, WORLD_BOUNDS } from '../../data/campusMap';
import { Builder } from '../../utils/geometryBuilder';
import { BuilderGroup } from './BuilderGroup';

/**
 * Western campus compound wall along GST Road (x = -185), flanking the
 * SRM Main Arch Gate GLB (`z = 3.5 .. 32.5`) + Potheri Foot-Overbridge Stair Motif on GST Road.
 */
export function MainGateAndWall({ includePhysics = true }: { includePhysics?: boolean }) {
  const built = useMemo(() => {
    const b = new Builder();
    const x = CAMPUS_WALL_X;

    const buildWallSpan = (zStart: number, zEnd: number) => {
      const span = zEnd - zStart;
      const bays = Math.max(1, Math.round(span / 7));
      const bayD = span / bays;
      for (let i = 0; i <= bays; i++) {
        const pz = zStart + i * bayD;
        b.box(x, 1.35, pz, 0.55, 2.7, 0.55, 'cream', { collide: true });
        b.box(x, 2.76, pz, 0.66, 0.12, 0.66, 'terracotta');
        if (i < bays) {
          const cz = pz + bayD / 2;
          b.box(x, 0.9, cz, 0.3, 1.8, bayD - 0.5, 'plaster', { collide: true });
          b.box(x, 1.84, cz, 0.38, 0.08, bayD - 0.46, 'granite');
          b.box(x, 2.48, cz, 0.06, 0.06, bayD - 0.5, 'darkSteel', { collide: true });
          for (let p = 1; p < 7; p++) {
            b.box(x, 2.15, pz + (bayD * p) / 7, 0.04, 0.66, 0.04, 'darkSteel');
          }
        }
      }
    };

    buildWallSpan(WORLD_BOUNDS.z1 + 115, GATE_Z_CENTER - GATE_Z_HALF);
    buildWallSpan(GATE_Z_CENTER + GATE_Z_HALF + 2, WORLD_BOUNDS.z2 - 4);

    // Potheri Pedestrian Foot-Overbridge & Bus Shelter along GST Road (x = -212..-192, z = 48)
    b.box(-193.5, 1.45, 39.0, 2.2, 2.9, 5.6, 'steel');
    b.box(-193.5, 2.95, 39.0, 2.8, 0.14, 6.2, 'paintBlue');
    b.box(-193.5, 0.45, 39.0, 0.6, 0.08, 4.4, 'granite', { collide: true });

    return { meshes: b.build(), colliders: b.colliders };
  }, []);

  return <BuilderGroup meshes={built.meshes} colliders={built.colliders} includePhysics={includePhysics} />;
}
