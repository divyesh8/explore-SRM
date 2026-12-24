# SRM LIFE — Campus Geography Report (1:1 Metric OpenStreetMap Edition, 2026)

## 1. Unified Geographic Coordinate System (`src/data/campus/coordinates.ts`)
All 96 structures, 23 roads, 4 roundabouts, 3 custom lake polygons, 4 covered walkways, 5 open sports/park zones, 3 parking lots, 13 food destinations, navigation routes, minimap, full-screen campus map, and 3D world geometry share **one single WGS84 local tangent-plane datum**:

| Parameter | Value | Notes |
|---|---|---|
| **Datum Anchor** | `12.8232° N, 80.0442° E` | Central SRM KTR core calibrated directly against OpenStreetMap Zoom-16 & 4× Zoom-17 quadrants |
| **World Scale** | **`1.0` (True 1:1 Uncompressed Metres)** | Zero horizontal compression — preserves authentic walking distances across the 1.25 km campus |
| **Axes Convention** | `East = +X`, `North = -Z`, `Up = +Y` | Consistent across Three.js 3D world, Mini-Map, Full-Screen Map, Inspector Grid, and Navigation Router |
| **Meters / Deg Latitude** | `110,630.0 m/deg` | WGS84 meridional radius at `12.8232° N` |
| **Meters / Deg Longitude** | `108,544.4 m/deg` | `111,320 * cos(12.8232°)` |
| **Reconstructed Extent** | **1,252 m E–W × 744 m N–S** (`X ∈ [-727.5, +524.9]`, `Z ∈ [-316.8, +427.3]`) | Full bounds `X ∈ [-860, +920]`, `Z ∈ [-480, +650]` including 3 lakes & Potheri Railway Station |

---

## 2. Real OpenStreetMap Campus Zones & Spatial Relationships

### A. Transit & Western Frontage (NH32 / Potheri)
- **Grand Southern Trunk Road (NH32)**: Runs diagonally ~35.2° NE along the entire NW boundary (`[-790, 385]` → `[-210, -430]`), parallel to the Chennai–Chengalpattu suburban railway corridor (`[-825, 362]` → `[-245, -455]`).
- **Potheri Suburban Railway Station (POTI)**: Positioned outside the campus on the NW side of NH32 directly opposite **SRM Main Arch Gate** (`arch-gate-avenue`).
- **SRM Gate No. 4 / Out Gate (`x = -358, z = 0`)**: Straddles `main-central-avenue` right at `SRM Out Gate Bus Stop` east of the Western Triangular Lake.
- **SRM Hotel & Sai Temple**: Placed along the east side of `west-lake-road` (`x ≈ -335`), NW of University Building and directly west of the 5 outdoor tennis/basketball courts (`nw-sports-courts`).

### B. Three Defining OpenStreetMap Water Bodies (`WATER_POLYGONS`)
1. **SRM Western Lake (Potheri Tank — Triangular Wedge)**: Tucked between diagonal NH32 on the NW and `west-lake-road` (`x ≈ -380`) on the East (`z ∈ [-185, +152]`), separating SW Main Campus from SRM Hotel / UB / Park.
2. **Potheri Lake (Southern Perimeter)**: Expansive southern water body spanning the entire southern border (`z ∈ [+368, +625]`) directly south of `potheri-lake-perimeter-road` and the southern hostel lakefront row (Agasthiyar, Mullai, Thamarai, Malligai, M Block, N Block).
3. **SRM Eastern Lake**: Diagonal NE–SW lake along the far eastern campus boundary (`x ∈ [+608, +895]`), directly east of `SRM General Hospital`, `D-Block Mens Hostel`, and `Maintenance Department`.

