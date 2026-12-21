# SRM LIFE — PHASE 11: CAMPUS ALIGNMENT & RECONSTRUCTION REPORT

## 1. Reconstruction Summary

The SRM Institute of Science and Technology, Kattankulathur (SRM KTR) campus inside **SRM LIFE** has been rebuilt from the ground up using a **roads-first, forward-projected WGS84 coordinate system** anchored at **`12.8236° N, 80.0441° E`** (`worldScale = 0.72` horizontal walkability factor, `1:1` vertical storey heights).

### Quantitative Overview
- **Total Reconstructed 3D Structures (`.glb`)**: **89** individual buildings and facilities (`8.90 MB` total across `public/models/buildings/*.glb`, `942` analytical Rapier physics colliders).
- **Road-Aligned Non-Zero Orientations**: **88 / 89** buildings rotated to align flush with their fronting roads (with front entrances on `local +Z` facing directly onto pedestrian access paths; only the symmetric octagonal Clock Tower uses `rotY = 0`).
- **Road Network**: **22** arbitrary-angle diagonal & curved WGS84 road polylines (`~35.2° NE` GST Road & Chennai–Chengalpattu rail corridor, College Road, University Avenue, Java/Vendhar Promenade, Annexure-I Tech Park Spine, Mahatma Gandhi Hospital Road, and 3 Hostel Loops) + **4 circular roundabouts**.
- **Official Area Schedule Grounding**: **32** academic/administrative structures sized directly from `ktr-campus-building-area-details.pdf` official sq. ft. & floor counts (including newly added **Aarush Block `G+2`**, **Estate Office `G+2`**, **Began Hostel `G+4`**, **Tech Park Ground Floor Canteen**, **Main Entrance & Gate 4 Food Joint**, **Campus Post Office**, and **Campus Gymnasium**).
- **Cafeterias & Food Locations**: **12** documented dining locations (both standalone complexes like Java Green, Vendhar Square, Main Entrance Food Joint, Main Canteen Block, and 3 Hostel Messes, plus interior outlets inside University Building Ground/5F/8F, SRM Tech Park I Ground Floor Canteen, and SRM Hotel).
- **Automated SAT OBB Validation**: **0** building-on-building overlaps (`>= 2.0m` clearance), **0** road-through-building collisions, **0** roundabout encroachments, and **0** buildings inside **SRM Campus Park**, **Sports Ground Turf**, or **Potheri Lake**.
- **Single Source of Truth**: 3D scene (`GroundAndRoads.tsx`, `SRMCampusBuildings.tsx`, `AlignmentDebugOverlay.tsx`), Mini-Map (`MiniMap.tsx`), Full-Screen Campus Map (`CampusMapModal.tsx`), road-following navigation (`computeCampusRoute`), and zone discovery (`campusLandmarks.ts`) all consume the exact same WGS84-projected data modules.

---

## 2. Verification Status Breakdown (Honest Assessment)

> **Transparency Note**: Exact survey-grade rooftop GPS polygons from OpenStreetMap could not be fetched directly via live Overpass API from this offline/sandboxed shell environment. Instead, **13 primary anchor landmarks** were geodetically pinned using verified Google Maps Plus Codes (`R2CQ`, `R2CR`, `R2FR`, `R2FV`, `R2FW`, `R2CX`, `R2HX`) and published DMS coordinates, and the remaining **76 internal structures** were positioned relative to the verified road network and official zone clusters (`Main Campus`, `Annexure I`, `Annexure II`, `Hostels`, `Medical & Facilities`) using official floor counts and built-up sq. ft. areas. Therefore, **micro-positions of internal secondary blocks are explicitly documented below as road-relative approximations**, NOT 100% survey-verified.

### A. Geodetically Pinned Anchor Landmarks (13 Verified Geographic Anchors)

