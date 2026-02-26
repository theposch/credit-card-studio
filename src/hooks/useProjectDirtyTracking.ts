import { useEffect } from 'react'
import { useProjectStore } from '@/stores/projectStore'
import { useCardStore } from '@/stores/cardStore'
import { useChipStore } from '@/stores/chipStore'
import { useMaterialStore } from '@/stores/materialStore'
import { useSceneStore } from '@/stores/sceneStore'
import { useCameraStore } from '@/stores/cameraStore'
import { usePostProcessingStore } from '@/stores/postProcessingStore'
import { useCompositorStore } from '@/stores/compositorStore'
import { useKeyframeStore } from '@/stores/keyframeStore'
import { useViewportStore } from '@/stores/viewportStore'

/**
 * Subscribe to all content stores and mark the project as dirty on any change.
 *
 * Subscriptions are set up once on mount and torn down on unmount.
 * The projectStore itself is excluded to avoid circular marking.
 */
export function useProjectDirtyTracking() {
  useEffect(() => {
    const markDirty = () => useProjectStore.getState().markDirty()

    const unsubscribers = [
      useCardStore.subscribe(markDirty),
      useChipStore.subscribe(markDirty),
      useMaterialStore.subscribe(markDirty),
      useSceneStore.subscribe(markDirty),
      useCameraStore.subscribe(markDirty),
      usePostProcessingStore.subscribe(markDirty),
      useCompositorStore.subscribe(markDirty),
      useViewportStore.subscribe(markDirty),
      // Only mark dirty for content changes (blocks, loop, rate).
      // Playback state (currentTime, isPlaying, mode, selection) is transient.
      useKeyframeStore.subscribe((state, prev) => {
        if (
          state.blocks !== prev.blocks ||
          state.isLooping !== prev.isLooping ||
          state.playbackRate !== prev.playbackRate
        ) {
          markDirty()
        }
      }),
    ]

    return () => unsubscribers.forEach((unsub) => unsub())
  }, [])
}