### C. Four Primary Internal Arteries (True E–W & N–S Campus Grid)
1. **SRM Central Avenue (`z = 0`, 14 m wide + median)**: `Gate 4 / Out Gate (-358, 0)` → `UB & Central Library (North)` / `Campus Park & Meenakshi Hostel (South)` → `Ganesh Temple & Banks` → `Java Food Court (NW)` → **Clock Tower Roundabout (`+68, 0`)** → `Vendhar Square & North Stadium (North)` / `South Football Field & Aquatic Pool (South)` → `SRM Hospital Junction (+340, 0)` → `SRM General Hospital (+482, +24)`.
2. **SRM Auditorium Road (`z = -155`, 12 m wide + median)**: Parallel E–W northern academic spine directly south of **`SRM Tech Park I`**, **`Tech Park II` (separate orange tower)**, and **`Dr. T. P. Ganesan Auditorium`**, and north of `Chemical Block`, `B.Arch A / Architecture / B.Arch B`, `Vendhar Square`, and `A.G. Milkha Singh North Stadium`.
3. **Swami Vivekananda & Clock Tower Road (`x = +68`, 12 m wide)**: Central N–S axis linking `C. V. Raman Research Park` (`z = -295`) → **`Vendhar Museum (Oct 2024)`** → `Clock Tower Roundabout (68, 0)` → `Sannasi / Shiva Temple` → `M Block & N Block Hostels` → `Potheri Lakefront Road (z = +335)`.
4. **PF HOSTEL ROAD (`x = +340`, 12.5 m wide)**: Major Eastern N–S arterial separating Sports/N-Block (West) from `SRM Global Hospitals`, **5-Spoke Star `SRM General Hospital`**, **Curved Crescent `SRM Medical College Hospital`**, `Dental College`, `NRI Premium & Green Pearl Hostels`, and `D-Block Mens Hostel` (East).

### D. SW Main Campus (All 21 Engineering & Hangar Blocks)
- Positioned cleanly **south of the Western Triangular Lake** along angled college roads (`sw-main-north-rd`, `sw-main-spine-rd`, `sw-main-south-rd`, `sw-main-cross-rd`, `sw-hangar-connector`), containing individually sited footprints for Hi-Tech (`G+6`), Main Block (`G+3`), CRC (`G+8`), Electrical Sciences (`G+3`), Mechanical A–E (`G+3` down to Ground), Automobile (`G+2`), Old Library/Civil (`G+3`), PG Block (`G+3`), Admin, Estate Office, Aarush, Abdul Kalam, Structural Lab, Structural Testing Lab, Main Canteen (`G+4`), plus **Mechanical Hangar (`G+1`)** and **Aerospace Hangar (`G+1`)** fronting `west-lake-road`.

### E. Residential Hostel Clusters (24 Distinct Blocks)
- **Park East**: `Meenakshi Women's Hostel` on the east border of Campus Park (zero buildings inside Campus Park).
- **Central Men's Column (exact OSM N→S order)**: `Mosque & Church` → `Kaari` → `Oori` → `Adhiyaman` → `Nelson Mandela (Enterable Lobby)` → `Agasthiyar` (with `Paari` & `Men's Hostel Mess` across the avenue).
- **Sannasi Middle Column**: `Sannasi C`, `Sannasi A`, `Sannasi B`, `Sannasi Mess`, `Shiva Temple`, `Began Hostel`.
- **Southern Potheri Lakefront Row**: `M Block / Kopperundevi (G+15)`, `Kalpana Chawla`, `Manoranjitham`, **`N Block Premium AC Men's Hostel (G+19, 66.5 m tall, Enterable Lobby)`**, `Senbagam`, `Mullai`, `Thamarai`, `Malligai`, `Girls Hostel Mess`.
- **NE International & Lakeside**: `ESQ A & B`, `NRI Premium International Hostel`, `Green Pearl International Hostel`, `Vanga Laundry`, and lakeside `D-Block Mens Hostel`.

---

## 3. Automated Geospatial Integrity Verification
Executed via `python scripts/campus_registry_data.py` using 2D Separating Axis Theorem (SAT) oriented-polygon collision checks:
- **96 / 96 structures**: **0 building-vs-building overlaps** (`>= 2.0 m` minimum clearance enforced).
- **23 / 23 roads & 4 roundabouts**: **0 road-vs-building intrusions** (only straddling gateways `main-arch-gate`, `gate-4-out-gate`, and central `clock-tower` inside its roundabout exempt).
- **3 / 3 water polygons**: **0 buildings overlapping Western Lake, Potheri Lake, or Eastern Lake**.
- **Open Spaces**: **0 buildings inside Campus Park or A.G. Milkha Singh North Stadium**.
- **Data Modules Emitted**:
  - `src/data/campus/coordinates.ts`
  - `src/data/campus/roads.ts`
  - `src/data/campus/buildings.ts`
  - `src/data/campus/hostels.ts`
  - `src/data/campus/food.ts`
  - `src/data/campus/facilities.ts`
  - `src/data/campus/landmarks.ts`
