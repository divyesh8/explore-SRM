# SRM LIFE — Phase 3 Architecture Reconstruction Report

## 1. Executive Summary

Phase 3 audited and reconstructed the 3D architectural assets, 1:1 WGS84 geographical alignments, fronting-road pedestrian access paths, and inspection/debug tooling across the entire **SRM Institute of Science and Technology, Kattankulathur (SRM KTR)** digital campus.

| Metric | Phase 3 Verified Result |
|---|---|
| **Coordinate Datum & Scale** | WGS84 `12.8232° N, 80.0442° E` (`WORLD_SCALE = 1.0`, True North = `-Z`, East = `+X`) |
| **Compiled `.glb` Building Assets** | **96 / 96** binary glTF 2.0 models (`11.47 MB` total) in `public/models/buildings/` |
| **Analytical Rapier Colliders** | **1,203** local oriented cuboid colliders across **96** structures (`src/data/generatedBuildingColliders.ts`) |
| **Missing GLBs / Degenerate Normals** | **0** missing assets, **0** degenerate normals (`badN = 0`), **0** underground protrusions (`minY >= 0.00`) |
| **GLB Dimension / Pivot Discrepancies** | **0 / 96** (all 6 audit discrepancies resolved) |
| **SAT Footprint / Road / Lake Overlaps** | **0** overlaps across 96 structures, 25 internal/service roads, and 3 campus lakes |
| **Distinct Architectural Builders (`archType`)** | **48** distinct architectural builders/variants (eliminating generic box repetition across Priority 1 & Priority 2) |

---

## 2. Binary GLB Audit Defects Fixed in Phase 3

Before modifying assets, `scripts/audit_phase3.py` parsed the binary glTF JSON and float vertex/normal buffers of all 96 `.glb` files in `public/models/buildings/`:

1. **Accessibility Ramp Underground Protrusion (`minY = -0.07 m`)**: Replaced tilted box slabs in `_add_access_ramp` with stepped grounded concrete prism segments (`minY = 0.00 m`) paired with a smooth inclined Rapier ramp collider.
2. **SRM School of Law Moot-Court Drum Protrusion (`minY = -0.12 m`)**: Centered the neoclassical moot-court drum at `cy = 0.5 + H * 0.5` (`height = H`) above the `0.50 m` red-granite plinth (`minY = 0.00 m`).
3. **SRM Main Arch Gate & SRM Out Gate Exterior Signage & Portal Clearance**:
   - Repositioned the security guard booth onto the `1.56 m` central median island behind the central arch pier so **both** twin vehicle carriageways and **both** outer pedestrian wicket portals remain 100% open and walkable (`piv = (0.0, 0.0)`).
   - Moved exterior fascia `SignBanner` planes in `SRMCampusBuildings.tsx` from `x = ±1.35 m` (previously recessed inside the `3.40 m` pink arch beam) to `x = ±1.78 m` (`main-arch-gate`) and `x = ±1.62 m` (`gate-4-out-gate`), making signage crisply readable from normal gameplay distance.
   - Separated signage identity between **SRM Gate No. 4 / Main Arch Gate** (GST Road / Potheri Overbridge entry) and **SRM Out Gate** (Central Avenue west of University Building).
4. **Proportional Canopy & Stair Projections (`crc-block`, `police-outpost`, `campus-post-office`, `estate-office`, `aarush-block`)**: Scaled entrance step runs and porch canopies proportionally to building depth (`min(2.0, D * 0.12)`) and tucked CRC's rear stair core cleanly into its registered T-footprint (`0` GLB discrepancies).
5. **Landmark Height & Massing Corrections**:
   - `vendhar-square`: Upgraded from a single-level courtyard (`4.7 m`) to its true two-level `G+1` (`7.8 m`) student café plaza with an upper dining terrace and steel sun-pergola rafters.
   - `aquatic-complex`: Added the `7.4 m` cantilevered tensile spectator canopy over the 3-tier bleachers framing the 8-lane Olympic swimming pool.

---

## 3. Priority 1 Major Landmarks — Reconstruction Matrix

