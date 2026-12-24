# SRM LIFE — Campus Alignment Verification Report (1:1 Metric 2026 OSM Build)

## 1. Automated Geometric & Geospatial Audit (`python scripts/campus_registry_data.py`)
Every single building, road, roundabout, lake polygon, and open space is validated via 2D Separating Axis Theorem (SAT) oriented-polygon tests before TypeScript modules are emitted:

| Check | Result | Metric Detail |
|---|---|---|
| **Building-vs-Building Clearance** | **PASS (0 overlaps)** | 96 structures checked pairwise (`>= 2.0 m` minimum clearance) |
| **Building-vs-Road Clearance** | **PASS (0 intrusions)** | 23 roads checked per segment (only straddling gateways `main-arch-gate`, `gate-4-out-gate` & central `clock-tower` exempt) |
| **Roundabout Clearance** | **PASS (0 hits)** | 4 circular roundabouts verified clear of surrounding structures |
| **Water-Body Integrity** | **PASS (0 intrusions)** | 3 custom OSM lakes (Western Lake, Southern Potheri Lake, Eastern Lake) contain 0 buildings & 0 trees |
| **Open-Space Integrity** | **PASS (0 intrusions)** | SRM Campus Park & A.G. Milkha Singh North Stadium contain 0 buildings |
| **3D / Map Coordinate Parity** | **100% Unified** | Single source of truth in `src/data/campus/*` (`WORLD_SCALE = 1.0`, `12.8232° N, 80.0442° E`) |
| **Compiled GLBs & Physics** | **96 GLBs / 1,123 Colliders** | `11.79 MB` total binary glTF 2.0 assets across `public/models/buildings/` |

---

## 2. Live Browser & Visual Inspection Results (`http://localhost:5173/`)
Verified via automated browser QA (`1600 × 900`, headless WebGL):
- **Console Errors**: `0`
- **React / Runtime Warnings**: `0`
- **Main Menu & Arch Gate Spawn**: PASS — Pink-and-white Arch Gate, Officer Selvam security guard, Indian black-and-white kerbs, wide terracotta-brick sidewalks, tactile yellow guidance strips, and moving SRM campus buses & traffic verified.
- **Top-Down Orthographic Inspection (`Top [T]` + `Grid [F3]`)**: PASS — True North (`-Z`) arrow UP; all 3 lakes, North Orange Stadium, 5-spoke SRM General Hospital, curved Medical College Hospital, diagonal NH32, E–W/N–S road grid, and 96 yellow polygon footprints align cleanly with 0 overlaps.
- **360° Building Inspection Camera (`Inspect [B]`)**: PASS — Verified live telemetry (`W×D×H`, floors, rotation, WGS84 coords) and 3D silhouettes on `Vendhar Museum (2024)` (`42×31×11.5m`), `SRM General Hospital` (`92×86×26.5m`, 5-spoke radial + helipad `H`), and `N Block Hostel (G+19)` (`36×48×66.5m`, 20 floors).
- **Enterable Interior Walkthrough (`Vendhar Museum Oct 2024`)**: PASS — Walked through the colonnade into the gallery containing reception desk, bronze sculpture plinths, scale rocket space exhibit, AI cinema screen, heritage display wall, collectible token, and mission completion trigger.
- **Map `Compare OSM` & Teleport Fixes Applied**: Fixed `Compare OSM` split container from un-constrained flex to strict `grid grid-cols-1 lg:grid-cols-2` with `min-w-0` to eliminate overlap, updated teleport spawn facing to automatically face inward toward each building's entrance, and synced Main Menu copy to `96` structures.

---

## 3. Comparison vs. Reference Experience (`https://srm.airak.in/`)
| Dimension | `srm.airak.in` Benchmark | SRM LIFE (2026 1:1 OSM Build) |
|---|---|---|
| **Geographic Scope** | Central corridor core (UB, Java, Clock Tower, Tech Park I/II) | **Full 1.25 km × 0.74 km 1:1 OSM campus** (96 structures, 23 roads, 3 lakes, Potheri Station, SW Main Campus, 24 Hostels, Eastern Hospitals) |
| **2024–2026 Currency** | Omits Vendhar Museum (Oct 2024) & G+19 N Block | Includes **Vendhar Museum (Oct 2024)**, **SRM School of Law (2025)**, and **G+19 N Block** |
| **Enterable Interiors** | Exterior-only shells | **15 walkable enterable interiors** (UB + Canteen, Library, Tech Park I + 650-Seat Canteen + AI Lab, Vendhar Museum, Auditorium, Java, Vendhar Square, N Block & Nelson Mandela Lobbies, Balaji Stores, CRC-101, Hangars) |
| **Streetscape & Living Campus** | Brick sidewalks, kerbs, parked scooters, moving buses | Brick sidewalks, black-and-white Indian kerbs, tactile yellow strips, drainage grates, 4 covered walkways, bus shelters, terracotta palm planters, red Gulmohars, moving SRM buses/cars/autos, security guards & NPCs |
| **Developer Inspection Tools** | None | **3-Mode Inspector (`Play` / `Top-Down Ortho [T]` / `360° Building [B]`)**, WGS84 Grid (`F3`), and **Side-by-Side `Compare OSM` Map** |
