# AUTO3D — Technical Outline & Component Explanations (Class Presentation)

**Audience:** Computer Science Engineering students (3D WebGL / Three.js course)  
**Deliverable:** Single technical outline + component explanations for a 10–14 slide deck  
**Project:** AUTO3D — Interactive 3D automotive visualizer and educational WebGL app (Porsche 992 GT3 R)  
**Repository root:** `/home/yassine/Study/S3/WebGL/Project`

---

## 1) Project overview

### Goal
AUTO3D is a browser-based educational 3D application that turns a single high-fidelity automotive GLB into an explorable, data-driven learning tool. It goes beyond a passive “viewer”: users can **inspect parts**, **isolate/focus** components, **exploded view**, **simulate motion cues** (wheel spin/driving feel, door animation), apply **configuration** (paint/rims/environment/headlights/taillights/transparency), and access **engineering/learning modules** (disassembly, systems/layers, education/tours/quizzes, maintenance scenarios, 2D drawing exports, procedural factory demo).

### Audience
- CS engineering students learning **WebGL/Three.js concepts** through a real app architecture.
- Instructors evaluating understanding of: scene graph, asset pipelines, transforms/pivots, materials/PBR adjustments, interaction picking/feedback, state-driven rendering, and UX for 3D.

### Course context (3D WebGL / Three.js)
- Rendering stack: **Three.js** (`three@0.187.0`) via **React Three Fiber (R3F)** (`@react-three/fiber@9.8.2`) and helpers from **@react-three/drei** (`@react-three/drei@10.7.9`).
- Application shell: **React 19**, **Vite 8** (`vite@8.3.8`), global state with **Zustand 5** (`zustand@5.1.0`), animation with **GSAP** (`gsap@3.15.1`).
- Emphasis: clean separation (UI panels vs 3D scene), registry-based model understanding (`src/utils/modelRegistry.js`), and “data-first” content (`src/data/*`, JSON under `src/data/*.json` and modules data files).

### Credits / asset note (for slides, mention briefly)
- 3D model: “Porsche 992 GT3 R” by MattDoesBlender (Sketchfab), **CC BY-NC-SA 4.0** (see `src/data/config.js` `MODEL_SUMMARY`, `README.md`).

---

## 2) Tech stack (exact deps) and why each matters

From `package.json`:

### Runtime dependencies
- `react@^19.3.1`, `react-dom@^19.3.1`  
  Component-based UI, concurrent-friendly rendering of the app shell (panels, overlays). React drives layout and mode; the 3D canvas is embedded as a controlled viewport.
- `three@^0.187.0`  
  Core WebGL engine: scene graph, `Mesh`, `Material`, `Texture`, `Box3`, `Matrix4`, `Quaternion`, `Euler`, `Group`, color spaces/tonemapping, raycasting support through R3F events, etc. Used directly in `src/utils/modelRegistry.js`, viewer components, modules.
- `@react-three/fiber@^9.8.2` (`Canvas`, hooks like `useFrame`, `useThree`)  
  Declarative React renderer for Three.js: lifecycle, render loop integration, event system (pointer), `Canvas` configuration (`dpr`, `gl`, camera, `onCreated`, `onPointerMissed`).
- `@react-three/drei@^10.7.9` (`useGLTF`, `OrbitControls`, `Environment`, `ContactShadows`, `MeshReflectorMaterial`)  
  Production helpers: GLTF loading/caching/preload, camera controls with damping, HDR environment, contact shadows, reflector material for the studio floor.
- `zustand@^5.1.0`  
  Lightweight store (`src/store/useAppStore.js`, plus module stores like `src/state/useAssemblyStore.js`) for mode, selection/hover/isolation, camera requests, animation flags, configuration, model registry/stats, mobile UI state. Drives **state-driven rendering** (React + R3F read store; imperative scene updates happen in effects/frames).
- `gsap@^3.15.1`  
  Timelines/tweens for: camera moves in `CameraRig`, exploded transition in `CarModel`, door pivots animation. Chosen for robust easing, overwrite control, and precise timing.
- `@fontsource/inter@^5.3.0`, `@fontsource/space-grotesk@^5.3.0`  
  Self-hosted UI typography (loaded in `src/main.jsx`).
- `lucide-react@^1.72.0`  
  Icon set for UI panels/controls.
- `jspdf@^4.2.1`  
  Export support in 2D drawing flow (`src/ui/Drawing2DPanel.jsx`) alongside SVG export logic.

