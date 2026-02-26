# Architecture Improvements for Credit Card Studio Web App
## Strategic Recommendations Based on POC Learnings & Rotato Analysis

**Date:** February 11, 2026  
**Context:** Building a web-based credit card design tool with animations  
**Goal:** Clean architecture from day 1, avoid POC mistakes  
**Reference:** Rotato's simplicity, but purpose-built for credit cards

---

## Executive Summary

The current `ROTATO_WEB_ARCHITECTURE.md` is comprehensive but **too generic and too ambitious** for your specific use case. It tries to replicate Rotato's full feature set (multiple device types, complex timeline editor, collaboration, etc.) when you need a **focused credit card design tool**.

### Key Recommendations:

1. **Simplify Scope** - Credit cards only, not phones/tablets/laptops
2. **Material-First** - Focus on realistic PBR materials and textures
3. **Simple Animation** - Preset-based animations, not full timeline editor initially
4. **Learn from POC** - Architecture patterns first, not "just start coding"
5. **Performance by Design** - Build with refs/engine pattern from day 1
6. **Purpose-Built UI** - Card-specific controls, not generic device editor

**Bottom Line:** The web architecture doc needs to be **60% smaller, 3x more focused**, with explicit "Don't Do This" sections based on your POC experience.

---

## Table of Contents