| ID | Official Structure | Zone | WGS84 (`Lat, Lon`) | World `(X, Z)` | Footprint & Height | Bespoke Architectural Identity (`build_all_85_glbs.py`) | Reference Sources & Status |
|---|---|---|---|---|---|---|---|
| `main-arch-gate` | **SRM Gate No. 4 / Main Arch Gate** | Transit & Frontage | `12.820890°N, 80.038283°E` | `(-642.3, 255.6)` | `10×28 m`, `11.5 m` (`RECT`) | Curved 5-segment twin-carriageway pink-and-white masonry arches, central pier + guard cabin, flanking walkable pedestrian wicket portals, raised boom barriers, circular blue-gold SRMIST seal | OSM `way/arch-gate`, Gate 4 photos, 2025–26 campus tour — **VERIFIED** |
| `potheri-station` | **Potheri Suburban Railway Station (POTI)** | Transit & Frontage | `12.820741°N, 80.036876°E` | `(-795.0, 272.0)` | `148×26 m`, `10.2 m` (`RECT`) | 3 parallel broad-gauge (`1.676 m`) electrified tracks, 3 platforms with Southern Railway blue pitched roofs, yellow `POTHERI` totems, SE Platform 3 ticket building, walkable OSM `way/35460492` track footbridge | OSM `node/5311775878`, satellite & station photos — **VERIFIED** |
| `university-building` | **University Administrative Building (UB)** | Annexure II | `12.823539°N, 80.041784°E` | `(-262.2, -37.5)` | `72×46 m`, `58.5 m` (`G+15`, `H`) | Monumental stepped `G+15` H-wing administrative tower, continuous vertical deep-blue curtain-glass strips, pink accent bands, rear glass lift cylinder, walkable ground atrium & UB Canteen | OSM Quadrant A, Plus Code `R2FR+CRC`, SRMIST PDF (`4,66,419 sq.ft.`) — **VERIFIED** |
| `central-library` | **SRM Central Library** | Annexure II | `12.823498°N, 80.042333°E` | `(-202.6, -33.0)` | `36×28 m`, `16.8 m` (`G+3`, `T`) | Standalone `G+3` T-plan library ~60 m east of UB, cantilevered upper reading levels, cyan curtain glazing with vertical blue fins, walkable RFID turnstiles, reading tables & 6 book-stack aisles | OSM book node, Plus Code `R2FR+CXX`, official library tour — **VERIFIED** |
| `clock-tower` | **SRM Clock Tower** | Annexure II | `12.823200°N, 80.044826°E` | `(68.0, 0.0)` | `14×14 m`, `18.5 m` (`OCT`) | Four-face octagonal cream-and-pink monumental clock spire centered inside the `40 m` outer-diameter Central Avenue / Swami Vivekananda Rd roundabout | OSM Quadrant B, Plus Code `R2FV+5WG` — **VERIFIED** |
| `java-food-court` | **Java Green / Java Food Court** | Annexure II | `12.823489°N, 80.044348°E` | `(16.0, -32.0)` | `44×30 m`, `6.4 m` (`U`) | Forest-green pitched open-air canopy pavilion NW of Clock Tower, 20+ colorful multi-brand food stalls around a red-tile courtyard with open-air dining tables | OSM amenity icon & Java Bus Stop, campus walkthroughs — **VERIFIED** |
| `vendhar-square` | **Vendhar Square Café & Hangout Plaza** | Annexure II | `12.822500°N, 80.045966°E` | `(191.8, -77.5)` | `42×28 m`, `7.8 m` (`G+1`, `U`) | Separate `G+1` U-courtyard student hangout NE of Clock Tower (`vendhar-promenade-ns`), ground bakery/grill kiosks, walkable upper café terrace & steel sun-pergola | OSM Quadrant B, Plus Code `R2FW+83` — **VERIFIED** |
| `vendhar-museum` | **Vendhar Museum (Oct 2024)** | Annexure I | `12.824181°N, 80.045102°E` | `(98.0, -108.5)` | `42×31 m`, `11.5 m` (`G+1`, `U`) | Inaugurated Oct 17, 2024 on Swami Vivekananda Rd (`14,000 sq.ft.`); grand gold-and-navy cultural colonnade, walkable sculpture gallery, Space/ISRO pod & AI Cinema wing | SRMIST 2024–25 Annual Report, Plus Code `R2FV+QX7` — **VERIFIED** |
| `tech-park` | **SRM Tech Park I** | Annexure I | `12.824958°N, 80.045408°E` | `(131.2, -194.5)` | `62×45 m`, `60.0 m` (`G+15`, `H`) | Iconic `G+15` yellow-and-blue twin-wing technology tower with alternating vertical deep-blue glass strips, pink horizontal spandrel bands & skybridges, walkable atrium & 650-seat ground canteen | OSM Quadrant B, Plus Code `R2FW+56`, SRMIST PDF (`4,90,515 sq.ft.`) — **VERIFIED** |
| `tech-park-2` | **SRM Tech Park II** | Annexure I | `12.824908°N, 80.046222°E` | `(219.5, -189.0)` | `46×30 m`, `57.5 m` (`G+15`, `L`) | Separate `G+15` L-stepped orange technology tower immediately east of Tech Park I with cyan curtain glazing, white floor bands & bold orange arch entrance portal | OSM Quadrant B, `srm.airak.in` & campus photos — **VERIFIED** |
| `tp-ganesan-auditorium` | **Dr. T. P. Ganesan Auditorium** | Annexure I | `12.824967°N, 80.043934°E` | `(-28.9, -195.5)` | `58×52 m`, `20.5 m` (`TRAP`) | Fan-shaped 3,000+ seat auditorium complex with grand colonnade portico, rear fly-tower, twin climbable exterior side ramps, and Mini Halls I & II nested beneath ramp landings | OSM Quadrant A/B, Plus Code `R2FR+WHV` — **VERIFIED** |
| `srm-general-hospital` | **SRM General Hospital (5-Spoke)** | Medical & Facilities | `12.822983°N, 80.048640°E` | `(482.0, 24.0)` | `92×86 m`, `26.5 m` (`G+6`, `STAR`) | Exact 5-spoke radial star clinical wings radiating from a central octagonal core with rooftop helipad (`H`), west ambulance canopy on `general-hospital-drive`, and F-Block food court | OSM Quadrant D radial star polygon — **VERIFIED** |