### Dev dependencies (relevant to engineering story)
- `vite@^8.3.8`, `@vitejs/plugin-react@^6.3.0`  
  Dev server/build; asset handling (e.g. `?url` import for GLB in `CarModel.jsx`).
- `vitest@^5.1.2`, `@testing-library/react@^16.3.3`, `@testing-library/jest-dom@^8.0.0`, `jsdom@^29.1.1`  
  Unit/component testing stack (logic tests referenced in docs).
- `@playwright/test@^1.65.0`  
  E2E/browser testing capability (tooling present).

### Scripts (from `package.json`)
- `npm run dev` (Vite, host 0.0.0.0), `npm run build`, `npm run preview`
- `npm test` (Vitest), `npm run validate:data`

---

## 3) High-level architecture (text/ASCII)

### Top-level layout
- Entry: `index.html` → `src/main.jsx` (imports fonts + global CSS, renders `<App />`).
- Root UI: `src/App.jsx`
  - Layout shells: `TopBar`, `LeftExplorer`, `RightPanel`, `BottomBar`, `StageHud`, `LoadingOverlay`
  - Main stage: switches between `Viewer` (default) and `FactoryViewer` when `mode === 'factory'`
  - Global keyboard shortcuts (Escape to clear/close panels+selection; `/` to focus explorer search on narrow/desktop behavior)
  - Registers lightweight mode handlers via `src/core/ModeController.js` and reacts to `mode` changes

### Runtime blocks (conceptual diagram)
```text
┌──────────────────────────────────────────────────────────────────────────────┐
│ React App (src/App.jsx)                                                      │
│  ┌──────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────┐             │
│  │ TopBar   │  │ LeftExplorer │  │ RightPanel   │  │ BottomBar│             │
│  └────┬─────┘  └──────┬───────┘  └──────┬───────┘  └────┬─────┘             │
│       │               │                 │               │                    │
│       └───────────────┴─────────┬───────┴───────────────┘                    │
│                                 │  read/write                                │
│                        ┌────────▼────────┐                                   │
│                        │ Zustand stores   │                                   │
│                        │ useAppStore      │  (mode, selection, camera,      │
│                        │ useAssemblyStore │   config, registry, flags…)      │
│                        │ etc.             │                                   │
│                        └────────┬────────┘                                   │
│                                 │                                            │
│  ┌──────────────────────────────▼──────────────────────────────────────────┐ │
│  │ Stage: Viewer (default) | FactoryViewer (mode==='factory')             │ │
│  │  R3F <Canvas>                                                           │ │
│  │    <StudioEnvironment/> <StudioFloor/> <DrivingRoad/>                   │ │
│  │    <CarModel onRegistry={…}/>  ← builds registry via modelRegistry.js  │ │
│  │    <AnnotationLayer/>  <LightRig/>                                      │ │
│  │    <CameraRig registry={…}/>  (OrbitControls + GSAP tweens)             │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────┘

Supporting/core modules (examples): src/core/ModeController.js, src/core/EventBus.js,
src/core/TransformManager.js (used by registry/explosion channels conceptually),
src/modules/* (assembly/systems/education/maintenance/drawing2d/factory), src/ui/* panels.
```

### Data flow (high level)
- **User action (UI)** → Zustand action (`useAppStore`) updates state (mode, selection, toggles, config).
- **R3F scene reacts** via hooks/effects in `CarModel`, `CameraRig`, lights/material updaters in `src/utils/modelRegistry.js`.
- **Model understanding** is centralized in a **registry** built once from the loaded GLTF scene (`buildModelRegistry(scene)`), exposed to app state (`setModelRegistry`) and consumed by camera focusing, isolation, overlays, explosion entries, light material lists, etc.

---

## 4) Data + model pipeline

### GLB loading (useGLTF)
- File: `src/components/viewer/CarModel.jsx`
- Uses `useGLTF(modelUrl)` with `modelUrl = new URL('../../../source/porsche_992_gt3_r.glb', import.meta.url)` (Vite asset handling).  
- Preload: `useGLTF.preload(modelUrl)`.
- Scene is taken from the GLTF result and passed into the registry builder.

### Model registry construction (`src/utils/modelRegistry.js`)
Key responsibilities (from `buildModelRegistry(scene)`):
- **Mesh audit & traversal**
  - Traverses `scene`, collects meshes (excluding overlay objects marked `isAuto3DOverlay`).
  - Computes a stable **path** per object via `buildPath()` (ancestor `name` chain) for pattern matching.
