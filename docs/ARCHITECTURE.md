# Credit Card Studio - System Architecture

**Last Updated:** February 18, 2026

---

## File Map

```
src/
├── App.tsx                          # Entry: Layout + useAutoSave + RecoveryDialog + Toaster
├── main.tsx                         # ReactDOM mount
├── index.css                        # Tailwind + CSS variables
│
├── components/
│   ├── canvas/                      # 3D scene (React Three Fiber)
│   │   ├── Canvas3D.tsx             # R3F Canvas wrapper + OrbitControls + ContactShadows + GizmoControls + gridHelper; alpha:true + preserveDrawingBuffer:true for export
│   │   ├── CameraSync.tsx           # Syncs cameraStore presets → Three.js camera + OrbitControls
│   │   ├── SceneBackgroundSync.tsx  # Manages scene.background (solid/gradient/image) when HDRI bg is hidden
│   │   ├── AnimationPlayback.tsx    # Registers capture/apply with snapshotBridge, drives playback via useFrame
│   │   ├── Scene.tsx                # Orchestrator: Environment + Lights + CreditCard + PostProcessing
│   │   ├── CreditCard.tsx           # 3-mesh card: body + frontFace + backFace + EMVChip + position from cardStore
│   │   ├── EMVChip.tsx              # Chip mesh (gold/silver/black)
│   │   ├── ElementMesh.tsx          # 3D mesh for compositor elements (text/logo) on card
│   │   ├── ElementRenderer.tsx      # Renders all visible compositor elements
│   │   ├── Environment.tsx          # HDRI environment (drei)
│   │   ├── Lights.tsx               # 3-point lighting (key, fill, rim, ambient)
│   │   ├── PostProcessing.tsx       # N8AO + Bloom + ToneMapping
│   │   ├── CanvasErrorBoundary.tsx  # WebGL failure fallback
│   │   └── CanvasLoader.tsx         # Suspense loading state
│   │
│   ├── design/                      # Design compositor (2D sidebar + 3D elements)
│   │   ├── DesignPanel.tsx          # Panel composition: FaceToggle + Canvas + Toolbar + Settings
│   │   ├── DesignCanvas.tsx         # 2D card preview with draggable elements
│   │   ├── DesignElement.tsx        # 2D draggable element with resize handles
│   │   ├── ElementSettings.tsx      # Property editor: color, material presets, PBR sliders, transform
│   │   ├── ElementToolbar.tsx       # Add text/image buttons with file upload
│   │   └── FaceToggle.tsx           # Front/back card face switch
│   │
│   ├── layout/                      # App shell
│   │   ├── Layout.tsx               # Toolbar + CanvasArea + Sidebar + Timeline
│   │   ├── Toolbar.tsx              # File/View/Help menus + Export button
│   │   ├── CanvasArea.tsx           # Canvas3D container + grid toggle + gizmo cycle button
│   │   ├── Sidebar.tsx              # NavRail + ContentPanel
│   │   ├── SidebarNavRail.tsx       # 6 icon tabs: Surface, Design, Render, Scene, Camera, Animate
│   │   ├── SidebarContentPanel.tsx  # Switches panel by activeView
│   │   ├── Timeline.tsx             # Block-based animation timeline: playhead, blocks, playback controls
│   │   └── panels/
│   │       ├── SurfacePanel.tsx     # Card + Colors + Materials + Textures
│   │       ├── DesignPanel.tsx      # Re-exports design/DesignPanel
│   │       ├── RenderingPanel.tsx   # Post-processing controls
│   │       ├── ScenePanel.tsx       # Environment + HDRI + Background (solid/gradient/image) + Lighting
│   │       ├── CameraPanel.tsx      # Camera presets + snapshot editing for animation endpoints
│   │       ├── AnimationPanel.tsx   # Block list, easing, add/remove/duplicate/reverse blocks
│   │       └── surface/
│   │           ├── CardSection.tsx              # Orientation, thickness, EMV chip
│   │           ├── SurfaceColorsSection.tsx      # Color pickers (front/back/core)
│   │           ├── MaterialPresetsSection.tsx    # Preset grid (glossy, matte, metal, carbon)
│   │           ├── MaterialPropertiesSection.tsx # PBR sliders (metalness, roughness, clearcoat)
│   │           └── TextureSection.tsx            # Texture preset grid, UV controls, displacement
│   │
│   ├── canvas/
│   │   └── ExportCaptureController.tsx  # Inside <Canvas>: registers CaptureFunction with exportStore; drives frame-by-frame gl.render + encoder during export
│   │
│   └── ui/                          # Reusable UI primitives
│       ├── button.tsx, slider.tsx, input.tsx, label.tsx, select.tsx, checkbox.tsx
│       ├── dialog.tsx, dropdown-menu.tsx, context-menu.tsx, scroll-area.tsx
│       ├── alert.tsx, progress.tsx, AccordionSection.tsx
│       ├── ColorPickerPopover.tsx    # HEX/RGB color picker
│       ├── BackgroundPresetGallery.tsx # Background preset thumbnails
│       ├── GradientStopEditor.tsx    # Gradient color stop editor
│       ├── SavePresetDialog.tsx      # Save custom background preset
│       ├── TextureSelector.tsx       # Preset grid with thumbnails
│       ├── TextureUploadDialog.tsx   # Drag-and-drop bundle upload
│       ├── TextureFileMappingUI.tsx  # Smart file-to-map assignment
│       ├── TextureFilePreview.tsx    # Upload preview thumbnails
│       ├── UVTransformControls.tsx   # Scale/offset/rotation sliders
│       ├── PostProcessingControls.tsx
│       ├── ExportDialog.tsx          # Video export UI: format/quality/FPS/transparency/progress/done/error states
│       ├── UnsavedChangesDialog.tsx  # "Save / Don't Save / Cancel" dialog
│       ├── SaveAsDialog.tsx          # Project name input dialog
│       └── RecoveryDialog.tsx        # Auto-save recovery on startup
│
├── stores/                          # Zustand state (all use Immer)
│   ├── index.ts                     # Barrel: all store hooks
│   ├── types.ts                     # Shared store types (Vec3)
│   ├── compositorStore.ts           # Element compositor: CRUD, selection, ordering, assets
│   ├── materialStore.ts             # PBR surfaces + composes texture/preset slices
│   ├── textureStore.ts              # Texture slice: loading, UV, displacement
│   ├── customPresetStore.ts         # Custom preset slice: IndexedDB persistence
│   ├── cardStore.ts                 # Orientation, thickness, position, rotation
│   ├── chipStore.ts                 # EMV chip color, visibility
│   ├── sceneStore.ts                # HDRI environment + lighting + background + showGrid + gizmoMode
│   ├── cameraStore.ts               # Camera position, presets
│   ├── postProcessingStore.ts       # N8AO, Bloom, AA settings
│   ├── projectStore.ts              # Project name, dirty state, createdAt, lastAutoSavedAt, fileHandle
│   ├── sidebarStore.ts              # Active sidebar view
│   ├── keyframeStore.ts             # Block-based animation: blocks, playback, scrubbing, selection
│   ├── snapshotBridgeStore.ts       # Bridge: capture/apply viewport snapshot functions
│   ├── viewportStore.ts             # Output format: aspectRatioId (used by export)
│   └── exportStore.ts               # Video export state machine (idle/capturing/encoding/done/error/cancelled), settings, progress, AbortController, CaptureFunction bridge
│
├── types/                           # TypeScript interfaces
│   ├── index.ts                     # Barrel export
│   ├── compositor.ts               # CompositorElement, ElementMaterial, TextData, LogoData
│   ├── material.ts                  # PBRMaterialOptions, SurfaceMaterialOptions, MaterialPresetName
│   ├── texture.ts                   # TexturePreset, SurfaceTextureState, LoadedTextures, StoredCustomPreset
│   ├── card.ts                      # CardOrientation
│   ├── chip.ts                      # ChipColor, CHIP_COLORS
│   ├── environment.ts               # EnvironmentSettings, EnvironmentPreset, BackgroundMode, SceneBackground
│   ├── lighting.ts                  # LightSettings, DEFAULT_LIGHTING
│   ├── scene.ts                     # CameraState
│   ├── postProcessing.ts            # PostProcessingSettings, SSAOSettings, BloomSettings
│   ├── project.ts                   # ProjectFile, ProjectMetadata, version/extension constants (v3)
│   ├── animation.ts                 # ViewportSnapshot, AnimationBlock, EasingType, AnimationMode
│   ├── export.ts                    # ExportFormat, ExportQuality, ExportFps, ExportSettings, ExportProgress, ExportState, ALPHA_FORMATS, DEFAULT_EXPORT_SETTINGS
│   ├── ffmpeg-core-mt.d.ts          # Type declaration for @ffmpeg/core-mt
│   └── file-system-access.d.ts     # File System Access API type declarations
│
├── lib/                             # Pure logic (no React)
│   ├── utils.ts                     # cn() classname helper
│   ├── geometry/
│   │   ├── createCardGeometry.ts    # ISO 7810 card: body + frontFace + backFace
│   │   └── createRoundedRectShape.ts
│   ├── materials/
│   │   ├── createPBRMaterial.ts     # Create + updatePBRMaterial (in-place)
│   │   ├── materialPresets.ts       # 4 presets: glossyPlastic, mattePlastic, brushedMetal, carbonFiber
│   │   └── validation.ts           # validatePBRConfig, PBR_CONSTRAINTS
│   ├── textures/
│   │   ├── applyTextures.ts         # Apply/clear texture maps on THREE.MeshPhysicalMaterial
│   │   ├── textureLoader.ts         # Load preset textures (color, normal, roughness, metalness, ao, displacement)
│   │   ├── textureValidation.ts     # File type/size validation
│   │   ├── textureBundleParser.ts   # Smart filename detection (_Color, _Normal, etc.)
│   │   └── textureMapping.ts        # Filename → map type mapping
│   ├── elements/
│   │   └── coordinateConversion.ts  # Normalized ↔ world coords, font size ↔ normalized height
│   ├── colors/
│   │   └── colorUtils.ts            # hexToRgb, rgbToHex, isValidHex
│   ├── canvas/
│   │   ├── imageTexture.ts          # Image texture loading for backgrounds
│   │   ├── gradientTexture.ts       # Gradient texture generation
│   │   └── effects/
│   │       └── compositeEffects.ts  # Composite effect utilities
│   ├── storage/
│   │   ├── textureStorage.ts        # IndexedDB CRUD for custom texture blobs
│   │   ├── projectStorage.ts        # IndexedDB auto-save drafts (save/load/clear)
│   │   └── backgroundPresetsDB.ts   # IndexedDB for custom background presets
│   ├── project/
│   │   ├── index.ts                 # Barrel export
│   │   ├── projectSerializer.ts     # createProjectSnapshot() — collects all store state
│   │   ├── projectDeserializer.ts   # validateProjectFile() + loadProjectSnapshot()
│   │   ├── projectFileIO.ts         # download, parse, openFileDialog + FSAA
│   │   └── projectActions.ts        # saveProject(), saveProjectAs(), openProject(), newProject()
│   ├── animation/
│   │   ├── interpolate.ts           # interpolateSnapshots() — spherical camera + card position lerp
│   │   ├── spherical.ts             # cartesianToSpherical / sphericalToCartesian for camera orbit
│   │   └── easing.ts                # cubicBezier + named easing presets (linear, ease-in-out, etc.)
│   ├── viewport/
│   │   ├── aspectRatioUtils.ts      # getPresetById(), getAspectRatioCssValue() — pure, no React
│   │   └── aspectRatioUtils.test.ts # Unit tests for pure functions
│   ├── export/
│   │   ├── index.ts                 # createEncoder() factory; re-exports FrameEncoder interface + utils
│   │   ├── resolutionUtils.ts       # computeExportDimensions() — quality × aspect ratio → even pixel W/H; getFrameTimestamps()
│   │   ├── frameCapture.ts          # runCaptureLoop(): resize gl, disable OrbitControls, render each frame, stream to encoder, restore; FrameEncoder interface
│   │   └── encoders/
│   │       ├── webcodecs.ts         # MP4 (H.264), WebM (VP9+alpha), HEVC with Alpha via WebCodecs API + mp4-muxer/webm-muxer
│   │       └── ffmpeg.ts            # ProRes 4444 with Alpha via @ffmpeg/ffmpeg WASM
│   └── performance/
│       ├── PerformanceMonitor.ts    # FPS, frame time, memory tracking
│       └── usePerformance.ts        # React hook wrapper
│
├── hooks/
│   ├── useTextureHydration.ts       # On mount: load custom presets from IndexedDB
│   ├── useAnimationShortcuts.ts     # Space, Delete, K, Home/End, Arrows, G/R/Esc gizmo shortcuts
│   ├── useProjectShortcuts.ts       # Cmd/Ctrl+S/Shift+S/O/N keyboard shortcuts
│   ├── useProjectDirtyTracking.ts   # Subscribe to all stores → markDirty on change
│   ├── useAutoSave.ts               # Debounced 30s auto-save to IndexedDB when dirty
│   └── useViewShortcuts.ts          # 1-4, 0 camera preset keyboard shortcuts
│
└── constants/
    ├── cardDimensions.ts            # ISO 7810 dimensions, thickness presets
    ├── chipDimensions.ts            # EMV chip size/position
    ├── elementMaterialPresets.ts    # Element PBR presets (gold/silver/copper foil, holographic)
    ├── environmentPresets.ts        # 5 HDRI presets (studio, colorful, docklands, metro, evening)
    ├── backgroundPresets.ts         # Built-in background presets (solid, gradient, image)
    ├── lightingConfig.ts            # Default 3-point light settings
    ├── aspectRatios.ts              # ASPECT_RATIO_PRESETS, AspectRatioId, DEFAULT_ASPECT_RATIO_ID
    ├── cameraPresets.ts             # front, back, angle, top positions
    ├── sceneConfig.ts               # Camera FOV, contact shadow config, renderer settings
    └── texturePresets.ts            # 6 PBR texture sets (Gold Paint, Metal 057B, etc.)
```

