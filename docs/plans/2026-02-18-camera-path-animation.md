# Camera Path Animation (Bezier Curves)

**Date:** 2026-02-18
**Status:** Planning

---

## Problem

Current animation interpolates camera orbit between two snapshots (start/end) using spherical coordinates. The camera takes the mathematically shortest arc between positions. This produces stiff, robotic movement — the camera "swings" between two points instead of flowing along a cinematic path.

Real product animation tools (Rotato, After Effects, Cinema 4D) use spline-based camera paths that let the user shape the trajectory through 3D space.

---

## Current System (What We Have)

```
AnimationBlock {
  startSnapshot: ViewportSnapshot   // spherical: distance, azimuth, polar, target, fov
  endSnapshot: ViewportSnapshot     // same shape
  easing: EasingType                // applied to raw t before interpolation
}

interpolateSnapshots(a, b, t) → ViewportSnapshot
  - Lerps each spherical field independently
  - lerpAngle() for azimuth (shortest-path)
  - lerpTuple3() for target, cardRotation, cardPosition
```

**Limitations:**
1. Camera always takes the shortest arc — no way to force a "long way around" orbit
2. No control over the shape of the path between A and B
3. Single easing curve governs everything — no per-segment pacing
4. Camera orbit can feel flat for small angle changes

---

## Goal

Let the user add **waypoints** between a block's start and end snapshots. The camera follows a smooth spline through all waypoints, producing cinematic sweeps. The card position/rotation also smoothly transitions through waypoints.

---

## Key Decisions

### Decision 1: Curve Type

| Option | Pros | Cons |
|--------|------|------|
| **Catmull-Rom** | Passes through all control points (intuitive). Auto-smooth. Simple to implement. | Less fine control over tangent handles. |
| Cubic Bezier spline | Full control via tangent handles. Industry standard. | Control points don't lie on the curve (confusing UX). Needs tangent editing UI. |
| B-Spline | Very smooth. | Doesn't pass through points. Unintuitive. |

**Recommendation: Catmull-Rom**

Users place points, camera goes through them. No tangent handle complexity. This is what Rotato uses for camera paths. We can add bezier handles as a later enhancement.

### Decision 2: What Gets Waypoints

| Property | Current Interpolation | With Waypoints |
|----------|----------------------|----------------|
| Camera orbit (azimuth, polar, distance) | Spherical lerp | Spline through spherical values |
| Camera target (look-at point) | Linear tuple3 | Spline through 3D points |
| Camera FOV | Linear lerp | Spline (usually constant) |
| Card rotation | Linear tuple3 | Spline through euler angles |
| Card position | Linear tuple3 | Spline through 3D points |

**Recommendation: All properties follow the same waypoint sequence.**

Each waypoint is a full `ViewportSnapshot`. This is consistent with the current model — a waypoint is just another "pose" the camera and card pass through. The spline evaluates all properties at once, keeping them in sync.

### Decision 3: How Waypoints Map to AnimationBlock

**Option A: Waypoints array on the block** (recommended)

```typescript
interface AnimationBlock {
  id: string
  startTime: number
  endTime: number
  startSnapshot: ViewportSnapshot
  endSnapshot: ViewportSnapshot
  easing: EasingType
  waypoints: ViewportSnapshot[]  // NEW — ordered intermediate poses
}
```

- Empty `waypoints[]` = current behavior (direct lerp between start/end)
- 1+ waypoints = spline through [start, ...waypoints, end]
- Backward compatible — existing blocks just have `waypoints: []`
- No changes to block CRUD, timeline UI, or store shape

**Option B: Replace start/end with keyframe array** — bigger refactor, breaks existing model. Not recommended for MVP.

### Decision 4: Spline Space

**Option A: Spline in spherical coords** (recommended)
- Interpolate (distance, azimuth, polar) along the spline
- Camera naturally orbits the target — no risk of going through the scene origin
- Consistent with current spherical interpolation model
- Smooth angular motion around the card

