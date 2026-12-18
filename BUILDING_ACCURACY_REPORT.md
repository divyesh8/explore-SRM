# SRM LIFE 2.0 — Building Accuracy Report

This report documents the architectural research, reference files, implemented `.glb` 3D assets, verified structural details, missing fine details, and honest accuracy limitations for every major SRM Institute of Science and Technology, Kattankulathur (SRM KTR) landmark implemented in **SRM LIFE 2.0**.

> **Copyright & Reference Policy**: Publicly accessible institutional documentation, surveyed geographic coordinates, and walkthrough photography were used strictly for architectural analysis and procedural/3D modelling. Zero copyrighted photographs are redistributed or applied as image textures.

---

## 1. SRM Main Arch Gate (GST Road / Potheri Approach)
- **Reference Dossier**: `references/main-entrance/main-arch-gate_checklist.json`, `references/main-entrance/main-arch-gate_views.svg`
- **Implemented Model**: `public/models/buildings/main-arch-gate.glb` (`29.3 KB`)
- **Verified Architectural Details**: Western campus approach off GST Road (NH-32) opposite Potheri; dual-carriageway vehicular entrance with central median island, flanked by pedestrian wicket portals, security gatehouse cabin, and SRM institutional navy/stone/crimson colour identity.
- **Missing Details**: Intricate carved metallic crest relief and dynamic motorized boom-barrier arm animation.
- **Accuracy Limitations**: Exact pier cross-section widths and security cabin footprint are high-confidence approximations.

## 2. SRM Clock Tower & Vendhar Square
- **Reference Dossier**: `references/gardens/vendhar-square-clock-tower_checklist.json`, `references/gardens/vendhar-square-clock-tower_views.svg`
- **Implemented Model**: `public/models/buildings/clock-tower.glb` (`66.1 KB`)
- **Verified Architectural Details**: Positioned along the primary arterial walk between the Main Arch Gate and University Building; four-faced clock spire set within a landscaped pedestrian roundabout square.
- **Missing Details**: Live real-time rotating clock hands synchronized to IST wall-clock time.
- **Accuracy Limitations**: Ornamental moulding profiles simplified for 60 FPS browser rendering.

## 3. University Administrative Building (UB Block)
- **Reference Dossier**: `references/university-building/university-building_checklist.json`, `references/university-building/university-building_views.svg`
- **Implemented Model**: `public/models/buildings/university-building.glb` (`267.8 KB`, enterable)
- **Verified Architectural Details**: **Ground + 15 Floors (G+15)** (`58m` height), GPS anchor `12.82278° N, 80.04182° E`; symmetrical twin-wing high-rise massing flanking a structural blue-teal glass central core; grand colonnaded portico with steps and ramps; **enterable sweeping multi-storey skylit central atrium**, reception helpdesk, and **verified elevator concourse**.
- **Missing Details**: Upper administrative floors (Floors 4–15, including 15th-floor *Dr. Venkatraman Ramakrishnan Hall* and *Dr. S. Radhakrishnan Hall*) are represented structurally on the exterior and listed on the lobby directory but are not yet individually walkable.
- **Accuracy Limitations**: Exact internal partition walls and corridor dimensions on the ground floor are functional approximations.

## 4. SRM Central Library
- **Reference Dossier**: `references/library/central-library_checklist.json`, `references/library/central-library_views.svg`
- **Implemented Model**: Integrated East Podium Wing of `public/models/buildings/university-building.glb` (enterable)
- **Verified Architectural Details**: Housed directly inside the University Building framework (~1.50 lakh sq. ft. across lower/podium levels); **enterable ground reading & stack hall** equipped with **RFID security turnstile gates**, circulation counter, double-sided book stacks, study tables, and digital OPAC/reference computer workstations.
- **Missing Details**: Multi-floor upper library stack levels (Levels 2–3) are represented by the podium mezzanine slab rather than separate walkable book floors.
- **Accuracy Limitations**: Shelf row count and reading-table geometry are scaled for smooth third-person camera clearance.