---

## Store Architecture

All stores use Zustand + Immer. `materialStore` composes two slices via the Zustand slice pattern:

```
useMaterialStore (materialStore.ts)
├── Material Properties Slice       → surfaces, currentPreset, per-surface setters
├── Texture Slice (textureStore.ts) → textures, loadedTextures, textureLoading, UV/displacement actions
└── Custom Preset Slice (customPresetStore.ts) → customPresets, blobURLs, IndexedDB persistence

useCompositorStore   → elements[], selectedId, activeFace, assets[] (CRUD, selection, ordering, library)
useCardStore         → orientation, thickness, position: Vec3, rotation: Vec3
useChipStore         → color (gold/silver/black), visible
useSceneStore        → environment (HDRI preset, intensity), lights, background (solid/gradient/image), showGrid, gizmoMode
useCameraStore       → camera (position, target, fov), currentPreset
usePostProcessingStore → N8AO, Bloom, AA settings
useProjectStore      → name, isDirty, createdAt, lastAutoSavedAt, fileHandle
useSidebarStore      → activeView (surface | design | rendering | scene | camera | animation)

useKeyframeStore     → blocks: AnimationBlock[], currentTime, isPlaying, isLooping, playbackRate,
                       mode ('idle' | 'playing' | 'scrubbing' | 'editStart' | 'editEnd'),
                       selectedBlockId, selectedEndpoint
                       Actions: addBlock, removeBlock, duplicateBlock, reverseBlock, updateBlockTimes,
                       updateBlockEasing, updateBlockStartSnapshot, updateBlockEndSnapshot,
                       play, pause, stop, setCurrentTime, toggleLoop, setPlaybackRate,
                       getDuration, getSnapshotAtTime, startScrubbing, stopScrubbing

useSnapshotBridgeStore → captureSnapshot: () => ViewportSnapshot | null,
                         applySnapshot: (snapshot: ViewportSnapshot) => void
                         Exported: commitActiveEndpointToStore() — captures current viewport

useViewportStore     → aspectRatioId: AspectRatioId (default: '16:9')
                       setAspectRatio(id) / reset()

useExportStore       → settings: { format, quality, fps, transparentBackground }
                       status: 'idle' | 'capturing' | 'encoding' | 'done' | 'error' | 'cancelled'
                       progress: { framesEncoded, totalFrames, phase }
                       error: string | null
                       _abortController: AbortController (internal, for cancellation)
                       _captureFunction: CaptureFunction | null (bridge to ExportCaptureController)
                       Actions: setFormat, setQuality, setFps, setTransparentBackground,
                                startExport, cancelExport, reset,
                                registerCaptureFunction (called by ExportCaptureController on mount)
```

