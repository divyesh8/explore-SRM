"""
Phase 1 — Generate CAMPUS_ALIGNMENT_AUDIT.md before modifying any codebase components.
Audits all 83 existing buildings in src/data/buildings.ts, all 19 roads in src/data/campusRoads.ts,
missing official structures, coordinate projection issues, and map/collision alignment gaps.
"""
import json
import math
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load_existing_buildings():
    path = os.path.join(ROOT, "src", "data", "buildings.ts")
    with open(path, "r", encoding="utf-8") as f:
        text = f.read()
    m = re.search(r"export const CAMPUS_STRUCTURES:\s*CampusStructure\[\]\s*=\s*(\[.*\]);", text, re.S)
    if not m:
        raise RuntimeError("Could not parse CAMPUS_STRUCTURES from src/data/buildings.ts")
    return json.loads(m.group(1))


def load_existing_roads():
    path = os.path.join(ROOT, "src", "data", "campusRoads.ts")
    with open(path, "r", encoding="utf-8") as f:
        text = f.read()
    m = re.search(r"export const ROAD_CENTRELINES:\s*RoadCentreline\[\]\s*=\s*(\[.*?\]);", text, re.S)
    if not m:
        raise RuntimeError("Could not parse ROAD_CENTRELINES from src/data/campusRoads.ts")
    return json.loads(m.group(1))


def analyze_building(b):
    bid = b["id"]
    w, d, h = b["width"], b["depth"], b["height"]
    floors = max(1, b["floors"])
    sqft = b.get("officialSqFt")
    footprint_m2 = w * d

    problems = []
    corrections = []

    # 1. Rotation audit: every existing building has rotY == 0.0
    if abs(b["rotY"]) < 1e-4:
        problems.append("Artificially locked to `0°` (`rotY=0.0`) on fake N-S/E-W Manhattan grid instead of real road azimuth")
        corrections.append("Orient `rotY` to align with fronting diagonal/curved road centreline and true OSM footprint bearing")

    # 2. Coordinate source audit: reverse-calculated from hand-picked (X,Z)
    problems.append("`(lat, lon)` was back-computed from hand-placed grid `(X, Z)` instead of forward-projected from WGS84")
    corrections.append("Project `(X, Z)` forward from verified/documented WGS84 `(lat, lon)` relative to `12.8236°N, 80.0441°E`")

    # 3. Footprint vs official ktr-campus-building-area-details.pdf floor plate check
    if sqft:
        expected_total_m2 = sqft * 0.092903
        # Hangars & high-bay labs have mezzanine/G+1 partial bays so floor divisor is ~1.5-2.0
        eff_floors = 1.6 if "hangar" in bid or "structural" in bid else floors
        expected_plate_m2 = expected_total_m2 / eff_floors
        ratio = footprint_m2 / max(1.0, expected_plate_m2)
        if ratio < 0.72:
            problems.append(
                f"Footprint `{w:.0f}x{d:.0f}m` (`{footprint_m2:.0f} m²`) is undersized ({ratio:.2f}x) for official `{sqft:,} sq.ft.` across `{b['floorLabel']}` (`~{expected_plate_m2:.0f} m²/floor`)"
            )
            corrections.append(f"Expand polygon/footprint dimensions to match `~{expected_plate_m2:.0f} m²` floor plate")
        elif ratio > 1.45:
            problems.append(
                f"Footprint `{w:.0f}x{d:.0f}m` (`{footprint_m2:.0f} m²`) is oversized ({ratio:.2f}x) for official `{sqft:,} sq.ft.` across `{b['floorLabel']}` (`~{expected_plate_m2:.0f} m²/floor`)"
            )
            corrections.append(f"Tighten footprint to `~{expected_plate_m2:.0f} m²` per floor while preserving height `{h:.1f}m`")

    # 4. Landmark-specific geographical issues
    specific_issues = {
        "potheri-station": (
            "Aligned due North-South (`0°`) instead of real ~41° NE-SW Chennai-Chengalpattu rail azimuth",
            "Place at verified `12.8231°N, 80.0390°E` corridor along ~41° NE-SW rail line NW of GST Road",
        ),
        "main-arch-gate": (
            "Placed on due-West vertical wall (`x=-470`) facing pure East instead of perpendicular to NE-SW GST Road",
            "Position on real NW GST Road campus frontage facing SE into Main Entrance Avenue",
        ),
        "clock-tower": (
            "Placed on artificial `z=136` east-west line without true diagonal approach from Arch Gate / UB",
            "Position at true internal roundabout junction connecting Entrance Ave, Java Green, and UB Spine",
        ),
        "java-food-court": (
            "Axis-aligned box footprint; lacks angled stall courtyard relationship to Clock Tower roundabout",
            "Place adjacent to Clock Tower roundabout as multi-stall open-air pavilion complex with seating apron",
        ),
        "university-building": (
            "Positioned due North-East of Clock Tower on orthogonal grid; zero rotation",
            "Place at verified Annexure-II WGS84 footprint (`~12.8229°N, 80.0423°E`) angled to entrance avenue with Ground/5F/8F food outlets",
        ),
        "central-library": (
            "Placed due East of UB on grid without real Annexure-II setback courtyard orientation",
            "Place short walk from UB (`~12.8232°N, 80.0429°E`) with proper entrance orientation toward UB plaza",
        ),
        "tech-park": (
            "Placed on `z=-122` orthogonal strip (`rotY=0°`); lacks ground-floor Tech Park Canteen entry in `foodLocations.ts`",
            "Place at verified Annexure-I site (`12.82472°N, 80.04500°E`) with road-aligned orientation and ground-floor Tech Park Canteen",
        ),
        "tech-park-2": (
            "Placed arbitrarily due East of Tech Park 1 on same `z=-122` line (`rotY=0°`)",
            "Position as separate orange high-rise tower at verified Annexure-I offset adjacent to Tech Park I",
        ),
        "tp-ganesan-auditorium": (
            "Placed at `(-62, -18)` west of Main Campus instead of verified central-north auditorium complex (`~12.8248°N, 80.0462°E`)",
            "Relocate to verified Auditorium plaza with wide horizontal massing, front ramps, and twin mini-halls beneath ramps",
        ),
        "aquatic-complex": (
            "Labelled generically as `SRM Aquatic Complex` and placed far north-east (`156, -196`) disconnected from sports zone",
            "Rename to `Dr. T. R. Paarivendhar Aquatic Complex` and group coherently with Sports Ground & Indoor Game Studio",
        ),
        "bank-atm-arcade": (
            "Oversized `30m x 14m` (`840 m²`) combined 2-storey block for small bank/ATM/post-office facilities",
            "Split/scale down to realistic compact standalone bank/ATM & post-office scale along real campus service road",
        ),
    }
    if bid in specific_issues:
        p_extra, c_extra = specific_issues[bid]
        problems.insert(0, p_extra)
        corrections.insert(0, c_extra)

    return "; ".join(problems), "; ".join(corrections)