## 5. SRM Tech Park (Tech Park 1)
- **Reference Dossier**: `references/tech-park/tech-park_checklist.json`, `references/tech-park/tech-park_views.svg`
- **Implemented Model**: `public/models/buildings/tech-park.glb` (`186.8 KB`, enterable)
- **Verified Architectural Details**: **Ground + 15 Floors (G+15)** (`59m` height), GPS anchor `12.82472° N, 80.04500° E`; contemporary corporate silver-ACP and deep cobalt glass curtain-wall envelope; cantilevered steel-and-glass drop-off canopy; **enterable soaring skylit central atrium** with staggered open collaborative sky-bridge terraces visible vertically across levels, elevator core, and **enterable Ground-Floor CSE / AI Computing Lab** with dual-monitor workstations.
- **Missing Details**: Upper seminar halls (*Ramanujan Hall*, *Turing Hall*, *Sir J. C. Bose Hall*) are documented on the atrium directory rather than individually enterable rooms.
- **Accuracy Limitations**: Floorplate aspect ratio condensed slightly to maintain crisp curtain-wall mullion detail within a `<190 KB` GLB budget.

## 6. SRM Tech Park 2 (Tech Tower 02)
- **Reference Dossier**: `references/tech-park/tech-park-2_checklist.json`, `references/tech-park/tech-park-2_views.svg`
- **Implemented Model**: `public/models/buildings/tech-park-2.glb` (`38.4 KB`)
- **Verified Architectural Details**: **Ground + 15 Floors (G+15)** high-rise extension adjacent to Tech Park 1; flush cyan-blue unitized curtain wall with crisp white ACP exoskeleton grid and visible diagonal escalator motif inside the glazed entrance podium.
- **Missing Details**: Walkable interior escalator concourse and vending/breakout floors (exterior-only in v2.0).
- **Accuracy Limitations**: Exact setback angle relative to Tech Park 1 is an approximation along Tech Park Boulevard.

## 7. Dr. T. P. Ganesan Auditorium
- **Reference Dossier**: `references/auditorium/tp-ganesan-auditorium_checklist.json`, `references/auditorium/tp-ganesan-auditorium_views.svg`
- **Implemented Model**: `public/models/buildings/tp-ganesan-auditorium.glb` (`137.6 KB`, enterable foyer & climbable exterior ramps)
- **Verified Architectural Details**: **Ground + 2 Floors (G+2)** mega-auditorium (`12.82367° N, 80.04440° E`, ~3,000+ viewer seats); grand 8-column front portico, **enterable glazed foyer lobby** with acoustic timber wall panelling, stepped long-span acoustic roof rising to the rear stage fly-tower, and **signature twin sweeping exterior pedestrian ramps** on the North and South flanks with **Mini Auditorium I & II** entrances nested directly underneath the ramp structures.
- **Missing Details**: The 3,000-seat tiered inner main bowl behind the ceremonial acoustic doors is closed between events to preserve browser polygon budget.
- **Accuracy Limitations**: Exterior ramp slope (`5.2m` rise over `24m` run) is tuned for effortless third-person walkability.

## 8. CRC Block (Main Academic Classroom Complex)
- **Reference Dossier**: `references/academic-blocks/main-academic-crc_checklist.json`, `references/academic-blocks/main-academic-crc_views.svg`
- **Implemented Model**: `public/models/buildings/main-academic-crc.glb` (`163.0 KB`, enterable Ground & First Floor)
- **Verified Architectural Details**: **Ground + 8 Floors (G+8)** lecture-hall complex in the Main Campus Engineering Quadrangle; warm sand plaster with terracotta chajja window sunshades, open verandah colonnade, **enterable Smart Lecture Hall CRC-101** (with interactive hinged door, desks, podium, chalkboard), and **climbable U-staircase** to the First-Floor Quadrangle Balcony.
- **Missing Details**: Floors 2–8 classrooms and *Sir Visvesvaraya Hall* are exterior-only.
- **Accuracy Limitations**: Internal classroom desk count scaled to 3×3 double-benches for comfortable camera movement.

## 9. Faculty of Engineering & Technology (Hi-Tech G+6 / BEL G+5 / ESB G+3)
- **Reference Dossier**: `references/academic-blocks/fet-engineering-cluster_checklist.json`, `references/academic-blocks/fet-engineering-cluster_views.svg`
- **Implemented Model**: `public/models/buildings/fet-engineering.glb` (`35.6 KB`)
- **Verified Architectural Details**: Combines the **G+6 Hi-Tech Block** height profile with a stepped **G+3 Electrical/Mechanical Sciences** wing, modular laboratory strip glazing, slate-blue spandrels, and rooftop communications mast.
- **Missing Details**: Individual separate footprints for Mechanical Blocks A–E and Aerospace Hangar are consolidated into a representative stepped L-wing engineering complex.
- **Accuracy Limitations**: Consolidated cluster footprint (labelled approximation).

