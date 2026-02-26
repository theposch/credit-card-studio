# Credit Card Studio

Browser-based 3D credit card design and animation tool. Realistic PBR materials, HDRI lighting, custom textures, and block-based viewport animation.

**Status:** Phase 2.3 COMPLETE - Video Export (MP4, WebM, HEVC, ProRes 4444)
**Last Updated:** February 23, 2026

---

## Quick Start

```bash
npm install
npm run dev            # http://localhost:5173
npm test               # 949 tests
npm run type-check     # TypeScript validation
npm run lint           # ESLint (max-warnings: 0)
npm run build          # Production build
```

Docker:
```bash
npm run docker:build && npm run docker:run
```

---

## What's Built

- 3D credit card with ISO/IEC 7810 ID-1 dimensions (85.6mm x 53.98mm)
- 3 independent surfaces (front, back, core/edges) with full PBR control
- 4 material presets (glossy plastic, matte plastic, brushed metal, carbon fiber)
- 6 professional PBR texture presets (2K resolution)
- Custom texture upload with drag-and-drop, smart file detection, IndexedDB persistence
- UV transform controls (scale, offset, rotation)
- Displacement mapping with strength control
- Clearcoat as independent material property
- 5 HDRI environment presets with intensity controls
- Scene backgrounds: solid color, gradient, image presets
- 3-point lighting system (key, fill, rim, ambient)
- Post-processing: N8AO ambient occlusion, Bloom, tone mapping
- EMV chip customization (gold/silver/black, show/hide)
- Card orientation (horizontal/vertical) and thickness control
- Design compositor: add text/images to front/back of card
- Element material presets: gold foil, silver foil, copper foil, holographic
- Per-element PBR control: metalness, roughness, clearcoat, iridescence
- Figma-style font size control with point-based numeric input
- Project save/load (.ccs JSON files) with dirty state tracking
- File System Access API for native Cmd+S (Chromium, fallback to download)
- Auto-save to IndexedDB with crash recovery dialog
- Toast notifications (sonner) for save/open/error feedback
- Keyboard shortcuts: Cmd/Ctrl+S, Shift+S, O, N + view presets (1-4, 0)
- Unsaved changes dialog with Save / Don't Save / Cancel
- Block-based animation system with keyframeable viewport snapshots
- Animation timeline with draggable blocks, playback controls, easing presets
- Transform gizmo (translate/rotate) for interactive card positioning
- Ground plane grid toggle for spatial reference
- Animation keyboard shortcuts: Space, K, Delete, Home/End, G/R/Esc
- Icon navigation sidebar (Surface, Design, Render, Scene, Camera, Animate)

---

## Tech Stack

```
React 18.3 + TypeScript 5.3 + Vite 5.1
Three.js 0.170 + React Three Fiber + Drei
Zustand (Immer) for state management
Block-based animation engine (custom: keyframeStore + spherical interpolation)
shadcn/ui + Tailwind CSS + Radix UI
Vitest + React Testing Library (742 tests, 55 files)
Sonner (toast notifications)
```

---

## Documentation

| Document | Purpose |
|----------|---------|
| [docs/PRD.md](docs/PRD.md) | Product requirements, technical specs, implementation phases |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Full system map: file tree, stores, data flows, scene graph |
| [docs/ENVIRONMENT_SYSTEM.md](docs/ENVIRONMENT_SYSTEM.md) | HDRI environment and lighting system reference |
| [DOCKER.md](DOCKER.md) | Docker build and deployment instructions |

---

## Project Structure

```
src/
├── components/
│   ├── canvas/       # 3D scene: CreditCard, Canvas3D, AnimationPlayback, Environment, Lights, PostProcessing
│   ├── design/       # Design compositor: DesignPanel, DesignCanvas, ElementSettings, FaceToggle
│   ├── layout/       # App shell: Layout, Sidebar, Toolbar, Timeline, panels/
│   └── ui/           # Reusable: ColorPicker, TextureSelector, sliders, dialogs
├── stores/           # Zustand: compositor, material, texture, card, chip, scene, camera, postProcessing, project, keyframe, snapshotBridge, sidebar
├── lib/              # Pure logic: geometry, materials, textures, colors, storage, project, animation
├── types/            # TypeScript interfaces
├── hooks/            # useAnimationShortcuts, useProjectShortcuts, useProjectDirtyTracking, useAutoSave, useViewShortcuts, useTextureHydration
└── constants/        # Card dimensions, environment presets, texture presets, lighting config, background presets
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the complete file map and data flow diagrams.

---

## Implementation Status

| Phase | Status | Description |
|-------|--------|-------------|
| 1.1 | Done | UI Shell (Vite, React, shadcn/ui, dark mode, Docker) |
| 1.2 | Done | 3D Scene & Materials (Three.js, PBR, 4 presets, testing) |
| 1.3 | Done | Environment & Lighting (5 HDRI presets, 3-point lights) |
| 1.3.1 | Done | Multi-Surface Card (front/back/core, orientation, thickness) |
| 1.3.2 | Done | Color Picker UI (HEX/RGB, per-surface control) |
| 1.3.3 | Done | EMV Chip (gold/silver/black, visibility toggle) |
| 1.4 | Done | Texture & Material System (6 presets, custom upload, UV, displacement, store refactor) |
| 1.5.1 | Done | Design Compositor (text/image elements, material presets, PBR per-element) |
| 1.5.2 | Done | Project Save/Load (.ccs files, dirty tracking, shortcuts, unsaved dialog) |
| 1.5.3 | Done | Enhanced Save/Load UX (toasts, SaveAsDialog, auto-save, FSAA, recovery) + View shortcuts |
| 2.0 | Done | Block-Based Animation (keyframeStore, timeline UI, playback, snapshot interpolation) |
| 2.1 | Done | Viewport Controls (card position/rotation, ground grid, transform gizmo, animation shortcuts) |
| 2.2 | Done | Aspect Ratio Viewport Selector (16:9 / 9:16 / 1:1 / 4:3, viewportStore, letterboxing) |
| 2.3 | Done | Video Export (MP4/H.264, WebM/VP9+α, HEVC+α, ProRes 4444+α, streaming encoder, ExportDialog) |
| 3.0 | Planned | Scene Backgrounds (solid/gradient/image presets, custom backgrounds) |
