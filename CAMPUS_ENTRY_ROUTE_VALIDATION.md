# SRM LIFE — Phase 3 Campus Entry Route & Access System Validation

## 1. Continuous Highway-to-Campus Spatial Sequence

Phase 3 reconstructed and validated the western external transport corridor and primary university entrance as a single continuous, 1:1 WGS84-calibrated (`12.8232° N, 80.0442° E`, `WORLD_SCALE = 1.0`), physically walkable 3D sequence:

```text
Potheri Suburban Railway Station (POTI — OSM node/5311775878, 3 Electrified Tracks)
   ↓  Platform 3 SE Exit Stairs & Accessibility Ramp
Potheri Station Paved SE Forecourt Plaza (-767.9m, +268.8m)
   ↓  Tactile Brick Station Access Footpath (stationAccessPath)
NW Overbridge Stair Foot & Paved Landing Apron (-750.8m, +269.1m, y = 0.0m)
   ↓  22-Step Staircase & Zero-Lip 20.65° Walkable Ramp (0.000m landing step)
NHAI Elevated Pedestrian Foot Overbridge Deck (Km 40.420 — y = 6.20m, 51.5m span)
   │   • Crosses orthogonally above ALL 6 lanes of divided GST Road / NH32 (26.8m ROW)
   │   • Clears NH32 concrete median crash barrier + overhead traffic (>5.85m clearance)
   │   • Clears 8.0m parallel NH32 Service Road (nh-service-road)
   ↓  22-Step SE Staircase & Zero-Lip Walkable Ramp
SE Overbridge Stair Foot & Paved Landing Apron (-687.8m, +268.0m, y = 0.0m)
   ↓  Continuous Brick Gate No. 4 Promenade (gate4AccessPath — zero grass gap, zero blocking walls)
SRM Gate No. 4 / Main Arch Gate (-642.3m, +255.6m — Pink-and-White Twin-Arch Gateway)
   ↓  SRM Main Arch Gate Avenue (arch-gate-avenue — 13.0m divided avenue with brick sidewalks)
Internal SRM KTR Campus Road & Sidewalk Network (25 connected roads, 96 structures)
```

### Gate Identity Distinction (Verified)

| Gateway ID | Official Identity | World `(X, Z)` | WGS84 (`Lat, Lon`) | Role & Connected Corridor |
|---|---|---|---|---|
| `main-arch-gate` | **SRM Gate No. 4 / Main Arch Gate** | `(-642.3, +255.6)` | `12.820890°N, 80.038283°E` | Primary highway campus entrance facing `nh-service-road` & NHAI Pedestrian Overbridge from Potheri Railway Station across 6-lane GST Road (NH32); leads east along `arch-gate-avenue` into SW Main Campus. |
| `gate-4-out-gate` | **SRM Out Gate (Central Avenue)** | `(-358.0, 0.0)` | `12.823200°N, 80.040902°E` | Separate internal/west-central gateway (`OSM node/14191104724`) on `main-central-avenue` & `west-lake-road` directly west of University Building (UB) and Main Bus Terminus. |

---

## 2. Highway, Overbridge & Entrance Geometry Fixes

1. **Exact Overbridge Stair-Foot Coordinate Alignment (`src/data/external/highways.ts`)**:
   - Positioned the NHAI Foot Overbridge at `FOB_ALONG_M = 46.0 m` along the `34.6° NE` NH32 corridor (`center = (-723.6m, +265.4m)`).
   - Computed `nwLandingWorld = (-750.8m, +269.1m)` at the **actual ground foot** of the `16.0 m` NW staircase (`x_local = -18.2, z_local = -20.5`) directly opposite Potheri Station Platform 3 exit stairs, and `seLandingWorld = (-687.8m, +268.0m)` at the **actual ground foot** of the `16.0 m` SE staircase (`x_local = +18.2, z_local = +31.0`), `2.7 m` outside the south brick sidewalk of `arch-gate-avenue`.
   - Added `5.4 m × 5.4 m` paved landing aprons under both stair feet so tactile footpaths meet the bottom steps with **zero grass seam**.
2. **Zero-Lip Analytical Stair-to-Skywalk Collider (`src/components/Environment/PedestrianOverbridge.tsx`)**:
   - Live browser walk testing initially detected a `0.30 m` vertical collider lip at `(-743m, +256m)` (`x_local = -3.0 m`) where the horizontal `NW Landing` cuboid overlapped `0.8 m` over the inclined stair ramp.
   - Trimmed both `NW Landing` (`x = -2.2 .. 0.0`) and `SE Landing` (`x = 0.0 .. +2.2`) horizontal cuboids to meet the inclined ramp top surface at `x = ±2.20 m, y = 6.22 m` with **`0.000 m` vertical step**, and widened side guardrail portals to `5.0 m`.