## 10. School of Architecture & Interior Design (SAID / B.Arch Block)
- **Reference Dossier**: `references/academic-blocks/architecture-block_checklist.json`, `references/academic-blocks/architecture-block_views.svg`
- **Implemented Model**: `public/models/buildings/architecture-block.glb` (`25.0 KB`)
- **Verified Architectural Details**: **Ground + 3 Floors (G+3)** along the avenue linking toward Tech Park; expressive exposed terracotta brick base, cantilevered fair-faced concrete upper studio volume, vertical brise-soleil fins, and sawtooth north-light studio skylights.
- **Missing Details**: Interior drafting studios (exterior-only).
- **Accuracy Limitations**: Brise-soleil and cantilever geometry stylized from institutional studio typology.

## 11. School of Bioengineering Block
- **Reference Dossier**: `references/academic-blocks/bioengineering-block_checklist.json`, `references/academic-blocks/bioengineering-block_views.svg`
- **Implemented Model**: `public/models/buildings/bioengineering-block.glb` (`41.5 KB`)
- **Verified Architectural Details**: **Ground + 6 Floors (G+6)** positioned adjacent to SRM Tech Park; crisp off-white laboratory facade with distinctive bio-teal vertical sun-breakers and rooftop laboratory fume-hood exhaust stacks.
- **Missing Details**: 6th-floor *Prof. G. N. Ramachandran Hall* interior (exterior-only).
- **Accuracy Limitations**: Exact window bay count per floor is a clean modular approximation.

## 12. SRM Kattankulathur Dental College & Hospital
- **Reference Dossier**: `references/academic-blocks/dental-college_checklist.json`, `references/academic-blocks/dental-college_views.svg`
- **Implemented Model**: `public/models/buildings/dental-college.glb` (`27.7 KB`)
- **Verified Architectural Details**: Situated in the north-western Health Sciences precinct; clinical off-white and medical-blue facade, drive-through patient/ambulance drop-off portico, and rooftop healthcare cross emblem.
- **Missing Details**: Adjacent general SRM Medical College Hospital blocks and interior dental clinics.
- **Accuracy Limitations**: Floor count (`G+4`) is explicitly labelled as an approximation where public block-by-block blueprints are unpublished.

## 13. Java Green Food Court
- **Reference Dossier**: `references/canteens/java-green_checklist.json`, `references/canteens/java-green_views.svg`
- **Implemented Model**: `public/models/buildings/java-green.glb` (`128.2 KB`, enterable)
- **Verified Architectural Details**: Centrally located between the Clock Tower/University Building and Tech Park/Auditorium avenues; **enterable open-air tropical pavilion** with twin-gable forest-green metal roofs, 4 multi-cuisine counters, interactive menu board, and shaded student dining tables & benches.
- **Missing Details**: Individual vendor brand logos omitted to respect trademark guidelines.
- **Accuracy Limitations**: Stall counter sequence generalized into 4 representative campus cuisine stalls.

## 14. Student Hostel Towers (Paari, Kaari, Oori & Nelson Mandela Zone)
- **Reference Dossier**: `references/hostels/hostel-towers_checklist.json`, `references/hostels/hostel-towers_views.svg`
- **Implemented Model**: `public/models/buildings/hostel-towers.glb` (`88.6 KB`)
- **Verified Architectural Details**: **Ground + 9 Floors (G+9 = 10 levels)** verified across Paari, Kaari, Oori, Adhiyaman, and Nelson Mandela blocks; ochre-and-cream facades with recessed residential balcony grids, central warden archway/mess pavilion, rooftop solar tanks, and adjacent student bicycle racks.
- **Missing Details**: Individual interior dorm rooms and separate women's hostel blocks (Meenakshi / Sannasi / M-Block) beyond the south-eastern boundary.
- **Accuracy Limitations**: Represented as a twin G+9 tower complex to sustain 60 FPS on integrated laptop GPUs.

## 15. SRM Main Sports Ground & Potheri Lake Vista Garden
- **Reference Dossier**: `references/gardens/sports-complex_checklist.json`, `references/campus-map/campus_master_coordinates.json`
- **Implemented Model**: `public/models/buildings/sports-arena.glb` (`41.0 KB`) + `GroundAndRoads.tsx`
- **Verified Architectural Details**: Full turf pitch with chalk markings, terracotta track apron, regulation football goalposts, 5-tier covered spectator bleachers, 4 stadium floodlight towers, and Potheri Lake waterfront promenade on the north-western fringe.
- **Missing Details**: Separate SRM Indoor Stadium building.
- **Accuracy Limitations**: Running track apron is rectangular around the pitch rather than a full 400m oval to fit comfortably beside Hostel Avenue.