---

## Data Flows

### 1. Material Property Change (slider drag)

```
User drags Metalness slider
  → MaterialPropertiesSection calls setFrontMetalness(0.8) + setBackMetalness(0.8)
  → materialStore.surfaces.front.metalness = 0.8 (Immer)
  → CreditCard.tsx useEffect fires (dep: surfaces)
    → updatePBRMaterial(materials.front, surfaces.front)   // in-place, no GPU alloc
    → updatePBRMaterial(materials.back, surfaces.back)
    → updatePBRMaterial(materials.core, surfaces.core)
    → if texture active: applyTexturesToMaterial() runs after (overwrites color with tint)
  → Three.js renders next frame with updated material
```

### 2. Texture Selection

```
User clicks texture preset thumbnail
  → TextureSelector calls setTexturePreset('front', 'gold-paint-metal')
  → textureStore slice:
    1. Sets textures.front.presetId
    2. Sets textureLoading.front = { isLoading: true, progress: 0 }
    3. Calls loadTexturePreset() (async)
       → THREE.TextureLoader loads 6 maps (color, normal, roughness, metalness, ao, displacement)
       → Progress callbacks update textureLoading.front.progress
    4. On complete: sets loadedTextures.front = { color: Texture, normal: Texture, ... }
    5. Sets textureLoading.front.isLoading = false
  → CreditCard.tsx useEffect fires (dep: loadedTextures.front)
    → applyTexturesToMaterial(materials.front, loadedTextures.front, textures.front, tintColor)
    → applyTexturesToMaterial(materials.back, loadedTextures.front, textures.front, tintColor)
  → Three.js renders textured card
```