---

## 4. Priority 2 Academic, Engineering & Research Blocks — Bespoke Reconstruction Matrix

Every Priority 2 academic and engineering block was upgraded from shared templates to a dedicated architectural builder in `scripts/build_all_85_glbs.py` with distinct massing, roof profile, facade articulation, and fronting-road entrance alignment:

| ID | Academic / Research Block | Zone & Fronting Road | World `(X, Z)` | Footprint & Floors | Bespoke Architectural Features | Status |
|---|---|---|---|---|---|---|
| `hitech-block` | **Hi-Tech Engineering Block** | Main Campus (`sw-main-north-rd`) | `(-519.6, 200.6)` | `48×26 m`, `G+6` (`26.2 m`, `H`) | Twin 7-storey H-wings with full-height vertical silver brise-soleil fins, projecting central silver-ACP & cobalt-glass lift core, double-height pillared portico | **VERIFIED** (`103,345 sq.ft.`) |
| `main-block` | **Main Academic Block** | Main Campus (`sw-main-spine-rd`) | `(-521.4, 307.6)` | `44×22 m`, `G+3` (`15.4 m`, `U`) | Foundational SRM institutional sand-and-terracotta U-courtyard, continuous recessed open-air pillared verandahs on all 4 floors, classical 4-column pediment portico | **VERIFIED** (`41,127 sq.ft.`) |
| `crc-block` | **CRC Block (Class Room Complex)** | Main Campus (`sw-main-spine-rd`) | `(-477.7, 332.9)` | `28×17 m`, `G+8` (`33.8 m`, `T`) | Tall 9-level vertical classroom tower (over twice the height of Main Block), rear terracotta T-stair core, walkable ground-floor Smart Lecture Hall `CRC-101` | **APPROXIMATE** (`40,018 sq.ft.`) |
| `es-block` | **Electrical Sciences Block (ES)** | Main Campus (`sw-main-south-rd`) | `(-551.1, 412.2)` | `46×25 m`, `G+3` (`15.6 m`, `U`) | Cream-and-blue U-courtyard wings, ground-floor dark steel HV transformer louver bays, twin projecting blue corner towers, **2nd/3rd-floor glazed skybridge** across courtyard | **VERIFIED** (`55,483 sq.ft.`) |
| `mech-a-block` | **Mechanical 'A' Block** | Main Campus (`sw-main-north-rd`) | `(-482.2, 177.2)` | `27×16 m`, `G+3` (`15.0 m`, `RECT`) | Sand-and-blue engineering facade with deep boxed white concrete sun-hood window frames and blue lab spandrel fascia | **VERIFIED** (`18,212 sq.ft.`) |
| `mech-b-block` | **Mechanical 'B' Block** | Main Campus (`sw-main-north-rd`) | `(-440.1, 213.7)` | `33×19 m`, `G+3` (`15.2 m`, `L`) | Separate L-wing mechanical block featuring a cylindrical terracotta-and-glass corner stairwell rotunda drum at the L-junction | **VERIFIED** (`29,201 sq.ft.`) |
| `mech-c-block` | **Mechanical 'C' Block** | Main Campus (`sw-main-north-rd`) | `(-511.2, 238.1)` | `27×16 m`, `G+3` (`15.0 m`, `RECT`) | Warm ochre engineering masonry articulated with rhythmic full-height vertical terracotta fin buttresses | **APPROXIMATE** (`18,998 sq.ft.`) |
| `mech-d-block` | **Mechanical 'D' Block** | Main Campus (`sw-main-north-rd`) | `(-476.3, 212.1)` | `24×14 m`, `G+2` (`11.4 m`, `RECT`) | Distinctly lower `G+2` fluids/thermal laboratory block with wide ground-floor double equipment doors | **APPROXIMATE** (`9,948 sq.ft.`) |
| `mech-e-block` | **Mechanical 'E' Workshop** | Main Campus (`sw-main-north-rd`) | `(-401.7, 238.0)` | `30×18 m`, `Ground` (`5.8 m`, `RECT`) | Low-rise single-storey brick-and-concrete workshop with sawtooth north-light factory skylights | **APPROXIMATE** (`7,866 sq.ft.`) |
| `mechanical-hangar` | **Mechanical Engineering Hangar** | Main Campus (`west-lake-road`) | `(-393.3, 187.8)` | `46×25 m`, `G+1` (`11.5 m`, `RECT`) | Wide-span curved blue barrel-vault industrial workshop facing West Lake Rd, high clerestory strip, overhead crane beam & CNC machine bays | **VERIFIED** (`28,554 sq.ft.`) |
| `aerospace-hangar` | **Aerospace Engineering Hangar** | Main Campus (`west-lake-road`) | `(-381.5, 285.4)` | `46×25 m`, `G+1` (`12.2 m`, `RECT`) | Wide-span pitched steel-truss silver aircraft hangar south of Mechanical Hangar, `16 m` open sliding bay doors & trainer aircraft inside | **VERIFIED** (`28,238 sq.ft.`) |
| `automobile-block` | **Automobile Engineering Block** | Main Campus (`sw-main-south-rd`) | `(-441.5, 414.5)` | `38×22 m`, `G+2` (`11.8 m`, `L`) | High-bay raw concrete ground floor with steel automotive dynamometer roller-shutter doors, upper 2 floors of ochre/charcoal ribbon glazing & exhaust stacks | **APPROXIMATE** (`33,963 sq.ft.`) |
| `basic-engineering-lab` | **Basic Engineering Lab (BEL Lab)** | Annexure I (`bel-mba-academic-lane`) | `(-117.6, -49.2)` | `38×28 m`, `G+5` (`22.4 m`, `U`) | Symmetrical 6-storey sand-and-blue U-courtyard laboratory wings on `bel-mba-academic-lane`, vertical blue lab exhaust pilasters & central glazed bridge | **VERIFIED** (`80,842 sq.ft.`) |
| `mba-block` | **School of Management (MBA)** | Annexure I (`bel-mba-academic-lane`) | `(-36.7, -49.2)` | `38×28 m`, `G+4` (`18.8 m`, `L`) | 5-storey cream-and-gold management L-block east of BEL Lab with semicircular gold executive rotunda entrance canopy on twin columns | **VERIFIED** (`66,933 sq.ft.`) |
| `architecture-block` + `barch-a/b-block` | **School of Architecture (SAID) & B.Arch A/B** | Annexure I (`srm-auditorium-road`) | `(-51.0, -129.0)` (`A: -103.4`, `B: -3.4`) | `36×24 m` (`G+5`), `24×16 m` (`G+3`), `22×16 m` (`G+1`) | Three separate design-studio structures: exposed red-brick lower studios, cantilevered raw-concrete upper studio on pilotis, vertical white fins & sawtooth skylights | **VERIFIED / APPROXIMATE** |
| `bioengineering-block` | **School of Bioengineering / Biotech** | Annexure I (`srm-auditorium-road`) | `(-255.2, -125.0)` | `46×30 m`, `G+6` (`26.2 m`, `H`) | 7-storey white & bio-teal H-wing research complex with vertical teal brise-soleil fins, stainless fume-hood stacks & **pitched-glass rooftop botanical conservatory** | **VERIFIED** (`118,520 sq.ft.`) |
| `cv-raman-research` | **Sir C. V. Raman Research Park** | Annexure I (`north-research-road`) | `(-51.0, -326.2)` | `74×34 m`, `G+9` (`36.5 m`, `L`) | Sleek 10-storey silver-ACP & cobalt curtain-wall L-wing research flagship with a full-height cylindrical glass corner rotunda | **VERIFIED** |
| `srm-school-of-law` | **SRM School of Law (2025)** | Annexure I (`north-research-road`) | `(-232.5, -321.2)` | `40×24 m`, `G+4` (`19.2 m`, `U`) | Civic neoclassical 6-column double-height portico colonnade framing a central cylindrical moot-court rotunda drum | **APPROXIMATE** (2025 addition) |

