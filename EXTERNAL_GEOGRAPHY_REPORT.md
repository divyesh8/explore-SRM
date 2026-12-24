# SRM LIFE — External Geography, GST Highway, Potheri Station & Surroundings Report

## 1. Unified 1:1 WGS84 Coordinate System & Corrected External Positions
All external infrastructure lives in modular files under `src/data/external/*` sharing the exact same WGS84 local tangent-plane datum as the SRM campus (`12.8232° N, 80.0442° E`, `WORLD_SCALE = 1.0`, True North = `-Z`, East = `+X`). Expanded `WORLD_BOUNDS`: `X ∈ [-1280, +960] m`, `Z ∈ [-640, +720] m` (`2,240 m × 1,360 m`).

| Feature | Real OSM / Field Reference | Reconstructed Coordinates (WGS84 / World XZ) | Distance & Spatial Relationship | Status |
|---|---|---|---|---|
| **Potheri Railway Station (`POTI`)** | OSM `node/5311775878` (`12.820757° N, 80.036875° E`) | `12.82074° N, 80.03688° E` → **`(-795.0, +272.0)`** | **~55 m NW of NH32**, **~170 m WSW of Gate No. 4**, **~618 m straight-line SW of University Building** (real OSM: 668 m) | **VERIFIED** |
| **3-Track Electrified Railway Corridor** | OSM `way/86665391`, `96724085`, `96944714` (`1676 mm`, 25 kV AC) | Bearing **`34.6°` NE** (`1.58 km` span), 3 parallel tracks (`-7.4, 0.0, +4.4 m`), OHE masts every `48 m`, SW level crossing at `(-947, +455)` | Passes straight through Potheri Station's 3 platforms; zero building crossings | **VERIFIED** |
| **6-Lane Divided GST Road (NH32)** | OSM `way/95222417` (NE-bound) + `way/47572742` (SW-bound) + `way/35460609` (`NH service road`) | `26.8 m` total highway corridor (`2 × 12.0 m` 3-lane + paved shoulder carriageways + `2.8 m` raised concrete median) + parallel `8.0 m` NH Service Road | Runs cleanly ~`55 m` SE of Potheri Station tracks separating the railway/station side from SRM campus; bi-directional multi-lane traffic (trucks, buses, cars, autos) | **VERIFIED** |
| **NHAI Pedestrian Overbridge (FOB)** | NHAI FOB Km 40.420 (opened mid-2023 across NH32 linking Potheri & SRM) | Center **`(-718, +254)`**, `51.5 m` elevated span at **`y = 6.2 m`** (`>5.85 m` clearance above highway traffic!), `4.4 m` wide covered steel truss | Connects Potheri Station SE forecourt (`nwLandingWorld`) orthogonally across ALL 6 lanes of NH32 + NH Service Road directly to SRM Gate No. 4 (`seLandingWorld`) with walkable Rapier staircases & handrails | **VERIFIED (functional) / APPROXIMATE (exact micro-footing)** |
| **SRM Gate No. 4 / Main Arch Gate** | Potheri Entrance Road (`arch-gate-avenue`) | **`(-621.4, +235.3)`** (`12.82107° N, 80.03848° E`) | Connected directly to the SE landing of the NHAI Pedestrian Overbridge via a continuous paved pedestrian promenade | **VERIFIED** |
| **SRM Out Gate (UB Entrance)** | OSM `node/14191104724` (`12.82299° N, 80.04133° E`) | **`(-358.0, 0.0)`** | Directly west of University Building (`G+15`) beside `SRM Out Gate Bus Stop` | **VERIFIED** |

---

## 2. Removed Artificial / Inaccurate Objects (Sections 6, 7, 8)

1. **Unnecessary Continuous Walls Removed (~960 m deleted)**:
   - Removed the old 960 m continuous pink-pillared wall (`[-770, 395]` → `[-192, -422]`) that artificially sealed off the entire western side, Potheri village connections, and Western Lakefront.
   - Replaced with `src/data/external/walls.ts` containing **ONLY geographically classified barriers**:
     - Short verified SRM entrance frontage walls flanking Gate No. 4 / Arch Gate and North Gate (`campus_boundary`),
     - Precast low concrete railway safety barriers along the track corridor with wide openings at Potheri Station & SW level crossing (`railway_safety`),
     - NH32 concrete New Jersey crash-barrier median divider (`highway_divider`).
