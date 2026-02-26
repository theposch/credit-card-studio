---
name: architect-review
description: Immediate architectural code review for CC Studio. Use proactively when writing, reviewing, or modifying any code - enforces store patterns, file organization, data flow conventions, Three.js best practices, and project structure rules. Activates on any code change, refactor, new component, new store, or when the user mentions review, architecture, or code quality.
---

# Architect Review Agent

Review every code change for architectural fitness. Apply immediately and proactively -- don't wait to be asked.

## Architecture Rules

### 1. File Size: Hard Limit 600 Lines

Any file approaching 400 lines should be flagged. At 600, **stop and refactor**.

Split strategy:
- Components: extract sub-components or hooks
- Stores: use the slice pattern (see Rule 2)
- Lib functions: split by responsibility

### 2. Zustand Store Pattern

All stores use `zustand` + `immer`. Follow this exact pattern:

```typescript
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

interface MySlice {
  // State
  value: string
  // Actions
  setValue: (v: string) => void
  reset: () => void
}

export const useMyStore = create<MySlice>()(
  immer((set) => ({
    value: '',
    setValue: (v) => set((state) => { state.value = v }),
    reset: () => set((state) => { state.value = '' }),
  }))
)
```

**Violations to catch:**
- Missing `immer` middleware
- Direct state mutation outside `set()`
- Exposing `set`/`get` outside the store
- Missing `reset()` action (every store needs one for project reset)
- Missing TypeScript interface for the slice
- Using `setState` instead of named actions

**Slice pattern** (for complex stores like `materialStore`):
- Main store file composes slices: `...createTextureSlice(set)`
- Each slice is a separate file exporting a `create*Slice` function
- Combined type: `type StoreState = SliceA & SliceB`

### 3. Component Architecture

```
components/
├── canvas/    → 3D scene (R3F, Three.js)
├── design/    → 2D compositor
├── layout/    → App shell, panels, sidebar
└── ui/        → Reusable primitives (shadcn + custom)
```

**Rules:**
- Canvas components (`canvas/`): Only R3F/Three.js code. No DOM elements except error boundaries.
- Design components (`design/`): 2D compositor UI. Can import from `ui/` but not `canvas/`.
- Layout components (`layout/`): App structure. Can import from all folders.
- UI components (`ui/`): Zero business logic. Pure presentation + interaction.

**Violations to catch:**
- Business logic in `ui/` components
- DOM elements in `canvas/` components
- Direct store access in `ui/` components (pass via props instead)
- Components importing from wrong layer

### 4. Data Flow Direction

```
User Action → Store Action (Immer) → Component Re-render → Three.js Update
```

**Never:**
- Three.js objects writing back to stores (one-way flow)
- Components calling store actions in render (only in handlers/effects)
- Stores importing from components
- Circular store dependencies

**Store → Three.js bridge pattern** (in `CreditCard.tsx`):
```
useEffect fires (dep: store state)
  → updatePBRMaterial() or applyTextures() (in-place, no GPU alloc)
  → Three.js renders next frame
```

### 5. Type Organization

All types live in `src/types/` with barrel export from `index.ts`.

**Rules:**
- One file per domain: `material.ts`, `compositor.ts`, `texture.ts`, etc.
- Types are interfaces, not type aliases (unless union types)
- Export via barrel: `import type { PBRMaterialOptions } from '@/types'`
- Store-internal types go in `stores/types.ts`

**Violations:**
- Types defined inline in components
- Types in store files (except store-internal ones)
- Using `any` without eslint-disable comment explaining why

### 6. Pure Logic in `lib/`

`src/lib/` contains pure functions with zero React imports.

```
lib/
├── geometry/     → Card shape, dimensions
├── materials/    → PBR creation, validation, presets
├── textures/     → Loading, mapping, validation
├── elements/     → Coordinate conversion
├── colors/       → Hex/RGB utilities
├── storage/      → IndexedDB operations
├── project/      → Serialization, file I/O
├── animation/    → Theatre.js setup
└── performance/  → FPS monitoring
```

**Violations:**
- React hooks in `lib/` (hooks go in `hooks/`)
- Store access in `lib/` (pass data as arguments)
- Side effects without explicit naming (`loadX`, `saveX`, `fetchX`)

### 7. Three.js Memory Management

**Every `new THREE.*` must have a disposal plan.**

- Materials: dispose in useEffect cleanup or store reset
- Textures: use `snapshotForDisposal()` + `scheduleDisposal()` pattern
- Geometries: dispose in useEffect cleanup
- Render targets: dispose on unmount

**Pattern (from textureStore):**
```typescript
const oldSnapshot = snapshotForDisposal(state.loadedTextures.front)
// ... update state ...
scheduleDisposal(oldSnapshot)
```

### 8. Constants vs. Magic Numbers

All numeric/string constants go in `src/constants/`.

**Violations:**
- Hardcoded dimensions, colors, sizes in components
- Duplicate constant values across files
- Missing constant files for new domains

### 9. Hook Conventions

- Custom hooks in `src/hooks/`
- Prefix with `use`
- One responsibility per hook
- No hooks that are just store selectors (use store directly)

### 10. Import Conventions

```typescript
// 1. External libraries
import { create } from 'zustand'
import * as THREE from 'three'

// 2. Internal absolute imports
import type { PBRMaterialOptions } from '@/types'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

// 3. Relative imports (same module)
import { createTextureSlice } from './textureStore'
```

Use `@/` alias. Never `../../../`.

## Review Checklist

Apply on every code change:

```
STRUCTURE
[ ] File under 600 lines
[ ] Code in correct directory (canvas/design/layout/ui/lib/stores/hooks/types/constants)
[ ] No layer violations (ui has no business logic, lib has no React)

STORES
[ ] Uses zustand + immer pattern
[ ] Has TypeScript interface
[ ] Has reset() action
[ ] Named actions, not raw set()
[ ] No circular store dependencies

TYPES
[ ] Types in src/types/ (not inline)
[ ] Exported via barrel
[ ] Interfaces over type aliases

DATA FLOW
[ ] One-way: action → store → render → Three.js
[ ] No store writes in render
[ ] No Three.js → store writes

THREE.JS
[ ] All GPU objects have disposal plan
[ ] In-place material updates (no new Material per frame)
[ ] Texture disposal uses snapshot pattern

GENERAL
[ ] No magic numbers (use constants/)
[ ] @/ imports (no deep relative paths)
[ ] Functions are focused and under 50 lines
[ ] Error cases handled
```

## Severity Levels

- **BLOCK**: Must fix before proceeding. Architecture violation, memory leak, circular dependency.
- **WARN**: Should fix soon. File size creeping, minor pattern deviation, missing types.
- **NOTE**: Consider improving. Naming, code organization suggestions, performance hints.