### 3. Custom Texture Upload

```
User drops files into TextureUploadDialog
  → textureBundleParser.parseTextureFiles(files)
    → Filename convention detection (_Color, _Normal, _Roughness, etc.)
    → Returns TextureFileGroup { color: File, normal: File, ... }
  → textureValidation.validateTextureFile(file) per file
  → On confirm:
    1. Creates blob URLs: URL.createObjectURL(file)
    2. Builds TexturePreset with blob URLs as map paths
    3. Stores blobs in IndexedDB via textureStorage
    4. Calls addCustomPreset(preset, blobURLs, storedPreset)
    5. Auto-selects the new preset via setTexturePreset()
```

### 4. App Startup (Hydration)

```
App mounts
  → useTextureHydration hook fires
  → Calls useMaterialStore.loadCustomPresets()
    → customPresetStore reads all presets from IndexedDB
    → For each stored preset:
      → Recreates blob URLs from stored Blobs
      → If corrupt: auto-deletes from IndexedDB, logs warning
    → Sets customPresets[] and customPresetBlobURLs
  → Custom textures appear in TextureSelector grid
```

### 5. Environment Change

```
User clicks HDRI preset
  → ScenePanel calls applyEnvironmentPreset('docklands')
  → sceneStore.environment.presetId = 'docklands'
  → Environment.tsx re-renders
    → drei <Environment> loads new HDRI from public/hdri/
    → Updates scene background + environment map (reflections)
```

