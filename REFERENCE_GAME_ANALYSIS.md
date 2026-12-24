# SRM LIFE — REFERENCE GAME ANALYSIS (`https://srm.airak.in/`)

## 1. Inspection Scope & Verification Note

The reference playable web experience **`https://srm.airak.in/`** (*SRM Simulator · Potheri · Kattankulathur*) was opened and explored directly in a live browser session (alongside `https://edutechsrm.in/explore` and `https://srm-redesign-one.vercel.app/walk`), moving through its character select, free-roam world, minimap, full campus map (`M`), people map (`P`), navigation guide (`G`), Java Food Court, Clock Tower Square, University Building road, Tech Park 1 & 2, Auditorium intersection, Campus Temple, Central Library forecourt, Potheri Railway Station stairs, and TRS / Hostel Road.

No source code or proprietary assets from `srm.airak.in` are copied or redistributed; this analysis strictly documents architectural, spatial, and UX benchmarks to surpass using our own independent SRM LIFE implementation and OpenStreetMap-informed geography.

---

## 2. How the Reference Environment Is Structured

- **Geospatial Foundation:** Built directly on **OpenStreetMap (`© OpenStreetMap contributors`)** road/building footprints and **Copernicus DEM GLO-90 / Open-Meteo** terrain elevation at **1:1 metric scale** (no horizontal distance compression — e.g., ~340 m actual road distance from UB forecourt to Java Food Court).
- **Spatial Zones Represented:**
  1. **North-West Transit Corridor:** Diagonal `NH32` / Grand Southern Trunk (GST) Road, Chennai–Chengalpattu railway tracks, Potheri Railway Station (with blue steel foot-overbridge stairs), Potheri Skybridge, and Arch Gate / Main Campus Gate.
  2. **South-West Off-Campus:** Potheri residential PG streets and **Cabode** (Abode Valley blocks A–E, Cabode Gate, Club House).
  3. **West / Central Academic Core:** Triangular West SRM Lake, University Building (UB) & Central Library forecourt, SRM Hotel, Sai Temple + courts, Campus Park, BEL Lab, Architecture Block, MBA Block, Biotech Block, C V Raman Block, Vendhar Museum, Java Food Court, Clock Tower Square, Vendhar Square, SRM Tech Park (TP1), Tech Park 2 (TP2), Dr. T.P. Ganesan Auditorium, and SW Main Campus blocks (High Tech, Main Block, Electrical Sciences, Mechanical, Aerospace Hangar).
  4. **East / South Grounds, Hospital & Hostels:** Large Orange Athletics Ground (north of E–W central spine), Green Sports Turf & Blue rectangular Aquatic Pool (south of E–W central spine), radial multi-wing **SRM General / Global / Medical College Hospital** complex (east across `PF HOSTEL ROAD`), Men's Hostel column (`Kaari`, `Oori`, `Adhyaman`, `Nelson Mandela`, `Agasthiyar`, `Sannasi C Block` & Mess), southern `M Block (Girls)` & `N Block Mens Hostel`, `D-Block Mens Hostel`, `Maintenance Dept`, and the **three defining campus water bodies** (Western Triangular Lake, huge Southern Potheri Lake, and elongated Eastern Lake).

---

## 3. Landmarks Included in `srm.airak.in`

- **40 active "Go To" destinations** (indices 0–39; DOM slots 40–65 are blank):
  - *Gates & Transit:* `Potheri Station`, `Arch Gate`, `Main Campus Gate`, `Potheri Skybridge`, `Cabode Gate`.
  - *Academic & Landmarks:* `UB (University Building)`, `Tech Park (TP1)`, `Tech Park 2 (TP2)`, `Vendhar Museum`, `Clock Tower`, `Dr. T.P. Ganesan Auditorium`, `Java Food Court`, `Aerospace Hanger`, `Architecture Block`, `BEL Lab`, `biotech block`, `C V Raman Block`, `Dental Block`, `Electrical Sciences Block`, `High Tech Block`, `Main Block`, `Maintanence Department`, `MBA Block`, `Mechanical Block`.
  - *Hostels & Off-Campus:* `Adhyaman Hostel`, `Agasthayar Hostel`, `D-Block Mens Hostel`, `Kaari Hostel`, `Kalpana Chawla Hostel`, `M Block Girls Hostel`, `Manoranjitham Hostel`, `A–E Block & Club House (Cabode)`.
  - *Services & Worship:* `Balaji Stores`, `Campus Temple`, `Evangelical Church`.
- **Additional In-World Named Plazas & Java Stalls:** `Central Library`, `School of Management`, `School of Architecture`, `Vendhar Square`, `Tech Park Lawn`, `Clock Tower Square`, `TRS / Hostel Road`, `Fresh & Honest Cafe`, `Irani Chai House`, `Dosa Spot`, `Fresh Juice`, `Butty`, `Classic Biryani`.

---

## 4. Building Construction & Architectural Presentation

