# AUTO3D — Visual Redesign Handoff

## Project Objective
Transform the existing AUTO3D application into an exceptionally polished, visually distinctive, premium automotive 3D engineering experience with:
- Porsche-inspired premium automotive aesthetics
- Professional engineering interface clarity
- Cinematic 3D presentation
- Modern technical visualization
- Sophisticated interaction design

## Repository Architecture

### Key Directories
- `src/components/layout/` — TopBar, LeftExplorer, RightPanel, BottomBar, StageHud, LoadingOverlay
- `src/components/viewer/` — Viewer, CarModel, CameraRig, LightRig, StudioEnvironment, StudioFloor
- `src/components/common/` — ErrorBoundary, ComponentIcon, Switch
- `src/ui/` — Panel components for each mode (DisassemblyPanel, LayersPanel, EducationPanel, MaintenancePanel, Drawing2DPanel, PartsTree, PartLab, UploadPanel, GeneratedPartsExplorer)
- `src/modules/` — Assembly (dependencyGraph, disassemblyController), Systems (layerController, systemResolver), Factory (PartFactory), Maintenance (engine), Drawing2D (projection)
- `src/core/` — EventBus, ModeController, TransformManager
- `src/state/` — useAppStore, useAssemblyStore, useMaintenanceStore
- `src/data/` — components.js, config.js, parts.json, systems.json, annotations.json, tours.json, quizzes.json
- `src/styles/` — global.css, panels.css, responsive.css, upload.css
- `src/utils/` — modelRegistry, generatedScene, recipe

### Key Components & Stores
- `useAppStore` — Main application state (mode, selection, camera, explosion, transparency, config)
- `useAssemblyStore` — Disassembly, layers, annotations state (persisted)
- `useMaintenanceStore` — Maintenance scenarios state (persisted)
- `TransformManager` — Additive transform channels (disassembly, explode, layer, procedure)
- `ModeController` — Mode lifecycle (enter/exit handlers)

## Skills Applied
- `popular-web-designs` — Design system reference (Stripe, Linear, Vercel, BMW, Apple patterns)
- `claude-design` — Design process and taste
- Custom design system based on Porsche premium automotive aesthetics

## Design System (Established)

### Typography
- **Display**: Space Grotesk (headings, UI labels, technical values)
- **Body**: Inter (readable supporting content)
- **Monospace**: ui-monospace, SFMono-Regular, Menlo (measurements, coordinates, identifiers)

### Color Palette (Dark/Graphite Theme)
```
--bg: #0d0f11 (deep charcoal)
--surface: #14171a (graphite panels)
--surface-raised: #1a1e22 (elevated surfaces)
--surface-soft: #1e2227 (subtle backgrounds)
--surface-sink: #0f1215 (deep recesses)

--ink: #f0f0ee (primary text)
--ink-soft: #c8c8c4 (secondary text)
--muted: #7a7a76 (tertiary text)
--muted-soft: #555552 (disabled/placeholder)

--border: #2a2e33 (subtle borders)
--border-strong: #3a3f45 (stronger borders)

--accent: #d5001c (Porsche Guards Red)
--accent-bright: #ed1b32 (hover/active)
--accent-soft: rgba(213, 0, 28, 0.08) (subtle backgrounds)
--accent-border: rgba(213, 0, 28, 0.25) (focus rings)

--ok: #2e8b57 (success)
--warning: #c9821a (warning)
```

### Spacing & Radius
- `--space-1`: 4px, `--space-2`: 8px, `--space-3`: 12px, `--space-4`: 16px, `--space-5`: 24px, `--space-6`: 32px
- `--radius-sm`: 6px, `--radius`: 10px, `--radius-lg`: 14px

### Shadows
- `--shadow-panel`: 0 24px 64px rgba(0,0,0,0.35), 0 2px 8px rgba(0,0,0,0.2)
- `--shadow-soft`: 0 8px 24px rgba(0,0,0,0.25)
- `--shadow-inner`: inset 0 1px 0 rgba(255,255,255,0.03)

## Completed Work

### Phase 1 — Audit ✓
- Inspected entire project structure
- Read all layout, viewer, UI panel components
- Examined all modules (assembly, systems, factory, maintenance, drawing2d)
- Reviewed data files (components, config, parts, systems, annotations, tours, quizzes)
- Reviewed existing CSS (global.css, panels.css, responsive.css)
- Analyzed existing screenshots in presentation/assets/
- Identified visual weaknesses: light theme, generic SaaS feel, insufficient contrast, inconsistent spacing, basic 3D lighting

## Current State
- Tests passing (18/18)
- Build working
- Application runs at localhost:5173
- HANDOFF.md created

## Next Actions (Priority Order)
1. **Phase 2 — Design System**: Rewrite global.css with new dark theme, typography scale, spacing system, component primitives
2. **Phase 3 — Application Shell**: Redesign TopBar, LeftExplorer, RightPanel, BottomBar, StageHud, LoadingOverlay with new design system
3. **Phase 4 — Mode Redesign**: Update each panel component (Disassembly, Layers, Education, Maintenance, Drawing2D, PartsTree, PartLab)
3. **Phase 5 — 3D Presentation**: Improve StudioEnvironment, StudioFloor, LightRig, CarModel materials, camera transitions
4. **Phase 6 — Validation**: Run build, tests, browser inspection, fix regressions