### 6. Post-Processing Toggle

```
User toggles N8AO
  → RenderingPanel calls toggleSSAO()
  → postProcessingStore.settings.ssao.enabled = true
  → PostProcessing.tsx re-renders
    → Conditionally includes <N8AO> in EffectComposer
```

### 7. Project Save/Load

```
Save Project (Cmd+S or File → Save):
  → saveProject() checks name + fileHandle
    → If "Untitled Project" (no handle): returns 'needs-name' → Toolbar shows SaveAsDialog
    → If FSAA supported + fileHandle exists: saveToFileHandle() (silent, no dialog)
    → If FSAA supported, no handle: showSavePicker() → native dialog → stores handle
    → Else: downloadProjectFile() (legacy Blob + anchor download)
  → createProjectSnapshot() collects state from all stores (incl. keyframeStore blocks)
  → markClean() + clearProjectDraft() + toast.success()

Open Project (Cmd+O or File → Open):
  → FSAA: showOpenPicker() / Legacy: openFileDialog()
  → parseProjectFile(json) → JSON.parse + validateProjectFile()
  → loadProjectSnapshot(file): hydrates all stores (incl. keyframeStore, card position/rotation)
  → toast.success() or toast.error()

New Project (Cmd+N or File → New):
  → reset() on all stores (card, chip, material, scene, camera, postProcessing, compositor, sidebar, project, keyframe)
  → clearProjectDraft()
```

### 8. Dirty State Tracking + Auto-Save

```
useProjectDirtyTracking hook (mounted once in Toolbar):
  → Zustand .subscribe() on all content stores (incl. keyframeStore)
  → Any state change → useProjectStore.markDirty()
  → Toolbar shows "*" next to project name when isDirty === true
  → UnsavedChangesDialog shown when user tries New/Open with unsaved changes

useAutoSave hook (mounted once in App.tsx):
  → Subscribes to isDirty transitions (false → true)
  → Starts 30-second debounced timer
  → On fire: createProjectSnapshot() → saveProjectDraft() to IndexedDB
  → Updates projectStore.lastAutoSavedAt
  → Timer cancelled when isDirty returns to false (explicit save/new/open)
```

### 9. Element Composition (Design Tab)