- **Style:** Clean, stylized low-poly extruded OSM footprints combined with recognizable bespoke facades on hero landmarks (not boxy default cubes, not neon sci-fi).
- **Key Architectural Cues That Make It Instantly Recognizable:**
  - **University Building (UB):** Tall white tower with crisp vertical deep-blue glass strips, subtle peach horizontal trim bands, colonnaded entry portico, and blue building signage.
  - **Tech Park I & II:** Tech Park I showcases alternating vertical **blue, yellow, and pink** architectural facade sections right next to Tech Park II's bold **orange** high-rise archway.
  - **Dr. T.P. Ganesan Auditorium:** Stepped white wide-span profile with terracotta-roofed corner volumes facing across the avenue toward Tech Park.
  - **Academic / Management / Architecture Blocks:** Off-white plaster facades with dark mullioned blue window grids, exterior AC units mounted under windows, blue-trimmed column canopies, entrance steps + accessibility ramps with handrails, notice boards, and bicycle racks.
  - **Java Food Court:** Open-air concrete courtyard under a flat white roof canopy on dark steel columns, lined with colorful individual stall kiosks (`Dosa Spot`, `Fresh Juice`, `Butty`, `Classic Biryani`), round tables, and colorful block stools filled with seated students.
  - **Interiors:** None observed — all enclosed buildings are solid exteriors (only open-air courtyards like Java Food Court are walkable).

---

## 5. Roads, Navigation, Map, Discovery & Visual Atmosphere

- **Roads & Pedestrian Realm:** True OSM road network with crisp black-and-white Indian painted kerbs, wide brick-paved promenades with terracotta-rimmed tree planters, brick pedestrian crosswalks, painted parking bays, moving white-and-blue campus buses, moving sedans/SUVs, dense rows of parked colorful scooters, and blue-and-white bus shelters.
- **Navigation & Maps:**
  - Rotating circular top-left minimap color-coded by terrain (warm tan), roads (grey), water (teal-blue lakes), parks (green), sports grounds (orange/green), and dotted yellow route paths.
  - Full campus map (`M`) with zoom `+`/`−`, `Centre`, and icon legend (Goal, Java, Autos, Hospital, Friends).
  - `Go To` (`G`) displays a 3D vertical light pillar, distance indicator (`340 m`), and directional chevron beneath the player's feet.
  - `People Map (31)` (`P`) lists 31 student NPCs across real spots with instant teleportation.
- **Character Scale & Atmosphere:** ~1.7 m avatar looks realistically small beside 15-storey UB & Tech Park towers, giving genuine urban university verticality under warm sunlit skies with palm trees, red-flowering gulmohar trees, broad-leaf shade canopies, and crisp directional shadows.
- **Gameplay Loop:** Zone discovery banners (`+30 XP`, student level titles), 40 collectible `OD slips`, branching student dialogue, ambient speech bubbles, rideable scooters / skate shoes, and 7 campus mini-games.

---

## 6. Strongest Features vs. Missing / Inaccurate Features

### Strongest Features to Match & Surpass
1. **True 1:1 OpenStreetMap Geography & Three Iconic Lakes:** Immediate spatial recognition for real SRM KTR students (West Triangular Lake, Southern Potheri Lake, Eastern Lake, straight E–W central spine, radial Hospital complex, stacked Men's Hostels, and diagonal NH32 / Potheri Station).
2. **Living Campus Density & Streetscape:** Wide brick sidewalks, black-and-white Indian kerbs, palm-lined planters, parked scooter rows, moving campus buses/cars, seated students at Java, and realistic ~1.7 m vs. G+15 scale.
3. **Distinct Hero Silhouettes:** Immediately recognizable UB, yellow-blue-pink Tech Park I, orange Tech Park II, stepped Auditorium, and open-air Java Food Court.

### Missing / Inaccurate Features in `srm.airak.in` Where SRM LIFE Will Excel
1. **Zero Building Interiors:** Players cannot step inside UB, UB Ground Canteen, Central Library, Tech Park Atrium/Canteen, Vendhar Museum, Auditorium Foyer, CRC classrooms, Hangars, or Hostel lobbies. *SRM LIFE provides walkable interiors for key landmarks including the Oct 2024 Vendhar Museum.*
2. **Incomplete 2024–2026 Campus Inventory:** Omits or merges many verified real blocks — e.g., individual Mechanical A/B/C/D/E blocks, Mechanical Hangar, CRC Block (`G+8`), Automobile Block, Old Library / Civil Block, PG Block, Aarush Block, Estate Office, Dr. Abdul Kalam Block, Structural Lab & Testing Lab, Chemical Block, B.Arch A & B, Chemistry Research, **SRM School of Law (2025)**, **N Block (`G+19`)**, **Paari, Oori, Sannasi A/B/C, Meenakshi, Began, Mullai, Thamarai, Malligai, Senbagam, ESQ A/B, NRI & Green Pearl Hostels**, **Dr. T. R. Paarivendhar Aquatic Complex**, and **Gate No. 4 / Main Entrance Food Joint**.
3. **Runtime / Polish Defects Observed:** Clicking `Bike taxi · ₹30` in `Go To` throws `Uncaught ReferenceError: kind is not defined` (`rides.js:229`), `<select>` slots 40–65 are blank, and Copernicus DEM elevation occasionally clips prop/stair bases (e.g., at Potheri Station stairs).
4. **No Developer Alignment / Orthographic Comparison Tools:** No orthographic top-down inspection mode, building inspector camera, or WGS84 footprint verification overlay.