3. **NH32-to-Service-Road Vehicular Slip Lane (`src/components/Environment/ExternalEnvironment.tsx`)**:
   - Added an asphalt deceleration/merge slip lane (`along = 82 m`) with interrupted drainage kerbs connecting the SE carriageway of 6-lane divided NH32 smoothly into `nh-service-road` and `arch-gate-avenue`.

---

## 3. Fronting-Road Pedestrian Access & Domain-Isolated Route Graph

`src/data/campusMap.ts` was upgraded to eliminate blind nearest-road snapping and highway jaywalking:

1. **Registered Fronting-Road & Entrance Snapping**:
   - Every structure in `src/data/campus/buildings.ts` carries an explicit `frontingRoadId` and `entranceLocal: [lx, lz]` (transformed via `localToWorldXZ` to `entranceWorld`).
   - Added two missing real OSM internal connectors — **`bel-mba-academic-lane`** (`[-170, -76] -> [68, -76]`) and **`general-hospital-drive`** (`[420, 0] -> [426, 24] -> [426, 145]`) — giving `basic-engineering-lab`, `mba-block`, and `srm-general-hospital` (`entranceLocal: [-43.5, 0.0]`) direct `8–12 m` road frontage.
   - Every `accessWalkway` projects `entranceWorld` onto segments of **`s.frontingRoadId`**, terminates strictly at the **outer brick sidewalk / kerb edge** (`roadHalf + 1.45 m` on sidewalk avenues, never inside road medians), and is validated by `segmentCrossesAnyBuilding()` not to cross any other structure.
2. **Domain-Isolated 3D Navigation Graph (`ROAD_GRAPH` & `computeCampusRoute3D`)**:
   - Nodes are partitioned into `'west_station'`, `'overbridge'` (`y = 6.50 m`), and `'campus'` domains so proximity stitching **never** creates shortcut edges across the 6-lane divided NH32 highway.
   - Routes from Potheri Railway Station to any of the 95 campus structures deterministically climb `stationAccessPath` → `NW Overbridge Stairs` → `6.2 m Elevated Skywalk Deck` → `SE Overbridge Stairs` → `gate4AccessPath` → `SRM Gate No. 4 / Main Arch Gate` → `arch-gate-avenue`, with 3D golden navigation chevrons (`NavigationGuide3D.tsx`) rising smoothly over the bridge deck.

### Automated Audit Results (`python scripts/audit_phase3.py`)

- **Buildings Missing Pedestrian Access Walkway**: **`0`** (across all 92 non-gateway/non-monument campus buildings)
- **Walkways Crossing Another Building**: **`0`**
- **Walkways Terminating Inside Road Medians**: **`0`**
- **Road & Overbridge Graph Connected Components**: **`1`** (`570` connected nodes across station forecourt, elevated overbridge, and all 25 campus roads)

---

## 4. Live Browser Walk-Test & Multi-Angle Visual Verification

Verified live in Chromium on `http://localhost:5173/` (`tsc -b && vite build` exit code `0`, `0` console errors, `0` failed network/GLB requests):

| Waypoint Stage | Recorded Live HUD `(X, Z)` | Observed Physical & Visual Result |
|---|---|---|
| **1. Potheri Station SE Forecourt (Spawn)** | `(-768m, +269m)` | Clean view of 3-track station, tactile brick forecourt footpath, NHAI Overbridge stairs, 6-lane NH32 traffic, and pink-and-white Main Arch Gate; mission 3D chevrons lead directly up NW stairs. |
| **2. NW Overbridge Stair Foot** | `(-753m, +268m)` | Interactive *NHAI Potheri Foot Overbridge (Km 40.420)* signboard readable beside stair base; paved apron meets bottom step with zero grass gap. |
| **3. Climbing NW Overbridge Stairs** | `(-745m, +263m)` → `(-742m, +259m)` | Smooth ascent using `W` / `A` movement keys only (zero jumping). |
| **4. Transition onto & across 6.2 m Skywalk Deck** | `(-743m, +255m)` → `(-736m, +255m)` → `(-728m, +263m)` → `(-696m, +281m)` | **Zero-lip transition** onto elevated deck (`0` jumps); clear elevated view over dual 3-lane NH32 carriageways, median crash barrier, moving highway vehicles, and NH Service Road. |
| **5. SE Overbridge Stair Foot & Promenade** | `(-693m, +274m)` → `(-690m, +269m)` | Descends smoothly onto paved red-brick apron & `gate4AccessPath` promenade with zero grass gap and zero obstructing walls. |
| **6. SRM Gate No. 4 / Main Arch Gate Entry** | `(-667m, +257m)` → `(-644m, +257m)` → `(-631m, +256m)` | Walks straight under curved pink-and-white twin arch (`Arrival at Main Arch Gate` mission completed) onto `arch-gate-avenue` inside SRM KTR campus. |