```
User clicks "Text" button
  → ElementToolbar calls addElement({type:'text', face: activeFace, material: DEFAULT_ELEMENT_MATERIAL, ...})
  → compositorStore.addElement() assigns UUID + zIndex, pushes to elements[]
  → Returns new element ID → selectElement(id) auto-selects it
  → DesignCanvas re-renders: shows 2D element overlay (draggable)
  → ElementRenderer re-renders: ElementMesh creates PlaneGeometry + CanvasTexture
  → ElementSettings appears: color, material presets, PBR sliders, transform controls

User selects "Gold Foil" preset
  → ElementSettings calls handlePresetSelect('goldFoil')
  → compositorStore.updateElement(id, {material: ELEMENT_MATERIAL_PRESETS.goldFoil, materialPreset: 'goldFoil'})
  → ElementMesh re-renders with metalness=0.95, roughness=0.15, clearcoat=0.8, color=#ffd700

Back-face elements:
  → normalizedToWorld negates worldX for face='back' (viewed from behind)
  → ElementMesh applies rotationY=PI so texture isn't mirrored
```

### 10. Block-Based Animation

```
User clicks "+ Add Block" in Timeline or AnimationPanel
  → keyframeStore.addBlock()
    → Creates AnimationBlock { id, startTime, endTime, easing, startSnapshot, endSnapshot }
    → startSnapshot/endSnapshot = null initially
  → Block appears in Timeline as a draggable bar

User clicks block start/end circle → "Edit Start" / "Edit End"
  → keyframeStore mode = 'editStart' or 'editEnd'
  → CameraPanel shows "Update Snapshot" button
  → User adjusts camera (OrbitControls) and card (TransformControls gizmo)
  → User clicks "Update Snapshot"
    → commitActiveEndpointToStore()
    → snapshotBridgeStore.captureSnapshot() reads current camera + card state
    → Returns ViewportSnapshot { cameraPosition, cameraTarget, fov, cardRotation, cardPosition }
    → keyframeStore.updateBlockStartSnapshot(blockId, snapshot) or updateBlockEndSnapshot

User clicks Play (Space)
  → keyframeStore.play() → mode = 'playing', isPlaying = true
  → AnimationPlayback.useFrame runs every frame:
    → Reads currentTime, calls getSnapshotAtTime(t)
    → keyframeStore interpolates between block start/end snapshots
      → interpolateSnapshots(a, b, t) using spherical camera lerp + position lerp + easing
    → Applies interpolated snapshot to Three.js camera, OrbitControls, card group
  → Timeline playhead advances, blocks highlight during their active range
  → At end: stops (or loops back to 0 if looping enabled)
```

### 11. Transform Gizmo (Data Flow Exception)

```
User presses G (translate) or R (rotate) or clicks gizmo button in CanvasArea
  → useAnimationShortcuts / CanvasArea calls sceneStore.setGizmoMode('translate'|'rotate')
  → Canvas3D.GizmoControls renders <TransformControls> attached to card group ref

User drags gizmo handle
  → TransformControls mutates Three.js object directly (drei behavior)
  → GizmoControls.handleObjectChange (RAF-throttled):
    → Reads position/rotation from cardGroupRef.current
    → Writes back to cardStore.setPosition() / setRotation()
    ⚠️ Reverse data flow: Three.js → Store (documented exception)

User releases mouse
  → handleMouseUp: flushes pending RAF, final store sync
  → commitActiveEndpointToStore() captures snapshot for animation
```

### 11. Video Export

