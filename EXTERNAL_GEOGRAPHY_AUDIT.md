# SRM LIFE — External Geography Audit (Stage 1)

This audit inspects every external feature in the existing SRM LIFE world prior to reconstructing GST Road (NH32), Potheri Railway Station, the railway corridor, the pedestrian overbridge, walls, vegetation, streetlights, and surrounding Potheri / Kattankulathur geography.

---

## 1. Current State Inventory & Coordinate Sources

| System | Source File(s) | Placement Method | Current Coordinates / Values |
|---|---|---|---|
| **Coordinate Datum** | `src/data/campus/coordinates.ts` | WGS84 Tangent-Plane (`WORLD_SCALE = 1.0`) | Anchor `12.8232° N, 80.0442° E`, `East = +X`, `North = -Z` |
| **World Bounds** | `src/data/campusMap.ts` | Hardcoded `WORLD_BOUNDS` | `x1: -860, z1: -480, x2: 920, z2: 650` (too tight on West/SW for Potheri & NW Lake) |
| **GST Road / NH32** | `scripts/campus_registry_data.py` (`gst-highway`) | Single 2D polyline in `ROAD_CENTRELINES` | 18 m wide single slab from `[-790, 385]` to `[-210, -430]` (too narrow & ~90 m too close to SW Main Campus) |
| **Railway Corridor** | `scripts/campus_registry_data.py` (`RAILWAY_CORRIDOR`) | Single 2-point line rendered in `GroundAndRoads.tsx` | 2 tracks only (`[-825, 362]` → `[-245, -455]`), no sleepers, no OHE electrification masts, only ~36 m NW of GST Road |
| **Potheri Railway Station** | `scripts/campus_registry_data.py` (`potheri-station`) + `build_all_85_glbs.py` | Procedural `B_road("gst-highway", 0, 0.72, -1, 18.0)` | Placed at `(-727.5, +255.1)` (`12.8209° N, 80.0375° E`), only 2 tracks / 2 platforms, 94 m long, too close to campus |
| **Pedestrian Overbridge** | `GroundAndRoads.tsx` lines 193–202 | **MISSING** — replaced by a ground-level zebra crossing! | At-grade white zebra stripes painted across `gst-highway` at `(-660, 200)` — unrealistic and dangerous across a 6-lane national highway |
| **SRM Main Arch Gate & Gate 4** | `scripts/campus_registry_data.py` | Manual placement on `arch-gate-avenue` & `main-central-avenue` | `main-arch-gate` at `(-631.1, +218.7)`, `gate-4-out-gate` at `(-358, 0)` (note: OSM shows Out Gate at `12.82299° N, 80.04133° E`, Northern Divided Gate at `12.82606° N, 80.04147° E`, and Potheri Entrance opposite Potheri Station) |
| **Boundary Walls** | `src/components/Environment/MainGateAndWall.tsx` + `CAMPUS_WALL_SEGMENTS` | Continuous procedural wall segments | 3 continuous solid pink-pillared wall spans (`~960 m` long from `[-770, 395]` to `[-192, -422]`) sealing off the entire NW edge including Potheri access & lakefront |
| **Trees & Vegetation** | `src/components/Environment/Vegetation.tsx` | **Random PRNG scatter** (`while (shadeList.length < 260)`) + robotic 24 m palm rows | Sprays up to **260 random shade/gulmohar trees** across `WORLD_BOUNDS` (including empty external terrain & outside campus) + uniform identical palm rows |
| **Streetlights** | `src/components/Environment/CampusProps.tsx` (`buildRoadStreetlights`) | Procedural spacing along every road `>= 10 m` | Places single-arm campus poles along **both sides** of GST Road (instead of NHAI central median dual-arm highway masts) and clutters minor roads |
| **External Surroundings** | `GroundAndRoads.tsx` | **MISSING** — flat brown soil plane (`4200 × 4200`) | Zero Potheri village commercial shops, zero Abode Valley apartments, zero West-of-tracks Potheri residential blocks, zero NH Service Road, zero NW Lake, zero Estancia/Zoho NE skyline |
| **Player Spawn** | `src/game/GameManager.ts` | Offset `-16.5 m` outside `main-arch-gate` | Spawns directly beside the road outside Arch Gate rather than enabling the authentic Potheri Station → Overbridge → Gate No. 4 arrival journey |

---

## 2. Specific Problems Identified Against Real OpenStreetMap & Field Evidence

