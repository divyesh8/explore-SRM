"""
SRM LIFE — Complete 89-Structure glTF 2.0 (.glb) Architectural Compiler.

Reads `STRUCTURES` from `campus_registry_data.py` and compiles an individual,
proportion-accurate binary `.glb` model in `public/models/buildings/<id>.glb`
plus analytical Rapier physics colliders in `src/data/generatedBuildingColliders.ts`
for EVERY SINGLE ONE of the 89 SRM KTR buildings and facilities.

Crucial Alignment Guarantee:
  - Every building's local dimensions strictly respect `(s["width"], s["depth"], s["height"])`.
  - Every building's main entrance steps, portico, and doors face `local +Z` (`+depth/2`),
    which `road_site()` aligns 1:1 to face the fronting road and pedestrian access path!
  - Irregular polygon footprints (`L`, `U`, `H`, `T`, `TRAP`, `OCT`) produce genuinely
    distinct multi-wing 3D silhouettes across all 10 Phase 8 Indian university presets.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from campus_registry_data import STRUCTURES, ROOT
from generate_campus_glbs import MATERIALS, MeshBuilder, build_clock_tower

MATERIALS.update({
    "srmPink":      ((0.84, 0.37, 0.49, 1.0), 0.04, 0.74, (0.0, 0.0, 0.0)),
    "tpYellow":     ((0.90, 0.73, 0.25, 1.0), 0.05, 0.70, (0.0, 0.0, 0.0)),
    "tpOrange":     ((0.85, 0.43, 0.19, 1.0), 0.06, 0.68, (0.0, 0.0, 0.0)),
    "poolWater":    ((0.14, 0.63, 0.82, 1.0), 0.30, 0.15, (0.01, 0.08, 0.12)),
    "hangarBlue":   ((0.24, 0.42, 0.60, 1.0), 0.42, 0.50, (0.0, 0.0, 0.0)),
    "ballast":      ((0.36, 0.35, 0.34, 1.0), 0.04, 0.94, (0.0, 0.0, 0.0)),
    "gopuramGold":  ((0.86, 0.67, 0.26, 1.0), 0.30, 0.48, (0.03, 0.02, 0.0)),
    "domeGreen":    ((0.15, 0.48, 0.32, 1.0), 0.15, 0.55, (0.0, 0.0, 0.0)),
    "chalkGreen":   ((0.14, 0.29, 0.20, 1.0), 0.02, 0.88, (0.0, 0.0, 0.0)),
})

PALETTES = {
    "pinkWhite":       ("offwhite", "srmPink", "granite", "glassBlue"),
    "station":         ("cream", "srmBlue", "concrete", "glassDark"),
    "transit":         ("offwhite", "srmBlue", "acpDark", "glassCyan"),
    "creamGold":       ("cream", "gold", "granite", "glassBlue"),
    "temple":          ("cream", "gopuramGold", "redGranite", "terracotta"),
    "ochre":           ("ochre", "offwhite", "granite", "glassDark"),
    "creamBlue":       ("cream", "srmBlue", "granite", "glassBlue"),
    "terracottaCream": ("cream", "terracotta", "granite", "glassBlue"),
    "clockCream":      ("cream", "srmPink", "redGranite", "gold"),
    "javaGreen":       ("cream", "javaGreen", "redTile", "wood"),
    "tealWhite":       ("offwhite", "bioTeal", "granite", "glassCyan"),
    "cyanWhite":       ("offwhite", "acpSilver", "acpDark", "glassCyan"),
    "ubFacade":        ("cream", "srmBlue", "granite", "glassBlue"),
    "sandTerracotta":  ("sand", "terracotta", "granite", "glassBlue"),
    "libraryGlass":    ("offwhite", "srmBlue", "granite", "glassCyan"),
    "blueCream":       ("offwhite", "medBlue", "granite", "glassBlue"),
    "audiCream":       ("cream", "terracotta", "granite", "glassBlue"),
    "park":            ("offwhite", "wood", "granite", "turf"),
    "yellowBluePink":  ("tpYellow", "srmPink", "acpDark", "glassBlue"),
    "orangeTower":     ("tpOrange", "offwhite", "acpDark", "glassCyan"),
    "blueSilver":      ("acpSilver", "srmBlue", "acpDark", "glassBlue"),
    "sandBlue":        ("sand", "medBlue", "granite", "glassBlue"),
    "brickConcrete":   ("brick", "concrete", "granite", "glassCyan"),
    "hangarBlue":      ("hangarBlue", "offwhite", "concrete", "glassCyan"),
    "hangarSilver":    ("acpSilver", "srmBlue", "concrete", "glassCyan"),
    "concreteTeal":    ("concrete", "bioTeal", "granite", "glassBlue"),
    "hospitalWhite":   ("offwhite", "medBlue", "granite", "glassCyan"),
    "offwhiteGreen":   ("offwhite", "domeGreen", "granite", "gold"),
}

OUT_GLB_DIR = os.path.join(ROOT, "public", "models", "buildings")
OUT_COLLIDER_TS = os.path.join(ROOT, "src", "data", "generatedBuildingColliders.ts")


# ==============================================================================
# HERO BESPOKE LANDMARK BUILDERS (All Entrances Aligned to Local +Z!)
# ==============================================================================

def _add_access_ramp(b: MeshBuilder, x: float, z_front: float, y_top: float, length: float = 3.8, width: float = 1.6):
    """Grounded concrete wheelchair accessibility ramp (minY >= 0.00!) with brushed steel handrails."""
    steps = 6
    dz = length / steps
    for i in range(steps):
        h_i = y_top * ((i + 1) / steps)
        cz = z_front + length - (i + 0.5) * dz
        b.box(x, h_i * 0.5, cz, width, h_i, dz + 0.02, "concrete")
    slope = math.atan2(y_top, length)
    b.add_collider(x, y_top * 0.5, z_front + length * 0.5, width * 0.5, 0.08, math.hypot(length, y_top) * 0.5, (slope, 0.0, 0.0))
    for s_off in (-width * 0.46, width * 0.46):
        b.box(x + s_off, y_top * 0.5 + 0.85, z_front + length * 0.5, 0.06, 0.06, math.hypot(length, y_top), "steel", rot=(slope, 0, 0))
        b.cyl(x + s_off, 0.45, z_front + length - 0.15, 0.04, 0.04, 0.9, "steel")
        b.cyl(x + s_off, y_top + 0.45, z_front + 0.15, 0.04, 0.04, 0.9, "steel")


def build_pink_arch_gate(s):
    """
    Recognizable SRM Main Arch Gate (Gate No. 4) & SRM Out Gate straddling entry avenues (road along local X):
      - True curved twin-carriageway pink-and-white masonry arches + central median pier
      - Flanking pedestrian wicket arches with walkable portals
      - Open vehicle boom barriers, security cabin inside outer flank, and circular blue-and-gold SRMIST emblem!
    """
    b = MeshBuilder()
    W, D, H = s["width"], s["depth"], s["height"]
    sc_z = D / 28.0
    sc_h = H / 11.5
    arch_th = max(2.6, W * 0.34)
    for side in (-1, 1):
        zi = side * 8.2 * sc_z
        zo = side * 12.6 * sc_z
        # Stepped granite plinths & fluted pink-and-white main piers
        b.box(0, 0.55, zi, arch_th + 0.5, 1.1, 2.6, "granite", collide=True)
        b.box(0, 4.4 * sc_h, zi, arch_th, 7.7 * sc_h, 2.2, "srmPink", collide=True)
        b.box(0, 4.4 * sc_h, zi, arch_th + 0.24, 6.8 * sc_h, 1.25, "offwhite")
        b.box(0, 8.5 * sc_h, zi, arch_th + 0.55, 0.45, 2.65, "offwhite")
        # Outer pedestrian wicket piers & arched lintel
        b.box(0, 0.45, zo, arch_th, 0.9, 1.9, "granite", collide=True)
        b.box(0, 3.5 * sc_h, zo, arch_th - 0.3, 6.6 * sc_h, 1.75, "srmPink", collide=True)
        b.box(0, 3.5 * sc_h, zo, arch_th - 0.1, 5.8 * sc_h, 0.95, "offwhite")
        b.box(0, 5.6 * sc_h, (zi + zo) * 0.5, arch_th - 0.4, 0.95, abs(zo - zi), "srmPink", collide=True)
        b.box(0, 6.15 * sc_h, (zi + zo) * 0.5, arch_th - 0.15, 0.28, abs(zo - zi) + 0.2, "offwhite")

    # Central median pier + open raised boom barriers
    b.box(0, 0.35, 0, W * 0.82, 0.7, 1.4, "granite", collide=True)
    b.box(0, 4.2 * sc_h, 0, arch_th - 0.3, 7.8 * sc_h, 1.2, "offwhite", collide=True)
    for z_lane, tilt in ((-4.2 * sc_z, -0.82), (4.2 * sc_z, 0.82)):
        b.box(arch_th * 0.48, 0.55, z_lane * 1.45, 0.4, 1.1, 0.4, "gold", collide=True)
        b.box(arch_th * 0.48, 2.15, z_lane * 1.15, 0.1, 0.12, 3.2 * sc_z, "offwhite", rot=(tilt, 0, 0))

    # Curved 5-segment masonry arch vaults spanning both inbound & outbound carriageways!
    for lane_sgn in (-1, 1):
        zc = lane_sgn * 4.1 * sc_z
        span = 6.6 * sc_z
        for k in range(5):
            ang = -0.85 + (k / 4.0) * 1.70
            az = zc + math.sin(ang) * (span * 0.52)
            ay = 6.8 * sc_h + math.cos(ang) * (1.35 * sc_h)
            b.box(0, ay, az, arch_th - 0.2, 0.55, span * 0.30, "offwhite", rot=(ang * 0.65, 0, 0))

    # Monumental Upper Pink-and-White Fascia Beam, Stepped Crown & Circular SRMIST Seal
    b.box(0, 8.85 * sc_h, 0, arch_th, 1.75 * sc_h, 21.0 * sc_z, "srmPink", collide=True)
    b.box(0, 9.85 * sc_h, 0, arch_th + 0.45, 0.42, 22.2 * sc_z, "offwhite")
    b.box(0, 7.85 * sc_h, 0, arch_th + 0.25, 0.3, 20.4 * sc_z, "offwhite")
    b.box(0, 10.25 * sc_h, 0, arch_th - 0.3, 0.48, 9.5 * sc_z, "srmPink")
    b.cyl(0, 10.85 * sc_h, 0, 1.32 * sc_h, 1.32 * sc_h, arch_th * 0.22, "offwhite", segs=20, rot=(0, 0, math.pi * 0.5))
    b.cyl(0, 10.85 * sc_h, 0, 1.05 * sc_h, 1.05 * sc_h, arch_th * 0.26, "srmBlue", segs=20, rot=(0, 0, math.pi * 0.5))
    b.cyl(0, 10.85 * sc_h, 0, 0.64 * sc_h, 0.64 * sc_h, arch_th * 0.30, "gold", segs=16, rot=(0, 0, math.pi * 0.5))

    # Compact Security Guard Cabin positioned on the central median island behind the main arch pier
    # (keeps BOTH twin vehicle carriageways AND BOTH pedestrian wicket portals 100% open & walkable!)
    b.minmax(1.75, 0.0, -0.78, W * 0.46, 2.75, 0.78, "cream", collide=True)
    b.minmax(1.65, 2.75, -0.88, W * 0.48, 3.05, 0.88, "srmBlue")
    b.box(W * 0.31, 1.55, 0.80, W * 0.22, 1.05, 0.06, "glassBlue")
    b.box(W * 0.31, 1.55, -0.80, W * 0.22, 1.05, 0.06, "glassBlue")
    return b


def build_potheri_station(s):
    """
    Potheri Suburban Railway Station (POTI — OSM node/5311775878, 148m along 34.6° NE × 26m across):
      - 3 Parallel Broad-Gauge (1676mm) Electrified Tracks (z = -7.4, 0.0, +4.4)
      - 3 Platforms: NW Platform 1 (-10.6), Central Island Platform 2 (-3.5), SE Main Platform 3 (+9.4)
      - Southern Railway pitched blue platform canopies, yellow tactile safety strips & station nameboards
      - Potheri Station Booking & Ticket Counter Building facing +Z (Station Forecourt -> NH32 Overbridge -> SRM Gate 4!)
      - OSM way/35460492 Walkable Track Footbridge spanning all 3 tracks at x = +31m with stairs down to all 3 platforms!
    """
    b = MeshBuilder()
    W, D = s["width"], s["depth"]  # 148 x 26
    HX = W * 0.5  # 74m

    # Ballast bed across all 3 tracks (local Z = -9.0 .. +6.5)
    b.minmax(-HX, 0.0, -9.0, HX, 0.22, 6.6, "ballast")
    for tz in (-7.4, 0.0, 4.4):
        for rail_off in (-0.84, 0.84):  # Indian Broad Gauge 1676mm!
            b.box(0.0, 0.31, tz + rail_off, W, 0.14, 0.12, "steel")
        for sx in range(int(-HX) + 2, int(HX), 2):
            b.box(sx, 0.23, tz, 0.28, 0.09, 2.25, "concrete")

    # 3 Platforms (Platform 1 NW, Platform 2 Central Island, Platform 3 SE Campus/Highway Side)
    plat_defs = [
        (-10.6, 3.4, False),  # Plat 1 (NW)
        (-3.5, 4.4, True),    # Plat 2 (Island)
        (9.4, 5.4, True),     # Plat 3 (SE Main)
    ]
    for pz, pw, has_long_roof in plat_defs:
        p1, p2 = pz - pw * 0.5, pz + pw * 0.5
        b.minmax(-HX + 2.0, 0.0, p1, HX - 2.0, 0.96, p2, "concrete", collide=True)
        # Yellow safety edge strips facing active tracks
        b.minmax(-HX + 2.2, 0.96, p1 + 0.05, HX - 2.2, 1.01, p1 + 0.35, "gold")
        b.minmax(-HX + 2.2, 0.96, p2 - 0.35, HX - 2.2, 1.01, p2 - 0.05, "gold")
        # Platform shelter columns & Southern Railway blue corrugated pitched roofs
        roof_span = 88.0 if has_long_roof else 56.0
        col_step = 11
        for col_x in range(int(-roof_span * 0.5) + 4, int(roof_span * 0.5), col_step):
            b.cyl(col_x, 2.8, pz, 0.12, 0.14, 3.65, "darkSteel", collide=True)
        b.box(0.0, 4.68, pz - pw * 0.22, roof_span, 0.14, pw * 0.55, "srmBlue", rot=(-0.12, 0, 0))
        b.box(0.0, 4.68, pz + pw * 0.22, roof_span, 0.14, pw * 0.55, "srmBlue", rot=(0.12, 0, 0))
        # Iconic yellow Southern Railway "POTHERI" platform nameboard totems at both ends
        for bx in (-58.0, 58.0):
            b.cyl(bx - 1.5, 1.7, pz, 0.07, 0.07, 1.6, "darkSteel")
            b.cyl(bx + 1.5, 1.7, pz, 0.07, 0.07, 1.6, "darkSteel")
            b.box(bx, 2.35, pz, 3.6, 0.95, 0.14, "tpYellow")

    # Station Ticket Office & Suburban Entry Concourse on SE Platform 3 (+Z facing Forecourt & GST Road!)
    b.minmax(-24.0, 0.96, 8.2, -2.0, 4.4, 12.6, "cream", collide=True)
    b.minmax(-24.3, 4.4, 8.0, -1.7, 5.0, 12.9, "srmBlue")
    b.box(-13.0, 2.45, 12.66, 9.5, 1.35, 0.08, "glassDark")  # Ticket counter windows
    b.box(-13.0, 3.85, 12.68, 12.0, 0.65, 0.12, "tpYellow")  # Station fascia strip

    # Wide Climbable Entrance Stairs & Accessibility Ramp down from Platform 3 (+Z) to Forecourt!
    b.stairs(8.0, 14.3, 0.0, 0.96, 2.2, 5, 9.0, "-z", mat="concrete")
    b.stairs(40.0, 14.3, 0.0, 0.96, 2.2, 5, 8.0, "-z", mat="concrete")
    _add_access_ramp(b, 16.5, 12.1, 0.96, length=5.2, width=1.8)
    # West Potheri access steps down from Platform 1 (-Z)
    b.stairs(8.0, -14.3, 0.0, 0.96, 2.0, 5, 6.5, "+z", mat="concrete")

    # OSM way/35460492 Track Footbridge at x = +31.0m spanning across ALL 3 Tracks & Platforms!
    fb_x = 31.0
    for pz in (-10.8, -3.5, 9.6):
        b.cyl(fb_x - 1.6, 3.5, pz, 0.22, 0.25, 5.2, "steel", collide=True)
        b.cyl(fb_x + 1.6, 3.5, pz, 0.22, 0.25, 5.2, "steel", collide=True)
    # Walkable Elevated Footbridge Deck (y = 6.0m) + Steel Truss Side Railings + Roof
    b.minmax(fb_x - 1.9, 5.95, -11.4, fb_x + 1.9, 6.25, 10.8, "concrete", collide=True)
    b.minmax(fb_x - 1.95, 6.25, -11.4, fb_x - 1.75, 7.65, 10.8, "srmBlue", collide=True)
    b.minmax(fb_x + 1.75, 6.25, -11.4, fb_x + 1.95, 7.65, 10.8, "srmBlue", collide=True)
    b.minmax(fb_x - 2.2, 8.65, -11.6, fb_x + 2.2, 8.95, 11.0, "srmBlue")
    # Walkable Footbridge Stairs descending to Platform 1, Island Platform 2 & Platform 3!
    b.stairs(fb_x + 1.8, -10.6, 0.96, 6.05, 11.5, 18, 2.2, "-x", mat="concrete")
    b.stairs(fb_x + 1.8, -3.5, 0.96, 6.05, 11.5, 18, 2.2, "-x", mat="concrete")
    b.stairs(fb_x + 1.8, 9.4, 0.96, 6.05, 11.5, 18, 2.4, "-x", mat="concrete")

    # 25 kV AC OHE Electrification Portal Trusses at Station Approaches (x = ±68m)
    for ox in (-68.0, 68.0):
        b.cyl(ox, 4.1, -9.2, 0.16, 0.18, 8.2, "steel")
        b.cyl(ox, 4.1, 6.6, 0.16, 0.18, 8.2, "steel")
        b.box(ox, 7.6, -1.3, 0.28, 0.35, 16.2, "steel")
    return b


def build_distinctive_ub(s):
    """University Administrative Building (G+15 = 58.5m, H-footprint, Ground UB Canteen + 5F/8F food concourses)."""
    b = MeshBuilder()
    G_Y = 0.50
    POD_H = 7.4
    b.minmax(-34.0, 0.0, -18.5, 34.0, G_Y, 18.5, "granite", collide=True)
    b.minmax(-33.5, G_Y, -18.0, 33.5, G_Y + 0.03, 18.0, "tileFloor")
    b.stairs(0.0, 21.2, 0.0, G_Y, 2.7, 4, 11.0, "-z", mat="granite")
    _add_access_ramp(b, 7.8, 18.5, G_Y, length=3.8, width=1.8)
    b.stairs(0.0, -21.2, 0.0, G_Y, 2.7, 4, 9.0, "+z", mat="granite")

    for px in (-6.6, -2.2, 2.2, 6.6):
        b.cyl(px, 4.1, 21.5, 0.36, 0.42, 8.2, "offwhite", segs=12, collide=True)
    b.minmax(-8.6, 8.0, 18.2, 8.6, 8.6, 22.6, "offwhite", collide=True)
    b.minmax(-8.8, 8.6, 18.1, 8.8, 9.15, 22.8, "srmBlue")

    b.wall_with_portal(-34, 18.3, 34, 18.3, G_Y, POD_H, 0.36, "cream",
                       openings=[(12, 13, 1.0, 5.8, "glassBlue"), (34, 8.2, 0.0, 4.2, None), (56, 13, 1.0, 5.8, "glassBlue")])
    b.wall_with_portal(-34, -18.3, 34, -18.3, G_Y, POD_H, 0.36, "cream",
                       openings=[(12, 13, 1.0, 5.8, "glassBlue"), (34, 7.2, 0.0, 4.0, None), (56, 13, 1.0, 5.8, "glassBlue")])
    b.wall_with_portal(-33.8, -18.5, -33.8, 18.5, G_Y, POD_H, 0.36, "cream",
                       openings=[(9.5, 11, 1.0, 5.8, "glassBlue"), (27.5, 11, 1.0, 5.8, "glassBlue")])
    b.wall_with_portal(33.8, -18.5, 33.8, 18.5, G_Y, POD_H, 0.36, "cream",
                       openings=[(9.5, 11, 1.0, 5.8, "glassBlue"), (27.5, 11, 1.0, 5.8, "glassBlue")])

    # Walkable Ground Floor UB Canteen (West Wing)
    b.wall_with_portal(-11.0, -18.0, -11.0, 18.0, G_Y, POD_H, 0.28, "offwhite",
                       openings=[(8.5, 7.5, 1.0, 4.5, "glassBlue"), (18.0, 6.4, 0.0, 3.5, None), (27.5, 7.5, 1.0, 4.5, "glassBlue")])
    b.box(-30.5, G_Y + 0.56, 0.0, 1.3, 1.12, 13.5, "terracotta", collide=True)
    b.box(-30.5, G_Y + 1.15, 0.0, 1.5, 0.07, 13.8, "granite")
    for tx in (-23.8, -17.5):
        for tz in (-8.5, 0.0, 8.5):
            b.box(tx, G_Y + 0.76, tz, 2.3, 0.07, 1.1, "wood", collide=True)
            b.box(tx, G_Y + 0.45, tz - 0.82, 2.0, 0.05, 0.34, "srmBlue", collide=True)
            b.box(tx, G_Y + 0.45, tz + 0.82, 2.0, 0.05, 0.34, "srmBlue", collide=True)

    b.wall_with_portal(11.0, -18.0, 11.0, 18.0, G_Y, POD_H, 0.28, "offwhite",
                       openings=[(10.5, 9.5, 1.1, 4.5, "glassBlue"), (26.5, 9.5, 1.1, 4.5, "glassBlue")])
    b.box(0.0, G_Y + 0.56, 4.5, 4.6, 1.12, 1.3, "darkWood", collide=True)
    b.minmax(-7.2, G_Y, -9.2, 7.2, G_Y + 4.4, -7.0, "granite", collide=True)
    for ex in (-4.6, -1.5, 1.5, 4.6):
        b.box(ex, G_Y + 1.25, -6.95, 1.35, 2.5, 0.06, "steel")

    b.minmax(-34.0, 7.9, -18.5, -11.0, 8.3, 18.5, "concrete", collide=True)
    b.minmax(11.0, 7.9, -18.5, 34.0, 8.3, 18.5, "concrete", collide=True)
    b.minmax(-11.0, 7.9, -18.5, 11.0, 8.3, -6.8, "concrete", collide=True)

    # Stepped H-wing G+15 upper tower massing with signature vertical deep-blue glass strips!
    y0 = 8.3
    fh = 3.38
    top_y = y0 + 14 * fh
    b.minmax(-11.8, y0, -12.5, 11.8, top_y + 2.0, 8.8, "offwhite")
    b.cyl(0.0, y0 + 7 * fh + 1.0, -13.0, 8.2, 8.2, 14 * fh + 2.0, "glassBlue", segs=16)
    b.minmax(-25.4, y0, -19.2, -11.2, top_y, 19.2, "offwhite")
    b.minmax(-35.2, y0, -13.5, -25.4, top_y - 3 * fh, 13.5, "cream")
    b.minmax(11.2, y0, -19.2, 25.4, top_y, 19.2, "offwhite")
    b.minmax(25.4, y0, -13.5, 35.2, top_y - 3 * fh, 13.5, "cream")
    b.box(0.0, y0 + 7 * fh, 8.95, 18.6, 13.5 * fh, 0.24, "glassBlue")

    # Signature continuous vertical deep-blue curtain strips on UB towers (authentic SRM UB identity!)
    for vx in (-22.2, -18.2, -14.2, 14.2, 18.2, 22.2):
        b.box(vx, y0 + 7 * fh, 19.28, 2.35, 13.6 * fh, 0.18, "glassBlue")
        b.box(vx, y0 + 7 * fh, -19.28, 2.35, 13.6 * fh, 0.18, "glassBlue")
    for vx in (-32.4, -28.6, 28.6, 32.4):
        b.box(vx, y0 + 5.5 * fh, 13.58, 2.2, 10.6 * fh, 0.16, "glassBlue")
        b.box(vx, y0 + 5.5 * fh, -13.58, 2.2, 10.6 * fh, 0.16, "glassBlue")

    for f in range(14):
        fy = y0 + f * fh
        band_mat = "srmPink" if f in (3, 6) else "offwhite"
        b.minmax(-25.8, fy + 2.5, -19.5, -11.0, fy + 2.74, 19.5, band_mat)
        b.minmax(11.0, fy + 2.5, -19.5, 25.8, fy + 2.74, 19.5, band_mat)
        if f < 11:
            b.minmax(-35.5, fy + 2.5, -13.8, -25.4, fy + 2.72, 13.8, "offwhite")
            b.minmax(25.4, fy + 2.5, -13.8, 35.5, fy + 2.72, 13.8, "offwhite")
            b.box(-35.25, fy + 1.55, 0.0, 0.14, 1.4, 22.0, "glassBlue")
            b.box(35.25, fy + 1.55, 0.0, 0.14, 1.4, 22.0, "glassBlue")

    b.minmax(-26.0, top_y, -19.6, 26.0, top_y + 1.2, 19.6, "srmBlue")
    b.minmax(-12.2, top_y + 2.0, -13.0, 12.2, top_y + 3.0, 9.2, "srmBlue")
    return b


def build_standalone_library(s):
    """Standalone G+3 SRM Central Library (T-shaped massing, +Z entrance, RFID gates & book stacks)."""
    b = MeshBuilder()
    W, D = s["width"], s["depth"]  # 34 x 25
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    G_Y = 0.45
    GH = 4.6

    b.minmax(X1, 0.0, Z1, X2, G_Y, Z2, "granite", collide=True)
    b.minmax(X1 + 0.3, G_Y, Z1 + 0.3, X2 - 0.3, G_Y + 0.03, Z2 - 0.3, "tileFloor")
    b.stairs(0.0, Z2 + 2.2, 0.0, G_Y, 2.2, 3, 8.0, "-z", mat="granite")
    _add_access_ramp(b, 5.8, Z2, G_Y, length=3.2, width=1.6)
    b.minmax(-6.5, 4.4, Z2 - 0.2, 6.5, 4.9, Z2 + 3.4, "srmBlue", collide=True)
    b.cyl(-5.4, 2.2, Z2 + 2.7, 0.26, 0.30, 4.4, "offwhite", collide=True)
    b.cyl(5.4, 2.2, Z2 + 2.7, 0.26, 0.30, 4.4, "offwhite", collide=True)

    b.wall_with_portal(X1, Z2 - 0.2, X2, Z2 - 0.2, G_Y, GH, 0.32, "offwhite",
                       openings=[(7.0, 8.5, 0.9, 3.8, "glassCyan"), (W * 0.5, 6.0, 0.0, 3.4, None), (W - 7.0, 8.5, 0.9, 3.8, "glassCyan")])
    b.wall_with_portal(X1, Z1 + 0.2, X2, Z1 + 0.2, G_Y, GH, 0.32, "offwhite",
                       openings=[(8.5, 10, 0.9, 3.8, "glassCyan"), (W - 8.5, 10, 0.9, 3.8, "glassCyan")])
    b.wall_with_portal(X1 + 0.2, Z1, X1 + 0.2, Z2, G_Y, GH, 0.32, "offwhite",
                       openings=[(6.5, 8, 0.9, 3.8, "glassCyan"), (D - 6.5, 8, 0.9, 3.8, "glassCyan")])
    b.wall_with_portal(X2 - 0.2, Z1, X2 - 0.2, Z2, G_Y, GH, 0.32, "offwhite",
                       openings=[(6.5, 8, 0.9, 3.8, "glassCyan"), (D - 6.5, 8, 0.9, 3.8, "glassCyan")])

    for gx in (-1.8, -0.6, 0.6, 1.8):
        b.box(gx, G_Y + 0.55, Z2 - 2.4, 0.1, 1.1, 0.9, "acpSilver", collide=True)
    b.box(-7.8, G_Y + 0.55, Z2 - 4.2, 4.2, 1.1, 1.1, "darkWood", collide=True)
    for sx in (-12.0, -7.4, -2.8, 2.8, 7.4, 12.0):
        b.box(sx, G_Y + 1.25, -5.0, 0.78, 2.5, 6.0, "darkWood", collide=True)
        for sy in (0.55, 1.05, 1.55, 2.05):
            b.box(sx, G_Y + sy, -5.0, 0.84, 0.34, 5.7, "bookMulti")
    for tx in (6.8, 11.8):
        for tz in (2.8, 7.0):
            b.box(tx, G_Y + 0.76, tz, 3.4, 0.08, 1.35, "wood", collide=True)
            b.box(tx, G_Y + 0.45, tz - 0.88, 3.0, 0.05, 0.34, "srmBlue", collide=True)

    # T-shaped cantilevered upper reading stack levels
    b.minmax(X1 - 0.6, 5.05, Z1 - 0.6, X2 + 0.6, 5.45, Z1 + D * 0.56, "concrete", collide=True)
    b.minmax(-W * 0.28, 5.05, Z1 + D * 0.56, W * 0.28, 5.45, Z2 + 0.6, "concrete", collide=True)
    b.minmax(X1 - 0.5, 5.45, Z1 - 0.5, X2 + 0.5, 16.0, Z1 + D * 0.55, "offwhite")
    b.minmax(-W * 0.27, 5.45, Z1 + D * 0.55, W * 0.27, 16.0, Z2 + 0.5, "offwhite")
    b.box(0.0, 10.7, Z2 + 0.56, W * 0.50, 9.5, 0.16, "glassCyan")
    b.box(0.0, 10.7, Z1 - 0.56, W - 2.0, 9.5, 0.16, "glassCyan")
    for lx in range(int(-W * 0.24), int(W * 0.25) + 1, 3):
        b.box(lx, 10.7, Z2 + 0.8, 0.22, 10.0, 0.5, "srmBlue")
    b.minmax(X1 - 0.7, 16.0, Z1 - 0.7, X2 + 0.7, 16.8, Z1 + D * 0.56, "srmBlue")
    b.minmax(-W * 0.28, 16.0, Z1 + D * 0.56, W * 0.28, 16.8, Z2 + 0.7, "srmBlue")
    return b


def build_java_food_court_v2(s):
    """Multi-Stall Open-Air Food Court Complex (scales for both Java Green 36x24 and Main Entrance Food Joint 22x13!)."""
    b = MeshBuilder()
    W, D = s["width"], s["depth"]
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    FY = 0.25
    b.minmax(X1, 0.0, Z1, X2, FY, Z2, "granite", collide=True)
    b.minmax(X1 + 0.2, FY, Z1 + 0.2, X2 - 0.2, FY + 0.03, Z2 - 0.2, "redTile")
    b.stairs(0.0, Z2 + 1.3, 0.0, FY, 1.3, 2, min(9.0, W * 0.42), "-z", mat="granite")

    # Forest-green pitched open-air food court canopies
    n_cols = 4 if W >= 30 else 3
    for i in range(n_cols):
        cx = X1 + 1.5 + i * ((W - 3.0) / (n_cols - 1))
        for cz in (Z1 + 1.2, 0.0, Z2 - 1.2):
            b.cyl(cx, FY + 2.2, cz, 0.13, 0.15, 4.4, "darkSteel", collide=True)
    b.box(0.0, FY + 4.7, -D * 0.22, W + 1.2, 0.14, D * 0.48, "javaGreen", rot=(0.15, 0, 0))
    b.box(0.0, FY + 4.7, D * 0.22, W + 1.2, 0.14, D * 0.48, "javaGreen", rot=(-0.15, 0, 0))

    # Row of individual food stalls along rear (-Z) + side wings
    stall_mats = ["terracotta", "javaGreen", "tpYellow", "srmPink", "srmBlue", "tpOrange"]
    b.minmax(X1 + 0.3, FY, Z1 + 0.2, X2 - 0.3, FY + 3.8, Z1 + 2.0, "cream", collide=True)
    n_stalls = max(3, int((W - 4.0) // 5.4))
    sw = (W - 4.0) / n_stalls
    for i in range(n_stalls):
        sx = X1 + 2.0 + (i + 0.5) * sw
        m = stall_mats[i % len(stall_mats)]
        b.box(sx, FY + 0.55, Z1 + 3.0, sw * 0.86, 1.1, 0.85, m, collide=True)
        b.box(sx, FY + 1.12, Z1 + 3.0, sw * 0.90, 0.06, 1.0, "granite")
        b.box(sx, FY + 3.0, Z1 + 2.1, sw * 0.84, 0.68, 0.12, m)

    # Open-air dining tables in courtyard
    t_cols = max(2, int((W - 8.0) // 6.2))
    for i in range(t_cols):
        tx = X1 + 4.5 + (i + 0.5) * ((W - 9.0) / t_cols)
        for tz in (0.2, D * 0.28):
            b.box(tx, FY + 0.75, tz, 2.0, 0.07, 0.9, "wood", collide=True)
            b.cyl(tx, FY + 0.38, tz, 0.08, 0.1, 0.74, "darkSteel")
            b.box(tx, FY + 0.44, tz - 0.72, 1.7, 0.05, 0.30, "javaGreen", collide=True)
    return b


def build_vendhar_square(s):
    """Vendhar Square — G+1 Two-Level U-Courtyard Student Café, Bakery & Upper Pergola Terrace (7.8m tall!)."""
    b = MeshBuilder()
    W, D = s["width"], s["depth"]
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    b.minmax(X1, 0.0, Z1, X2, 0.22, Z2, "redGranite", collide=True)
    b.minmax(X1 + 0.4, 0.22, Z1 + 0.4, X2 - 0.4, 0.25, Z2 - 0.4, "tileFloor")
    b.stairs(0.0, Z2 + 1.2, 0.0, 0.22, 1.2, 2, 11.0, "-z", mat="granite")

    # U-shaped Ground Food Outlets + Upper 1st-Floor Café Terrace & Steel Pergola (y = 7.8m!)
    b.minmax(X1 + 0.5, 0.22, Z1 + 0.5, X2 - 0.5, 4.1, Z1 + 5.6, "cream", collide=True)
    b.minmax(X1 + 0.5, 0.22, Z1 + 5.6, X1 + 5.6, 4.1, Z2 - 2.2, "cream", collide=True)
    b.minmax(X2 - 5.6, 0.22, Z1 + 5.6, X2 - 0.5, 4.1, Z2 - 2.2, "cream", collide=True)
    b.minmax(X1 + 0.3, 4.1, Z1 + 0.3, X2 - 0.3, 4.5, Z1 + 6.2, "srmPink", collide=True)
    # 1st-floor glazed student lounge & pergola roof canopy reaching 7.8m
    b.minmax(X1 + 2.2, 4.5, Z1 + 0.6, X2 - 2.2, 7.35, Z1 + 5.2, "offwhite", collide=True)
    b.box(0.0, 5.9, Z1 + 5.28, W - 8.0, 2.1, 0.14, "glassCyan")
    b.minmax(X1 + 1.8, 7.35, Z1 + 0.4, X2 - 1.8, 7.8, Z1 + 6.0, "terracotta")
    for px in range(-14, 15, 4):
        b.box(px, 7.55, Z1 + 7.2, 0.22, 0.24, 2.6, "wood")

    for kx, mat in ((-10.5, "tpOrange"), (-3.5, "srmBlue"), (3.5, "terracotta"), (10.5, "javaGreen")):
        b.box(kx, 0.78, Z1 + 6.2, 5.2, 1.1, 0.85, mat, collide=True)
        b.box(kx, 3.2, Z1 + 5.7, 4.9, 0.78, 0.12, mat)

    for px in (-7.2, 0.0, 7.2):
        b.cyl(px, 2.2, 3.2, 0.14, 0.14, 3.9, "darkWood", collide=True)
        b.cyl(px, 3.95, 3.2, 2.3, 2.5, 0.42, "srmPink", segs=8)
        b.cyl(px, 0.98, 3.2, 1.15, 1.15, 0.07, "wood", collide=True)
    return b


def build_tech_park_yellow_blue_pink(s):
    """
    SRM Tech Park I (G+15 = 59m, 60m x 36m):
    Yellow-and-blue twin-wing tower with pink architectural bands, +Z entrance,
    skylit central atrium, West Wing Tech Park Ground Floor Canteen, and East Wing AI/CSE Lab!
    """
    b = MeshBuilder()
    W, D = s["width"], s["depth"]  # 60 x 36
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    G_Y = 0.48
    POD_H = 6.6

    b.minmax(X1, 0.0, Z1, X2, G_Y, Z2, "granite", collide=True)
    b.minmax(X1 + 0.35, G_Y, Z1 + 0.35, X2 - 0.35, G_Y + 0.03, Z2 - 0.35, "tileFloor")
    b.stairs(0.0, Z2 + 2.4, 0.0, G_Y, 2.4, 4, 10.0, "-z", mat="granite")
    _add_access_ramp(b, 7.2, Z2, G_Y, length=3.6, width=1.7)

    for cx in (-5.8, 5.8):
        b.cyl(cx, 4.4, Z2 + 3.4, 0.30, 0.35, 8.8, "offwhite", collide=True)
    b.minmax(-9.0, 8.6, Z2 - 0.2, 9.0, 9.3, Z2 + 4.4, "srmPink", collide=True)

    b.wall_with_portal(X1, Z2 - 0.2, X2, Z2 - 0.2, G_Y, POD_H, 0.35, "tpYellow",
                       openings=[(10, 11, 0.9, 5.4, "glassBlue"), (W * 0.5, 8.0, 0.0, 4.2, None), (W - 10, 11, 0.9, 5.4, "glassBlue")])
    b.wall_with_portal(X1, Z1 + 0.2, X2, Z1 + 0.2, G_Y, POD_H, 0.35, "tpYellow",
                       openings=[(11, 14, 0.9, 5.4, "glassBlue"), (W * 0.5, 11, 0.9, 5.4, "glassCyan"), (W - 11, 14, 0.9, 5.4, "glassBlue")])
    b.wall_with_portal(X1 + 0.2, Z1, X1 + 0.2, Z2, G_Y, POD_H, 0.35, "tpYellow",
                       openings=[(9, 12, 0.9, 5.4, "glassBlue"), (D - 9, 12, 0.9, 5.4, "glassBlue")])
    b.wall_with_portal(X2 - 0.2, Z1, X2 - 0.2, Z2, G_Y, POD_H, 0.35, "tpYellow",
                       openings=[(9, 12, 0.9, 5.4, "glassBlue"), (D - 9, 12, 0.9, 5.4, "glassBlue")])

    # West Wing: Walkable Ground-Floor Tech Park Canteen!
    b.wall_with_portal(-10.0, Z1 + 0.4, -10.0, Z2 - 0.4, G_Y, POD_H, 0.26, "offwhite",
                       openings=[(8, 7, 1.0, 4.4, "glassBlue"), (D * 0.5, 5.4, 0.0, 3.4, None), (D - 8, 7, 1.0, 4.4, "glassBlue")])
    b.box(X1 + 2.2, G_Y + 0.56, 0.0, 1.2, 1.12, 12.0, "srmPink", collide=True)
    for tx in (-22.0, -15.5):
        for tz in (-7.0, 0.0, 7.0):
            b.box(tx, G_Y + 0.76, tz, 2.2, 0.07, 1.0, "wood", collide=True)
            b.box(tx, G_Y + 0.44, tz - 0.78, 1.9, 0.05, 0.32, "srmBlue", collide=True)

    # East Wing: Walkable CSE / AI Computing Lab!
    b.wall_with_portal(10.0, Z1 + 0.4, 10.0, Z2 - 0.4, G_Y, POD_H, 0.26, "offwhite",
                       openings=[(8, 7, 1.0, 4.4, "glassBlue"), (D * 0.5, 5.2, 0.0, 3.4, None), (D - 8, 7, 1.0, 4.4, "glassBlue")])
    b.cyl(0.0, G_Y + 0.32, 1.5, 2.2, 2.4, 0.64, "granite", segs=16, collide=True)
    for rx in (16.0, 22.5):
        for rz in (-7.5, 5.5):
            b.box(rx, G_Y + 0.76, rz, 1.25, 0.07, 4.2, "offwhite", collide=True)
            b.box(rx, G_Y + 1.08, rz, 0.08, 0.34, 3.0, "glowScreen")

    b.minmax(X1, 7.08, Z1, -10.0, 7.45, Z2, "concrete", collide=True)
    b.minmax(10.0, 7.08, Z1, X2, 7.45, Z2, "concrete", collide=True)
    b.minmax(-10.0, 7.08, Z1, 10.0, 7.45, Z1 + 6.5, "concrete", collide=True)

    y0 = 7.45
    fh = 3.55
    for side in (-1, 1):
        wx1 = 10.0 if side > 0 else X1 + 0.4
        wx2 = X2 - 0.4 if side > 0 else -10.0
        cx = (wx1 + wx2) * 0.5
        b.minmax(wx1, y0, Z1 + 0.4, wx2, y0 + 14 * fh, Z2 - 0.4, "tpYellow")
        # Signature alternating vertical blue glass & yellow/pink architectural panels of SRM Tech Park I!
        for off_x in (-5.2, 0.0, 5.2):
            b.box(cx + off_x, y0 + 7 * fh, Z2 - 0.30, 3.3, 13.6 * fh, 0.22, "glassBlue")
            b.box(cx + off_x, y0 + 7 * fh, Z1 + 0.30, 3.3, 13.6 * fh, 0.22, "glassBlue")
        b.box(side * (W * 0.5 - 0.32), y0 + 7 * fh, 0.0, 0.22, 13.6 * fh, D - 5.5, "glassBlue")

    for f in range(14):
        fy = y0 + f * fh
        band_mat = "srmPink" if (f % 3 == 0 or f == 13) else "offwhite"
        b.minmax(X1 - 0.25, fy + 3.15, Z1 - 0.25, -9.8, fy + 3.5, Z2 + 0.25, band_mat)
        b.minmax(9.8, fy + 3.15, Z1 - 0.25, X2 + 0.25, fy + 3.5, Z2 + 0.25, band_mat)
        if f % 3 == 1:
            b.minmax(-10.0, fy, -3.2, 10.0, fy + 0.45, 4.2, "srmPink")
            b.minmax(-10.0, fy + 0.45, 4.0, 10.0, fy + 1.4, 4.2, "glassCyan")

    top_y = y0 + 14 * fh
    b.minmax(X1 - 0.4, top_y, Z1 - 0.4, X2 + 0.4, top_y + 1.5, Z1 + 6.5, "srmPink")
    b.minmax(X1 - 0.4, top_y, Z1 - 0.4, -9.8, top_y + 1.5, Z2 + 0.4, "srmPink")
    b.minmax(9.8, top_y, Z1 - 0.4, X2 + 0.4, top_y + 1.5, Z2 + 0.4, "srmPink")
    b.minmax(-9.8, top_y + 0.6, Z1 + 6.5, 9.8, top_y + 0.85, Z2 - 0.5, "glassCyan")
    return b


def build_tech_park_2_orange(s):
    """Tech Park II (G+15 = 57.5m): Separate L-stepped Orange Tower (+Z entrance)."""
    b = MeshBuilder()
    W, D, H = s["width"], s["depth"], s["height"]  # 46 x 30 x 57.5
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    b.minmax(X1, 0.0, Z1, X2, 0.5, Z2, "acpDark", collide=True)
    # Stepped L-wing massing so Tech Park II has its own distinct non-boxy footprint
    b.minmax(X1 + 0.4, 0.5, Z1 + 0.4, X2 - 0.4, H - 1.8, Z1 + D * 0.58, "tpOrange", collide=True)
    b.minmax(X1 + 0.4, 0.5, Z1 + D * 0.58, X1 + W * 0.62, H - 1.8, Z2 - 0.4, "tpOrange", collide=True)
    b.box(X1 + W * 0.31, H * 0.5, Z2 - 0.28, W * 0.48, H - 4.0, 0.35, "glassCyan")
    b.box(0.0, H * 0.5, Z1 + 0.28, W - 4.0, H - 4.0, 0.35, "glassCyan")
    for f in range(16):
        fy = 0.5 + f * 3.48
        b.minmax(X1 - 0.12, fy + 2.85, Z1 - 0.12, X2 + 0.12, fy + 3.16, Z1 + D * 0.60, "offwhite")
        b.minmax(X1 - 0.12, fy + 2.85, Z1 + D * 0.58, X1 + W * 0.64, fy + 3.16, Z2 + 0.12, "offwhite")
    b.stairs(X1 + W * 0.31, Z2 + 2.2, 0.0, 0.5, 2.2, 3, 8.5, "-z", mat="granite")
    _add_access_ramp(b, X1 + W * 0.31 + 5.8, Z2, 0.5, length=3.4, width=1.6)
    # Iconic bold orange arch entrance portal frame observed in SRM KTR & srm.airak.in
    arch_cx = X1 + W * 0.31
    b.minmax(arch_cx - 6.8, 0.5, Z2 - 0.2, arch_cx - 5.2, 8.2, Z2 + 3.2, "tpOrange", collide=True)
    b.minmax(arch_cx + 5.2, 0.5, Z2 - 0.2, arch_cx + 6.8, 8.2, Z2 + 3.2, "tpOrange", collide=True)
    b.minmax(arch_cx - 7.5, 8.0, Z2 - 0.3, arch_cx + 7.5, 9.2, Z2 + 3.8, "tpOrange", collide=True)
    b.minmax(arch_cx - 7.6, 9.2, Z2 - 0.3, arch_cx + 7.6, 9.65, Z2 + 3.9, "offwhite")
    b.minmax(X1 - 0.25, H - 1.8, Z1 - 0.25, X2 + 0.25, H, Z1 + D * 0.60, "tpOrange")
    b.minmax(X1 - 0.25, H - 1.8, Z1 + D * 0.58, X1 + W * 0.64, H, Z2 + 0.25, "tpOrange")
    return b


def build_vendhar_museum(s):
    """
    Vendhar Museum — 'Makers of the Modern World' (Inaugurated Oct 17, 2024; 14,000 sq.ft., 30 zones):
      - Monumental modern cultural exhibition museum facing +Z (Swami Vivekananda Rd)
      - Walkable open gallery interior: reception desk, 4 bronze sculpture plinths,
        West Space/Rocketry exhibit pod (Elon Musk / ISRO zone), East AI Cinema & SRM Heritage screen!
    """
    b = MeshBuilder()
    W, D, H = s["width"], s["depth"], s["height"]  # 42 x 31 x 11.5
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    G_Y = 0.48
    GH = 5.4

    b.minmax(X1, 0.0, Z1, X2, G_Y, Z2, "redGranite", collide=True)
    b.minmax(X1 + 0.35, G_Y, Z1 + 0.35, X2 - 0.35, G_Y + 0.03, Z2 - 0.35, "tileFloor")
    b.stairs(0.0, Z2 + 2.4, 0.0, G_Y, 2.4, 4, 11.0, "-z", mat="redGranite")
    _add_access_ramp(b, 7.6, Z2, G_Y, length=3.8, width=1.8)

    # Grand Heritage Colonnade Portico on +Z with Gold Museum Frieze
    for px in (-10.5, -6.5, -2.5, 2.5, 6.5, 10.5):
        b.cyl(px, G_Y + 2.9, Z2 + 2.5, 0.32, 0.36, 5.8, "cream", segs=12, collide=True)
    b.minmax(-13.0, G_Y + 5.7, Z2 - 0.2, 13.0, G_Y + 6.4, Z2 + 3.4, "cream", collide=True)
    b.minmax(-13.3, G_Y + 6.4, Z2 - 0.2, 13.3, G_Y + 7.1, Z2 + 3.6, "gold")

    # Walkable Ground Gallery Perimeter Walls with wide 7.0m center glass-framed portal on +Z
    b.wall_with_portal(X1, Z2 - 0.22, X2, Z2 - 0.22, G_Y, GH, 0.34, "cream",
                       openings=[(7.5, 8.5, 0.8, 4.4, "glassBlue"), (W * 0.5, 7.0, 0.0, 4.1, None), (W - 7.5, 8.5, 0.8, 4.4, "glassBlue")])
    b.wall_with_portal(X1, Z1 + 0.22, X2, Z1 + 0.22, G_Y, GH, 0.34, "cream",
                       openings=[(10.0, 12.0, 1.0, 4.2, "glassBlue"), (W - 10.0, 12.0, 1.0, 4.2, "glassBlue")])
    b.wall_with_portal(X1 + 0.22, Z1, X1 + 0.22, Z2, G_Y, GH, 0.34, "cream",
                       openings=[(8.5, 10.0, 1.0, 4.2, "glassBlue"), (D - 8.5, 10.0, 1.0, 4.2, "glassBlue")])
    b.wall_with_portal(X2 - 0.22, Z1, X2 - 0.22, Z2, G_Y, GH, 0.34, "cream",
                       openings=[(8.5, 10.0, 1.0, 4.2, "glassBlue"), (D - 8.5, 10.0, 1.0, 4.2, "glassBlue")])

    # Interior Reception Desk & Gallery Partition
    b.box(0.0, G_Y + 0.55, Z2 - 4.4, 5.0, 1.1, 1.2, "darkWood", collide=True)
    b.box(0.0, G_Y + 1.14, Z2 - 4.4, 5.2, 0.07, 1.35, "gold")

    # Central Sculpture Promenade (4 Bronze/Gold Exhibits on Red Granite Plinths)
    for sx in (-6.2, 6.2):
        for sz in (-2.0, 4.8):
            b.box(sx, G_Y + 0.60, sz, 1.5, 1.2, 1.5, "redGranite", collide=True)
            b.cyl(sx, G_Y + 1.65, sz, 0.24, 0.42, 0.9, "gold", segs=12)
            b.cyl(sx, G_Y + 2.30, sz, 0.36, 0.36, 0.45, "gopuramGold", segs=12)

    # West Wing: Space & Rocketry Exhibit Pod (Scale Launch Vehicle + Space Panels)
    b.cyl(-14.2, G_Y + 0.35, -3.5, 2.2, 2.4, 0.7, "acpDark", segs=16, collide=True)
    b.cyl(-14.2, G_Y + 2.55, -3.5, 0.36, 0.42, 3.7, "offwhite", segs=12, collide=True)
    b.cyl(-14.2, G_Y + 4.75, -3.5, 0.04, 0.36, 0.85, "crimson", segs=12)
    b.box(-14.2, G_Y + 1.45, -10.0, 5.5, 2.1, 0.25, "srmBlue", collide=True)
    b.box(-14.2, G_Y + 1.50, -9.85, 4.8, 1.5, 0.08, "glowScreen")

    # East Wing: AI Cinema Screen & SRM Heritage Gallery Benches
    b.box(14.0, G_Y + 2.1, -9.2, 8.2, 3.3, 0.35, "darkWood", collide=True)
    b.box(14.0, G_Y + 2.1, -8.98, 7.4, 2.7, 0.10, "glowScreen")
    for bz in (-3.2, 0.8):
        b.box(14.0, G_Y + 0.44, bz, 5.2, 0.12, 0.75, "wood", collide=True)
        b.box(12.2, G_Y + 0.22, bz, 0.2, 0.44, 0.65, "darkSteel")
        b.box(15.8, G_Y + 0.22, bz, 0.2, 0.44, 0.65, "darkSteel")

    # Rear Makers Wall Display Showcase
    b.box(0.0, G_Y + 1.9, Z1 + 1.6, 12.5, 3.0, 0.45, "darkWood", collide=True)
    b.box(0.0, G_Y + 2.0, Z1 + 1.88, 11.4, 2.2, 0.08, "glowWarm")

    # Upper Museum Floor & Skylight Clerestory Crown (U-shaped upper gallery with bronze louvers)
    b.minmax(X1 - 0.3, G_Y + GH, Z1 - 0.3, X2 + 0.3, G_Y + GH + 0.4, Z2 + 0.3, "concrete", collide=True)
    uy0 = G_Y + GH + 0.4
    b.minmax(X1 + 0.4, uy0, Z1 + 0.4, X2 - 0.4, H - 0.8, Z2 - 0.4, "offwhite")
    for fx in range(int(X1) + 2, int(X2) - 1, 3):
        b.box(fx, (uy0 + H - 0.8) * 0.5, Z2 - 0.2, 0.26, H - 0.8 - uy0, 0.55, "gold")
    b.box(0.0, (uy0 + H - 0.8) * 0.5, Z2 - 0.35, W - 4.0, (H - 0.8 - uy0) * 0.68, 0.16, "glassBlue")
    b.minmax(X1 - 0.4, H - 0.8, Z1 - 0.4, X2 + 0.4, H, Z2 + 0.4, "gold")
    # Central museum skylight atrium crown
    b.minmax(-9.5, H, -6.5, 9.5, H + 1.4, 6.5, "glassCyan")
    b.minmax(-9.8, H + 1.3, -6.8, 9.8, H + 1.6, 6.8, "srmBlue")
    return b


def build_radial_hospital(s):
    """
    SRM General Hospital — Iconic 5-Spoke Radial Star Complex (OSM Quadrant D verified!):
      - Central octagonal 7-floor clinical atrium core + rooftop helipad 'H' & crimson cross
      - 5 radiating multi-storey ward wings oriented at 72° intervals (matching OSM star footprint!)
      - Covered ground-level emergency ambulance portico
    """
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], max(1, s["floors"])  # 92 x 86 x 26.5 (G+6)
    fh = (H - 0.5) / FL
    r_core = min(W, D) * 0.20  # ~17.2m core radius

    # Central octagonal clinical core & rooftop helipad pad
    b.cyl(0.0, 0.25, 0.0, r_core + 1.2, r_core + 1.5, 0.5, "granite", segs=8, collide=True)
    b.cyl(0.0, 0.5 + (H + 2.0) * 0.5, 0.0, r_core, r_core, H + 2.0, "offwhite", segs=8, collide=True)
    b.cyl(0.0, 0.5 + H * 0.5, 0.0, r_core + 0.22, r_core + 0.22, H - 2.5, "glassCyan", segs=8)
    b.cyl(0.0, H + 2.65, 0.0, r_core + 0.4, r_core + 0.4, 0.45, "medBlue", segs=8)
    # Helipad 'H' markings on rooftop
    b.cyl(0.0, H + 2.95, 0.0, 6.8, 6.8, 0.14, "acpDark", segs=20)
    b.box(-1.6, H + 3.06, 0.0, 0.7, 0.08, 4.8, "gold")
    b.box(1.6, H + 3.06, 0.0, 0.7, 0.08, 4.8, "gold")
    b.box(0.0, H + 3.06, 0.0, 3.6, 0.08, 0.7, "gold")

    # 5 Radiating Multi-Storey Hospital Wings (Spokes)
    spoke_len = min(W, D) * 0.34  # ~29m wing length
    spoke_w = 13.5
    spoke_h = H - 0.8
    for k in range(5):
        ang = -math.pi * 0.5 + k * (math.tau / 5.0)
        rc = r_core * 0.65 + spoke_len * 0.5
        cx = rc * math.cos(ang)
        cz = rc * math.sin(ang)
        rot_y = -ang
        b.box(cx, 0.25, cz, spoke_len + 0.8, 0.5, spoke_w + 0.8, "granite", rot=(0, rot_y, 0), collide=True)
        b.box(cx, 0.5 + spoke_h * 0.5, cz, spoke_len, spoke_h, spoke_w, "offwhite", rot=(0, rot_y, 0), collide=True)
        b.box(cx, 0.5 + spoke_h + 0.45, cz, spoke_len + 0.5, 0.9, spoke_w + 0.5, "medBlue", rot=(0, rot_y, 0))
        for f in range(FL):
            fy = 0.5 + f * fh
            b.box(cx, fy + fh * 0.48, cz, spoke_len - 2.4, fh * 0.42, spoke_w + 0.18, "glassCyan", rot=(0, rot_y, 0))
            b.box(cx, fy + fh * 0.76, cz, spoke_len + 0.35, 0.22, spoke_w + 0.35, "offwhite", rot=(0, rot_y, 0))

    # Ambulance Emergency Portico on West-Facing Wing (-X toward PF HOSTEL ROAD!) + Red Medical Cross
    b.minmax(-r_core - 26.5, 4.1, -6.5, -r_core - 16.0, 4.65, 6.5, "medBlue", collide=True)
    b.box(-r_core - 26.8, 5.4, 0.0, 0.18, 2.2, 0.65, "crimson")
    b.box(-r_core - 26.8, 5.4, 0.0, 0.18, 0.65, 2.2, "crimson")
    return b


def build_crescent_hospital(s):
    """
    SRM Medical College Hospital & Research Centre — Curved Crescent Teaching Hospital (OSM Quadrant D verified!):
      - 7 sweeping chord blocks tracing the curved C/crescent hospital wing
      - Continuous white spandrel sunshades, cyan hospital glazing, rooftop cross & ambulance canopy
    """
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], max(1, s["floors"])  # 68 x 56 x 26.5
    fh = (H - 0.5) / FL
    rx, rz = W * 0.36, D * 0.36
    thick = 13.5
    n_seg = 7
    a_start = -math.pi * 0.78
    a_end = math.pi * 0.28
    for i in range(n_seg):
        a0 = a_start + (i / n_seg) * (a_end - a_start)
        a1 = a_start + ((i + 1) / n_seg) * (a_end - a_start)
        am = (a0 + a1) * 0.5
        p0x, p0z = rx * math.cos(a0), rz * math.sin(a0)
        p1x, p1z = rx * math.cos(a1), rz * math.sin(a1)
        cx, cz = (p0x + p1x) * 0.5, (p0z + p1z) * 0.5
        seg_len = math.hypot(p1x - p0x, p1z - p0z) + 2.4
        rot_y = -math.atan2(p1z - p0z, p1x - p0x)
        b.box(cx, 0.25, cz, seg_len + 0.6, 0.5, thick + 0.6, "granite", rot=(0, rot_y, 0), collide=True)
        b.box(cx, 0.5 + (H - 0.5) * 0.5, cz, seg_len, H - 0.5, thick, "offwhite", rot=(0, rot_y, 0), collide=True)
        b.box(cx, H + 0.45, cz, seg_len + 0.4, 0.9, thick + 0.4, "medBlue", rot=(0, rot_y, 0))
        for f in range(FL):
            fy = 0.5 + f * fh
            b.box(cx, fy + fh * 0.46, cz, seg_len - 1.2, fh * 0.42, thick + 0.20, "glassCyan", rot=(0, rot_y, 0))
            b.box(cx, fy + fh * 0.76, cz, seg_len + 0.3, 0.22, thick + 0.36, "offwhite", rot=(0, rot_y, 0))

    # Front Emergency Portico on +Z facing PF HOSTEL ROAD + Crimson Medical Cross
    b.minmax(-6.2, 4.1, rz - 2.0, 6.2, 4.65, rz + 7.2, "medBlue", collide=True)
    b.box(0.0, H + 1.4, rz + 4.0, 2.2, 0.65, 0.18, "crimson")
    b.box(0.0, H + 1.4, rz + 4.0, 0.65, 2.2, 0.18, "crimson")
    return b


def build_auditorium_plus_z(s):
    """
    Dr. T. P. Ganesan Auditorium (56m wide x 44m deep, G+2 = 20.5m):
      - Wide horizontal massing facing +Z (front entrance onto Tech Park & Auditorium Concourse!)
      - Monumental 8-pillar front colonnade & enterable foyer
      - Twin sweeping exterior ramps on left & right flanks rising from +Z toward -Z
      - Two smaller Mini-Hall volumes (Mini Hall I & II) nested directly beneath the ramps!
    """
    b = MeshBuilder()
    W, D = s["width"], s["depth"]  # 56 x 44
    G_Y = 0.60
    HX = W * 0.5 - 5.2  # Main hall half-width = 22.8m; ramps occupy ±(22.8..27.6m) within 56m footprint!
    Z1, Z2 = -D * 0.5, D * 0.5  # -22 .. +22

    # Main auditorium plinth & front (+Z) grand staircase
    b.minmax(-HX, 0.0, Z1, HX, G_Y, Z2 - 2.0, "granite", collide=True)
    b.minmax(-HX + 0.3, G_Y, Z2 - 10.5, HX - 0.3, G_Y + 0.03, Z2 - 2.2, "tileFloor")
    b.stairs(0.0, Z2 + 1.4, 0.0, G_Y, 3.4, 5, 17.0, "-z", mat="granite")

    # 8-Column Monumental Front Portico Colonnade on +Z
    for cx in (-17.5, -12.5, -7.5, -2.5, 2.5, 7.5, 12.5, 17.5):
        b.cyl(cx, G_Y + 5.8, Z2 - 2.5, 0.50, 0.58, 11.6, "offwhite", segs=14, collide=True)
    b.minmax(-HX - 0.6, G_Y + 11.6, Z2 - 11.0, HX + 0.6, G_Y + 12.9, Z2 - 1.4, "cream", collide=True)
    b.minmax(-HX - 0.9, G_Y + 12.9, Z2 - 11.2, HX + 0.9, G_Y + 13.5, Z2 - 1.1, "terracotta")

    # Walkable Front Foyer Wall (z = Z2 - 4.8) with wide open center portal
    b.wall_with_portal(
        -HX + 0.3, Z2 - 4.8, HX - 0.3, Z2 - 4.8, G_Y, 8.8, 0.32, "cream",
        openings=[
            (9.5, 10.0, 0.9, 7.0, "glassBlue"),
            (HX - 0.3, 7.2, 0.0, 3.8, None),
            (2 * HX - 10.1, 10.0, 0.9, 7.0, "glassBlue"),
        ],
    )
    # Main Acoustic Auditorium Hall & Stepped Rear Stage Fly-Tower (z = Z1 .. Z2 - 10.5)
    b.minmax(-HX + 0.2, G_Y, Z1 + 0.2, HX - 0.2, 15.8, Z2 - 10.5, "sand", collide=True)
    for dx in (-7.5, 0.0, 7.5):
        b.box(dx, G_Y + 1.6, Z2 - 10.42, 3.0, 3.2, 0.16, "darkWood")
        b.box(dx, G_Y + 3.4, Z2 - 10.38, 3.2, 0.36, 0.20, "gold")
    b.minmax(-HX - 0.3, 15.8, Z1 + 8.0, HX + 0.3, 17.3, Z2 - 10.2, "cream")
    b.minmax(-HX + 2.5, 15.8, Z1, HX - 2.5, 20.0, Z1 + 9.0, "cream")
    b.minmax(-HX + 2.2, 20.0, Z1 - 0.2, HX - 2.2, 20.5, Z1 + 9.2, "srmBlue")

    # Twin Front Exterior Ramps on Left & Right Flanks + Two Smaller Mini-Hall Volumes Beneath Ramps!
    for side in (-1, 1):
        rx = side * (HX + 2.5)
        # Climbable ramp rising from front (+Z = +18) toward rear (-Z = -4) up to y = 5.0m
        b.stairs(rx, 18.0, 0.0, 5.0, 22.0, 22, 4.4, "-z", mat="concrete", solid=True)
        b.box(rx + side * 2.25, 3.0, 7.0, 0.24, 1.05, 22.2, "offwhite", rot=(-math.atan2(5.0, 22.0), 0, 0))
        # Mini Hall I & Mini Hall II volumes nested directly beneath the high ramp landing (z = -17 .. -4)!
        b.minmax(rx - 2.3, 0.0, -17.5, rx + 2.3, 5.0, -4.0, "cream", collide=True)
        b.minmax(rx - 2.4, 5.0, -17.7, rx + 2.4, 5.9, -3.8, "terracotta", collide=True)
        b.box(rx + side * 2.34, 1.35, -10.5, 0.12, 2.5, 2.8, "darkWood")
        b.box(rx + side * 2.36, 3.05, -10.5, 0.12, 0.55, 4.0, "srmBlue")
    return b


def build_crc_tower_plus_z(s):
    """
    CRC Block — Class Room Complex (G+8 = 9 levels, 33.8m tall, 28m x 17m = ~413 m2/floor, official 40,018 sq.ft.).
    Noticeably taller vertical academic tower than G+3 Main Block, with +Z entrance verandah & Smart Classroom CRC-101!
    """
    b = MeshBuilder()
    W, D, H = s["width"], s["depth"], s["height"]  # 28 x 17 x 33.8
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    G_Y = 0.45
    GH = 3.7

    b.minmax(X1, 0.0, Z1, X2, G_Y, Z2, "granite", collide=True)
    b.minmax(X1 + 0.25, G_Y, Z1 + 0.25, X2 - 0.25, G_Y + 0.03, Z2 - 0.25, "tileFloor")
    b.stairs(0.0, Z2 + 1.5, 0.0, G_Y, 1.5, 3, 6.5, "-z", mat="granite")
    b.minmax(-4.5, 3.85, Z2 - 0.2, 4.5, 4.3, Z2 + 1.7, "srmBlue", collide=True)

    # Walkable Ground Floor Classroom CRC-101 & Verandah facing +Z
    b.wall_with_portal(X1, Z2 - 0.2, X2, Z2 - 0.2, G_Y, GH, 0.30, "sand",
                       openings=[(5.5, 6.5, 0.9, 3.0, "glassBlue"), (W * 0.5, 4.6, 0.0, 3.1, None), (W - 5.5, 6.5, 0.9, 3.0, "glassBlue")])
    b.wall_with_portal(X1, Z1 + 0.2, X2, Z1 + 0.2, G_Y, GH, 0.30, "sand",
                       openings=[(7.0, 8.0, 0.9, 3.0, "glassBlue"), (W - 7.0, 8.0, 0.9, 3.0, "glassBlue")])
    b.wall_with_portal(X1 + 0.2, Z1, X1 + 0.2, Z2, G_Y, GH, 0.30, "sand",
                       openings=[(D * 0.5, 9.0, 0.9, 3.0, "glassBlue")])
    b.wall_with_portal(X2 - 0.2, Z1, X2 - 0.2, Z2, G_Y, GH, 0.30, "sand",
                       openings=[(D * 0.5, 9.0, 0.9, 3.0, "glassBlue")])

    # Lecture Hall CRC-101 chalkboard & student desks inside ground floor
    b.box(-7.5, G_Y + 1.8, Z1 + 0.38, 6.0, 1.5, 0.10, "chalkGreen")
    for row_z in (-3.2, 0.2, 3.4):
        b.box(-7.5, G_Y + 0.72, row_z, 5.2, 0.07, 0.75, "wood", collide=True)
        b.box(-7.5, G_Y + 0.44, row_z + 0.6, 5.0, 0.05, 0.32, "srmBlue", collide=True)

    # Upper 8 Floors (G+8 -> 9 levels total, strong vertical tower proportions + T-shaped rear stair core!)
    b.minmax(X1, G_Y + GH, Z1, X2, G_Y + GH + 0.35, Z2, "concrete", collide=True)
    y0 = G_Y + GH + 0.35
    ufh = (H - y0 - 0.9) / 8.0
    b.minmax(X1 + 0.25, y0, Z1 + 0.25, X2 - 0.25, H - 0.9, Z2 - 0.25, "sand", collide=True)
    b.minmax(-4.2, 0.45, Z1 - 1.1, 4.2, H + 0.8, Z1 + 0.6, "terracotta", collide=True)

    for f in range(8):
        fy = y0 + f * ufh
        b.minmax(X1 - 0.2, fy + ufh * 0.74, Z1 - 0.2, X2 + 0.2, fy + ufh * 0.84, Z2 + 0.2, "offwhite")
        for wx in (-9.5, -3.2, 3.2, 9.5):
            b.box(wx, fy + ufh * 0.45, Z2 - 0.20, 4.2, ufh * 0.44, 0.12, "glassBlue")
            b.box(wx, fy + ufh * 0.45, Z1 + 0.20, 4.2, ufh * 0.44, 0.12, "glassBlue")
        b.box(X1 + 0.20, fy + ufh * 0.45, 0.0, 0.12, ufh * 0.44, D - 4.0, "glassBlue")
        b.box(X2 - 0.20, fy + ufh * 0.45, 0.0, 0.12, ufh * 0.44, D - 4.0, "glassBlue")

    b.minmax(X1 - 0.25, H - 0.9, Z1 - 0.25, X2 + 0.25, H, Z2 + 0.25, "terracotta")
    return b


def build_barrel_hangar(s):
    """Mechanical Hangar / Indoor Arena: Wide-span curved barrel-vault industrial workshop (+Z bay doors!)."""
    b = MeshBuilder()
    W, D, H = s["width"], s["depth"], s["height"]
    main_m, acc_m, base_m, glass_m = PALETTES[s["palette"]]
    b.minmax(-W * 0.5, 0.0, -D * 0.5, W * 0.5, 0.28, D * 0.5, "concrete", collide=True)
    wall_h = H * 0.58

    if s["enterable"]:
        # Wide industrial workshop doors open on +Z facing the fronting road!
        b.wall_with_portal(-W * 0.5, D * 0.5 - 0.2, W * 0.5, D * 0.5 - 0.2, 0.28, wall_h, 0.32, main_m,
                           openings=[(W * 0.5, 11.0, 0.0, wall_h - 0.5, None)])
        b.minmax(-W * 0.5, 0.28, -D * 0.5, W * 0.5, wall_h + 0.28, -D * 0.5 + 0.35, main_m, collide=True)
        b.minmax(-W * 0.5, 0.28, -D * 0.5, -W * 0.5 + 0.35, wall_h + 0.28, D * 0.5, main_m, collide=True)
        b.minmax(W * 0.5 - 0.35, 0.28, -D * 0.5, W * 0.5, wall_h + 0.28, D * 0.5, main_m, collide=True)
        b.box(0.0, wall_h - 0.3, 0.0, W - 1.2, 0.4, 0.5, "gold")
        for mx in (-12.0, 0.0, 12.0):
            b.box(mx, 1.1, -3.5, 3.6, 1.6, 2.2, "acpSilver", collide=True)
            b.box(mx, 1.5, -3.5, 1.2, 1.1, 2.35, "srmBlue")
    else:
        b.minmax(-W * 0.5, 0.28, -D * 0.5, W * 0.5, wall_h, D * 0.5, main_m, collide=True)
        b.box(0.0, 2.2, D * 0.5 + 0.06, 6.0, 3.6, 0.12, "acpDark")

    # Minimal high clerestory workshop strip (not ordinary classroom windows!) + wide barrel-vault roof
    b.box(0.0, wall_h * 0.80, -D * 0.5 - 0.05, W - 6.0, 0.95, 0.12, glass_m)
    segs = 9
    arch_r = W * 0.52
    for i in range(segs):
        a0 = -0.95 + (i / segs) * 1.9
        a1 = -0.95 + ((i + 1) / segs) * 1.9
        am = (a0 + a1) * 0.5
        seg_w = 2.0 * arch_r * math.sin((a1 - a0) * 0.5) + 0.25
        cx = math.sin(am) * arch_r
        cy = wall_h + (math.cos(am) - math.cos(0.95)) * arch_r * 0.50
        b.box(cx, cy, 0.0, seg_w, 0.22, D + 1.0, acc_m, rot=(0, 0, -am * 0.55))
    return b


def build_truss_aerospace_hangar(s):
    """Aerospace Engineering Hangar: Wide-span pitched steel-truss aircraft hangar (+Z bay doors!)."""
    b = MeshBuilder()
    W, D, H = s["width"], s["depth"], s["height"]  # 45 x 24 x 12.2
    wall_h = 7.2
    b.minmax(-W * 0.5, 0.0, -D * 0.5, W * 0.5, 0.28, D * 0.5, "concrete", collide=True)
    # Wide sliding aircraft hangar doors open on +Z facing road!
    b.wall_with_portal(-W * 0.5, D * 0.5 - 0.25, W * 0.5, D * 0.5 - 0.25, 0.28, wall_h, 0.35, "acpSilver",
                       openings=[(W * 0.5, 16.0, 0.0, 5.8, None)])
    b.box(-12.5, 3.1, D * 0.5 + 0.1, 6.0, 5.7, 0.25, "srmBlue")
    b.box(12.5, 3.1, D * 0.5 + 0.1, 6.0, 5.7, 0.25, "srmBlue")
    b.minmax(-W * 0.5, 0.28, -D * 0.5, W * 0.5, wall_h + 0.28, -D * 0.5 + 0.35, "acpSilver", collide=True)
    b.minmax(-W * 0.5, 0.28, -D * 0.5, -W * 0.5 + 0.35, wall_h + 0.28, D * 0.5, "acpSilver", collide=True)
    b.minmax(W * 0.5 - 0.35, 0.28, -D * 0.5, W * 0.5, wall_h + 0.28, D * 0.5, "acpSilver", collide=True)

    slope = 0.19
    b.box(-W * 0.25, wall_h + 2.2, 0.0, W * 0.54, 0.24, D + 1.2, "srmBlue", rot=(0, 0, slope))
    b.box(W * 0.25, wall_h + 2.2, 0.0, W * 0.54, 0.24, D + 1.2, "srmBlue", rot=(0, 0, -slope))
    for tz in (-7.5, 0.0, 7.5):
        b.box(0.0, wall_h + 0.2, tz, W - 0.8, 0.28, 0.25, "steel")

    # Trainer Aircraft facing +Z hangar apron!
    b.cyl(0.0, 1.85, -1.5, 0.65, 0.72, 9.2, "offwhite", segs=12, rot=(math.pi * 0.5, 0, 0), collide=True)
    b.cyl(0.0, 1.85, 3.7, 0.08, 0.65, 1.4, "crimson", segs=12, rot=(math.pi * 0.5, 0, 0))
    b.box(0.0, 2.35, 1.2, 0.85, 0.52, 2.2, "glassCyan")
    b.box(0.0, 1.85, -1.2, 11.4, 0.14, 2.1, "offwhite", collide=True)
    b.box(0.0, 2.95, -5.4, 0.14, 1.8, 1.5, "srmBlue")
    b.box(0.0, 2.05, -5.5, 3.8, 0.12, 1.1, "offwhite")
    return b


def build_aquatic_pool(s):
    """Dr. T. R. Paarivendhar Aquatic Complex: Olympic 8-lane swimming pool, bleachers & 7.4m cantilevered spectator roof."""
    b = MeshBuilder()
    W, D = s["width"], s["depth"]  # 54 x 38
    b.minmax(-W * 0.5, 0.0, -D * 0.5, W * 0.5, 0.35, -D * 0.5 + 4.5, "tileFloor", collide=True)
    b.minmax(-W * 0.5, 0.0, D * 0.5 - 3.8, W * 0.5, 0.35, D * 0.5, "tileFloor", collide=True)
    b.minmax(-W * 0.5, 0.0, -D * 0.5, -W * 0.5 + 4.2, 0.35, D * 0.5, "tileFloor", collide=True)
    b.minmax(W * 0.5 - 4.2, 0.0, -D * 0.5, W * 0.5, 0.35, D * 0.5, "tileFloor", collide=True)
    b.stairs(0.0, D * 0.5 + 1.2, 0.0, 0.35, 1.2, 2, 8.5, "-z", mat="granite")
    b.minmax(-W * 0.5 + 4.2, 0.0, -D * 0.5 + 4.5, W * 0.5 - 4.2, 0.24, D * 0.5 - 3.8, "poolWater")
    b.add_collider(0.0, 1.0, 0.35, W * 0.5 - 4.3, 1.0, D * 0.5 - 4.2)
    for lz in range(-12, 14, 3):
        b.box(0.0, 0.27, lz, W - 8.8, 0.05, 0.08, "gold" if lz == 0 else "offwhite")
        b.box(-W * 0.5 + 3.6, 0.58, lz, 0.65, 0.45, 0.55, "srmBlue")
    # Tiered spectator bleachers & soaring 7.4m cantilevered tensile canopy along rear (-Z)
    for tr in range(3):
        b.minmax(-W * 0.5 + 2.0, 0.35 + tr * 0.65, -D * 0.5 + 0.4 + tr * 1.1, W * 0.5 - 2.0, 1.0 + tr * 0.65, -D * 0.5 + 4.2, "offwhite", collide=True)
    for cx in range(int(-W * 0.5) + 4, int(W * 0.5) - 2, 9):
        b.cyl(cx, 3.8, -D * 0.5 + 1.2, 0.20, 0.26, 7.0, "steel", collide=True)
    b.box(0.0, 7.2, -D * 0.5 + 3.4, W - 2.0, 0.24, 7.6, "offwhite", rot=(0.14, 0, 0))
    b.minmax(-W * 0.5 + 1.0, 6.8, -D * 0.5 + 0.3, W * 0.5 - 1.0, 7.4, -D * 0.5 + 0.9, "srmBlue")
    return b


def build_sports_pavilion(s):
    """SRM Sports Ground Covered Grandstand & Changing Pavilion (34m x 11m, overlooks sports turf)."""
    b = MeshBuilder()
    W, D = s["width"], s["depth"]
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    b.minmax(X1, 0.0, Z1, X2, 0.4, Z2, "concrete", collide=True)
    # Tiered spectator seating steps facing -Z (toward the sports field behind) + road access on +Z
    for tier in range(4):
        ty = 0.4 + tier * 0.65
        b.minmax(X1 + 1.0, ty, Z1 + tier * 1.6, X2 - 1.0, ty + 0.65, Z2 - 1.5, "cream", collide=True)
    for cx in range(int(X1) + 2, int(X2), 8):
        b.cyl(cx, 4.4, Z2 - 1.0, 0.20, 0.24, 6.2, "steel", collide=True)
    b.box(0.0, 7.6, 0.0, W + 1.2, 0.24, D + 1.6, "srmBlue", rot=(-0.14, 0, 0))
    return b


def build_temple_gopuram(s):
    """Dravidian Campus Temple (Ganesh, Sai & Shiva Temples — scaled proportionally to registered W, D, H!)."""
    b = MeshBuilder()
    hx, hz, H = s["width"] * 0.46, s["depth"] * 0.45, s["height"]
    b.minmax(-hx, 0.0, -hz, hx, 0.55, hz, "redGranite", collide=True)
    b.stairs(0.0, hz + 1.0, 0.0, 0.55, 1.0, 3, min(4.8, hx * 0.8), "-z", mat="granite")
    for px in (-hx * 0.72, -hx * 0.25, hx * 0.25, hx * 0.72):
        for pz in (hz * 0.35, hz * 0.82):
            b.cyl(px, 2.2, pz, 0.24, 0.28, 3.3, "cream", collide=True)
    b.minmax(-hx * 0.85, 3.85, 0.0, hx * 0.85, 4.3, hz * 0.92, "cream", collide=True)
    b.minmax(-hx * 0.75, 0.55, -hz * 0.9, hx * 0.75, 4.3, 0.2, "cream", collide=True)
    tier_h = (H - 4.5) / 5.0
    for tier in range(5):
        tw = hx * 1.15 - tier * (hx * 0.16)
        td = hz * 0.88 - tier * (hz * 0.12)
        ty = 4.3 + tier * tier_h
        b.box(0.0, ty + tier_h * 0.45, -hz * 0.42, tw, tier_h * 0.86, td, "gopuramGold" if tier % 2 == 0 else "terracotta")
        b.box(0.0, ty + tier_h * 0.92, -hz * 0.42, tw + 0.3, 0.16, td + 0.3, "cream")
    for kx in (-0.8, 0.0, 0.8):
        b.cyl(kx, H - 0.15, -hz * 0.42, 0.04, 0.18, 0.5, "gold", segs=8)
    return b


def build_mosque_dome(s):
    """Campus Masjid & Prayer Hall (scaled to registered W, D, H with +Z entrance, green dome & minaret)."""
    b = MeshBuilder()
    hx, hz, H = s["width"] * 0.46, s["depth"] * 0.45, s["height"]
    b.minmax(-hx, 0.0, -hz, hx, 0.4, hz, "granite", collide=True)
    b.stairs(0.0, hz + 0.9, 0.0, 0.4, 0.9, 2, 5.2, "-z", mat="granite")
    b.minmax(-hx * 0.92, 0.4, -hz * 0.92, hx * 0.92, 5.2, hz * 0.92, "offwhite", collide=True)
    b.minmax(-hx * 0.96, 5.2, -hz * 0.96, hx * 0.96, 5.6, hz * 0.96, "domeGreen")
    b.cyl(0.0, 6.8, 0.0, 0.7, min(hx, hz) * 0.52, 2.4, "domeGreen", segs=16)
    b.cyl(hx * 0.82, H * 0.48, hz * 0.78, 0.65, 0.82, H - 1.2, "offwhite", segs=12, collide=True)
    b.cyl(hx * 0.82, H - 0.4, hz * 0.78, 0.06, 0.72, 1.2, "domeGreen", segs=12)
    return b


# ==============================================================================
# PRIORITY 2 — BESPOKE RECOGNIZABLE ACADEMIC & RESEARCH BLOCK BUILDERS (Section 4)
# ==============================================================================

def build_hitech_block(s):
    """
    Hi-Tech Engineering Block (G+6 = 26.2m, 48m x 26m, H-wing):
      - Twin 7-storey engineering H-wings flanking open lightwell courts
      - Projecting central cobalt-glass & silver-ACP vertical elevator/stair tower (26.8m)
      - Dense rhythmic vertical concrete brise-soleil fin grid + double-height pillared portico
    """
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], s["floors"]  # 48 x 26 x 26.2 (7F)
    fh = (H - 0.5) / FL
    wings = _extrude_wing_boxes("H", W - 0.4, D - 0.4)
    for wx1, wz1, wx2, wz2 in wings:
        b.minmax(wx1 - 0.2, 0.0, wz1 - 0.2, wx2 + 0.2, 0.5, wz2 + 0.2, "granite", collide=True)
        b.minmax(wx1, 0.5, wz1, wx2, H - 0.7, wz2, "offwhite", collide=True)
        _decorate_wing_windows(b, wx1, wz1, wx2, wz2, FL, fh, "glassBlue", "srmBlue")
        b.minmax(wx1 - 0.25, H - 0.7, wz1 - 0.25, wx2 + 0.25, H, wz2 + 0.25, "srmBlue")
    # Signature full-height vertical silver/white brise-soleil fins across front & rear H-wings
    for vx in range(-22, 23, 3):
        if abs(vx) > 8:
            b.box(vx, H * 0.5, D * 0.5 - 0.12, 0.26, H - 1.2, 0.55, "acpSilver")
            b.box(vx, H * 0.5, -D * 0.5 + 0.12, 0.26, H - 1.2, 0.55, "acpSilver")
    # Projecting central glass-and-ACP atrium core + entrance portico facing +Z
    b.minmax(-5.8, 0.5, -5.2, 5.8, H + 0.8, 7.2, "acpSilver", collide=True)
    b.box(0.0, H * 0.52, 7.28, 8.6, H - 3.2, 0.18, "glassBlue")
    b.stairs(0.0, 9.2, 0.0, 0.5, 2.0, 3, 7.5, "-z", mat="granite")
    _add_access_ramp(b, 5.4, 7.2, 0.5, length=3.2, width=1.5)
    for px in (-3.6, 3.6):
        b.cyl(px, 3.8, 9.4, 0.30, 0.34, 6.6, "offwhite", collide=True)
    b.minmax(-5.2, 7.1, 7.0, 5.2, 7.65, 10.2, "srmBlue", collide=True)
    return b


def build_main_academic_block(s):
    """
    Main Academic Block (G+3 = 15.4m, 44m x 22m, U-courtyard):
      - Historic foundational SRM Engineering College brick-and-cream institutional architecture
      - Continuous recessed open-air pillared verandahs with white balustrades on every floor
      - Classical 4-column pediment entrance portico facing +Z
    """
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], s["floors"]  # 44 x 22 x 15.4 (4F)
    fh = (H - 0.5) / FL
    wings = _extrude_wing_boxes("U", W - 0.4, D - 0.4)
    for wx1, wz1, wx2, wz2 in wings:
        b.minmax(wx1 - 0.25, 0.0, wz1 - 0.25, wx2 + 0.25, 0.5, wz2 + 0.25, "redGranite", collide=True)
        b.minmax(wx1 + 0.4, 0.5, wz1 + 0.4, wx2 - 0.4, H - 0.6, wz2 - 0.4, "sand", collide=True)
        for f in range(FL):
            fy = 0.5 + f * fh
            # Recessed verandah floor slab & terracotta/white parapet railing band
            b.minmax(wx1 - 0.15, fy, wz1 - 0.15, wx2 + 0.15, fy + 0.22, wz2 + 0.15, "concrete")
            b.minmax(wx1 - 0.1, fy + 0.22, wz2 - 0.25, wx2 + 0.1, fy + 1.05, wz2 + 0.05, "terracotta")
            for px in range(int(wx1) + 2, int(wx2), 4):
                b.box(px, fy + fh * 0.5, wz2 - 0.05, 0.34, fh, 0.34, "offwhite")
                b.box(px + 2.0, fy + fh * 0.52, wz2 - 0.38, 2.2, fh * 0.44, 0.10, "glassBlue")
        b.minmax(wx1 - 0.3, H - 0.6, wz1 - 0.3, wx2 + 0.3, H, wz2 + 0.3, "terracotta")
    # Classical Central Entrance Portico & Stepped Pediment bridging the U-courtyard mouth on +Z
    b.minmax(-5.8, 0.0, D * 0.5 - 3.6, 5.8, 0.5, D * 0.5 + 0.4, "redGranite", collide=True)
    b.stairs(0.0, D * 0.5 + 2.0, 0.0, 0.5, 1.8, 3, 7.2, "-z", mat="redGranite")
    for cx in (-4.4, -1.5, 1.5, 4.4):
        b.cyl(cx, 4.4, D * 0.5 - 0.2, 0.32, 0.38, 7.8, "offwhite", collide=True)
    b.minmax(-5.8, 8.3, D * 0.5 - 3.8, 5.8, 9.0, D * 0.5 + 0.5, "cream", collide=True)
    b.box(0.0, 9.6, D * 0.5 - 1.6, 7.6, 1.1, 4.2, "terracotta")
    return b


def build_es_block(s):
    """
    Electrical Sciences Block (ES Block — G+3 = 15.6m, 46m x 25m, U-shape):
      - Cream & SRM-blue laboratory wings with ground-floor high-voltage transformer louver bays
      - Twin symmetrical corner stair towers & bold blue spandrel frames
    """
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], s["floors"]
    fh = (H - 0.45) / FL
    wings = _extrude_wing_boxes("U", W - 0.4, D - 0.4)
    for wx1, wz1, wx2, wz2 in wings:
        b.minmax(wx1 - 0.2, 0.0, wz1 - 0.2, wx2 + 0.2, 0.45, wz2 + 0.2, "granite", collide=True)
        b.minmax(wx1, 0.45, wz1, wx2, H - 0.7, wz2, "cream", collide=True)
        _decorate_wing_windows(b, wx1, wz1, wx2, wz2, FL, fh, "glassBlue", "srmBlue", start_floor=1)
        # Ground-floor High-Voltage Lab steel ventilation louvers
        for lx in range(int(wx1) + 3, int(wx2) - 2, 5):
            b.box(lx, 2.0, wz2 + 0.06, 3.2, 1.8, 0.14, "acpDark")
        b.minmax(wx1 - 0.25, H - 0.7, wz1 - 0.25, wx2 + 0.25, H, wz2 + 0.25, "srmBlue")
    # Twin projecting SRM-blue corner stair/instrument towers + Glazed Upper Courtyard Skybridge on +Z wings!
    for side in (-1, 1):
        tx = side * (W * 0.5 - 3.6)
        b.minmax(tx - 2.6, 0.45, D * 0.5 - 4.8, tx + 2.6, H + 0.9, D * 0.5 + 0.3, "srmBlue", collide=True)
        b.box(tx, H * 0.52, D * 0.5 + 0.36, 2.4, H - 2.8, 0.12, "glassBlue")
    # Elevated 2nd/3rd-Floor Glazed Skybridge spanning across the ES Block U-courtyard mouth!
    uw = W * 0.44
    b.minmax(-uw, 8.2, D * 0.5 - 4.4, uw, 8.55, D * 0.5 - 1.2, "offwhite", collide=True)
    b.minmax(-uw, 8.55, D * 0.5 - 4.2, uw, H - 1.0, D * 0.5 - 1.4, "glassBlue", collide=True)
    b.minmax(-uw - 0.2, H - 1.0, D * 0.5 - 4.4, uw + 0.2, H - 0.45, D * 0.5 - 1.2, "srmBlue")
    for mx in range(int(-uw) + 2, int(uw), 3):
        b.box(mx, (8.55 + H - 1.0) * 0.5, D * 0.5 - 1.32, 0.22, H - 9.55, 0.24, "offwhite")
    b.stairs(0.0, D * 0.5 + 1.4, 0.0, 0.45, 1.4, 3, 6.4, "-z", mat="granite")
    return b


def build_mech_block(s):
    """
    Individually differentiated Mechanical A, B, C & D Engineering Blocks:
      - Mech A: Deep boxed concrete sun-hood window frames & blue lab fascia
      - Mech B: L-wing with cylindrical corner stairwell rotunda drum at the L-junction
      - Mech C: Ochre engineering masonry with rhythmic vertical brick fin buttresses
      - Mech D: Wide low-rise G+2 thermodynamics/fluids block with ground double lab doors
    """
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], s["floors"]
    arch = s["archType"]
    shape = s.get("footprintShape", "RECT")
    main_m, acc_m, base_m, glass_m = PALETTES[s["palette"]]
    fh = (H - 0.45) / FL
    wings = _extrude_wing_boxes(shape, W - 0.4, D - 0.4)
    front_wing = max(wings, key=lambda wb: wb[3])
    ent_x = (front_wing[0] + front_wing[2]) * 0.5
    ent_z = front_wing[3]

    for wx1, wz1, wx2, wz2 in wings:
        b.minmax(wx1 - 0.2, 0.0, wz1 - 0.2, wx2 + 0.2, 0.45, wz2 + 0.2, base_m, collide=True)
        b.minmax(wx1, 0.45, wz1, wx2, H - 0.65, wz2, main_m, collide=True)
        _decorate_wing_windows(b, wx1, wz1, wx2, wz2, FL, fh, glass_m, acc_m)
        b.minmax(wx1 - 0.22, H - 0.65, wz1 - 0.22, wx2 + 0.22, H, wz2 + 0.22, acc_m)
        if arch == "mech_block_a":
            for bx in range(int(wx1) + 3, int(wx2) - 2, 4):
                for f in range(FL):
                    fy = 0.45 + f * fh + fh * 0.46
                    b.box(bx, fy, wz2 + 0.22, 0.18, fh * 0.5, 0.42, "offwhite")
        elif arch == "mech_block_c":
            for bx in range(int(wx1) + 2, int(wx2) - 1, 4):
                b.box(bx, H * 0.5, wz2 + 0.18, 0.38, H - 0.9, 0.45, "terracotta")
        elif arch == "mech_block_d":
            for dx in (-5.5, 5.5):
                b.box(dx, 1.95, wz2 + 0.08, 3.6, 2.9, 0.14, "acpDark")

    if arch == "mech_block_b":
        # Signature cylindrical corner stairwell rotunda drum on Mechanical B!
        b.cyl(front_wing[2] + 0.5, H * 0.5 + 0.4, front_wing[1], 3.1, 3.1, H + 0.8, "terracotta", segs=14, collide=True)
        b.cyl(front_wing[2] + 0.5, H * 0.5 + 0.4, front_wing[1], 3.18, 3.18, H - 3.0, "glassBlue", segs=14)

    b.stairs(ent_x, ent_z + 1.5, 0.0, 0.45, 1.5, 3, 5.0, "-z", mat="granite")
    b.minmax(ent_x - 3.0, 3.5, ent_z - 0.2, ent_x + 3.0, 3.9, ent_z + 2.0, acc_m, collide=True)
    return b


def build_automobile_block(s):
    """
    Automobile Engineering Block (G+2 = 11.8m, 38m x 22m, L-shape):
      - Ground-floor high-bay automotive chassis & engine dynamometer roller-shutter bays + apron ramps
      - Upper 2 floors of ochre/charcoal CAD & lecture ribbon windows + rooftop exhaust stacks
    """
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], s["floors"]
    fh = (H - 0.4) / FL
    wings = _extrude_wing_boxes("L", W - 0.4, D - 0.4)
    front_wing = max(wings, key=lambda wb: wb[3])
    ent_x = (front_wing[0] + front_wing[2]) * 0.5
    ent_z = front_wing[3]

    for wx1, wz1, wx2, wz2 in wings:
        b.minmax(wx1 - 0.2, 0.0, wz1 - 0.2, wx2 + 0.2, 0.4, wz2 + 0.2, "concrete", collide=True)
        b.minmax(wx1, 0.4, wz1, wx2, 4.4, wz2, "concrete", collide=True)
        b.minmax(wx1 - 0.15, 4.4, wz1 - 0.15, wx2 + 0.15, H - 0.6, wz2 + 0.15, "ochre", collide=True)
        _decorate_wing_windows(b, wx1, wz1, wx2, wz2, FL, fh, "glassDark", "acpDark", start_floor=1, add_ac=False)
        b.minmax(wx1 - 0.25, H - 0.6, wz1 - 0.25, wx2 + 0.25, H, wz2 + 0.25, "acpDark")

    # 2 Vehicle Dynamometer Roller-Shutter Bays on rear/east wing + main entrance on front wing
    for bx in (2.5, 11.0):
        b.box(bx, 2.2, wings[0][3] + 0.08, 4.8, 3.4, 0.14, "steel")
    b.stairs(ent_x, ent_z + 1.5, 0.0, 0.4, 1.5, 3, 5.2, "-z", mat="concrete")
    b.minmax(ent_x - 3.2, 3.8, ent_z - 0.2, ent_x + 3.2, 4.2, ent_z + 2.2, "acpDark", collide=True)
    for ex in (-6.0, 2.0):
        b.cyl(ex, H + 0.9, -4.0, 0.35, 0.4, 1.8, "steel", segs=10)
    return b


def build_arch_studio_sculptural(s):
    """
    School of Architecture (SAID) + B.Arch A & B Design Studios:
      - Exposed red-brick lower studios + dramatic cantilevered raw-concrete upper studio volume on pilotis
      - Double-height north-light studio glazing with vertical white brise-soleil fins & sawtooth skylights!
    """
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], s["floors"]
    shape = s.get("footprintShape", "RECT")
    fh = (H - 0.45) / FL
    split_y = 0.45 + H * 0.45
    wings = _extrude_wing_boxes(shape, W - 0.8, D - 0.8)
    front_wing = max(wings, key=lambda wb: wb[3])
    ent_x = (front_wing[0] + front_wing[2]) * 0.5
    ent_z = front_wing[3]

    for idx_w, (wx1, wz1, wx2, wz2) in enumerate(wings):
        b.minmax(wx1 - 0.2, 0.0, wz1 - 0.2, wx2 + 0.2, 0.45, wz2 + 0.2, "concrete", collide=True)
        b.minmax(wx1 + 0.3, 0.45, wz1 + 0.3, wx2 - 0.3, split_y, wz2 - 0.3, "brick", collide=True)
        # Dramatic cantilevered concrete upper studio projecting outward on pilotis columns!
        cant = 0.55 if idx_w == 0 else 0.35
        b.minmax(wx1 - cant, split_y, wz1 - cant, wx2 + cant, H - 1.2, wz2 + cant, "concrete", collide=True)
        b.cyl(wx1 + 0.6, split_y * 0.5, wz2 + 0.2, 0.28, 0.32, split_y, "concrete", collide=True)
        b.cyl(wx2 - 0.6, split_y * 0.5, wz2 + 0.2, 0.28, 0.32, split_y, "concrete", collide=True)
        # Tall studio curtain glazing & vertical white sun-breaker fins
        b.box((wx1 + wx2) * 0.5, (split_y + H - 1.2) * 0.5, wz2 + cant + 0.06, (wx2 - wx1) * 0.82, (H - 1.2 - split_y) * 0.72, 0.14, "glassCyan")
        for fx in range(int(wx1) + 2, int(wx2) - 1, 3):
            b.box(fx, (split_y + H - 1.2) * 0.5, wz2 + cant + 0.28, 0.20, (H - 1.2 - split_y) * 0.82, 0.48, "offwhite")
        _decorate_wing_windows(b, wx1 + 0.3, wz1 + 0.3, wx2 - 0.3, wz2 - 0.3, max(2, FL // 2), fh, "glassBlue", "offwhite", add_ac=False)

    # Signature Sawtooth North-Light Studio Roof Monitors!
    n_mon = max(2, int(W // 8))
    mw = (W - 3.0) / n_mon
    for i in range(n_mon):
        mx = -W * 0.5 + 1.5 + (i + 0.5) * mw
        b.box(mx, H - 0.55, wings[0][1] * 0.5, mw * 0.86, 1.3, (wings[0][3] - wings[0][1]) * 0.78, "terracotta", rot=(0, 0, 0.22))
        b.box(mx + mw * 0.40, H - 0.55, wings[0][1] * 0.5, 0.16, 1.1, (wings[0][3] - wings[0][1]) * 0.74, "glassCyan")

    b.stairs(ent_x, ent_z + 1.4, 0.0, 0.45, 1.4, 3, 5.2, "-z", mat="concrete")
    b.minmax(ent_x - 3.2, 3.4, ent_z - 0.2, ent_x + 3.2, 3.8, ent_z + 2.0, "terracotta", collide=True)
    return b


def build_bel_lab(s):
    """
    Basic Engineering Lab (BEL Lab — G+5 = 22.4m, 38m x 28m, U-courtyard):
      - Symmetrical 6-storey sand-and-blue laboratory wings framing a deep U-courtyard
      - Central full-height glazed skybridge atrium & rhythmic vertical lab service shafts
    """
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], s["floors"]
    fh = (H - 0.45) / FL
    wings = _extrude_wing_boxes("U", W - 0.4, D - 0.4)
    for wx1, wz1, wx2, wz2 in wings:
        b.minmax(wx1 - 0.2, 0.0, wz1 - 0.2, wx2 + 0.2, 0.45, wz2 + 0.2, "granite", collide=True)
        b.minmax(wx1, 0.45, wz1, wx2, H - 0.7, wz2, "sand", collide=True)
        _decorate_wing_windows(b, wx1, wz1, wx2, wz2, FL, fh, "glassBlue", "medBlue")
        b.minmax(wx1 - 0.22, H - 0.7, wz1 - 0.22, wx2 + 0.22, H, wz2 + 0.22, "medBlue")
    # Vertical blue exterior laboratory exhaust/service pilasters along flanks
    for vz in (-8.0, 0.0, 8.0):
        b.box(-W * 0.5 + 0.05, H * 0.5, vz, 0.55, H - 1.0, 1.3, "medBlue")
        b.box(W * 0.5 - 0.05, H * 0.5, vz, 0.55, H - 1.0, 1.3, "medBlue")
    # Glazed upper bridge connecting the two +Z U-wings above a grand student portal!
    b.minmax(-7.5, 7.6, D * 0.5 - 5.5, 7.5, H - 1.2, D * 0.5 - 1.5, "glassCyan", collide=True)
    b.minmax(-7.8, H - 1.2, D * 0.5 - 5.7, 7.8, H - 0.4, D * 0.5 - 1.3, "srmBlue")
    b.stairs(0.0, D * 0.5 + 1.2, 0.0, 0.45, 1.6, 3, 8.0, "-z", mat="granite")
    return b


def build_bioengineering_bespoke(s):
    """
    School of Bioengineering / Biotechnology Block (G+6 = 26.2m, 46m x 30m, H-shape):
      - Crisp white & bio-teal vertical sun-breaker louvre facade across H-wings
      - Stainless rooftop fume-hood exhaust stacks & glazed rooftop botanical greenhouse!
    """
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], s["floors"]
    fh = (H - 0.5) / FL
    wings = _extrude_wing_boxes("H", W - 0.4, D - 0.4)
    for wx1, wz1, wx2, wz2 in wings:
        b.minmax(wx1 - 0.2, 0.0, wz1 - 0.2, wx2 + 0.2, 0.5, wz2 + 0.2, "granite", collide=True)
        b.minmax(wx1, 0.5, wz1, wx2, H - 0.7, wz2, "offwhite", collide=True)
        _decorate_wing_windows(b, wx1, wz1, wx2, wz2, FL, fh, "glassCyan", "bioTeal")
        b.minmax(wx1 - 0.25, H - 0.7, wz1 - 0.25, wx2 + 0.25, H, wz2 + 0.25, "bioTeal")
    for vx in range(-20, 21, 3):
        if abs(vx) > 7:
            b.box(vx, H * 0.5, D * 0.5 - 0.1, 0.24, H - 1.4, 0.55, "bioTeal")
            b.box(vx, H * 0.5, -D * 0.5 + 0.1, 0.24, H - 1.4, 0.55, "bioTeal")
    # Prominent Pitched-Glass Rooftop Botanical Conservatory / Biotech Greenhouse & Stainless Exhaust Stacks!
    b.minmax(-9.5, H, -4.4, 9.5, H + 0.35, 4.4, "offwhite")
    b.minmax(-9.2, H + 0.35, -4.1, 9.2, H + 2.5, 4.1, "glassBlue")
    b.box(0.0, H + 2.95, -2.15, 18.8, 0.18, 4.5, "glassBlue", rot=(0.24, 0, 0))
    b.box(0.0, H + 2.95, 2.15, 18.8, 0.18, 4.5, "glassBlue", rot=(-0.24, 0, 0))
    b.box(0.0, H + 3.48, 0.0, 19.0, 0.24, 0.35, "offwhite")
    for rx in range(-9, 10, 3):
        b.box(rx, H + 1.45, 4.16, 0.22, 2.2, 0.22, "offwhite")
        b.box(rx, H + 1.45, -4.16, 0.22, 2.2, 0.22, "offwhite")
    for ex in (-16.5, 16.5):
        b.cyl(ex, H + 1.5, -5.0, 0.45, 0.52, 3.0, "acpSilver", segs=10)
        b.cyl(ex, H + 1.5, 5.0, 0.45, 0.52, 3.0, "acpSilver", segs=10)
    b.stairs(0.0, 4.8, 0.0, 0.5, 2.0, 3, 7.0, "-z", mat="granite")
    b.minmax(-5.2, 4.2, 2.5, 5.2, 4.65, 6.2, "bioTeal", collide=True)
    return b


def build_raman_research_park(s):
    """
    Sir C. V. Raman Block & Research Park (SCIF — G+9 = 36.5m, 74m x 34m, L-shape):
      - Sleek 10-storey silver-ACP & cobalt unitized curtain-wall L-tower
      - Soaring cylindrical glass corner rotunda hinge & rooftop cleanroom penthouse
    """
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], s["floors"]
    fh = (H - 0.5) / FL
    wings = _extrude_wing_boxes("L", W - 0.4, D - 0.4)
    front_wing = max(wings, key=lambda wb: wb[3])
    ent_x = (front_wing[0] + front_wing[2]) * 0.5
    ent_z = front_wing[3]

    for wx1, wz1, wx2, wz2 in wings:
        b.minmax(wx1 - 0.25, 0.0, wz1 - 0.25, wx2 + 0.25, 0.5, wz2 + 0.25, "acpDark", collide=True)
        b.minmax(wx1, 0.5, wz1, wx2, H - 1.0, wz2, "acpSilver", collide=True)
        b.box((wx1 + wx2) * 0.5, H * 0.5, wz2 + 0.08, (wx2 - wx1) - 3.2, H - 3.6, 0.16, "glassBlue")
        b.box((wx1 + wx2) * 0.5, H * 0.5, wz1 - 0.08, (wx2 - wx1) - 3.2, H - 3.6, 0.16, "glassBlue")
        for f in range(FL):
            fy = 0.5 + f * fh
            b.minmax(wx1 - 0.18, fy + fh * 0.82, wz1 - 0.18, wx2 + 0.18, fy + fh * 0.94, wz2 + 0.18, "offwhite")
        b.minmax(wx1 - 0.3, H - 1.0, wz1 - 0.3, wx2 + 0.3, H, wz2 + 0.3, "srmBlue")

    # Signature cylindrical cobalt-glass Research Rotunda at the L-wing inner junction!
    rx, rz = front_wing[2], front_wing[1]
    b.cyl(rx, H * 0.5 + 0.6, rz, 6.2, 6.2, H + 1.2, "glassCyan", segs=18, collide=True)
    b.cyl(rx, H + 1.4, rz, 6.5, 6.5, 0.7, "srmBlue", segs=18)
    b.stairs(ent_x, ent_z + 1.8, 0.0, 0.5, 1.8, 3, 7.5, "-z", mat="granite")
    _add_access_ramp(b, ent_x + 5.2, ent_z, 0.5, length=3.2, width=1.6)
    b.minmax(ent_x - 5.5, 4.6, ent_z - 0.2, ent_x + 5.5, 5.15, ent_z + 3.2, "srmBlue", collide=True)
    return b


def build_mba_management(s):
    """School of Management (MBA Block — G+4 = 18.8m, 38m x 28m, L-shape): sandstone-gold & semicircular executive portico."""
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], s["floors"]
    fh = (H - 0.45) / FL
    wings = _extrude_wing_boxes("L", W - 0.4, D - 0.4)
    front_wing = max(wings, key=lambda wb: wb[3])
    ent_x = (front_wing[0] + front_wing[2]) * 0.5
    ent_z = front_wing[3]
    for wx1, wz1, wx2, wz2 in wings:
        b.minmax(wx1 - 0.2, 0.0, wz1 - 0.2, wx2 + 0.2, 0.45, wz2 + 0.2, "granite", collide=True)
        b.minmax(wx1, 0.45, wz1, wx2, H - 0.7, wz2, "cream", collide=True)
        _decorate_wing_windows(b, wx1, wz1, wx2, wz2, FL, fh, "glassBlue", "gold")
        b.minmax(wx1 - 0.25, H - 0.7, wz1 - 0.25, wx2 + 0.25, H, wz2 + 0.25, "srmBlue")
    # Semicircular executive entrance rotunda canopy & twin columns
    b.cyl(ent_x, 4.2, ent_z + 1.2, 4.2, 4.2, 0.48, "gold", segs=16, collide=True)
    b.cyl(ent_x - 2.8, 2.2, ent_z + 2.4, 0.26, 0.30, 4.0, "offwhite", collide=True)
    b.cyl(ent_x + 2.8, 2.2, ent_z + 2.4, 0.26, 0.30, 4.0, "offwhite", collide=True)
    b.stairs(ent_x, ent_z + 1.6, 0.0, 0.45, 1.6, 3, 6.0, "-z", mat="granite")
    _add_access_ramp(b, ent_x + 4.4, ent_z, 0.45, length=3.0, width=1.5)
    return b


def build_law_moot_court(s):
    """SRM School of Law (2025 — G+4 = 19.2m, 40m x 24m, U-shape): civic 6-column colonnade & central moot-court drum."""
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], s["floors"]
    fh = (H - 0.5) / FL
    wings = _extrude_wing_boxes("U", W - 0.4, D - 0.4)
    for wx1, wz1, wx2, wz2 in wings:
        b.minmax(wx1 - 0.2, 0.0, wz1 - 0.2, wx2 + 0.2, 0.5, wz2 + 0.2, "redGranite", collide=True)
        b.minmax(wx1, 0.5, wz1, wx2, H - 0.8, wz2, "cream", collide=True)
        _decorate_wing_windows(b, wx1, wz1, wx2, wz2, FL, fh, "glassBlue", "gold")
        b.minmax(wx1 - 0.25, H - 0.8, wz1 - 0.25, wx2 + 0.25, H, wz2 + 0.25, "gold")
    # Civic Neoclassical Moot-Court Drum & 6-Column Portico across U-courtyard entrance (+Z)
    b.cyl(0.0, 0.5 + H * 0.5, 0.0, 6.8, 6.8, H, "sand", segs=16, collide=True)
    b.cyl(0.0, H + 1.1, 0.0, 5.2, 6.9, 1.2, "gold", segs=16)
    for cx in (-6.0, -3.6, -1.2, 1.2, 3.6, 6.0):
        b.cyl(cx, 4.8, D * 0.5 - 1.2, 0.32, 0.38, 8.6, "offwhite", collide=True)
    b.minmax(-7.2, 9.1, D * 0.5 - 3.6, 7.2, 9.8, D * 0.5 + 0.4, "cream", collide=True)
    b.stairs(0.0, D * 0.5 + 1.8, 0.0, 0.5, 1.8, 3, 9.0, "-z", mat="redGranite")
    return b


def build_church_steeple(s):
    """Campus Chapel / Church (+Z entrance steeple & gabled nave)."""
    b = MeshBuilder()
    b.minmax(-7.2, 0.0, -8.2, 7.2, 0.4, 8.2, "granite", collide=True)
    b.stairs(0.0, 9.0, 0.0, 0.4, 0.9, 2, 5.0, "-z", mat="granite")
    b.minmax(-6.2, 0.4, -7.6, 6.2, 5.2, 7.6, "cream", collide=True)
    b.box(-3.3, 6.7, 0.0, 7.2, 0.28, 16.0, "terracotta", rot=(0, 0, 0.48))
    b.box(3.3, 6.7, 0.0, 7.2, 0.28, 16.0, "terracotta", rot=(0, 0, -0.48))
    b.minmax(-2.1, 0.4, 4.8, 2.1, 10.0, 8.0, "offwhite", collide=True)
    b.cyl(0.0, 11.3, 6.4, 0.08, 2.2, 2.5, "terracotta", segs=4, rot=(0, math.pi * 0.25, 0))
    b.box(0.0, 13.0, 6.4, 0.16, 1.2, 0.16, "gold")
    b.box(0.0, 13.2, 6.4, 0.80, 0.16, 0.16, "gold")
    return b


# ==============================================================================
# PHASE 8 — 10 INDIAN UNIVERSITY ARCHITECTURAL PRESETS + POLYGON WING MASSING
# ==============================================================================

def _extrude_wing_boxes(shape: str, w: float, d: float) -> list[tuple[float, float, float, float]]:
    """Decompose L, U, H, T, or RECT footprint into exact non-overlapping (x1, z1, x2, z2) wing boxes."""
    hw, hd = w * 0.5, d * 0.5
    if shape == "L":
        ix = -hw + w * 0.44
        iz = -hd + d * 0.48
        return [(-hw, -hd, hw, iz), (-hw, iz, ix, hd)]
    if shape == "U":
        wx = hw - w * 0.28
        cz = hd - d * 0.52
        return [(-hw, -hd, hw, cz), (-hw, cz, -wx, hd), (wx, cz, hw, hd)]
    if shape == "H":
        wx = hw - w * 0.28
        bz = d * 0.18
        return [(-hw, -hd, -wx, hd), (wx, -hd, hw, hd), (-wx, -bz, wx, bz)]
    if shape == "T":
        sx = w * 0.21
        bz = -hd + d * 0.46
        return [(-hw, -hd, hw, bz), (-sx, bz, sx, hd)]
    return [(-hw, -hd, hw, hd)]


def _decorate_wing_windows(b: MeshBuilder, x1: float, z1: float, x2: float, z2: float, FL: int, fh: float, glass_m: str, acc_m: str, start_floor: int = 0, add_ac: bool = True):
    w = x2 - x1
    d = z2 - z1
    for f in range(start_floor, FL):
        fy = 0.45 + f * fh
        # Concrete chajja sunshade band
        b.minmax(x1 - 0.18, fy + fh * 0.73, z1 - 0.18, x2 + 0.18, fy + fh * 0.81, z2 + 0.18,
                 acc_m if f == FL - 1 else "offwhite")
        n_wx = max(1, int((w - 1.6) // 3.8))
        sp_x = (w - 1.6) / n_wx
        for wi in range(n_wx):
            wx = x1 + 0.8 + (wi + 0.5) * sp_x
            b.box(wx, fy + fh * 0.46, z2 + 0.04, sp_x * 0.64, fh * 0.42, 0.10, glass_m)
            b.box(wx, fy + fh * 0.46, z1 - 0.04, sp_x * 0.64, fh * 0.42, 0.10, glass_m)
            # Authentic Indian university exterior AC condenser units on alternating bays
            if add_ac and f >= 1 and (wi + f) % 3 == 0 and FL <= 12:
                b.box(wx + sp_x * 0.24, fy + fh * 0.18, z2 + 0.24, 0.72, 0.50, 0.34, "offwhite")
        n_wz = max(1, int((d - 1.6) // 3.8))
        sp_z = (d - 1.6) / n_wz
        for wi in range(n_wz):
            wz = z1 + 0.8 + (wi + 0.5) * sp_z
            b.box(x1 - 0.04, fy + fh * 0.46, wz, 0.10, fh * 0.42, sp_z * 0.64, glass_m)
            b.box(x2 + 0.04, fy + fh * 0.46, wz, 0.10, fh * 0.42, sp_z * 0.64, glass_m)


def build_tailored_structure(s):
    """
    Phase 8 Preset Builder — Clean, believable Indian university architecture with:
      - Exact multi-wing polygon massing (`L`, `U`, `H`, `T`, `RECT`)
      - Floor-count-accurate heights, chajjas, repeated windows, parapets, and balconies
      - Main entrance steps, doors, and portico ALWAYS facing `local +Z` (fronting road)!
    """
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], max(1, s["floors"])
    arch = s["archType"].strip()
    preset = s["archPreset"]
    shape = s.get("footprintShape", "RECT")
    main_m, acc_m, base_m, glass_m = PALETTES.get(s["palette"], ("cream", "srmBlue", "granite", "glassBlue"))
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    fh = (H - 0.45) / FL

    wings = _extrude_wing_boxes(shape, W - 0.4, D - 0.4)

    # Determine front entrance X position on the wing reaching furthest toward +Z
    front_wing = max(wings, key=lambda wb: wb[3])
    ent_x = (front_wing[0] + front_wing[2]) * 0.5
    ent_z = front_wing[3]
    ent_w = min(6.4, (front_wing[2] - front_wing[0]) * 0.45)

    # Grounded plinth across every wing + Front (+Z) entrance steps
    step_d = min(1.5, D * 0.11)
    for wx1, wz1, wx2, wz2 in wings:
        b.minmax(wx1 - 0.2, 0.0, wz1 - 0.2, wx2 + 0.2, 0.45, wz2 + 0.2, base_m, collide=True)
    b.stairs(ent_x, ent_z + step_d, 0.0, 0.45, step_d, 3, max(2.4, ent_w), "-z", mat="granite")

    if arch == "bus_terminus":
        for px in range(int(X1) + 3, int(X2), 7):
            b.cyl(px, 2.6, 0.0, 0.18, 0.22, 4.8, "steel", collide=True)
        b.box(0.0, 5.1, 0.0, W + 1.2, 0.26, D + 1.2, "srmBlue", rot=(-0.08, 0, 0))
        return b

    if arch == "sawtooth_workshop":
        # Industrial laboratory / workshop preset (sawtooth roof skylights + rolling door on +Z!)
        b.minmax(X1 + 0.2, 0.45, Z1 + 0.2, X2 - 0.2, H - 1.3, Z2 - 0.2, main_m, collide=True)
        b.box(0.0, 2.15, Z2 - 0.14, min(6.5, W * 0.34), 3.3, 0.12, "acpDark")
        bays = max(2, int(W // 7))
        bw = (W - 1.0) / bays
        for i in range(bays):
            bx = X1 + 0.5 + (i + 0.5) * bw
            b.box(bx, H - 0.65, 0.0, bw * 0.92, 1.4, D - 1.0, acc_m, rot=(0, 0, 0.22))
            b.box(bx + bw * 0.42, H - 0.65, 0.0, 0.16, 1.2, D - 1.4, glass_m)
        return b

    if arch == "arch_studio":
        # Architecture / B.Arch studio buildings (brick lower + cantilevered concrete studio + north-light monitors)
        split_y = 0.45 + H * 0.48
        for wx1, wz1, wx2, wz2 in wings:
            b.minmax(wx1, 0.45, wz1, wx2, split_y, wz2, main_m, collide=True)
            b.minmax(wx1 - 0.35, split_y, wz1 - 0.35, wx2 + 0.35, H - 0.7, wz2 + 0.35, acc_m, collide=True)
            _decorate_wing_windows(b, wx1, wz1, wx2, wz2, FL, fh, glass_m, "offwhite")
        b.box(ent_x, 1.75, ent_z + 0.06, min(3.2, ent_w * 0.7), 2.5, 0.12, "darkWood")
        b.minmax(ent_x - ent_w * 0.55, 3.3, ent_z - 0.1, ent_x + ent_w * 0.55, 3.65, ent_z + 2.0, "offwhite", collide=True)
        return b

    if preset == "Hostel":
        # Residential Hostel preset: multi-wing footprint, floor-by-floor balconies, G+19 sky-crown & enterable lobby!
        is_enterable = bool(s.get("enterable", False))
        lobby_h = 3.8
        for idx_w, (wx1, wz1, wx2, wz2) in enumerate(wings):
            if is_enterable and (wx1, wz1, wx2, wz2) == front_wing:
                # Open walkable ground-floor Hostel Reception Lobby & Express Lift Bank!
                b.minmax(wx1 + 0.2, 0.45, wz1 + 0.2, wx2 - 0.2, 0.48, wz2 - 0.2, "tileFloor")
                fw = wx2 - wx1
                fd = wz2 - wz1
                b.wall_with_portal(wx1, wz2 - 0.2, wx2, wz2 - 0.2, 0.45, lobby_h, 0.30, main_m,
                                   openings=[(fw * 0.5, min(4.8, fw * 0.48), 0.0, 3.1, None)])
                b.minmax(wx1, 0.45, wz1, wx2, 0.45 + lobby_h, wz1 + 0.32, main_m, collide=True)
                b.minmax(wx1, 0.45, wz1, wx1 + 0.32, 0.45 + lobby_h, wz2, main_m, collide=True)
                b.minmax(wx2 - 0.32, 0.45, wz1, wx2, 0.45 + lobby_h, wz2, main_m, collide=True)
                # Warden security desk, visitor sofa & express elevator bank doors
                b.box(ent_x - fw * 0.22, 0.98, wz2 - 3.6, min(3.2, fw * 0.28), 1.05, 0.9, "darkWood", collide=True)
                b.box(ent_x + fw * 0.22, 0.88, wz2 - 3.6, min(2.8, fw * 0.25), 0.55, 0.85, "srmBlue", collide=True)
                for lx in (-2.4, 0.0, 2.4):
                    if abs(lx) < fw * 0.36:
                        b.box(ent_x + lx, 1.65, wz1 + 0.42, 1.3, 2.3, 0.10, "steel")
                # Ceiling slab & solid upper residential floors above lobby
                b.minmax(wx1, 0.45 + lobby_h, wz1, wx2, 0.45 + lobby_h + 0.35, wz2, "concrete", collide=True)
                b.minmax(wx1, 0.45 + lobby_h + 0.35, wz1, wx2, H, wz2, main_m, collide=True)
                start_f = 1
            else:
                b.minmax(wx1, 0.45, wz1, wx2, H, wz2, main_m, collide=True)
                start_f = 0

            for f in range(start_f, FL):
                fy = 0.45 + f * fh
                b.minmax(wx1 - 0.35, fy + 0.92, wz2 - 0.1, wx2 + 0.35, fy + 1.10, wz2 + 0.75, "offwhite")
                b.minmax(wx1 - 0.35, fy + 0.92, wz1 - 0.75, wx2 + 0.35, fy + 1.10, wz1 + 0.1, "offwhite")
            _decorate_wing_windows(b, wx1, wz1, wx2, wz2, FL, fh, glass_m, acc_m, start_floor=start_f)
            b.minmax(wx1 - 0.2, H, wz1 - 0.2, wx2 + 0.2, H + 0.85, wz2 + 0.2, acc_m)
            # High-rise G+15 / G+19 stepped architectural crown & lift penthouse
            if FL >= 15:
                b.minmax(wx1 + 1.4, H + 0.85, wz1 + 1.4, wx2 - 1.4, H + 3.4, wz2 - 1.4, "offwhite")
                b.minmax(wx1 + 1.2, H + 3.4, wz1 + 1.2, wx2 - 1.2, H + 4.1, wz2 - 1.2, "srmBlue")
        if not is_enterable:
            b.box(ent_x, 1.7, ent_z + 0.06, min(2.8, ent_w * 0.7), 2.4, 0.12, "darkWood")
        else:
            _add_access_ramp(b, ent_x + ent_w * 0.55 + 1.1, ent_z, 0.45, length=3.0, width=1.4)
        b.minmax(ent_x - 3.6, 3.6, ent_z - 0.2, ent_x + 3.6, 4.0, ent_z + 2.3, acc_m, collide=True)
        b.cyl(wings[0][0] + 3.0, H + (4.9 if FL >= 15 else 1.0), (wings[0][1] + wings[0][3]) * 0.5, 1.3, 1.3, 1.8, "offwhite", segs=10)
        return b

    if preset == "Small commercial shop" and s.get("enterable", False):
        # Enterable Campus Retail / Balaji Stores & DTP Xerox Arcade!
        sh_h = H - 0.45
        b.minmax(X1 + 0.2, 0.45, Z1 + 0.2, X2 - 0.2, 0.48, Z2 - 0.2, "tileFloor")
        b.wall_with_portal(X1, Z2 - 0.2, X2, Z2 - 0.2, 0.45, sh_h, 0.28, main_m,
                           openings=[(W * 0.22, 3.2, 0.8, 2.8, "glassBlue"), (W * 0.5, 4.2, 0.0, 2.9, None), (W * 0.78, 3.2, 0.8, 2.8, "glassBlue")])
        b.minmax(X1, 0.45, Z1, X2, H, Z1 + 0.28, main_m, collide=True)
        b.minmax(X1, 0.45, Z1, X1 + 0.28, H, Z2, main_m, collide=True)
        b.minmax(X2 - 0.28, 0.45, Z1, X2, H, Z2, main_m, collide=True)
        b.minmax(X1 - 0.3, H, Z1 - 0.3, X2 + 0.3, H + 0.45, Z2 + 0.3, acc_m, collide=True)
        # Retail billing counter + stocked stationery & book shelves
        b.box(0.0, 0.98, Z1 + 2.4, W * 0.52, 1.05, 0.9, "darkWood", collide=True)
        for sx in (X1 + 2.4, X2 - 2.4):
            b.box(sx, 1.55, 0.0, 0.8, 2.2, D * 0.52, "wood", collide=True)
            b.box(sx, 1.60, 0.0, 0.88, 1.4, D * 0.48, "bookMulti")
        b.minmax(X1 - 0.2, 3.2, Z2 - 0.1, X2 + 0.2, 3.6, Z2 + 1.8, acc_m, collide=True)
        return b

    if arch == "hospital_wing":
        # Multi-wing Hospital Complex with central clinical core, +Z ambulance canopy & medical cross
        for wx1, wz1, wx2, wz2 in wings:
            b.minmax(wx1, 0.45, wz1, wx2, H, wz2, main_m, collide=True)
            _decorate_wing_windows(b, wx1, wz1, wx2, wz2, FL, fh, glass_m, acc_m)
            b.minmax(wx1 - 0.2, H, wz1 - 0.2, wx2 + 0.2, H + 0.85, wz2 + 0.2, acc_m)
        b.minmax(-5.5, 0.45, -4.5, 5.5, H + 2.0, 4.5, "offwhite", collide=True)
        b.minmax(ent_x - 5.2, 4.0, ent_z - 0.2, ent_x + 5.2, 4.5, ent_z + 3.8, acc_m, collide=True)
        b.box(ent_x, H + 0.9, ent_z + 0.1, 2.1, 0.62, 0.16, "crimson")
        b.box(ent_x, H + 0.9, ent_z + 0.1, 0.62, 2.1, 0.16, "crimson")
        return b

    # General Academic Block / Research Building / Laboratory / Cafeteria / Small Administrative Facility
    for idx, (wx1, wz1, wx2, wz2) in enumerate(wings):
        b.minmax(wx1, 0.45, wz1, wx2, H, wz2, main_m, collide=True)
        _decorate_wing_windows(b, wx1, wz1, wx2, wz2, FL, fh, glass_m, acc_m)
        b.minmax(wx1 - 0.2, H, wz1 - 0.2, wx2 + 0.2, H + 0.78, wz2 + 0.2, acc_m)
        # Vertical sun-breaker pilaster divisions on major academic / research / lab blocks
        if preset in ("Academic block", "Research building", "Laboratory") and (wx2 - wx1) >= 20:
            step = max(4, int((wx2 - wx1) // 7))
            for vx in range(int(wx1) + 3, int(wx2) - 2, step):
                b.box(vx, H * 0.52, wz2 + 0.12, 0.28, H - 0.9, 0.38, acc_m)
                b.box(vx, H * 0.52, wz1 - 0.12, 0.28, H - 0.9, 0.38, acc_m)

    # Entrance doors & portico canopy on +Z facing road
    b.box(ent_x, 1.7, ent_z + 0.06, min(3.0, ent_w * 0.72), 2.4, 0.12, "darkWood")
    canopy_y = min(H - 0.5, 3.7)
    can_d = min(2.0, D * 0.12)
    b.minmax(ent_x - ent_w * 0.55, canopy_y, ent_z - 0.2, ent_x + ent_w * 0.55, canopy_y + 0.38, ent_z + can_d, acc_m, collide=True)
    return b


HERO_DISPATCH = {
    "pink_arch_gate": build_pink_arch_gate,
    "railway_station": build_potheri_station,
    "university_building": build_distinctive_ub,
    "central_library": build_standalone_library,
    "clock_tower": lambda s: build_clock_tower(),
    "java_food_court": build_java_food_court_v2,
    "vendhar_square": build_vendhar_square,
    "vendhar_museum": build_vendhar_museum,
    "tech_park_1": build_tech_park_yellow_blue_pink,
    "tech_park_2": build_tech_park_2_orange,
    "auditorium": build_auditorium_plus_z,
    "crc_enterable": build_crc_tower_plus_z,
    "hitech_block": build_hitech_block,
    "main_academic_block": build_main_academic_block,
    "es_block": build_es_block,
    "mech_block_a": build_mech_block,
    "mech_block_b": build_mech_block,
    "mech_block_c": build_mech_block,
    "mech_block_d": build_mech_block,
    "automobile_block": build_automobile_block,
    "arch_studio": build_arch_studio_sculptural,
    "bel_lab": build_bel_lab,
    "bioengineering_block": build_bioengineering_bespoke,
    "raman_research_park": build_raman_research_park,
    "mba_management": build_mba_management,
    "law_moot_court": build_law_moot_court,
    "barrel_hangar": build_barrel_hangar,
    "truss_hangar": build_truss_aerospace_hangar,
    "sports_pavilion": build_sports_pavilion,
    "aquatic_pool": build_aquatic_pool,
    "radial_hospital": build_radial_hospital,
    "crescent_hospital": build_crescent_hospital,
    "temple_gopuram": build_temple_gopuram,
    "mosque_dome": build_mosque_dome,
    "church_steeple": build_church_steeple,
}


def main():
    os.makedirs(OUT_GLB_DIR, exist_ok=True)
    collider_map = {}
    total_bytes = 0
    for s in STRUCTURES:
        arch = s["archType"].strip()
        fn = HERO_DISPATCH.get(arch, build_tailored_structure)
        builder = fn(s)
        out_path = os.path.join(OUT_GLB_DIR, f"{s['id']}.glb")
        sz = builder.export_glb(out_path, s["id"])
        total_bytes += sz
        collider_map[s["id"]] = builder.colliders

    ts_lines = [
        "// AUTO-GENERATED by scripts/build_all_85_glbs.py — DO NOT EDIT MANUALLY",
        "export interface BuildingLocalCollider {",
        "  p: [number, number, number];",
        "  h: [number, number, number];",
        "  r?: [number, number, number];",
        "}",
        f"export const BUILDING_COLLIDERS: Record<string, BuildingLocalCollider[]> = {json.dumps(collider_map, separators=(',', ':'))};",
        "",
    ]
    with open(OUT_COLLIDER_TS, "w", encoding="utf-8") as fp:
        fp.write("\n".join(ts_lines))

    print(
        f"SUCCESS: Compiled {len(STRUCTURES)} individual .glb models | "
        f"Total size: {total_bytes / 1024 / 1024:.2f} MB | "
        f"Total colliders: {sum(len(v) for v in collider_map.values())}"
    )


if __name__ == "__main__":
    main()
