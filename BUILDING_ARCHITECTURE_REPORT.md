# SRM LIFE — Building Architecture Report (2026 Reconstruction)

All **96 structures** across the 1:1 metric SRM KTR campus are compiled individually into optimized binary glTF 2.0 assets (`public/models/buildings/<id>.glb`, total `11.79 MB`) paired with **1,123 analytical Rapier physics colliders** (`src/data/generatedBuildingColliders.ts`). Every building strictly adheres to its documented footprint, floor count, height, and road-facing `+Z` entrance orientation.

---

## 1. All 13 Configurable Indian University Architectural Systems (Section 7)

| # | Architectural System | Key Structures & Geometry Features | Verification |
|---|---|---|---|
| 1 | **Academic block** | Hi-Tech (`G+6`, H-wing), Main Block (`G+3`, U-courtyard), Electrical Sciences (`G+3`), Mechanical A–D (`G+3`/`G+2`), Old Library / Civil (`G+3`), MBA (`G+4`), Architecture & B.Arch A/B (`G+5`/`G+4` brick + cantilevered studios), SRM School of Law (`2025`, U-courtyard), Chemical Block (`G+2`), Central Library (`G+3` T-plan) — chajja sunshades, vertical pilasters, exterior AC condensers | VERIFIED / APPROXIMATE |
| 2 | **Large academic tower** | **University Building (`G+15`, 58.5 m, 466,419 sq. ft.)** with stepped H-wings, blue curtain glazing, pink bands on 5F/8F food concourses, ground atrium + UB Canteen, wheelchair ramp; **CRC Block (`G+8`, 33.8 m, T-plan)** with walkable CRC-101 lecture hall | VERIFIED / APPROXIMATE |
| 3 | **Technology tower** | **SRM Tech Park I (`G+15`, 59.0 m)** — iconic twin-wing yellow-and-blue tower with pink horizontal bands, skybridges, skylit atrium, 650-seat Ground Tech Park Canteen & CSE Lab; **SRM Tech Park II (`G+15`, 58.0 m)** — separate L-stepped orange tower with bold terracotta-orange entrance arch portal | VERIFIED |
| 4 | **Research building** | **Vendhar Museum (Oct 2024, 14,000 sq. ft.)** — enterable sculpture & AI exhibition gallery; **Sir C. V. Raman Research Park (`G+9`, L-plan)**; **Biotechnology Block (`G+6`, H-wing)**; **BEL Lab (`G+5`, U-courtyard)**; SIIC, Fab Lab, Chemistry Research (Ground), Dr. Abdul Kalam Block (`G+1`) | VERIFIED / APPROXIMATE |
| 5 | **Hostel** | **24 separate residential hostels** with floor-by-floor balconies, AC units, rooftop water tanks, and high-rise sky-crowns (`FL >= 15`): flagship **`N Block Premium AC Men's Hostel (G+19, 66.5 m)`** & **`Nelson Mandela AC Hostel (G+9)`** feature **enterable ground reception lobbies** with security desks & express lift banks; `M Block / Kopperundevi (G+15)`, Kaari, Oori, Adhiyaman, Agasthiyar, Paari, Sannasi A/B/C, Began, Meenakshi, Kalpana Chawla, Manoranjitham, Mullai, Thamarai, Malligai, Senbagam, D-Block, ESQ A/B, NRI Premium, Green Pearl, plus SRM Hotel (`G+4`) | VERIFIED (OSM clusters) / APPROXIMATE (secondary facades) |
| 6 | **Food court** | **Java Green / Java Food Court** (open-air U-pavilion with 20+ colorful stalls, forest-green pitched canopy, dining tables, NW of Clock Tower); **Vendhar Square Café & Hangout Plaza** (separate U-courtyard plaza with umbrella tables NE of Clock Tower) | VERIFIED |
| 7 | **Cafeteria** | **Main Entrance Food Joint** (Gate 4 roadside stalls opposite Potheri Station); **Main Campus Canteen Block (`G+4`)**; **Sannasi Hostel Mess**, **Men's Hostel Mess & Oori Cool Bar**, **Girls Hostel Mess**; plus interior food nodes inside UB (Ground, 5F/6F Amul/Seema's, 8F), Tech Park I (650-seat), SRM General Hospital (F-Block Food Court), NRI Hostel & SRM Hotel | VERIFIED / APPROXIMATE |
| 8 | **Auditorium** | **Dr. T. P. Ganesan Auditorium (`G+2`, 20.5 m, 64 m × 44 m)** — trapezoidal wide massing, 8-column monumental portico, walkable foyer, twin sweeping exterior ramps on left & right flanks, and Mini Hall I & II nested underneath | VERIFIED |
| 9 | **Workshop / Hangar** | **Mechanical Engineering Hangar (`G+1`)** — wide-span curved barrel-vault workshop with open bay doors & heavy machinery inside; **Aerospace Engineering Hangar (`G+1`)** — pitched steel-truss aircraft hangar with trainer aircraft inside; Mechanical E (Ground), Automobile (`G+2`), Structural Lab, Structural Testing Lab, Maintenance & Transport Depot (sawtooth skylights) | VERIFIED / APPROXIMATE |
| 10 | **Hospital** | **SRM General Hospital (`G+6`, 92 m × 86 m)** — bespoke **5-Spoke Radial Star Complex** matching OSM Quadrant D with octagonal atrium core, rooftop helipad `H` & ambulance portico; **SRM Medical College Hospital (`G+6`, 68 m × 56 m)** — bespoke **Curved Crescent Wing** matching OSM Quadrant D; **SRM Global Hospitals (`G+7`, H-wing)**; **SRM Dental College (`G+4`, L-wing)** | VERIFIED (OSM footprints) / APPROXIMATE (Dental) |
| 11 | **Sports facility** | **Dr. T. R. Paarivendhar Aquatic Complex** (Olympic 8-lane pool, lane ropes, starting blocks, shaded spectator canopy); **A.G. Milkha Singh Stadium Pavilion** (tiered grandstand); Indoor Stadium; Central Gymnasium; Directorate of Sports | VERIFIED / APPROXIMATE |
| 12 | **Small commercial shop** | **Balaji & Campus Stores** (enterable retail store with counter & stationery/book shelves); Campus Banks & ATMs (Indian Bank, HDFC, CUB); Campus Post Office; Durga Sami Market; Vanga Central Laundry | APPROXIMATE |
| 13 | **Administrative building** | **SRM Main Arch Gate** & **Gate No. 4 / Out Gate** (iconic pink-and-white twin-arch gateways with circular SRM emblem); **SRM Clock Tower** (18.5 m four-face spire); **Potheri Railway Station** (dual tracks, Platforms 1 & 2, blue FOB); Main Bus Stand; Police Outpost; Main Admin Block; Estate Office; Aarush Block; Ganesh, Sai & Shiva Temples (Dravidian gopurams); Campus Mosque & Campus Church | VERIFIED / APPROXIMATE |