**Option B: Spline in Cartesian (world space)**
- Interpolate camera XYZ directly
- Simpler math but camera can clip through the card
- Target tracking becomes a separate problem

**Recommendation: Spherical.** The camera orbit model is what makes the current system work well. A Catmull-Rom spline through spherical coordinates gives smooth orbital arcs.

### Decision 5: Visualization

When a block with waypoints is selected, the 3D viewport should show:

1. **Path line** — Catmull-Rom curve rendered as a `<Line>` (drei) in the viewport
2. **Waypoint markers** — small spheres at each waypoint position
3. **Camera frustum** — optional, shows camera orientation at each waypoint
4. **Draggable markers** — users can drag waypoint spheres to reposition (future)

MVP: path line + waypoint markers (read-only). Draggable markers can come later.

To render the path, we evaluate the spline at N sample points and convert from spherical → cartesian for display.

### Decision 6: UX for Adding Waypoints

**Workflow:**
1. User selects a block
2. User clicks "Add Waypoint" button (in AnimationPanel or CameraPanel)
3. Viewport enters a "place waypoint" mode
4. User positions camera + card to desired pose (using OrbitControls + gizmo)
5. User clicks "Confirm Waypoint" or presses Enter
6. Waypoint is added between start and end (or at a specific index)
7. Repeat for more waypoints

**Simpler alternative for MVP:**
1. User selects a block
2. User positions camera to desired mid-pose
3. User clicks "+ Waypoint" button
4. Current viewport state is captured and appended to waypoints[]
5. Waypoints can be reordered or deleted in a list

This mirrors the existing "Edit Start / Edit End" pattern — just with additional mid-points.

---

## Architecture

### New: `src/lib/animation/catmullRom.ts`

```
catmullRomSpline(points: number[][], t: number): number[]
  - Evaluates a Catmull-Rom spline through N points at parameter t ∈ [0, 1]
  - Returns interpolated point
  - Works for any dimensionality (1D, 3D, etc.)

catmullRomSplineSnapshot(
  snapshots: ViewportSnapshot[],
  t: number
): ViewportSnapshot
  - Evaluates spline for each snapshot property independently
  - Azimuth uses angle-aware interpolation (unwrap before splining)
```

### Modified: `interpolate.ts`

```
interpolateSnapshots(a, b, t, waypoints?: ViewportSnapshot[])
  - If waypoints is empty/undefined: current behavior (direct lerp)
  - If waypoints has entries: builds [a, ...waypoints, b] and evaluates Catmull-Rom at t
```

### Modified: `types/animation.ts`

```diff
 interface AnimationBlock {
   id: string
   startTime: number
   endTime: number
   startSnapshot: ViewportSnapshot
   endSnapshot: ViewportSnapshot
   easing: EasingType
+  waypoints: ViewportSnapshot[]  // default: []
 }
```

### Modified: `keyframeStore.ts`

New actions:
- `addWaypoint(blockId: string, snapshot: ViewportSnapshot, index?: number)`
- `removeWaypoint(blockId: string, index: number)`
- `updateWaypoint(blockId: string, index: number, snapshot: ViewportSnapshot)`
- `reorderWaypoints(blockId: string, fromIndex: number, toIndex: number)`

`getSnapshotAtTime()` — pass `block.waypoints` to interpolation.

### New: `src/components/canvas/CameraPathPreview.tsx`

R3F component (inside Canvas):
- Reads selected block's [start, ...waypoints, end]
- Evaluates spline at 100 sample points
- Renders `<Line>` from drei for the camera path
- Renders small `<Sphere>` at each waypoint position (converted to cartesian)
- Only visible when a block with waypoints is selected

### Modified: AnimationPanel / CameraPanel

- "Add Waypoint" button when a block is selected
- Waypoint list (reorderable, deletable)
- Per-waypoint "Go To" button (applies snapshot to viewport for editing)

### Modified: Project serialization

- `waypoints` field added to animation blocks (optional, defaults to `[]`)
- Backward compatible — old files without waypoints load fine

---

## Touch Points