| Building | Zone | Game `(X, Z)` | Projected WGS84 | Floor Count | Verification Source |
|---|---|---|---|---|---|
| **Potheri Suburban Railway Station** (`potheri-station`) | Transit & Frontage | `(-467.1, 136.7)` | `12.82188°N, 80.03812°E` | Platforms 1 & 2 + Pedestrian FOB | 12.8208–12.8217°N, 80.0369–80.0378°E (Wikipedia / Mapcarta) |
| **SRM Main Arch Gate (Pink & White Entrance)** (`main-arch-gate`) | Transit & Frontage | `(-429.8, 194.0)` | `12.82117°N, 80.03860°E` | Monumental Pink & White Gateway | 12.8212°N, 80.0385°E (GST Road frontage opposite Potheri) |
| **Hi-Tech Engineering Block** (`hitech-block`) | Main Campus | `(-316.0, 166.6)` | `12.82151°N, 80.04006°E` | G + 6 (103,345 sq. ft.) | Plus Code R2CQ+CH7 (College Road, Main Campus) |
| **University Administrative Building (UB)** (`university-building`) | Annexure II | `(-179.1, -9.7)` | `12.82372°N, 80.04181°E` | G + 15 (466,419 sq. ft.) | Plus Code R2FR+CRC (Annexure II, G+15, 466,419 sq.ft.) |
| **SRM Central Library** (`central-library`) | Annexure II | `(-96.8, 11.0)` | `12.82346°N, 80.04286°E` | G + 3 Standalone Central Library | Plus Code R2FR+CXX (~65m ESE of University Building) |
| **SRM Clock Tower** (`clock-tower`) | Annexure II | `(-31.3, 47.8)` | `12.82300°N, 80.04370°E` | 18m Four-Face Monumental Spire | Plus Code R2FV+5WG (Central Roundabout Hub) |
| **Vendhar Square Food & Commercial Plaza** (`vendhar-square`) | Annexure II | `(54.1, 45.0)` | `12.82304°N, 80.04479°E` | Open Courtyard Food Outlets & Seating | Plus Code R2FW+83 (Student Food & Hangout Plaza) |
| **SRM Tech Park — Tech Park I** (`tech-park`) | Annexure I | `(84.6, -89.1)` | `12.82472°N, 80.04518°E` | G + 15 (271,076 sq. ft.) | 12.82472°N, 80.04500°E (12°49'29"N, 80°02'42"E, Annexure I) |
| **Dr. T. P. Ganesan Auditorium** (`tp-ganesan-auditorium`) | Annexure I | `(222.8, -61.7)` | `12.82437°N, 80.04695°E` | G + 2 (3,000+ Hall, Ramps & Mini Halls) | Plus Code R2FW+WM3 / 12°49'29"N, 80°02'47"E |
| **Dr. T. R. Paarivendhar Aquatic Complex** (`aquatic-complex`) | Main Campus | `(97.6, -23.2)` | `12.82389°N, 80.04535°E` | Olympic 8-Lane Swimming Pool & Spectator Deck | ~12.8239°N, 80.0450–80.0455°E (Sports Zone) |
| **SRM Medical College Hospital & Research Centre** (`medical-college-hospital`) | Medical & Facilities | `(324.2, 253.7)` | `12.82042°N, 80.04825°E` | G + 6 Teaching Hospital Complex | Plus Code R2CX+777 (SE Medical Campus) |
| **SRM Hotel (Kattankulathur)** (`srm-hotel`) | Transit & Frontage | `(-166.6, -167.0)` | `12.82570°N, 80.04197°E` | G + 4 Hospitality Wing & Restaurant | Plus Code R2HX/GST Road Northern Frontage |
| **Meenakshi Women's Hostel** (`meenakshi-hostel`) | Hostels | `(-49.2, 329.7)` | `12.81946°N, 80.04347°E` | G + 4 Women's Hostel | Plus Code R2CR Women's Hostel Sector |

### B. Road-Aligned Structures with Verified Zone/Floor Specs & Approximate Micro-Position (76 Structures)

The following structures have verified official zone membership and floor counts/areas (where listed in `ktr-campus-building-area-details.pdf` or SRM hostel/campus directories), while their exact block-by-block rooftop coordinates along the fronting campus roads are **approximate** pending raw OSM building polygon import:

| Building | Zone | Preset | Footprint Shape | `(W×D×H m)` | `rotY` | Official Area / Floors | Position Precision |
|---|---|---|---|---|---|---|---|
| **Police Outpost** (`police-outpost`) | Main Campus | Small administrative facility | `RECT` | `10×8×4.2` | `156.8°` | 880 sq.ft. / Ground (880 sq. ft.) | Zone-verified, road-relative approx. |
| **Ganesh Temple** (`ganesh-temple`) | Transit & Frontage | Small administrative facility | `T` | `15×13×10.0` | `-125.3°` | Dravidian Pillared Shrine & Gopuram | Zone-verified, road-relative approx. |
| **Main Bus Stand** (`main-bus-stand`) | Transit & Frontage | Small administrative facility | `RECT` | `32×14×5.8` | `82.0°` | Covered University Bus Bays | Partially verified (approx. position) |
| **Durga Sami Market** (`durga-sami-market`) | Transit & Frontage | Cafeteria | `L` | `28×13×7.6` | `-125.4°` | G + 1 Stationery & Student Shops | Approximate (approx. position) |
| **Entrance Food Joint** (`main-entrance-food-joint`) | Transit & Frontage | Cafeteria | `L` | `22×13×5.4` | `-125.4°` | Roadside Student Tiffin & Juice Stalls | Zone-verified, road-relative approx. |
| **Main Block (G+3)** (`main-block`) | Main Campus | Academic block | `U` | `44×22×15.4` | `23.6°` | 41,127 sq.ft. / G + 3 (41,127 sq. ft.) | Zone-verified, road-relative approx. |
| **Estate Office (G+2)** (`estate-office`) | Main Campus | Small administrative facility | `RECT` | `11×8×11.0` | `-156.4°` | 1,628 sq.ft. / G + 2 (1,628 sq. ft.) | Zone-verified, road-relative approx. |
| **Admin Block (G+3)** (`admin-block-main`) | Main Campus | Small administrative facility | `RECT` | `16×11×14.8` | `-156.4°` | 5,666 sq.ft. / G + 3 (5,666 sq. ft.) | Zone-verified, road-relative approx. |
| **Aarush Block (G+2)** (`aarush-block`) | Main Campus | Small administrative facility | `RECT` | `8×6×10.6` | `-156.4°` | 780 sq.ft. / G + 2 (780 sq. ft.) | Zone-verified, road-relative approx. |
| **Old Library / Civil (G+3)** (`old-library-civil`) | Main Campus | Academic block | `L` | `27×16×15.2` | `27.0°` | 17,736 sq.ft. / G + 3 (17,736 sq. ft.) | Zone-verified, road-relative approx. |
| **Canteen Block (G+4)** (`main-canteen-block`) | Main Campus | Cafeteria | `RECT` | `17×12×18.2` | `27.0°` | 8,374 sq.ft. / G + 4 (8,374 sq. ft.) | Zone-verified, road-relative approx. |
| **CRC Block (G+8)** (`crc-block`) | Main Campus | Tall academic tower | `T` | `28×17×33.8` | `-153.0°` | 40,018 sq.ft. / G + 8 (40,018 sq. ft.) | Zone-verified, road-relative approx. |
| **Dr. Abdul Kalam Block (G+1)** (`abdul-kalam-block`) | Main Campus | Laboratory | `RECT` | `18×12×8.2` | `-153.0°` | 4,470 sq.ft. / G + 1 (4,470 sq. ft.) | Zone-verified, road-relative approx. |
| **Electrical Sciences (G+3)** (`es-block`) | Main Campus | Academic block | `U` | `44×24×15.6` | `-29.5°` | 55,483 sq.ft. / G + 3 (55,483 sq. ft.) | Zone-verified, road-relative approx. |
| **PG Block (G+3)** (`mech-pg-block`) | Main Campus | Academic block | `RECT` | `18×12×14.8` | `-40.3°` | 7,487 sq.ft. / G + 3 (7,487 sq. ft.) | Zone-verified, road-relative approx. |
| **Mechanical A (G+3)** (`mech-a-block`) | Main Campus | Academic block | `RECT` | `26×15×15.0` | `-36.6°` | 18,212 sq.ft. / G + 3 (18,212 sq. ft.) | Zone-verified, road-relative approx. |
| **Mechanical B (G+3)** (`mech-b-block`) | Main Campus | Academic block | `L` | `33×19×15.2` | `18.0°` | 29,201 sq.ft. / G + 3 (29,201 sq. ft.) | Zone-verified, road-relative approx. |
| **Mechanical C (G+3)** (`mech-c-block`) | Main Campus | Academic block | `RECT` | `27×16×15.0` | `18.0°` | 18,998 sq.ft. / G + 3 (18,998 sq. ft.) | Zone-verified, road-relative approx. |
| **Mechanical D (G+2)** (`mech-d-block`) | Main Campus | Laboratory | `RECT` | `24×14×11.4` | `-162.0°` | 9,948 sq.ft. / G + 2 (9,948 sq. ft.) | Zone-verified, road-relative approx. |
| **Mechanical E (Ground)** (`mech-e-block`) | Main Campus | Laboratory | `RECT` | `32×18×5.8` | `-162.0°` | 7,866 sq.ft. / Ground Floor (7,866 sq. ft.) | Zone-verified, road-relative approx. |
| **Automobile Block (G+2)** (`automobile-block`) | Main Campus | Laboratory | `L` | `38×22×11.8` | `19.6°` | 33,963 sq.ft. / G + 2 (33,963 sq. ft.) | Zone-verified, road-relative approx. |
| **Mechanical Hangar (G+1)** (`mechanical-hangar`) | Main Campus | Industrial hangar | `RECT` | `45×24×11.5` | `-160.4°` | 28,554 sq.ft. / G + 1 Industrial Workshop (28,554 sq. ft.) | Zone-verified, road-relative approx. |
| **Aerospace Hangar (G+1)** (`aerospace-hangar`) | Main Campus | Industrial hangar | `RECT` | `45×24×12.2` | `-160.4°` | 28,238 sq.ft. / G + 1 Steel-Truss Hangar (28,238 sq. ft.) | Zone-verified, road-relative approx. |
| **Structural Testing Lab (G+1)** (`structural-testing-lab`) | Main Campus | Laboratory | `RECT` | `36×22×10.4` | `-134.4°` | 21,329 sq.ft. / G + 1 High-Bay Lab (21,329 sq. ft.) | Zone-verified, road-relative approx. |
| **Chemical Block (G+2)** (`chemical-block-annex2`) | Annexure II | Laboratory | `L` | `28×18×11.6` | `51.0°` | 17,252 sq.ft. / G + 2 (17,252 sq. ft.) | Zone-verified, road-relative approx. |
| **Fab Lab** (`fab-lab`) | Annexure II | Laboratory | `RECT` | `22×14×8.2` | `173.0°` | G + 1 DEI Maker Lab | Zone-verified, road-relative approx. |
| **SIIC Incubation Centre** (`siic-incubation`) | Annexure II | Research building | `L` | `25×16×15.0` | `173.0°` | G + 3 Startup & Research Facility | Zone-verified, road-relative approx. |
| **Bank & ATMs** (`bank-atm-arcade`) | Annexure II | Small administrative facility | `RECT` | `14×10×7.2` | `173.0°` | G + 1 Bank Branch & ATM Lobby | Zone-verified, road-relative approx. |
| **Post Office** (`campus-post-office`) | Annexure II | Small administrative facility | `RECT` | `10×8×4.4` | `173.0°` | Ground India Post Branch | Zone-verified, road-relative approx. |
| **Campus Stores** (`campus-stores`) | Annexure II | Small administrative facility | `RECT` | `14×9×4.6` | `173.0°` | Ground Student Retail Shops | Partially verified (approx. position) |
| **Java Food Court** (`java-food-court`) | Annexure II | Cafeteria | `U` | `36×24×6.4` | `18.7°` | Multi-Stall Open-Air Food Court Complex | Zone-verified, road-relative approx. |
| **Basic Engineering Lab (G+5)** (`basic-engineering-lab`) | Annexure I | Laboratory | `U` | `42×25×22.4` | `-127.7°` | 80,842 sq.ft. / G + 5 (80,842 sq. ft.) | Zone-verified, road-relative approx. |
| **MBA Block (G+4)** (`mba-block`) | Annexure I | Academic block | `L` | `40×25×18.8` | `-127.7°` | 66,933 sq.ft. / G + 4 (66,933 sq. ft.) | Zone-verified, road-relative approx. |
| **B.Arch Block (G+5)** (`architecture-block`) | Annexure I | Academic block | `L` | `24×16×22.0` | `3.0°` | 23,788 sq.ft. / G + 5 (23,788 sq. ft.) | Zone-verified, road-relative approx. |
| **B.Arch A Block (G+5)** (`barch-a-block`) | Annexure I | Academic block | `RECT` | `22×16×21.8` | `3.0°` | 20,726 sq.ft. / G + 5 (20,726 sq. ft.) | Zone-verified, road-relative approx. |
| **B.Arch B Block (G+4)** (`barch-b-block`) | Annexure I | Academic block | `L` | `25×18×18.4` | `3.0°` | 24,364 sq.ft. / G + 4 (24,364 sq. ft.) | Zone-verified, road-relative approx. |
| **Biotechnology Block (G+6)** (`bioengineering-block`) | Annexure I | Laboratory | `H` | `45×26×26.2` | `69.9°` | 120,554 sq.ft. / G + 6 (120,554 sq. ft.) | Zone-verified, road-relative approx. |
| **Tech Park II (G+15)** (`tech-park-2`) | Annexure I | Technology tower | `L` | `46×30×57.5` | `-2.3°` | G + 15 Separate Technology Tower | Zone-verified, road-relative approx. |
| **C. V. Raman Research Park (G+9)** (`raman-research-park`) | Annexure I | Research building | `T` | `34×22×36.5` | `-177.5°` | 81,727 sq.ft. / G + 9 (81,727 sq. ft.) | Zone-verified, road-relative approx. |
| **Chemistry Research (Ground)** (`chemistry-research`) | Annexure I | Research building | `RECT` | `26×16×5.2` | `2.5°` | 4,556 sq.ft. / Ground Floor (4,556 sq. ft.) | Zone-verified, road-relative approx. |
| **Indoor Game Studio** (`indoor-game-studio`) | Main Campus | Industrial hangar | `RECT` | `26×18×10.5` | `-13.6°` | Indoor Courts & Table Tennis Hall | Partially verified (approx. position) |
| **Campus Gymnasium** (`campus-gymnasium`) | Main Campus | Small administrative facility | `RECT` | `20×14×8.0` | `-13.6°` | G + 1 Strength & Conditioning Gym | Partially verified (approx. position) |
| **Director Sports** (`director-sports`) | Main Campus | Small administrative facility | `RECT` | `17×12×8.2` | `-13.6°` | G + 1 Sports Administration | Partially verified (approx. position) |
| **Sports Ground Pavilion** (`sports-ground`) | Main Campus | Small administrative facility | `RECT` | `34×11×8.8` | `-14.9°` | Athletics & Football Field Grandstand | Zone-verified, road-relative approx. |
| **Dental College & Hospital** (`dental-college`) | Medical & Facilities | Academic block | `L` | `44×25×19.2` | `-97.5°` | G + 4 Dental College & Clinics | Zone-verified, road-relative approx. |
| **SRM Global Hospitals** (`srm-global-hospitals`) | Medical & Facilities | Research building | `H` | `52×30×30.0` | `-81.6°` | G + 7 Super-Specialty Hospital Complex | Zone-verified, road-relative approx. |
| **Transport Service Station** (`transport-service-station`) | Medical & Facilities | Industrial hangar | `RECT` | `34×20×7.4` | `98.4°` | University Fleet Maintenance Bay | Partially verified (approx. position) |
| **Mosque & Prayer Hall** (`campus-mosque`) | Medical & Facilities | Small administrative facility | `RECT` | `15×14×12.0` | `-14.9°` | Domed Prayer Hall & Minaret | Approximate (approx. position) |
| **Church** (`campus-church`) | Medical & Facilities | Small administrative facility | `T` | `15×17×12.5` | `165.1°` | Gabled Chapel & Steeple | Approximate (approx. position) |
| **Paari Hostel (G+9)** (`paari-hostel`) | Hostels | Hostel | `L` | `30×16×34.0` | `-176.0°` | G + 9 Men's Hostel | Zone-verified, road-relative approx. |
| **Kaari Hostel (G+9)** (`kaari-hostel`) | Hostels | Hostel | `RECT` | `30×16×34.0` | `-176.0°` | G + 9 Men's Hostel | Zone-verified, road-relative approx. |
| **Oori Hostel (G+9)** (`oori-hostel`) | Hostels | Hostel | `L` | `30×16×34.0` | `-176.0°` | G + 9 AC Men's Hostel | Zone-verified, road-relative approx. |
| **Adhiyaman Hostel (G+9)** (`adhiyaman-hostel`) | Hostels | Hostel | `RECT` | `30×16×34.0` | `-176.0°` | G + 9 Men's Hostel | Zone-verified, road-relative approx. |
| **West Hostel Mess** (`west-hostel-mess`) | Hostels | Cafeteria | `RECT` | `28×15×8.4` | `4.0°` | G + 1 Central Hostel Dining Hall | Zone-verified, road-relative approx. |
| **Manoranjitham Hostel (G+9)** (`manoranjitham-hostel`) | Hostels | Hostel | `L` | `28×16×34.0` | `-174.4°` | G + 9 Hostel | Zone-verified, road-relative approx. |
| **Kalpana Chawla Hostel (G+5)** (`kalpana-chawla-hostel`) | Hostels | Hostel | `RECT` | `27×16×21.0` | `-174.4°` | G + 5 AC Women's Hostel | Zone-verified, road-relative approx. |
| **Senbagam Hostel (G+5)** (`senbagam-hostel`) | Hostels | Hostel | `RECT` | `26×16×21.0` | `-174.4°` | G + 5 Women's Hostel | Zone-verified, road-relative approx. |
| **Mullai Hostel (G+6)** (`mullai-hostel`) | Hostels | Hostel | `L` | `25×15×24.2` | `5.6°` | G + 6 Women's Hostel | Zone-verified, road-relative approx. |
| **Thamarai Hostel (G+6)** (`thamarai-hostel`) | Hostels | Hostel | `RECT` | `25×15×24.2` | `5.6°` | G + 6 Women's Hostel | Zone-verified, road-relative approx. |
| **Malligai Hostel (G+6)** (`malligai-hostel`) | Hostels | Hostel | `RECT` | `25×15×24.2` | `5.6°` | G + 6 Women's Hostel | Zone-verified, road-relative approx. |
| **Women's Hostel Mess** (`east-hostel-mess`) | Hostels | Cafeteria | `RECT` | `25×14×8.4` | `132.5°` | G + 1 Women's Dining Hall | Zone-verified, road-relative approx. |
| **Sannasi A Block (G+5)** (`sannasi-a-hostel`) | Hostels | Hostel | `L` | `27×16×21.0` | `-173.0°` | G + 5 Men's Hostel | Zone-verified, road-relative approx. |
| **Sannasi B Block (G+5)** (`sannasi-b-hostel`) | Hostels | Hostel | `RECT` | `27×16×21.0` | `-173.0°` | G + 5 Men's Hostel | Zone-verified, road-relative approx. |
| **Sannasi C Block (G+5)** (`sannasi-c-hostel`) | Hostels | Hostel | `L` | `27×16×21.0` | `-173.0°` | G + 5 Men's Hostel | Zone-verified, road-relative approx. |
| **Sannasi Hostel Mess** (`sannasi-mess`) | Hostels | Cafeteria | `RECT` | `27×16×8.2` | `-168.9°` | G + 1 Sannasi Dining & Steam Kitchen | Zone-verified, road-relative approx. |
| **Began Hostel (G+4)** (`began-hostel`) | Hostels | Hostel | `RECT` | `26×16×17.8` | `83.8°` | G + 4 Residential Hostel | Zone-verified, road-relative approx. |
| **Nelson Mandela Hostel (G+9)** (`nelson-mandela-hostel`) | Hostels | Hostel | `U` | `33×18×34.5` | `7.0°` | G + 9 Premium AC Hostel | Zone-verified, road-relative approx. |
| **M Block / Kopperundevi (G+15)** (`kopperundevi-m-block`) | Hostels | Hostel | `H` | `34×20×55.0` | `7.0°` | G + 15 High-Rise Hostel | Zone-verified, road-relative approx. |
| **Agasthiyar Hostel (G+9)** (`agasthiyar-hostel`) | Hostels | Hostel | `RECT` | `29×16×34.0` | `7.3°` | G + 9 Residential Tower | Zone-verified, road-relative approx. |
| **ESQ Hostel A (G+4)** (`esq-a-hostel`) | Hostels | Hostel | `RECT` | `24×15×17.5` | `7.3°` | G + 4 Engineering Staff Quarters Hostel | Partially verified (approx. position) |
| **ESQ Hostel B (G+4)** (`esq-b-hostel`) | Hostels | Hostel | `RECT` | `24×15×17.5` | `7.3°` | G + 4 Engineering Staff Quarters Hostel | Partially verified (approx. position) |
| **N Block Hostel (G+6)** (`n-block-hostel`) | Hostels | Hostel | `RECT` | `26×16×24.0` | `-94.0°` | G + 6 Hostel Block | Partially verified (approx. position) |
| **D Block Hostel (G+6)** (`d-block-hostel`) | Hostels | Hostel | `RECT` | `26×16×24.0` | `-94.0°` | G + 6 Hostel Block | Partially verified (approx. position) |
| **Central Laundry** (`campus-laundry`) | Hostels | Small administrative facility | `RECT` | `18×12×7.6` | `11.1°` | G + 1 Automated Hostel Laundry | Partially verified (approx. position) |
| **NRI Premium Hostel (G+8)** (`nri-premium-hostel`) | Hostels | Hostel | `L` | `33×18×31.0` | `-96.2°` | G + 8 International Residence | Zone-verified, road-relative approx. |
| **Green Pearl Hostel (G+7)** (`green-pearl-hostel`) | Hostels | Hostel | `RECT` | `31×18×27.8` | `-96.2°` | G + 7 Off-Campus International Hostel | Zone-verified, road-relative approx. |

---

## 3. Sources Used

1. **Official SRM KTR Campus Building Area Details PDF**: `https://webstor.srmist.edu.in/web_assets/downloads/2021/ktr-campus-building-area-details.pdf` — Used for authoritative separation of **Main Campus**, **Annexure I**, and **Annexure II**, exact floor counts (`G` through `G+15`), and built-up sq. ft. areas used to derive floor-plate proportions.
2. **Google Maps Open Location Codes (Plus Codes) & Published DMS Coordinates**: `R2CQ+CH7` (Hi-Tech Block, College Road), `R2FR+CRC` (University Building), `R2FR+CXX` (SRM Central Library), `R2FV+5WG` (Clock Tower), `R2FW+83` (Vendhar Square), `R2FW+WM3` & `12°49'29"N 80°02'47"E` (Dr. T. P. Ganesan Auditorium), `12°49'29"N 80°02'42"E` (SRM Tech Park), `R2CX+777` (SRM Medical College / Global Hospitals), `R2CR` (Meenakshi Hostel), `R2HX` (SRM Hotel), and `12°49'15"N 80°02'13"E` (Potheri Railway Station).
3. **Official SRMIST Website & Hostel Directories**: `https://www.srmist.edu.in/` — Hostel names, storey counts (`G+4` to `G+15`), Dr. T. R. Paarivendhar Aquatic Complex, and campus facility inventory.
4. **Student Campus Walking & Exploration References**: `https://srm-redesign-one.vercel.app/walk`, `https://srm-redesign-one.vercel.app/visit`, `https://edutechsrm.in/explore`, and `https://srm.airak.in/` — Spatial walk sequences (Potheri Station → GST Road → Arch Gate / Gate 4 → Main Campus / UB & Library → Clock Tower & Java → Tech Park I & II → Hostels), UB Ground/5F/8F food outlets, Tech Park Canteen, Main Entrance Food Joint, and Auditorium twin front ramps with Mini Halls underneath.

---

## 4. Phase 11 Quality Control & 20-Point Acceptance Checklist

| # | Acceptance Criterion | Result | Evidence / Verification Notes |
|---|---|---|---|
| 1 | Player spawns at correct campus entrance | **PASS** | Spawns outside Pink-and-White SRM Main Arch Gate on diagonal GST Road approach with Potheri Station directly behind. |
| 2 | Main gate leads into the correct road network | **PASS** | Main Arch Gate opens onto Main Arch Gate Entrance Road → Main Entrance Circle → College Road & Intra-College Connector. |
| 3 | Campus roads connect logically | **PASS** | All 22 polylines share exact intersection vertices & circular asphalt junction collars; automated road router routes continuously across campus. |
| 4 | UB, Library & nearby landmarks have believable spatial relationships | **PASS** | UB (`R2FR+CRC`) and standalone Central Library (`R2FR+CXX`) sit ~65m apart along Gate 4 / UB Avenue leading to Clock Tower. |
| 5 | Clock Tower positioned at roundabout location | **PASS** | Octagonal Clock Tower centred inside Clock Tower Roundabout (`R2FV+5WG`) linking 5 arterial avenues. |
| 6 | Java Food Court near Clock Tower | **PASS** | Multi-stall open-air Java Green Food Court sits directly adjacent to Clock Tower Roundabout along Java Promenade. |
| 7 | Tech Park I and Tech Park II are separate structures | **PASS** | Separate yellow/blue/pink `H`-wing G+15 Tech Park I (with Ground Tech Park Canteen) and separate orange `L`-wing G+15 Tech Park II across Tech Park Concourse. |
| 8 | Auditorium has its own large footprint | **PASS** | `56m × 44m` trapezoidal Dr. T. P. Ganesan Auditorium (`R2FW+WM3`) with 8-pillar colonnade, twin climbable front ramps, and Mini Halls I & II beneath the ramps. |
| 9 | Mechanical & Aerospace hangars look like industrial workshops | **PASS** | Wide-span `45m × 24m` G+1 barrel-vault Mechanical Hangar & steel-truss Aerospace Hangar (with trainer aircraft inside) opening wide sliding bay doors onto Workshop Road. |
| 10 | Hostels form believable residential clusters | **PASS** | All 24 hostels (including Began Hostel & G+15 Kopperundevi M-Block) grouped into 3 cohesive residential enclaves with dedicated mess halls. |
| 11 | No building overlaps another building | **PASS** | Verified mathematically by 2D rotated OBB SAT check (`0` overlaps, `>= 2.0m` clearance) and visually in Top-Down `F3` view. |
| 12 | No building floats above terrain | **PASS** | All 89 buildings have grounded plinth foundations starting at `y = 0.0m`. |
| 13 | No road passes through a building | **PASS** | Verified mathematically by rotated road-segment OBB SAT check (`0` hits; only drive-through Arch Gate & Clock Tower island straddle roadways). |
| 14 | Buildings do not have random rotations | **PASS** | 88/89 buildings oriented mathematically from their fronting road's bearing (`local +Z` green arrows point directly to road edges in `F3` view). |
| 15 | Mini-map matches 3D scene | **PASS** | `MiniMap.tsx` renders arbitrary-angle `ROAD_CENTRELINES`, diagonal `CAMPUS_WALL_SEGMENTS`, `RAILWAY_CORRIDOR`, and exact rotated `worldFootprint` polygons. |
| 16 | Full-screen map matches 3D scene | **PASS** | `CampusMapModal.tsx` shares identical WGS84 source data & rotated polygons, confirmed 1:1 against Top-Down `T` + `F3` browser capture. |
| 17 | Walking between landmarks takes believable distances | **PASS** | Uniform `worldScale = 0.72` yields realistic ~10s walk from UB to Library and ~45–60s walk from Arch Gate to Clock Tower. |
| 18 | Buildings have appropriate relative heights | **PASS** | `G` (`5–6m`) < `G+1/G+2` (`8–12m`) < `G+3` (`15m`) < `G+6` (`26m`) < `G+8` CRC (`33.8m`) < `G+9` Raman/Hostels (`34–36.5m`) < `G+15` UB/Tech Parks/M-Block (`55–59m`). |
| 19 | Campus does not look like scattered boxes | **PASS** | Custom `H`, `U`, `L`, `T`, `TRAP`, `OCT` footprints across 10 Indian university architectural presets + curved barrel/truss hangars, pool basin, and Dravidian/domed shrines. |
| 20 | Layout is recognizable from a top-down view | **PASS** | Verified visually in live browser Top-Down Nadir Camera (`T`) + Alignment Debug Mode (`F3`) with zero console errors or React warnings. |

---

## 5. Missing Reference Information, Known Inaccuracies & Remaining Tasks

### Missing Reference Information
- **Raw OpenStreetMap `.osm` / GeoJSON Rooftop Polygons**: Direct Overpass API access was blocked in the sandboxed shell; importing the raw OSM GeoJSON extract of `12.818°–12.828° N, 80.036°–80.050° E` in a future online step will allow snapping every secondary academic and hostel block from road-relative approximate positions to sub-meter satellite rooftop outlines.
- **Exact Verified Coordinates of Minor Worship & Support Facilities**: Campus Mosque, Church, Durga Sami Market, Central Laundry, Campus Gymnasium, and Director Sports are currently marked `Approximate` or `Partially verified` in `buildings.ts`.
- **Interior Floor Plans**: Enterable ground-floor interiors (UB Atrium & UB Ground Canteen, Central Library, Tech Park I Atrium/Canteen/Lab, CRC-101, Auditorium Foyer, Java Food Court, Vendhar Square, Aerospace & Mechanical Hangars) are architectural approximations based on public walkthrough descriptions rather than official CAD floor plans.

### Known Limitations & Remaining Polish Tasks
1. **Horizontal Scale Compression (`0.72×`)**: World horizontal distances are uniformly scaled by `0.72×` relative to raw metres to keep on-foot exploration engaging while preserving true compass bearings and 1:1 vertical building heights.
2. **Exact Satellite Photogrammetry & Custom Blender Facade Textures**: Current `.glb` models prioritize clean architectural silhouettes, floor counts, window bays, chajja bands, and distinct presets over heavy photorealistic textures (per Phase 8 instructions: geography & proportions first, high-end visual polish second).
3. **Future Next Phase**: Once satellite/OSM rooftop GeoJSON refinement is complete, expand enterable upper floors (e.g., interactive elevator teleport to UB 5th & 8th Floor Food Outlets), add richer South Indian architectural facade materials, and refine ambient audio.