---

## 2. Walkable Enterable Interiors (15 Enterable Structures — Section 11)
1. **University Administrative Building (UB)** — Double-height granite atrium, reception desk, elevator bank, and walkable West Wing Ground Floor UB Canteen.
2. **SRM Central Library** — Walkable reading & stack hall with RFID security gates, issue counter, book stacks, and study tables.
3. **SRM Tech Park I** — Skylit central atrium, walkable West Wing 650-seat Tech Park Canteen, and East Wing AI/CSE Computing Lab.
4. **Vendhar Museum — "Makers of the Modern World" (Oct 2024)** — Enterable gallery with reception desk, 4 bronze sculpture plinths, Space/Rocketry exhibit pod, AI Cinema display screen, and heritage showcase wall.
5. **Dr. T. P. Ganesan Auditorium** — Grand 8-column colonnade, open foyer, climbable left/right exterior ramps, and Mini Hall I & II facades.
6. **Java Green / Java Food Court** — Walkable open-air food court with multi-colored food counters and student dining tables.
7. **Vendhar Square Café & Hangout Plaza** — Walkable open courtyard plaza with café kiosks and shaded umbrella seating.
8. **Main Entrance Food Joint** — Walkable roadside stall courtyard near Gate 4 / NH32.
9. **N Block Premium AC Men's Hostel (`G+19`)** — Enterable ground security reception lobby, visitor lounge & express lift doors.
10. **Nelson Mandela AC Men's Hostel (`G+9`)** — Enterable ground reception lobby & warden desk.
11. **Balaji & Campus Stores** — Enterable student stationery/bookshop & DTP counter.
12. **CRC Block (`G+8`)** — Walkable ground classroom `CRC-101` with chalkboard and lecture desks.
13. **Mechanical Engineering Hangar** — Walkable wide-span workshop interior with CNC/lathe benches and overhead crane beam.
14. **Aerospace Engineering Hangar** — Walkable steel-truss aircraft bay housing a static trainer aircraft.
15. **Potheri Railway Station, SRM Main Arch Gate, Gate 4, Main Bus Stand, Aquatic Complex, Sports Pavilion & Temples** — Open walkable approaches/decks/portals.

---

## 3. Honest Accuracy Limitations
- **Verified Exteriors & Footprints**: Major landmarks (Main Arch Gate, Gate 4, UB, Central Library, Clock Tower, Java, Vendhar Square, Vendhar Museum location, Tech Park I & II, TP Ganesan Auditorium, 5-spoke General Hospital, Crescent Medical College, Aquatic Pool, North Stadium, Potheri Station, and primary hostel columns) are calibrated directly from OpenStreetMap Zoom-17 geometry and 2024–2026 SRMIST references.
- **Approximated Details**: Exact interior room partitions of Vendhar Museum's 30 sub-zones, individual upper-floor corridors of G+15/G+19 towers, and secondary back-façade window rhythms of smaller departments are represented as clean, performant architectural approximations designed for 60 FPS laptop WebGL budgets.
