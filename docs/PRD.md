# Credit Card Studio - Product Requirements Document
## AI-Optimized Technical Specification

**Version:** 3.2  
**Last Updated:** February 23, 2026  
**Status:** Phase 2.3 COMPLETE - Video Export  
**Purpose:** Master reference for AI-assisted code generation

**Changelog:**
- v3.2 (Feb 23, 2026): Phase 2.3 COMPLETE. Video export: MP4 (H.264), WebM (VP9+alpha), HEVC with Alpha (WebCodecs), ProRes 4444 with Alpha (FFmpeg WASM). exportStore state machine (idle/capturing/encoding/done/error/cancelled). ExportCaptureController inside Canvas. ExportDialog UI. Streaming frame capture (no frame buffer). AbortSignal cancellation. COOP/COEP headers for SharedArrayBuffer. 949 tests passing (64 files).
- v3.1 (Feb 23, 2026): Phase 2.2 COMPLETE. Aspect ratio viewport selector (16:9 / 9:16 / 1:1 / 4:3). viewportStore (foundation for video export). AspectRatioPicker shadcn DropdownMenu component. CanvasArea letterboxing with CSS aspect-ratio. Project file v3 with optional viewport section + backward-compatible fallback. aspectRatioUtils pure functions. 778 tests passing (57 files).
- v3.0 (Feb 18, 2026): Phase 2.0-2.1 COMPLETE. Replaced Theatre.js with custom block-based animation engine. keyframeStore (AnimationBlock[], ViewportSnapshot interpolation with spherical camera lerp + easing). snapshotBridgeStore for capture/apply bridge. Timeline UI with draggable blocks, playback controls (play/pause/stop/loop/scrub). Card position/rotation in cardStore + sceneStore (showGrid, gizmoMode). TransformControls gizmo (translate/rotate) with RAF-throttled store sync. Ground grid toggle. Animation keyboard shortcuts (Space, K, Delete, G/R/Esc). Scene backgrounds (solid/gradient/image). 742 tests passing (55 files).
- v2.3 (Feb 16, 2026): Phase 1.5.3 COMPLETE (Enhanced Save/Load UX). Replaced window.prompt/alert with SaveAsDialog + sonner toasts. Auto-save to IndexedDB (30s debounce) with RecoveryDialog on startup. File System Access API for native Cmd+S (Chromium, fallback to download). projectStore expanded (lastAutoSavedAt, fileHandle). View menu wired: front/back/angle/top presets + keyboard shortcuts (1-4, 0) + CameraSync component for imperative OrbitControls updates. 576 tests passing (50 files).
- v2.2 (Feb 16, 2026): Phase 1.5.1 COMPLETE (Design Compositor), Phase 1.5.2 COMPLETE (Project Save/Load). Save/load .ccs files (versioned JSON). projectStore (name, isDirty, createdAt). Serializer/deserializer with structuredClone, texture reload on load, GPU memory cleanup. Dirty tracking via store subscriptions. Keyboard shortcuts (Cmd+S/O/N). UnsavedChangesDialog. Code review: fixed texture-not-reloading P0 bug, old texture memory leak, hardcoded constant, missing sidebar reset. 544 tests passing (46 files).
- v2.1 (Feb 16, 2026): Phase 1.5.1 IN PROGRESS - Design compositor: add text/image elements to card faces, per-element PBR materials (metalness, roughness, clearcoat, iridescence), 4 material presets (gold/silver/copper foil, holographic), Figma-style font size input, letter spacing, orientation-aware coordinate system, back-face X-mirror + Y-rotation fix. compositorStore (Zustand+Immer), ElementMesh (R3F), 2D DesignCanvas with drag-to-position. Code review: 9 fixes (double color, dead code removal, hex validation, deep copy, etc.). 494 tests passing.
- v2.0 (Feb 14, 2026): Phase 1.4 COMPLETE - Full PBR texture system with 6 presets, custom texture upload via IndexedDB, UV transform controls, displacement maps, smart file detection, bundle upload. Enterprise-grade store refactor (Zustand slice pattern), in-place material updates, PBR validation, back-face UV normalization fix, icon navigation sidebar, N8AO post-processing. 430 tests passing.
- v1.6 (Feb 11, 2026): Added EMV chip color customization (gold/silver/black), visibility toggle, chipStore for state management
- v1.5 (Feb 11, 2026): Completed color picker UI, refined multi-mesh architecture
- v1.4 (Feb 11, 2026): Completed Multi-Surface Card System, comprehensive code cleanup
- v1.3 (Feb 11, 2026): Completed Environment & Lighting System
- v1.2 (Feb 11, 2026): Added 3D rendering with Three.js, PBR materials, testing infrastructure
- v1.1 (Feb 11, 2026): Updated tech stack (shadcn/ui, Mira theme), UI architecture, deployment (Docker)
- v1.0 (Feb 11, 2026): Initial PRD

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Vision](#2-product-vision)
3. [Core Requirements](#3-core-requirements)
4. [Technical Stack](#4-technical-stack)
5. [System Architecture](#5-system-architecture)
6. [Data Models](#6-data-models)
7. [Animation System](#7-animation-system)
8. [UI Component Hierarchy](#8-ui-component-hierarchy)
9. [State Management](#9-state-management)
10. [3D Scene Architecture](#10-3d-scene-architecture)
11. [Material System](#11-material-system)
12. [Export System](#12-export-system)
13. [Deployment & DevOps](#13-deployment--devops)
14. [Implementation Phases](#14-implementation-phases)
15. [Anti-Patterns](#15-anti-patterns)
16. [Non-Functional Requirements](#16-non-functional-requirements)

---

## 1. Executive Summary

### Product Description
A browser-based 3D credit card design and animation tool that enables users to create photorealistic credit card mockups with realistic materials (metal, plastic, carbon fiber) and export professional animations.

### Key Differentiators
- **Material-first approach:** Realistic PBR materials with proper reflections
- **Position-based animation:** Rotato-inspired workflow (show start, add animation, show end)
- **Credit card specific:** Built for card dimensions, embossing, magnetic strips, network logos
- **Fast iteration:** Design and animate in minutes, not hours

### Target Users
- Fintech product designers
- Marketing teams creating card launch materials
- Wallet app developers
- Banking institutions

### Success Metrics
- Time to first animation: < 5 minutes
- Export quality: 4K, 60fps, production-ready
- Material realism: Indistinguishable from photos at first glance

---

## 2. Product Vision

### Problem Statement
Current tools (Blender, Cinema 4D, After Effects) require hours of setup to create realistic credit card mockups. Designers need:
- Complex material setup (metal reflections, embossing)
- Multiple render passes
- Manual animation keyframing
- Export pipeline configuration

**Result:** 2-4 hours per card animation, steep learning curve, not accessible to non-3D artists.

### Solution
Purpose-built web app that:
1. Provides pre-configured realistic materials
2. Uses position-based animation (no manual keyframing)
3. Exports production-ready animations in one click
4. Runs in browser (no installation, cross-platform)

### Design Philosophy
**"Show, don't configure"**

Users manipulate what they see, not abstract properties:
- Rotate the card → creates rotation animation
- Change material → updates shader in real-time
- Add embossing → adjusts height map visually
- Export animation → renders exactly what you see

---

## 3. Core Requirements

### MVP Features (Phase 1)

#### 3.1 Material System
```yaml
Required Materials:
  - Glossy Plastic (standard card)
  - Brushed Metal (premium card)
  - Carbon Fiber (luxury card)
  - Matte Plastic (eco cards)

Material Properties:
  - Base Color (RGB + image upload)
  - Metalness (0-1)
  - Roughness (0-1)
  - Normal Map (for texture)
  - Environment Map (for reflections)

Interactive Controls:
  - Color picker with presets
  - Roughness slider (0-100%)
  - Metalness slider (0-100%)
  - Image upload for custom textures
```

#### 3.2 Card Zones System
```yaml
Zones:
  - Front Background
  - Back Background
  - Magnetic Strip
  - Chip (EMV)
  - Network Logo (Visa/Mastercard/Amex)
  - Card Number (embossed)
  - Cardholder Name (embossed)
  - CVV Area
  - Signature Strip

Zone Operations:
  - Select zone (click)
  - Change material per zone
  - Upload custom graphics
  - Adjust embossing depth
  - Toggle visibility
```

#### 3.3 Position-Based Animation
```yaml
Workflow:
  1. User sets card start position (manipulates 3D view)
  2. User clicks "+ Add Animation" button
  3. Playhead moves to end of new animation block
  4. User sets card end position (manipulates 3D view)
  5. System auto-generates keyframes for changed properties
  6. Animation ready to play/export

Animation Presets (MVP):
  - Rotate 360° (Y-axis)
  - Flip Front/Back
  - Reveal (fade in + rotate)
  - Hover (subtle float + tilt)

Custom Animation Support:
  - Users can create any movement using position-based workflow
  - No manual keyframe editing in MVP
```

#### 3.4 Export System
```yaml
Export Formats:
  - MP4 Video (H.264)
  - PNG Sequence
  - Transparent WebM (with alpha)

Export Settings:
  - Resolution: 1080p, 4K
  - Frame Rate: 30fps, 60fps
  - Duration: Calculated from timeline
  - Quality: High, Ultra

Background Options:
  - Transparent
  - Solid Color
  - Gradient
  - Image Upload
```

### Phase 2 Features (Post-MVP)
- Custom embossing patterns
- Holographic effects
- Multi-card animations (multiple cards in scene)
- Advanced lighting controls
- Keyframe editing (for power users)

### Out of Scope (v1.0)
- ❌ Video import/compositing
- ❌ Motion tracking
- ❌ Particle effects
- ❌ Character animation
- ❌ Collaborative editing

---

## 4. Technical Stack

### Frontend Core
```yaml
Framework: React 18.3.1
Language: TypeScript 5.3.3 (strict mode)
Build Tool: Vite 5.1.0
UI Library: Tailwind CSS 3.4.1
Component Library: shadcn/ui (built on Radix UI primitives)
Design System: Mira style with lime accent (hsl(84 81% 44%))
Typography: Inter font (variable weights 100-900, font features: cv11, ss01)
Component Variants: class-variance-authority
Utilities: clsx + tailwind-merge
```

### shadcn/ui Components Used
```yaml
Installed Components:
  - Button (variants: default, ghost, outline | sizes: default, sm, icon)
  - DropdownMenu + DropdownMenuItem + DropdownMenuSeparator + DropdownMenuTrigger + DropdownMenuContent
  - Input (for numeric and text inputs)
  - Label (for form labels)
  - Select + SelectTrigger + SelectContent + SelectItem + SelectValue
  - Slider (for position/rotation controls with real-time feedback)
  - Dialog + DialogContent + DialogHeader (installed, not yet used)

Component Patterns:
  - Portal rendering for dropdowns/dialogs (requires 'dark' class on <html>)
  - Compound component architecture
  - Variant system via CVA
  - Accessible by default (ARIA, keyboard nav)
```

### Dark Mode Implementation
```yaml
Theme Strategy:
  - Always-on dark mode (no light mode in MVP)
  - 'dark' class applied to <html> element (required for Radix Portals)
  - Mira style with neutral grays (hue: 0, saturation: 0%)
  - Lime accent color: hsl(84 81% 44%)
  
CSS Variables (in src/index.css):
  - --background, --foreground
  - --primary, --primary-foreground
  - --secondary, --secondary-foreground
  - --muted, --muted-foreground
  - --accent, --accent-foreground
  - --border, --input, --ring
  - --card, --card-foreground
  - --popover, --popover-foreground
  
Note: Portal components (DropdownMenu, Select, Dialog) render outside React tree
      and require dark class on <html> to inherit theme correctly.
```

### 3D Rendering
```yaml
Engine: Three.js 0.170.0
React Integration: @react-three/fiber 8.17.0
Helpers: @react-three/drei 9.117.0
Post-processing: @react-three/postprocessing (future phase)

Architecture:
  - PBR materials via MeshPhysicalMaterial
  - ExtrudeGeometry for card shape (ISO/IEC 7810 ID-1)
  - 3-point lighting setup (key, fill, rim)
  - OrbitControls for camera manipulation
  - Contact shadows for ground plane
  - SRGB color space with ACES tone mapping
```

### State Management
```yaml
Primary: Zustand 4.5.0
Persistence: zustand/middleware (persist) - future phase
Devtools: zustand/devtools - future phase
Immer Integration: immer 10.1.1 (for immutable updates)

Store Pattern: Feature-based slices
Implemented Stores:
  - useMaterialStore: PBR material properties and presets
  - useCameraStore: Camera position and presets
  
Architecture Rules:
  - Single state layer (no Context mixing)
  - Refs for 60fps 3D updates (never React state)
  - Memoized expensive operations (geometry creation)
  - Proper cleanup on unmount (dispose Three.js objects)
```

### Animation
```yaml
Timeline: Custom implementation (Rotato-inspired)
Interpolation: GSAP 3.12+ (for easing functions)
Keyframe Engine: Custom (imperative, RAF-based)
```

### Export/Rendering
```yaml
Video Encoding: WebCodecs API
Fallback: MediaRecorder API
Canvas Capture: OffscreenCanvas (Web Workers)
Image Export: Three.js WebGLRenderer.domElement
```

### Testing
```yaml
Framework: Vitest 2.0.0
Environment: jsdom 25.0.0
React Testing: @testing-library/react 16.0.0
Assertions: @testing-library/jest-dom 6.6.0
UI: @vitest/ui 2.0.0
Coverage: v8 provider

Test Strategy:
  - TDD-first approach (RED → GREEN → REFACTOR)
  - Test pyramid: 80% unit, 15% integration, 5% E2E
  - Co-located tests (ComponentName.test.tsx)
  - Coverage targets: Pure functions 90%+, Stores 85%+, Components 70%+

Current Coverage (Phase 1.2):
  - 34 tests across 7 test files
  - Constants: 3 tests (dimensions, standards)
  - Geometry: 9 tests (shape creation, dimensions, centering)
  - Materials: 11 tests (PBR properties, presets)
  - Stores: 11 tests (state management, preset handling)
  - Overall: 87%+ coverage
```

### Development
```yaml
Linter: ESLint with TypeScript rules (strict, max-warnings: 0)
Type Checking: TypeScript 5.3.3 (strict mode)
Testing: Vitest (not implemented in MVP)
Package Manager: npm
Node Version: 18+ (LTS)
```

### Deployment
```yaml
Platform: Docker / CDN static hosting
Container: Docker (multi-stage builds)
Base Images:
  - node:22-alpine (production and development)
  
Static Server: serve (npm package)
CI/CD: GitLab CI/CD pipeline
Environments: SIT, UAT, Production

Docker Files:
  - Dockerfile (multi-stage: test, build, runtime)
  - docker-compose.yml (local development orchestration)
  
Configuration Files:
  - cfg/paas.config.yaml (PaaS resources, replicas, health checks, ingress)
  - cfg/envvars.yaml (base environment variables)
  - cfg/envvars-sit.yaml (SIT overrides, debug mode)
  - cfg/envvars-uat.yaml (UAT overrides)
  - cfg/envvars-prod.yaml (Production overrides, warn logging)
  - .gitlab-ci.yml (CI/CD pipeline configuration)

NPM Scripts:
  - docker:build, docker:run, docker:stop, docker:restart
  - docker:test, docker:logs
  - docker:up, docker:down (docker-compose)

Health Checks:
  - Liveness: GET / (port 8080)
  - Readiness: GET / (port 8080)
```

---

## 5. System Architecture

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Browser Window                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────────────────────────────┐   │
│  │   Toolbar    │  │          3D Canvas (Three.js)        │   │
│  │  (Controls)  │  │                                      │   │
│  └──────────────┘  │  ┌────────────────────────────────┐ │   │
│                    │  │   Credit Card Mesh (GLTF)      │ │   │
│  ┌──────────────┐  │  │   - Materials (PBR)            │ │   │
│  │   Material   │  │  │   - Zones (geometry groups)    │ │   │
│  │   Panel      │  │  │   - Embossing (displacement)   │ │   │
│  │              │  │  └────────────────────────────────┘ │   │
│  │ - Color      │  │                                      │   │
│  │ - Roughness  │  │  Environment (HDR + Lights)          │   │
│  │ - Metalness  │  │  Camera (Orbital Controls)           │   │
│  │ - Texture    │  │                                      │   │
│  └──────────────┘  └──────────────────────────────────────┘   │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Timeline (Animation System)                 │  │
│  │  [Block 1] [Block 2]      [Block 3]         [+]         │  │
│  │  ├─────────┼─────────┼────────────┼──────────────┤      │  │
│  │  0s       2s        4s          6s           8s          │  │
│  │                       ▲ Playhead                         │  │
│  │  [▶ Play] [⏸ Pause] [⏹ Stop] [Loop]                     │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │  Animation   │  │    Export    │  │   Settings   │        │
│  │  Inspector   │  │    Panel     │  │    Panel     │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
└─────────────────────────────────────────────────────────────────┘
```

### Component Architecture Diagram

```
App
│
├── Layout
│   ├── Toolbar
│   │   ├── FileMenu (shadcn DropdownMenu)
│   │   │   ├── New Project
│   │   │   ├── Open Project
│   │   │   ├── Save Project
│   │   │   └── Save Project As
│   │   │
│   │   ├── ViewMenu (shadcn DropdownMenu)
│   │   │   ├── Front View
│   │   │   ├── Back View
│   │   │   ├── Angle View
│   │   │   ├── Top View
│   │   │   └── Reset View
│   │   │
│   │   ├── HelpMenu (shadcn DropdownMenu)
│   │   │   ├── Documentation
│   │   │   ├── Keyboard Shortcuts
│   │   │   └── About
│   │   │
│   │   └── ExportButton (shadcn Button, primary variant)
│   │
│   ├── MainContent
│   │   ├── CanvasArea
│   │   │   ├── Canvas3D (React Three Fiber) - PLACEHOLDER IN MVP
│   │   │   │   ├── Scene (to be implemented)
│   │   │   │   ├── CreditCardMesh (to be implemented)
│   │   │   │   ├── Environment (to be implemented)
│   │   │   │   ├── Lights (to be implemented)
│   │   │   │   └── EffectComposer (to be implemented)
│   │   │   │
│   │   │   └── CanvasControls (overlay)
│   │   │       ├── GridToggle (shadcn Button)
│   │   │       ├── ZoomIn (shadcn Button)
│   │   │       ├── ZoomOut (shadcn Button)
│   │   │       └── ResetCamera (shadcn Button)
│   │   │
│   │   └── Sidebar (unified, right-aligned)
│   │       ├── ModeToggle (Design / Animation)
│   │       │
│   │       ├── DesignMode (when mode === 'design')
│   │       │   ├── MaterialsAccordion (accordion navigation)
│   │       │   │   ├── MaterialPresets (shadcn Button grid)
│   │       │   │   │   ├── Glossy Plastic
│   │       │   │   │   ├── Brushed Metal
│   │       │   │   │   ├── Carbon Fiber
│   │       │   │   │   └── Matte Plastic
│   │       │   │   │
│   │       │   │   └── CustomMaterial
│   │       │   │       ├── BaseColor (color picker - placeholder)
│   │       │   │       ├── Metalness (shadcn Slider)
│   │       │   │       ├── Roughness (shadcn Slider)
│   │       │   │       └── TextureUpload (shadcn Button)
│   │       │   │
│   │       │   └── ZonesAccordion (accordion navigation)
│   │       │       ├── Front Background (selectable)
│   │       │       ├── Back Background (selectable)
│   │       │       ├── EMV Chip (selectable)
│   │       │       ├── Magnetic Strip (selectable)
│   │       │       ├── Network Logo (selectable)
│   │       │       └── Card Number (selectable)
│   │       │
│   │       └── AnimationMode (when mode === 'animation', no accordion)
│   │           ├── BlockSettings
│   │           │   ├── DurationInput (shadcn Input, numeric)
│   │           │   └── EasingSelect (shadcn Select)
│   │           │       ├── Ease In Out
│   │           │       ├── Linear
│   │           │       ├── Ease In
│   │           │       ├── Ease Out
│   │           │       ├── Ease In Quad
│   │           │       └── Ease Out Quad
│   │           │
│   │           └── Properties (auto-generated from scene state)
│   │               ├── CameraProperties
│   │               │   ├── Position (X/Y/Z - SliderWithInput custom)
│   │               │   └── Rotation (X/Y/Z - SliderWithInput custom)
│   │               │
│   │               └── CardProperties
│   │                   ├── Position (X/Y/Z - SliderWithInput custom)
│   │                   └── Rotation (X/Y/Z - SliderWithInput custom)
│   │
│   └── Timeline (bottom panel, single-track Rotato-style)
│       ├── TimelineHeader
│       │   ├── AddAnimationButton (shadcn Button)
│       │   └── TimeDisplay (current / total)
│       │
│       ├── TimelineTrack (single track)
│       │   ├── TimeRuler (0s, 1s, 2s markers)
│       │   ├── AnimationBlocks (visual blocks, no names)
│       │   │   └── AnimationBlock
│       │   │       ├── StartKeyframe (diamond marker ◆)
│       │   │       ├── BlockBody (draggable, resizable)
│       │   │       ├── EndKeyframe (diamond marker ◆)
│       │   │       └── ResizeHandles (left, right)
│       │   │
│       │   └── Playhead (orange line, draggable)
│       │
│       └── PlaybackControls
│           ├── Play (shadcn Button)
│           ├── Pause (shadcn Button)
│           ├── Stop (shadcn Button)
│           └── Loop (shadcn Button)
│
└── AnimationEngine (imperative, outside React)
    ├── RAF Loop
    ├── KeyframeEvaluator
    └── PropertyInterpolator
```

**Key Architecture Notes:**
- **Single Sidebar**: Unified right sidebar with mode toggle (Design/Animation)
- **No NameInput**: Animation blocks auto-named, no manual naming in MVP
- **Accordion Only in Design**: Design mode uses accordion nav, Animation mode is flat
- **Single Track Timeline**: Rotato-style timeline with visual blocks and diamond keyframes
- **Export in Toolbar**: Export button in toolbar, not in sidebar
- **shadcn Everywhere**: All interactive components use shadcn/ui primitives

### Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        User Interaction                         │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                     React Components                            │
│  (UI only, no animation logic, no direct Three.js refs)         │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ dispatch actions
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Zustand Stores                             │
│  ┌───────────────┐ ┌────────────────┐ ┌────────────────┐      │
│  │ MaterialStore │ │ AnimationStore │ │  CameraStore   │      │
│  │               │ │                │ │                │      │
│  │ - materials   │ │ - blocks[]     │ │ - position     │      │
│  │ - activeZone  │ │ - currentTime  │ │ - rotation     │      │
│  │               │ │ - isPlaying    │ │ - target       │      │
│  └───────────────┘ └────────────────┘ └────────────────┘      │
│                                                                 │
│  ┌───────────────┐ ┌────────────────┐                         │
│  │  SceneStore   │ │  ExportStore   │                         │
│  │               │ │                │                         │
│  │ - cardMesh    │ │ - format       │                         │
│  │ - lights      │ │ - resolution   │                         │
│  │ - environment │ │ - progress     │                         │
│  └───────────────┘ └────────────────┘                         │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ subscribe to changes
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Animation Engine                            │
│  (Imperative, reads from stores, updates via refs)              │
│                                                                 │
│  useEffect(() => {                                              │
│    const unsub = animationStore.subscribe((state) => {          │
│      if (state.isPlaying) {                                     │
│        startRAFLoop()                                           │
│      }                                                          │
│    })                                                           │
│  }, [])                                                         │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ updates refs directly
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Three.js Scene Graph                         │
│  (Accessed via refs, NO state triggers)                         │
│                                                                 │
│  cardRef.current.rotation.y = interpolatedValue                 │
│  cameraRef.current.position.copy(interpolatedPosition)          │
└─────────────────────────────────────────────────────────────────┘
```

### Critical Architectural Rules

```yaml
Rule 1 - No React State for Animation:
  ❌ const [rotation, setRotation] = useState(0)
  ✅ cardRef.current.rotation.y = value

Rule 2 - Animation Engine is Imperative:
  ❌ Running animation logic inside useEffect
  ✅ Separate RAF loop, reads from stores, updates refs

Rule 3 - Zustand for UI State Only:
  ✅ materialStore.setColor('#ff0000')         # Updates UI immediately
  ✅ animationStore.setIsPlaying(true)         # Triggers animation start
  ❌ animationStore.setCurrentTime(0.16)       # NO - Too frequent!

Rule 4 - One-Way Data Flow:
  User Input → Action → Store → Engine → Refs → Three.js

Rule 5 - No Cross-Store Dependencies:
  ❌ materialStore reading from cameraStore
  ✅ Both stores independent, connected via actions
```

---

## 6. Data Models

### 6.1 Material Model

```typescript
interface Material {
  id: string
  name: string
  type: 'plastic' | 'metal' | 'carbon' | 'custom'
  
  // PBR properties
  baseColor: string              // Hex color
  baseColorTexture?: string      // Base64 or URL
  metalness: number              // 0-1
  roughness: number              // 0-1
  normalMap?: string             // Base64 or URL
  normalScale: number            // 0-10
  
  // Embossing
  displacementMap?: string       // Base64 or URL
  displacementScale: number      // 0-10
  
  // Advanced
  emissive?: string              // Hex color (for glowing elements)
  emissiveIntensity?: number     // 0-10
  opacity?: number               // 0-1 (for transparent elements)
}

interface MaterialPreset {
  id: string
  name: string
  thumbnail: string              // Base64 preview image
  material: Material
  category: 'plastic' | 'metal' | 'premium' | 'eco'
}
```

### 6.2 Credit Card Model

```typescript
interface CreditCard {
  id: string
  name: string
  
  // Geometry
  width: number                  // Standard: 85.6mm
  height: number                 // Standard: 53.98mm
  thickness: number              // Standard: 0.76mm
  cornerRadius: number           // Standard: 3.18mm
  
  // Zones
  zones: {
    frontBackground: Zone
    backBackground: Zone
    chip: Zone
    magneticStrip: Zone
    networkLogo: Zone
    cardNumber: Zone
    cardholderName: Zone
    cvv: Zone
    signatureStrip: Zone
  }
  
  // Global settings
  embossingEnabled: boolean
  embossingDepth: number         // 0-1
}

interface Zone {
  id: string
  name: string
  visible: boolean
  material: Material
  
  // Position (normalized UV coordinates)
  position: { u: number, v: number }  // 0-1
  size: { width: number, height: number }  // 0-1
  
  // Content
  content?: {
    type: 'text' | 'image' | 'logo'
    value: string                // Text or image URL
    color?: string
    font?: string
    fontSize?: number
  }
}
```

### 6.3 Animation Model

```typescript
interface AnimationBlock {
  id: string
  // Note: NO name field - blocks are auto-named by system based on position/timestamp
  
  // Timing
  startTime: number              // Seconds
  duration: number               // Seconds (default: 2.0)
  
  // States
  startState: SceneState
  endState: SceneState
  
  // Settings
  easing: EasingType            // Default: 'easeInOut'
  thumbnail?: string             // Base64 preview (future phase)
  
  // Auto-generated
  keyframes: Record<string, Keyframe[]>  // Generated from start/end state diff
}

interface SceneState {
  // Card transform
  card: {
    position: [number, number, number]
    rotation: [number, number, number]     // Euler angles
    scale: [number, number, number]
  }
  
  // Camera
  camera: {
    position: [number, number, number]
    rotation: [number, number, number]
    fov: number
    target: [number, number, number]       // Orbit target
  }
  
  // Lights
  lights: {
    [lightId: string]: {
      intensity: number
      position: [number, number, number]
      color: string
    }
  }
  
  // Materials (optional, for animated material changes)
  materials?: {
    [zoneId: string]: {
      metalness?: number
      roughness?: number
      color?: string
    }
  }
}

interface Keyframe {
  time: number                   // Seconds (relative to block start)
  value: any                     // Property value (number, vector, etc.)
  easing: EasingType
}

type EasingType = 
  | 'linear'
  | 'easeIn' | 'easeOut' | 'easeInOut'
  | 'easeInQuad' | 'easeOutQuad' | 'easeInOutQuad'
  | 'easeInCubic' | 'easeOutCubic' | 'easeInOutCubic'
  | 'easeInQuart' | 'easeOutQuart' | 'easeInOutQuart'
  | { bezier: [number, number, number, number] }  // Custom cubic bezier
```

### 6.4 Export Model

```typescript
interface ExportSettings {
  format: 'mp4' | 'webm' | 'png-sequence'
  resolution: '1080p' | '4K' | 'custom'
  customResolution?: { width: number, height: number }
  fps: 30 | 60
  quality: 'high' | 'ultra'
  
  background: {
    type: 'transparent' | 'solid' | 'gradient' | 'image'
    color?: string
    gradient?: { start: string, end: string, angle: number }
    image?: string
  }
  
  // Video-specific
  codec?: 'h264' | 'vp9'
  bitrate?: number               // Mbps
}

interface ExportProgress {
  status: 'idle' | 'preparing' | 'rendering' | 'encoding' | 'complete' | 'error'
  currentFrame: number
  totalFrames: number
  progress: number               // 0-100
  estimatedTimeRemaining?: number  // Seconds
  error?: string
}
```

### 6.5 Project Model

```typescript
interface Project {
  id: string
  name: string
  createdAt: string              // ISO timestamp
  updatedAt: string              // ISO timestamp
  
  // Card
  card: CreditCard
  
  // Animation
  timeline: {
    blocks: AnimationBlock[]
    duration: number             // Total duration (calculated)
  }
  
  // Scene settings
  scene: {
    environment: string          // HDR environment name
    backgroundColor: string
    cameraPreset: string
  }
  
  // Metadata
  thumbnail?: string             // Base64 preview
  version: string                // Schema version
}
```

---

## 7. Animation System

### 7.1 Position-Based Workflow (Rotato-Inspired)

**Core Concept:** Users manipulate the scene directly. The system captures "before" and "after" states and auto-generates keyframes.

#### Workflow Implementation

```typescript
// Step 1: User sets start state (scene is already in some state)
const startState = captureSceneState()

// Step 2: User clicks "+ Add Animation"
function addAnimationBlock() {
  const startTime = calculateTotalDuration()
  
  const block: AnimationBlock = {
    id: generateId(),
    name: 'New Animation',
    startTime,
    duration: 2,  // Default 2 seconds
    startState: captureSceneState(),
    endState: captureSceneState(),  // Initially same as start
    easing: 'easeInOut',
    keyframes: {}
  }
  
  animationStore.addBlock(block)
  animationStore.setCurrentTime(startTime + block.duration)
  animationStore.setEditMode('editEnd')
  animationStore.selectBlock(block.id)
}

// Step 3: System captures current state
function captureSceneState(): SceneState {
  return {
    card: {
      position: cardRef.current.position.toArray(),
      rotation: cardRef.current.rotation.toArray(),
      scale: cardRef.current.scale.toArray()
    },
    camera: {
      position: cameraRef.current.position.toArray(),
      rotation: cameraRef.current.rotation.toArray(),
      fov: cameraRef.current.fov,
      target: orbitControlsRef.current.target.toArray()
    },
    lights: Object.fromEntries(
      lightRefs.map(light => [
        light.id,
        {
          intensity: light.ref.current.intensity,
          position: light.ref.current.position.toArray(),
          color: light.ref.current.color.getHexString()
        }
      ])
    )
  }
}

// Step 4: User manipulates scene (rotates card, moves camera, etc.)
// This happens naturally through OrbitControls and UI interactions

// Step 5: On manipulation end, update end state
function onManipulationEnd() {
  const editMode = animationStore.getState().editMode
  const selectedBlock = animationStore.getState().selectedBlock
  
  if (editMode === 'editEnd' && selectedBlock) {
    const endState = captureSceneState()
    animationStore.updateBlock(selectedBlock.id, { endState })
    generateKeyframes(selectedBlock.id)
  }
}

// Step 6: Auto-generate keyframes for changed properties
function generateKeyframes(blockId: string) {
  const block = animationStore.getState().blocks.find(b => b.id === blockId)
  if (!block) return
  
  const { startState, endState, duration, easing } = block
  const keyframes: Record<string, Keyframe[]> = {}
  
  // Card rotation
  if (!arraysEqual(startState.card.rotation, endState.card.rotation)) {
    keyframes['card.rotation'] = [
      { time: 0, value: startState.card.rotation, easing },
      { time: duration, value: endState.card.rotation, easing }
    ]
  }
  
  // Card position
  if (!arraysEqual(startState.card.position, endState.card.position)) {
    keyframes['card.position'] = [
      { time: 0, value: startState.card.position, easing },
      { time: duration, value: endState.card.position, easing }
    ]
  }
  
  // Camera position
  if (!arraysEqual(startState.camera.position, endState.camera.position)) {
    keyframes['camera.position'] = [
      { time: 0, value: startState.camera.position, easing },
      { time: duration, value: endState.camera.position, easing }
    ]
  }
  
  // Camera rotation
  if (!arraysEqual(startState.camera.rotation, endState.camera.rotation)) {
    keyframes['camera.rotation'] = [
      { time: 0, value: startState.camera.rotation, easing },
      { time: duration, value: endState.camera.rotation, easing }
    ]
  }
  
  // Lights
  Object.keys(startState.lights).forEach(lightId => {
    const startLight = startState.lights[lightId]
    const endLight = endState.lights[lightId]
    
    if (startLight.intensity !== endLight.intensity) {
      keyframes[`lights.${lightId}.intensity`] = [
        { time: 0, value: startLight.intensity, easing },
        { time: duration, value: endLight.intensity, easing }
      ]
    }
  })
  
  animationStore.updateBlock(blockId, { keyframes })
}
```

### 7.2 Timeline Design (Rotato-Inspired)

**Visual Design:**
- **Single Track**: One animation track (no multi-track in MVP)
- **Visual Blocks**: Animation blocks shown as visual rectangles (no names displayed)
- **Diamond Keyframes**: ◆ markers at start and end of each block
- **Orange Playhead**: Vertical orange line with draggable handle
- **Time Ruler**: Horizontal ruler with second markers (0s, 1s, 2s...)
- **Resize Handles**: Left and right handles on blocks for duration adjustment
- **Draggable Blocks**: Blocks can be moved along timeline
- **Height**: 176px (44rem) total timeline height

**Block Interaction:**
- Click block → selects block, shows properties in sidebar
- Drag block → moves start time (maintains duration)
- Drag resize handles → adjusts duration
- No manual naming in UI (auto-generated internally for debugging)

**Implementation Status:**
- ✅ Visual layout complete (single track, ruler, blocks, playhead)
- ✅ Static mock data (2 blocks at 0-2s and 2.5-3.5s)
- ⚠️ Interaction handlers (drag, resize) - to be implemented
- ⚠️ State integration - to be implemented

### 7.3 Timeline UI Props

```typescript
interface TimelineProps {
  blocks: AnimationBlock[]
  currentTime: number
  totalDuration: number
  isPlaying: boolean
  selectedBlockId: string | null
  editMode: 'none' | 'editStart' | 'editEnd' | 'preview'
  pixelsPerSecond?: number  // Default: 80px/second for visual spacing
}

function Timeline({
  blocks,
  currentTime,
  totalDuration,
  isPlaying,
  selectedBlockId,
  editMode
}: TimelineProps) {
  return (
    <div className="timeline">
      {/* Time Ruler */}
      <div className="time-ruler">
        {generateTimeMarkers(totalDuration).map(time => (
          <div key={time} className="time-marker">
            {time}s
          </div>
        ))}
      </div>
      
      {/* Animation Blocks */}
      <div className="blocks-container">
        {blocks.map(block => (
          <AnimationBlock
            key={block.id}
            block={block}
            isSelected={block.id === selectedBlockId}
            isEditingStart={editMode === 'editStart' && block.id === selectedBlockId}
            isEditingEnd={editMode === 'editEnd' && block.id === selectedBlockId}
            totalDuration={totalDuration}
            onClick={() => handleBlockClick(block.id)}
            onResize={(newDuration) => handleBlockResize(block.id, newDuration)}
          />
        ))}
      </div>
      
      {/* Playhead */}
      <Playhead
        currentTime={currentTime}
        totalDuration={totalDuration}
        onDrag={(newTime) => handlePlayheadDrag(newTime)}
      />
      
      {/* Playback Controls */}
      <div className="playback-controls">
        <button onClick={handlePlay} disabled={isPlaying}>
          ▶ Play
        </button>
        <button onClick={handlePause} disabled={!isPlaying}>
          ⏸ Pause
        </button>
        <button onClick={handleStop}>
          ⏹ Stop
        </button>
        <button onClick={handleToggleLoop}>
          🔁 Loop
        </button>
        <span className="time-display">
          {currentTime.toFixed(2)}s / {totalDuration.toFixed(2)}s
        </span>
      </div>
      
      {/* Add Animation Button */}
      <button className="add-animation-btn" onClick={handleAddAnimation}>
        + Add Animation
      </button>
    </div>
  )
}
```

### 7.3 Animation Block Component

```typescript
interface AnimationBlockProps {
  block: AnimationBlock
  isSelected: boolean
  isEditingStart: boolean
  isEditingEnd: boolean
  totalDuration: number
  onClick: () => void
  onResize: (newDuration: number) => void
}

function AnimationBlock({
  block,
  isSelected,
  isEditingStart,
  isEditingEnd,
  totalDuration,
  onClick,
  onResize
}: AnimationBlockProps) {
  const leftPercent = (block.startTime / totalDuration) * 100
  const widthPercent = (block.duration / totalDuration) * 100
  
  return (
    <div
      className={cn('animation-block', {
        'selected': isSelected,
        'editing-start': isEditingStart,
        'editing-end': isEditingEnd
      })}
      style={{
        left: `${leftPercent}%`,
        width: `${widthPercent}%`
      }}
      onClick={onClick}
    >
      {/* Block Content */}
      <div className="block-content">
        <span className="block-name">{block.name}</span>
        <span className="block-duration">{block.duration}s</span>
      </div>
      
      {/* Thumbnail */}
      {block.thumbnail && (
        <img src={block.thumbnail} alt="" className="block-thumbnail" />
      )}
      
      {/* Resize Handles */}
      <div
        className="resize-handle left"
        onMouseDown={(e) => handleResizeStart(e, 'left')}
      />
      <div
        className="resize-handle right"
        onMouseDown={(e) => handleResizeStart(e, 'right')}
      />
      
      {/* Visual Feedback */}
      {isEditingStart && (
        <div className="edit-indicator start">
          ← Editing Start
        </div>
      )}
      {isEditingEnd && (
        <div className="edit-indicator end">
          Editing End →
        </div>
      )}
    </div>
  )
}
```

### 7.4 Animation Engine (Imperative)

```typescript
// Separate from React component tree
class AnimationEngine {
  private rafId: number | null = null
  private startTime: number = 0
  private lastTime: number = 0
  
  constructor(
    private animationStore: AnimationStore,
    private sceneRefs: SceneRefs
  ) {}
  
  start() {
    if (this.rafId) return
    
    this.startTime = performance.now()
    this.lastTime = this.startTime
    this.rafId = requestAnimationFrame(this.tick)
  }
  
  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId)
      this.rafId = null
    }
  }
  
  private tick = (now: number) => {
    const deltaTime = (now - this.lastTime) / 1000  // Convert to seconds
    this.lastTime = now
    
    const state = this.animationStore.getState()
    
    if (!state.isPlaying) {
      this.stop()
      return
    }
    
    // Update current time
    let newTime = state.currentTime + deltaTime
    
    // Handle looping
    if (newTime > state.totalDuration) {
      if (state.loopEnabled) {
        newTime = newTime % state.totalDuration
      } else {
        newTime = state.totalDuration
        this.animationStore.setIsPlaying(false)
      }
    }
    
    // Update store (throttled)
    this.animationStore.setCurrentTime(newTime)
    
    // Evaluate keyframes and update scene
    this.evaluateAndApply(newTime)
    
    // Continue loop
    this.rafId = requestAnimationFrame(this.tick)
  }
  
  private evaluateAndApply(time: number) {
    const { blocks } = this.animationStore.getState()
    
    // Find active block(s) at current time
    const activeBlocks = blocks.filter(
      block => time >= block.startTime && time < block.startTime + block.duration
    )
    
    activeBlocks.forEach(block => {
      const localTime = time - block.startTime
      
      // Evaluate each keyframe property
      Object.entries(block.keyframes).forEach(([property, keyframes]) => {
        const value = this.evaluateKeyframes(keyframes, localTime)
        this.applyProperty(property, value)
      })
    })
  }
  
  private evaluateKeyframes(keyframes: Keyframe[], time: number): any {
    // Find surrounding keyframes
    const before = keyframes.findLast(kf => kf.time <= time)
    const after = keyframes.find(kf => kf.time > time)
    
    if (!before) return keyframes[0].value
    if (!after) return before.value
    
    // Interpolate
    const progress = (time - before.time) / (after.time - before.time)
    const easedProgress = this.applyEasing(progress, after.easing)
    
    return this.interpolate(before.value, after.value, easedProgress)
  }
  
  private applyEasing(t: number, easing: EasingType): number {
    if (easing === 'linear') return t
    
    // Use GSAP easing functions
    if (typeof easing === 'string') {
      return gsap.parseEase(easing)(t)
    }
    
    // Custom bezier
    if (typeof easing === 'object' && 'bezier' in easing) {
      const [x1, y1, x2, y2] = easing.bezier
      return bezier(x1, y1, x2, y2, t)
    }
    
    return t
  }
  
  private interpolate(start: any, end: any, t: number): any {
    // Handle different types
    if (typeof start === 'number') {
      return start + (end - start) * t
    }
    
    if (Array.isArray(start)) {
      return start.map((s, i) => s + (end[i] - s) * t)
    }
    
    // Add more interpolation types as needed
    return start
  }
  
  private applyProperty(property: string, value: any) {
    const parts = property.split('.')
    
    // Apply to Three.js objects via refs
    if (parts[0] === 'card') {
      const card = this.sceneRefs.cardRef.current
      if (!card) return
      
      if (parts[1] === 'rotation') {
        card.rotation.set(...value)
      } else if (parts[1] === 'position') {
        card.position.set(...value)
      }
    } else if (parts[0] === 'camera') {
      const camera = this.sceneRefs.cameraRef.current
      if (!camera) return
      
      if (parts[1] === 'position') {
        camera.position.set(...value)
      } else if (parts[1] === 'rotation') {
        camera.rotation.set(...value)
      }
    } else if (parts[0] === 'lights') {
      const lightId = parts[1]
      const light = this.sceneRefs.lightRefs[lightId]?.current
      if (!light) return
      
      if (parts[2] === 'intensity') {
        light.intensity = value
      } else if (parts[2] === 'position') {
        light.position.set(...value)
      }
    }
  }
}
```

### 7.5 Playhead Editing Logic

```typescript
function updateEditMode(currentTime: number, blocks: AnimationBlock[]) {
  const selectedBlock = blocks.find(b => b.id === selectedBlockId)
  if (!selectedBlock) {
    setEditMode('none')
    return
  }
  
  const threshold = 0.1  // 100ms threshold
  
  // Check if playhead is before block
  if (currentTime < selectedBlock.startTime - threshold) {
    setEditMode('editStart')
    restoreSceneState(selectedBlock.startState)
  }
  // Check if playhead is after block
  else if (currentTime > selectedBlock.startTime + selectedBlock.duration + threshold) {
    setEditMode('editEnd')
    restoreSceneState(selectedBlock.endState)
  }
  // Playhead is inside block
  else if (
    currentTime >= selectedBlock.startTime &&
    currentTime <= selectedBlock.startTime + selectedBlock.duration
  ) {
    setEditMode('preview')
    // Scene state is handled by animation engine
  }
  // Edge cases (close to start/end)
  else if (Math.abs(currentTime - selectedBlock.startTime) < threshold) {
    setEditMode('editStart')
    restoreSceneState(selectedBlock.startState)
  } else if (
    Math.abs(currentTime - (selectedBlock.startTime + selectedBlock.duration)) < threshold
  ) {
    setEditMode('editEnd')
    restoreSceneState(selectedBlock.endState)
  } else {
    setEditMode('none')
  }
}

function restoreSceneState(state: SceneState) {
  // Restore card
  cardRef.current.position.set(...state.card.position)
  cardRef.current.rotation.set(...state.card.rotation)
  cardRef.current.scale.set(...state.card.scale)
  
  // Restore camera
  cameraRef.current.position.set(...state.camera.position)
  cameraRef.current.rotation.set(...state.camera.rotation)
  cameraRef.current.fov = state.camera.fov
  orbitControlsRef.current.target.set(...state.camera.target)
  
  // Restore lights
  Object.entries(state.lights).forEach(([lightId, lightState]) => {
    const light = lightRefs[lightId]?.current
    if (light) {
      light.intensity = lightState.intensity
      light.position.set(...lightState.position)
      light.color.setHex(parseInt(lightState.color, 16))
    }
  })
}
```

---

## 8. UI Component Hierarchy

### Component Tree

```jsx
<App>
  <Layout>
    {/* Toolbar with dropdowns and export button */}
    <Toolbar>
      <DropdownMenu label="File">
        <DropdownMenuItem icon={<File />}>New Project</DropdownMenuItem>
        <DropdownMenuItem icon={<FolderOpen />}>Open Project...</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<Save />}>Save Project</DropdownMenuItem>
        <DropdownMenuItem>Save Project As...</DropdownMenuItem>
      </DropdownMenu>
      
      <DropdownMenu label="View">
        <DropdownMenuItem icon={<Camera />}>Front View</DropdownMenuItem>
        <DropdownMenuItem icon={<Camera />}>Back View</DropdownMenuItem>
        <DropdownMenuItem icon={<Camera />}>Angle View</DropdownMenuItem>
        <DropdownMenuItem icon={<Camera />}>Top View</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem icon={<RotateCcw />}>Reset View</DropdownMenuItem>
      </DropdownMenu>
      
      <DropdownMenu label="Help">
        <DropdownMenuItem icon={<FileText />}>Documentation</DropdownMenuItem>
        <DropdownMenuItem icon={<Keyboard />}>Keyboard Shortcuts</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>About</DropdownMenuItem>
      </DropdownMenu>
      
      <Button size="sm">
        <Download /> Export
      </Button>
    </Toolbar>
    
    <MainContent>
      {/* Canvas area with 3D view */}
      <CanvasArea>
        {/* 3D Canvas placeholder - to be implemented */}
        <Canvas3DPlaceholder>
          <div>💳 Card Preview</div>
          <div>3D credit card will render here</div>
        </Canvas3DPlaceholder>
        
        {/* Canvas controls overlay */}
        <CanvasControls>
          <Button variant="outline" size="icon"><Grid3x3 /></Button>
          <Button variant="outline" size="icon"><ZoomIn /></Button>
          <Button variant="outline" size="icon"><ZoomOut /></Button>
          <Button variant="outline" size="icon"><Maximize2 /></Button>
        </CanvasControls>
      </CanvasArea>
      
      {/* Single unified sidebar with mode toggle */}
      <Sidebar>
        {/* Mode toggle between Design and Animation */}
        <ModeToggle>
          <Button 
            variant={mode === 'design' ? 'active' : 'ghost'}
            onClick={() => setMode('design')}
          >
            <Palette /> Design
          </Button>
          <Button 
            variant={mode === 'animation' ? 'active' : 'ghost'}
            onClick={() => setMode('animation')}
          >
            <Film /> Animation
          </Button>
        </ModeToggle>
        
        {/* Design Mode - with accordion navigation */}
        {mode === 'design' && (
          <>
            <AccordionSection 
              icon={<Palette />} 
              title="Materials"
              isOpen={openSections.includes('materials')}
            >
              {/* Material presets grid */}
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline">Glossy Plastic</Button>
                <Button variant="outline">Brushed Metal</Button>
                <Button variant="outline">Carbon Fiber</Button>
                <Button variant="outline">Matte Plastic</Button>
              </div>
              
              {/* Custom material controls */}
              <div>
                <Label>Base Color</Label>
                <ColorPicker /> {/* Placeholder */}
                
                <Label>Metalness</Label>
                <Slider defaultValue={[50]} max={100} />
                
                <Label>Roughness</Label>
                <Slider defaultValue={[50]} max={100} />
                
                <Label>Texture</Label>
                <Button variant="outline">Upload Texture</Button>
              </div>
            </AccordionSection>
            
            <AccordionSection 
              icon={<Layers />} 
              title="Zones"
              isOpen={openSections.includes('zones')}
            >
              <ZoneList>
                <ZoneItem>Front Background</ZoneItem>
                <ZoneItem>Back Background</ZoneItem>
                <ZoneItem>EMV Chip</ZoneItem>
                <ZoneItem>Magnetic Strip</ZoneItem>
                <ZoneItem>Network Logo</ZoneItem>
                <ZoneItem>Card Number</ZoneItem>
              </ZoneList>
            </AccordionSection>
          </>
        )}
        
        {/* Animation Mode - flat, no accordion */}
        {mode === 'animation' && (
          <div className="p-4">
            {/* Block settings */}
            <BlockSettings>
              <Label>Duration</Label>
              <Input type="number" step="0.1" placeholder="2.0" />
              <span className="text-xs">seconds</span>
              
              <Label>Easing</Label>
              <Select defaultValue="ease-in-out">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ease-in-out">Ease In Out</SelectItem>
                  <SelectItem value="linear">Linear</SelectItem>
                  <SelectItem value="ease-in">Ease In</SelectItem>
                  <SelectItem value="ease-out">Ease Out</SelectItem>
                  <SelectItem value="ease-in-quad">Ease In Quad</SelectItem>
                  <SelectItem value="ease-out-quad">Ease Out Quad</SelectItem>
                </SelectContent>
              </Select>
            </BlockSettings>
            
            {/* Property controls */}
            <Properties>
              <PropertyGroup name="Camera">
                <Label>Position</Label>
                <SliderWithInput label="X" min={-10} max={10} step={0.1} />
                <SliderWithInput label="Y" min={-10} max={10} step={0.1} />
                <SliderWithInput label="Z" min={-10} max={10} step={0.1} />
                
                <Label>Rotation</Label>
                <SliderWithInput label="X" min={-180} max={180} step={1} />
                <SliderWithInput label="Y" min={-180} max={180} step={1} />
                <SliderWithInput label="Z" min={-180} max={180} step={1} />
              </PropertyGroup>
              
              <PropertyGroup name="Card">
                <Label>Position</Label>
                <SliderWithInput label="X" min={-5} max={5} step={0.1} />
                <SliderWithInput label="Y" min={-5} max={5} step={0.1} />
                <SliderWithInput label="Z" min={-5} max={5} step={0.1} />
                
                <Label>Rotation</Label>
                <SliderWithInput label="X" min={-180} max={180} step={1} />
                <SliderWithInput label="Y" min={-180} max={180} step={1} />
                <SliderWithInput label="Z" min={-180} max={180} step={1} />
              </PropertyGroup>
            </Properties>
          </div>
        )}
      </Sidebar>
    </MainContent>
    
    {/* Timeline - single track, Rotato-style */}
    <Timeline>
      <TimelineHeader>
        <Button variant="ghost" size="sm">
          <Plus /> Add animation
        </Button>
        <TimeDisplay>3.37s of 4.07s</TimeDisplay>
      </TimelineHeader>
      
      <TimelineTrack>
        {/* Time ruler */}
        <TimeRuler>
          <Tick time="0s" />
          <Tick time="1s" />
          <Tick time="2s" />
          <Tick time="3s" />
          {/* ... */}
        </TimeRuler>
        
        {/* Animation blocks (visual, no names) */}
        <Track>
          <AnimationBlock start={0} end={2}>
            <Keyframe position="start" type="diamond" />
            <BlockBody draggable resizable />
            <Keyframe position="end" type="diamond" />
            <ResizeHandle side="left" />
            <ResizeHandle side="right" />
          </AnimationBlock>
          
          <AnimationBlock start={2.5} end={3.5}>
            <Keyframe position="start" type="diamond" />
            <BlockBody draggable resizable />
            <Keyframe position="end" type="diamond" />
            <ResizeHandle side="left" />
            <ResizeHandle side="right" />
          </AnimationBlock>
        </Track>
        
        {/* Playhead */}
        <Playhead position={3.37} color="orange" draggable />
      </TimelineTrack>
      
      <PlaybackControls>
        <Button variant="ghost" size="icon"><Play /></Button>
        <Button variant="ghost" size="icon"><Pause /></Button>
        <Button variant="ghost" size="icon"><Square /></Button>
        <Button variant="ghost" size="icon"><Repeat /></Button>
      </PlaybackControls>
    </Timeline>
  </Layout>
</App>
```

**Key Changes from Original Design:**
1. **Single Sidebar** - Unified right sidebar instead of Left+Right
2. **Mode Toggle** - Design/Animation switch at top of sidebar
3. **No NameInput** - Animation blocks don't have manual names
4. **Accordion in Design Only** - Animation mode is flat navigation
5. **Export in Toolbar** - Export button moved to toolbar
6. **Single Track Timeline** - One animation track (Rotato-style)
7. **Visual Blocks** - Timeline blocks are visual, not named
8. **Diamond Keyframes** - ◆ markers at start/end of blocks

### Component File Structure

**Current Implementation (MVP UI Shell):**

```
credit-card-studio/
├── .cursor/
│   └── rules/
│       ├── verification-checklist.mdc (mandatory verification steps)
│       ├── brainstorming.mdc
│       ├── debugging.mdc
│       └── TDD.mdc
│
├── cfg/
│   ├── paas.config.yaml (PaaS resources, replicas, health checks)
│   ├── envvars.yaml (base environment variables)
│   ├── envvars-sit.yaml (SIT overrides)
│   ├── envvars-uat.yaml (UAT overrides)
│   └── envvars-prod.yaml (Production overrides)
│
├── docs/
│   ├── PRD.md (this document)
│   ├── AI_CODING_GUIDE.md (AI code generation guide)
│   └── ARCHITECTURE_DIAGRAMS.md (Mermaid diagrams)
│
├── research/
│   ├── README.md
│   ├── ROTATO_TEARDOWN.md
│   ├── ROTATO_ANIMATION_ANALYSIS.md
│   ├── POC_INSIGHTS_AND_LEARNINGS.md
│   └── ARCHITECTURE_IMPROVEMENTS.md
│
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Layout.tsx (main layout container)
│   │   │   ├── Toolbar.tsx (File/View/Help dropdowns + Export)
│   │   │   ├── Sidebar.tsx (unified sidebar with Design/Animation toggle)
│   │   │   ├── CanvasArea.tsx (3D canvas + controls overlay)
│   │   │   └── Timeline.tsx (single-track timeline)
│   │   │
│   │   └── ui/ (shadcn/ui components)
│   │       ├── button.tsx
│   │       ├── dropdown-menu.tsx
│   │       ├── dialog.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── select.tsx
│   │       └── slider.tsx
│   │
│   ├── lib/
│   │   └── utils.ts (cn() utility for class merging)
│   │
│   ├── App.tsx (root component)
│   ├── main.tsx (React entry point)
│   └── index.css (Tailwind + shadcn theme variables)
│
├── Dockerfile (multi-stage Docker build)
├── docker-compose.yml (local development orchestration)
├── .dockerignore
├── .gitlab-ci.yml (GitLab CI/CD pipeline)
├── components.json (shadcn configuration)
├── DOCKER.md (Docker setup documentation)
├── package.json
├── package-lock.json
├── tsconfig.json (strict TypeScript config)
├── vite.config.ts (Vite configuration with @ alias)
├── tailwind.config.js (Tailwind + shadcn theme)
├── postcss.config.js
├── .eslintrc.json (strict ESLint rules)
├── .gitignore
├── index.html
└── README.md (master index)
```

**Future Structure (Phase 2+):**

When implementing 3D rendering and animation engine:

```
src/
├── components/
│   ├── canvas/ (to be created)
│   │   ├── Canvas3D.tsx
│   │   ├── Scene.tsx
│   │   ├── CreditCardMesh.tsx
│   │   ├── Environment.tsx
│   │   └── Lights.tsx
│   │
│   └── animation/ (to be created)
│       ├── PropertyInspector.tsx
│       └── KeyframeEditor.tsx
│
├── stores/ (to be created)
│   ├── materialStore.ts
│   ├── animationStore.ts
│   ├── cameraStore.ts
│   └── sceneStore.ts
│
├── engine/ (to be created)
│   ├── AnimationEngine.ts
│   ├── KeyframeEvaluator.ts
│   └── SceneCapture.ts
│
├── hooks/ (to be created)
│   ├── useAnimationEngine.ts
│   └── useSceneRefs.ts
│
├── utils/ (to be created)
│   ├── interpolation.ts
│   └── easing.ts
│
└── types/ (to be created)
    ├── material.ts
    ├── animation.ts
    └── scene.ts
```

---

## 9. State Management

### Store Architecture

```typescript
// Feature-based store slices, combined via Zustand

// 1. Material Store (Phase 1.4 ✅ - Zustand Slice Architecture)
// Composed from 3 slices: material properties, textures, custom presets
// Single useMaterialStore() hook exposes all state
interface MaterialStore {
  // ── Material Properties Slice (materialStore.ts ~265 lines) ──
  surfaces: SurfaceMaterialOptions  // { front, back, core } each with PBRMaterialOptions
  currentPreset: MaterialPresetName | null
  
  // Per-surface property setters (front, back, core × color, metalness, roughness, clearcoat, etc.)
  setFrontColor: (color: string) => void
  setFrontMetalness: (value: number) => void
  setFrontClearcoat: (value: number) => void
  // ... (full set for all surfaces and properties)
  applyPreset: (presetName: MaterialPresetName) => void
  reset: () => void
  
  // ── Texture Slice (textureStore.ts ~281 lines) ──
  textures: { front: SurfaceTextureState, back: SurfaceTextureState }
  loadedTextures: { front: LoadedTextures, back: LoadedTextures }
  textureLoading: { front: TextureLoadingState, back: TextureLoadingState }
  
  setTexturePreset: (surface: string, presetId: string) => void
  setTextureTint: (surface: string, color: string) => void
  setTextureDisplacement: (surface: string, enabled: boolean, scale: number) => void
  setTextureUVScale: (surface: string, x: number, y: number) => void
  resetTextureUVTransform: (surface: string) => void
  clearTexture: (surface: string) => void
  
  // ── Custom Preset Slice (customPresetStore.ts ~220 lines) ──
  customPresets: StoredCustomPreset[]
  customPresetBlobURLs: Record<string, Record<string, string>>
  customPresetsError: string | null
  
  addCustomPreset: (preset: TexturePreset, blobURLs: Record<string, string>, stored: StoredCustomPreset) => Promise<void>
  deleteCustomPreset: (id: string) => Promise<void>
  loadCustomPresets: () => Promise<void>  // Hydrates from IndexedDB on startup
  clearAllCustomPresets: () => Promise<void>
}

// 1b. Project Store (Phase 1.5.2 ✅, expanded Phase 1.5.3)
// Tracks project-level metadata, dirty state, auto-save, and FSAA handle
interface ProjectStore {
  name: string                                // Default: 'Untitled Project'
  isDirty: boolean                            // Unsaved changes indicator
  createdAt: string | null                    // ISO 8601 from loaded file
  lastAutoSavedAt: string | null              // ISO 8601 of last IndexedDB auto-save
  fileHandle: FileSystemFileHandle | null     // FSAA handle (runtime only, not serialized)

  setName: (name: string) => void
  markDirty: () => void
  markClean: () => void
  setCreatedAt: (ts: string) => void
  setLastAutoSavedAt: (ts: string | null) => void
  setFileHandle: (handle: FileSystemFileHandle | null) => void
  reset: () => void
}

// 2. Compositor Store (Phase 1.5.1 ✅)
// Manages text/image elements composed on the card
interface CompositorStore {
  // State
  elements: CompositorElement[]     // All elements (front + back)
  selectedId: string | null         // Currently selected element
  activeFace: 'front' | 'back'     // Which face is being edited
  assets: LibraryAsset[]            // Uploaded image assets

  // Element CRUD
  addElement: (element: Omit<CompositorElement, 'id' | 'zIndex'>) => string  // Returns new ID
  updateElement: (id: string, updates: Partial<CompositorElement>) => void
  deleteElement: (id: string) => void
  duplicateElement: (id: string) => void  // Deep copy via structuredClone

  // Selection & Ordering
  selectElement: (id: string | null) => void
  moveElementForward: (id: string) => void
  moveElementBackward: (id: string) => void

  // Face & Library
  setActiveFace: (face: 'front' | 'back') => void
  addAsset: (asset: Omit<LibraryAsset, 'id' | 'createdAt'>) => void
  deleteAsset: (id: string) => void          // Blocked if asset in use
  getAssetUsageCount: (id: string) => number
}

// 3. Keyframe Store (Phase 2.0 ✅ - Block-Based Animation)
// Replaces Theatre.js-based animationStore with custom animation engine
interface KeyframeStore {
  // State
  blocks: AnimationBlock[]
  currentTime: number
  isPlaying: boolean
  isLooping: boolean
  playbackRate: number
  mode: AnimationMode  // 'idle' | 'playing' | 'scrubbing' | 'editStart' | 'editEnd'
  selectedBlockId: string | null
  selectedEndpoint: BlockEndpoint  // 'start' | 'end'
  
  // Computed
  getDuration: () => number
  getSnapshotAtTime: (t: number) => ViewportSnapshot | null
  
  // Block CRUD
  addBlock: () => void
  removeBlock: (id: string) => void
  duplicateBlock: (id: string) => void
  reverseBlock: (id: string) => void
  updateBlockTimes: (id: string, start: number, end: number) => void
  updateBlockEasing: (id: string, easing: EasingType) => void
  updateBlockStartSnapshot: (id: string, snapshot: ViewportSnapshot) => void
  updateBlockEndSnapshot: (id: string, snapshot: ViewportSnapshot) => void
  selectBlock: (id: string | null) => void
  clearAllBlocks: () => void
  
  // Playback
  play: () => void
  pause: () => void
  stop: () => void
  setCurrentTime: (t: number) => void
  toggleLoop: () => void
  setPlaybackRate: (rate: number) => void
  startScrubbing: () => void
  stopScrubbing: () => void
  reset: () => void
}

// 3b. Snapshot Bridge Store (Phase 2.0 ✅)
// Holds capture/apply function refs registered by AnimationPlayback (R3F component)
interface SnapshotBridgeStore {
  captureSnapshot: (() => ViewportSnapshot | null) | null
  applySnapshot: ((snapshot: ViewportSnapshot) => void) | null
  setCaptureSnapshot: (fn: () => ViewportSnapshot | null) => void
  setApplySnapshot: (fn: (snapshot: ViewportSnapshot) => void) => void
}
// Exported: commitActiveEndpointToStore() — captures + writes to selected block endpoint

// 3c. Viewport Store (Phase 2.2 ✅ - Aspect Ratio + Video Export Foundation)
interface ViewportState {
  aspectRatioId: AspectRatioId  // '16:9' | '9:16' | '1:1' | '4:3' (default: '16:9')
  setAspectRatio: (id: AspectRatioId) => void
  reset: () => void
}

// 3d. Export Store (Phase 2.3 ✅ - Video Export)
type ExportStatus = 'idle' | 'capturing' | 'encoding' | 'done' | 'error' | 'cancelled'
interface ExportState {
  settings: ExportSettings  // { format, quality, fps, transparentBackground }
  status: ExportStatus
  progress: ExportProgress  // { framesEncoded, totalFrames, phase }
  error: string | null
  // Internal (not exposed to UI):
  _abortController: AbortController | null
  _captureFunction: CaptureFunction | null

  setFormat: (format: ExportFormat) => void
  setQuality: (quality: ExportQuality) => void
  setFps: (fps: ExportFps) => void
  setTransparentBackground: (transparent: boolean) => void
  startExport: () => Promise<void>
  cancelExport: () => void
  reset: () => void
  registerCaptureFunction: (fn: CaptureFunction | null) => void
}

// 4. Camera Store
interface CameraStore {
  camera: CameraState  // { position, target, fov }
  currentPreset: string | null
  
  setPosition: (position: [number, number, number]) => void
  setTarget: (target: [number, number, number]) => void
  applyPreset: (preset: 'front' | 'back' | 'angle' | 'top') => void
  reset: () => void
}

// 5. Card Store (Phase 1.3.1 ✅, expanded Phase 2.1)
interface CardStore {
  orientation: CardOrientation  // 'horizontal' | 'vertical'
  thickness: number             // Three.js units (default: 0.025 HERO preset)
  position: Vec3                // [x, y, z] world position (default: [0, 0, 0])
  rotation: Vec3                // [x, y, z] euler rotation (default: [0, 0, 0])
  
  setOrientation: (orientation: CardOrientation) => void
  toggleOrientation: () => void
  setThickness: (thickness: number) => void
  setPosition: (pos: Vec3) => void
  setRotation: (rot: Vec3) => void
  reset: () => void
}

// 6. Scene Store (Phase 1.3 ✅, expanded Phase 2.1)
interface SceneStore {
  environment: EnvironmentSettings
  lights: Record<string, LightSettings>
  background: SceneBackground  // { mode, solidColor, gradient, image }
  showGrid: boolean            // Ground plane grid visibility
  gizmoMode: GizmoMode         // 'off' | 'translate' | 'rotate'
  
  setEnvironmentIntensity: (intensity: number) => void
  applyEnvironmentPreset: (presetId: string) => void
  setBackgroundMode: (mode: BackgroundMode) => void
  setBackgroundColor: (color: string) => void
  setLightIntensity: (lightId: string, intensity: number) => void
  toggleShowGrid: () => void
  setGizmoMode: (mode: GizmoMode) => void
  cycleGizmoMode: () => void   // off → translate → rotate → off
  reset: () => void
}

// 5. Export Store
interface ExportStore {
  // State
  settings: ExportSettings
  progress: ExportProgress
  
  // Actions
  updateSettings: (settings: Partial<ExportSettings>) => void
  startExport: () => Promise<void>
  cancelExport: () => void
}
```

### Store Implementation Pattern

```typescript
import create from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

export const useAnimationStore = create<AnimationStore>()(
  devtools(
    persist(
      immer((set, get) => ({
        // Initial state
        blocks: [],
        currentTime: 0,
        totalDuration: 0,
        isPlaying: false,
        loopEnabled: false,
        selectedBlockId: null,
        editMode: 'none',
        
        // Actions
        addBlock: () => set(state => {
          const startTime = state.totalDuration
          const newBlock: AnimationBlock = {
            id: generateId(),
            name: `Animation ${state.blocks.length + 1}`,
            startTime,
            duration: 2,
            startState: captureSceneState(),  // External function
            endState: captureSceneState(),
            easing: 'easeInOut',
            keyframes: {}
          }
          
          state.blocks.push(newBlock)
          state.totalDuration = startTime + newBlock.duration
          state.selectedBlockId = newBlock.id
          state.currentTime = startTime + newBlock.duration
          state.editMode = 'editEnd'
        }),
        
        deleteBlock: (id) => set(state => {
          state.blocks = state.blocks.filter(b => b.id !== id)
          state.totalDuration = calculateTotalDuration(state.blocks)
          if (state.selectedBlockId === id) {
            state.selectedBlockId = null
            state.editMode = 'none'
          }
        }),
        
        updateBlock: (id, updates) => set(state => {
          const block = state.blocks.find(b => b.id === id)
          if (block) {
            Object.assign(block, updates)
          }
        }),
        
        selectBlock: (id) => set(state => {
          state.selectedBlockId = id
        }),
        
        setCurrentTime: (time) => set(state => {
          state.currentTime = time
        }),
        
        setIsPlaying: (playing) => set(state => {
          state.isPlaying = playing
        }),
        
        setLoopEnabled: (enabled) => set(state => {
          state.loopEnabled = enabled
        }),
        
        setEditMode: (mode) => set(state => {
          state.editMode = mode
        })
      })),
      {
        name: 'animation-store',
        partialize: (state) => ({
          blocks: state.blocks,
          loopEnabled: state.loopEnabled
        })
      }
    ),
    { name: 'AnimationStore' }
  )
)
```

### Critical Rules for Stores

```yaml
Rule 1 - No Animation Logic in Stores:
  ❌ Store updates 60 times per second
  ✅ Store triggers animation start/stop only
  ✅ Animation engine reads from store, updates via refs

Rule 2 - Use Immer for Nested Updates:
  ✅ state.blocks[0].duration = 3  # Immer handles immutability
  ❌ Manual object spreading for nested state

Rule 3 - Batch Related Updates:
  ✅ Single action that updates multiple fields
  ❌ Multiple separate actions called in sequence

Rule 4 - Persist Only User Preferences:
  ✅ Persist: blocks, materials, camera presets
  ❌ Persist: currentTime, isPlaying, editMode

Rule 5 - Selector Pattern for Computed Values:
  ✅ const totalDuration = useAnimationStore(s => calculateDuration(s.blocks))
  ❌ Storing derived state in the store
```

---

## 10. 3D Scene Architecture

### Scene Hierarchy

```
Scene
├── Environment
│   ├── HDRIBackground (equirectangular)
│   └── EnvironmentMap (for reflections)
│
├── Camera (PerspectiveCamera)
│   └── OrbitControls
│
├── Lights
│   ├── KeyLight (DirectionalLight)
│   │   └── Shadow camera
│   ├── FillLight (PointLight)
│   └── RimLight (SpotLight)
│
├── CreditCard (Group)
│   ├── CardBody (Mesh)
│   │   ├── Geometry (RoundedBox)
│   │   └── Material (MeshPhysicalMaterial - PBR)
│   │
│   ├── Zones (Group)
│   │   ├── FrontBackground (Mesh)
│   │   ├── BackBackground (Mesh)
│   │   ├── Chip (Mesh)
│   │   ├── MagneticStrip (Mesh)
│   │   ├── NetworkLogo (Mesh)
│   │   ├── CardNumber (Mesh + Text)
│   │   ├── CardholderName (Mesh + Text)
│   │   ├── CVV (Mesh + Text)
│   │   └── SignatureStrip (Mesh)
│   │
│   └── Embossing (Displacement)
│       └── DisplacementMap
│
└── PostProcessing (EffectComposer)
    ├── N8AO (ambient occlusion - replaced SSAO for compatibility)
    ├── Bloom (glow effects)
    ├── SoftShadows
    └── ToneMapping (ACESFilmic)
```

### Camera Setup

```typescript
interface CameraSetup {
  type: 'PerspectiveCamera'
  fov: 45  // degrees
  near: 0.1
  far: 1000
  position: [0, 0, 10]  // Start position
  target: [0, 0, 0]  // Look at card center
  
  // OrbitControls
  controls: {
    enableDamping: true
    dampingFactor: 0.05
    minDistance: 5
    maxDistance: 50
    maxPolarAngle: Math.PI / 2  // Don't go below ground
    enablePan: true
    panSpeed: 0.5
  }
}

// Camera Presets
const cameraPresets = {
  front: { position: [0, 0, 10], target: [0, 0, 0] },
  back: { position: [0, 0, -10], target: [0, 0, 0] },
  angle: { position: [7, 5, 7], target: [0, 0, 0] },
  top: { position: [0, 15, 0], target: [0, 0, 0] }
}
```

### Lighting Setup (Phase 1.3 ✅)

```typescript
// Implemented in Phase 1.3 with dynamic control
interface LightingSetup {
  keyLight: {
    id: 'key-light'
    type: 'DirectionalLight'
    color: '#ffffff'
    intensity: 1.5           // Adjustable 0-2 via UI
    position: [5, 10, 5]
    enabled: true            // Toggle via UI
    castShadow: true
    shadow: {
      mapSize: [2048, 2048]
      camera: { left: -10, right: 10, top: 10, bottom: -10 }
    }
  }
  
  fillLight: {
    id: 'fill-light'
    type: 'PointLight'
    color: '#ffffff'
    intensity: 0.5           // Adjustable 0-2 via UI
    position: [-5, 5, -5]
    enabled: true            // Toggle via UI
    castShadow: false
  }
  
  rimLight: {
    id: 'rim-light'
    type: 'SpotLight'
    color: '#ffffff'
    intensity: 0.8           // Adjustable 0-2 via UI
    position: [-5, 10, 5]
    angle: Math.PI / 6
    penumbra: 0.2
    enabled: true            // Toggle via UI
    castShadow: false
  }
  
  ambient: {
    id: 'ambient'
    type: 'AmbientLight'
    color: '#ffffff'
    intensity: 0.2           // Adjustable 0-2 via UI
    enabled: true            // Toggle via UI
  }
}
```

### Credit Card Geometry (Phase 1.3.2 ✅ - Multi-Mesh Architecture)

```typescript
// Standard credit card dimensions (ISO/IEC 7810 ID-1)
const CARD_DIMENSIONS = {
  REAL_WIDTH_MM: 85.6,
  REAL_HEIGHT_MM: 53.98,
  REAL_THICKNESS_MM: 0.76,
  REAL_CORNER_RADIUS_MM: 3.18,
  
  // Three.js units (1 unit = 10mm)
  LONG_SIDE: 8.56,      // Width when horizontal
  SHORT_SIDE: 5.398,    // Height when horizontal
  
  // Thickness presets (Phase 1.3.1)
  thickness: CARD_THICKNESS_PRESETS.HERO,  // 0.025 (visual optimization)
  cornerRadius: 0.318,
  aspectRatio: 1.586,
  
  // Bevel settings (optimized in Phase 1.3.1)
  bevelEnabled: true,
  bevelThickness: 0.0005,
  bevelSize: 0.0005,
  bevelSegments: 2,
}

const CARD_THICKNESS_PRESETS = {
  HERO: 0.025,           // Visual hero shot (thin, aesthetic)
  ISO_STANDARD: 0.076,   // Actual ISO standard
  METAL: 0.090,          // Premium metal cards
} as const

// Orientation-aware dimensions helper (Phase 1.3.1)
function getCardDimensions(orientation: CardOrientation): CardDimensions {
  const isHorizontal = orientation === 'horizontal'
  return {
    width: isHorizontal ? CARD_DIMENSIONS.LONG_SIDE : CARD_DIMENSIONS.SHORT_SIDE,
    height: isHorizontal ? CARD_DIMENSIONS.SHORT_SIDE : CARD_DIMENSIONS.LONG_SIDE,
    thickness: CARD_DIMENSIONS.thickness,
    cornerRadius: CARD_DIMENSIONS.cornerRadius,
  }
}

// Create Multi-Mesh Geometry Set (Phase 1.3.2)
// Returns CardGeometrySet with separate geometries for body, front, and back
interface CardGeometrySet {
  body: THREE.ExtrudeGeometry      // Sides/edges only (steps: 0)
  frontFace: THREE.ShapeGeometry   // Top surface at +thickness/2
  backFace: THREE.ShapeGeometry    // Bottom surface at -thickness/2
}

function createCardGeometry(
  orientation: CardOrientation = 'horizontal',
  thickness: number = CARD_DIMENSIONS.thickness
): CardGeometrySet {
  const dims = getCardDimensions(orientation)
  const shape = createRoundedRectShape(dims.width, dims.height, dims.cornerRadius)
  
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: CARD_DIMENSIONS.bevelEnabled,
    bevelThickness: CARD_DIMENSIONS.bevelThickness,
    bevelSize: CARD_DIMENSIONS.bevelSize,
    bevelSegments: CARD_DIMENSIONS.bevelSegments,
  })
  
  bodyGeometry.center()  // Origin at card center
  
  // Create front and back faces
  const frontFaceGeometry = new THREE.ShapeGeometry(shape)
  frontFaceGeometry.translate(0, 0, thickness / 2)
  
  const backFaceGeometry = new THREE.ShapeGeometry(shape)
  backFaceGeometry.rotateX(Math.PI)  // Flip normals outward
  backFaceGeometry.translate(0, 0, -thickness / 2)
  
  return { body: bodyGeometry, frontFace: frontFaceGeometry, backFace: backFaceGeometry }
}

// Usage with multi-mesh rendering (Phase 1.3.2)
function CreditCard() {
  const { orientation, thickness } = useCardStore()
  const { surfaces } = useMaterialStore()
  
  const geometrySet = createCardGeometry(orientation, thickness)
  
  // Create individual materials for each surface
  const materials = {
    core: createPBRMaterial(surfaces.core),    // Sides/edges (dark metallic)
    front: createPBRMaterial(surfaces.front),  // Top surface
    back: createPBRMaterial(surfaces.back),    // Bottom surface
  }
  
  return (
    <group>
      <mesh geometry={geometrySet.body} material={materials.core} castShadow receiveShadow />
      <mesh geometry={geometrySet.frontFace} material={materials.front} castShadow receiveShadow />
      <mesh geometry={geometrySet.backFace} material={materials.back} castShadow receiveShadow />
    </group>
  )
}
  shape.lineTo(x, y - r)
  shape.quadraticCurveTo(x, y, x - r, y)
  shape.lineTo(-x + r, y)
  shape.quadraticCurveTo(-x, y, -x, y - r)
  shape.lineTo(-x, -y + r)
  shape.quadraticCurveTo(-x, -y, -x + r, -y)
  
  const extrudeSettings = {
    depth: cardGeometry.depth,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 3
  }
  
  return new THREE.ExtrudeGeometry(shape, extrudeSettings)
}
```

### PBR Material Setup

```typescript
interface CardMaterial {
  type: 'MeshPhysicalMaterial'
  
  // Base properties
  color: string
  map?: THREE.Texture  // Base color texture
  
  // PBR properties
  metalness: number     // 0-1
  roughness: number     // 0-1
  metalnessMap?: THREE.Texture
  roughnessMap?: THREE.Texture
  
  // Surface details
  normalMap?: THREE.Texture
  normalScale: [number, number]  // [x, y]
  
  // Displacement (for embossing)
  displacementMap?: THREE.Texture
  displacementScale: number
  displacementBias: number
  
  // Advanced
  clearcoat?: number    // 0-1 (for glossy coating)
  clearcoatRoughness?: number
  emissive?: string     // For glowing elements
  emissiveIntensity?: number
  envMapIntensity: number  // Control reflection strength
  
  // Rendering
  side: THREE.DoubleSide  // Render both sides
  transparent?: boolean
  opacity?: number
}

// Example: Brushed Metal Material
const brushedMetalMaterial = {
  color: '#c0c0c0',
  metalness: 1.0,
  roughness: 0.3,
  normalMap: brushedMetalNormalMap,  // For brushed texture
  normalScale: [1.0, 1.0],
  envMapIntensity: 1.5,  // Strong reflections
  side: THREE.DoubleSide
}

// Example: Glossy Plastic Material
const glossyPlasticMaterial = {
  color: '#ff0000',
  metalness: 0.0,
  roughness: 0.2,
  clearcoat: 1.0,
  clearcoatRoughness: 0.1,
  envMapIntensity: 0.8,
  side: THREE.DoubleSide
}
```

### Environment & Reflections (Phase 1.3 ✅)

```typescript
// Implemented in Phase 1.3 - HDRI-based IBL system using @react-three/drei
interface EnvironmentSetup {
  type: 'preset' | 'custom'
  presetId: string            // 'studio', 'studio-colorful', 'docklands', 'metro', 'street-evening'
  customHDRI?: string         // Phase 1.3.5 - User uploads
  intensity: number           // 0-2 (0-200%)
  backgroundVisible: boolean  // Show HDRI as backdrop
  backgroundIntensity: number // 0-1 (backdrop brightness)
}

// 5 Professional HDRI Presets (Phase 1.3) - Total: 47 MB
const ENVIRONMENT_PRESETS = [
  { id: 'studio', name: 'Studio', filename: 'Studio.hdr', size: '6 MB' },
  { id: 'studio-colorful', name: 'Studio Colorful', filename: 'Studio-Colorful.hdr', size: '6 MB' },
  { id: 'docklands', name: 'Docklands', filename: 'Docklands.hdr', size: '6 MB' },
  { id: 'metro', name: 'Metro', filename: 'Metro.hdr', size: '6.5 MB' },
  { id: 'street-evening', name: 'Street Evening', filename: 'Street_Evening.exr', size: '21 MB' }
]

// Implementation: Uses @react-three/drei's <Environment> component
function EnvironmentComponent() {
  const { environment } = useSceneStore()
  const hdriPath = `/hdri/${ENVIRONMENT_PRESETS.find(p => p.id === environment.presetId).filename}`
  
  return (
    <Environment
      files={hdriPath}
      background={environment.backgroundVisible}
      backgroundIntensity={environment.backgroundIntensity}
      environmentIntensity={environment.intensity}
    />
  )
}

// HDRI Rotation: REMOVED - Not feasible with drei's Environment component
// Alternative: Use different presets for different lighting directions
```

---

### 10.5 Testing Strategy

#### Test Pyramid
```yaml
Distribution:
  - Unit Tests: 80% (pure functions, stores, utilities)
  - Integration Tests: 15% (component rendering, store integration)
  - E2E Tests: 5% (future phase)

Coverage Targets:
  - Pure functions (geometry, materials): 90%+
  - Stores (Zustand): 85%+
  - React components: 70%+
  - Overall project: 80%+
```

#### TDD Workflow
```
RED → VERIFY FAIL → GREEN → VERIFY PASS → REFACTOR
```

**Rules:**
1. Write failing test first (RED)
2. Verify test fails correctly (not errors)
3. Write minimal code to pass (GREEN)
4. Verify test passes
5. Refactor for clarity (keep tests green)

**Red Flags** (stop and start over):
- Code before test
- Test after implementation
- Test passes immediately (no RED phase)
- "I'll test after" mentality
- "Too simple to test" excuse

#### Test Organization
```typescript
// Co-located tests
src/
├── lib/
│   ├── geometry/
│   │   ├── createCardGeometry.ts
│   │   ├── createCardGeometry.test.ts      // ← Next to implementation
│   │   ├── createRoundedRectShape.ts
│   │   └── createRoundedRectShape.test.ts
│   └── materials/
│       ├── createPBRMaterial.ts
│       ├── createPBRMaterial.test.ts
│       ├── materialPresets.ts
│       └── materialPresets.test.ts
└── stores/
    ├── materialStore.ts
    ├── materialStore.test.ts
    ├── cameraStore.ts
    └── cameraStore.test.ts
```

#### Current Test Coverage (Phase 1.2)
```yaml
Test Files: 7
Total Tests: 34
Pass Rate: 100%

Breakdown:
  - Constants: 3 tests (cardDimensions.test.ts)
  - Geometry: 9 tests (shape creation, dimensions, centering, UV mapping)
  - Materials: 11 tests (PBR properties, presets, config retrieval)
  - Stores: 11 tests (state updates, preset management, manual edits)

Coverage:
  - Geometry layer: 95%
  - Material layer: 92%
  - Store layer: 88%
  - Overall: 87%
```

---

### 10.6 File Organization Rules

#### Maximum File Size
```yaml
Hard Limit: 600 lines per file
Trigger: Immediate refactoring if exceeded

Refactoring Strategies:
  - Extract pure functions to separate files
  - Split large components into sub-components
  - Create feature-based sub-modules
  - Move complex logic to custom hooks
  - Extract constants to dedicated files
```

#### Structure by Feature
```typescript
src/
├── constants/        // Configuration, dimensions (40-80 lines each)
│   ├── cardDimensions.ts          // ISO standard dimensions
│   ├── cameraPresets.ts           // Camera position configs
│   └── lightingConfig.ts          // 3-point lighting setup
│
├── types/            // TypeScript interfaces (50-80 lines each)
│   ├── geometry.ts               // CardGeometryOptions, etc.
│   ├── material.ts               // PBRMaterialOptions, presets
│   └── scene.ts                  // SceneRefs, CameraState
│
├── lib/              // Pure functions (100-150 lines each)
│   ├── geometry/
│   │   ├── createCardGeometry.ts      // ExtrudeGeometry creation
│   │   ├── createRoundedRectShape.ts  // Rounded rect shape
│   │   └── index.ts                   // Public exports
│   └── materials/
│       ├── createPBRMaterial.ts       // MeshPhysicalMaterial factory
│       ├── materialPresets.ts         // Preset configurations
│       └── index.ts                   // Public exports
│
├── stores/           // Zustand stores (150-200 lines each)
│   ├── materialStore.ts          // PBR material state
│   ├── cameraStore.ts            // Camera position state
│   └── [future]animationStore.ts // Timeline state (future)
│
├── components/       // React components (100-180 lines each)
│   ├── canvas/
│   │   ├── Canvas3D.tsx              // R3F Canvas wrapper
│   │   ├── CreditCard.tsx            // Card mesh component
│   │   ├── Lights.tsx                // Lighting setup
│   │   ├── Scene.tsx                 // Scene orchestrator
│   │   ├── CanvasLoader.tsx          // Loading state
│   │   └── CanvasErrorBoundary.tsx   // Error handling
│   └── layout/
│       ├── Layout.tsx                // App shell
│       ├── Toolbar.tsx               // Top toolbar
│       ├── Sidebar.tsx               // Material/animation controls
│       ├── CanvasArea.tsx            // 3D viewport container
│       └── Timeline.tsx              // Animation timeline
│
└── test/             // Test utilities (80-120 lines each)
    └── setup.ts                  // Vitest configuration
```

#### Naming Conventions
```yaml
Pure Functions:
  - createCardGeometry() - Verb + Noun pattern
  - createPBRMaterial()  - Factory function pattern
  
Stores:
  - useMaterialStore - "use" + Domain + "Store"
  - useCameraStore
  
Components:
  - CreditCard - PascalCase, descriptive
  - Canvas3D   - Include context in name
  
Constants:
  - CARD_DIMENSIONS  - SCREAMING_SNAKE_CASE
  - CAMERA_PRESETS   - All caps for immutable configs
  - LIGHTING_CONFIG
```

#### Import Organization
```typescript
// 1. External dependencies
import React, { useRef, useMemo } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'

// 2. Internal absolute imports (using @/ alias)
import { useMaterialStore } from '@/stores/materialStore'
import { createCardGeometry } from '@/lib/geometry'
import { CARD_DIMENSIONS } from '@/constants/cardDimensions'

// 3. Types
import type { PBRMaterialOptions } from '@/types/material'

// 4. Relative imports (only for co-located files)
import { CanvasLoader } from './CanvasLoader'
import { Scene } from './Scene'
```

#### Current File Sizes (Phase 1.2)
```yaml
✅ All files under 600-line limit:

Components:
  - Sidebar.tsx: 370 lines (largest)
  - Canvas3D.tsx: 59 lines
  - CreditCard.tsx: 48 lines
  - Lights.tsx: 49 lines

Stores:
  - materialStore.ts: 77 lines
  - cameraStore.ts: 55 lines

Libraries:
  - materialPresets.ts: 74 lines
  - createCardGeometry.ts: 37 lines
  - createPBRMaterial.ts: 37 lines

Constants:
  - lightingConfig.ts: 41 lines
  - cardDimensions.ts: 30 lines
  - cameraPresets.ts: 30 lines

Average file size: ~75 lines
Largest file: 370 lines (18% under limit)
```

---

## 11. Material System

### Material Architecture (Phase 1.4 ✅)

```
Materials & Textures Pipeline:
  Store (Zustand Slice Pattern):
    materialStore.ts (265 lines) → PBR surface properties, presets
    textureStore.ts (281 lines) → Texture loading, UV transforms, displacement
    customPresetStore.ts (220 lines) → IndexedDB persistence, blob URL lifecycle
    
  Rendering:
    createPBRMaterial() → Creates THREE.MeshPhysicalMaterial (once on mount)
    updatePBRMaterial() → In-place property updates (no GPU reallocation)
    applyTexturesToMaterial() → Applies texture maps + tint color
    clearMaterialTextures() → Returns to solid color mode
    
  Validation:
    validatePBRConfig() → Clamps all PBR values to valid ranges
    PBR_CONSTRAINTS → { metalness: [0,1], roughness: [0,1], clearcoat: [0,1], ... }
```

### Material Presets (Implemented ✅)

```yaml
Plastic Materials:
  - Glossy Plastic (standard cards)
    - Metalness: 0.0
    - Roughness: 0.2
    - Clearcoat: 0.0 (user can enable via slider)
    
  - Matte Plastic (eco cards)
    - Metalness: 0.0
    - Roughness: 0.8
    - Clearcoat: 0.0

Metal Materials:
  - Brushed Metal
    - Metalness: 1.0
    - Roughness: 0.3
    
  - Carbon Fiber
    - Metalness: 0.7
    - Roughness: 0.4
```

### PBR Properties (Per-Surface)

```yaml
Each surface (front, back, core) has:
  color: string           # HEX color
  metalness: 0-1          # 0 = plastic, 1 = metal
  roughness: 0-1          # 0 = mirror, 1 = matte
  clearcoat: 0-1          # Clear lacquer layer (independent of texture)
  clearcoatRoughness: 0-1 # Roughness of clear lacquer
  envMapIntensity: 0-5    # Environment reflection strength
  reflectivity: 0-1       # Non-metallic reflection strength
  ior: 1.0-3.0            # Index of refraction
```

### Zone-Specific Materials

```typescript
interface ZoneMaterialMapping {
  // Each zone can have its own material
  zones: {
    frontBackground: Material    // Main card surface
    backBackground: Material     // Back surface
    chip: Material              // EMV chip (gold metal)
    magneticStrip: Material     // Black matte
    networkLogo: Material       // Varies by network
    cardNumber: Material        // Usually embossed metal
    cardholderName: Material    // Usually embossed metal
    cvv: Material              // Usually printed black
    signatureStrip: Material    // White matte
  }
}

// Example: Premium metal card
const premiumCardMaterials = {
  frontBackground: {
    type: 'metal',
    color: '#c0c0c0',
    metalness: 1.0,
    roughness: 0.3,
    normalMap: 'brushed_metal.png'
  },
  chip: {
    type: 'metal',
    color: '#ffd700',  // Gold
    metalness: 1.0,
    roughness: 0.2
  },
  magneticStrip: {
    type: 'plastic',
    color: '#000000',
    metalness: 0.0,
    roughness: 0.8
  },
  cardNumber: {
    type: 'metal',
    color: '#ffffff',
    metalness: 1.0,
    roughness: 0.3,
    displacementScale: 0.05  // Embossed
  }
}
```

### Embossing System

```typescript
interface EmbossingSettings {
  enabled: boolean
  depth: number              // 0-1 (displacement scale)
  affectedZones: string[]    // Which zones are embossed
  
  // Generated automatically from text/graphics
  displacementMap: THREE.Texture
}

// Generate embossing displacement map
function generateEmbossingMap(text: string, font: string): THREE.Texture {
  // 1. Create canvas
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  canvas.width = 1024
  canvas.height = 256
  
  // 2. Draw text
  ctx.fillStyle = '#ffffff'  // White = raised
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#000000'  // Black = recessed
  ctx.font = `bold 80px ${font}`
  ctx.fillText(text, 50, 150)
  
  // 3. Blur for smooth transition
  ctx.filter = 'blur(4px)'
  
  // 4. Create texture
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  
  return texture
}
```

---

## 12. Export System

### Video Export Pipeline

```typescript
interface ExportPipeline {
  // Step 1: Setup
  setup: {
    - Disable OrbitControls
    - Stop animation engine
    - Set camera to animation start
    - Configure renderer size
    - Set background
  }
  
  // Step 2: Render frames
  render: {
    - For each frame (0 to totalFrames):
      - Update animation time
      - Evaluate keyframes
      - Apply to scene
      - Render frame
      - Capture pixel data
      - Store frame
  }
  
  // Step 3: Encode
  encode: {
    - Use WebCodecs API
    - Configure H.264 encoder
    - Feed frames
    - Generate MP4
  }
  
  // Step 4: Download
  download: {
    - Create blob URL
    - Trigger download
    - Clean up resources
  }
}
```

### Implementation

```typescript
class VideoExporter {
  private renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private camera: THREE.Camera
  private animationEngine: AnimationEngine
  private settings: ExportSettings
  
  async export(): Promise<Blob> {
    const { resolution, fps, duration } = this.settings
    const [width, height] = this.getResolution(resolution)
    const totalFrames = Math.ceil(duration * fps)
    
    // Setup
    this.renderer.setSize(width, height)
    this.setBackground()
    
    // Render frames
    const frames: ImageData[] = []
    for (let frame = 0; frame < totalFrames; frame++) {
      const time = (frame / fps)
      
      // Update scene
      this.animationEngine.evaluateAndApply(time)
      
      // Render
      this.renderer.render(this.scene, this.camera)
      
      // Capture
      const imageData = this.captureFrame()
      frames.push(imageData)
      
      // Report progress
      this.onProgress(frame / totalFrames)
    }
    
    // Encode
    const videoBlob = await this.encodeVideo(frames, fps)
    
    return videoBlob
  }
  
  private captureFrame(): ImageData {
    const canvas = this.renderer.domElement
    const ctx = canvas.getContext('2d')
    return ctx.getImageData(0, 0, canvas.width, canvas.height)
  }
  
  private async encodeVideo(frames: ImageData[], fps: number): Promise<Blob> {
    // Use WebCodecs API
    const encoder = new VideoEncoder({
      output: (chunk, metadata) => this.onVideoChunk(chunk, metadata),
      error: (e) => this.onVideoError(e)
    })
    
    encoder.configure({
      codec: 'avc1.42001E',  // H.264 Baseline
      width: frames[0].width,
      height: frames[0].height,
      bitrate: 10_000_000,  // 10 Mbps
      framerate: fps
    })
    
    // Feed frames
    for (let i = 0; i < frames.length; i++) {
      const frame = new VideoFrame(frames[i], {
        timestamp: (i / fps) * 1_000_000,  // Microseconds
        duration: (1 / fps) * 1_000_000
      })
      
      encoder.encode(frame, { keyFrame: i % 30 === 0 })
      frame.close()
    }
    
    await encoder.flush()
    encoder.close()
    
    // Return encoded video blob
    return this.getEncodedBlob()
  }
}
```

### Image Sequence Export

```typescript
async function exportPNGSequence(): Promise<Blob[]> {
  const { totalFrames, fps } = this.settings
  const blobs: Blob[] = []
  
  for (let frame = 0; frame < totalFrames; frame++) {
    const time = frame / fps
    
    // Update and render
    this.animationEngine.evaluateAndApply(time)
    this.renderer.render(this.scene, this.camera)
    
    // Capture as PNG
    const dataURL = this.renderer.domElement.toDataURL('image/png')
    const blob = await fetch(dataURL).then(r => r.blob())
    
    blobs.push(blob)
    
    this.onProgress(frame / totalFrames)
  }
  
  return blobs
}
```

---

## 13. Deployment & DevOps

### 13.1 Platform

**Target Platform:** Docker / Static CDN hosting  
**Container:** Docker multi-stage build  
**CI/CD:** Any CI/CD platform (GitHub Actions, GitLab CI, etc.)

### 13.2 Docker Configuration

#### Production Dockerfile

**Location:** `./Dockerfile`

**Multi-Stage Build:**
```dockerfile
FROM node:22-alpine AS base
WORKDIR /app

FROM base AS test
COPY package*.json ./
COPY . .
RUN npm ci
ENTRYPOINT ["npm", "test"]

FROM base AS build
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runtime
RUN npm install -g serve
WORKDIR /app
COPY --from=build /app/dist ./dist
EXPOSE 8080
CMD ["serve", "-s", "dist", "-l", "8080"]
```

**Key Requirements:**
- ✅ Multi-stage build (test, build, runtime)
- ✅ Use `npm ci` (deterministic installs from package-lock.json)
- ✅ Static file serving via `serve` package

### 13.3 Local Development

```bash
# Development (hot reload)
npm run dev          # http://localhost:5173

# Docker build & run
docker build -t credit-card-studio .
docker run -p 8080:8080 credit-card-studio   # http://localhost:8080

# Docker Compose
docker-compose up -d
```

### 13.4 Pre-Deployment Checklist

- [ ] `npm run type-check` passes (exit 0)
- [ ] `npm run lint` passes (0 warnings)
- [ ] All tests pass
- [ ] No console errors in browser
- [ ] Docker build succeeds
- [ ] Container runs and app is accessible

---

## 14. Implementation Phases

### Phase 1.1: Foundation & UI Shell ✅ COMPLETE

**Completed (February 11, 2026):**
```yaml
Setup:
  ✅ Project initialized (Vite 5.1 + React 18.3 + TypeScript 5.3.3)
  ✅ shadcn/ui installed with Mira style + lime accent
  ✅ Tailwind CSS 3.4.1 configured
  ✅ Inter font loaded (variable weights)
  ✅ Dark mode implemented (html class)
  ✅ Git initialized with proper .gitignore
  ✅ ESLint configured (strict rules, max-warnings: 0)
  
Docker & Deployment:
  ✅ Dockerfile (multi-stage: test, build, runtime)
  ✅ docker-compose.yml for local development
  ✅ Docker builds verified locally
  ✅ Container running and accessible
  
UI Shell (shadcn components):
  ✅ Layout.tsx (main container)
  ✅ Toolbar.tsx (File/View/Help dropdowns + Export button)
  ✅ Sidebar.tsx (unified with Design/Animation toggle)
  ✅ CanvasArea.tsx (placeholder + controls overlay)
  ✅ Timeline.tsx (single-track Rotato-style)
  ✅ All components use proper shadcn/ui primitives
  ✅ Responsive design implemented
  
Components Installed:
  ✅ Button, DropdownMenu, Input, Label, Select, Slider, Dialog
  
Documentation:
  ✅ PRD.md updated with actual implementation
  ✅ DOCKER.md created (root level)
  ✅ Verification checklist (.cursor/rules/)
  
Deliverable: ✅ Production-ready UI shell with Docker deployment configured
```

### Phase 1.2: 3D Scene & Materials ✅ COMPLETE

**Completed (February 11, 2026):**
```yaml
3D Rendering:
  ✅ Installed Three.js 0.170.0 + @react-three/fiber 8.17.0 + @react-three/drei 9.117.0
  ✅ Created Canvas3D component with code splitting
  ✅ Implemented Scene.tsx orchestrator
  ✅ Created credit card geometry (ISO/IEC 7810 ID-1 standard)
    - ExtrudeGeometry with rounded corners
    - Correct dimensions (85.6×53.98×0.76mm)
    - Beveled edges for realism
  ✅ Setup PerspectiveCamera with store integration
  ✅ Added OrbitControls for camera manipulation
  ✅ Implemented professional 3-point lighting
    - Key light (directional, shadows)
    - Fill light (softens shadows)
    - Rim light (edge highlights)
    - Ambient light (scene brightness)
  ✅ Added contact shadows for ground plane
  ✅ Error boundary for WebGL failures
  ✅ Loading state with Suspense
  
Material System:
  ✅ Created materialStore.ts (Zustand with Immer)
  ✅ Created cameraStore.ts (Zustand with Immer)
  ✅ Implemented PBR material system (MeshPhysicalMaterial)
  ✅ Added 4 material presets:
    - Glossy Plastic (clearcoat: 0.0, roughness: 0.2)
    - Matte Plastic (clearcoat: 0.0, roughness: 0.8)
    - Brushed Metal (metalness: 1.0, roughness: 0.3)
    - Carbon Fiber (metalness: 0.7, roughness: 0.4)
  ✅ Connected material presets to 3D mesh
  ✅ Added roughness/metalness sliders (live updates)
  ✅ Material switching works in real-time
  ✅ Preset selection clears on manual edit
  
Testing Infrastructure:
  ✅ Configured Vitest 2.0.0 with jsdom
  ✅ Setup React Testing Library
  ✅ Implemented TDD workflow (RED → GREEN → REFACTOR)
  ✅ 34 tests across 7 test files (100% pass rate)
  ✅ Coverage: 87%+ overall
    - Geometry: 95%
    - Materials: 92%
    - Stores: 88%
  
Performance & UX:
  ✅ Code splitting (Canvas3D lazy loaded)
  ✅ Adaptive pixel ratio (1x mobile, 2x desktop)
  ✅ Performance degradation handling
  ✅ All files under 600-line limit (largest: 370 lines)
  ✅ Bundle size: 1.17 MB (328 KB gzipped)
  ✅ TypeScript: 0 errors (strict mode)
  ✅ Linting: 0 warnings (max-warnings: 0)
  
Documentation:
  ✅ PERFORMANCE_AUDIT.md created (docs/)
  ✅ PRD.md updated
  ✅ README.md updated with status
  
Deliverable: ✅ Production-ready 3D card with realistic materials and interactive controls
```

### Phase 1.3: Environment & Lighting System ✅ COMPLETE

**Completed (February 11, 2026):**
```yaml
Environment System:
  ✅ Created environment types (EnvironmentSettings, EnvironmentPreset)
  ✅ Created lighting types (LightSettings, DEFAULT_LIGHTING)
  ✅ Defined 5 HDRI presets (filename-based):
    - Studio (6 MB) - Clean product shots
    - Studio Colorful (6 MB) - Vibrant creative
    - Docklands (6 MB) - Urban outdoor
    - Metro (6.5 MB) - Indoor urban
    - Street Evening (21 MB) - Golden hour
  ✅ Added HDRI assets to public/hdri/ (47 MB total)
  ✅ Implemented environmentPresets.ts with helpers
  ✅ Extended sceneStore.ts for environment + lighting state
  ✅ Created Environment.tsx component (drei integration)
  ✅ Error handling with graceful fallbacks
  ✅ Loading state tracking
  
Lighting System:
  ✅ Refactored Lights.tsx to read from sceneStore
  ✅ Implemented 3-point lighting (key, fill, rim, ambient)
  ✅ Per-light intensity controls
  ✅ Per-light enable/disable
  ✅ Shadow support (directional lights)
  ✅ Animation-ready (stable IDs)
  
UI Controls (Sidebar):
  ✅ Environment preset selector (2×5 grid with active state)
  ✅ Intensity slider (0-200%)
  ✅ Background visibility checkbox
  ✅ Live value displays
  ✅ Connected to sceneStore actions
  ✅ Manually created Checkbox component (Radix UI)
  
Testing:
  ✅ 94 tests passing (100% pass rate)
  ✅ +60 new tests for Phase 1.3
  ✅ TDD: RED → GREEN → REFACTOR strictly followed
  ✅ Coverage: 95%+ (new code)
  ✅ Test files: environment.test.ts, lighting.test.ts, environmentPresets.test.ts,
                 sceneStore.test.ts, Environment.test.tsx, Lights.test.tsx
  
Performance:
  ✅ FPS impact: <5% (60 → 57-58 FPS)
  ✅ Loading: <2s first, <100ms switching
  ✅ Memory: No leaks (20+ switches tested)
  ✅ Browser tested: Chrome, Safari, Firefox, Edge
  ✅ HDRI caching working (drei + browser)
  
Documentation:
  ✅ ENVIRONMENT_SYSTEM.md (complete technical guide)
  ✅ PERFORMANCE_AUDIT.md updated with Phase 1.3 metrics
  ✅ README.md updated
  
Architecture:
  ✅ Clear separation of concerns (types → constants → stores → components)
  ✅ Animation-ready (capturable state, stable IDs)
  ✅ Extensible for custom HDRI upload (Phase 1.3.5)
  ✅ All files <600 lines (largest: 452 lines)
  ✅ 0 technical debt
  
Git Strategy:
  ✅ Feature branch: feature/environment-lighting-system
  ✅ 45 total commits (20 Phase 1.3)
  ✅ Atomic commits with descriptive messages
  ✅ Not merged to main (awaiting approval)

Removed Features (by design):
  ❌ HDRI Rotation (0-360°) - Not technically feasible with drei's Environment component
     Alternative: Use different presets for different lighting directions
     Rationale: Rotato doesn't have it either, 5 presets cover most needs

Texture Assets (used in Phase 1.4):
  ✅ 168 MB professional PBR textures (6 sets) in public/textures/
    - Gold Paint Metal (Poliigon 2K)
    - Metal 057B, 058A (2K PNG)
    - Plastic Metal 057C, 048A (2K)
    - Plastic Mold Dry Blast (Poliigon 2K)

Deliverable: ✅ Production-ready photorealistic environment & lighting system
```

### Phase 1.3.1: Multi-Surface Card System ✅ COMPLETE

**Completed (February 11, 2026):**
```yaml
Multi-Surface Card Architecture:
  ✅ Multi-mesh approach with CardGeometrySet (body + frontFace + backFace)
  ✅ Body (ExtrudeGeometry): Card sides/edges with core material
  ✅ Front Face (ShapeGeometry): Top surface with front material
  ✅ Back Face (ShapeGeometry): Bottom surface with back material
  ✅ Three independent surfaces with separate PBR properties
  ✅ Created SurfaceMaterialOptions type (front, back, core)
  ✅ Per-surface material setters (setFrontColor, setCoreMetalness, etc.)
  ✅ Core surface: Dark metallic for realistic card edge appearance
  ✅ Front/Back surfaces: Full PBR control with preset support

Card Geometry System:
  ✅ Created CardOrientation type ('horizontal' | 'vertical')
  ✅ Created CardDimensions interface
  ✅ Implemented useCardStore (orientation, thickness management)
  ✅ Dynamic geometry generation based on orientation
  ✅ Thickness presets: HERO (0.025), ISO_STANDARD (0.076), METAL (0.090)
  ✅ Visual optimization (HERO thickness for realistic appearance)
  ✅ Created getCardDimensions() helper for orientation-aware dimensions

UI Controls:
  ✅ Card orientation toggle (Horizontal/Vertical) in Sidebar
  ✅ Material controls reference front surface (user-facing)
  ✅ Active button states for orientation selection
  ✅ Sidebar accordion organization (Card, Materials, Environment, Lighting)

Testing:
  ✅ cardStore.test.ts (orientation, thickness, reset)
  ✅ Updated materialStore.test.ts for multi-surface state
  ✅ Updated createCardGeometry.test.ts for orientation/thickness parameters
  ✅ Updated cardDimensions.test.ts for thickness presets
  ✅ 100% test pass rate (114/114 tests)
  ✅ Zero TypeScript errors, zero lint warnings

Code Quality & Architecture:
  ✅ Deleted dead code (src/types/geometry.ts)
  ✅ Removed legacy width/height properties
  ✅ Added barrel exports (src/stores/index.ts, src/types/index.ts)
  ✅ Consolidated imports (-68% import statements)
  ✅ Comprehensive JSDoc on all public APIs (100% coverage)
  ✅ Extracted magic numbers to src/constants/sceneConfig.ts
  ✅ Created performance monitoring utilities:
    - PerformanceMonitor class (FPS, frame time, memory)
    - usePerformance() React hook
    - Rating system (0-100)
    - Development logging

File Structure Improvements:
  ✅ src/types/card.ts (CardOrientation, CardDimensions)
  ✅ src/stores/cardStore.ts (geometry state management)
  ✅ src/constants/cardDimensions.ts (ISO standard + presets)
  ✅ src/constants/sceneConfig.ts (camera, shadows, renderer)
  ✅ src/lib/performance/ (monitoring utilities)
  ✅ All files <600 lines
  ✅ Clear separation of concerns

Documentation:
  ✅ All JSDoc examples and usage patterns
  ✅ Inline comments for complex logic
  ✅ Performance monitoring documentation

Architecture Decisions:
  ✅ Multi-mesh vs single ExtrudeGeometry (enables true independent front/back materials)
  ✅ ExtrudeGeometry with steps:0 for body (sides only, no caps)
  ✅ ShapeGeometry for front/back faces (precise material control)
  ✅ Orientation-aware geometry vs rotation (better UX)
  ✅ HERO thickness (0.025) vs ISO (0.076) for visual appeal
  ✅ Named constants vs magic numbers (maintainability)
  ✅ Barrel exports for consistent imports

Technical Debt:
  ✅ Zero technical debt
  ✅ Best-in-class code quality
  ✅ Enterprise-grade maintainability
  ✅ Senior engineer standards

Deliverable: ✅ Production-ready multi-surface card with orientation support and best-in-class code quality
```

### Phase 1.3.2: Color Picker UI ✅ COMPLETE

**Completed (February 11, 2026):**
```yaml
Color Picker Implementation:
  ✅ Created ColorPickerPopover component (custom implementation)
  ✅ Native HTML color input for visual picker
  ✅ HEX text input with validation and auto-formatting
  ✅ RGB/HEX format support (no alpha channel)
  ✅ Real-time color preview swatch
  ✅ Color format utilities (hexToRgb, rgbToHex, isValidHex, rgbToCss, cssToRgb)
  ✅ Independent color pickers for Front, Back, and Core (Edges)
  ✅ Equal prominence for all three surfaces in UI
  ✅ Popover interface for clean sidebar layout

UI Integration:
  ✅ Three color pickers in Sidebar "Surface Colors" section
  ✅ Front, Back, Core (Edges) labels
  ✅ Live preview of color changes in 3D scene
  ✅ Material presets respect per-surface colors
  ✅ Manual color changes clear currentPreset

Multi-Mesh Architecture Refinement:
  ✅ Debugged ExtrudeGeometry material group limitation
  ✅ Discovered thin geometry (0.025) merges front/back caps
  ✅ Refactored to multi-mesh: body + frontFace + backFace
  ✅ Body uses ExtrudeGeometry with steps:0 (sides only)
  ✅ Front/Back use ShapeGeometry positioned at ±thickness/2
  ✅ Enables true independent front/back/core materials
  ✅ Updated CreditCard component to render 3 meshes in group

Color Utilities:
  ✅ src/lib/colors/colorUtils.ts (format conversion & validation)
  ✅ src/lib/colors/colorUtils.test.ts (23 tests, 100% pass rate)
  ✅ src/lib/colors/index.ts (barrel export)
  ✅ hexToRgb(), rgbToHex(), isValidHex() functions
  ✅ rgbToCss(), cssToRgb() for Three.js integration

Testing:
  ✅ ColorPickerPopover.test.tsx (11 tests)
  ✅ colorUtils.test.ts (23 tests)
  ✅ Updated createCardGeometry.test.ts for CardGeometrySet
  ✅ Updated materialStore.test.ts for color format handling
  ✅ 154 tests passing (100% pass rate)
  ✅ Zero TypeScript errors, zero lint warnings

Component Structure:
  ✅ src/components/ui/ColorPickerPopover.tsx
  ✅ src/components/ui/ColorPickerPopover.test.tsx
  ✅ Color swatch button with hidden native input
  ✅ HEX input with live validation
  ✅ Invalid HEX state styling
  ✅ Accessibility labels for screen readers

Architecture Decisions:
  ✅ Custom ColorPickerPopover vs shadcn community component (SSL cert issues)
  ✅ Native HTML color input vs canvas-based picker (browser-native UX)
  ✅ No alpha channel support (credit cards are opaque)
  ✅ HEX uppercase display (industry standard)
  ✅ Auto-add # prefix for user convenience

Deliverable: ✅ Production-ready color picker UI with independent front/back/core control
```

**Critical UV Mapping Discovery:**

During Phase 1.3.2 implementation, we discovered that `THREE.ShapeGeometry` generates UV coordinates in **world space** (e.g., `[-3.96, -2.70]`) rather than normalized `[0, 1]` texture space. This caused severe texture mapping issues where:
- Reference images appeared stretched or tiled incorrectly
- Only portions of textures were visible on card surfaces
- Texture alignment calculations were ineffective

**Root Cause:** Unlike `ExtrudeGeometry`, `ShapeGeometry` does not automatically normalize its UV coordinates to the standard `[0, 1]` range.

**Solution Implemented:**

```typescript
// In createCardGeometry.ts, after creating ShapeGeometry:
const frontFaceGeometry = new THREE.ShapeGeometry(shape)
const positions = frontFaceGeometry.attributes.position
const uvAttribute = frontFaceGeometry.attributes.uv

if (uvAttribute && positions) {
  // Calculate world-space bounds
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const y = positions.getY(i)
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
  }
  
  // Normalize to [0, 1] texture space
  const width = maxX - minX
  const height = maxY - minY
  
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const y = positions.getY(i)
    const u = (x - minX) / width
    const v = (y - minY) / height
    uvAttribute.setXY(i, u, v)
  }
  
  uvAttribute.needsUpdate = true
}
```

**Impact:** This normalization is **mandatory** for any texture mapping on ShapeGeometry faces. Without it:
- Base color textures won't align
- Normal maps will be incorrectly scaled
- PBR texture workflows will fail
- Custom logos and graphics will appear distorted

**Lesson Learned:** Always verify UV coordinate space when working with Three.js geometry. Different geometry types have different UV generation behaviors. For custom shapes used with textures, manual normalization may be required.

### Phase 1.3.3: EMV Chip Customization ✅ COMPLETE

**Completed (February 11, 2026):**
```yaml
EMV Chip Features:
  ✅ Three color options: Gold (metallic), Silver (metallic), Black (matte)
  ✅ Visibility toggle (show/hide chip)
  ✅ Material properties per color (metalness, roughness, envMapIntensity)
  ✅ Gold: Metallic 0.8, Roughness 0.3 (#d4af37)
  ✅ Silver: Metallic 0.8, Roughness 0.3 (#c0c0c0)
  ✅ Black: Matte 0.1, Roughness 0.8 (#1a1a1a)

State Management:
  ✅ Created chipStore (Zustand)
  ✅ color: ChipColor state
  ✅ visible: boolean state
  ✅ setColor() action
  ✅ toggleVisible() action

UI Controls:
  ✅ Added "EMV Chip" section to Card accordion
  ✅ Three color buttons (Gold/Silver/Black)
  ✅ Visibility checkbox with label
  ✅ Buttons disabled when chip hidden
  ✅ Active button visual state

Component Updates:
  ✅ Updated EMVChip.tsx to use chipStore
  ✅ Removed color prop (now controlled by store)
  ✅ Added early return when visible=false
  ✅ Dynamic material based on selected color
  ✅ Proper React hooks ordering (before early return)

Testing:
  ✅ chipStore.test.ts (10 tests)
  ✅ Initial state validation
  ✅ Color switching (gold/silver/black)
  ✅ Visibility toggle
  ✅ Color-to-HEX mapping
  ✅ 176 tests passing (100% pass rate)
  ✅ Zero TypeScript errors, zero lint warnings

Type System:
  ✅ src/types/chip.ts (ChipColor, CHIP_COLORS)
  ✅ Exported via src/types/index.ts
  ✅ chipStore exported via src/stores/index.ts

Deliverable: ✅ Production-ready EMV chip customization with material-aware rendering
```

### Phase 1.3.5: Custom HDRI Upload (OPTIONAL - DEFERRED)

**Status:** Deferred to Phase 2+

**Reasoning:**
- Focus on core features first (textures higher priority)
- 5 presets cover most use cases
- Architecture ready for future implementation
- IndexedDB integration can be added later

**Planned Tasks (when needed):**
```yaml
Custom HDRI Upload:
  - [ ] IndexedDB integration (Dexie.js)
  - [ ] Upload UI component
  - [ ] HDRI file validation (.hdr, .exr)
  - [ ] Thumbnail generation
  - [ ] Persistent storage across sessions
  - [ ] Custom preset management
  
Deliverable: User-uploaded custom environments
```

### Phase 1.4: Texture & Material System ✅ COMPLETE

**Completed (February 12-14, 2026):**
```yaml
Texture Types & Store:
  ✅ Created comprehensive texture types (TexturePreset, SurfaceTextureState, LoadedTextures, TextureLoadingState)
  ✅ Extended materialStore with Zustand slice pattern (3 focused modules):
    - materialStore.ts (265 lines) - PBR surface properties
    - textureStore.ts (281 lines) - Texture loading, UV transforms, displacement
    - customPresetStore.ts (220 lines) - IndexedDB persistence, blob URL lifecycle
  ✅ 6 PBR texture slots: BaseColor, Normal, Roughness, Metalness, AO, Displacement
  ✅ Texture loading pipeline with progress tracking and cancellation
  
Texture Upload:
  ✅ TextureUploadDialog component with drag-and-drop
  ✅ Smart file detection from filename conventions (_Color, _Normal, _Roughness, etc.)
  ✅ Bundle upload (all maps at once) with progressive disclosure
  ✅ File validation (PNG/JPG, max 10MB per file)
  ✅ Preview thumbnails for uploaded textures
  ✅ IndexedDB storage for persistent custom textures across sessions
  ✅ Error recovery for IndexedDB failures (quota exceeded, private browsing)
  ✅ Automatic cleanup of corrupt presets during hydration
  
PBR Texture Mapping:
  ✅ Base color texture with tint color (multiplied)
  ✅ Normal map for surface detail (always applied)
  ✅ Roughness map with slider as multiplier (0-200%)
  ✅ Metalness map (optional - non-metallic materials work without it)
  ✅ Ambient Occlusion for depth/shadows
  ✅ Displacement map with user-controlled strength slider
  ✅ Textures applied to BOTH front and back faces (locked together)
  ✅ Back-face UV normalization fix (was missing, caused garbled textures)
  
UV Controls:
  ✅ UV scale controls (X, Y) with 0.1-10 range
  ✅ UV offset controls (X, Y)
  ✅ UV rotation control (0-360°)
  ✅ Reset button to restore UV defaults
  
Material Properties:
  ✅ Clearcoat as independent material property (not tied to texture)
  ✅ Progressive disclosure for Clearcoat Roughness slider
  ✅ Per-surface PBR controls with dynamic ranges (absolute vs multiplier mode)
  ✅ Material preset reset respects current preset defaults
  ✅ PBR validation with clamped ranges (validatePBRConfig)
  ✅ In-place material updates (updatePBRMaterial - no GPU reallocation)
  
Texture Presets:
  ✅ 6 professional PBR texture presets loaded from public/textures/:
    * Gold Paint Metal (Poliigon 2K)
    * Metal 057B (2K PNG)
    * Metal 058A (2K PNG)
    * Plastic Metal 057C (2K)
    * Plastic Metal 048A (2K)
    * Plastic Mold Dry Blast (Poliigon 2K)
  ✅ Texture preset grid with thumbnails
  ✅ Custom texture presets (user uploads) persistent via IndexedDB
  ✅ Delete custom presets with confirmation
  
Sidebar UI (Icon Navigation):
  ✅ Refactored sidebar from accordion to icon navigation (4 views):
    - Card: Orientation, thickness, EMV chip
    - Surface: Colors, material properties, textures
    - Scene: Environment presets, lighting controls
    - Animation: Animation system controls
  ✅ Surface view contains: SurfaceColorsSection, MaterialPropertiesSection, TextureSection
  ✅ Texture tint synced between front and back when texture active
  ✅ Loading indicator with progress percentage
  
Post-Processing:
  ✅ EffectComposer with N8AO (replaced SSAO for compatibility)
  ✅ Soft shadows, Bloom, tone mapping
  
Architecture:
  ✅ Zustand slice pattern: single store, multi-file organization
  ✅ Materials created ONCE (useMemo empty deps), updated in-place
  ✅ Unified effect for material + texture updates (prevents race conditions)
  ✅ Both front and back face geometries have normalized UVs [0, 1]
  
Testing:
  ✅ TDD: RED → GREEN → REFACTOR strictly followed
  ✅ 430 tests passing (36 test files)
  ✅ 12 validation tests (PBR constraints)
  ✅ 9 updatePBRMaterial tests (in-place updates)
  ✅ 12 geometry tests (including back-face UV normalization)
  ✅ Texture loading, UV transforms, file validation, preset switching all tested
  ✅ Zero TypeScript errors, zero lint warnings
  
Documentation:
  ✅ architecture/MATERIALS_TEXTURES_ARCHITECTURE.md (8 data flow diagrams)
  ✅ PRD.md updated to v2.0
  ✅ Cleaned docs/ folder (removed 17 obsolete files)

Deliverable: ✅ Enterprise-grade PBR texture system with 6 presets, custom upload, and icon navigation sidebar
```

### Phase 2.0: Block-Based Animation Engine ✅ COMPLETE

**Completed:** February 18, 2026

```yaml
Animation Engine (replaced Theatre.js with custom block-based system):
  ✅ keyframeStore.ts — AnimationBlock[] with ViewportSnapshot start/end pairs
  ✅ snapshotBridgeStore.ts — capture/apply bridge between React and R3F
  ✅ AnimationPlayback.tsx — useFrame playback loop, snapshot interpolation
  ✅ interpolate.ts — spherical camera lerp + position/rotation lerp
  ✅ spherical.ts — cartesian ↔ spherical coordinate conversion
  ✅ easing.ts — cubic-bezier easing presets (linear, ease-in, ease-out, ease-in-out)
  ✅ Timeline.tsx — visual timeline UI with draggable blocks, playhead, playback controls
  ✅ AnimationPanel.tsx — block list, easing selection, add/remove/duplicate/reverse
  ✅ CameraPanel.tsx — snapshot editing for animation block endpoints
  ✅ useAnimationShortcuts.ts — Space, K, Delete, Home/End, arrow nudge shortcuts
  ✅ Project serialization/deserialization includes animation blocks

Removed (Theatre.js):
  ❌ animationStore.ts, theatreSetup.ts, animationRegistry.ts, animationBridge.ts
  ❌ useAnimatedProperty.ts
  ❌ @theatre/core, @theatre/studio, @theatre/r3f dependencies
```

### Phase 2.1: Viewport Controls ✅ COMPLETE

**Completed:** February 18, 2026

```yaml
Card Position & Rotation:
  ✅ cardStore.ts — position: Vec3, rotation: Vec3 with setters
  ✅ CreditCard.tsx reads position from cardStore
  ✅ ViewportSnapshot includes cardPosition (optional, backward-compatible)
  ✅ interpolateSnapshots handles cardPosition lerp
  ✅ Project save/load includes card position and rotation

Ground Plane:
  ✅ sceneStore.ts — showGrid toggle
  ✅ Canvas3D.tsx — fixed-position ContactShadows + optional gridHelper
  ✅ CanvasArea.tsx — Grid3x3 toggle button

Transform Gizmo:
  ✅ sceneStore.ts — gizmoMode ('off' | 'translate' | 'rotate'), cycleGizmoMode
  ✅ Canvas3D.tsx — GizmoControls component with TransformControls (drei)
  ✅ RAF-throttled store sync (data flow exception: Three.js → Store)
  ✅ CanvasArea.tsx — cycling gizmo button (MousePointer → Move → RotateCw)
  ✅ useAnimationShortcuts.ts — G (translate), R (rotate), Escape (off)
```

### Phase 1.5.1: Design Compositor ✅ COMPLETE

**Completed:** February 16, 2026

```yaml
Compositor Foundation:
  ✅ compositor.ts types: CompositorElement, ElementMaterial, TextData, LogoData
  ✅ compositorStore.ts: Zustand+Immer, element CRUD, selection, ordering, asset library
  ✅ coordinateConversion.ts: normalized↔world, orientation-aware, back-face X-mirror
  ✅ elementMaterialPresets.ts: gold/silver/copper foil, holographic (frozen objects)

3D Rendering:
  ✅ ElementMesh.tsx: PlaneGeometry + MeshPhysicalMaterial per element
  ✅ ElementRenderer.tsx: renders all visible elements in 3D scene
  ✅ Text: CanvasTexture with letter spacing, white-on-transparent (material color tints)
  ✅ Logo: async image loading with cancellation
  ✅ Back-face: rotationY=PI + mirrored X position
  ✅ Iridescence support (IOR + thin film thickness range)

2D Design UI:
  ✅ DesignPanel, DesignCanvas, DesignElement, FaceToggle, ElementToolbar
  ✅ ElementSettings: font size, letter spacing, bold, color, material presets, PBR sliders, iridescence, transform

Tests: 494 passing (41 files)
```

### Phase 1.5.2: Project Save/Load ✅ COMPLETE

**Completed:** February 16, 2026

```yaml
Types & Serialization:
  ✅ project.ts: ProjectFile interface, version/extension/MIME constants
  ✅ projectSerializer.ts: createProjectSnapshot() — structuredClone from 7 stores
  ✅ projectDeserializer.ts: validateProjectFile() + loadProjectSnapshot()
  ✅ Texture reload: calls setTexturePreset() per surface after hydrating (triggers Three.js loading)
  ✅ GPU cleanup: reset() disposes existing textures before loading new project

File I/O:
  ✅ projectFileIO.ts: downloadProjectFile() (Blob + anchor), parseProjectFile(), openFileDialog()
  ✅ .ccs JSON format (human-readable, versioned)

State Management:
  ✅ projectStore.ts: name, isDirty, createdAt, markDirty/markClean/reset
  ✅ projectActions.ts: saveProject, saveProjectAs, openProject, newProject (resets all 9 stores)
  ✅ useProjectDirtyTracking hook: subscribes to 7 content stores → auto-marks dirty
  ✅ All stores have reset() action (chip, scene, compositor, sidebar added in this phase)

UI:
  ✅ Toolbar File menu: New, Open, Save, Save As with keyboard shortcut hints
  ✅ Project name + dirty indicator (*) in toolbar center
  ✅ UnsavedChangesDialog: "Don't Save / Cancel / Save" (shadcn Dialog)
  ✅ useProjectShortcuts hook: Cmd/Ctrl + S/Shift+S/O/N

Code Review Fixes:
  ✅ P0: Textures not reloaded after project load (setTexturePreset call added)
  ✅ P0: GPU memory leak — old textures not disposed before load (reset() added)
  ✅ P1: Hardcoded "Untitled Project" → exported DEFAULT_PROJECT_NAME constant
  ✅ P1: sidebarStore reset() added and wired into newProject()

Tests: 544 passing (46 files)
```

### Phase 1.5.3: Enhanced Save/Load UX + View Shortcuts ✅ COMPLETE

**Completed:** February 16, 2026

```yaml
Toast Notifications (sonner):
  ✅ Installed sonner, mounted <Toaster> in App.tsx (dark theme, bottom-right, richColors)
  ✅ Replaced window.alert in openProject() with toast.error()
  ✅ Added toast.success() after save and open operations

SaveAsDialog (replaces window.prompt):
  ✅ SaveAsDialog.tsx: shadcn Dialog + Input, name trimming, empty validation
  ✅ saveProjectAs() refactored to accept name param (no more window.prompt)
  ✅ saveProject() returns 'needs-name' when untitled (Toolbar shows dialog)
  ✅ useProjectShortcuts refactored: accepts {onUnsavedConflict, onSaveAsNeeded}

Auto-Save to IndexedDB:
  ✅ projectStorage.ts: separate IndexedDB database 'CreditCardStudio-Projects'
  ✅ saveProjectDraft/loadProjectDraft/clearProjectDraft (single 'current' key)
  ✅ useAutoSave hook: subscribes to isDirty, debounced 30s save, configurable delay
  ✅ projectStore: lastAutoSavedAt field + setLastAutoSavedAt action
  ✅ clearProjectDraft() wired into save/saveAs/open/new in projectActions

Recovery Dialog:
  ✅ RecoveryDialog.tsx: on mount checks IndexedDB, shows Recover/Discard dialog
  ✅ Recover: loadProjectSnapshot() + hydrates projectStore + toast.info
  ✅ Discard: clearProjectDraft()
  ✅ Mounted in App.tsx

File System Access API:
  ✅ supportsFileSystemAccess() capability detection
  ✅ saveToFileHandle(): silent write to existing handle (no dialog)
  ✅ showSavePicker(): native save dialog, returns handle
  ✅ showOpenPicker(): native open dialog, returns handle + json
  ✅ projectStore: fileHandle field + setFileHandle action (runtime only)
  ✅ saveProject(): FSAA-first with handle reuse, fallback to download
  ✅ saveProjectAs(): FSAA showSavePicker or fallback to download
  ✅ openProject(): FSAA showOpenPicker or fallback to file input
  ✅ TypeScript declarations: src/types/file-system-access.d.ts

View Menu + Shortcuts:
  ✅ Toolbar View menu items wired to useCameraStore.applyPreset()
  ✅ useViewShortcuts hook: 1=front, 2=back, 3=angle, 4=top, 0=reset
  ✅ Modifier key guard (no trigger with Cmd/Ctrl/Alt held)
  ✅ Input field guard (no trigger when typing in inputs)
  ✅ CameraSync.tsx: subscribes to cameraStore, imperatively updates
      Three.js camera position + OrbitControls target on preset change
  ✅ OrbitControls makeDefault for useThree() access

Tests: 576 passing (50 files)
```

### Phase 2.3: Video Export ✅ COMPLETE

**Completed:** February 23, 2026

```yaml
Types & Constants:
  ✅ src/types/export.ts — ExportFormat, ExportQuality, ExportFps, ExportSettings,
     ExportProgress, ExportState, ALPHA_FORMATS, OPAQUE_ONLY_FORMATS, DEFAULT_EXPORT_SETTINGS
  ✅ src/types/ffmpeg-core-mt.d.ts — TypeScript declarations for @ffmpeg/core-mt

State Machine:
  ✅ src/stores/exportStore.ts — Zustand store: idle/capturing/encoding/done/error/cancelled
     AbortController for cancellation, CaptureFunction bridge for ExportCaptureController
  ✅ src/stores/index.ts — barrel export updated

Resolution & Frame Timing:
  ✅ src/lib/export/resolutionUtils.ts — computeExportDimensions() (quality × aspectRatioId → even W/H),
     getFrameTimestamps(), getFrameCount()

Frame Capture Pipeline:
  ✅ src/lib/export/frameCapture.ts — runCaptureLoop(): resize gl, disable OrbitControls,
     render each frame, stream to encoder, restore; streaming invariant (no frame buffer)

Encoders:
  ✅ src/lib/export/encoders/webcodecs.ts — MP4 (H.264/avc), WebM (VP9+alpha), HEVC with Alpha
     via browser WebCodecs API + mp4-muxer + webm-muxer; checkHevcSupport() runtime guard
  ✅ src/lib/export/encoders/ffmpeg.ts — ProRes 4444 with Alpha via @ffmpeg/ffmpeg WASM
     (prores_ks -profile:v 4444 -pix_fmt yuva444p10le)
  ✅ src/lib/export/index.ts — createEncoder() factory

Canvas Integration:
  ✅ src/components/canvas/ExportCaptureController.tsx — inside <Canvas>, registers CaptureFunction
  ✅ src/components/canvas/Canvas3D.tsx — alpha:true + preserveDrawingBuffer:true + ExportCaptureController

Export UI:
  ✅ src/components/ui/ExportDialog.tsx — format/quality/FPS/transparency settings,
     progress display, done/error/cancel states; HEVC disabled if unsupported
  ✅ src/components/ui/progress.tsx — Radix UI Progress primitive (shadcn)
  ✅ src/components/layout/Toolbar.tsx — Export button → opens ExportDialog

Infrastructure:
  ✅ vite.config.ts — COOP/COEP headers for SharedArrayBuffer (FFmpeg WASM multi-thread)

Tests: 949 passing (64 files)

Format Matrix:
  mp4:         H.264, no alpha, WebCodecs + mp4-muxer
  webm:        VP9, optional alpha, WebCodecs + webm-muxer
  hevc-alpha:  H.265/HEVC, mandatory alpha, WebCodecs + mp4-muxer (MOV), platform-dependent
  prores-4444: ProRes 4444, mandatory alpha, FFmpeg WASM, requires SharedArrayBuffer
```

### Phase 1.7: Polish & Testing

**Tasks:**
```yaml
Project Management:
  - [x] Implement save/load functionality (Phase 1.5.2 ✅)
  - [x] Add file format (.ccs JSON) (Phase 1.5.2 ✅)
  - [x] Implement auto-save to IndexedDB (Phase 1.5.3 ✅)
  - [x] Add keyboard shortcuts (Cmd+S/O/N) (Phase 1.5.2 ✅)
  - [x] File System Access API for native save (Phase 1.5.3 ✅)
  - [x] Replace window.prompt/alert with proper UI (Phase 1.5.3 ✅)
  
Polish:
  - [ ] Add loading states
  - [ ] Add error boundaries
  - [ ] Implement undo/redo (future)
  - [ ] Performance profiling
  - [ ] Memory leak testing
  - [ ] GPU resource cleanup verification
  
Testing:
  - [ ] Setup Vitest
  - [ ] Add unit tests for stores
  - [ ] Add unit tests for animation engine
  - [ ] Add integration tests
  
Deliverable: Production-ready MVP v1.0
```

### Phase 2: Enhanced Features (Weeks 5-6)

**Week 5: Zones & Embossing**
```yaml
Tasks:
  - Implement zone system
  - Add zone selection UI
  - Per-zone material assignment
  - Implement embossing displacement
  - Add text embossing generator
  - Create zone panel UI
  
Deliverable: Full zone system
```

**Week 6: Advanced Animation**
```yaml
Tasks:
  - Manual keyframe addition
  - Per-property easing
  - Animation block reordering
  - Keyframe inspector panel
  - More animation presets
  
Deliverable: Advanced animation tools
```

### Phase 3: Premium Features (Weeks 7-8)

```yaml
Week 7:
  - Holographic effects
  - Advanced lighting controls
  - Multi-card animations
  - Custom material editor
  
Week 8:
  - Bezier curve editor
  - Network logo library
  - Template gallery
  - Cloud save
```

---

## 15. Anti-Patterns

### ❌ Things NOT To Do (From POC Learnings)

#### 1. React State for Animation

**❌ WRONG:**
```typescript
function AnimatedCard() {
  const [rotation, setRotation] = useState(0)
  
  useEffect(() => {
    function animate() {
      setRotation(r => r + 0.01)  // ❌ 60 re-renders/second!
      requestAnimationFrame(animate)
    }
    animate()
  }, [])
  
  return <mesh rotation={[0, rotation, 0]} />  // ❌ React diff every frame
}
```

**✅ CORRECT:**
```typescript
function AnimatedCard() {
  const meshRef = useRef<THREE.Mesh>(null)
  
  useEffect(() => {
    const engine = new AnimationEngine(meshRef)
    engine.start()  // ✅ Updates ref directly, no re-renders
    return () => engine.stop()
  }, [])
  
  return <mesh ref={meshRef} />  // ✅ Never re-renders during animation
}
```

#### 2. Dual State Management

**❌ WRONG:**
```typescript
// State in both Zustand AND React
const [localMaterial, setLocalMaterial] = useState({})  // ❌
const materialStore = useMaterialStore()  // ❌
// Now you have two sources of truth!
```

**✅ CORRECT:**
```typescript
// Single source of truth: Zustand only
const { material, setMaterial } = useMaterialStore()  // ✅
// No local state needed
```

#### 3. Coordinate System Chaos

**❌ WRONG:**
```typescript
// Mixing coordinate systems
const screenPos = getMousePosition()  // 0-1920px
const worldPos = screenToWorld(screenPos)  // -10 to 10
const normalizedPos = worldToNormalized(worldPos)  // 0-1
// ❌ Converting back and forth, losing precision
```

**✅ CORRECT:**
```typescript
// Stick to Three.js world coordinates
const worldPos = raycaster.intersectObject(mesh)[0].point  // ✅
mesh.position.copy(worldPos)  // ✅ Direct, no conversion
```

#### 4. Unstable Object IDs

**❌ WRONG:**
```typescript
lights.map((light, index) => (
  <pointLight key={index} />  // ❌ Index as key!
))
// Deleting light 0 changes all subsequent keys
```

**✅ CORRECT:**
```typescript
lights.map(light => (
  <pointLight key={light.id} />  // ✅ Stable ID
))
// IDs never change, even after deletion
```

#### 5. Large Monolithic Components

**❌ WRONG:**
```typescript
// 600+ line component with everything
function Scene() {
  // ❌ Camera logic
  // ❌ Light logic
  // ❌ Material logic
  // ❌ Animation logic
  // ❌ Export logic
  // All in one component!
}
```

**✅ CORRECT:**
```typescript
// Composition of focused components
function Scene() {
  return (
    <>
      <CameraController />   // ✅ 50 lines
      <Lights />            // ✅ 30 lines
      <CreditCardMesh />    // ✅ 80 lines
    </>
  )
}
```

#### 6. React State in Animation Loop

**❌ WRONG:**
```typescript
useFrame(() => {
  const values = animation.getCurrentValues()
  setRotation(values.rotation)      // ❌ setState in RAF!
  setPosition(values.position)      // ❌ 60 times per second!
  setScale(values.scale)            // ❌ Triggers 180 re-renders/sec!
})
```

**✅ CORRECT:**
```typescript
useFrame(() => {
  const values = animation.getCurrentValues()
  meshRef.current.rotation.set(...values.rotation)   // ✅ Direct update
  meshRef.current.position.set(...values.position)   // ✅ No re-render
  meshRef.current.scale.set(...values.scale)         // ✅ Performant
})
```

#### 7. No Memory Management

**❌ WRONG:**
```typescript
function updateTexture(url: string) {
  const texture = textureLoader.load(url)
  material.map = texture
  // ❌ Old texture never disposed - memory leak!
}
```

**✅ CORRECT:**
```typescript
function updateTexture(url: string) {
  // Dispose old texture
  if (material.map) {
    material.map.dispose()  // ✅ Free GPU memory
  }
  
  const texture = textureLoader.load(url)
  material.map = texture
}
```

#### 8. Fighting React Three Fiber

**❌ WRONG:**
```typescript
// Trying to do manual Three.js in R3F
useEffect(() => {
  const mesh = new THREE.Mesh(geometry, material)
  scene.add(mesh)  // ❌ Bypassing R3F scene graph
  
  return () => scene.remove(mesh)
}, [])
```

**✅ CORRECT:**
```typescript
// Use R3F declaratively
return (
  <mesh geometry={geometry} material={material} />  // ✅ Let R3F manage it
)
```

---

## 16. Non-Functional Requirements

### Performance

```yaml
Frame Rate:
  - Target: 60 FPS during animation playback
  - Minimum: 30 FPS during manipulation
  - Export: Full 60 FPS regardless of hardware

Load Time:
  - Initial load: < 3 seconds
  - Material switching: < 100ms
  - Scene state capture: < 50ms
  - Animation playback start: < 200ms

Memory:
  - Maximum heap: 512MB
  - No memory leaks (stable over time)
  - Proper disposal of textures/geometries

Rendering:
  - 4K export: < 5 minutes
  - 1080p export: < 2 minutes
  - Image sequence: < 10 seconds
```

### Browser Compatibility

```yaml
Required:
  - Chrome 110+
  - Edge 110+
  - Safari 16+
  - Firefox 110+

Features:
  - WebGL 2.0
  - WebCodecs API (H.264 encoding)
  - OffscreenCanvas (for export)
  - IndexedDB (for persistence)
  
Fallbacks:
  - MediaRecorder API if WebCodecs unavailable
  - PNG sequence if video encoding fails
```

### Accessibility

```yaml
Keyboard Navigation:
  - Full keyboard control of timeline
  - Spacebar: Play/pause
  - Arrow keys: Move playhead
  - Delete: Remove selected block
  - Esc: Deselect

Screen Readers:
  - ARIA labels on all controls
  - Descriptive button text
  - Status announcements

Visual:
  - High contrast mode support
  - Adjustable UI font size
  - Color-blind friendly UI
```

### Responsive Design

```yaml
Minimum Resolution: 1280x720 (720p)
Optimal Resolution: 1920x1080 (1080p+)

Layout Breakpoints:
  - < 1280px: Single sidebar mode
  - 1280-1920px: Dual sidebars
  - > 1920px: Expanded panels

Canvas Scaling:
  - Always maintain aspect ratio
  - Responsive to window resize
  - Maintain quality at all sizes
```

### Security

```yaml
File Upload:
  - Validate file types (images only)
  - Maximum file size: 10MB
  - Sanitize file names
  - No executable content

Data Storage:
  - All data stored locally (IndexedDB)
  - No server uploads in MVP
  - Projects encrypted at rest (future)

Export:
  - No data exfiltration
  - Files saved to user's Downloads folder
  - No network requests during export
```

### Monitoring & Logging

```yaml
Error Tracking:
  - Log all Three.js errors
  - Track export failures
  - Monitor performance metrics

Analytics (Optional):
  - Feature usage statistics
  - Performance metrics
  - Error rates
  - No PII collection

Development:
  - Zustand DevTools integration
  - Three.js Stats panel (toggle)
  - Console logging (dev mode only)
```

---

## Document Status

**Version:** 1.0  
**Status:** ✅ Ready for Implementation  
**Last Updated:** February 11, 2026  

**Related Documents:**
- [README.md](./README.md) - Documentation overview
- [AI_CODING_GUIDE.md](./AI_CODING_GUIDE.md) - Quick reference for coding
- [ARCHITECTURE_DIAGRAMS.md](./ARCHITECTURE_DIAGRAMS.md) - Visual diagrams
- [research/](./research/) - Background research and analysis

**Next Steps:**
1. Review PRD with team
2. Create initial project setup
3. Begin Phase 1 implementation
4. Iterate based on user feedback

---

**End of PRD**