1. [Critical Issues with Current Architecture Doc](#1-critical-issues-with-current-architecture-doc)
2. [Lessons to Apply from POC](#2-lessons-to-apply-from-poc)
3. [What to Keep from Rotato](#3-what-to-keep-from-rotato)
4. [Scope Reduction Strategy](#4-scope-reduction-strategy)
5. [Architecture First Approach](#5-architecture-first-approach)
6. [Material System Deep Dive](#6-material-system-deep-dive)
7. [Simplified Animation System](#7-simplified-animation-system)
8. [Performance from Day 1](#8-performance-from-day-1)
9. [Credit Card-Specific Features](#9-credit-card-specific-features)
10. [UI Design Philosophy](#10-ui-design-philosophy)
11. [Revised Tech Stack](#11-revised-tech-stack)
12. [Revised Implementation Phases](#12-revised-implementation-phases)
13. [Anti-Patterns to Avoid](#13-anti-patterns-to-avoid)
14. [Architecture Decision Records](#14-architecture-decision-records)
15. [Revised Document Structure](#15-revised-document-structure)

---

## 1. Critical Issues with Current Architecture Doc

### Issue #1: Scope Creep in Architecture

**Problem:**
The architecture doc tries to build a full Rotato clone with:
- 50+ device models (phones, tablets, laptops, watches, desktops)
- Full timeline editor with bezier curves
- Real-time collaboration
- Figma/Sketch integration
- Server-side rendering farm
- Video export with FFmpeg
- Device mirroring/recording

**Reality Check:**
You need a credit card design tool, not a universal device mockup generator.

**Fix:**
Remove 70% of features. Focus on:
- **One geometry type:** Credit card (85.6mm × 53.9mm × 0.76mm)
- **Simple animations:** 5-8 preset animations (rotate, flip, reveal)
- **Material focus:** Advanced PBR materials and textures
- **Quick export:** High-res PNG/JPG for mockups

**Estimated Effort Reduction:** 12 months → 3 months for MVP

### Issue #2: Generic Device Library

**Current Doc Says:**
```typescript
interface DeviceLibrary {
  categories: {
    phones: DeviceModel[];
    tablets: DeviceModel[];
    laptops: DeviceModel[];
    // ...
  };
}
```

**For Your Use Case:**
```typescript
// You only need ONE model!
interface CreditCard {
  geometry: CardGeometry;  // Fixed dimensions
  materials: CardMaterials; // The real focus
  zones: CardZones;         // Front/back regions
}
```

**Recommendation:**
Replace entire "Device Library System" section with "Credit Card Geometry System" (1/10th the size).

### Issue #3: Over-Engineered Animation System

**Current Doc:**
- Full timeline editor (like After Effects)
- Bezier curve editor
- Multi-track system
- Keyframe manipulation
- Graph editor

**Your POC Experience:**
- Built complex timeline editor
- Users just wanted presets
- Complexity delayed shipping

**Rotato's Approach:**
- 11 preset animations
- Simple play button
- Works beautifully

**Recommendation:**
Start with **preset animations only**. Add timeline editor in Phase 3 if users actually need it.

### Issue #4: Missing "What NOT to Do" Sections

**Problem:**
The architecture doc doesn't reference your POC learnings. It could lead you to repeat the same mistakes.

**Fix:**
Add explicit sections:
- ❌ Don't Do This (Anti-patterns from POC)
- ✅ Do This Instead (Corrected patterns)
- 🎓 Lesson Learned (Why it matters)

**Example:**
```markdown
## ❌ Don't Use React State for Animation

**POC Mistake:**
Updated camera position in React state 60 times/second.

**Result:**
600+ re-renders/second, janky animation, battery drain.

**Correct Approach:**
Use refs and AnimationEngine from day 1.
```

### Issue #5: Technology Overkill

**Current Stack Includes:**
- PostgreSQL + Redis + S3
- Socket.io for collaboration
- Puppeteer render farm
- FFmpeg video encoding
- Stripe subscriptions
- Analytics + Sentry
- WebSocket real-time sync

**For Credit Card Tool:**
You need:
- IndexedDB (local storage)
- Optional: Cloud storage for projects
- That's it for MVP

**Recommendation:**
Remove 80% of backend infrastructure. Start with 100% client-side app (PWA).

### Issue #6: No Architecture Planning Phase

**Current Doc:**
Jumps straight into implementation without upfront planning.

**POC Lesson:**
> "Even for a POC, spend 1-2 hours sketching architecture before coding."

**Fix:**
Add "Phase 0: Architecture Week" before any coding:
- Day 1-2: Architecture design
- Day 3: Component sketches
- Day 4: State flow diagrams
- Day 5: Tech spike (prove critical parts)

---

## 2. Lessons to Apply from POC

### Lesson #1: Single State Management from Day 1

**POC Mistake:**
```
src/contexts/  ← React Context
src/stores/    ← Zustand
```
Mixed two systems, causing confusion and performance issues.

**Architecture Doc Should Say:**
```markdown
## State Management Decision: Zustand Only

**Chosen:** Zustand
**Rejected:** Context API, Redux, Jotai

**Rationale:**
- Lightweight (1KB)
- Selective subscriptions (performance)
- No provider boilerplate
- Built-in persistence
- Proven in POC after migration

**Rule:** 100% Zustand. Zero exceptions.
```

**Specific Implementation:**
```typescript
// Architecture doc should prescribe exact store structure
src/stores/
├── cardStore.ts        // Card geometry, zones, images
├── materialStore.ts    // Materials, textures, PBR settings
├── lightingStore.ts    // Light positions, intensities
├── cameraStore.ts      // Camera position, presets
├── animationStore.ts   // Animation state (preset name, progress)
└── uiStore.ts          // Panel visibility, selections

// NO Context providers allowed
```

### Lesson #2: Animation Engine First

**POC Journey:**
1. Built AnimationEngine class (correct)
2. Didn't use it (wrong)
3. Used React state instead (disaster)
4. Finally connected engine (fixed)

**Architecture Doc Should:**
Show the animation engine as **core architecture**, not an afterthought.

**Revised Architecture Diagram:**
```
┌─────────────────────────────────────────┐
│         React UI (Display Only)          │
│  - Panels, buttons, sliders             │
│  - Updates 15 FPS (throttled)           │
└───────────┬─────────────────────────────┘
            │ Actions only
            ▼
┌─────────────────────────────────────────┐
│      Zustand Stores (State Only)         │
│  - cardStore, materialStore, etc.       │
│  - No animation logic here!             │
└───────────┬─────────────────────────────┘
            │ Read state once per frame
            ▼
┌─────────────────────────────────────────┐
│   AnimationEngine (Core Performance)     │  ← This is the heart
│  - requestAnimationFrame loop           │
│  - Interpolation calculations           │
│  - Direct Three.js ref updates          │
│  - 60 FPS guaranteed                    │
└───────────┬─────────────────────────────┘
            │ Direct updates (no React)
            ▼
┌─────────────────────────────────────────┐
│       Three.js Scene (Pure 3D)           │
│  - Card mesh, lights, camera            │
│  - No knowledge of React/Zustand        │
└─────────────────────────────────────────┘
```

**Implementation Note:**
```typescript
// AnimationEngine.ts must be created on Day 1 of coding
// Not Day 30 after performance issues
```

### Lesson #3: Coordinate System Convention

**POC Problem:**
No convention → chaos → bugs

**Architecture Doc Must Include:**
```markdown
## Data Conventions (Non-Negotiable)

### Angles
- **Internal:** Radians (all stores, engine, calculations)
- **UI Only:** Degrees (convert at boundary)
- **Three.js:** Radians (matches internal)

### IDs
- **Format:** kebab-case (`'key-light'`, not `'KeyLight'`)
- **Stability:** Static strings, never timestamps
- **Scope:** Globally unique within project

### Coordinates
- **Units:** Meters (Three.js standard)
- **Credit Card:** Width = 0.0856m, Height = 0.0539m
- **Origin:** Card center at (0, 0, 0)

### Colors
- **Format:** Hex strings (`'#ff0000'`)
- **Storage:** Hex
- **Three.js:** new THREE.Color(hexString)
```

**Utilities Required:**
```typescript
// utils/angles.ts (created before any angle code)
export const degToRad = (deg: number) => deg * Math.PI / 180
export const radToDeg = (rad: number) => rad * 180 / Math.PI

// All angle inputs use these. No exceptions.
```

### Lesson #4: Component Size Limits

**POC Started With:**
- App.tsx: 2,362 lines
- CreditCard.tsx: 1,220 lines
- ZoneEditor.tsx: 1,506 lines

**Architecture Doc Should Mandate:**
```markdown
## Code Organization Rules

### File Size Limits
- **Maximum file size:** 300 lines
- **Maximum component size:** 200 lines
- **Maximum function size:** 50 lines

### When to Extract
- Component >200 lines → Split into sub-components
- File >300 lines → Extract utilities or sub-modules
- Function >50 lines → Break into smaller functions

### Enforcement
- Linter rule (ESLint max-lines)
- Pre-commit hook checks
- Code review requirement
```

### Lesson #5: TypeScript Strict Mode

**POC:**
TypeScript saved the refactoring by catching 47 issues across 23 files.

**Architecture Doc:**
```typescript
// tsconfig.json (non-negotiable settings)
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  }
}
```

### Lesson #6: Constants First

**POC:**
Magic numbers everywhere, then had to extract them during refactoring.

**Architecture Pattern:**
```typescript
// Create constants/ folder on Day 1, populate before coding features

// constants/card.ts
export const CARD = {
  WIDTH: 0.0856,      // 85.6mm (ISO/IEC 7810 ID-1)
  HEIGHT: 0.0539,     // 53.9mm
  THICKNESS: 0.00076, // 0.76mm
  CORNER_RADIUS: 0.00125, // 1.25mm
  
  // Zones
  EMV_CHIP: {
    WIDTH: 0.012,
    HEIGHT: 0.016,
    POSITION: { x: -0.02, y: 0.01 }
  },
  
  MAG_STRIP: {
    WIDTH: 0.0856,
    HEIGHT: 0.0127, // 12.7mm
    POSITION_Y: 0.01
  }
} as const
```

---

## 3. What to Keep from Rotato

### Keep #1: Simplicity First

**Rotato's UI:**
- Clean 3D viewport (80% of screen)
- Minimal controls (right sidebar)
- Timeline (bottom, collapsible)
- No clutter

**Your Architecture Should:**
```markdown
## UI Philosophy: Simplicity First

### Screen Layout
┌─────────────────────────────────────────┐
│  Top Bar (40px)                         │
│  Logo | File | Edit | View | Export    │
├───┬─────────────────────────────────┬───┤
│   │                                 │   │
│ L │    3D Viewport (primary)        │ R │
│ e │    Clean, minimal UI            │ i │
│ f │    Card rotates here            │ g │
│ t │                                 │ h │
│   │                                 │ t │
│ S │                                 │   │
│ i │                                 │ P │
│ d │                                 │ a │
│ e │                                 │ n │
│ b │                                 │ e │
│ a │                                 │ l │
│ r │                                 │   │
│   │                                 │   │
├───┴─────────────────────────────────┴───┤
│  Timeline (150px, collapsible)          │
│  [====■===============] 2.5s / 4.0s     │
└─────────────────────────────────────────┘

### Component Hierarchy
App
├── Toolbar (top)
├── Viewport (center - main focus)
│   └── Canvas3D
│       └── CreditCard
├── LeftSidebar (optional, materials)
├── RightPanel (properties)
└── Timeline (bottom)
```

### Keep #2: Preset-Based Workflow

**Rotato:**
- 11 animation presets
- Material presets
- Lighting presets
- Camera presets

**Users Love This Because:**
- Zero learning curve
- Fast results
- Professional output
- Can customize later

**Your Architecture:**
```typescript
// Presets are first-class citizens

// Animation presets (start with 5)
export const ANIMATION_PRESETS = {
  'rotate-360': {
    name: 'Rotate 360°',
    duration: 3,
    keyframes: {
      rotation: [
        { time: 0, value: 0 },
        { time: 3, value: Math.PI * 2 }
      ]
    }
  },
  'flip-front-back': {
    name: 'Flip Front/Back',
    duration: 2,
    keyframes: {
      rotation: [
        { time: 0, value: 0 },
        { time: 1, value: Math.PI }
      ]
    }
  },
  // ... 3 more
}

// Material presets (start with 10)
export const MATERIAL_PRESETS = {
  'plastic-matte': { metalness: 0.1, roughness: 0.8 },
  'plastic-glossy': { metalness: 0.2, roughness: 0.2 },
  'metal-brushed': { metalness: 0.9, roughness: 0.4 },
  'metal-polished': { metalness: 0.95, roughness: 0.1 },
  'carbon-fiber': { /* texture-based */ },
  // ... 5 more
}
```

### Keep #3: Direct Manipulation

**Rotato:**
- Drag to rotate camera
- Click object to select
- Drag sliders for properties
- Immediate visual feedback

**Architecture Requirement:**
```markdown
## Interaction Patterns

### Camera Control
- **OrbitControls:** Mouse drag rotates, scroll zooms
- **Presets:** Buttons for Front/Back/Top/Isometric
- **Smooth transitions:** GSAP animations between presets

### Object Selection
- **Click card:** Select for editing
- **Click zone:** Select zone (EMV chip, etc.)
- **Hover feedback:** Highlight on hover

### Property Changes
- **Sliders:** Metalness, roughness, etc.
- **Live updates:** Changes visible immediately
- **Debounced state:** Update store at 15 FPS, not 60 FPS
```

### Keep #4: High-Quality Rendering

**Rotato Uses:**
- PBR materials (Physical-Based Rendering)
- HDR environment maps
- Realistic shadows
- Post-processing (bloom, SSAO)

**Your Architecture:**
```markdown
## Rendering Quality Standards

### Materials
- **PBR workflow:** Metalness/Roughness model
- **Texture maps:** Base color, normal, metalness, roughness, AO
- **Resolution:** 2K textures (2048×2048)

### Lighting
- **Environment:** HDR environment maps
- **3-Point lighting:** Key, fill, rim
- **Shadows:** Soft shadows via PCFSoftShadowMap

### Post-Processing
- **Bloom:** Subtle glow on metallic surfaces
- **SSAO:** Ambient occlusion for depth
- **Color grading:** ACES Filmic tone mapping
```

### Keep #5: Export Focus

**Rotato:**
- One-click export
- High resolution (up to 4K)
- Transparent backgrounds
- Multiple formats

**Your Architecture:**
```markdown
## Export Capabilities (Phase 1)

### Image Export
- **Formats:** PNG (transparency), JPG
- **Resolution:** 2K (2048×2048), 4K (4096×4096)
- **Quality:** Supersampling 2x
- **Speed:** <5 seconds for 4K

### Video Export (Phase 2)
- **Format:** MP4 (H.264)
- **Resolution:** 1080p, 2K
- **FPS:** 30, 60
- **Implementation:** WebCodecs API or server-side

### Settings
- **Background:** Transparent, color, or environment
- **Lighting:** Include or exclude shadows
- **Quality:** Draft (fast) vs Final (slow)
```

---

## 4. Scope Reduction Strategy

### Current Doc Scope vs. Your Needs

| Feature | Architecture Doc | Your Need | Recommendation |
|---------|-----------------|-----------|----------------|
| **Device Types** | 50+ models | 1 (credit card) | **Remove 98%** |
| **Animation Editor** | Full timeline | Presets + simple timeline | **Simplify 70%** |
| **Collaboration** | Real-time multi-user | Solo | **Remove 100%** |
| **Design Tool Integration** | Figma, Sketch plugins | Image upload | **Simplify 90%** |
| **Cloud Backend** | PostgreSQL, Redis, S3 | IndexedDB + optional cloud | **Simplify 80%** |
| **Video Export** | Server render farm | Client WebCodecs | **Simplify 60%** |
| **Material System** | Generic | Credit card specific (emboss, foil) | **Expand 150%** |
| **Custom Models** | User upload GLB | N/A | **Remove 100%** |

### Revised Feature Set

**Phase 1 (MVP - 4 weeks):**
- ✅ Single credit card geometry
- ✅ Front/back image upload
- ✅ 5 animation presets
- ✅ 10 material presets
- ✅ Basic lighting (3-point)
- ✅ Camera presets (6 views)
- ✅ PNG export (2K, 4K)
- ✅ Local save/load (IndexedDB)

**Phase 2 (4 weeks):**
- ✅ Advanced materials (embossing, foil, holograms)
- ✅ Custom textures (upload PBR maps)
- ✅ EMV chip customization
- ✅ Magnetic strip effects
- ✅ Card number embossing
- ✅ Simple timeline (adjust duration)
- ✅ MP4 export (30/60 FPS)

**Phase 3 (Optional - 8 weeks):**
- ✅ Keyframe editor (for advanced users)
- ✅ Custom light positioning
- ✅ Multiple cards in scene
- ✅ Cloud sync (optional)
- ✅ Templates marketplace

**NOT Building:**
- ❌ Multiple device types
- ❌ Real-time collaboration
- ❌ Figma/Sketch plugins
- ❌ AR preview
- ❌ Community features
- ❌ Server-side rendering farm

**Effort Estimate:**
- Current Architecture Doc: **12 months**, 3-4 developers
- Revised Scope: **3 months**, 1-2 developers

---

## 5. Architecture First Approach

### Phase 0: Architecture Week (Before Coding)

**Day 1: Architecture Design**
```markdown
## Architecture Design Document

### Core Principles
1. Performance first (refs, not state)
2. Single state system (Zustand)
3. Coordinate conventions (radians, meters)
4. Component size limits (200 lines)
5. TypeScript strict mode

### System Architecture
[Diagram showing layers]

### Data Flow
[Diagram showing state → engine → 3D]

### Component Hierarchy
[Diagram showing component tree]

### Critical Patterns
- Animation: Engine-based
- State: Zustand stores
- 3D: Direct ref updates
- UI: Throttled updates
```

**Day 2: Component Design**
```markdown
## Component Specifications

### CreditCard (3D Component)
- Props: images, material, rotation
- State: None (receives via props)
- Updates: Via refs from AnimationEngine
- Size: <200 lines

### MaterialPanel (UI Component)
- State: Uses materialStore
- Updates: Immediate on slider change
- Size: <150 lines
```

**Day 3: State Design**
```typescript
// Complete store structure designed before coding

// cardStore.ts
interface CardStore {
  // Geometry
  orientation: 'horizontal' | 'vertical'
  
  // Content
  frontImage: string | null
  backImage: string | null
  
  // Zones
  zones: {
    emvChip: Zone
    magStrip: Zone
    cardNumber: Zone
    // ...
  }
  
  // Actions
  setFrontImage: (url: string) => void
  // ...
}

// materialStore.ts
interface MaterialStore {
  // Base material
  preset: MaterialPreset
  metalness: number
  roughness: number
  
  // Textures
  baseColorMap: string | null
  normalMap: string | null
  // ...
  
  // Actions
  applyPreset: (preset: MaterialPreset) => void
  // ...
}

// Pattern: Design ALL stores before writing any components
```

**Day 4: Tech Spike**
```markdown
## Tech Spike: Prove Critical Assumptions

### Spike 1: AnimationEngine Performance
**Goal:** Prove refs + RAF can achieve 60 FPS
**Time:** 2 hours
**Success Criteria:** 60 FPS with 10 animated properties

### Spike 2: PBR Material System
**Goal:** Prove Three.js can render realistic card materials
**Time:** 2 hours
**Success Criteria:** Metal, plastic, carbon fiber look realistic

### Spike 3: Export Quality
**Goal:** Prove WebGL can export 4K images
**Time:** 1 hour
**Success Criteria:** 4K PNG export in <5 seconds
```

**Day 5: Review & Adjust**
- Review architecture with fresh eyes
- Adjust based on tech spike findings
- Document final architecture
- **Then and only then:** Start coding

### Architecture Decision Records (ADRs)

**Create ADR for every major decision:**

```markdown
# ADR-001: State Management

**Date:** 2026-02-11
**Status:** Accepted

**Context:**
Need to choose state management. Options: Context, Zustand, Redux.

**Decision:**
Use Zustand exclusively.

**Rationale:**
1. POC proved Context causes performance issues
2. Zustand has selective subscriptions
3. Lightweight (1KB)
4. Built-in persistence

**Consequences:**
- All state in Zustand stores
- Zero Context providers
- Learning curve for team (minimal)

**Alternatives Considered:**
- Context API: Rejected (performance)
- Redux: Rejected (too heavy)
- Jotai: Rejected (less mature)
```

---

## 6. Material System Deep Dive

### Why Materials Matter More for Credit Cards

**Rotato's Challenge:**
Rendering different device types (phones, laptops, watches)

**Your Challenge:**
Rendering realistic credit card materials (plastic, metal, carbon fiber, foil, embossing, holograms)

**Architecture Doc Should Expand This 3x:**

### Material Categories for Credit Cards

**1. Base Materials**
```typescript
interface BaseMaterial {
  type: 'plastic' | 'metal' | 'carbon'
  finish: 'matte' | 'glossy' | 'brushed' | 'polished'
  
  // PBR properties
  baseColor: string
  metalness: number      // 0-1
  roughness: number      // 0-1
  
  // Advanced
  clearcoat?: number     // For glossy plastic
  transmission?: number  // For translucent cards
}

// Presets
export const PLASTIC_MATTE: BaseMaterial = {
  type: 'plastic',
  finish: 'matte',
  baseColor: '#ffffff',
  metalness: 0.1,
  roughness: 0.8
}

export const METAL_BRUSHED: BaseMaterial = {
  type: 'metal',
  finish: 'brushed',
  baseColor: '#c0c0c0',
  metalness: 0.9,
  roughness: 0.4
}
```

**2. Surface Effects**
```typescript
interface SurfaceEffect {
  type: 'emboss' | 'foil' | 'hologram' | 'uv-print'
  
  // Embossing
  emboss?: {
    height: number        // mm elevation
    zones: EmbossZone[]   // Card number, name, etc.
    technique: 'deboss' | 'emboss'
  }
  
  // Foil stamping
  foil?: {
    color: 'gold' | 'silver' | 'rose-gold' | 'rainbow'
    zones: FoilZone[]
    finish: 'matte' | 'glossy' | 'holographic'
  }
  
  // Hologram
  hologram?: {
    pattern: 'dove' | 'globe' | 'custom'
    position: Vector2
    size: Vector2
  }
}
```

**3. PBR Texture System**
```typescript
interface PBRTexture {
  // Standard PBR maps
  baseColor?: Texture    // Albedo
  normal?: Texture       // Surface detail
  metalness?: Texture    // Metal mask
  roughness?: Texture    // Roughness variation
  ao?: Texture           // Ambient occlusion
  
  // Advanced maps
  height?: Texture       // Displacement/parallax
  emissive?: Texture     // Glowing elements
  
  // Settings
  repeat: [number, number]
  rotation: number
}

// Built-in texture library
export const TEXTURES = {
  'carbon-fiber': {
    baseColor: '/textures/carbon-fiber/albedo.jpg',
    normal: '/textures/carbon-fiber/normal.jpg',
    roughness: '/textures/carbon-fiber/roughness.jpg',
  },
  'brushed-aluminum': {
    baseColor: '/textures/aluminum/albedo.jpg',
    normal: '/textures/aluminum/normal.jpg',
    metalness: '/textures/aluminum/metalness.jpg',
  },
  // ... 20+ texture sets
}
```

**4. Real-Time Material Editor**
```typescript
// UI for live material editing
interface MaterialEditor {
  // Presets dropdown
  presetSelector: MaterialPreset[]
  
  // Live sliders (update as you drag)
  metallnessSlider: number    // 0-1
  roughnessSlider: number     // 0-1
  clearcoatSlider: number     // 0-1
  
  // Texture upload
  uploadBaseColor: () => void
  uploadNormalMap: () => void
  
  // Effect toggles
  enableEmbossing: boolean
  enableFoil: boolean
  enableHologram: boolean
}
```

### Material Performance Optimization

**Problem:**
PBR materials with multiple textures are expensive.

**Solution:**
```typescript
// Texture manager with caching
class TextureManager {
  private cache = new Map<string, THREE.Texture>()
  
  async load(url: string): Promise<THREE.Texture> {
    if (this.cache.has(url)) {
      return this.cache.get(url)!
    }
    
    const texture = await new THREE.TextureLoader().loadAsync(url)
    
    // Optimize
    texture.anisotropy = 16  // High quality filtering
    texture.minFilter = THREE.LinearMipmapLinearFilter
    
    this.cache.set(url, texture)
    return texture
  }
  
  dispose(url: string) {
    const texture = this.cache.get(url)
    if (texture) {
      texture.dispose()
      this.cache.delete(url)
    }
  }
}
```

---

## 7. Simplified Animation System

### Start Simple: Presets Only

**Phase 1 Animation System:**
```typescript
// Only 5 animations in MVP
export const ANIMATIONS = {
  'rotate-360': {
    name: 'Rotate 360°',
    icon: '🔄',
    duration: 3,
    loop: true,
    
    // Simple keyframes (auto-generated)
    keyframes: {
      'card.rotation.y': [
        { time: 0, value: 0, easing: 'linear' },
        { time: 3, value: Math.PI * 2, easing: 'linear' }
      ]
    }
  },
  
  'flip': {
    name: 'Flip Front/Back',
    icon: '🔃',
    duration: 2,
    loop: false,
    
    keyframes: {
      'card.rotation.y': [
        { time: 0, value: 0, easing: 'easeInOutCubic' },
        { time: 1, value: Math.PI, easing: 'easeInOutCubic' }
      ]
    }
  },
  
  'wobble': {
    name: 'Wobble',
    icon: '〰️',
    duration: 2,
    loop: true,
    
    keyframes: {
      'card.rotation.x': [
        { time: 0, value: 0 },
        { time: 0.5, value: 0.2 },
        { time: 1, value: -0.2 },
        { time: 1.5, value: 0.2 },
        { time: 2, value: 0 }
      ]
    }
  },
  
  'hover': {
    name: 'Hover (Float)',
    icon: '⬆️',
    duration: 2,
    loop: true,
    
    keyframes: {
      'card.position.y': [
        { time: 0, value: 0 },
        { time: 1, value: 0.1 },
        { time: 2, value: 0 }
      ]
    }
  },
  
  'reveal': {
    name: 'Reveal Animation',
    icon: '✨',
    duration: 3,
    loop: false,
    
    keyframes: {
      'card.rotation.y': [
        { time: 0, value: -Math.PI / 2 },
        { time: 1.5, value: 0 }
      ],
      'card.position.z': [
        { time: 0, value: 2 },
        { time: 1.5, value: 0 }
      ],
      'camera.distance': [
        { time: 0, value: 6 },
        { time: 1.5, value: 4.5 }
      ]
    }
  }
}
```

**UI for Animations:**
```tsx
function AnimationPanel() {
  return (
    <div>
      <h3>Animations</h3>
      
      {/* Simple preset buttons */}
      <div className="grid grid-cols-2 gap-2">
        {Object.entries(ANIMATIONS).map(([key, anim]) => (
          <button
            key={key}
            onClick={() => playAnimation(key)}
            className="preset-button"
          >
            <span className="icon">{anim.icon}</span>
            <span>{anim.name}</span>
          </button>
        ))}
      </div>
      
      {/* Playback controls */}
      <div className="playback">
        <button onClick={play}>▶ Play</button>
        <button onClick={pause}>⏸ Pause</button>
        <button onClick={reset}>⏹ Stop</button>
        
        {/* Simple slider (not full timeline) */}
        <input 
          type="range" 
          min={0} 
          max={duration} 
          value={currentTime}
          onChange={e => seek(parseFloat(e.target.value))}
        />
        
        <span>{currentTime.toFixed(1)}s / {duration}s</span>
      </div>
      
      {/* Duration adjustment only */}
      <div>
        <label>Duration</label>
        <input 
          type="number" 
          value={duration}
          onChange={e => setDuration(parseFloat(e.target.value))}
          min={0.5}
          max={10}
          step={0.1}
        />
      </div>
    </div>
  )
}
```

### Phase 2: Simple Timeline (Not Full Editor)

**What Users Actually Need:**
- Adjust animation duration
- Change easing curves
- Maybe add one keyframe

**NOT Needed Initially:**
- Multi-track editing
- Bezier curve editor
- Graph editor
- Copy/paste keyframes

**Simple Timeline UI:**
```
┌─────────────────────────────────────────────┐
│  Rotate 360° Animation                      │
│                                             │
│  [====■===============] 2.5s / 3.0s        │
│                                             │
│  Duration: [3.0s]  Easing: [EaseInOut ▼]  │
│                                             │
│  ▶ Play   ⏸ Pause   ⏹ Stop   ⟲ Restart    │
└─────────────────────────────────────────────┘
```

**Implementation:**
```typescript
interface SimpleTimeline {
  animation: AnimationPreset
  currentTime: number
  duration: number         // User can adjust
  easing: EasingType      // User can change
  
  // Simple controls
  play: () => void
  pause: () => void
  stop: () => void
  seek: (time: number) => void
  
  // Customization
  setDuration: (duration: number) => void
  setEasing: (easing: EasingType) => void
}

// NO:
// - Adding/removing keyframes
// - Multi-track system
// - Curve editor
```

### Why This Approach Works

**Rotato's Success:**
- Users don't need complex timeline
- Presets cover 90% of use cases
- Those who need more buy After Effects

**Your Approach:**
1. **MVP:** Preset animations only (users happy)
2. **Phase 2:** Adjust duration and easing (power users happy)
3. **Phase 3 (optional):** Full timeline editor (1% of users)

**Effort Saved:** 70% of animation system complexity eliminated.

---

## 8. Performance from Day 1

### Anti-Pattern Prevention

**Architecture Doc Should Include This Section:**

```markdown
## Performance Patterns (Mandatory)

### ❌ NEVER Do These (POC Mistakes)

#### 1. NEVER Update State in Animation Loop
**Wrong:**
```typescript
useFrame(() => {
  setRotation(rotation + delta)  // ❌ 60 re-renders/second
})
```

**Correct:**
```typescript
const rotationRef = useRef(0)

useFrame(() => {
  rotationRef.current += delta  // ✅ No re-render
  meshRef.current.rotation.y = rotationRef.current
})
```

#### 2. NEVER Put Animation Logic in React Component
**Wrong:**
```typescript
function Card() {
  const [time, setTime] = useState(0)
  
  useFrame(() => {
    setTime(t => t + delta)
    // Calculate interpolation here ❌
  })
}
```

**Correct:**
```typescript
// AnimationEngine.ts (separate from React)
class AnimationEngine {
  loop() {
    // All animation logic here ✅
    // Updates refs directly
    requestAnimationFrame(() => this.loop())
  }
}
```

#### 3. NEVER Create Geometries in Render
**Wrong:**
```typescript
function Card() {
  const geometry = new THREE.BoxGeometry()  // ❌ Every render
  return <mesh geometry={geometry} />
}
```

**Correct:**
```typescript
function Card() {
  const geometry = useMemo(() => new THREE.BoxGeometry(), [])  // ✅ Once
  return <mesh geometry={geometry} />
}
```

#### 4. NEVER Forget to Dispose
**Wrong:**
```typescript
useEffect(() => {
  const texture = textureLoader.load(url)
  material.map = texture
  // ❌ Memory leak
}, [url])
```

**Correct:**
```typescript
useEffect(() => {
  const texture = textureLoader.load(url)
  material.map = texture
  
  return () => {
    texture.dispose()      // ✅ Cleanup
    material.dispose()
  }
}, [url])
```

### ✅ DO These (Proven Patterns)

#### 1. AnimationEngine Pattern
```typescript
// Separate engine class
class AnimationEngine {
  private rafId: number | null = null
  private refs: SceneRefs
  
  start(refs: SceneRefs) {
    this.refs = refs
    this.rafId = requestAnimationFrame(() => this.loop())
  }
  
  loop() {
    // Read state (once per frame)
    const state = useAnimationStore.getState()
    
    // Calculate values
    const values = this.interpolate(state)
    
    // Update refs directly (no React)
    this.refs.card.rotation.y = values.rotation
    this.refs.camera.position.z = values.cameraDistance
    
    // Continue loop
    this.rafId = requestAnimationFrame(() => this.loop())
  }
}

// Use in component
function Scene() {
  const cardRef = useRef<THREE.Group>(null)
  const engineRef = useRef<AnimationEngine>()
  
  useEffect(() => {
    engineRef.current = new AnimationEngine()
    engineRef.current.start({ card: cardRef.current })
    
    return () => engineRef.current?.stop()
  }, [])
  
  return <group ref={cardRef}>{/* ... */}</group>
}
```

#### 2. Throttled State Updates
```typescript
// Update 3D at 60 FPS, state at 15 FPS
class AnimationEngine {
  private frameCounter = 0
  
  loop() {
    // Update 3D (60 FPS)
    this.refs.card.rotation.y += delta
    
    // Update state occasionally (15 FPS)
    this.frameCounter++
    if (this.frameCounter % 4 === 0) {
      usePlaybackStore.getState().setCurrentTime(this.currentTime)
    }
  }
}
```

#### 3. Selective Store Subscriptions
```typescript
// ❌ Re-renders when anything changes
function Component() {
  const store = useCardStore()
  return <div>{store.frontImage}</div>
}

// ✅ Only re-renders when frontImage changes
function Component() {
  const frontImage = useCardStore(state => state.frontImage)
  return <div>{frontImage}</div>
}
```

### Performance Budget

**Set these targets:**
```markdown
## Performance Budget (Non-Negotiable)

### Frame Rate
- **Animation playback:** 60 FPS minimum
- **UI responsiveness:** <100ms input to visual
- **Camera rotation:** 60 FPS during drag

### Memory
- **Initial load:** <50 MB
- **After 10 minutes:** <150 MB
- **Texture memory:** <200 MB total

### Load Times
- **App load:** <2 seconds (critical path)
- **Texture load:** <1 second per texture
- **Animation start:** <100ms (instant feel)

### Export
- **2K PNG:** <2 seconds
- **4K PNG:** <5 seconds
- **MP4 (1080p):** <10 seconds for 4-second animation

### Testing
- **Profile weekly:** Chrome DevTools Performance
- **Memory snapshots:** Weekly leak checks
- **Frame rate monitoring:** Built into dev mode
```

---

## 9. Credit Card-Specific Features

### The Architecture Doc Lacks These

**Credit cards have unique properties not in generic device mockup tool:**

### 1. Card Zones System

```typescript
// Credit cards have standard zones
interface CardZones {
  // Front zones
  front: {
    cardNumber: TextZone        // 16 digits, embossed
    cardholderName: TextZone    // Embossed
    expiryDate: TextZone        // MM/YY format
    cvv: TextZone               // Front CVV (Amex) or back
    emvChip: ChipZone           // EMV chip
    contactless: IconZone       // NFC symbol
    networkLogo: ImageZone      // Visa/MC/Amex
    bankLogo: ImageZone         // Bank branding
    hologram: HologramZone      // Security hologram
    background: ImageZone       // Card design
  },
  
  // Back zones
  back: {
    magStrip: MagneticStripZone // Magnetic stripe
    signaturePanel: SignatureZone
    cvv: TextZone               // 3-digit CVV
    bankInfo: TextZone          // Small print
    networkLogo: ImageZone
    terms: TextZone             // Fine print
    background: ImageZone
  }
}

// Zone helpers
export function createDefaultZones(): CardZones {
  return {
    front: {
      cardNumber: {
        text: '4532 1234 5678 9010',
        position: { x: 0, y: -0.01 },
        fontSize: 0.004,
        font: 'OCR-A',
        embossed: true,
        embossHeight: 0.0003
      },
      // ... all zones with sensible defaults
    }
  }
}
```

### 2. Embossing System

```typescript
// Real credit cards have embossed text/numbers
interface EmbossingEffect {
  zones: EmbossedZone[]
  
  // Physical properties
  height: number            // Elevation in mm (typically 0.3mm)
  technique: 'emboss' | 'deboss'
  
  // Rendering
  normalMap: THREE.Texture  // Generated from text
  heightMap: THREE.Texture  // For parallax
  
  // Lighting interaction
  specular: number          // Embossing catches light
}

// Generate embossing for text
function createEmbossing(text: string, options: EmbossOptions) {
  // 1. Render text to canvas
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  ctx.font = '48px OCR-A'
  ctx.fillText(text, 0, 48)
  
  // 2. Convert to height map
  const heightMap = canvasToHeightMap(canvas)
  
  // 3. Generate normal map (for lighting)
  const normalMap = heightMapToNormalMap(heightMap)
  
  // 4. Apply to material
  return { heightMap, normalMap }
}
```

### 3. Magnetic Strip Effect

```typescript
interface MagneticStrip {
  // Physical
  position: { y: number }  // Y position on card
  height: number           // Width of strip (12.7mm)
  
  // Material
  baseColor: string        // Usually black/brown
  effect: 'matte' | 'glossy' | 'holographic' | 'iridescent'
  
  // Rendering
  material: THREE.MeshStandardMaterial & {
    // Special shader for magnetic effect
    envMapIntensity?: number
    iridescence?: number
  }
}

// Magnetic strip can have special effects
const magStripEffects = {
  'standard': {
    color: '#1a1a1a',
    metalness: 0.3,
    roughness: 0.6
  },
  'holographic': {
    color: '#2a2a2a',
    metalness: 0.5,
    roughness: 0.2,
    envMapIntensity: 2.0,  // Reflects environment strongly
    iridescence: 0.5       // Rainbow effect
  }
}
```

### 4. Card Network Specifications

```typescript
// Different card networks have different specs
interface CardNetwork {
  name: 'Visa' | 'Mastercard' | 'Amex' | 'Discover'
  
  // Logo requirements
  logo: {
    position: Vector2
    size: Vector2
    placement: 'front' | 'back' | 'both'
  }
  
  // Card number format
  numberFormat: string    // '#### #### #### ####' or '#### ###### #####'
  numberLength: number    // 16 or 15
  
  // Hologram requirements
  hologram: {
    required: boolean
    position: Vector2
    type: 'dove' | 'globe' | 'custom'
  }
  
  // Color guidelines
  colors: {
    primary: string
    secondary: string
  }
}

// Presets for each network
export const CARD_NETWORKS = {
  visa: {
    name: 'Visa',
    numberFormat: '#### #### #### ####',
    numberLength: 16,
    logo: { position: { x: 0.025, y: 0.02 }, size: { x: 0.015, y: 0.01 } },
    hologram: { required: true, type: 'dove', position: { x: 0.03, y: 0.015 } },
    colors: { primary: '#1A1F71', secondary: '#F7B600' }
  },
  mastercard: {
    // ...
  }
}
```

### 5. Material Templates for Cards

```typescript
// Pre-built material templates for common card types
export const CARD_MATERIAL_TEMPLATES = {
  'premium-metal': {
    name: 'Premium Metal Card',
    description: 'Brushed metal finish like Amex Platinum',
    material: {
      preset: 'metal-brushed',
      baseColor: '#c0c0c0',
      metalness: 0.9,
      roughness: 0.4,
      normalMap: '/textures/brushed-aluminum-normal.jpg'
    },
    weight: 15, // grams (metal cards are heavier)
    thickness: 0.84 // mm (thicker than plastic)
  },
  
  'standard-plastic': {
    name: 'Standard Plastic Card',
    description: 'Typical matte plastic finish',
    material: {
      preset: 'plastic-matte',
      baseColor: '#ffffff',
      metalness: 0.1,
      roughness: 0.8
    },
    weight: 5,
    thickness: 0.76
  },
  
  'carbon-fiber': {
    name: 'Carbon Fiber Card',
    description: 'Premium carbon fiber texture',
    material: {
      preset: 'carbon-fiber',
      baseColorMap: '/textures/carbon-fiber-albedo.jpg',
      normalMap: '/textures/carbon-fiber-normal.jpg',
      roughnessMap: '/textures/carbon-fiber-roughness.jpg'
    },
    weight: 8,
    thickness: 0.76
  },
  
  'transparent': {
    name: 'Transparent Card',
    description: 'Clear plastic with frosted elements',
    material: {
      preset: 'glass',
      transmission: 0.9,
      thickness: 0.5,
      roughness: 0.1,
      ior: 1.5
    },
    weight: 5,
    thickness: 0.76
  }
}
```

---

## 10. UI Design Philosophy

### Rotato's UI Principles (Screenshot Analysis)

From the screenshot you provided:
1. **Clean 3D viewport** - Takes 70% of screen
2. **Minimal sidebar** - Only what's needed
3. **Contextual controls** - Camera, device, background sections
4. **Timeline at bottom** - Collapsible, unobtrusive
5. **Dark theme** - Focus on 3D content

### Your UI Should

**Adopt:**
- Clean, dark interface
- Large 3D viewport (primary focus)
- Collapsible panels
- Icon-based sidebar
- Simple timeline

**Adapt for Cards:**
- Material focus (bigger material panel)
- Zone editor (card-specific)
- Front/back toggle (cards have two sides)
- Network templates (Visa, MC, Amex presets)

### Proposed Layout

```
┌─────────────────────────────────────────────────────────┐
│  🃏 Card Studio  │ File │ Edit │ Export       [@] [?] [⚙]│
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌────┐                                                  │
│  │ 🎨 │    ┌───────────────────────────────────┐        │
│  │ 📐 │    │                                   │        │
│  │ 💡 │    │                                   │        │
│  │ 📷 │    │         3D Viewport               │        │
│  │ 🎬 │    │     (Credit Card Center)          │        │
│  │    │    │                                   │        │
│  │    │    │   [Card rotates/animates here]    │        │
│  │    │    │                                   │        │
│  └────┘    │                                   │        │
│  Sidebar   └───────────────────────────────────┘        │
│  (Icons)                                                 │
│                                                          │
├──────────────────────────────────────────────────────────┤
│  ▶ ⏸ ⏹   [========■=============]   2.5s / 4.0s   [⚙] │
│  Timeline (Collapsible)                                  │
└──────────────────────────────────────────────────────────┘
```

### Icon Sidebar (Left)

```typescript
const SIDEBAR_ICONS = {
  design: {
    icon: '🎨',
    label: 'Design',
    panel: 'DesignPanel',
    content: [
      'Upload front image',
      'Upload back image',
      'Background color',
      'Orientation'
    ]
  },
  
  zones: {
    icon: '📐',
    label: 'Zones',
    panel: 'ZonesPanel',
    content: [
      'Card number',
      'Name',
      'EMV chip',
      'Mag strip',
      'Logos'
    ]
  },
  
  material: {
    icon: '💎',
    label: 'Material',
    panel: 'MaterialPanel',
    content: [
      'Presets (plastic, metal, carbon)',
      'Metalness slider',
      'Roughness slider',
      'Texture upload'
    ]
  },
  
  lighting: {
    icon: '💡',
    label: 'Lighting',
    panel: 'LightingPanel',
    content: [
      'Lighting presets',
      'Intensity sliders',
      'Environment map'
    ]
  },
  
  camera: {
    icon: '📷',
    label: 'Camera',
    panel: 'CameraPanel',
    content: [
      'View presets (Front/Back/Top/Iso)',
      'Auto-rotate toggle'
    ]
  },
  
  animation: {
    icon: '🎬',
    label: 'Animation',
    panel: 'AnimationPanel',
    content: [
      'Animation presets',
      'Playback controls',
      'Duration adjustment'
    ]
  }
}
```

### Right Panel (Contextual)

**When no icon selected:**
- Show quick export button
- Show recent projects
- Show tips

**When icon selected:**
- Full panel slides in from right
- Clean, focused controls
- Preview changes in real-time

### Example: Material Panel

```
┌─────────────────────────┐
│  💎 Material            │
├─────────────────────────┤
│                         │
│  Presets:               │
│  [Plastic] [Metal] [...] │
│                         │
│  Base Material:         │
│  ┌─────────────────────┐│
│  │ Metalness:      0.9 ││
│  │ [====■==========]   ││
│  │                     ││
│  │ Roughness:      0.4 ││
│  │ [======■========]   ││
│  └─────────────────────┘│
│                         │
│  Textures:              │
│  [Upload Base Color]    │
│  [Upload Normal Map]    │
│                         │
│  Effects:               │
│  □ Embossing            │
│  □ Foil stamping        │
│  □ Hologram             │
│                         │
└─────────────────────────┘
```

### Timeline (Bottom)

**Minimal by default:**
```
[▶] [Rotate 360° ▼] [========■=============] 2.5s / 4.0s
```

**Expanded (click settings):**
```
┌────────────────────────────────────────────────┐
│  Animation: Rotate 360° [Change ▼]             │
│                                                │
│  [====■=======================================] │
│  0s                2.5s                    4.0s│
│                                                │
│  ▶ Play   ⏸ Pause   ⏹ Stop   ⟲ Restart       │
│                                                │
│  Duration: [4.0s]   Easing: [EaseInOut ▼]     │
│  Loop: [✓]          Speed: [1.0x]              │
└────────────────────────────────────────────────┘
```

### Color Scheme (Dark Theme)

```typescript
export const THEME = {
  background: {
    primary: '#0a0a0a',      // Main background
    secondary: '#1a1a1a',    // Panels
    tertiary: '#2a2a2a',     // Hover states
  },
  
  text: {
    primary: '#ffffff',      // Main text
    secondary: '#a0a0a0',    // Secondary text
    muted: '#606060',        // Disabled text
  },
  
  accent: {
    primary: '#3b82f6',      // Blue for active elements
    hover: '#60a5fa',        // Lighter blue for hover
    active: '#2563eb',       // Darker blue for active
  },
  
  borders: {
    subtle: '#2a2a2a',       // Subtle borders
    normal: '#3a3a3a',       // Normal borders
    focus: '#3b82f6',        // Focus borders
  },
  
  success: '#10b981',        // Green
  warning: '#f59e0b',        // Orange
  error: '#ef4444',          // Red
}
```

---

## 11. Revised Tech Stack

### Keep These (Proven)

```json
{
  "core": {
    "React": "^18.3.1",           // ✅ Keep
    "Three.js": "^0.170.0",       // ✅ Keep
    "TypeScript": "^5.6.3",       // ✅ Keep
    "Vite": "^6.0.3"              // ✅ Keep
  },
  
  "three-ecosystem": {
    "@react-three/fiber": "^8.17.10",     // ✅ Keep
    "@react-three/drei": "^9.117.3",      // ✅ Keep
    "@react-three/postprocessing": "^2.16.2"  // ✅ Keep
  },
  
  "state": {
    "zustand": "^5.0.9",          // ✅ Keep (ONLY state system)
    "immer": "^11.0.1"            // ✅ Keep (for complex updates)
  }
}
```

### Remove These (Not Needed for MVP)

```json
{
  "remove": {
    "socket.io": "❌",            // No collaboration
    "postgresql": "❌",           // Use IndexedDB
    "redis": "❌",                // No caching layer
    "stripe": "❌",               // No payments yet
    "aws-amplify": "❌",          // No cloud backend
    "puppeteer": "❌",            // No server rendering
    "ffmpeg": "❌"                // WebCodecs for video
  }
}
```

### Add These (Credit Card Specific)

```json
{
  "add": {
    "dexie": "^3.2",              // IndexedDB wrapper
    "file-saver": "^2.0.5",       // Download exports
    "gif-encoder": "^2.0",        // GIF export (optional)
    "opentype.js": "^1.3.4"       // Text rendering for embossing
  }
}
```

### Final Stack

```json
{
  "name": "credit-card-studio",
  "dependencies": {
    // Core
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "three": "^0.170.0",
    
    // Three.js ecosystem
    "@react-three/fiber": "^8.17.10",
    "@react-three/drei": "^9.117.3",
    "@react-three/postprocessing": "^2.16.2",
    
    // State management
    "zustand": "^5.0.9",
    "immer": "^11.0.1",
    
    // Storage
    "dexie": "^3.2.4",
    
    // Export
    "file-saver": "^2.0.5",
    
    // Text rendering
    "opentype.js": "^1.3.4"
  },
  
  "devDependencies": {
    "@types/react": "^18.3.12",
    "@types/react-dom": "^18.3.1",
    "@types/three": "^0.170.0",
    "@vitejs/plugin-react": "^4.3.3",
    "typescript": "^5.6.3",
    "vite": "^6.0.3",
    
    // Linting (from POC learnings)
    "eslint": "^8.57.0",
    "eslint-plugin-max-lines": "^1.0.0"
  }
}
```

---

## 12. Revised Implementation Phases

### Phase 0: Architecture Week (5 days)

**Day 1-2: Design**
- Architecture diagrams
- Component hierarchy
- State structure
- Data flow

**Day 3: Conventions**
- Create `CONVENTIONS.md`
- Create ADRs for major decisions
- Set up ESLint rules

**Day 4: Tech Spikes**
- Prove AnimationEngine works
- Prove PBR materials look good
- Prove export quality

**Day 5: Review**
- Final architecture review
- Document everything
- Set up project structure

**Deliverable:** Complete architecture document

---

### Phase 1: MVP (4 weeks)

**Week 1: Foundation**
- [ ] Project setup (Vite, TypeScript, ESLint)
- [ ] Create folder structure
- [ ] Set up Zustand stores
- [ ] Create constants (CARD, CAMERA, etc.)
- [ ] Create utility functions (angles, colors)
- [ ] Build AnimationEngine skeleton

**Week 2: 3D Scene**
- [ ] Basic credit card geometry
- [ ] Front/back materials
- [ ] Image texture loading
- [ ] Camera system with OrbitControls
- [ ] Basic lighting (3-point)
- [ ] Environment map

**Week 3: UI**
- [ ] Main layout (viewport, sidebars)
- [ ] Design panel (image upload)
- [ ] Material panel (presets, sliders)
- [ ] Camera panel (view presets)
- [ ] Lighting panel (presets)

**Week 4: Animation & Export**
- [ ] 5 animation presets
- [ ] Connect AnimationEngine
- [ ] Playback controls
- [ ] PNG export (2K, 4K)
- [ ] Local save/load (IndexedDB)

**Deliverable:** Working credit card designer with animations

---

### Phase 2: Advanced Features (4 weeks)

**Week 5-6: Materials**
- [ ] 10 more material presets
- [ ] PBR texture upload
- [ ] Embossing system
- [ ] Foil effects
- [ ] Hologram system

**Week 7: Zones**
- [ ] EMV chip component
- [ ] Magnetic strip component
- [ ] Card number zone with embossing
- [ ] Name zone
- [ ] Logo zones

**Week 8: Polish**
- [ ] Video export (MP4 via WebCodecs)
- [ ] GIF export (optional)
- [ ] Timeline editor (adjust duration/easing)
- [ ] Keyboard shortcuts
- [ ] Performance optimization

**Deliverable:** Professional-grade card designer

---

### Phase 3: Optional (8 weeks)

Only if needed by users:
- [ ] Keyframe editor (manual animation)
- [ ] Multiple cards in scene
- [ ] Cloud sync (optional)
- [ ] Template marketplace
- [ ] Custom light positioning

---

## 13. Anti-Patterns to Avoid

### From POC Experience

**Architecture doc should have this as prominent section:**

```markdown
## 🚫 Anti-Patterns to Avoid (Learned from POC)

### 1. Mixed State Systems
**DON'T:**
- Use Context for some state
- Use Zustand for other state
- Mix and match

**DO:**
- Use Zustand exclusively
- Zero Context providers
- All state in stores

---

### 2. React State in Animation Loop
**DON'T:**
```typescript
useFrame(() => {
  setRotation(...)  // ❌ 60 setState/sec
})
```

**DO:**
```typescript
useFrame(() => {
  meshRef.current.rotation.y = ...  // ✅ Direct update
})
```

---

### 3. No Coordinate System
**DON'T:**
- Mix degrees and radians
- Use timestamps for IDs
- Magic numbers everywhere

**DO:**
- Radians internally, degrees in UI only
- Stable, readable IDs
- Named constants for all numbers

---

### 4. Large Components
**DON'T:**
- 1000+ line components
- Everything in one file
- No extraction or reuse

**DO:**
- Max 200 lines per component
- Extract early and often
- Reusable sub-components

---

### 5. No Architecture Planning
**DON'T:**
- Start coding immediately
- "Figure it out as you go"
- Refactor later (maybe)

**DO:**
- Week 0: Architecture design
- Document conventions
- Tech spikes to prove concepts
- Then code

---

### 6. Performance Afterthought
**DON'T:**
- "We'll optimize later"
- No performance monitoring
- Ignore frame drops

**DO:**
- Profile from Week 1
- 60 FPS non-negotiable
- Performance budget
- Weekly performance checks

---

### 7. No Disposal
**DON'T:**
```typescript
useEffect(() => {
  const texture = load(url)
  material.map = texture
  // ❌ Memory leak
}, [url])
```

**DO:**
```typescript
useEffect(() => {
  const texture = load(url)
  material.map = texture
  return () => {
    texture.dispose()     // ✅ Cleanup
    material.dispose()
  }
}, [url])
```

---

### 8. Complex Animation System First
**DON'T:**
- Build full timeline editor first
- Multi-track system
- Curve editor
- All features upfront

**DO:**
- Start with presets only
- Add complexity based on user feedback
- 80% of users just want presets

---

### 9. Generic Architecture
**DON'T:**
- Design for phones, tablets, laptops, watches
- Abstracting for future device types
- Over-engineering

**DO:**
- Credit card only
- Card-specific features
- Focused scope

---

### 10. No Type Safety
**DON'T:**
- Use `any` types
- Skip TypeScript strict mode
- "Types slow me down"

**DO:**
- TypeScript strict mode
- Proper interfaces for everything
- Types catch bugs during refactoring
```

---

## 14. Architecture Decision Records

**Create these BEFORE coding:**

### ADR-001: State Management
- **Decision:** Zustand only
- **Rationale:** POC proved Context causes performance issues
- **Alternatives:** Context (rejected), Redux (rejected)

### ADR-002: Animation System
- **Decision:** Separate AnimationEngine class with refs
- **Rationale:** React state updates 60fps destroyed performance in POC
- **Alternatives:** React state (rejected), useFrame only (rejected)

### ADR-003: Coordinate System
- **Decision:** Radians internally, degrees in UI only
- **Rationale:** POC had chaos from mixing units
- **Alternatives:** Degrees everywhere (rejected), no convention (rejected)

### ADR-004: Component Size
- **Decision:** Maximum 200 lines per component
- **Rationale:** POC had 2,362-line component impossible to maintain
- **Alternatives:** No limit (rejected)

### ADR-005: Scope
- **Decision:** Credit card only, not multiple device types
- **Rationale:** Focus, not feature creep
- **Alternatives:** Generic device tool (rejected as too complex)

### ADR-006: Animation UX
- **Decision:** Preset-based, not timeline editor in MVP
- **Rationale:** Rotato's success, POC overengineered
- **Alternatives:** Full timeline (deferred to Phase 3)

---

## 15. Revised Document Structure

**Current architecture doc is 2,319 lines. Should be:**

```markdown
# Credit Card Studio - Web Architecture
## Focused, Production-Ready Architecture

## Part 1: Foundation (Mandatory Reading)
1. Executive Summary (3 pages)
   - What we're building
   - What we're NOT building
   - Why this scope

2. Lessons from POC (10 pages)
   - What went wrong
   - Anti-patterns to avoid
   - Proven patterns to use

3. Architecture Principles (5 pages)
   - Performance first
   - Single state system
   - Coordinate conventions
   - Component size limits
   - TypeScript strict

4. Core Architecture (15 pages)
   - System diagram
   - Component hierarchy
   - State management
   - Animation engine
   - Data flow

## Part 2: Credit Card Specific (Main Content)
5. Credit Card System (20 pages)
   - Card geometry
   - Zones (EMV, mag strip, etc.)
   - Card networks (Visa, MC, Amex)
   - Standard dimensions

6. Material System (25 pages)
   - PBR workflow
   - Material presets
   - Texture system
   - Embossing
   - Foil effects
   - Hologram system

7. Animation System (15 pages)
   - Preset animations (5-8)
   - AnimationEngine implementation
   - Simple timeline
   - NOT: Complex editor

8. UI Design (15 pages)
   - Layout (viewport-centric)
   - Icon sidebar
   - Panels
   - Timeline
   - Theme

## Part 3: Implementation (Reference)
9. Tech Stack (10 pages)
   - Dependencies (minimal)
   - Rationale for each
   - What we're NOT using

10. Implementation Phases (10 pages)
    - Phase 0: Architecture week
    - Phase 1: MVP (4 weeks)
    - Phase 2: Advanced (4 weeks)
    - Phase 3: Optional (8 weeks)

11. Anti-Patterns (10 pages)
    - Explicit "Don't do this" sections
    - Corrected patterns
    - Why it matters

12. ADRs (5 pages)
    - Key architectural decisions
    - Rationale
    - Alternatives considered

## Appendix
- Complete API reference
- Store interfaces
- Component specs
- Performance budgets

**Total:** ~150 pages (down from 2,319)
**Focus:** Credit card tool, not generic device mockup tool
**Based on:** POC learnings, Rotato analysis, focused scope
```

---

## Final Recommendations

### 1. Rewrite Architecture Doc

**Current doc:**
- 2,319 lines
- Generic device mockup tool
- Copies Rotato's full feature set
- Missing POC learnings

**New doc:**
- ~1,000 lines (60% smaller)
- Credit card focused
- Incorporates POC lessons
- Explicit anti-patterns section

### 2. Start with Phase 0

**Don't start coding immediately. Spend Week 0 on:**
- Architecture design
- State structure
- Component hierarchy
- Conventions document
- Tech spikes
- Review and adjust

### 3. Build for Credit Cards, Not Generic Devices

**Remove:**
- 50+ device library
- Device categories
- Custom model upload
- Generic abstractions

**Focus on:**
- Credit card geometry (ONE model)
- Advanced materials
- Card-specific features (EMV, embossing, etc.)
- Simple animations

### 4. Learn from POC Mistakes

**Add explicit sections:**
- ❌ Don't Do This (POC mistakes)
- ✅ Do This Instead (corrected patterns)
- 🎓 Why It Matters (rationale)

### 5. Simplify Animation System

**Start with:**
- 5 preset animations
- Simple playback controls
- Duration adjustment

**Don't build:**
- Multi-track timeline
- Bezier curve editor
- Keyframe manipulation
- Graph editor

**Add later if users actually need it (they probably won't).**

### 6. Material System is Key Differentiator

**Expand this 3x:**
- PBR materials
- Embossing system
- Foil effects
- Hologram rendering
- Material presets (20+)
- Texture upload

### 7. Performance from Day 1

**Build with:**
- AnimationEngine from day 1
- Refs, not state for animation
- Zustand only (no Context)
- Performance monitoring from Week 1
- 60 FPS non-negotiable

### 8. Clean, Purpose-Built UI

**Like Rotato but:**
- Card-specific controls
- Material-focused panels
- Front/back toggle
- Network templates

**Not:**
- Generic device selector
- Multi-device scene
- Complex timeline editor

---

## Conclusion

Your web architecture document is comprehensive but **too ambitious for your specific use case**. It tries to replicate Rotato's full feature set when you need a focused credit card design tool.

### Key Changes Needed:

1. **Reduce scope by 70%** - Credit cards only
2. **Add POC learnings** - Explicit anti-patterns section
3. **Expand materials 3x** - This is your differentiator
4. **Simplify animations** - Presets, not timeline editor
5. **Phase 0 planning** - Architecture week before coding
6. **Performance first** - Build with engine pattern from day 1
7. **Purpose-built UI** - Card-specific, not generic
8. **Rewrite doc** - 1,000 lines, focused, with POC lessons

### Time Estimate:

- **Current architecture:** 12 months
- **Revised architecture:** 3 months for MVP
- **Effort saved:** 75%

### Next Steps:

1. Rewrite architecture doc (this week)
2. Spend Week 0 on architecture planning (next week)
3. Build MVP in 4 weeks (after planning)
4. Ship something users can actually use

**Don't repeat POC mistakes. Build clean from day 1.**

---

**Document Version:** 1.0  
**Created:** February 11, 2026  
**Purpose:** Strategic improvements to web architecture doc  
**Based on:** POC learnings, Rotato analysis, focused scope
