# Animation Engine Investigation

## Deep Code Audit — February 2026

**Purpose:** Identify architectural flaws, the root cause of the "zoom on rotate" bug, and all other issues in the current animation engine.

---

## 1. Architecture Overview

### System Diagram

```
┌──────────────────────────────────────────────────────────┐
│                     UI LAYER (DOM)                        │
│                                                          │
│  Timeline.tsx          AnimationPanel.tsx                 │
│  ┌──────────────┐     ┌──────────────────┐              │
│  │ Add/Delete   │     │ Block inspector   │              │
│  │ Drag/Resize  │     │ Easing selector   │              │
│  │ Playhead     │     │ Snapshot display   │              │
│  │ Play/Pause   │     │ Add Animation      │              │
│  └──────┬───────┘     └─────────┬────────┘              │
│         │                       │                        │
│         │   useAnimationShortcuts.ts (keyboard)          │
│         │                       │                        │
└─────────┼───────────────────────┼────────────────────────┘
          │                       │
          ▼                       ▼
┌──────────────────────────────────────────────────────────┐
│                    DATA LAYER (Zustand)                   │
│                                                          │
│  keyframeStore.ts                                        │
│  ┌─────────────────────────────────────────────┐        │
│  │ blocks: AnimationBlock[]                     │        │
│  │ currentTime, mode, selectedBlockId/Endpoint  │        │
│  │ addBlock, removeBlock, selectBlock           │        │
│  │ setCurrentTime (+ auto-select)               │        │
│  │ play, pause, stop, startScrubbing            │        │
│  │ getSnapshotAtTime(t) → ViewportSnapshot      │        │
│  │ getDuration() → number                       │        │
│  └─────────────────────────────────────────────┘        │
│                                                          │
│  snapshotBridgeStore.ts                                  │
│  ┌─────────────────────────────────────────────┐        │
│  │ captureSnapshot: (() → ViewportSnapshot)     │  ◄─── │ registered by 3D layer
│  └─────────────────────────────────────────────┘        │
│                                                          │
│  cameraStore.ts                                          │
│  ┌─────────────────────────────────────────────┐        │
│  │ camera: { position, target, fov }            │  ◄─── │ NOT used by animation
│  │ currentPreset, applyPreset()                 │        │
│  └─────────────────────────────────────────────┘        │
└──────────────────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────────┐
│                   3D LAYER (R3F Canvas)                   │
│                                                          │
│  Canvas3D.tsx                                            │
│  ┌─────────────────────────────────────────────┐        │
│  │ <Canvas camera={...}>                        │        │
│  │   <OrbitControls                             │        │
│  │     makeDefault                              │        │
│  │     enableDamping                            │  ◄─── │ DAMPING ENABLED
│  │     dampingFactor={0.05}                     │        │
│  │     minDistance={5}                           │        │
│  │     maxDistance={50}                          │        │
│  │   />                                         │        │
│  │   <Scene cardGroupRef={ref} />               │        │
│  │   <CameraSync />                             │        │
│  │   <AnimationPlayback cardGroupRef={ref} />   │        │
│  │ </Canvas>                                    │        │
│  └─────────────────────────────────────────────┘        │
│                                                          │
│  AnimationPlayback.tsx                                   │
│  ┌─────────────────────────────────────────────┐        │
│  │ 1. Registers captureSnapshot on mount        │        │
│  │ 2. useFrame loop:                            │        │
│  │    - playing: advance time, apply snapshot   │        │
│  │    - scrubbing: apply snapshot               │        │
│  │    - idle: one-shot apply on time change     │        │
│  │ 3. OrbitControls 'end' → auto-capture        │        │
│  │ 4. OrbitControls re-enable on mode→idle      │        │
│  └─────────────────────────────────────────────┘        │
│                                                          │
│  CreditCard.tsx                                          │
│  ┌─────────────────────────────────────────────┐        │
│  │ <group ref={groupRef}>                       │        │
│  │   <mesh> (body)   <mesh> (front)             │        │
│  │   <mesh> (back)   <EMVChip/>                 │        │
│  │ </group>                                     │        │
│  └─────────────────────────────────────────────┘        │
└──────────────────────────────────────────────────────────┘
```

### Data Flow: Snapshot Capture

