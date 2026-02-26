import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, TransformControls } from '@react-three/drei'
import { Scene } from './Scene'
import { CameraSync } from './CameraSync'
import { SceneBackgroundSync } from './SceneBackgroundSync'
import { AnimationPlayback } from './AnimationPlayback'
import { ExportCaptureController } from './ExportCaptureController'
import { useCameraStore, useSceneStore, useCardStore } from '@/stores'
import { useKeyframeStore } from '@/stores/keyframeStore'
import { commitActiveEndpointToStore } from '@/stores/snapshotBridgeStore'
import { CAMERA_CONTROLS, GROUND_GRID, SCENE_FLOOR_Y, RENDERER } from '@/constants/sceneConfig'
import * as THREE from 'three'

/**
 * Gizmo that wraps the card group for translate/rotate manipulation.
 *
 * Data flow exception: TransformControls mutates the Three.js object directly
 * during user drag, so we sync those changes back to cardStore. This is the
 * reverse of the normal Store → Component → Three.js direction and is the
 * only place where Three.js writes to the store.
 */
function GizmoControls({ cardGroupRef }: { cardGroupRef: React.RefObject<THREE.Group> }) {
  const gizmoMode = useSceneStore((s) => s.gizmoMode)
  const animMode = useKeyframeStore((s) => s.mode)
  const rafId = useRef<number | null>(null)

  const handleObjectChange = () => {
    if (!cardGroupRef.current || rafId.current !== null) return
    rafId.current = requestAnimationFrame(() => {
      rafId.current = null
      if (!cardGroupRef.current) return
      const { position, rotation } = cardGroupRef.current
      useCardStore.getState().setPosition([position.x, position.y, position.z])
      useCardStore.getState().setRotation([rotation.x, rotation.y, rotation.z])
    })
  }

  const handleMouseUp = () => {
    if (rafId.current !== null) {
      cancelAnimationFrame(rafId.current)
      rafId.current = null
    }
    if (cardGroupRef.current) {
      const { position, rotation } = cardGroupRef.current
      useCardStore.getState().setPosition([position.x, position.y, position.z])
      useCardStore.getState().setRotation([rotation.x, rotation.y, rotation.z])
    }
    commitActiveEndpointToStore()
  }

  // Safe: gizmoMode starts 'off' so this never renders until the user clicks
  // the gizmo button, by which time Scene has mounted and the ref is populated.
  if (gizmoMode === 'off' || animMode !== 'idle' || !cardGroupRef.current) return null

  return (
    <TransformControls
      object={cardGroupRef.current}
      mode={gizmoMode}
      space="local"
      onObjectChange={handleObjectChange}
      onMouseUp={handleMouseUp}
    />
  )
}

/**
 * React Three Fiber Canvas wrapper
 * 
 * Features:
 * - OrbitControls for camera manipulation
 * - Camera position from store
 * - SRGB color space (accurate PBR)
 * - Adaptive pixel ratio for performance
 * - Optional ground grid at SCENE_FLOOR_Y (toggled via showGrid)
 * 
 * Note: This component is code-split and lazy-loaded
 */
export function Canvas3D() {
  const cardMeshRef = useRef<THREE.Mesh>(null)
  const cardGroupRef = useRef<THREE.Group>(null)
  const camera = useCameraStore((state) => state.camera)
  const showGrid = useSceneStore((state) => state.showGrid)
  
  return (
    <div className="w-full h-full bg-background">
      <Canvas
        camera={{
          position: camera.position,
          fov: camera.fov,
        }}
        shadows
        dpr={RENDERER.DPR}
        performance={{ min: RENDERER.MIN_PERFORMANCE }}
        gl={{
          outputColorSpace: THREE.SRGBColorSpace,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: RENDERER.TONE_MAPPING_EXPOSURE,
          antialias: true,
          alpha: true,
          preserveDrawingBuffer: true,
        }}
        onCreated={({ gl }) => {
          // PCFSoftShadowMap for soft edges; <Canvas shadows> enables shadow maps
          gl.shadowMap.type = THREE.PCFSoftShadowMap
        }}
      >
        {/* Scene */}
        <Scene cardMeshRef={cardMeshRef} cardGroupRef={cardGroupRef} />
        
        {/* Camera controls */}
        <OrbitControls
          makeDefault
          target={camera.target}
          enableDamping
          dampingFactor={CAMERA_CONTROLS.DAMPING_FACTOR}
          minDistance={CAMERA_CONTROLS.MIN_DISTANCE}
          maxDistance={CAMERA_CONTROLS.MAX_DISTANCE}
          maxPolarAngle={CAMERA_CONTROLS.MAX_POLAR_ANGLE}
        />
        
        {/* Sync store presets to Three.js camera + OrbitControls */}
        <CameraSync />
        
        {/* Animation playback + snapshot capture */}
        <AnimationPlayback cardGroupRef={cardGroupRef} />
        
        {/* Export capture bridge — registers frame-loop function with exportStore */}
        <ExportCaptureController cardGroupRef={cardGroupRef} />
        
        {/* Sync scene background (solid/gradient) when HDRI is hidden */}
        <SceneBackgroundSync />
        
        {/* Ground grid (toggled via viewport button) */}
        {showGrid && (
          <gridHelper
            args={[GROUND_GRID.SIZE, GROUND_GRID.DIVISIONS, GROUND_GRID.CENTER_COLOR, GROUND_GRID.CELL_COLOR]}
            position={[0, SCENE_FLOOR_Y, 0]}
          />
        )}

        {/* Transform gizmo for card manipulation */}
        <GizmoControls cardGroupRef={cardGroupRef} />
      </Canvas>
    </div>
  )
}
