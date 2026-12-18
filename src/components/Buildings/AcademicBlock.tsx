import { useMemo } from 'react';
import * as THREE from 'three';
import { Builder, type Opening } from '../../utils/geometryBuilder';
import { makeSignTexture } from '../../utils/textures';
import { BuilderGroup } from '../Environment/BuilderGroup';
import { InteractiveBench } from '../Interactions/InteractiveBench';
import { InteractiveDoor } from '../Interactions/InteractiveDoor';
import { InteractiveSign } from '../Interactions/InteractiveSign';

/**
 * Enterable 3-storey South Indian Academic Block (Prototype).
 * Footprint: x = 22..58 (36m), z = 46..78 (32m).
 *
 * Includes:
 * - Raised plinth (y = 0.45) with front granite steps & side wheelchair ramp
 * - Covered West verandah colonnade & entrance portico
 * - Ground Floor Reception Lobby with desk, benches & noticeboard
 * - Classroom G-101 with interactive hinged door, rows of student desks, podium & chalkboard
 * - Restricted South Seminar Wing (peerable windows + access notice)
 * - Half-landing U-staircase up to the First Floor Lobby & West Verandah Balcony (y = 4.25)
 * - Full Second Floor architectural exterior + rooftop parapet & stair headroom mumty
 */