- **Component mapping via regex patterns (`src/data/components.js`)**
  - `resolvePrimary(path)` checks `MATCHABLE_COMPONENTS` (sorted by `matchPriority`, filtered to `available && patterns.length>0`) against `component.patterns` using `matchesAny()`.
  - Fallback: `FALLBACK_COMPONENT = 'carrosserie'` when nothing matches.
  - Educational metadata (labels, categories, descriptions, availability) lives in `COMPONENTS` / `CATEGORIES` in `src/data/components.js`. Many entries are **info-only** (`available: false`, empty `patterns`) to avoid “fake selection” of missing geometry.
- **Safe material cloning & enrichment**
  - Caches clones by original material UUID; assigns cloned materials to meshes (`mesh.material = ...`), preserves original via `mesh.userData.auto3dOriginalMaterial` for disposal cleanup.
  - Special handling examples (non-exhaustive, as implemented):
    - Car paint materials (`/Carpaint/i`) converted to `MeshPhysicalMaterial` with explicit PBR field copy + clearcoat defaults, tracked in `registry.paintMaterials`.
    - Rims (`/^EXT_RIM/i` excluding blur) tinted/roughness/metalness set from `RIM_COLOURS[0]` baseline, tracked in `registry.rimMaterials`.
    - Tires, discs, calipers, glass, mirrors, carbon, exhaust/metal-like, interior plastics/seats adjusted for plausible look.
    - Emissive light meshes (`Emissive_Light*`, `Glass_Emissive*`, `AUX_LIGHT*`) prepared with `emissiveMap = map`, tracked in `frontLightMaterials` / `rearLightMaterials`.
  - Stores per-material base snapshot in `material.userData.auto3dBase` for toggles (e.g. transparency restore).
- **Overlays for highlight/hover (no permanent geometry mutation)**
  - Creates overlay meshes (`THREE.Mesh`) cloned from selected geometry with additive/basic materials (`selectionMaterial`, `hoverMaterial`), added as children, `raycast` disabled, used for visual emphasis; removed/rebuilt on selection/hover changes.
- **Pivot creation for kinematics/explode hygiene**
  - `createPivot(group, pivotPoint, name)`: re-parents children under a new `Group` pivot placed at a computed local pivot point (bakes inverse translation into child transforms) so rotation is around a meaningful hinge/axle, not origin.  
    Used for:
    - Wheels/discs: `WHEEL_*` groups → `wheelPivots` (rotation.x animated for spin); `DISC_*` → `discPivots` (rotate with wheel in this setup).
    - Doors: `DOOR_L`/`DOOR_R` → `doorPivots` with computed hinge positions and target open angles.
- **Exploded view entries**
  - Builds `explodeEntries` (node + direction vector + base position + label) for curated groups (body subgroups, wheels/discs/calipers per side, doors, cockpit parts, wipers, etc.). `applyExplosion(registry, amount)` uses `TransformManager.setChannel(node,'explode', vector*amount)`.
- **Isolation (“presentation isolation”)**
  - `registry.setIsolation(componentId)`: hides all non-duplicate real meshes not belonging to the selected component’s mesh set (info-only selections leave scene unchanged behaviorally). Duplicates (e.g. rim blur variants filtered by `isRimDuplicate`) stay hidden.
- **Stats & bounds**
  - `modelStats`: nodes/meshes/materials/textures/triangles (approx), dimensions computed from world bounding box scaled in `CarModel` to a target length.
  - `getComponentWorldBox(componentId)` for camera framing.

### Material cloning/overrides (runtime updaters)
- `updatePaint(registry, paint)`: updates `registry.paintMaterials` (color/metalness/roughness/clearcoat from `PAINTS`).
- `updateRimColour(registry, rim)`: updates `registry.rimMaterials` from `RIM_COLOURS`.
- `updateTransparency(registry, enabled)`: toggles paint materials toward a translucent “x-ray-ish” look (opacity/depthWrite/transparent) using stored bases to restore.
- `updateLightMaterials(registry, {headlights,taillights})`: sets emissive color/intensity on tracked front/rear light materials.
- Anisotropy: `CarModel` sets max anisotropy (capped) on discovered textures after registry build.

### Resource management / disposal
- `registry.dispose()` (called in `CarModel` cleanup): removes overlays, disposes overlay materials, restores original materials on meshes, disposes cloned materials tracked in `materialClones`, resets arrays.
- `CarModel` also disposes some generated textures (floor/light pool textures) in `StudioFloor.jsx` via `useEffect` cleanup; HDR/environment handled by Drei components.

---

## 5) Interaction model

