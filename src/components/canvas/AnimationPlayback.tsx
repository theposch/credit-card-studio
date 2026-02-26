import { useEffect, useCallback, useRef } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useKeyframeStore } from '@/stores/keyframeStore'
import { useSnapshotBridgeStore } from '@/stores/snapshotBridgeStore'
import type { ViewportSnapshot } from '@/types/animation'
import { cartesianToSpherical, sphericalToCartesian } from '@/lib/animation/spherical'

/**
 * AnimationPlayback
 *
 * Rendered inside <Canvas>. Responsibilities:
 *
 * 1. Registers a snapshot capture function via snapshotBridgeStore.
 *
 * 2. Drives snapshot application in useFrame (60fps, no React re-renders).
 *    ALL modes use camera-orbit: moves camera to the snapshot's spherical
 *    position and calls camera.lookAt(target). Card stays at [0,0,0].
 *    This reproduces exactly what the user set up in the editor.
 *
 *    - IDLE: also calls orbitControls.update() to sync internal state
 *    - PLAYING / SCRUBBING: disables OrbitControls, skips update() to
 *      avoid damping interference
 *
 * 3. Auto-captures viewport snapshots when an endpoint is selected and the
 *    user finishes an OrbitControls interaction ('end' event, idle only).
 */

interface AnimationPlaybackProps {
  cardGroupRef: React.RefObject<THREE.Group>
}