```
User drags camera (OrbitControls)
  │
  ▼
OrbitControls mutates:           OrbitControls fires:
  camera.position                  'change' event (per frame)
  controls.target                  'end' event (on release)
  (camera.fov unchanged — OC
   uses distance, not FOV)
  │                                     │
  │                                     ▼
  │                              AnimationPlayback.flushSnapshot()
  │                                     │
  │                                     ▼ (if mode=idle && endpoint selected)
  │                              captureSnapshot()
  │                                reads:
  │                                  camera.position       → cameraPosition
  │                                  controls.target       → cameraTarget
  │                                  camera.fov            → cameraFov
  │                                  cardGroupRef.rotation → cardRotation
  │                                     │
  │                                     ▼
  │                              updateBlockStart/EndSnapshot()
  │                                     │
  │                                     ▼
  │                              keyframeStore.blocks[i].startSnapshot
  │                              or endSnapshot is updated
  └─────────────────────────────────────┘
```

### Data Flow: Playback

```
User clicks Play
  │
  ▼
keyframeStore.play()
  mode = 'playing'
  │
  ▼
AnimationPlayback.useFrame() (every frame, ~60fps)
  │
  ├── Advance time: currentTime += delta * playbackRate
  ├── getSnapshotAtTime(currentTime)
  │     │
  │     ├── Find which block contains currentTime
  │     ├── rawT = (time - startTime) / (endTime - startTime)
  │     ├── easedT = easingFunctions[easing](rawT)
  │     └── return interpolateSnapshots(startSnap, endSnap, easedT)
  │               │
  │               ├── lerpTuple3(cameraPosition A, B, easedT)  ◄─── BUG SOURCE
  │               ├── lerpTuple3(cameraTarget A, B, easedT)
  │               ├── lerp(cameraFov A, B, easedT)
  │               └── lerpTuple3(cardRotation A, B, easedT)
  │
  ▼
Apply snapshot to Three.js objects:
  camera.position.set(...)
  camera.fov = ...
  camera.updateProjectionMatrix()
  controls.target.set(...)
  controls.update()                 ◄─── BUG SOURCE #2
  cardGroupRef.rotation.set(...)
```

---

## 2. The "Zoom on Rotate" Bug — Root Cause Analysis

### The Problem

User creates a block where:
- **Start pose:** Camera at some position, card at rotation A
- **End pose:** Camera at same position, card at rotation B (just rotated via OrbitControls)

Expected: card rotates smoothly, camera stays put.
Actual: card rotates **and the camera appears to zoom in/out**.

### Root Cause #1: OrbitControls ≠ Camera Position

**This is the fundamental architectural flaw.**

OrbitControls works in **spherical coordinates** around a target point:
- `distance` (radius from target)
- `theta` (horizontal angle)
- `phi` (vertical angle)

When the user "rotates the camera" by dragging, OrbitControls changes **theta and phi**, which causes `camera.position` to move along a sphere. The distance stays constant.

**But our snapshot captures `camera.position` in Cartesian (x, y, z).**

Example:
```
Start: user looks at card from front
  camera.position = [0, 0, 12]   (on Z-axis, distance=12)
  camera.target   = [0, 0, 0]

End: user orbits to the right (OrbitControls drag)
  camera.position = [12, 0, 0]   (on X-axis, distance=12)
  camera.target   = [0, 0, 0]
```

When we linearly interpolate `camera.position`:
```
t=0.0: [0,  0, 12]  — distance from origin = 12 ✓
t=0.5: [6,  0,  6]  — distance from origin = √(36+36) = 8.49 ✗ ZOOMED IN!
t=1.0: [12, 0,  0]  — distance from origin = 12 ✓
```

**Linear interpolation of Cartesian positions cuts through the sphere**, creating a chord instead of an arc. At the midpoint, the camera is closer to the target — it appears to zoom in.

This is the **primary cause** of the zoom-on-rotate bug.

```
Top-down view (Y=0 plane):

                   Z
                   │
                   │  Start [0,0,12]
                   ●
                  ╱│
                ╱  │
      Arc     ╱    │
     (correct)     │
            ╱      │  Chord
          ╱        │  (our interpolation)
        ╱          │
      ╱            │
  ● ─ ─ ─ ─ ─ ─ ─ ● Midpoint [6,0,6]
End [12,0,0]       │  distance = 8.49
                   │  (should be 12)
  ──────────────────── X
```

### Root Cause #2: `controls.update()` During Playback With Damping

In `AnimationPlayback.useFrame()`, after setting `camera.position` and `controls.target`, we call:
```typescript
orbitControls.update()
```