### Selection / hover
- Pointer interactions are handled in `CarModel`:
  - `onPointerOver` / `onPointerOut` use `event.object.userData.auto3dPrimary` (set during registry build) to call `setHovered(id)`, show hover overlay via registry, change cursor.
  - `onClick` picks the primary component id (`userData.auto3dPrimary`) and calls `selectComponent(id)`.
- `selectComponent(id)` in `useAppStore`:
  - Clears selection if falsy; otherwise sets `selectedId`, clears hover, sets `isolationId = id`, sets `componentFocusRequest` (nonce bumped), forces mode to `explore` unless already in a compatible flow, opens right panel/mobile sheet as appropriate.
- `clearSelection()` resets `selectedId`, `isolationId`, closes mobile right panel state.
- Canvas also uses `onPointerMissed` in `Viewer.jsx` to clear selection when clicking empty space.

### Isolation mode
- Implemented in `modelRegistry.setIsolation(componentId)`: hides non-duplicate meshes outside the selected component’s mesh list (info-only components → effectively no isolation applied). Overlays and hover are separate visual aids.
- UI surfaces isolation state (e.g. `StageHud` shows “Vue isolée” + mesh/triangle counts from `modelStats.componentStats`).

### Focus framing
- `CameraRig.jsx` listens to `componentFocusRequest` (nonce). When triggered and registry has a world box for the component, it computes a bounding sphere, chooses a camera direction/distance (clamped), tweens camera position and OrbitControls target with GSAP (`moveCamera`). Cancels/coordinates with user interaction (`onStart` kills tweens).

### Exploded view
- `useAppStore.setExplosion(value)` clamps to `[0,1]`, switches mode to `exploded` when entering (>0.01) and clears `isolationId` on enter (so parts remain visible), opens right panel context in that flow.
- `CarModel` tweens `explosionProgress` with GSAP and calls `applyExplosion(registry, value)` each update (uses `TransformManager` channels via `setChannel(...,'explode', ...)`).

### Transparency
- `toggleTransparency()` in store; `CarModel` calls `updateTransparency(registry, transparency)`. Affects paint materials (and is designed to preserve glass behavior per registry notes).

### Animations
- **Wheel spin / driving**: `CarModel` uses `useFrame` to accumulate `wheelAngle` when `wheelSpin || driving` (different speed factors), calls `spinWheels(registry, angle)`. `spinWheels` rotates `wheelPivots` and `discPivots` on X.
- **Doors**: `CarModel` tweens each `doorPivot.rotation.y` to open/closed angles from `registry.doorPivots` via GSAP when `doorsOpen` changes.
- **Camera presets / auto-rotate**: `CameraRig` moves to preset on `camera.nonce`/`preset`; `OrbitControls.autoRotate` toggled via store.

### Camera presets
- Defined in `src/data/config.js` (`CAMERA_PRESETS`, `CAMERA_BY_ID`, `HERO_CAMERA`). UI in `BottomBar` triggers `requestCamera(presetId)`.
- `CameraRig` also handles initial target setup and component-focus tweening.

### Modes (high level)
- Store `mode` values include: `overview`, `explore`, `config`, `education`, `exploded`, `disassembly`, `systems`, `maintenance`, `drawing`, `factory` (see `APP_MODES` in `src/data/config.js`).  
- `App.jsx` uses `modeController.switchTo(mode, ctx)` on mode changes and conditionally renders `FactoryViewer` for `factory`; other modes share `Viewer` + contextual panels (`RightPanel` routes to panels like `DisassemblyPanel`, `LayersPanel`, `EducationPanel`, `MaintenancePanel`, `Drawing2DPanel`, plus overview/explore/config UIs).

---

## 6) Key modules/components explained (bullet list)

### App shell & layout
- `src/main.jsx` — Boots React app, loads fonts (Inter, Space Grotesk), imports global styles, mounts `<App />`.
- `src/App.jsx` — Root layout: skip link, `TopBar`, workspace (left/right panels, `Stage` with `Viewer` or `FactoryViewer`, `StageHud` when not factory, `BottomBar` when not factory), mode controller registration/effects, keyboard shortcuts (Escape, `/`).
- `src/components/layout/TopBar.jsx` — Primary navigation (primary modes), tools menu, panel toggles (responsive mobile behavior), fullscreen/reset actions (behavior inferred from structure).
- `src/components/layout/LeftExplorer.jsx` — Component/library explorer (search, categories), integrates `PartsTree` view and selection hooks into store.
- `src/components/layout/RightPanel.jsx` — Contextual right panel: routes content by `mode` (overview/explore/config + tool panels: disassembly/systems/education/maintenance/drawing). Also contains overview/config/explore helper content components.
- `src/components/layout/BottomBar.jsx` — Stage dock: camera presets, auto-rotate, transparency toggle, motion popover (wheel spin, driving, speed, doors) controlling store flags.
- `src/components/layout/StageHud.jsx` — Overlay HUD: model caption/stats, hover/selection readout, isolation badge (mesh/triangle counts).
- `src/components/layout/LoadingOverlay.jsx` — Loading/error overlay tied to model readiness/error state in store (referenced by app flow).