---

## 5. Hostels, Medical, Sports & Worship Clusters

- **Residential Hostel Clusters (`src/data/campus/hostels.ts`, 24 structures)**:
  - *Central-South Men's Column (`ub-hostels-ns-avenue`)*: **Kaari**, **Oori**, **Adhiyaman**, **Nelson Mandela** (enterable reception lobby), **Agasthiyar**, and **Paari** (`G+9`, `34.0–34.5 m`) + **Annapoorna Mess**.
  - *Middle Sannasi Cluster (`hostel-inner-lane` / `clock-tower-ns-spine`)*: **Sannasi A, B, C** (`G+5`), **Sannasi Mess**, **Began Hostel** (`G+4`), and **Shiva Temple**.
  - *Southern Potheri Lakefront Row (`south-hostel-avenue` / `potheri-lake-perimeter-road`)*: **M Block / Kopperundevi** (`G+15`, `55.0 m` pink-and-white H-tower), **N Block Men's Hostel** (`G+19`, `66.5 m` 20-floor 2025–26 flagship skyscraper with enterable lobby), **Kalpana Chawla**, **Manoranjitham**, **Mullai**, **Thamarai**, **Malligai**, **Senbagam**, and **Meenakshi** (east edge of Campus Park).
  - *North-East International & ESQ Cluster (`ne-hostel-road`)*: **ESQ A & B**, **NRI Premium International Hostel** (`G+8`), **Green Pearl International Hostel** (`G+7`), and **Vanga Central Laundry**.