def main():
    buildings = load_existing_buildings()
    roads = load_existing_roads()

    lines = [
        "# SRM LIFE — PHASE 1: CAMPUS ALIGNMENT & GEOGRAPHY AUDIT",
        "",
        "## 1. Executive Summary of Existing Codebase Inspection",
        "",
        "Before modifying any components, assets, or TypeScript modules, the complete **SRM LIFE** repository was audited across:",
        "- **Coordinate & Projection Layer**: `src/data/campusCoordinates.ts`, `scripts/campus_registry_data.py`",
        "- **Building, Road, Hostel, Food & Landmark Registries**: `src/data/buildings.ts` (83 structures), `src/data/campusRoads.ts` (19 roads, 3 roundabouts), `src/data/campusMap.ts`, `src/data/hostels.ts`, `src/data/foodLocations.ts`, `src/data/landmarks.ts`, `src/data/missions.ts`",
        "- **3D Scene, Terrain, Road & Collider Renderers**: `src/scenes/CampusScene.tsx`, `src/components/Environment/GroundAndRoads.tsx`, `src/components/Environment/MainGateAndWall.tsx`, `src/components/Buildings/SRMCampusBuildings.tsx`, `src/data/generatedBuildingColliders.ts`",
        "- **2D Map & Camera Systems**: `src/components/Map/MiniMap.tsx`, `src/components/Map/CampusMapModal.tsx`, `src/components/Map/NavigationGuide3D.tsx`, `src/components/Camera/ThirdPersonCamera.tsx`",
        "",
        "### Root Causes Why the Current Campus Does Not Feel Properly Aligned",
        "",
        "1. **Fake `0°/90°` Manhattan Road Grid Instead of Real Diagonal Campus Geography**:",
        "   - In reality, the Chennai–Chengalpattu suburban railway line, **Potheri Railway Station (`12.8217°–12.8233° N, 80.0372°–80.0390° E`)**, and **GST Road (NH-32 / NH-45)** run diagonally **SW ↔ NE at ~41°–43° azimuth from North**, and SRM KTR's main entrance road enters **perpendicularly (~131° SE azimuth)** into the campus.",
        "   - In the current codebase, `GroundAndRoads.tsx` (`r.axis === 'x' | 'z'`) and `campusMap.ts` (`ROADS`) can **only render axis-aligned `0°` or `90°` rectangles**! Consequently, GST Road was forced due North–South (`x = -502`), and all 19 roads were snapped onto an artificial orthogonal grid.",
        "2. **Backwards Coordinate Generation (`(X, Z) -> (lat, lon)`)**:",
        "   - `scripts/campus_registry_data.py` hand-picked grid `(X, Z)` numbers first and called `xz_to_latlon(x, z)` backwards, rather than storing verified WGS84 `(lat, lon)` coordinates and projecting forward via `geoToWorld(lat, lon)`.",
        "3. **Zero Building Rotation Across All 83 Structures (`rotY = 0.0` Everywhere)**:",
        "   - Every single building in `src/data/buildings.ts` has `rotY: 0.0` and uniform GLB scale `(1, 1, 1)`. Furthermore, `MiniMap.tsx` and `CampusMapModal.tsx` render unrotated axis-aligned rectangles (`drawRect` / `<rect>`), meaning rotated building footprints could not be shown accurately on the maps.",
        "4. **Inverted / Misplaced Geographic Landmarks**:",
        "   - **Potheri Lake** (`GREEN_AREAS[0]`) is placed at `z = -265..-80` (**North-West** of Potheri Station), whereas real Potheri Lake lies **South / South-West** (`~12.819°–12.821° N, 80.039° E`).",
        "   - **Dr. T. P. Ganesan Auditorium** is placed at `(-62, -18)` west of Main Block instead of its real central-northern auditorium plaza (`~12.8248° N, 80.0462° E`) near Tech Park / Annexure I.",
        "   - **Dr. T. R. Paarivendhar Aquatic Complex** is isolated at `(156, -196)` far north of the Sports Ground (`146, -4`) and missing its full official title.",
        "5. **Footprint Proportions Disconnected from Official `ktr-campus-building-area-details.pdf`**:",
        "   - Several buildings use generic box proportions that mismatch `officialSqFt / floors`: e.g., **CRC Block (`G+8`, 40,018 sq.ft.)** has a `924 m²` floor plate (2.24x oversized), while **Mechanical Hangar (`28,554 sq.ft.`)**, **Aerospace Hangar (`28,238 sq.ft.`)**, **Automobile Block (`33,963 sq.ft.`)**, **ES Block (`55,483 sq.ft.`)**, and **Hi-Tech Block (`103,345 sq.ft.`)** have undersized floor plates.",
        "6. **Missing Structures & Required Modules**:",
        "   - Missing official Main Campus blocks: **Aarush Block (`G+2`, 780 sq.ft.)** and **Estate Office (`G+2`, 1,628 sq.ft.)**.",
        "   - Missing verified hostel: **Began Hostel (`G+4`)**.",
        "   - Missing food locations: **Tech Park Canteen** (ground floor of Tech Park I) and **Main Entrance Food Joint** (near Main Gate / Gate 4 opposite Potheri Station).",
        "   - Missing facilities: **Gymnasium**, **Prayer Halls**, and separate small-scale **Post Office** (currently merged into an oversized `30m x 14m` `bank-atm-arcade`).",
        "   - Missing central module: `src/data/campusLandmarks.ts`.",
        "   - Missing Phase 9 inspection tools: **Alignment Debug Mode** and **Top-Down Orthographic/Nadir Camera Mode**.",
        "",
        "---",
        "",
        "## 2. Existing Building-by-Building Audit Table (All 83 Current Structures)",
        "",
        "Note: All existing GLB models are baked in metres at unit transform scale `(1, 1, 1)`, so **Current Scale** reports `[1, 1, 1]` along with the baked bounding dimensions `(W × H × D m)`.",
        "",
        "| Building | Current Position | Current Rotation | Current Scale | Problem | Required Correction |",
        "|---|---|---|---|---|---|",
    ]

    for b in buildings:
        pos_str = f"`({b['x']:.1f}, 0.0, {b['z']:.1f})` (`{b['lat']:.5f}°N, {b['lon']:.5f}°E`)"
        rot_str = f"`{math.degrees(b['rotY']):.1f}°` (`{b['rotY']:.2f} rad`)"
        scale_str = f"`[1, 1, 1]` (`{b['width']:.0f}×{b['height']:.1f}×{b['depth']:.0f}m`)"
        prob, corr = analyze_building(b)
        lines.append(f"| **{b['name']}** (`{b['id']}`) | {pos_str} | {rot_str} | {scale_str} | {prob} | {corr} |")

    lines.extend([
        "",
        "---",
        "",
        "## 3. Missing Structures & Food Locations Identified",
        "",
        "| Missing Structure / Facility | Official Zone / Reference | Documented Specs | Required Action |",
        "|---|---|---|---|",
        "| **Aarush Block** (`aarush-block`) | Main Campus (`ktr-campus-building-area-details.pdf`) | `G+2`, `780 sq. ft.` small low-rise institutional block | Add to `buildings.ts` with compact `~6.5×5.5m` 3-level footprint in Main Campus |",
        "| **Estate Office** (`estate-office`) | Main Campus (`ktr-campus-building-area-details.pdf`) | `G+2`, `1,628 sq. ft.` small administrative structure | Add to `buildings.ts` with compact `~10×6.5m` 3-level footprint near Admin/Maintenance |",
        "| **Began Hostel** (`began-hostel`) | Hostels (SRM Hostel Directory) | `G+4` residential hostel block | Add to `buildings.ts` and `hostels.ts` in inner residential cluster |",
        "| **Tech Park Canteen** (`tech-park-canteen`) | Annexure I — Ground Floor of SRM Tech Park I | Ground-floor dining hall & access inside Tech Park I | Add as ground-floor food location linked to `tech-park` in `foodLocations.ts` & `campusLandmarks.ts` |",
        "| **Main Entrance Food Joint** (`main-entrance-food-joint`) | Main Entrance / Gate 4 opposite Potheri Station | Roadside student food joint near main entrance & Gate 4 | Add compact food court structure & `foodLocations.ts` entry near Main Entrance / Gate 4 |",
        "| **Post Office** (`campus-post-office`) | Annexure II / Main Service Precinct | Standalone small post office facility (currently merged into oversized 30m `bank-atm-arcade`) | Split out as properly scaled small standalone Post Office facility |",
        "| **Campus Gymnasium** (`campus-gymnasium`) | Sports & Hostel Fitness Precinct | Dedicated student gymnasium facility | Add properly scaled standalone Gymnasium near Sports / Hostel complex |",
        "",
        "---",
        "",
        "## 4. Existing Road Network & Terrain Audit",
        "",
        "| Road ID | Current Name | Current Centreline | Alignment Problem | Required Correction |",
        "|---|---|---|---|---|",
    ])

    for r in roads:
        pts_str = " → ".join(f"({p[0]}, {p[1]})" for p in r["points"])
        lines.append(
            f"| `{r['id']}` | {r['name']} | `{pts_str}` (`w={r['width']}m`) | Strictly axis-aligned (`0°` or `90°`); ignores diagonal NE–SW GST Road and curved campus avenues | Rebuild from WGS84 polylines supporting arbitrary segment bearings (`atan2`), intersection junctions, and true road-first building setbacks |"
        )

    lines.extend([
        "",
        "### Additional System Findings",
        "- **Player Spawn (`src/game/GameManager.ts`)**: Currently hardcoded at `(-490, 0.8, 136)` facing `-Math.PI / 2` (due East). Must be derived directly from the reconstructed Main Arch Gate / GST Road pedestrian crossing coordinates facing along the real entrance avenue azimuth.",
        "- **Boundary Wall (`src/components/Environment/MainGateAndWall.tsx`)**: Currently a vertical line `x = -470` (`CAMPUS_WALL_X`). Must follow the actual diagonal NW campus boundary along GST Road with gate openings aligned to the entrance road.",
        "- **2D Maps (`MiniMap.tsx` & `CampusMapModal.tsx`)**: Currently draw axis-aligned `<rect>` elements for both roads and buildings. Must render true polyline roads (`strokeWidth = road.width`) and rotated building polygons/footprints (`transform='rotate(...)'`) from the exact same WGS84-projected data as the 3D scene.",
        "- **Collision Boundaries (`SRMCampusBuildings.tsx`)**: `<group position={b.position} rotation={[0, b.rotY, 0]}>` wraps both `<GLBMesh>` and `<RigidBody>`, which already rotates analytical `CuboidCollider` children cleanly whenever `b.rotY` is non-zero — however `LANDMARKS` AABB detection in `landmarks.ts` and `isOccupied()` in `campusMap.ts` must be upgraded to Oriented Bounding Box (OBB) / polygon checks so rotated buildings never allow tree spawns or misaligned zone triggers.",
        "",
    ])

    out_path = os.path.join(ROOT, "CAMPUS_ALIGNMENT_AUDIT.md")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(f"Wrote {out_path} ({len(buildings)} buildings, {len(roads)} roads audited).")


if __name__ == "__main__":
    main()
