# SRM LIFE — Technical Audit of Existing Prototype (Part 1)

## 1. Repository & React / Three.js Architecture
- **Stack**: React 19.3, TypeScript 7, Vite 8.4, Three.js 0.187, `@react-three/fiber` 9.8, `@react-three/drei` 10.7, `@react-three/rapier` 2.2 (`@dimforge/rapier3d-compat` 0.19.2), Zustand 5.1, Tailwind CSS 4.3.
- **State Separation**: High-frequency per-frame state (`playerState`, `cameraState`, `input`, `interactables` registry) is cleanly isolated in `src/game/` outside React state so 60 FPS movement and camera updates never trigger React re-renders. Persistent UI/save state (`character`, `settings`, `discovered`) lives in `src/store/gameStore.ts`.
- **Verdict**: Preserve and extend `src/game/` and `src/store/gameStore.ts` rather than replacing the architecture.

## 2. Current Rendering System
- Uses WebGL2 via R3F `<Canvas>` with `ACESFilmicToneMapping`, dynamic `dpr` scaling per graphics preset (`low` / `medium` / `high`), procedural atmospheric `<Sky>` + distance `<fog>`, hemisphere fill light, and a player-following quantized directional sunlight frustum (`SkyAndLighting.tsx`).
- **Gaps**: Lacks subtle environment reflections/hemisphere ground bounce tuning for glass curtain walls (essential for SRM Tech Park and University Building), contact shadows under characters/NPCs, and progressive lazy-loading boundaries per campus sector.

## 3. Existing 3D Models & Textures
- **`public/models/` is currently empty** — all geometry in Phase 1 is built procedurally in TypeScript at runtime via `Builder` (`src/utils/geometryBuilder.ts`), and all textures are generated via 2D `<canvas>` procedural noise (`src/utils/textures.ts`).
- **Gaps**: Every major SRM KTR building and student avatar must be compiled into real, modular binary `.glb` (glTF 2.0) assets under `public/models/buildings/`, `public/models/characters/`, and `public/models/environment/`, loaded progressively via `useGLTF`.

## 4. Missing SRM KTR Buildings & Landmarks
None of the real SRM KTR landmarks exist yet. All 15 target landmarks are missing:
1. **SRM Main Arch Gate** (GST Road / Potheri entrance arch)
2. **University Administrative Building** (UB — iconic multi-storey central complex & Central Library wing)
3. **Central Library** (multi-level library within/adjacent to University Building complex)
4. **SRM Tech Park** (15-storey signature engineering & research tower)
5. **Dr. T. P. Ganesan Auditorium** (monumental fan-shaped / grand portico auditorium complex, ~4,000 capacity)
6. **Tech Park 2** (modern high-rise academic/research tower)
7. **Main Academic Blocks / Basic Engineering & CRC** (Main Campus quadrangle blocks)
8. **Faculty of Engineering and Technology (FET) / Hi-Tech & Mechanical/ESB blocks**
9. **School of Architecture and Interior Design (SAID)**
10. **Bioengineering Block** (School of Bioengineering)
11. **SRM Kattankulathur Dental College & Hospital**
12. **Student Hostel Towers** (Paari / Kaari / Oori / Adhiyaman / Nelson Mandela / Sannasi / M-Block zone)
13. **University Canteens** (Java Green food court & UB/Tech Park canteens)
14. **Sports Grounds** (SRM turf/athletic stadium & courts)
15. **Gardens, Clock Tower / Flag Plaza & Potheri Lake / Open Spaces**

## 5. Inaccurate Prototype Geometry & Geography
- `src/data/campusMap.ts` uses an arbitrary `240m × 270m` fictional test grid with 3 generic buildings (`AcademicBlock`, `CanteenPavilion`, `BlockB`).
- Must be replaced by a metric coordinate system anchored to real surveyed SRM KTR geography (east of GST Road / NH-32 & Potheri Railway Station around `12.823° N, 80.044° E`).

## 6. Character Models & Customization
- `HumanModel.tsx` uses procedural lathe/capsule primitives with only 2 genders, 6 skin tones, 6 simple hair caps, 4 tops, and basic colour swatches.
- **Gaps**: Missing skeletal `.glb` rigging, facial presets (eye shapes, eyebrow styles, facial details), medium/curly hair geometry, oversized shirts/sweatshirts/jeans/joggers/shorts, footwear types (sneakers, casual, sports, sandals), accessories (watches, glasses, backpacks, SRM ID card lanyard, neck headphones), and body height/build presets.

## 7. Movement & Animation System
- **Movement (`Player.tsx` + `PlayerController.ts`)**: Rapier `KinematicCharacterController` with coyote time, jump buffering, seamless stair ramp colliders, and slope velocity preservation works reliably.
- **Animation**: Currently procedural Euler sine-waves for only 5 states (`idle`, `walk`, `run`, `jump/fall`, `sit`). Missing proper skeletal `AnimationClip` playback via `THREE.AnimationMixer` with cross-fade blending, walk/run/sprint speed matching, `landing`, `turning`, `standing up`, `talking`, and `waving` emotes.

## 8. Camera Controls
- `ThirdPersonCamera.tsx` provides pointer-lock + drag-to-orbit fallback, scroll zoom, over-the-shoulder offset, Rapier raycast collision avoidance, and first-person toggle (`V`).
- **Improvements Needed**: Smoother spherical interpolation when exiting building doorways, character fade/visibility protection at ultra-close wall distances, and mobile pinch-zoom / smoother touch inertia.

## 9. Gameplay & Navigation Gaps
- Has zone discovery notifications, interactive hinged doors, benches, signboards, 2D canvas minimap, and SVG map modal.
- **Missing**: Destination waypoint routing along walkable campus roads (never cutting through walls), Campus Missions, Daily Campus Challenges, Hidden Collectibles, Student NPCs with walking patrol paths & campus dialogue, and interiors for University Building, Central Library, and Tech Park.

## 10. Performance Bottlenecks & Optimization Plan
- Currently bundles a single `3.5 MB` JS chunk because Three.js + Rapier WASM load eagerly; lazy-loading scenes/GLBs and splitting chunks will cut initial load time.
- Building interiors and distant campus sectors (e.g., Hostels / Dental / Bioengineering zones) should stream/cull by sector distance, while trees, streetlights, vehicles, bicycles, and furniture remain batched/instanced.