OrbitControls has `enableDamping = true` with `dampingFactor = 0.05`. When `update()` is called, OrbitControls reads the camera position, computes its internal spherical state, and **applies damping**. Even though OrbitControls is disabled (`enabled = false`), calling `update()` still processes the damping.

This means:
1. We set `camera.position` to our interpolated value
2. We call `controls.update()`
3. OrbitControls adjusts the camera position slightly (damping toward its internal target)
4. The actual camera position is not exactly what we set

This causes subtle drift and jitter during playback.

### Root Cause #3: FOV Is Captured But Shouldn't Change

OrbitControls does **not** change FOV. It changes camera distance (dolly in/out). Our `captureSnapshot` captures `camera.fov`, but since FOV never changes via OrbitControls interaction, both snapshots will have the same FOV.

However, if the user manually changes FOV through some panel (e.g. CameraPanel), or if the initial Canvas FOV differs from what OrbitControls reads, then FOV would be different. This is not the main bug, but it's worth noting that **FOV interpolation is generally unnecessary** for orbit-based camera controls.

### Root Cause #4: `cardRotation` Is Always [0,0,0]

The card group's rotation is only ever set by `AnimationPlayback` during playback. There is **no UI for rotating the card independently**. The CreditCard component doesn't set rotation. The cardStore only manages orientation (horizontal/vertical) and thickness.

This means:
- `captureSnapshot()` reads `cardGroupRef.current.rotation` → always `[0, 0, 0]` unless a previous animation set it
- When user "rotates the card" via OrbitControls, they're actually **rotating the camera around the card**, not rotating the card itself
- Both `startSnapshot.cardRotation` and `endSnapshot.cardRotation` are `[0, 0, 0]`
- The only thing that changes is `cameraPosition` and `cameraTarget`

So the "rotate the card" animation is entirely driven by **camera position interpolation**, which falls victim to Root Cause #1.

---

## 3. Full Inventory of Flaws

### CRITICAL: Cartesian Camera Interpolation (Root Cause #1)

**Severity:** Critical — Breaks the core animation experience
**Location:** `interpolateSnapshots()` in `interpolate.ts`
**Problem:** Linear interpolation of `camera.position` (Cartesian x,y,z) produces chord paths instead of arc paths when the camera orbits around the target.
**Correct fix:** Interpolate in spherical coordinates (distance, theta, phi) relative to the target, or use a higher-level representation (orbit angles + distance).

### HIGH: OrbitControls.update() Called During Playback

**Severity:** High — Causes subtle drift
**Location:** `AnimationPlayback.tsx`, line 185
**Problem:** `orbitControls.update()` is called every frame during playback, even though OrbitControls is disabled. With damping enabled, this can adjust the camera position after we've set it.
**Correct fix:** Don't call `orbitControls.update()` during playback. Only set the target directly. Or call `update()` but ensure damping doesn't interfere (e.g. set `dampingFactor=0` during playback, or skip `update()`).

### HIGH: Snapshot Model Conflates Camera Orbit With Card Rotation

**Severity:** High — Conceptual model mismatch
**Location:** `ViewportSnapshot` type in `animation.ts`
**Problem:** The snapshot stores `cameraPosition` + `cameraTarget` (Cartesian) + `cardRotation`. But OrbitControls works in spherical coordinates. User "rotation" is actually orbit, not card rotation. The `cardRotation` field is essentially dead — always `[0,0,0]` unless previously animated.
**What Rotato does:** Rotato captures **device rotation** (the object itself rotates) and **camera orbit angles** separately. Our system only captures camera position/target.
**Correct fix:** The ViewportSnapshot should store orbit parameters: `{ orbitTheta, orbitPhi, orbitDistance, orbitTarget, cameraFov, cardRotation }`. Or convert to/from spherical at capture/apply time.

### MEDIUM: Auto-Capture Fires on Programmatic Camera Moves

**Severity:** Medium — Can corrupt snapshot data in edge cases
**Location:** `AnimationPlayback.tsx`, flushSnapshot on 'end' event
**Problem:** When the one-shot idle apply moves the camera (e.g. user clicks timeline), OrbitControls detects the position change and may fire 'end' event. The flushSnapshot handler checks `mode !== 'idle'` — but the one-shot apply happens IN idle mode. So the auto-capture could fire immediately after a one-shot apply and write the applied snapshot back to the store. This is usually a no-op (same data), but if damping alters the position slightly, the saved snapshot would be different from the original.
**Correct fix:** Add a flag that suppresses auto-capture for a short time after a programmatic camera move (one-shot apply).