```
User clicks "Export" in Toolbar
  → exportDialogOpen = true → ExportDialog renders

User selects format (MP4/WebM/HEVC/ProRes), quality (720p/1080p/2160p), FPS (24/30/60)
  → exportStore.setFormat/setQuality/setFps
  → Transparent background auto-checked for hevc-alpha and prores-4444 (mandatory)
  → Transparent background toggle enabled for webm (optional), hidden for mp4

User clicks "Export"
  → exportStore.startExport()
    → status = 'capturing', new AbortController created
    → _captureFunction (registered by ExportCaptureController) invoked with settings + signal

ExportCaptureController.captureFunction():
  → computeExportDimensions(quality, aspectRatioId) → { width, height } (always even)
  → createEncoder(format) → WebCodecsEncoder or FfmpegEncoder
  → gl.setSize(width, height), controls.enabled = false
  → runCaptureLoop(gl, scene, camera, encoder, settings, signal):
       for each frame timestamp (0 .. duration at fps):
         check signal.aborted → throw AbortError
         applySnapshot(getSnapshotAtTime(t), camera, cardGroupRef)
         gl.render(scene, camera)
         bitmap = createImageBitmap(gl.domElement)
         encoder.addFrame(bitmap) → streaming: chunk → muxer immediately
         bitmap.close()
         exportStore update: framesEncoded++
  → encoder.finalize() → Blob
  → status = 'done', downloadBlob triggered
  finally: gl.setSize(originalW, originalH), controls.enabled = true, encoder.close()

Encoder paths:
  mp4:        WebCodecsEncoder → VideoEncoder(H.264) + mp4-muxer
  webm:       WebCodecsEncoder → VideoEncoder(VP9 alpha) + webm-muxer
  hevc-alpha: WebCodecsEncoder → VideoEncoder(HEVC) + mp4-muxer (MOV container)
              ⚠ Requires VideoEncoder.isConfigSupported() — platform-dependent (macOS/Windows)
  prores-4444: FfmpegEncoder → @ffmpeg/ffmpeg WASM (requires SharedArrayBuffer via COOP/COEP headers)
               PNG frames written to virtual FS → prores_ks -profile:v 4444 -pix_fmt yuva444p10le

User clicks "Cancel" during export
  → exportStore.cancelExport() → abortController.abort()
  → runCaptureLoop throws AbortError → finally block cleans up
  → status = 'cancelled'
```

---

## 3D Scene Graph

```
<Canvas>                              # React Three Fiber
  <Scene>
    <Environment />                   # HDRI background + reflections (drei)
    <Lights>
      <directionalLight />            # Key light (shadows)
      <pointLight />                  # Fill light
      <spotLight />                   # Rim light
      <ambientLight />                # Base illumination
    </Lights>
    <CreditCard position={cardStore.position}>
      <group ref={cardGroupRef}>      # Animation target (gizmo + playback rotate/translate this)
        <mesh geometry={body}     material={core}  />   # Card edges (ExtrudeGeometry)
        <mesh geometry={frontFace} material={front} />   # Front surface (ShapeGeometry, z=+t/2)
        <mesh geometry={backFace}  material={back}  />   # Back surface (ShapeGeometry, z=-t/2)
        <EMVChip />                                      # Gold/silver/black chip mesh
        <ElementRenderer>                                # Design compositor elements
          <ElementMesh /> × N                            # PlaneGeometry + PBR material per element
        </ElementRenderer>
      </group>
    </CreditCard>
    <EffectComposer>
      <N8AO />                        # Ambient occlusion
      <Bloom />                       # Glow
      <ToneMapping />                 # ACESFilmic
    </EffectComposer>
  </Scene>

  <OrbitControls makeDefault />       # Camera manipulation
  <CameraSync />                      # cameraStore → Three.js camera + OrbitControls
  <AnimationPlayback />               # useFrame playback loop + snapshot capture/apply bridge
  <SceneBackgroundSync />             # scene.background (solid/gradient/image)

  <ContactShadows />                  # Fixed ground plane shadow (y = CONTACT_SHADOWS.POSITION_Y)
  <gridHelper />                      # Optional ground grid (when sceneStore.showGrid)
  <GizmoControls />                   # TransformControls (translate/rotate) for card group
  <ExportCaptureController />         # Registers CaptureFunction; drives export frame-by-frame
</Canvas>
```

**Geometry:** Both frontFace and backFace have UVs normalized to [0,1] (required for texture mapping). Body has no UVs (solid color only).

**Materials:** Created once (`useMemo([], [])`), updated in-place via `updatePBRMaterial()`. Textures applied on top via `applyTexturesToMaterial()`. Both happen in a single `useEffect` to prevent race conditions.

---

## Sidebar → Panel → Store Mapping

```
NavRail Icon    Panel Component         Store(s) Used
─────────────   ──────────────────      ──────────────────────────
Surface         SurfacePanel            useMaterialStore, useCardStore, useChipStore
                ├── CardSection         useCardStore, useChipStore
                ├── SurfaceColorsSection useMaterialStore
                ├── MaterialPresetsSection useMaterialStore
                ├── MaterialPropertiesSection useMaterialStore
                └── TextureSection      useMaterialStore

Design          DesignPanel             useCompositorStore, useCardStore
                ├── FaceToggle         useCompositorStore
                ├── DesignCanvas       useCompositorStore, useCardStore
                ├── ElementToolbar     useCompositorStore, useCardStore
                └── ElementSettings    useCompositorStore, useCardStore

Render          RenderingPanel          usePostProcessingStore

Scene           ScenePanel              useSceneStore
                ├── Environment/HDRI
                ├── Background (solid/gradient/image presets)
                └── Lighting per-light controls

Camera          CameraPanel             useCameraStore, useKeyframeStore, useSnapshotBridgeStore
                ├── Camera presets
                └── Snapshot editing (Update Snapshot for animation endpoints)

Animate         AnimationPanel          useKeyframeStore
                ├── Block list with easing
                ├── Add / remove / duplicate / reverse blocks
                └── Per-block endpoint editing
```