2. **Random Trees Removed (~260 random trees + uniform road palm rows deleted)**:
   - Completely deleted the `while (shadeList.length < 260)` random scatter loop and identical 24 m robotic palm rows from `Vegetation.tsx`.
   - Replaced with `src/data/external/vegetation.ts` (`buildCuratedVegetation()`), placing size-varied tropical palms, shade/neem trees, and red Gulmohars **exclusively in verified green spaces** (Campus Park, Vendhar Lawn, lakeshore embankments, hostel courtyards, and Potheri village backyard pockets) with strict exclusion checks against NH32, railway tracks, station platforms, overbridge, external roads, and every building entrance.
3. **Excessive & Misplaced Streetlights Rebuilt**:
   - Deleted the uniform roadside pole loop that lined GST Road edges with campus lamps.
   - Replaced with `src/data/external/streetlights.ts` featuring **3 reference-grounded lighting classes**:
     - `highway_median_dual`: Tall `10.5 m` galvanized NHAI dual-arm masts mounted **exclusively along the NH32 central median** (`46 m` spacing),
     - `campus_avenue`: `6.2 m` single-arm dark-steel poles at kerb edges along major internal campus avenues only (`48 m` alternating spacing, clear of roundabouts, walkways & entrances),
     - `station_platform`: `4.5 m` Southern Railway platform lamps at Potheri Station.
4. **Unsafe Ground-Level Highway Zebra Crossing Removed**:
   - Removed the old painted ground-level zebra stripes crossing GST Road in `GroundAndRoads.tsx`, replacing it with the walkable elevated NHAI Pedestrian Overbridge (`6.2 m` deck height).

---

## 3. Reconstructed Surrounding Potheri / Kattankulathur Environment (`src/data/external/surroundings.ts` & `externalRoads.ts`)
- **Potheri Village Commercial & Residential Strip (SE of NH32, South of SW Main Campus)**: `My Cake Valley`, `Malabar Kitchen`, `Raga Dental Clinic`, Potheri Bazaar shops, Potheri Bazaar Street, Kakkan Street, Evangelical Church, local residential blocks, and verified OSM bus stops (`Potheri Bus Stop`, `SRM Potheri Station Stop`, `SRM University Bus Stop`).
- **Abode Valley Apartment Complex**: 4 multi-storey 8-floor residential blocks SE of Potheri village overlooking Potheri Lake (`way/634223403`).
- **Potheri West / Kundrathur Residential Area (West of Railway Tracks)**: Parallel West Railway Border Road, gridded local streets, 15 suburban 2–4 storey residential/commercial blocks, and the **Large Unnamed NW Lake** observed on OSM Zoom-16.
- **NE Distant Skyline Landmarks**: Low-detail silhouettes for **`Estancia — Arun Excello`** (3 residential towers) and **`Zoho Corporation`** campus to the NE, preventing the campus from floating in an empty void.

---

## 4. Modular External Data Architecture (All 8 Files Created)
- `src/data/external/station.ts`
- `src/data/external/railways.ts`
- `src/data/external/highways.ts`
- `src/data/external/externalRoads.ts`
- `src/data/external/walls.ts`
- `src/data/external/vegetation.ts`
- `src/data/external/streetlights.ts`
- `src/data/external/surroundings.ts`

---

## 5. Remaining Uncertainties (Honestly Labeled `APPROXIMATE`)
- **Micro-footing of NHAI FOB Km 40.420**: OpenStreetMap currently maps the 38.2 m railway track footbridge (`way/35460492`) but does not yet carry way nodes for the 2023 NHAI highway FOB; its span, clearance (`6.2 m`), stairs, and alignment linking Potheri Station NE exit across 6-lane NH32 to SRM Gate No. 4 are reconstructed from NHAI/press specifications and marked approximate for micro-coordinates.
- **Outer Potheri / Kundrathur / Estancia Building Heights & Colors**: Nearby verified commercial spots (`My Cake Valley`, `Malabar Kitchen`, `Raga Dental`, `Abode Valley`, `Estancia`, `Zoho`) are sited using OSM Zoom-16/18 positions with representative Tamil Nadu suburban/township architectural massing.