### 3D viewer (R3F/Three)
- `src/components/viewer/Viewer.jsx` — `Canvas` setup: DPR clamp `[1, 1.75]`, tone mapping `ACESFilmicToneMapping`, `outputColorSpace = SRGBColorSpace`, error boundaries, passes registry up via `onRegistry`, clears selection on pointer miss, renders scene graph children and `CameraRig`.
- `src/components/viewer/CarModel.jsx` — Loads GLB (`useGLTF`), builds registry via `buildModelRegistry`, normalizes scale/origin to target length, applies store-driven updates (selection/hover/isolation, paint/rim/transparency, lights, assembly visibility via `useAssemblyStore.removed/hidden`, explosion tween, door tween, wheel spin in `useFrame`), sets texture anisotropy, manages cursor and picking (`userData.auto3dPrimary`).
- `src/components/viewer/CameraRig.jsx` — `OrbitControls` + GSAP camera tweens for preset changes (`camera.preset/nonce`) and `componentFocusRequest`; clamps distances/polar angles, disables auto-rotate during tweens.
- `src/components/viewer/StudioEnvironment.jsx` — HDR environment + fog + key/fill/rim lights driven by `useEnvironmentData()` (from `ENVIRONMENTS` in `src/data/config.js`).
- `src/components/viewer/StudioFloor.jsx` — Reflector/floor visuals, soft shadow/light pool textures, contact shadows tuned by environment.
- `src/components/viewer/DrivingRoad.jsx` — Visual road/ground motion aid when driving mode is active (supports “driving” feel in UX).
- `src/components/viewer/LightRig.jsx` — Additional lighting helpers (supplements environment/studio lights).
- `src/components/viewer/FactoryViewer.jsx` — Alternative scene for `mode === 'factory'`: renders procedural engine from `modules/factory/PartFactory` (`inline4Engine`) in its own `Canvas` with simple lights/grid/camera controls.

### Core / utilities / data
- `src/utils/modelRegistry.js` — Central model intelligence: path building, primary component resolution, material cloning policy, overlays, pivots (wheels/discs/doors), exploded entries, isolation, paint/rim/transparency/light updates, wheel spin/apply explosion helpers, disposal. (See section 4 for details.)
- `src/data/components.js` — Component catalog: `CATEGORIES`, `COMPONENTS` (patterns, availability, priorities, educational text), derived exports (`COMPONENTS_BY_CATEGORY`, `MATCHABLE_COMPONENTS`, `FALLBACK_COMPONENT`, `MODEL_SUMMARY`). Drives explorer UI and registry matching rules.
- `src/data/config.js` — App configuration data: `PAINTS`, `RIM_COLOURS`, `ENVIRONMENTS`, `DEFAULT_CONFIG`, `CAMERA_PRESETS/HERO_CAMERA`, `APP_MODES` (primary/tools), quality hints (`QUALITY`).
- `src/store/useAppStore.js` — Global Zustand store: mode transitions (with side effects like resetting explosion/doors/camera/flags in some modes), selection/focus/isolation, panel/mobile state, camera requests, animation toggles (autoRotate, explosion target, transparency, wheelSpin/driving/speed, doors), config setters, model readiness/stats/registry/error, derived getters (`getPaintData`, etc.).
- `src/core/ModeController.js` — Lightweight mode enter/exit controller used by `App.jsx` (register/ switchTo).
- `src/core/EventBus.js` — Event bus utility (used by some modules, e.g. disassembly events in UI panels).
- `src/core/TransformManager.js` — Additive transform channels (referenced by registry/explosion flow conceptually: base + channels like `explode`).