- **Eastern Medical Campus (`OSM Quadrant D`)**: **SRM Global Hospitals** (`G+7` H-wing), **SRM General Hospital** (`G+6` 5-spoke radial star), **SRM Medical College Hospital** (`G+6` curved `CRESCENT` wing), **SRM Dental College**, **D-Block Lakeside Hostel**, and **Maintenance & Transport Service Station**.

---

## 6. Architectural Inspection & Developer Alignment Mode (Section 8)

- **`360° Building Inspection Mode [B]`** (`ThirdPersonCamera.tsx`, `HUD.tsx`, `AlignmentDebugOverlay.tsx`):
  - One-click **`Front` | `Right` | `Rear` | `Left` | `Elev` | `Top`** camera angle presets + free 360° mouse/keyboard orbit and zoom around any of the 96 structures.
  - Renders a live 3D golden footprint cage (`b.worldFootprint`), a calibrated vertical height & floor-level ruler pole (`b.height`, `b.floors`), an emerald 3D entrance portal beacon (`b.entranceWorld`), full building metadata (`floorLabel`, `footprintShape`, `frontingRoadId`, `WGS84`, `verificationStatus`), and a one-click **`Walk Here (Teleport to Entrance)`** action.
- **`Developer Alignment Mode [F3]`** (13 live layer toggles):
  - Displays building polygon footprints (yellow), **building centre points** (magenta `+`), **entrance positions** (emerald diamonds), **orientation arrows** (bright green arrows toward fronting sidewalks), **road centre lines** (cyan), **road width kerb edges** (parallel teal boundaries), **pedestrian paths** (lime access walkways + covered walkways + overbridge paths), **collision boundaries** (toggleable `Colliders` wireframe of all 1,203 Rapier building colliders), and **WGS84 geographic grid plaques**.
