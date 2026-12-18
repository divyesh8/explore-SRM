import { useMemo } from 'react';
import * as THREE from 'three';
import { Builder } from '../../utils/geometryBuilder';
import { makeSignTexture } from '../../utils/textures';
import { BuilderGroup } from '../Environment/BuilderGroup';
import { InteractiveBench } from '../Interactions/InteractiveBench';
import { InteractiveSign } from '../Interactions/InteractiveSign';

/**
 * Enterable open-sided South Indian Canteen Pavilion (Prototype).
 * Footprint: x = -42..-20 (22m), z = 58..80 (22m), facing East (+X) toward Main Avenue.
 *
 * Includes:
 * - Tiled floor plinth with broad eastern & southern entry steps
 * - Steel columns & pitched terracotta-red sheet roof overhang
 * - Serving counter, cash/token counter & filter-coffee / chai corner along the west wall
 * - Dining tables & benches (including interactive seats) and readable Menu Board
 */
export function CanteenPavilion({ includePhysics = true }: { includePhysics?: boolean }) {
  const bannerMat = useMemo(() => {
    const tex = makeSignTexture(['CAMPUS CANTEEN', 'SOUTH INDIAN TIFFIN  •  MEALS  •  FILTER COFFEE'], {
      bg: '#6d2319',
      fg: '#fff7e8',
      accent: '#f5c542',
      w: 1024,
      h: 256,
    });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
  }, []);

  const counterSignMat = useMemo(() => {
    const tex = makeSignTexture(['SELF-SERVICE COUNTER', 'DOSA  •  IDLI  •  BIRYANI  •  CHAI'], {
      bg: '#1c3b2b',
      fg: '#ffffff',
      accent: '#f5c542',
      w: 1024,
      h: 256,
    });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
  }, []);

  const built = useMemo(() => {
    const b = new Builder();
    const X1 = -42;
    const X2 = -20;
    const Z1 = 58;
    const Z2 = 80;
    const FY = 0.3;

    // Plinth & red-tile floor
    b.boxMinMax(X1, 0, Z1, X2, FY, Z2, 'granite', true);
    b.boxMinMax(X1 + 0.2, FY, Z1 + 0.2, X2 - 0.2, FY + 0.02, Z2 - 0.2, 'redtile', false);

    // East entrance steps (x = -20 -> -18.5, z centered at 69, width 6m)
    b.stairs({ x: -18.6, z: 69, y: 0, rise: FY, run: 1.4, steps: 2, width: 6.4, dir: '-x', mat: 'granite' });
    // North steps toward lawn
    b.stairs({ x: -31, z: 81.4, y: 0, rise: FY, run: 1.4, steps: 2, width: 4.6, dir: '-z', mat: 'granite' });

    // Perimeter columns supporting open pavilion roof
    const colXs = [-41.6, -34.5, -27.4, -20.4];
    const colZs = [58.4, 65.5, 72.5, 79.6];
    for (const cx of colXs) {
      for (const cz of colZs) {
        const isInterior = cx > -41 && cx < -21 && cz > 59 && cz < 79;
        if (isInterior) continue;
        b.cyl(cx, FY + 2.0, cz, 0.14, 0.16, 4.0, 'darkSteel', { collide: true });
        b.box(cx, FY + 0.45, cz, 0.42, 0.9, 0.42, 'granite');
      }
    }

    // Low dwarf walls around open sides (leaving wide East & North entrances open)
    b.boxMinMax(X2 - 0.3, FY, Z1, X2, FY + 0.9, 65.6, 'plasterAlt', true);
    b.boxMinMax(X2 - 0.3, FY, 72.4, X2, FY + 0.9, Z2, 'plasterAlt', true);
    b.boxMinMax(X1, FY, Z1, X2, FY + 0.9, Z1 + 0.3, 'plasterAlt', true);
    b.boxMinMax(X1, FY, Z2 - 0.3, -33.5, FY + 0.9, Z2, 'plasterAlt', true);
    b.boxMinMax(-28.5, FY, Z2 - 0.3, X2, FY + 0.9, Z2, 'plasterAlt', true);

    // West back wall (kitchen & service backdrop, x = -42..-37.5)
    b.wall(X1 + 0.15, Z1, X1 + 0.15, Z2, FY, 3.9, 0.3, 'cream', [
      { at: 5.5, w: 2.0, bottom: 1.3, top: 2.5, kind: 'window' },
      { at: 16.5, w: 2.0, bottom: 1.3, top: 2.5, kind: 'window' },
    ]);
    // Kitchen partition wall at x = -38.2 with service hatch windows
    b.wall(-38.2, Z1, -38.2, Z2, FY, 3.9, 0.24, 'cream', [
      { at: 7.5, w: 5.5, bottom: 1.15, top: 2.45, kind: 'open' },
      { at: 15.5, w: 3.8, bottom: 1.15, top: 2.45, kind: 'open' },
    ]);

    // Stainless-steel & granite serving counter in front of kitchen wall (x = -36.8)
    b.box(-36.9, FY + 0.52, 65.5, 0.95, 1.04, 6.2, 'paint', { collide: true });
    b.box(-36.9, FY + 1.07, 65.5, 1.1, 0.07, 6.35, 'granite');
    b.box(-36.6, FY + 1.35, 65.5, 0.45, 0.5, 5.8, 'glass'); // sneeze guard

    // Tea / Filter Coffee stall counter (south-west corner, z = 73.5)
    b.box(-36.9, FY + 0.52, 73.5, 0.95, 1.04, 3.8, 'wood', { collide: true });
    b.box(-36.9, FY + 1.07, 73.5, 1.1, 0.07, 3.95, 'steel');
    // Brass/steel coffee boiler urns
    b.cyl(-36.8, FY + 1.38, 72.8, 0.18, 0.18, 0.55, 'yellow');
    b.cyl(-36.8, FY + 1.38, 74.1, 0.18, 0.18, 0.55, 'chrome');

    // Dual-pitched tropical pavilion roof (sloping east & west from ridge at x = -31)
    const slope = 0.16;
    b.box(-36.8, FY + 4.45, 69, 12.6, 0.14, 24.4, 'terracotta', { rotZ: slope });
    b.box(-25.2, FY + 4.45, 69, 12.6, 0.14, 24.4, 'terracotta', { rotZ: -slope });
    b.box(-31.0, FY + 5.42, 69, 0.9, 0.18, 24.5, 'trim');
    // Steel roof tie beams
    for (const tz of [61, 69, 77]) {
      b.box(-31, FY + 3.95, tz, 21.6, 0.14, 0.14, 'darkSteel');
    }

    // Canteen dining tables (2 columns x 3 rows) with fixed stools on one side
    const tableXs = [-31.0, -25.0];
    const tableZs = [62.5, 69.0, 75.5];
    for (const tx of tableXs) {
      for (const tz of tableZs) {
        b.box(tx, FY + 0.76, tz, 2.2, 0.06, 0.95, 'trim', { collide: true });
        b.cyl(tx - 0.75, FY + 0.38, tz, 0.06, 0.06, 0.74, 'steel');
        b.cyl(tx + 0.75, FY + 0.38, tz, 0.06, 0.06, 0.74, 'steel');
        // Fixed benches on north side; south side of two tables uses InteractiveBench below
        b.box(tx, FY + 0.45, tz - 0.78, 2.0, 0.05, 0.34, 'plastic', { collide: true });
        b.cyl(tx - 0.7, FY + 0.22, tz - 0.78, 0.04, 0.04, 0.44, 'darkSteel');
        b.cyl(tx + 0.7, FY + 0.22, tz - 0.78, 0.04, 0.04, 0.44, 'darkSteel');
        if (!(tx === -25.0 && (tz === 69.0 || tz === 62.5))) {
          b.box(tx, FY + 0.45, tz + 0.78, 2.0, 0.05, 0.34, 'plastic', { collide: true });
          b.cyl(tx - 0.7, FY + 0.22, tz + 0.78, 0.04, 0.04, 0.44, 'darkSteel');
          b.cyl(tx + 0.7, FY + 0.22, tz + 0.78, 0.04, 0.04, 0.44, 'darkSteel');
        }
      }
    }

    // Ceiling fans
    for (const tx of tableXs) {
      for (const tz of [65.5, 72.5]) {
        b.cyl(tx, FY + 3.65, tz, 0.03, 0.03, 0.55, 'darkSteel');
        b.box(tx, FY + 3.38, tz, 1.35, 0.02, 0.12, 'trim');
        b.box(tx, FY + 3.38, tz, 0.12, 0.02, 1.35, 'trim');
      }
    }

    return { meshes: b.build(), colliders: b.colliders };
  }, []);

  return (
    <group>
      <BuilderGroup meshes={built.meshes} colliders={built.colliders} includePhysics={includePhysics} />

      {/* Exterior Canteen Fascia Sign */}
      <mesh position={[-19.65, 3.85, 69]} rotation={[0, Math.PI / 2, 0]} material={bannerMat}>
        <planeGeometry args={[6.8, 0.85]} />
      </mesh>
      {/* Interior Serving Counter Sign */}
      <mesh position={[-38.05, 3.25, 65.5]} rotation={[0, Math.PI / 2, 0]} material={counterSignMat}>
        <planeGeometry args={[5.4, 0.75]} />
      </mesh>

      {includePhysics && (
        <>
          <InteractiveBench id="bench-canteen-1" position={[-25.0, 0.32, 69.85]} rotationY={0} variant="granite" />
          <InteractiveBench id="bench-canteen-2" position={[-25.0, 0.32, 63.35]} rotationY={0} variant="granite" />

          <InteractiveSign
            id="sign-canteen-menu"
            position={[-38.04, 1.85, 70.0]}
            rotationY={Math.PI / 2}
            wallMounted
            width={1.55}
            height={0.95}
            bg="#263d29"
            boardLines={["TODAY'S CANTEEN MENU", 'Masala Dosa ₹45 • Filter Coffee ₹15']}
            title="Campus Canteen Menu Board"
            body={
              "TODAY'S CAMPUS CANTEEN MENU\n\n" +
              '• Ghee Roast / Masala Dosa — ₹45\n' +
              '• Sambar Idli (3 pcs) & Medu Vada — ₹35\n' +
              '• South Indian Full Meals — ₹75\n' +
              '• Veg / Paneer Fried Rice — ₹65\n' +
              '• Kumbakonam Degree Filter Coffee — ₹15\n' +
              '• Ginger Cardamom Chai — ₹12\n' +
              '• Fresh Lime Soda — ₹20'
            }
          />
        </>
      )}
    </group>
  );
}