### MEDIUM: No Card Rotation UI

**Severity:** Medium — Limits animation expressiveness
**Location:** Missing feature
**Problem:** There is no way to rotate the card independently from the camera. The `cardRotation` field in `ViewportSnapshot` exists but is always `[0,0,0]`. For "flip the card" animations, users must orbit the camera 180° around (which triggers the Cartesian interpolation bug). In Rotato, the device itself can be rotated.
**Correct fix:** Add a card rotation control (e.g. sliders or direct-manipulation gizmo) that modifies `cardGroupRef.rotation`. Then `captureSnapshot` would capture actual card rotation values.

### MEDIUM: CameraSync and Animation Can Conflict

**Severity:** Medium — Potential race condition
**Location:** `CameraSync.tsx` + `AnimationPlayback.tsx`
**Problem:** `CameraSync` subscribes to `cameraStore` and imperatively sets camera position when a preset changes. `AnimationPlayback` also sets camera position. If a user applies a camera preset during or after creating an animation, the two components fight over camera control. There is no coordination between them.
**Correct fix:** Disable CameraSync preset application while animation has blocks, or make camera presets go through the animation system.

### LOW: Euler Angle Interpolation Limitations

**Severity:** Low — Only affects >180° rotations
**Location:** `interpolate.ts`, `lerpTuple3` for `cardRotation`
**Problem:** Component-wise Euler lerp doesn't handle rotations >180° correctly (takes the long path). The code comments acknowledge this. For MVP credit card animations (turntable), this is acceptable. For flip animations (180°), it could cause issues.
**Correct fix:** Use quaternion slerp for card rotation interpolation.

### LOW: `stopScrubbing()` Doesn't Auto-Select

**Severity:** Low — Inconsistent with pause/stop behavior
**Location:** `keyframeStore.ts`, `stopScrubbing()`
**Problem:** `pause()` and `stop()` auto-select the nearest endpoint. `stopScrubbing()` just sets `mode = 'idle'` without auto-selecting. This means after scrubbing, the selection might not match the playhead position.
**Correct fix:** Add `findNearestEndpoint` call to `stopScrubbing`.

### LOW: `commitActiveEndpoint` Is Redundant With Auto-Capture

