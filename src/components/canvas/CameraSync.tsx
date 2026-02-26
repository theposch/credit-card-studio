import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { useCameraStore } from '@/stores/cameraStore'
import { useKeyframeStore } from '@/stores/keyframeStore'
import * as THREE from 'three'

/**
 * Syncs the Three.js camera and OrbitControls with the cameraStore.
 *
 * When a preset is applied (currentPreset changes), this component
 * imperatively sets the camera position and OrbitControls target,
 * since R3F's declarative camera props only apply on initial render.
 *
 * No-ops when the animation system is playing or scrubbing to avoid
 * fighting with AnimationPlayback's programmatic camera control.
 *
 * Must be rendered inside a <Canvas> as a sibling or child of OrbitControls.
 */
export function CameraSync() {
  const { camera, controls } = useThree()
  const prevPreset = useRef(useCameraStore.getState().currentPreset)

  useEffect(() => {
    const unsubscribe = useCameraStore.subscribe((state) => {
      if (state.currentPreset === prevPreset.current) return
      prevPreset.current = state.currentPreset

      if (useKeyframeStore.getState().mode !== 'idle') return

      const pos = state.camera.position
      const tgt = state.camera.target

      camera.position.set(pos[0], pos[1], pos[2])

      if (controls && 'target' in controls) {
        const orbitControls = controls as unknown as { target: THREE.Vector3; update: () => void }
        orbitControls.target.set(tgt[0], tgt[1], tgt[2])
        orbitControls.update()
      }

      camera.updateProjectionMatrix()
    })

    return unsubscribe
  }, [camera, controls])

  return null
}
