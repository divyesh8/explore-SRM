"""
SRM LIFE Phase 2 — Complete 85-Structure glTF 2.0 (.glb) Architectural Compiler.

Reads `STRUCTURES` from `campus_registry_data.py` and builds an individual,
architecturally distinct binary `.glb` model in `public/models/buildings/<id>.glb`
plus analytical Rapier physics colliders in `src/data/generatedBuildingColliders.ts`
for EVERY SINGLE ONE of the 85 SRM KTR buildings and facilities.
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from campus_registry_data import STRUCTURES, ROOT
from generate_campus_glbs import MATERIALS, MeshBuilder

# Extend PBR material palette with iconic SRM Phase 2 architectural colours!
MATERIALS.update({
    "srmPink":      ((0.85, 0.36, 0.49, 1.0), 0.04, 0.72, (0.0, 0.0, 0.0)),
    "tpYellow":     ((0.91, 0.73, 0.24, 1.0), 0.06, 0.68, (0.0, 0.0, 0.0)),
    "tpOrange":     ((0.87, 0.42, 0.17, 1.0), 0.08, 0.64, (0.0, 0.0, 0.0)),
    "poolWater":    ((0.12, 0.66, 0.84, 1.0), 0.35, 0.12, (0.02, 0.12, 0.18)),
    "hangarBlue":   ((0.24, 0.42, 0.60, 1.0), 0.45, 0.48, (0.0, 0.0, 0.0)),
    "ballast":      ((0.36, 0.35, 0.34, 1.0), 0.05, 0.94, (0.0, 0.0, 0.0)),
    "gopuramGold":  ((0.88, 0.68, 0.26, 1.0), 0.35, 0.45, (0.05, 0.03, 0.0)),
    "domeGreen":    ((0.14, 0.48, 0.32, 1.0), 0.18, 0.52, (0.0, 0.0, 0.0)),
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
# HERO BESPOKE LANDMARK BUILDERS
# ==============================================================================

def build_pink_arch_gate(s):
    """Iconic Pink-and-White SRM Main Arch Gate + University Emblem + Security + Founder Statue."""
    b = MeshBuilder()
    # Spans N-S across Entrance Avenue (z_local = -14 .. +14)
    for side in (-1, 1):
        zi = side * 8.2
        zo = side * 12.6
        # Stepped pink-and-white twin main pillars
        b.box(0, 0.6, zi, 2.8, 1.2, 2.6, "granite", collide=True)
        b.box(0, 4.8, zi, 2.4, 7.6, 2.2, "srmPink", collide=True)
        b.box(0, 4.8, zi, 2.65, 7.0, 1.4, "offwhite")
        b.box(0, 8.85, zi, 2.9, 0.45, 2.6, "offwhite")
        # Pedestrian side archway pillars
        b.box(0, 3.5, zo, 2.0, 7.0, 1.8, "srmPink", collide=True)
        b.box(0, 3.5, zo, 2.2, 6.2, 1.0, "offwhite")
        b.box(0, 5.5, (zi + zo) * 0.5, 1.8, 0.9, 4.4, "srmPink", collide=True)
        b.box(0, 6.05, (zi + zo) * 0.5, 2.0, 0.25, 4.6, "offwhite")

    # Central median pier + Founder Statue pedestal slightly inside gate (+X = +7.5m)
    b.box(0, 0.35, 0, 6.0, 0.7, 1.5, "granite", collide=True)
    b.box(0, 4.4, 0, 1.8, 8.1, 1.15, "offwhite", collide=True)
    # Ceremonial Statue Plinth inside median garden (+9.5m East)
    b.cyl(9.5, 0.65, 0, 1.1, 1.35, 1.3, "redGranite", segs=12, collide=True)
    b.cyl(9.5, 1.85, 0, 0.32, 0.38, 1.2, "gold", segs=10)
    b.cyl(9.5, 2.6, 0, 0.22, 0.22, 0.36, "gold", segs=10)

    # Sweeping Pink-and-White Twin-Arch Fascia & Circular SRM Emblem Crown
    b.box(0, 8.9, 0, 2.6, 1.85, 20.8, "srmPink", collide=True)
    b.box(0, 9.98, 0, 3.0, 0.42, 22.0, "offwhite")
    b.box(0, 7.85, 0, 2.8, 0.3, 20.2, "offwhite")
    # Decorative arched soffits over left & right carriageways
    for zc in (-4.1, 4.1):
        b.box(0, 7.35, zc, 2.1, 0.7, 5.4, "srmPink")
    # Circular SRM Crest Medallion at summit (y = 10.9m)
    b.cyl(0, 10.9, 0, 1.45, 1.45, 0.45, "offwhite", segs=20, rot=(0, 0, math.pi * 0.5))
    b.cyl(0, 10.9, 0, 1.15, 1.15, 0.52, "srmBlue", segs=20, rot=(0, 0, math.pi * 0.5))
    b.cyl(0, 10.9, 0, 0.72, 0.72, 0.58, "gold", segs=16, rot=(0, 0, math.pi * 0.5))

    # Security booth on South-East side
    b.minmax(3.2, 0, 12.0, 7.2, 3.0, 15.6, "offwhite", collide=True)
    b.minmax(3.0, 3.0, 11.8, 7.4, 3.3, 15.8, "srmPink")
    b.box(5.2, 1.65, 11.95, 2.4, 1.2, 0.1, "glassBlue")
    return b


def build_potheri_station(s):
    """Potheri Suburban Railway Station: twin tracks, platforms 1 & 2, canopy & FOB bridge!"""
    b = MeshBuilder()
    # Dual railway tracks along Z (-46 .. +46)
    b.minmax(-5.5, 0.0, -46.0, 5.5, 0.22, 46.0, "ballast")
    for tx in (-2.6, 2.6):
        for rail_off in (-0.72, 0.72):
            b.box(tx + rail_off, 0.30, 0.0, 0.12, 0.14, 92.0, "steel")
        for sz in range(-44, 45, 2):
            b.box(tx, 0.23, sz, 2.1, 0.08, 0.32, "concrete")

    # West & East Raised EMU Platforms (East platform faces GST Road & SRM Arch Gate!)
    for px in (-8.4, 8.4):
        b.minmax(px - 2.6, 0.0, -42.0, px + 2.6, 0.95, 42.0, "concrete", collide=True)
        b.minmax(px - 2.55, 0.95, -42.0, px + 2.55, 1.0, 42.0, "gold")
        # Pitched railway platform shelter roof
        for col_z in range(-32, 36, 11):
            b.cyl(px, 2.7, col_z, 0.12, 0.14, 3.5, "darkSteel", collide=True)
        b.box(px, 4.55, 0.0, 5.6, 0.16, 72.0, "srmBlue", rot=(0, 0, 0.12 if px > 0 else -0.12))

    # Station Ticket Office on East Platform + Climbable Access Stairs from GST Road
    b.stairs(12.6, 0.0, 0.0, 0.95, 1.6, 5, 6.0, "-x", mat="concrete")
    b.minmax(6.4, 0.95, -18.0, 10.8, 3.9, -8.0, "cream", collide=True)
    b.box(10.85, 2.3, -13.0, 0.08, 1.2, 4.5, "glassDark")

    # Elevated Pedestrian Foot-Overbridge (FOB) Truss spanning across the tracks!
    for fz in (-5.5, -1.5):
        b.cyl(-8.4, 3.8, fz, 0.22, 0.24, 5.8, "steel", collide=True)
        b.cyl(8.4, 3.8, fz, 0.22, 0.24, 5.8, "steel", collide=True)
    b.minmax(-9.5, 6.4, -6.2, 9.5, 6.75, -0.8, "concrete")
    b.minmax(-9.5, 6.75, -6.2, 9.5, 8.9, -6.0, "steel")
    b.minmax(-9.5, 6.75, -1.0, 9.5, 8.9, -0.8, "steel")
    b.minmax(-9.7, 8.9, -6.4, 9.7, 9.15, -0.6, "srmBlue")
    return b


def build_distinctive_ub(s):
    """
    University Administrative Building (G+15 = 16 levels, 58.5m tall).
    Non-rectangular stepped H/Chevron multi-wing tower:
      - Angled/stepped East & West 15-storey wings + recessed glazed central atrium tower + semicircular North apse!
      - Enterable Ground Floor Central Atrium + Enterable Ground Floor UB Canteen (West Wing)
      - Elevator Lobby with 5th & 8th Floor Food Outlets directory!
    """
    b = MeshBuilder()
    G_Y = 0.50
    POD_H = 7.4
    # Stepped podium plinth
    b.minmax(-35.0, 0.0, -19.0, 35.0, G_Y, 19.0, "granite", collide=True)
    b.minmax(-34.5, G_Y, -18.5, 34.5, G_Y + 0.03, 18.5, "tileFloor")
    # South & North Entrance Steps
    b.stairs(0.0, 21.8, 0.0, G_Y, 2.8, 4, 11.0, "-z", mat="granite")
    b.stairs(0.0, -21.8, 0.0, G_Y, 2.8, 4, 9.0, "+z", mat="granite")

    # Grand Semicircular/Colonnaded South Portico Canopy
    for px in (-6.8, -2.4, 2.4, 6.8):
        b.cyl(px, 4.1, 22.2, 0.36, 0.42, 8.2, "offwhite", segs=12, collide=True)
    b.minmax(-8.8, 8.0, 18.6, 8.8, 8.6, 23.4, "offwhite", collide=True)
    b.minmax(-9.0, 8.6, 18.5, 9.0, 9.2, 23.6, "srmBlue")

    # Ground Podium Walls (open entrance South at x=-4..+4 and North at x=-3.5..+3.5)
    b.wall_with_portal(-35, 18.8, 35, 18.8, G_Y, POD_H, 0.36, "cream",
                       openings=[(12, 14, 1.0, 5.8, "glassBlue"), (35, 8.2, 0.0, 4.2, None), (58, 14, 1.0, 5.8, "glassBlue")])
    b.wall_with_portal(-35, -18.8, 35, -18.8, G_Y, POD_H, 0.36, "cream",
                       openings=[(12, 14, 1.0, 5.8, "glassBlue"), (35, 7.2, 0.0, 4.0, None), (58, 14, 1.0, 5.8, "glassBlue")])
    b.wall_with_portal(-34.8, -19, -34.8, 19, G_Y, POD_H, 0.36, "cream",
                       openings=[(10, 12, 1.0, 5.8, "glassBlue"), (28, 12, 1.0, 5.8, "glassBlue")])
    b.wall_with_portal(34.8, -19, 34.8, 19, G_Y, POD_H, 0.36, "cream",
                       openings=[(10, 12, 1.0, 5.8, "glassBlue"), (28, 12, 1.0, 5.8, "glassBlue")])

    # Walkable Ground Floor UB Canteen in West Wing (x: -34..-11, entered via wide portal at x = -11)
    b.wall_with_portal(-11.0, -18.5, -11.0, 18.5, G_Y, POD_H, 0.28, "offwhite",
                       openings=[(9, 8, 1.0, 4.5, "glassBlue"), (19, 6.4, 0.0, 3.5, None), (29, 8, 1.0, 4.5, "glassBlue")])
    # UB Ground Floor Canteen food counter + dining tables!
    b.box(-31.5, G_Y + 0.56, 0.0, 1.3, 1.12, 14.0, "terracotta", collide=True)
    b.box(-31.5, G_Y + 1.15, 0.0, 1.5, 0.07, 14.3, "granite")
    for tx in (-24.5, -18.0):
        for tz in (-9.0, 0.0, 9.0):
            b.box(tx, G_Y + 0.76, tz, 2.4, 0.07, 1.1, "wood", collide=True)
            b.box(tx, G_Y + 0.45, tz - 0.85, 2.1, 0.05, 0.35, "srmBlue", collide=True)
            b.box(tx, G_Y + 0.45, tz + 0.85, 2.1, 0.05, 0.35, "srmBlue", collide=True)

    # East Administrative Wing Divider & Atrium Elevator Bank (with 5F & 8F Canteen access!)
    b.wall_with_portal(11.0, -18.5, 11.0, 18.5, G_Y, POD_H, 0.28, "offwhite",
                       openings=[(11, 10, 1.1, 4.5, "glassBlue"), (27, 10, 1.1, 4.5, "glassBlue")])
    b.box(0.0, G_Y + 0.56, 4.5, 4.8, 1.12, 1.4, "darkWood", collide=True)
    b.minmax(-7.5, G_Y, -9.5, 7.5, G_Y + 4.4, -7.2, "granite", collide=True)
    for ex in (-4.8, -1.6, 1.6, 4.8):
        b.box(ex, G_Y + 1.25, -7.15, 1.4, 2.5, 0.06, "steel")
        b.box(ex, G_Y + 1.25, -9.55, 1.4, 2.5, 0.06, "steel")

    # Podium Ceiling Slab (leaving Central Atrium Skylight Void open!)
    b.minmax(-35.0, 7.9, -19.0, -11.0, 8.3, 19.0, "concrete", collide=True)
    b.minmax(11.0, 7.9, -19.0, 35.0, 8.3, 19.0, "concrete", collide=True)
    b.minmax(-11.0, 7.9, -19.0, 11.0, 8.3, -7.0, "concrete", collide=True)

    # NON-RECTANGULAR STEPPED G+15 UPPER TOWER MASSING (14 upper storeys = 16 total levels, 58.5m!)
    y0 = 8.3
    fh = 3.45
    top_y = y0 + 14 * fh
    # Recessed Central Spine + Semicircular Cylindrical North Core + Stepped Forward/Back Twin Wings!
    b.minmax(-12.0, y0, -13.0, 12.0, top_y + 2.5, 9.0, "offwhite")
    b.cyl(0.0, y0 + 7 * fh + 1.2, -13.5, 8.5, 8.5, 14 * fh + 2.4, "glassBlue", segs=16)
    # West Stepped Wing (front projection + stepped outer setback)
    b.minmax(-25.5, y0, -17.5, -11.5, top_y, 17.5, "cream")
    b.minmax(-34.2, y0, -12.5, -25.5, top_y - 3 * fh, 12.5, "sand")
    # East Stepped Wing
    b.minmax(11.5, y0, -17.5, 25.5, top_y, 17.5, "cream")
    b.minmax(25.5, y0, -12.5, 34.2, top_y - 3 * fh, 12.5, "sand")
    # Central Structural Glass Curtain Wall
    b.box(0.0, y0 + 7 * fh, 9.15, 19.0, 13.5 * fh, 0.25, "glassBlue")

    for f in range(14):
        fy = y0 + f * fh
        # Highlight 5th & 8th Floor Food Concourse Terraces with glazed balcony bands!
        band_mat = "srmPink" if f in (3, 6) else "offwhite"
        b.minmax(-26.0, fy + 2.5, -18.0, -11.2, fy + 2.75, 18.0, band_mat)
        b.minmax(11.2, fy + 2.5, -18.0, 26.0, fy + 2.75, 18.0, band_mat)
        b.box(-18.5, fy + 1.55, 17.56, 12.0, 1.4, 0.14, "glassBlue")
        b.box(18.5, fy + 1.55, 17.56, 12.0, 1.4, 0.14, "glassBlue")
        b.box(-18.5, fy + 1.55, -17.56, 12.0, 1.4, 0.14, "glassBlue")
        b.box(18.5, fy + 1.55, -17.56, 12.0, 1.4, 0.14, "glassBlue")
        if f < 11:
            b.minmax(-34.6, fy + 2.5, -12.9, -25.5, fy + 2.72, 12.9, "offwhite")
            b.minmax(25.5, fy + 2.5, -12.9, 34.6, fy + 2.72, 12.9, "offwhite")
            b.box(-34.25, fy + 1.55, 0.0, 0.14, 1.4, 21.0, "glassBlue")
            b.box(34.25, fy + 1.55, 0.0, 0.14, 1.4, 21.0, "glassBlue")

    b.minmax(-26.2, top_y, -18.0, 26.2, top_y + 1.3, 18.0, "srmBlue")
    b.minmax(-12.5, top_y + 2.5, -13.5, 12.5, top_y + 4.2, 9.5, "srmBlue")
    b.box(0.0, top_y + 3.35, 9.6, 14.0, 1.0, 0.2, "gold")
    return b


def build_standalone_library(s):
    """Separate Recognizable G+3 SRM Central Library Structure with Enterable Reading Hall & Bookshelves!"""
    b = MeshBuilder()
    W, D = s["width"], s["depth"]  # 32 x 26
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    G_Y = 0.45
    GH = 4.6

    b.minmax(X1, 0.0, Z1, X2, G_Y, Z2, "granite", collide=True)
    b.minmax(X1 + 0.3, G_Y, Z1 + 0.3, X2 - 0.3, G_Y + 0.03, Z2 - 0.3, "tileFloor")
    # South Entrance Steps & Cantilevered Glass-and-Blue Library Canopy
    b.stairs(0.0, Z2 + 2.4, 0.0, G_Y, 2.4, 3, 8.0, "-z", mat="granite")
    b.minmax(-6.5, 4.4, Z2 - 0.2, 6.5, 4.9, Z2 + 3.6, "srmBlue", collide=True)
    b.cyl(-5.4, 2.2, Z2 + 2.9, 0.26, 0.30, 4.4, "offwhite", collide=True)
    b.cyl(5.4, 2.2, Z2 + 2.9, 0.26, 0.30, 4.4, "offwhite", collide=True)

    # Walkable Ground Reading Room Walls
    b.wall_with_portal(X1, Z2 - 0.2, X2, Z2 - 0.2, G_Y, GH, 0.32, "offwhite",
                       openings=[(6.5, 8.0, 0.9, 3.8, "glassCyan"), (16.0, 6.0, 0.0, 3.4, None), (25.5, 8.0, 0.9, 3.8, "glassCyan")])
    b.wall_with_portal(X1, Z1 + 0.2, X2, Z1 + 0.2, G_Y, GH, 0.32, "offwhite",
                       openings=[(8, 10, 0.9, 3.8, "glassCyan"), (24, 10, 0.9, 3.8, "glassCyan")])
    b.wall_with_portal(X1 + 0.2, Z1, X1 + 0.2, Z2, G_Y, GH, 0.32, "offwhite",
                       openings=[(7, 8, 0.9, 3.8, "glassCyan"), (19, 8, 0.9, 3.8, "glassCyan")])
    b.wall_with_portal(X2 - 0.2, Z1, X2 - 0.2, Z2, G_Y, GH, 0.32, "offwhite",
                       openings=[(7, 8, 0.9, 3.8, "glassCyan"), (19, 8, 0.9, 3.8, "glassCyan")])

    # Interior RFID Gates, Circulation Desk, 8 Tall Book Stacks & Reading Tables!
    for gx in (-1.8, -0.6, 0.6, 1.8):
        b.box(gx, G_Y + 0.55, Z2 - 2.4, 0.1, 1.1, 0.9, "acpSilver", collide=True)
    b.box(-7.5, G_Y + 0.55, Z2 - 4.2, 4.2, 1.1, 1.1, "darkWood", collide=True)
    for sx in (-11.5, -7.2, -2.8, 2.8, 7.2, 11.5):
        b.box(sx, G_Y + 1.25, -5.5, 0.78, 2.5, 6.2, "darkWood", collide=True)
        for sy in (0.55, 1.05, 1.55, 2.05):
            b.box(sx, G_Y + sy, -5.5, 0.84, 0.34, 5.9, "bookMulti")
    for tx in (6.5, 11.5):
        for tz in (3.0, 7.5):
            b.box(tx, G_Y + 0.76, tz, 3.6, 0.08, 1.4, "wood", collide=True)
            b.box(tx, G_Y + 0.45, tz - 0.9, 3.2, 0.05, 0.35, "srmBlue", collide=True)

    # Upper 3 Cantilevered Glazed Reading Floors (G+3 -> y = 5.05 .. 16.5m) with vertical sun-breaker louvres
    b.minmax(X1 - 0.8, 5.05, Z1 - 0.8, X2 + 0.8, 5.45, Z2 + 0.8, "concrete", collide=True)
    b.minmax(X1 - 0.6, 5.45, Z1 - 0.6, X2 + 0.6, 16.2, Z2 + 0.6, "offwhite")
    b.box(0.0, 10.8, Z2 + 0.66, W - 2.0, 9.6, 0.16, "glassCyan")
    b.box(0.0, 10.8, Z1 - 0.66, W - 2.0, 9.6, 0.16, "glassCyan")
    b.box(X1 - 0.66, 10.8, 0.0, 0.16, 9.6, D - 2.0, "glassCyan")
    b.box(X2 + 0.66, 10.8, 0.0, 0.16, 9.6, D - 2.0, "glassCyan")
    for lx in range(int(X1) + 2, int(X2), 3):
        b.box(lx, 10.8, Z2 + 0.9, 0.24, 10.2, 0.55, "srmBlue")
        b.box(lx, 10.8, Z1 - 0.9, 0.24, 10.2, 0.55, "srmBlue")
    b.minmax(X1 - 0.9, 16.2, Z1 - 0.9, X2 + 0.9, 17.0, Z2 + 0.9, "srmBlue")
    return b


def build_java_food_court_v2(s):
    """Java Green Food Court: Open-air multi-stall food street (10 individual stalls + dining courtyard!)."""
    b = MeshBuilder()
    W, D = s["width"], s["depth"]  # 36 x 24
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    FY = 0.25
    b.minmax(X1, 0.0, Z1, X2, FY, Z2, "granite", collide=True)
    b.minmax(X1 + 0.2, FY, Z1 + 0.2, X2 - 0.2, FY + 0.03, Z2 - 0.2, "redTile")
    b.stairs(0.0, Z2 + 1.4, 0.0, FY, 1.4, 2, 10.0, "-z", mat="granite")
    b.stairs(X1 - 1.4, 0.0, 0.0, FY, 1.4, 2, 8.0, "+x", mat="granite")

    # Twin-Bay Forest-Green Tropical Trussed Roofs + Central Open Sky Courtyard
    for cx in (-16.5, -5.5, 5.5, 16.5):
        for cz in (-11.2, 0.0, 11.2):
            b.cyl(cx, FY + 2.3, cz, 0.14, 0.16, 4.6, "darkSteel", collide=True)
    for rz in (-6.0, 6.0):
        b.box(0.0, FY + 5.0, rz - 2.8, W + 2.0, 0.14, 6.2, "javaGreen", rot=(0.18, 0, 0))
        b.box(0.0, FY + 5.0, rz + 2.8, W + 2.0, 0.14, 6.2, "javaGreen", rot=(-0.18, 0, 0))

    # 10 Distinct Individual Food Stall Booths (6 along North row, 2 along West, 2 along East!)
    stall_mats = ["terracotta", "javaGreen", "tpYellow", "srmPink", "srmBlue", "tpOrange"]
    b.minmax(X1 + 0.3, FY, Z1 + 0.2, X2 - 0.3, FY + 4.0, Z1 + 2.2, "cream", collide=True)
    for i, sx in enumerate((-14.0, -8.4, -2.8, 2.8, 8.4, 14.0)):
        m = stall_mats[i % len(stall_mats)]
        b.box(sx, FY + 0.55, Z1 + 3.4, 4.8, 1.1, 0.9, m, collide=True)
        b.box(sx, FY + 1.13, Z1 + 3.4, 5.0, 0.06, 1.05, "granite")
        b.box(sx, FY + 3.1, Z1 + 2.3, 4.6, 0.72, 0.12, m)
    for i, sz in enumerate((-3.2, 3.2)):
        b.box(X1 + 1.8, FY + 0.55, sz, 0.9, 1.1, 4.8, stall_mats[(i + 2) % 6], collide=True)
        b.box(X2 - 1.8, FY + 0.55, sz, 0.9, 1.1, 4.8, stall_mats[(i + 4) % 6], collide=True)

    # Central Student Dining Tables & Benches
    for tx in (-9.5, -3.2, 3.2, 9.5):
        for tz in (-1.5, 4.2, 8.8):
            b.box(tx, FY + 0.76, tz, 2.2, 0.07, 0.95, "wood", collide=True)
            b.cyl(tx, FY + 0.38, tz, 0.08, 0.1, 0.74, "darkSteel")
            b.box(tx, FY + 0.44, tz - 0.78, 1.9, 0.05, 0.32, "javaGreen", collide=True)
    return b


def build_vendhar_square(s):
    """Vendhar Square — Separate Open Courtyard Food & Student Hangout Plaza (distinct from Java!)."""
    b = MeshBuilder()
    W, D = s["width"], s["depth"]  # 36 x 26
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    b.minmax(X1, 0.0, Z1, X2, 0.22, Z2, "redGranite", collide=True)
    b.minmax(X1 + 0.4, 0.22, Z1 + 0.4, X2 - 0.4, 0.25, Z2 - 0.4, "tileFloor")
    b.stairs(0.0, Z2 + 1.2, 0.0, 0.22, 1.2, 2, 12.0, "-z", mat="granite")

    # U-shaped Contemporary Brick & Cream Food Kiosk Pavilions framing an Open Hangout Courtyard!
    b.minmax(X1 + 0.5, 0.22, Z1 + 0.5, X2 - 0.5, 4.2, Z1 + 5.0, "cream", collide=True)
    b.minmax(X1 + 0.3, 4.2, Z1 + 0.3, X2 - 0.3, 4.7, Z1 + 5.6, "srmPink")
    for kx, mat in ((-11.0, "tpOrange"), (-3.6, "srmBlue"), (3.6, "terracotta"), (11.0, "javaGreen")):
        b.box(kx, 0.78, Z1 + 5.8, 5.4, 1.1, 0.9, mat, collide=True)
        b.box(kx, 3.2, Z1 + 5.1, 5.2, 0.8, 0.12, mat)

    # Central Timber Shade Pergola & Umbrella Hangout Tables
    for px in (-8.0, 0.0, 8.0):
        b.cyl(px, 2.2, 2.5, 0.14, 0.14, 3.9, "darkWood", collide=True)
        b.cyl(px, 3.95, 2.5, 2.4, 2.6, 0.45, "srmPink", segs=8)
        b.cyl(px, 0.98, 2.5, 1.15, 1.15, 0.07, "wood", collide=True)
    return b


def build_tech_park_yellow_blue_pink(s):
    """
    SRM Tech Park (G+15 = 16 storeys, 59m tall, 64m x 40m).
    Distinctive YELLOW-AND-BLUE tower with PINK ARCHITECTURAL BANDS + Enterable Skylit Central Atrium!
    """
    b = MeshBuilder()
    W, D = s["width"], s["depth"]  # 64 x 40
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    G_Y = 0.48
    POD_H = 6.6

    b.minmax(X1, 0.0, Z1, X2, G_Y, Z2, "granite", collide=True)
    b.minmax(X1 + 0.35, G_Y, Z1 + 0.35, X2 - 0.35, G_Y + 0.03, Z2 - 0.35, "tileFloor")
    b.stairs(0.0, Z2 + 2.6, 0.0, G_Y, 2.6, 4, 10.0, "-z", mat="granite")

    # Signature Pink & Yellow Entrance Portico Canopy
    for cx in (-6.0, 6.0):
        b.cyl(cx, 4.4, Z2 + 3.8, 0.30, 0.35, 8.8, "offwhite", collide=True)
    b.minmax(-9.5, 8.6, Z2 - 0.2, 9.5, 9.3, Z2 + 4.8, "srmPink", collide=True)

    # Enterable Ground Atrium & East Computing Lab Walls
    b.wall_with_portal(X1, Z2 - 0.2, X2, Z2 - 0.2, G_Y, POD_H, 0.35, "tpYellow",
                       openings=[(10, 12, 0.9, 5.4, "glassBlue"), (32, 8.0, 0.0, 4.2, None), (54, 12, 0.9, 5.4, "glassBlue")])
    b.wall_with_portal(X1, Z1 + 0.2, X2, Z1 + 0.2, G_Y, POD_H, 0.35, "tpYellow",
                       openings=[(12, 16, 0.9, 5.4, "glassBlue"), (32, 12, 0.9, 5.4, "glassCyan"), (52, 16, 0.9, 5.4, "glassBlue")])
    b.wall_with_portal(X1 + 0.2, Z1, X1 + 0.2, Z2, G_Y, POD_H, 0.35, "tpYellow",
                       openings=[(10, 14, 0.9, 5.4, "glassBlue"), (30, 14, 0.9, 5.4, "glassBlue")])
    b.wall_with_portal(X2 - 0.2, Z1, X2 - 0.2, Z2, G_Y, POD_H, 0.35, "tpYellow",
                       openings=[(10, 14, 0.9, 5.4, "glassBlue"), (30, 14, 0.9, 5.4, "glassBlue")])

    # Atrium interior partitions + CSE/AI Workstation Lab (East Wing)
    b.wall_with_portal(-10.5, Z1 + 0.4, -10.5, Z2 - 0.4, G_Y, POD_H, 0.26, "offwhite",
                       openings=[(12, 10, 1.0, 4.4, "glassBlue"), (28, 10, 1.0, 4.4, "glassBlue")])
    b.wall_with_portal(10.5, Z1 + 0.4, 10.5, Z2 - 0.4, G_Y, POD_H, 0.26, "offwhite",
                       openings=[(10, 8, 1.0, 4.4, "glassBlue"), (22, 5.2, 0.0, 3.4, None), (33, 8, 1.0, 4.4, "glassBlue")])
    b.cyl(0.0, G_Y + 0.32, 1.5, 2.4, 2.6, 0.64, "granite", segs=16, collide=True)
    for rx in (17.0, 24.0):
        for rz in (-9.0, 6.0):
            b.box(rx, G_Y + 0.76, rz, 1.3, 0.07, 4.4, "offwhite", collide=True)
            b.box(rx, G_Y + 1.08, rz, 0.08, 0.35, 3.2, "glowScreen")

    b.minmax(X1, 7.08, Z1, -10.5, 7.45, Z2, "concrete", collide=True)
    b.minmax(10.5, 7.08, Z1, X2, 7.45, Z2, "concrete", collide=True)
    b.minmax(-10.5, 7.08, Z1, 10.5, 7.45, -13.0, "concrete", collide=True)

    # Upper G+15 Twin Yellow-and-Blue Slabs with Signature Pink Architectural Bands!
    y0 = 7.45
    fh = 3.55
    for side in (-1, 1):
        wx1 = 10.5 if side > 0 else X1 + 0.4
        wx2 = X2 - 0.4 if side > 0 else -10.5
        cx = (wx1 + wx2) * 0.5
        b.minmax(wx1, y0, Z1 + 0.4, wx2, y0 + 14 * fh, Z2 - 0.4, "tpYellow")
        # Deep blue structural curtain-wall bays flanked by yellow pilasters
        b.box(cx, y0 + 7 * fh, Z2 - 0.32, 15.6, 13.6 * fh, 0.22, "glassBlue")
        b.box(cx, y0 + 7 * fh, Z1 + 0.32, 15.6, 13.6 * fh, 0.22, "glassBlue")
        b.box(side * (W * 0.5 - 0.32), y0 + 7 * fh, 0.0, 0.22, 13.6 * fh, D - 6.0, "glassBlue")

    for f in range(14):
        fy = y0 + f * fh
        # Distinctive Pink Architectural Horizontal Bands every 3rd level + crown!
        band_mat = "srmPink" if (f % 3 == 0 or f == 13) else "offwhite"
        b.minmax(X1 - 0.25, fy + 3.15, Z1 - 0.25, -10.2, fy + 3.5, Z2 + 0.25, band_mat)
        b.minmax(10.2, fy + 3.15, Z1 - 0.25, X2 + 0.25, fy + 3.5, Z2 + 0.25, band_mat)
        if f % 3 == 1:
            b.minmax(-10.5, fy, -3.5, 10.5, fy + 0.45, 4.5, "srmPink")
            b.minmax(-10.5, fy + 0.45, 4.3, 10.5, fy + 1.4, 4.5, "glassCyan")

    top_y = y0 + 14 * fh
    b.minmax(X1 - 0.4, top_y, Z1 - 0.4, X2 + 0.4, top_y + 1.6, Z1 + 7.0, "srmPink")
    b.minmax(X1 - 0.4, top_y, Z1 - 0.4, -10.2, top_y + 1.6, Z2 + 0.4, "srmPink")
    b.minmax(10.2, top_y, Z1 - 0.4, X2 + 0.4, top_y + 1.6, Z2 + 0.4, "srmPink")
    b.minmax(-10.2, top_y + 0.6, Z1 + 7.0, 10.2, top_y + 0.85, Z2 - 0.5, "glassCyan")
    return b


def build_tech_park_2_orange(s):
    """Tech Park 2 (G+15): Separate Distinctive ORANGE Tower beside Tech Park 1!"""
    b = MeshBuilder()
    W, D, H = s["width"], s["depth"], s["height"]  # 52 x 38 x 58.5
    b.minmax(-W * 0.5, 0.0, -D * 0.5, W * 0.5, 0.5, D * 0.5, "acpDark", collide=True)
    b.minmax(-W * 0.5 + 0.4, 0.5, -D * 0.5 + 0.4, W * 0.5 - 0.4, H - 1.8, D * 0.5 - 0.4, "tpOrange", collide=True)
    # Recessed stepped glass atrium notch on front & rear faces giving TP2 its own unmistakable silhouette
    b.box(0.0, H * 0.5, D * 0.5 - 0.25, 14.0, H - 4.0, 0.4, "glassCyan")
    b.box(0.0, H * 0.5, -D * 0.5 + 0.25, 14.0, H - 4.0, 0.4, "glassCyan")
    for f in range(16):
        fy = 0.5 + f * 3.52
        b.minmax(-W * 0.5 - 0.15, fy + 2.9, -D * 0.5 - 0.15, W * 0.5 + 0.15, fy + 3.22, D * 0.5 + 0.15, "offwhite")
        for wx in (-17.5, 17.5):
            b.box(wx, fy + 1.6, D * 0.5 - 0.3, 13.5, 1.45, 0.16, "glassBlue")
            b.box(wx, fy + 1.6, -D * 0.5 + 0.3, 13.5, 1.45, 0.16, "glassBlue")
        b.box(-W * 0.5 + 0.3, fy + 1.6, 0.0, 0.16, 1.45, D - 6.0, "glassBlue")
        b.box(W * 0.5 - 0.3, fy + 1.6, 0.0, 0.16, 1.45, D - 6.0, "glassBlue")
    b.stairs(0.0, D * 0.5 + 2.4, 0.0, 0.5, 2.4, 3, 9.0, "-z", mat="granite")
    b.minmax(-8.5, 5.0, D * 0.5 - 0.2, 8.5, 5.5, D * 0.5 + 4.2, "tpOrange", collide=True)
    b.minmax(-W * 0.5 - 0.3, H - 1.8, -D * 0.5 - 0.3, W * 0.5 + 0.3, H, D * 0.5 + 0.3, "tpOrange")
    return b


def build_barrel_hangar(s):
    """Mechanical Hangar / Indoor Arena: Wide-span curved barrel-vault industrial workshop!"""
    b = MeshBuilder()
    W, D, H = s["width"], s["depth"], s["height"]
    main_m, acc_m, base_m, glass_m = PALETTES[s["palette"]]
    b.minmax(-W * 0.5, 0.0, -D * 0.5, W * 0.5, 0.28, D * 0.5, "concrete", collide=True)

    if s["enterable"]:
        # Walkable high-bay engineering hangar with heavy machine tools inside!
        wall_h = H * 0.58
        b.wall_with_portal(-W * 0.5, -D * 0.5 + 0.2, W * 0.5, -D * 0.5 + 0.2, 0.28, wall_h, 0.32, main_m,
                           openings=[(W * 0.5, 9.0, 0.0, wall_h - 0.6, None)])  # Open North Hangar Bay!
        b.minmax(-W * 0.5, 0.28, D * 0.5 - 0.35, W * 0.5, wall_h + 0.28, D * 0.5, main_m, collide=True)
        b.minmax(-W * 0.5, 0.28, -D * 0.5, -W * 0.5 + 0.35, wall_h + 0.28, D * 0.5, main_m, collide=True)
        b.minmax(W * 0.5 - 0.35, 0.28, -D * 0.5, W * 0.5, wall_h + 0.28, D * 0.5, main_m, collide=True)
        # Interior CNC / Hydraulic Lathe Machinery & Overhead Gantry Crane Beam
        b.box(0.0, wall_h - 0.3, 0.0, W - 1.2, 0.4, 0.5, "gold")
        for mx in (-9.0, 0.0, 9.0):
            b.box(mx, 1.1, 3.5, 3.4, 1.6, 2.2, "acpSilver", collide=True)
            b.box(mx, 1.5, 3.5, 1.2, 1.1, 2.35, "srmBlue")
    else:
        wall_h = H * 0.58
        b.minmax(-W * 0.5, 0.28, -D * 0.5, W * 0.5, wall_h, D * 0.5, main_m, collide=True)

    # Clerestory glazing strips + Segmented Curved Barrel-Vault Steel Roof
    b.box(0.0, wall_h * 0.72, -D * 0.5 - 0.05, W - 12.0, 1.3, 0.12, glass_m)
    b.box(0.0, wall_h * 0.72, D * 0.5 + 0.05, W - 4.0, 1.3, 0.12, glass_m)
    segs = 9
    arch_r = W * 0.52
    for i in range(segs):
        a0 = -0.95 + (i / segs) * 1.9
        a1 = -0.95 + ((i + 1) / segs) * 1.9
        am = (a0 + a1) * 0.5
        seg_w = 2.0 * arch_r * math.sin((a1 - a0) * 0.5) + 0.25
        cx = math.sin(am) * arch_r
        cy = wall_h + (math.cos(am) - math.cos(0.95)) * arch_r * 0.55
        b.box(cx, cy, 0.0, seg_w, 0.22, D + 1.0, acc_m, rot=(0, 0, -am * 0.58))
    return b


def build_truss_aerospace_hangar(s):
    """Aerospace Engineering Hangar: Wide-span pitched steel-truss hangar with Trainer Aircraft inside!"""
    b = MeshBuilder()
    W, D, H = s["width"], s["depth"], s["height"]  # 36 x 22 x 12.2
    wall_h = 7.2
    b.minmax(-W * 0.5, 0.0, -D * 0.5, W * 0.5, 0.28, D * 0.5, "concrete", collide=True)
    # Wide-span sliding aircraft doors open on North (-Z) side!
    b.wall_with_portal(-W * 0.5, -D * 0.5 + 0.25, W * 0.5, -D * 0.5 + 0.25, 0.28, wall_h, 0.35, "acpSilver",
                       openings=[(W * 0.5, 15.0, 0.0, 5.8, None)])
    # Stacked steel sliding hangar door leaves parked on left & right jambs
    b.box(-11.0, 3.1, -D * 0.5 - 0.1, 5.2, 5.7, 0.25, "srmBlue")
    b.box(11.0, 3.1, -D * 0.5 - 0.1, 5.2, 5.7, 0.25, "srmBlue")
    b.minmax(-W * 0.5, 0.28, D * 0.5 - 0.35, W * 0.5, wall_h + 0.28, D * 0.5, "acpSilver", collide=True)
    b.minmax(-W * 0.5, 0.28, -D * 0.5, -W * 0.5 + 0.35, wall_h + 0.28, D * 0.5, "acpSilver", collide=True)
    b.minmax(W * 0.5 - 0.35, 0.28, -D * 0.5, W * 0.5, wall_h + 0.28, D * 0.5, "acpSilver", collide=True)

    # Pitched Wide-Span Steel Truss Roof
    slope = 0.22
    b.box(-W * 0.25, wall_h + 2.1, 0.0, W * 0.54, 0.24, D + 1.2, "srmBlue", rot=(0, 0, slope))
    b.box(W * 0.25, wall_h + 2.1, 0.0, W * 0.54, 0.24, D + 1.2, "srmBlue", rot=(0, 0, -slope))
    for tz in (-7.0, 0.0, 7.0):
        b.box(0.0, wall_h + 0.2, tz, W - 0.8, 0.28, 0.25, "steel")

    # 3D Trainer Jet / Research Aircraft parked inside the Aerospace Hangar!
    b.cyl(0.0, 1.85, 1.5, 0.65, 0.72, 9.2, "offwhite", segs=12, rot=(math.pi * 0.5, 0, 0), collide=True)
    b.cyl(0.0, 1.85, -3.7, 0.08, 0.65, 1.4, "crimson", segs=12, rot=(-math.pi * 0.5, 0, 0))
    b.box(0.0, 2.35, -1.2, 0.85, 0.52, 2.2, "glassCyan")
    b.box(0.0, 1.85, 1.2, 11.4, 0.14, 2.1, "offwhite", collide=True)  # Main wings!
    b.box(0.0, 1.86, 1.2, 11.5, 0.12, 0.45, "crimson")
    b.box(0.0, 2.95, 5.4, 0.14, 1.8, 1.5, "srmBlue")  # Vertical tail fin!
    b.box(0.0, 2.05, 5.5, 3.8, 0.12, 1.1, "offwhite")  # Horizontal stabilizer
    return b


def build_aquatic_pool(s):
    """SRM Aquatic Complex: Sunken shimmering 8-lane Olympic pool, lane ropes, starting blocks & spectator canopy!"""
    b = MeshBuilder()
    W, D = s["width"], s["depth"]  # 36 x 24
    # Perimeter tiled pool deck
    b.minmax(-W * 0.5, 0.0, -D * 0.5, W * 0.5, 0.35, -D * 0.5 + 4.0, "tileFloor", collide=True)
    b.minmax(-W * 0.5, 0.0, D * 0.5 - 3.5, W * 0.5, 0.35, D * 0.5, "tileFloor", collide=True)
    b.minmax(-W * 0.5, 0.0, -D * 0.5, -W * 0.5 + 4.0, 0.35, D * 0.5, "tileFloor", collide=True)
    b.minmax(W * 0.5 - 4.0, 0.0, -D * 0.5, W * 0.5, 0.35, D * 0.5, "tileFloor", collide=True)
    # Shimmering Cyan Swimming Pool Basin (blocked from walking across water)
    b.minmax(-W * 0.5 + 4.0, 0.0, -D * 0.5 + 4.0, W * 0.5 - 4.0, 0.24, D * 0.5 - 3.5, "poolWater")
    b.add_collider(0.0, 1.0, 0.25, W * 0.5 - 4.1, 1.0, D * 0.5 - 3.8)
    # Floating lane ropes & diving starting blocks
    for lz in range(-6, 8, 2):
        b.box(0.0, 0.27, lz, W - 8.4, 0.05, 0.08, "gold" if lz == 0 else "offwhite")
        b.box(-W * 0.5 + 3.5, 0.58, lz, 0.65, 0.45, 0.55, "srmBlue")
    # North Locker Pavilion & Spectator Shade Canopy
    b.minmax(-W * 0.5 + 1.0, 0.35, -D * 0.5 + 0.4, W * 0.5 - 1.0, 3.8, -D * 0.5 + 3.4, "offwhite", collide=True)
    b.minmax(-W * 0.5 + 0.6, 3.8, -D * 0.5 + 0.2, W * 0.5 - 0.6, 4.25, -D * 0.5 + 4.6, "srmBlue")
    return b


def build_temple_gopuram(s):
    """SRM Sri Ganesh Temple: Pillared granite mandapam & stepped Dravidian Gopuram tower with kalasams!"""
    b = MeshBuilder()
    b.minmax(-6.5, 0.0, -8.5, 6.5, 0.55, 8.5, "redGranite", collide=True)
    # Open Pillared Mandapam Porch
    for px in (-4.8, -1.8, 1.8, 4.8):
        for pz in (-7.2, -3.5):
            b.cyl(px, 2.2, pz, 0.24, 0.28, 3.3, "cream", collide=True)
    b.minmax(-5.6, 3.85, -8.0, 5.6, 4.3, 0.0, "cream", collide=True)
    # Inner Sanctum Garbhagriha & 5-Tier Stepped Dravidian Gopuram Vimana!
    b.minmax(-4.6, 0.55, 0.0, 4.6, 4.3, 7.6, "cream", collide=True)
    for tier in range(5):
        tw = 7.6 - tier * 1.15
        td = 6.6 - tier * 0.95
        ty = 4.3 + tier * 1.15
        b.box(0.0, ty + 0.45, 3.6, tw, 0.9, td, "gopuramGold" if tier % 2 == 0 else "terracotta")
        b.box(0.0, ty + 0.98, 3.6, tw + 0.35, 0.2, td + 0.35, "cream")
    for kx in (-0.8, 0.0, 0.8):
        b.cyl(kx, 10.45, 3.6, 0.04, 0.22, 0.65, "gold", segs=8)
    return b


def build_mosque_dome(s):
    """Campus Mosque: Arched white prayer hall, emerald dome & tall corner minaret."""
    b = MeshBuilder()
    b.minmax(-7.5, 0.0, -7.5, 7.5, 0.4, 7.5, "granite", collide=True)
    b.minmax(-6.8, 0.4, -6.5, 6.8, 5.2, 6.5, "offwhite", collide=True)
    b.minmax(-7.1, 5.2, -6.8, 7.1, 5.6, 6.8, "domeGreen")
    b.cyl(0.0, 6.8, 0.0, 0.6, 3.8, 2.5, "domeGreen", segs=16)
    b.cyl(0.0, 8.4, 0.0, 0.04, 0.14, 0.8, "gold", segs=8)
    # Corner Minaret
    b.cyl(6.2, 6.2, -6.0, 0.68, 0.82, 11.6, "offwhite", segs=12, collide=True)
    b.cyl(6.2, 10.6, -6.0, 1.05, 1.05, 0.35, "domeGreen", segs=12)
    b.cyl(6.2, 12.6, -6.0, 0.06, 0.72, 1.4, "domeGreen", segs=12)
    return b


def build_church_steeple(s):
    """Campus Chapel / Church: Steep gabled nave, lancet windows & bell steeple with cross."""
    b = MeshBuilder()
    b.minmax(-7.5, 0.0, -9.5, 7.5, 0.4, 9.5, "granite", collide=True)
    b.minmax(-6.5, 0.4, -8.5, 6.5, 5.4, 8.5, "cream", collide=True)
    b.box(-3.5, 6.9, 0.0, 7.6, 0.28, 18.0, "terracotta", rot=(0, 0, 0.48))
    b.box(3.5, 6.9, 0.0, 7.6, 0.28, 18.0, "terracotta", rot=(0, 0, -0.48))
    # Front Bell Steeple & Cross
    b.minmax(-2.2, 0.4, -9.2, 2.2, 10.2, -5.8, "offwhite", collide=True)
    b.cyl(0.0, 11.5, -7.5, 0.08, 2.3, 2.6, "terracotta", segs=4, rot=(0, math.pi * 0.25, 0))
    b.box(0.0, 13.3, -7.5, 0.16, 1.3, 0.16, "gold")
    b.box(0.0, 13.5, -7.5, 0.85, 0.16, 0.16, "gold")
    return b


def build_campus_park(s):
    """SRM Campus Park: Landscaped lawns, circular amphitheatre seating steps & timber shade pavilion."""
    b = MeshBuilder()
    W, D = s["width"], s["depth"]
    b.minmax(-W * 0.5, 0.0, -D * 0.5, W * 0.5, 0.08, D * 0.5, "turf")
    b.minmax(-2.2, 0.08, -D * 0.5, 2.2, 0.12, D * 0.5, "tileFloor")
    b.minmax(-W * 0.5, 0.08, -2.2, W * 0.5, 0.12, 2.2, "tileFloor")
    # Central Gazebo Pavilion
    b.cyl(0.0, 0.2, 0.0, 5.4, 5.8, 0.4, "granite", segs=12, collide=True)
    for a in range(6):
        ang = (a / 6) * math.tau
        b.cyl(math.cos(ang) * 4.4, 2.1, math.sin(ang) * 4.4, 0.16, 0.18, 3.6, "offwhite", collide=True)
    b.cyl(0.0, 4.4, 0.0, 0.3, 5.6, 1.3, "terracotta", segs=12)
    return b


# ==============================================================================
# TAILORED PARAMETRIC ARCHITECTURAL ARCHETYPE BUILDERS (Distinct Silhouette/Roof/Bays)
# ==============================================================================

def build_tailored_structure(s):
    """
    Generates unique, dimension-exact, floor-exact 3D architecture for each academic,
    hostel, hospital, workshop, or facility block based on its `archType` and `palette`.
    """
    b = MeshBuilder()
    W, D, H, FL = s["width"], s["depth"], s["height"], max(1, s["floors"])
    arch = s["archType"].strip()
    main_m, acc_m, base_m, glass_m = PALETTES.get(s["palette"], ("cream", "srmBlue", "granite", "glassBlue"))
    X1, X2, Z1, Z2 = -W * 0.5, W * 0.5, -D * 0.5, D * 0.5
    fh = (H - 0.5) / FL

    # Plinth & Entrance Steps
    b.minmax(X1, 0.0, Z1, X2, 0.45, Z2, base_m, collide=True)
    b.stairs(0.0, Z1 - 1.8, 0.0, 0.45, 1.8, 3, min(7.0, W * 0.35), "+z", mat="granite")

    if arch == "sawtooth_workshop":
        # Industrial engineering workshop with sawtooth north-light skylights & roller shutter bay!
        b.minmax(X1 + 0.2, 0.45, Z1 + 0.2, X2 - 0.2, H - 1.4, Z2 - 0.2, main_m, collide=True)
        b.box(0.0, 2.2, Z1 + 0.14, min(6.5, W * 0.35), 3.4, 0.12, "acpDark")
        bays = max(2, int(W // 7))
        bw = (W - 1.0) / bays
        for i in range(bays):
            bx = X1 + 0.5 + (i + 0.5) * bw
            b.box(bx, H - 0.7, 0.0, bw * 0.92, 1.5, D - 1.2, acc_m, rot=(0, 0, 0.24))
            b.box(bx + bw * 0.42, H - 0.7, 0.0, 0.18, 1.3, D - 1.6, glass_m)
        return b

    if arch == "arch_studio":
        # Architecture / B.Arch Studio: brick lower floors + cantilevered upper concrete studio + skylights!
        split_y = 0.45 + H * 0.48
        b.minmax(X1 + 0.3, 0.45, Z1 + 0.3, X2 - 1.8, split_y, Z2 - 0.3, main_m, collide=True)
        b.minmax(X1 + 1.8, split_y, Z1 - 0.4, X2 + 0.8, H - 0.8, Z2 + 0.6, acc_m, collide=True)
        for f in range(FL):
            fy = 0.45 + f * fh
            b.box(0.0, fy + fh * 0.55, Z1 - (0.45 if fy >= split_y else -0.25), W - 5.0, fh * 0.52, 0.15, glass_m)
            b.box(0.0, fy + fh * 0.55, Z2 + (0.65 if fy >= split_y else -0.25), W - 5.0, fh * 0.52, 0.15, glass_m)
        for sx in (-W * 0.25, W * 0.2):
            b.box(sx, H - 0.2, 0.0, W * 0.32, 1.2, D * 0.7, "offwhite", rot=(0, 0, 0.22))
        return b

    if arch in ("hostel_tower", "hostel_midrise"):
        # Residential Hostel Architecture: U/H indentation + individual floor balcony grids & railings!
        b.minmax(X1 + 0.3, 0.45, Z1 + 0.3, X2 - 0.3, H, Z2 - 0.3, "cream", collide=True)
        # Projecting side residential wings for non-boxy silhouette
        wing_w = W * 0.28
        b.minmax(X1 + 0.2, 0.45, Z1 - 0.9, X1 + wing_w, H + 0.4, Z2 + 0.9, main_m, collide=True)
        b.minmax(X2 - wing_w, 0.45, Z1 - 0.9, X2 - 0.2, H + 0.4, Z2 + 0.9, main_m, collide=True)
        for f in range(FL):
            fy = 0.45 + f * fh
            # White balcony slab & railing band across every residential level!
            b.minmax(X1 - 0.05, fy + 0.95, Z1 - 1.0, X2 + 0.05, fy + 1.12, Z1 + 0.35, "offwhite")
            b.minmax(X1 - 0.05, fy + 0.95, Z2 - 0.35, X2 + 0.05, fy + 1.12, Z2 + 1.0, "offwhite")
            b.box(0.0, fy + fh * 0.58, Z1 + 0.24, W - 2.4, fh * 0.42, 0.14, glass_m)
            b.box(0.0, fy + fh * 0.58, Z2 - 0.24, W - 2.4, fh * 0.42, 0.14, glass_m)
        # Warden entry canopy & rooftop water tanks
        b.minmax(-3.8, 3.5, Z1 - 2.6, 3.8, 3.9, Z1 + 0.3, acc_m, collide=True)
        b.cyl(-W * 0.22, H + 1.1, 0.0, 1.5, 1.5, 2.0, "offwhite", segs=10)
        b.cyl(W * 0.22, H + 1.1, 0.0, 1.5, 1.5, 2.0, "offwhite", segs=10)
        return b

    if arch == "hospital_wing":
        # Multi-wing Hospital Complex with central taller clinical tower, ambulance porch & Red Cross!
        b.minmax(X1 + 0.3, 0.45, Z1 + 0.3, X2 - 0.3, H - fh, Z2 - 0.3, main_m, collide=True)
        b.minmax(-W * 0.24, 0.45, Z1 - 0.8, W * 0.24, H + 1.8, Z2 + 0.8, "offwhite", collide=True)
        for f in range(FL):
            fy = 0.45 + f * fh
            b.minmax(X1, fy + fh * 0.72, Z1, X2, fy + fh * 0.82, Z2, acc_m)
            b.box(0.0, fy + fh * 0.48, Z1 + 0.22, W - 3.0, fh * 0.38, 0.14, glass_m)
            b.box(0.0, fy + fh * 0.48, Z2 - 0.22, W - 3.0, fh * 0.38, 0.14, glass_m)
        # Drive-through ambulance canopy + Red Medical Cross
        b.minmax(-6.0, 4.1, Z1 - 4.4, 6.0, 4.6, Z1 + 0.2, acc_m, collide=True)
        b.box(0.0, H + 0.6, Z1 - 0.88, 2.2, 0.68, 0.16, "crimson")
        b.box(0.0, H + 0.6, Z1 - 0.88, 0.68, 2.2, 0.16, "crimson")
        return b

    if arch == "bus_terminus":
        # Covered Transit Bus Bays
        b.minmax(X1, 0.0, Z1, X2, 0.3, Z2, "concrete", collide=True)
        for px in range(int(X1) + 3, int(X2), 7):
            b.cyl(px, 2.6, 0.0, 0.18, 0.22, 4.8, "steel", collide=True)
        b.box(0.0, 5.1, 0.0, W + 1.5, 0.28, D + 1.5, "srmBlue", rot=(0.08, 0, 0))
        return b

    if arch == "hotel_complex":
        # SRM Hotel: Stepped L/Courtyard hospitality facade with grand porte-cochere & warm gold accents
        b.minmax(X1 + 0.3, 0.45, Z1 + 0.3, X2 - 0.3, H, Z2 - 0.3, main_m, collide=True)
        b.minmax(-7.0, 4.4, Z2 - 0.2, 7.0, 5.0, Z2 + 4.8, acc_m, collide=True)
        b.cyl(-5.8, 2.2, Z2 + 4.0, 0.28, 0.32, 4.4, "offwhite", collide=True)
        b.cyl(5.8, 2.2, Z2 + 4.0, 0.28, 0.32, 4.4, "offwhite", collide=True)
        for f in range(FL):
            fy = 0.45 + f * fh
            b.minmax(X1, fy + fh * 0.78, Z1, X2, fy + fh * 0.88, Z2, acc_m)
            b.box(0.0, fy + fh * 0.48, Z2 - 0.22, W - 4.0, fh * 0.42, 0.15, glass_m)
            b.box(0.0, fy + fh * 0.48, Z1 + 0.22, W - 4.0, fh * 0.42, 0.15, glass_m)
        return b

    # Academic / Research / Mess / Retail Blocks (`courtyard_academic`, `stepped_fins`, `research_tower`, `glass_office`, etc.)
    b.minmax(X1 + 0.3, 0.45, Z1 + 0.3, X2 - 0.3, H, Z2 - 0.3, main_m, collide=True)
    if arch in ("courtyard_academic", "research_tower"):
        # Projecting end stairwell towers for authentic Indian college block massing
        tw = min(6.5, W * 0.22)
        b.minmax(X1, 0.45, Z1 - 0.6, X1 + tw, H + 1.6, Z2 + 0.6, acc_m, collide=True)
        b.minmax(X2 - tw, 0.45, Z1 - 0.6, X2, H + 1.6, Z2 + 0.6, acc_m, collide=True)

    if arch in ("stepped_fins", "glass_office"):
        # Vertical architectural sun-breaker fins across facade
        step = max(3, int(W // 9))
        for vx in range(int(X1) + 3, int(X2) - 2, step):
            b.box(vx, H * 0.5, Z1 + 0.08, 0.32, H - 1.0, 0.55, acc_m)
            b.box(vx, H * 0.5, Z2 - 0.08, 0.32, H - 1.0, 0.55, acc_m)

    for f in range(FL):
        fy = 0.45 + f * fh
        # South Indian Chajja sunshade band
        b.minmax(X1 - 0.25, fy + fh * 0.72, Z1 - 0.25, X2 + 0.25, fy + fh * 0.80, Z2 + 0.25,
                 acc_m if f == FL - 1 else "offwhite")
        # Individual window bays along front & back
        n_win = max(2, int((W - 4.0) // 4.2))
        win_spacing = (W - 4.0) / n_win
        for wi in range(n_win):
            wx = X1 + 2.0 + (wi + 0.5) * win_spacing
            b.box(wx, fy + fh * 0.46, Z1 + 0.24, win_spacing * 0.68, fh * 0.42, 0.14, glass_m)
            b.box(wx, fy + fh * 0.46, Z2 - 0.24, win_spacing * 0.68, fh * 0.42, 0.14, glass_m)
        b.box(X1 + 0.24, fy + fh * 0.46, 0.0, 0.14, fh * 0.42, D - 3.5, glass_m)
        b.box(X2 - 0.24, fy + fh * 0.46, 0.0, 0.14, fh * 0.42, D - 3.5, glass_m)

    # Entrance portico canopy + roof parapet
    b.minmax(-min(5.0, W * 0.25), 3.8, Z1 - 2.4, min(5.0, W * 0.25), 4.25, Z1 + 0.3, acc_m, collide=True)
    b.minmax(X1 - 0.2, H, Z1 - 0.2, X2 + 0.2, H + 0.85, Z2 + 0.2, acc_m)
    return b


def adapt_existing_hero(fn_name, s):
    from generate_campus_glbs import (
        build_clock_tower,
        build_tp_ganesan_auditorium,
        build_crc_academic_block,
        build_sports_arena,
    )
    return {
        "clock_tower": build_clock_tower,
        "auditorium": build_tp_ganesan_auditorium,
        "crc_enterable": build_crc_academic_block,
        "sports_arena": build_sports_arena,
    }[fn_name]()


HERO_DISPATCH = {
    "pink_arch_gate": build_pink_arch_gate,
    "railway_station": build_potheri_station,
    "university_building": build_distinctive_ub,
    "central_library": build_standalone_library,
    "clock_tower": lambda s: adapt_existing_hero("clock_tower", s),
    "java_food_court": build_java_food_court_v2,
    "vendhar_square": build_vendhar_square,
    "tech_park_1": build_tech_park_yellow_blue_pink,
    "tech_park_2": build_tech_park_2_orange,
    "auditorium": lambda s: adapt_existing_hero("auditorium", s),
    "campus_park": build_campus_park,
    "crc_enterable": lambda s: adapt_existing_hero("crc_enterable", s),
    "barrel_hangar": build_barrel_hangar,
    "truss_hangar": build_truss_aerospace_hangar,
    "sports_arena": lambda s: adapt_existing_hero("sports_arena", s),
    "aquatic_pool": build_aquatic_pool,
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

    print(f"SUCCESS: Compiled {len(STRUCTURES)} individual .glb models | Total size: {total_bytes/1024/1024:.2f} MB | Total colliders: {sum(len(v) for v in collider_map.values())}")


if __name__ == "__main__":
    main()