**Severity:** Low — Dead code / confusion
**Location:** `Timeline.tsx` (multiple drag handlers)
**Problem:** After implementing OrbitControls 'end' auto-capture, the manual `commitActiveEndpoint` calls in drag handlers are mostly redundant. They still serve as a safety net for non-orbit changes (e.g. card rotation via panels — which don't exist yet), but they add complexity and confusion about which system is responsible for saving snapshots.
**Correct fix:** Remove or consolidate once card rotation UI is implemented.

---

## 4. ViewportSnapshot Data Model Analysis

### Current Model

```typescript
interface ViewportSnapshot {
  cameraPosition: [number, number, number]  // Cartesian x,y,z
  cameraTarget:   [number, number, number]  // Cartesian x,y,z
  cameraFov:      number                    // Degrees
  cardRotation:   [number, number, number]  // Euler x,y,z (radians)
}
```

### Why This Model Is Wrong for Orbit Cameras

OrbitControls internally stores:
```
spherical.radius    = distance from target
spherical.theta     = horizontal angle (azimuth)
spherical.phi       = vertical angle (polar)
target              = Vector3 look-at point
```

When the user drags to orbit, only `theta` and `phi` change. The `radius` stays constant. But our snapshot captures the resulting Cartesian `camera.position`, which is derived from these spherical values.

**Linear interpolation of spherical parameters produces arcs.**
**Linear interpolation of Cartesian positions produces chords.**

### Proposed Model

```typescript
interface ViewportSnapshot {
  // Camera orbit (matches OrbitControls internal state)
  orbitDistance: number                     // Spherical radius
  orbitAzimuth: number                     // Spherical theta (horizontal angle)
  orbitPolar:   number                     // Spherical phi (vertical angle)
  orbitTarget:  [number, number, number]   // Look-at point

  // Camera lens
  cameraFov: number                        // Degrees

  // Card transform (independent from camera)
  cardRotation: [number, number, number]   // Euler x,y,z (radians)
}
```

Benefits:
- Orbiting interpolates correctly (arc, not chord)
- Distance stays constant unless explicitly changed
- FOV only changes if explicitly changed
- Card rotation is truly independent

### Conversion

Capture:
```
theta = Math.atan2(camera.position.x - target.x, camera.position.z - target.z)
phi   = Math.acos(clamp((camera.position.y - target.y) / distance, -1, 1))
distance = camera.position.distanceTo(target)
```

Apply:
```
camera.position.x = target.x + distance * sin(phi) * sin(theta)
camera.position.y = target.y + distance * cos(phi)
camera.position.z = target.z + distance * sin(phi) * cos(theta)
```

---

## 5. Component-by-Component Audit

### `interpolate.ts` — Snapshot Interpolation

```typescript
export function interpolateSnapshots(a, b, t): ViewportSnapshot {
  return {
    cameraPosition: lerpTuple3(a.cameraPosition, b.cameraPosition, t),  // ← CHORD BUG
    cameraTarget:   lerpTuple3(a.cameraTarget, b.cameraTarget, t),
    cameraFov:      lerp(a.cameraFov, b.cameraFov, t),
    cardRotation:   lerpTuple3(a.cardRotation, b.cardRotation, t),
  }
}
```

**Issues:**
1. `cameraPosition` lerp produces chords (Root Cause #1)
2. `cameraTarget` lerp is fine (target usually doesn't move)
3. `cameraFov` lerp is fine (FOV usually doesn't change)
4. `cardRotation` lerp is fine for small angles, breaks at >180°

### `AnimationPlayback.tsx` — Playback Engine

**Issues:**
1. Calls `orbitControls.update()` during playback (Root Cause #2)
2. Doesn't suppress auto-capture after one-shot applies
3. Damping can interfere with programmatic camera positioning
4. One-shot idle apply and auto-capture can interact unpredictably

### `keyframeStore.ts` — Data Layer

**Issues:**
1. `getSnapshotAtTime()` is pure and correct for the current model
2. `addBlock()` creates hold blocks where `startSnapshot === endSnapshot` (same reference). With Immer, this is fine (structural sharing), but updating one endpoint doesn't affect the other because Immer creates new objects on mutation.
3. `setCurrentTime` auto-selects on every call except during playback. During scrubbing, this means the selected endpoint changes rapidly as the user drags. This is correct behavior but worth noting.

### `Canvas3D.tsx` — OrbitControls Configuration

```tsx
<OrbitControls
  makeDefault
  target={camera.target}
  enableDamping
  dampingFactor={0.05}
  minDistance={5}
  maxDistance={50}
  maxPolarAngle={Math.PI / 2}
/>
```

**Issues:**
1. `enableDamping` + `dampingFactor={0.05}`: OrbitControls smoothly interpolates to target position. When animation playback sets camera position directly, the next `update()` call applies damping, slightly adjusting the position.
2. `target={camera.target}`: This is a one-time prop. After mount, the target is only updated by `CameraSync` or `AnimationPlayback`. There's no two-way sync from OrbitControls back to cameraStore.
3. `minDistance={5}`, `maxDistance={50}`: These constraints apply during interactive use. During playback, we bypass OrbitControls by setting camera.position directly, so these constraints are NOT enforced on animated positions.

### `CameraSync.tsx` — Preset Application

**Issues:**
1. Only fires when `cameraStore.currentPreset` changes — doesn't conflict with animation in practice, but there's no explicit guard.
2. Doesn't update FOV (only position and target).

---

## 6. Timing & Frame Order Analysis

Each frame during playback executes in this order:

```
Frame N:
  1. R3F calls useFrame callbacks in order of registration
  2. AnimationPlayback.useFrame runs:
     a. Read state: currentTime, mode, etc.
     b. Advance time: setCurrentTime(nextTime)
        └── This triggers auto-select (during playing, auto-select is skipped ✓)
     c. getSnapshotAtTime(currentTime)
     d. Apply to Three.js objects:
        - camera.position.set(...)
        - camera.fov = ...; updateProjectionMatrix()
        - orbitControls.target.set(...)
        - orbitControls.enabled = false
        - orbitControls.update()          ← DAMPING APPLIES HERE
        - cardGroupRef.rotation.set(...)
     e. If justFinished: pause()
  3. R3F renders the frame with the (potentially damping-adjusted) camera

  Note: OrbitControls also has its own update in the R3F loop.
  Since OrbitControls has makeDefault and enableDamping, R3F calls
  controls.update() automatically via useFrame. This is a SECOND
  update() call per frame, in addition to the one in AnimationPlayback.
```

**Critical finding:** OrbitControls with `makeDefault` registers its own `useFrame` that calls `update()`. Combined with the explicit `update()` in AnimationPlayback, **`orbitControls.update()` is called TWICE per frame during playback.** Even with `enabled = false`, the damping logic may still process.

---

## 7. Reproduction & Verification

### How to reproduce the zoom bug:

1. Open the app with default camera (front view, position [0, 0, 12])
2. Click "Add Animation" — creates a hold block, end endpoint selected
3. Use OrbitControls to orbit the camera ~90° to the right
   - Camera position moves from [0, 0, 12] to approximately [12, 0, 0]
   - OrbitControls maintains distance = 12 throughout
4. The auto-capture saves the new camera position to the end snapshot
5. Press Play
6. **Observe:** The camera appears to zoom in at the midpoint, then zoom back out
   - This is because lerp([0,0,12], [12,0,0], 0.5) = [6,0,6], which has distance 8.49
   - 8.49 < 12, so the camera is closer to the card = "zoomed in"

### Expected behavior:

The camera should arc smoothly around the card at constant distance 12, because that's what OrbitControls does when the user drags.

---

## 8. Recommendations (Priority Order)

### P0: Fix Camera Interpolation

Replace Cartesian interpolation with spherical interpolation. This is the single most impactful fix.

**Approach A: Convert at capture/apply time** (minimal changes)
- In `captureSnapshot`: convert camera.position to spherical (distance, theta, phi)
- In `interpolateSnapshots`: lerp distance, theta, phi independently
- In `applySnapshot`: convert spherical back to camera.position
- Requires changing `ViewportSnapshot` type

**Approach B: Convert at interpolation time** (no type change)
- Keep `ViewportSnapshot` as Cartesian
- In `interpolateSnapshots`: convert both positions to spherical, lerp, convert back
- More math per frame but no data migration

**Approach A is cleaner.** The data model should match the interaction model.

### P1: Stop Calling `orbitControls.update()` During Playback

During playback, we set the camera position and target directly. We should NOT call `orbitControls.update()` because:
1. It applies damping
2. It's called twice per frame (once by us, once by R3F's makeDefault)
3. It can adjust the position we just set

Instead, just set `target` directly without calling `update()`. The target will be correct for when controls are re-enabled.

### P2: Add a Card Rotation Mechanism

Currently, "rotating the card" actually means "orbiting the camera." This is unintuitive and triggers the interpolation bug. Adding direct card rotation would:
1. Make `cardRotation` in the snapshot actually meaningful
2. Enable true card-flip animations without camera movement
3. Match Rotato's model where device rotation and camera orbit are separate

### P3: Suppress Auto-Capture During Programmatic Camera Moves

Add a `suppressAutoCapture` ref that is set to true before one-shot applies and reset after. The 'end' event handler checks this flag before capturing.

---

## 9. Summary Table

| Issue | Severity | Root Cause | Fix Complexity |
|-------|----------|------------|----------------|
| Zoom on rotate (chord interpolation) | **CRITICAL** | Cartesian lerp for orbit camera | Medium (spherical conversion) |
| OrbitControls.update() during playback | **HIGH** | Damping + double update | Low (remove update call) |
| No card rotation UI | **HIGH** | Missing feature | Medium (add gizmo/sliders) |
| Snapshot model mismatch | **HIGH** | Cartesian vs spherical | Medium (type + conversion) |
| Auto-capture on programmatic moves | MEDIUM | Missing suppression flag | Low |
| CameraSync vs Animation conflict | MEDIUM | No coordination | Low (disable during anim) |
| Euler angle >180° | LOW | lerp vs slerp | Low (quaternion conversion) |
| stopScrubbing no auto-select | LOW | Missing logic | Trivial |
| commitActiveEndpoint redundancy | LOW | Legacy code | Trivial (cleanup) |

---

## 10. Key Takeaway

**The animation engine's data model was designed around Cartesian coordinates, but the camera is controlled by OrbitControls which operates in spherical coordinates.** This mismatch is the root cause of the zoom bug and will cause increasing pain as more complex animations are attempted.

The fix is to **align the snapshot data model with how OrbitControls actually works**: store orbit parameters (distance, azimuth, polar angle) rather than derived Cartesian positions. This makes interpolation correct by construction and eliminates the entire class of "chord vs arc" bugs.