### UI panels & modules (brief)
- `src/ui/PartsTree.jsx` — Assembly/parts tree view used inside `LeftExplorer` (tab “Assemblage”).
- `src/ui/DisassemblyPanel.jsx` — Disassembly workflow UI (uses `modules/assembly/*`, `useAssemblyStore`, controller animations). Supports stepwise removal/installation logic driven by dependency graph/module controllers.
- `src/ui/LayersPanel.jsx` — Systems/layers visualization controls (`modules/systems/*`, layer controller) for colored/ghost/flux views.
- `src/ui/EducationPanel.jsx` — Education hub: annotations toggle, guided tours (from `src/data/tours.json`), quizzes (from `src/data/quizzes.json`), “Part Lab” view (`PartLab`) and camera/focus integration.
- `src/ui/MaintenancePanel.jsx` — Maintenance scenarios (`src/data/scenarios`, `modules/maintenance/engine`, `state/useMaintenanceStore`): diagnosis flow, step attempts with assembly integration/animations, hints/scoring context.
- `src/ui/Drawing2DPanel.jsx` — 2D drawing/projection (`modules/drawing2d/projection`): choose part/view, generate SVG preview, export SVG/PDF (jsPDF/canvas pipeline as implemented).

---

## 7) Performance and engineering choices

- **Renderer/device limits**
  - `Canvas dpr={[1, 1.75]}` in `Viewer.jsx` to cap pixel ratio cost while keeping quality. `powerPreference: 'high-performance'`, `antialias: true`, controlled `toneMapping` (`ACESFilmicToneMapping`, exposure ~0.94), `outputColorSpace = SRGBColorSpace`.
  - `shadows={false}` on main viewer canvas (uses `ContactShadows`/environment lighting strategies instead of heavy shadow maps in that setup). Floor uses `ContactShadows` with limited resolution/frames.
- **Asset & texture handling**
  - GLB loaded via `useGLTF` + preload; textures get anisotropy capped by device capability (`Math.min(8, maxAnisotropy)`) to improve oblique viewing without unbounded cost.
  - Environment HDRs and reflector settings chosen per environment (`envIntensity`, reflector resolution/blur settings in `StudioFloor`).
- **Scene updates are state-driven, not polling**
  - Zustand store changes trigger React/R3F updates and targeted `useEffect`/`useFrame` logic (e.g. only spin wheels when `wheelSpin||driving`). `invalidate` is used in parts of the flow where appropriate (R3F demand/render patterns appear in some components).
- **Highlight via overlays (mesh overlays) instead of material swaps for selection visuals**
  - Selection/hover use additive overlay meshes (`polygonOffset`, `depthWrite false`, `raycast` disabled) added to the scene graph temporarily per selection/hover, reducing destructive material churn for highlight state while keeping base materials intact.
- **Animation choices**
  - GSAP for camera and structural tweens (explosion, doors) with overwrite control and easing for smooth UX; `useFrame` only for continuous wheel rotation (small, bounded delta clamping).
- **Model pipeline safety**
  - Material clones preserve originals for cleanup; `isAuto3DOverlay` excludes helper meshes from registry/interaction; duplicates (e.g. rim blur) hidden by policy.
  - Pivoting via `createPivot` avoids visual artifacts from rotating groups around wrong origins (doors, wheels/discs).
- **Architecture choices for maintainability**
  - “Data-first” content: components/config/modes/scenarios/tours/quizzes in `src/data/*` and module JSON files (per `README.md`, `ARCHITECTURE.md`).
  - Clear UI/3D split: panels never directly mutate Three objects except through well-defined flows (store + registry helpers). Mode controller centralizes mode enter/exit hooks.
  - Testing/tooling present (Vitest, Playwright, data validation script) to support iterative engineering.

---

## 8) What the project demonstrates (learning outcomes for a WebGL/Three.js course)

- **Scene graph & hierarchy**: traversal of GLTF scene, path-based identification, grouping via pivots (`Group` re-parenting) for doors/wheels/discs, overlay children for highlights.
- **Transforms & pivots**: world/local transforms (`updateMatrixWorld`, `Box3`, `matrixWorld` inversions), computing hinge/axle pivots from bounding boxes, additive explosion channels via `TransformManager`.
- **Materials & PBR tweaks**: cloning materials, `MeshPhysicalMaterial` adjustments (clearcoat), per-family tuning (tires, glass, carbon, metals, emissive), runtime updates (paint/rim/light/transparency), texture anisotropy management.
- **Interaction patterns**: pointer event picking using `userData` mapping to logical components, hover/selection state mirrored in UI, overlay rendering for feedback, `onPointerMissed` clearing, cursor feedback.
- **State-driven rendering**: Zustand as single source of truth for mode/selection/config/animation; R3F components react via hooks/effects; separation of concerns between UI and 3D systems.
- **Asset pipeline**: GLB import via Vite (`?url`), `useGLTF` loading/preload, registry audit (counts, triangles), normalization/scaling to scene units, handling of duplicated/auxiliary meshes.
- **UX for 3D**: camera presets + GSAP transitions + OrbitControls constraints, isolation + focus framing, exploded view, motion controls (spin/driving/doors), configuration panels, and educational tooling layered on top of the same scene registry.

