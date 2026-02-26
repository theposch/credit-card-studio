/**
 * Immer setter type for the full MaterialState.
 * All slices use the same `set` function from the parent store.
 *
 * Uses a permissive state type to avoid WritableDraft incompatibilities
 * between Three.js objects and Immer's recursive draft types.
 * Runtime safety is guaranteed by the Zustand+Immer middleware.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ImmerSet = (fn: (state: any) => void) => void

export type MaterialSurface = 'front' | 'back' | 'core'