export function AcademicBlock({ includePhysics = true }: { includePhysics?: boolean }) {
  const fasciaMat = useMemo(() => {
    const tex = makeSignTexture(['ACADEMIC BLOCK', 'PROTOTYPE TEACHING BUILDING'], {
      bg: '#122f63',
      fg: '#ffffff',
      accent: '#f5c542',
      w: 1024,
      h: 256,
    });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 });
  }, []);

  const roomPlaqueMat = useMemo(() => {
    const tex = makeSignTexture(['ROOM G-101', 'LECTURE HALL  •  OPEN'], {
      bg: '#17386d',
      fg: '#ffffff',
      accent: '#f5c542',
      w: 512,
      h: 192,
    });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
  }, []);

  const lockedPlaqueMat = useMemo(() => {
    const tex = makeSignTexture(['EXAMINATION & FACULTY WING', 'RESTRICTED ACCESS'], {
      bg: '#5c1f24',
      fg: '#ffffff',
      accent: '#f5c542',
      w: 512,
      h: 192,
    });
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 });
  }, []);

  const boardTextMat = useMemo(() => {
    const tex = makeSignTexture(
      ['CS101 — DATA STRUCTURES & ALGORITHMS', 'Graphs  •  Shortest Paths  •  Spatial Indexing'],
      { bg: '#1e4a38', fg: '#e8f5ec', accent: '#c9a227', w: 1024, h: 384 },
    );
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78 });
  }, []);

  const built = useMemo(() => {
    const b = new Builder();

    const X1 = 22;
    const X2 = 58;
    const Z1 = 46;
    const Z2 = 78;
    const G_Y = 0.45; // Ground floor finished level
    const F1_Y = 4.25; // First floor finished level (slab 4.05..4.25)
    const F2_Y = 8.05; // Second floor level (slab 7.85..8.05)
    const RF_Y = 11.85; // Roof slab top (11.65..11.85)

    // --- 1. Plinth, Front Steps, Wheelchair Ramp & Entrance Portico ---
    b.boxMinMax(X1, 0, Z1, X2, G_Y, Z2, 'granite', true);
    // Main entrance steps: x = 19.6 -> 22.0, z centered at 62, width 5.6
    b.stairs({ x: 19.6, z: 62, y: 0, rise: G_Y, run: 2.4, steps: 3, width: 5.6, dir: '+x', mat: 'granite' });
    // Accessible gentle ramp along south side of portico (z = 65.4..67.6, x = 17.8..22.0)
    b.stairs({ x: 18.0, z: 66.5, y: 0, rise: G_Y, run: 4.0, steps: 8, width: 2.0, dir: '+x', mat: 'concrete' });
    b.railing(18.0, 67.55, 22.0, 67.55, 0, G_Y, 0.92);

    // Entrance portico canopy (x: 18.6..22.2, z: 58.6..65.4)
    b.cyl(19.2, 2.15, 59.1, 0.24, 0.28, 4.3, 'cream', { collide: true });
    b.cyl(19.2, 2.15, 64.9, 0.24, 0.28, 4.3, 'cream', { collide: true });
    b.boxMinMax(18.5, 4.1, 58.4, 22.2, 4.45, 65.6, 'trim', true);
    b.boxMinMax(18.55, 4.45, 58.45, 22.1, 4.85, 65.55, 'paintBlue', false);

    // --- 2. West Verandah Colonnade (x = 22, Ground + First Floor) ---
    for (let z = Z1 + 0.35; z <= Z2 - 0.3; z += 4.5) {
      b.box(X1 + 0.28, (G_Y + F2_Y) / 2, z, 0.52, F2_Y - G_Y, 0.52, 'cream', { collide: true });
    }
    // Ground floor verandah low parapet walls (leaving entrance z = 59..65 open)
    b.boxMinMax(X1, G_Y, Z1, X1 + 0.32, G_Y + 1.0, 59.0, 'plasterAlt', true);
    b.boxMinMax(X1, G_Y + 1.0, Z1, X1 + 0.4, G_Y + 1.08, 59.0, 'granite', false);
    b.boxMinMax(X1, G_Y, 65.0, X1 + 0.32, G_Y + 1.0, Z2, 'plasterAlt', true);
    b.boxMinMax(X1, G_Y + 1.0, 65.0, X1 + 0.4, G_Y + 1.08, Z2, 'granite', false);
    // Verandah north & south end walls (Ground + First floor)
    b.boxMinMax(X1, G_Y, Z1, 26.5, G_Y + 1.05, Z1 + 0.3, 'plasterAlt', true);
    b.boxMinMax(X1, G_Y, Z2 - 0.3, 26.5, G_Y + 1.05, Z2, 'plasterAlt', true);

    // --- 3. Ground Floor Exterior & Interior Walls (y = 0.45 .. 4.05, h = 3.6) ---
    const GH = 3.6;
    const northWindows: Opening[] = [4.5, 9.5, 14.5, 21.5, 27.5].map((at) => ({
      at,
      w: 2.4,
      bottom: 0.95,
      top: 2.55,
      kind: 'window',
    }));
    // North wall (x = 26.5 -> 58, z = 46.15)
    b.wall(26.5, Z1 + 0.15, X2, Z1 + 0.15, G_Y, GH, 0.3, 'plaster', northWindows, { chajja: true });
    // South wall (x = 26.5 -> 58, z = 77.85)
    b.wall(26.5, Z2 - 0.15, X2, Z2 - 0.15, G_Y, GH, 0.3, 'plaster', northWindows, { chajja: true });
    // East wall (x = 57.85, z = 46 -> 78)
    const eastOpenings: Opening[] = [5, 11, 16, 21, 27].map((at) => ({
      at,
      w: 2.2,
      bottom: 0.95,
      top: 2.6,
      kind: 'window',
    }));
    b.wall(X2 - 0.15, Z1, X2 - 0.15, Z2, G_Y, GH, 0.3, 'plaster', eastOpenings, { chajja: true });

    // Verandah-to-interior wall at x = 26.5 (z = 46 -> 78, length = 32):
    // wide open lobby archway at z = 58.5..65.5 (at = 16, w = 7.0) + windows into wings
    b.wall(26.5, Z1, 26.5, Z2, G_Y, GH, 0.28, 'cream', [
      { at: 3.5, w: 2.2, bottom: 1.0, top: 2.5, kind: 'window' },
      { at: 8.0, w: 2.2, bottom: 1.0, top: 2.5, kind: 'window' },
      { at: 16.0, w: 7.0, bottom: 0, top: 3.1, kind: 'open' },
      { at: 24.0, w: 2.2, bottom: 1.0, top: 2.5, kind: 'window' },
      { at: 28.5, w: 2.2, bottom: 1.0, top: 2.5, kind: 'window' },
    ]);

    // Lobby North Partition (z = 57, x = 26.5 -> 44, length = 17.5):
    // Doorway into Classroom G-101 at x = 29.8..31.0 (at = 3.9, w = 1.2) + corridor clerestory windows
    b.wall(26.5, 57, 44, 57, G_Y, GH, 0.24, 'cream', [
      { at: 3.9, w: 1.2, bottom: 0, top: 2.25, kind: 'door' },
      { at: 9.0, w: 2.6, bottom: 1.1, top: 2.5, kind: 'window' },
      { at: 14.0, w: 2.6, bottom: 1.1, top: 2.5, kind: 'window' },
    ]);

    // Classroom G-101 East Wall (x = 44, z = 46 -> 57)
    b.wall(44, Z1, 44, 57, G_Y, GH, 0.24, 'cream', []);
    // Back East Wing Partition (z = 57, x = 44 -> 58 — closed room behind classroom)
    b.wall(44, 57, X2, 57, G_Y, GH, 0.24, 'cream', [{ at: 3.0, w: 1.8, bottom: 1.1, top: 2.4, kind: 'window' }]);

    // Lobby South Partition (z = 67, x = 26.5 -> 58, length = 31.5):
    // Restricted Faculty/Seminar Wing — glazed windows + closed wooden door
    b.wall(26.5, 67, X2, 67, G_Y, GH, 0.24, 'cream', [
      { at: 4.0, w: 1.1, bottom: 0, top: 2.2, kind: 'door' },
      { at: 8.8, w: 2.8, bottom: 1.0, top: 2.45, kind: 'window' },
      { at: 14.0, w: 2.8, bottom: 1.0, top: 2.45, kind: 'window' },
    ]);
    // Fixed closed door leaf in the restricted doorway (x = 30.5, z = 67)
    b.box(30.5, G_Y + 1.1, 67, 1.06, 2.18, 0.08, 'wood', { collide: true });
    b.wall(44, 67, 44, Z2, G_Y, GH, 0.24, 'cream', []);

    // --- 4. Ground Floor Furniture (Lobby, Classroom G-101, Peerable South Room) ---
    // Reception desk in Lobby (x = 34.5, z = 64.8)
    b.box(34.5, G_Y + 0.55, 64.8, 3.4, 1.1, 0.85, 'wood', { collide: true });
    b.box(34.5, G_Y + 1.12, 64.8, 3.55, 0.06, 0.96, 'granite');
    // Lobby columns
    b.cyl(35.5, G_Y + GH / 2, 58.6, 0.24, 0.24, GH, 'cream', { collide: true });
    b.cyl(35.5, G_Y + GH / 2, 65.4, 0.24, 0.24, GH, 'cream', { collide: true });

    // Classroom G-101 interior (x: 26.8..43.8, z: 46.4..56.8)
    // Teacher's dais & podium along east wall (x = 42.3..43.8)
    b.boxMinMax(42.1, G_Y, 48.0, 43.85, G_Y + 0.2, 55.2, 'granite', true);
    b.box(42.6, G_Y + 0.78, 53.8, 0.7, 1.15, 0.65, 'wood', { collide: true });
    // Green chalkboard frame on east wall (x = 43.84, z = 51.4)
    b.box(43.84, G_Y + 1.85, 51.4, 0.08, 1.55, 4.8, 'wood');
    b.box(43.8, G_Y + 1.1, 51.4, 0.14, 0.06, 4.8, 'steel');

    // 3 columns x 3 rows of student dual-desks & benches facing +X (toward chalkboard)
    const deskXs = [31.5, 35.2, 38.9];
    const deskZs = [48.4, 51.4, 54.4];
    for (const dx of deskXs) {
      for (const dz of deskZs) {
        // Desk top + steel legs
        b.box(dx + 0.35, G_Y + 0.75, dz, 0.55, 0.05, 1.65, 'wood', { collide: true });
        b.box(dx + 0.35, G_Y + 0.37, dz - 0.74, 0.45, 0.74, 0.05, 'darkSteel');
        b.box(dx + 0.35, G_Y + 0.37, dz + 0.74, 0.45, 0.74, 0.05, 'darkSteel');
        // Student bench behind desk
        b.box(dx - 0.28, G_Y + 0.45, dz, 0.36, 0.05, 1.65, 'wood', { collide: true });
        b.box(dx - 0.28, G_Y + 0.22, dz - 0.74, 0.32, 0.44, 0.05, 'darkSteel');
        b.box(dx - 0.28, G_Y + 0.22, dz + 0.74, 0.32, 0.44, 0.05, 'darkSteel');
      }
    }

    // Ceiling fans in Lobby & Classroom
    for (const [fx, fz] of [
      [31, 62],
      [39, 62],
      [33.5, 51.4],
      [39.5, 51.4],
    ] as const) {
      b.cyl(fx, G_Y + GH - 0.22, fz, 0.03, 0.03, 0.44, 'trim');
      b.cyl(fx, G_Y + GH - 0.44, fz, 0.14, 0.14, 0.07, 'trim');
      b.box(fx, G_Y + GH - 0.44, fz, 1.35, 0.02, 0.12, 'trim');
      b.box(fx, G_Y + GH - 0.44, fz, 0.12, 0.02, 1.35, 'trim');
    }

    // Conference table visible inside restricted South Seminar Room
    b.box(35.0, G_Y + 0.76, 72.0, 5.4, 0.08, 1.8, 'wood');
    b.box(33.2, G_Y + 0.38, 72.0, 0.3, 0.74, 1.1, 'darkSteel');
    b.box(36.8, G_Y + 0.38, 72.0, 0.3, 0.74, 1.1, 'darkSteel');

    // --- 5. Grand U-Staircase (Ground 0.45 -> Mid-landing 2.35 -> First Floor 4.25) ---
    // Stairwell void spans x: 45.5..55.5, z: 58.0..66.0
    // Flight 1 (north side, going +X): x = 45.5 -> 51.2, y = 0.45 -> 2.35
    b.stairs({ x: 45.5, z: 59.7, y: G_Y, rise: 1.9, run: 5.7, steps: 12, width: 2.8, dir: '+x', mat: 'granite', solid: false });
    // Mid-landing slab: x = 51.2..55.5, z = 58.0..66.0, top = 2.35
    b.boxMinMax(51.2, 2.15, 58.0, 55.5, 2.35, 66.0, 'granite', true);
    // Flight 2 (south side, going -X): x = 51.2 -> 45.5, y = 2.35 -> 4.25
    b.stairs({ x: 51.2, z: 64.3, y: 2.35, rise: 1.9, run: 5.7, steps: 12, width: 2.8, dir: '-x', mat: 'granite', solid: false });

    // Stairwell inner guard railings
    b.railing(45.5, 61.15, 51.2, 61.15, G_Y, 2.35, 0.95);
    b.railing(51.2, 62.85, 45.5, 62.85, 2.35, F1_Y, 0.95);
    b.railing(51.25, 61.15, 51.25, 62.85, 2.35, 2.35, 0.95);

    // --- 6. First Floor Slab (y = 4.05..4.25) with Stairwell Cutout (x: 45.5..55.5, z: 58..66) ---
    b.boxMinMax(X1, 4.05, Z1, 45.5, F1_Y, Z2, 'concrete', true);
    b.boxMinMax(45.5, 4.05, Z1, X2, F1_Y, 58.0, 'concrete', true);
    b.boxMinMax(45.5, 4.05, 66.0, X2, F1_Y, Z2, 'concrete', true);
    b.boxMinMax(55.5, 4.05, 58.0, X2, F1_Y, 66.0, 'concrete', true);
    // First-floor verandah tile finish
    b.boxMinMax(X1 + 0.3, F1_Y, Z1 + 0.3, 26.5, F1_Y + 0.02, Z2 - 0.3, 'redtile', false);

    // Stairwell protection railings on First Floor (leaving arrival x = 45.5, z = 62.8..65.8 open)
    b.railing(45.5, 58.05, 55.5, 58.05, F1_Y, F1_Y, 1.02);
    b.railing(55.45, 58.05, 55.45, 65.95, F1_Y, F1_Y, 1.02);
    b.railing(45.5, 65.95, 55.5, 65.95, F1_Y, F1_Y, 1.02);
    b.railing(45.55, 58.05, 45.55, 62.7, F1_Y, F1_Y, 1.02);

    // --- 7. First Floor Walls & Open West Balcony (y = 4.25 .. 7.85, h = 3.6) ---
    const F1H = 3.6;
    // West Balcony parapet wall + steel handrail overlooking Main Avenue
    b.boxMinMax(X1, F1_Y, Z1, X1 + 0.3, F1_Y + 0.92, Z2, 'plasterAlt', true);
    b.boxMinMax(X1 - 0.04, F1_Y + 0.92, Z1, X1 + 0.34, F1_Y + 1.0, Z2, 'granite', false);
    b.boxMinMax(X1, F1_Y, Z1, 26.5, F1_Y + 1.05, Z1 + 0.3, 'plasterAlt', true);
    b.boxMinMax(X1, F1_Y, Z2 - 0.3, 26.5, F1_Y + 1.05, Z2, 'plasterAlt', true);

    b.wall(26.5, Z1 + 0.15, X2, Z1 + 0.15, F1_Y, F1H, 0.3, 'plaster', northWindows, { chajja: true });
    b.wall(26.5, Z2 - 0.15, X2, Z2 - 0.15, F1_Y, F1H, 0.3, 'plaster', northWindows, { chajja: true });
    b.wall(X2 - 0.15, Z1, X2 - 0.15, Z2, F1_Y, F1H, 0.3, 'plaster', eastOpenings, { chajja: true });

    // Verandah wall on First Floor — wide open central breezeway so players walk straight out to the balcony!
    b.wall(26.5, Z1, 26.5, Z2, F1_Y, F1H, 0.28, 'cream', [
      { at: 4.0, w: 2.4, bottom: 1.0, top: 2.5, kind: 'window' },
      { at: 9.0, w: 2.4, bottom: 1.0, top: 2.5, kind: 'window' },
      { at: 16.0, w: 7.4, bottom: 0, top: 3.1, kind: 'open' },
      { at: 23.0, w: 2.4, bottom: 1.0, top: 2.5, kind: 'window' },
      { at: 28.0, w: 2.4, bottom: 1.0, top: 2.5, kind: 'window' },
    ]);
    // First-floor wing corridor walls (closed tutorial rooms with corridor windows)
    b.wall(26.5, 57, X2, 57, F1_Y, F1H, 0.24, 'cream', [
      { at: 6.0, w: 2.8, bottom: 1.05, top: 2.45, kind: 'window' },
      { at: 13.0, w: 2.8, bottom: 1.05, top: 2.45, kind: 'window' },
    ]);
    b.wall(26.5, 67, X2, 67, F1_Y, F1H, 0.24, 'cream', [
      { at: 6.0, w: 2.8, bottom: 1.05, top: 2.45, kind: 'window' },
      { at: 13.0, w: 2.8, bottom: 1.05, top: 2.45, kind: 'window' },
    ]);

    // --- 8. Second Floor Exterior Shell (y = 7.85 .. 11.85) & Roof Parapet ---
    b.boxMinMax(X1 - 0.35, 7.85, Z1 - 0.35, X2 + 0.35, F2_Y, Z2 + 0.35, 'trim', true);
    const westWindows2F: Opening[] = [4, 9, 13.5, 18.5, 23, 28].map((at) => ({
      at,
      w: 2.4,
      bottom: 1.0,
      top: 2.55,
      kind: 'window',
    }));
    const northWindows2F: Opening[] = [4, 9.5, 15, 20.5, 26, 31.5].map((at) => ({
      at,
      w: 2.4,
      bottom: 1.0,
      top: 2.55,
      kind: 'window',
    }));
    b.wall(X1 + 0.15, Z1, X1 + 0.15, Z2, F2_Y, 3.6, 0.3, 'plaster', westWindows2F, { chajja: true, collide: false });
    b.wall(X1, Z1 + 0.15, X2, Z1 + 0.15, F2_Y, 3.6, 0.3, 'plaster', northWindows2F, { chajja: true, collide: false });
    b.wall(X1, Z2 - 0.15, X2, Z2 - 0.15, F2_Y, 3.6, 0.3, 'plaster', northWindows2F, { chajja: true, collide: false });
    b.wall(X2 - 0.15, Z1, X2 - 0.15, Z2, F2_Y, 3.6, 0.3, 'plaster', westWindows2F, { chajja: true, collide: false });

    // Roof cornice slab + terracotta/blue parapet + rooftop stair mumty
    b.boxMinMax(X1 - 0.55, 11.65, Z1 - 0.55, X2 + 0.55, RF_Y, Z2 + 0.55, 'trim', false);
    b.boxMinMax(X1 - 0.2, RF_Y, Z1 - 0.2, X2 + 0.2, RF_Y + 0.95, Z1 + 0.15, 'plasterAlt', false);
    b.boxMinMax(X1 - 0.2, RF_Y, Z2 - 0.15, X2 + 0.2, RF_Y + 0.95, Z2 + 0.2, 'plasterAlt', false);
    b.boxMinMax(X1 - 0.2, RF_Y, Z1, X1 + 0.15, RF_Y + 0.95, Z2, 'plasterAlt', false);
    b.boxMinMax(X2 - 0.15, RF_Y, Z1, X2 + 0.2, RF_Y + 0.95, Z2, 'plasterAlt', false);
    b.boxMinMax(X1 - 0.3, RF_Y + 0.95, Z1 - 0.3, X1 + 0.25, RF_Y + 1.15, Z2 + 0.3, 'paintBlue', false);
    // Rooftop stairwell headroom mumty + water tank
    b.boxMinMax(47, RF_Y, 58, 56, RF_Y + 2.8, 66, 'cream', false);
    b.boxMinMax(46.6, RF_Y + 2.8, 57.6, 56.4, RF_Y + 3.05, 66.4, 'trim', false);
    b.cyl(52.5, RF_Y + 3.9, 62, 1.35, 1.35, 1.7, 'tank');

    return { meshes: b.build(), colliders: b.colliders };
  }, []);

  return (
    <group>
      <BuilderGroup meshes={built.meshes} colliders={built.colliders} includePhysics={includePhysics} />

      {/* Entrance Portico Signboard */}
      <mesh position={[18.52, 4.65, 62]} rotation={[0, -Math.PI / 2, 0]} material={fasciaMat}>
        <planeGeometry args={[6.4, 0.72]} />
      </mesh>

      {/* Classroom G-101 Plaque & Chalkboard Content */}
      <mesh position={[32.1, 0.45 + 1.65, 57.14]} material={roomPlaqueMat}>
        <planeGeometry args={[0.85, 0.32]} />
      </mesh>
      <mesh position={[43.78, 0.45 + 1.85, 51.4]} rotation={[0, -Math.PI / 2, 0]} material={boardTextMat}>
        <planeGeometry args={[4.6, 1.38]} />
      </mesh>

      {/* Restricted South Wing Plaque */}
      <mesh position={[31.8, 0.45 + 1.65, 66.86]} rotation={[0, Math.PI, 0]} material={lockedPlaqueMat}>
        <planeGeometry args={[0.95, 0.34]} />
      </mesh>

      {/* Interactive Classroom Door, Lobby Noticeboard & Verandah Benches */}
      {includePhysics && (
        <>
          <InteractiveDoor
            id="door-g101"
            hingePosition={[29.82, 0.45, 57]}
            closedYaw={0}
            openAngle={1.55}
            width={1.15}
            height={2.2}
            label="Classroom G-101 Door"
            initialOpen={false}
          />

          <InteractiveSign
            id="sign-academic-notice"
            position={[38.2, 0.45 + 1.55, 57.16]}
            rotationY={0}
            wallMounted
            width={1.7}
            height={0.95}
            bg="#15325e"
            boardLines={['ACADEMIC NOTICE BOARD', 'G-101: Open  •  1st Floor Balcony: Open']}
            title="Academic Block Notice Board"
            body={
              'ACADEMIC BLOCK DIRECTORY (PROTOTYPE)\n\n' +
              '• Ground Floor:\n' +
              '  – Reception Lobby & Verandah\n' +
              '  – Lecture Hall G-101 (Open — press E at the door to enter)\n' +
              '  – Faculty & Examination Wing (Restricted)\n\n' +
              '• First Floor (take the staircase at the east end of the lobby):\n' +
              '  – First Floor Gallery & Open West Balcony overlooking Main Avenue'
            }
          />

          <InteractiveBench id="bench-acad-lobby" position={[39.2, 0.45, 66.35]} rotationY={0} variant="granite" />
          <InteractiveBench id="bench-acad-balcony" position={[23.2, 4.27, 54.0]} rotationY={-Math.PI / 2} variant="garden" />
        </>
      )}
    </group>
  );
}