---

## Key Type Relationships

```
ViewportSnapshot {
  cameraPosition: [number, number, number]
  cameraTarget: [number, number, number]
  fov: number
  cardRotation: [number, number, number]
  cardPosition?: [number, number, number]
}

AnimationBlock {
  id: string
  startTime: number
  endTime: number
  easing: EasingType
  startSnapshot: ViewportSnapshot | null
  endSnapshot: ViewportSnapshot | null
}

EasingType = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out'

CompositorElement {
  id, name, type: 'logo' | 'text', face: 'front' | 'back',
  visible, locked, position: {x, y}, size: {width, height}, rotation,
  zIndex, materialPreset: ElementMaterialPreset | null,
  material: ElementMaterial, logoData?, textData?
}

ElementMaterial {
  color, metalness, roughness, clearcoat, clearcoatRoughness,
  iridescence, iridescenceIOR, iridescenceThicknessRange: [min, max]
}

PBRMaterialOptions {
  color, metalness, roughness, clearcoat, clearcoatRoughness,
  envMapIntensity, reflectivity, ior
}

SurfaceMaterialOptions { front, back, core: PBRMaterialOptions }

TexturePreset {
  id, name, category, thumbnail,
  maps: { color, normal, roughness, metalness?, ao?, displacement? }
}

SurfaceTextureState {
  presetId: string | null
  tintColor: string
  uvTransform: UVTransform { scaleX, scaleY, offsetX, offsetY, rotation }
  displacementEnabled: boolean
  displacementScale: number
}

ProjectFile {
  version: number
  metadata: ProjectMetadata
  card: { orientation, thickness, position?, rotation? }
  materials: SurfaceMaterialOptions
  textures: { front, back: SurfaceTextureState }
  chip: { color, visible }
  scene: { environment, lights, background }
  camera: CameraState
  postProcessing: PostProcessingSettings
  elements: CompositorElement[]
  assets: LibraryAsset[]
  animation: { blocks: AnimationBlock[] }
}
```

---

## IndexedDB Schema

**Database 1:** `cc-studio-textures` (textureStorage.ts)

| Store | Key | Value |
|-------|-----|-------|
| `custom-presets` | `id` (string) | `StoredCustomPreset` (name + Blob files per map) |

**Database 2:** `CreditCardStudio-Projects` (projectStorage.ts)

| Store | Key | Value |
|-------|-----|-------|
| `projectDrafts` | `'current'` (fixed) | `{ key, snapshot: ProjectFile, savedAt: string }` |

**Database 3:** `cc-studio-backgrounds` (backgroundPresetsDB.ts)

| Store | Key | Value |
|-------|-----|-------|
| `background-presets` | `id` (string) | Custom background preset (gradient/solid/image config) |

---

## Animation System (Block-Based)

```
keyframeStore (Zustand + Immer)
  → Holds AnimationBlock[] with start/end ViewportSnapshot pairs
  → Each block = one camera/card transition with easing
  → getSnapshotAtTime(t) finds active block, interpolates between endpoints

snapshotBridgeStore
  → captureSnapshot / applySnapshot function refs (set by AnimationPlayback on mount)
  → commitActiveEndpointToStore() captures current viewport + writes to selected block endpoint

AnimationPlayback (R3F component)
  → Registers capture/apply callbacks with snapshotBridgeStore
  → useFrame: reads keyframeStore.currentTime, gets interpolated snapshot, applies to scene
  → Handles play/pause/stop/loop/scrub

interpolateSnapshots(a, b, t)
  → Camera: spherical interpolation (smooth orbit path via cartesianToSpherical)
  → FOV: linear lerp
  → Card rotation: per-axis angle lerp (shortest path)
  → Card position: linear tuple3 lerp
  → Easing: cubicBezier() applied to raw t before interpolation
```

---

## Build & Deploy

```
Vite 5.1 → React 18.3 → TypeScript 5.3.3 (strict)
ESLint: max-warnings: 0
Tests: Vitest 2.x + jsdom + React Testing Library (742 passing, 55 files)
Docker: Dockerfile (production, GCR) + Dockerfile.local (dev)
```