---

## 9) Suggested slide-by-slide plan (Slide 1..N)

Use these as a practical 12-slide plan (fits 10–14). Suggested screenshots are the files in `presentation/assets/` (expected filenames listed). If a filename is missing at build time, substitute the closest equivalent from the same set.

### Slide 1 — Title & context
- **Title:** AUTO3D — Interactive 3D WebGL Visualizer (Porsche 992 GT3 R)
- **Bullets:**
  - Course: 3D WebGL / Three.js (CS Engineering)
  - Goal: educational, data-driven exploration beyond a basic viewer
  - Stack highlights: React 19 + R3F + Three r187 + Zustand + GSAP + Vite 8
- **Screenshot (expected):** `presentation/assets/01-overview.png`

### Slide 2 — Project overview & learning goals
- **Title:** What AUTO3D does
- **Bullets:**
  - Explore a real GLB with component-level understanding (catalog + patterns)
  - Modes: overview, explore, config, education, plus tools (exploded, disassembly, systems, maintenance, drawing, factory)
  - Learning goals: scene graph, transforms, materials, interaction, state-driven 3D UX
- **Screenshot:** `presentation/assets/01-overview.png` (or `12-mobile-overview.png` to mention responsive)

### Slide 3 — Tech stack (exact deps)
- **Title:** Technology stack (from `package.json`)
- **Bullets:**
  - Runtime: `react`, `react-dom`, `three`, `@react-three/fiber`, `@react-three/drei`, `zustand`, `gsap`, fonts/icons, `jspdf`
  - Build/dev: `vite`, `@vitejs/plugin-react`, testing (`vitest`, Testing Library, jsdom), `@playwright/test`
  - Why each matters (1 line each): declarative 3D (R3F), helpers (Drei), global state (Zustand), animation (GSAP), exports (jsPDF)
- **Screenshot:** `presentation/assets/01-overview.png`

### Slide 4 — High-level architecture
- **Title:** Architecture: UI + Store + R3F Scene
- **Bullets:**
  - `src/App.jsx` composes layout (`TopBar/LeftExplorer/RightPanel/BottomBar/StageHud`) + stage (`Viewer`/`FactoryViewer`)
  - `useAppStore` drives mode/selection/camera/config/animation flags
  - `Viewer` hosts `Canvas` with environment/floor/road/car/lights/camera rig; `ModeController` reacts to mode changes
  - Cite: `src/App.jsx`, `src/store/useAppStore.js`, `src/components/viewer/Viewer.jsx`
- **Screenshot:** `presentation/assets/01-overview.png`

### Slide 5 — Data + model pipeline (GLB → registry)
- **Title:** Model pipeline & registry (`modelRegistry.js`)
- **Bullets:**
  - `useGLTF` loads `source/porsche_992_gt3_r.glb` (`CarModel.jsx`), preload enabled
  - `buildModelRegistry(scene)`: mesh audit, path building, primary mapping via regex `patterns` in `src/data/components.js` + priority + fallback
  - Material cloning policy: paint/rims/tires/discs/calipers/glass/emissives tracked; originals preserved for disposal
  - Pivots: `createPivot` for wheels/discs (`WHEEL_*`, `DISC_*`) and doors (`DOOR_*`); exploded entries curated
  - Cite: `src/components/viewer/CarModel.jsx`, `src/utils/modelRegistry.js`, `src/data/components.js`
- **Screenshot:** `presentation/assets/02-explorer-selected.png`

### Slide 6 — Interaction model (selection, isolation, focus)
- **Title:** Interaction: pick, hover, isolate, focus
- **Bullets:**
  - Picking via `userData.auto3dPrimary` on meshes; hover overlays vs selection overlays
  - `selectComponent` sets selection + `isolationId` + `componentFocusRequest` (nonce), opens panels (responsive behavior)
  - `setIsolation`: hides non-selected real meshes (duplicates kept hidden); info-only components handled safely
  - `CameraRig` tweens to component bounding sphere on focus request (GSAP)
  - Cite: `src/components/viewer/CarModel.jsx`, `src/store/useAppStore.js`, `src/components/viewer/CameraRig.jsx`, `src/utils/modelRegistry.js`
- **Screenshot:** `presentation/assets/03-isolated-wheels.png`