1. **GST Road / NH32 is undersized and misaligned**:
   - Real OSM (`way/95222417` + `way/47572742` + `way/35460609` `NH service road`) confirms NH32 is a **divided dual-carriageway 6-lane national highway with paved shoulders** (~`28–30 m` total width including raised concrete median) plus a parallel **`7.5 m` NH Service Road** on the SE (campus) side.
   - Currently rendered as a single `18 m` 4-lane strip with no paved shoulders, no directional lane arrows, no overhead NHAI gantry signs, no NH Service Road, and shifted ~`70–90 m` too far SE toward SW Main Campus.
2. **Potheri Railway Station position, tracks & platforms are inaccurate**:
   - Real OSM (`node/5311775878` at `12.820757° N, 80.036875° E`; Wikipedia `12.82167° N, 80.03722° E`) places Potheri Station at **`x ≈ -795 m, z ≈ +270 m`** along bearing **`34.6°` NE**, **`~53 m` NW of NH32** and **`~668 m` straight-line from University Building**.
   - Real Potheri (`POTI`) has **3 parallel broad-gauge (`1676 mm`), 25 kV AC electrified tracks** (`way/86665391`, `96724085`, `96944714`) and **3 platforms** (`~145 m` long), plus overhead catenary masts (OHE) and a `38.2 m` railway track footbridge (`way/35460492`). Our current model has only 2 tracks, 2 platforms, no OHE electrification, and sits too close (`x = -727.5`).
3. **Pedestrian Overbridge across GST Road is missing**:
   - Currently players cross GST Road via an unrealistic painted ground-level zebra crossing.
   - NHAI constructed an elevated **Foot Overbridge (FOB)** at Km 40.420 (opened mid-2023) connecting the Potheri Railway Station side across the multi-lane GST highway to the SRM Gate No. 4 / campus approach side with safe overhead vertical clearance (`>= 5.8 m`), stairs, ramps, railings, and canopy.
4. **Unnecessary continuous walls**:
   - Nearly `1 km` of continuous pink-pillared compound walls currently run uninterrupted along the entire NW edge, cutting off external connections and bordering areas that are open frontage or natural lake embankment.
5. **Random trees & excessive streetlights**:
   - `Vegetation.tsx` scatters up to 260 trees randomly across the entire bounding box using a random loop rather than curated real-world vegetation zones.
   - `CampusProps.tsx` uses one generic pole type everywhere and places poles on GST Highway outer edges instead of realistic NHAI dual-arm median highway masts.
6. **Empty external world outside SRM**:
   - Outside the campus boundary there is only flat brown dirt. Real OSM shows **Potheri village** (commercial shops, local streets, bus stops, `Abode Valley`), gridded **West-of-tracks Potheri/Kundrathur residential streets**, the **large NW Lake**, and the **Estancia / Zoho NE skyline**.
7. **External data not separated & debug toggles incomplete**:
   - External infrastructure is currently mixed inside `campusMap.ts` and `campus_registry_data.py` instead of modular `src/data/external/*` files, and `AlignmentDebugOverlay.tsx` lacks individual layer toggles for GST highway, railway tracks, station footprint, overbridge, walls, trees, streetlights, and external buildings.

---

## 3. Required Corrective Plan (Stages 2–12)
1. Expand `WORLD_BOUNDS` to `[-1280, -640]` .. `[+960, +720]` to contain the true 1:1 railway corridor, NW Lake, Potheri village, NH32, and NE skyline cleanly.
2. Create all 8 modular data files under `src/data/external/` sharing the exact same WGS84 coordinate datum (`12.8232° N, 80.0442° E`, `WORLD_SCALE = 1.0`).
3. Reposition **Potheri Railway Station** to its real OSM coordinate (`~(-792, +272)`, `12.82075° N, 80.03690° E`), rebuild the **3-track 25 kV AC electrified railway corridor** with OHE masts, sleepers, ballast, 3 platforms, and station footbridge.
4. Rebuild **6-lane divided GST Road (NH32)** + parallel **NH Service Road** with dual carriageways, paved shoulders, concrete median barrier, directional lane arrows, overhead NHAI gantry signs, drainage, and bi-directional multi-lane traffic.
5. Build a **100% physically walkable elevated NHAI Pedestrian Overbridge (FOB)** spanning across 6-lane NH32 from Potheri Station directly to **SRM Gate No. 4 / Main Arch Gate** (with Rapier stairs, ramps, railings, canopy, and `6.0 m` traffic clearance).
6. Remove continuous artificial walls, delete random tree scatter, replace excessive streetlights with 3 reference-grounded lighting types, and build nearby Potheri / Abode Valley / West-of-tracks / Estancia surroundings.
7. Upgrade `AlignmentDebugOverlay.tsx`, `HUD.tsx`, `CampusMapModal.tsx`, and `MiniMap.tsx` with all 11 toggleable debug layers and complete external cartography, then verify the complete **Potheri Station → Overbridge → Gate No. 4 → Campus** player journey live in the browser.