| File | Change |
|------|--------|
| `types/animation.ts` | Add `waypoints` to `AnimationBlock` |
| `lib/animation/catmullRom.ts` | **New** — Catmull-Rom spline evaluation |
| `lib/animation/catmullRom.test.ts` | **New** — spline unit tests |
| `lib/animation/interpolate.ts` | Accept optional waypoints, delegate to spline |
| `lib/animation/interpolate.test.ts` | Add waypoint interpolation tests |
| `stores/keyframeStore.ts` | Add waypoint CRUD actions, pass waypoints to interpolation |
| `stores/keyframeStore.test.ts` | Test waypoint actions |
| `components/canvas/CameraPathPreview.tsx` | **New** — 3D path visualization |
| `components/layout/panels/AnimationPanel.tsx` | Waypoint list + add/remove UI |
| `components/layout/panels/CameraPanel.tsx` | "Add Waypoint" button |
| `lib/project/projectSerializer.ts` | Ensure waypoints included |
| `lib/project/projectSerializer.test.ts` | Test waypoints in snapshot |
| `lib/project/projectDeserializer.ts` | Default `waypoints: []` for old files |
| `lib/project/projectDeserializer.test.ts` | Test backward compat |

---

## Implementation Order

### Phase A: Catmull-Rom Math (pure functions, TDD)
1. `catmullRom.ts` — spline evaluation for N-dimensional data
2. `catmullRomSplineSnapshot()` — snapshot-aware wrapper (handles azimuth angle unwrap)
3. Update `interpolateSnapshots()` to accept + use waypoints
4. Full test coverage

### Phase B: Store Integration
5. Add `waypoints: ViewportSnapshot[]` to `AnimationBlock` type
6. Add waypoint CRUD to `keyframeStore`
7. Update `getSnapshotAtTime()` to pass waypoints to interpolation
8. Update serializer/deserializer (backward compat)
9. Tests

### Phase C: UI — Add/Remove Waypoints
10. "Add Waypoint" button in CameraPanel (captures current viewport)
11. Waypoint list in AnimationPanel (delete, reorder, "Go To")
12. Visual feedback: waypoint count badge on blocks

### Phase D: 3D Path Visualization
13. `CameraPathPreview.tsx` — line + spheres in viewport
14. Only shown when a block with waypoints is selected
15. Evaluate spline at sample points, convert spherical → cartesian for display

### Phase E: Polish
16. Path line styling (color, dash pattern, opacity)
17. Waypoint markers with index numbers
18. "Clear All Waypoints" action
19. Documentation updates

---

## Open Questions

1. **Per-segment easing?** Currently easing is per-block. With waypoints, should each segment have its own easing? (Probably not for MVP — keep single block-level easing.)

2. **Azimuth unwrapping for splines.** Catmull-Rom on raw azimuth angles will produce artifacts at the ±π boundary. Need to unwrap angles before splining and re-wrap after. This is solvable but needs careful implementation.

3. **Uniform vs. non-uniform parameterization.** Equal t-spacing along the spline doesn't mean equal distance traveled (segments with tight curves move faster). For MVP, uniform is fine. Arc-length parameterization can come later for buttery-smooth constant-speed motion.

4. **Drag-to-edit waypoints in 3D.** Would be incredible UX (drag a sphere in the viewport to reshape the path) but is a significant piece of work. Defer to a later phase.

5. **Maximum waypoints per block?** Probably cap at ~10 for sanity. More than that suggests the block should be split.

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Azimuth angle wrapping bugs | High | Medium | Comprehensive angle-space tests with known edge cases |
| Spline overshooting (polar goes negative, distance goes to 0) | Medium | High | Clamp outputs, test extreme configurations |
| Performance with many waypoints + 60fps playback | Low | Low | Spline eval is O(n), trivial for <10 waypoints |
| UX confusion (too complex for users) | Medium | Medium | Start with simple "add waypoint" workflow, hide advanced features |
| Path visualization perf (many sample points) | Low | Low | 100 samples is negligible for drei `<Line>` |