export function AnimationPlayback({ cardGroupRef }: AnimationPlaybackProps) {
  const { camera, controls } = useThree()

  const captureSnapshot = useCallback((): ViewportSnapshot => {
    const orbitControls = controls as unknown as {
      target: THREE.Vector3
    } | null

    const target = orbitControls?.target ?? new THREE.Vector3(0, 0, 0)
    const targetArr: [number, number, number] = [target.x, target.y, target.z]
    const posArr: [number, number, number] = [
      camera.position.x,
      camera.position.y,
      camera.position.z,
    ]
    const cardRot: [number, number, number] = cardGroupRef.current
      ? [
          cardGroupRef.current.rotation.x,
          cardGroupRef.current.rotation.y,
          cardGroupRef.current.rotation.z,
        ]
      : [0, 0, 0]

    const cardPos: [number, number, number] = cardGroupRef.current
      ? [
          cardGroupRef.current.position.x,
          cardGroupRef.current.position.y,
          cardGroupRef.current.position.z,
        ]
      : [0, 0, 0]

    return {
      ...cartesianToSpherical(posArr, targetArr, (camera as THREE.PerspectiveCamera).fov, cardRot),
      cardPosition: cardPos,
    }
  }, [camera, controls, cardGroupRef])

  const applySnapshot = useCallback(
    (snapshot: ViewportSnapshot) => {
      if (useKeyframeStore.getState().mode !== 'idle') return

      const { cameraPosition, cameraTarget, cameraFov } = sphericalToCartesian(snapshot)

      camera.position.set(cameraPosition[0], cameraPosition[1], cameraPosition[2])

      const perspCamera = camera as THREE.PerspectiveCamera
      if (perspCamera.fov !== undefined) {
        perspCamera.fov = cameraFov
        perspCamera.updateProjectionMatrix()
      }

      camera.lookAt(cameraTarget[0], cameraTarget[1], cameraTarget[2])

      if (controls && 'target' in controls) {
        const orbitControls = controls as unknown as {
          target: THREE.Vector3
          update: () => void
        }
        orbitControls.target.set(cameraTarget[0], cameraTarget[1], cameraTarget[2])
        suppressAutoCaptureRef.current = true
        orbitControls.update()
        requestAnimationFrame(() => {
          suppressAutoCaptureRef.current = false
        })
      }

      if (cardGroupRef.current) {
        cardGroupRef.current.rotation.set(
          snapshot.cardRotation[0],
          snapshot.cardRotation[1],
          snapshot.cardRotation[2]
        )
        const pos = snapshot.cardPosition ?? [0, 0, 0]
        cardGroupRef.current.position.set(pos[0], pos[1], pos[2])
      }
    },
    [camera, controls, cardGroupRef]
  )

  useEffect(() => {
    const bridge = useSnapshotBridgeStore.getState()
    bridge.setCaptureSnapshot(captureSnapshot)
    bridge.setApplySnapshot(applySnapshot)
    return () => {
      const b = useSnapshotBridgeStore.getState()
      b.setCaptureSnapshot(null)
      b.setApplySnapshot(null)
    }
  }, [captureSnapshot, applySnapshot])

  const lastAppliedTimeRef = useRef(-1)
  const suppressAutoCaptureRef = useRef(false)

  // ---------------------------------------------------------------------------
  // Auto-capture: on OrbitControls 'end' event (idle only), write the current
  // viewport to the active endpoint's snapshot.
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (!controls || !('addEventListener' in controls)) return

    const flushSnapshot = () => {
      if (suppressAutoCaptureRef.current) return

      const {
        selectedBlockId,
        selectedEndpoint,
        mode,
        updateBlockStartSnapshot,
        updateBlockEndSnapshot,
      } = useKeyframeStore.getState()
      if (!selectedBlockId || !selectedEndpoint) return
      if (mode !== 'idle') return

      const snap = captureSnapshot()
      if (selectedEndpoint === 'start') {
        updateBlockStartSnapshot(selectedBlockId, snap)
      } else {
        updateBlockEndSnapshot(selectedBlockId, snap)
      }
    }

    const ctrl = controls as unknown as {
      addEventListener: (type: string, listener: () => void) => void
      removeEventListener: (type: string, listener: () => void) => void
    }
    ctrl.addEventListener('end', flushSnapshot)
    return () => {
      ctrl.removeEventListener('end', flushSnapshot)
    }
  }, [controls, captureSnapshot])

  // Playback loop
  useFrame((_, delta) => {
    const state = useKeyframeStore.getState()
    const { mode, playbackRate, isLooping, currentTime } = state

    let shouldApply = false
    let justFinished = false

    if (mode === 'playing') {
      const duration = state.getDuration()
      if (duration <= 0) return

      let nextTime = currentTime + delta * playbackRate
      if (nextTime >= duration) {
        if (isLooping) {
          nextTime = nextTime % duration
        } else {
          nextTime = duration
          justFinished = true
        }
      }

      state.setCurrentTime(nextTime)
      if (justFinished) state.pause()
      shouldApply = true
    } else if (mode === 'scrubbing') {
      shouldApply = true
    } else if (mode === 'idle') {
      if (currentTime !== lastAppliedTimeRef.current) {
        shouldApply = true
      }
    }

    if (!shouldApply) return

    const snapshot = state.getSnapshotAtTime(state.currentTime)
    if (!snapshot) return

    lastAppliedTimeRef.current = state.currentTime

    // Convert spherical snapshot to Cartesian camera position
    const { cameraPosition, cameraTarget, cameraFov } = sphericalToCartesian(snapshot)

    // Apply camera position
    camera.position.set(cameraPosition[0], cameraPosition[1], cameraPosition[2])

    // Apply FOV
    const perspCamera = camera as THREE.PerspectiveCamera
    if (perspCamera.fov !== undefined) {
      perspCamera.fov = cameraFov
      perspCamera.updateProjectionMatrix()
    }

    // Point camera at the target — critical for all modes
    camera.lookAt(cameraTarget[0], cameraTarget[1], cameraTarget[2])

    // Sync OrbitControls
    if (controls && 'target' in controls) {
      const orbitControls = controls as unknown as {
        target: THREE.Vector3
        update: () => void
        enabled: boolean
      }
      orbitControls.target.set(cameraTarget[0], cameraTarget[1], cameraTarget[2])

      if (mode === 'idle') {
        // Sync OrbitControls internal state (idle only).
        // Suppress auto-capture so this programmatic move doesn't overwrite snapshot data.
        suppressAutoCaptureRef.current = true
        orbitControls.update()
        requestAnimationFrame(() => {
          suppressAutoCaptureRef.current = false
        })
      } else {
        // Disable controls during playing/scrubbing.
        // Skip orbitControls.update() to avoid damping interference.
        if (!justFinished) {
          orbitControls.enabled = false
        }
      }
    }

    // Apply card rotation and position
    if (cardGroupRef.current) {
      cardGroupRef.current.rotation.set(
        snapshot.cardRotation[0],
        snapshot.cardRotation[1],
        snapshot.cardRotation[2]
      )
      const pos = snapshot.cardPosition ?? [0, 0, 0]
      cardGroupRef.current.position.set(pos[0], pos[1], pos[2])
    }
  })

  // Re-enable OrbitControls when returning to idle
  useEffect(() => {
    let prevMode = useKeyframeStore.getState().mode
    const unsubscribe = useKeyframeStore.subscribe((storeState) => {
      if (prevMode !== 'idle' && storeState.mode === 'idle') {
        if (controls && 'enabled' in controls) {
          const orbitControls = controls as unknown as { enabled: boolean }
          orbitControls.enabled = true
        }
        // Force re-apply to sync OrbitControls at the current pose
        lastAppliedTimeRef.current = -1
      }
      prevMode = storeState.mode
    })
    return unsubscribe
  }, [controls])

  return null
}