### Slide 7 — Exploded view, transparency, motion
- **Title:** Exploded, transparency, and animations
- **Bullets:**
  - Explosion: `setExplosion` clamps + mode switch; GSAP tweens progress → `applyExplosion` via `TransformManager` channels
  - Transparency: toggles paint materials (restore via stored bases)
  - Motion: wheel/disc rotation in `useFrame` (`spinWheels`), door pivots tweened by `doorsOpen`, driving/wheel speed flags
  - Cite: `src/store/useAppStore.js`, `src/components/viewer/CarModel.jsx`, `src/utils/modelRegistry.js`
- **Screenshot:** `presentation/assets/04-exploded.png`

### Slide 8 — Configuration & environments
- **Title:** Configuration mode (look & lighting)
- **Bullets:**
  - Paints (`PAINTS`), rims (`RIM_COLOURS`), environments (`ENVIRONMENTS`) from `src/data/config.js`
  - Runtime updates: `updatePaint`, `updateRimColour`, `updateLightMaterials` (headlights/taillights emissives + scene lights in rig/environment)
  - Studio: `StudioEnvironment`, `StudioFloor` (HDR, fog, reflector/contact shadows tuned per environment)
- **Screenshot:** `presentation/assets/05-config.png`

### Slide 9 — Systems & disassembly (engineering tools)
- **Title:** Tools: Systems layers + Disassembly
- **Bullets:**
  - Systems/layers: `LayersPanel` + `modules/systems/*` (colored/ghost/flux style views driven by registry/state)
  - Disassembly: `DisassemblyPanel` + `modules/assembly/*` + `useAssemblyStore` (dependency graph, stepwise remove/install, animations)
  - Emphasize “data/module-driven” behavior and state separation
- **Screenshot:** `presentation/assets/06-systems.png` (and optionally mention `07-disassembly.png`)

### Slide 10 — Education & maintenance
- **Title:** Education and maintenance modules
- **Bullets:**
  - Education (`EducationPanel`): annotations, guided tours (`data/tours.json`), quizzes (`data/quizzes.json`), Part Lab, camera/focus integration
  - Maintenance (`MaintenancePanel`): scenarios (`data/scenarios`), diagnosis + step attempts, hints/scoring via `modules/maintenance/engine` + `useMaintenanceStore`, integrates with assembly actions
- **Screenshot:** `presentation/assets/09-education.png` and/or `08-maintenance.png`

### Slide 11 — Drawing 2D, factory, and performance choices
- **Title:** Extras + performance/engineering choices
- **Bullets:**
  - Drawing 2D (`Drawing2DPanel`, `modules/drawing2d/projection`): projection views, SVG export, PDF via `jspdf`
  - Factory mode: `FactoryViewer` renders procedural engine (`modules/factory/PartFactory`) in separate scene
  - Performance: DPR clamp, tone mapping/sRGB, overlays for highlights, GSAP for tweens, `useFrame` only for wheel spin, anisotropy capped, disposal of clones/overlays
- **Screenshot:** `presentation/assets/10-drawing.png`, `presentation/assets/11-factory.png`

### Slide 12 — Outcomes & demo map (close)
- **Title:** What this demonstrates (course takeaways)
- **Bullets:**
  - Scene graph, pivots/transforms, PBR/material overrides, interaction + overlays, state-driven rendering, GLTF asset pipeline, 3D UX patterns
  - Demo path suggestion: Overview → Explore + select → Isolate/focus → Exploded → Config → (one tool) Education or Systems
- **Screenshot:** `presentation/assets/12-mobile-overview.png` (responsive) or `01-overview.png`

---

## Appendix: Key file path index (quick reference)
- App/bootstrap: `src/main.jsx`, `src/App.jsx`
- State: `src/store/useAppStore.js`, `src/state/useAssemblyStore.js` (and other module stores)
- Viewer: `src/components/viewer/Viewer.jsx`, `CarModel.jsx`, `CameraRig.jsx`, `StudioEnvironment.jsx`, `StudioFloor.jsx`, `DrivingRoad.jsx`, `LightRig.jsx`, `FactoryViewer.jsx`
- Core: `src/core/ModeController.js`, `src/core/EventBus.js`, `src/core/TransformManager.js`
- Model/data: `src/utils/modelRegistry.js`, `src/data/components.js`, `src/data/config.js`
- Panels/UI: `src/components/layout/*`, `src/ui/*` (`DisassemblyPanel`, `LayersPanel`, `EducationPanel`, `MaintenancePanel`, `Drawing2DPanel`, `PartsTree`)
- Assets (slides): `presentation/assets/01-overview.png` … `12-mobile-overview.png`