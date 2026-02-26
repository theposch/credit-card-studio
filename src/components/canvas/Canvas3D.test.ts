import { describe, it, expect, beforeEach } from 'vitest'
import { useSceneStore } from '@/stores'
import * as sceneConfig from '@/constants/sceneConfig'

/**
 * Canvas3D - Ground Plane Regression Tests
 *
 * Regression coverage for the persistent ground plane bug:
 *
 * Root causes identified:
 * 1. ContactShadows was always rendered (unconditional) - creates a plane mesh at Y=-3
 * 2. gridHelper at Y=-3 sat at the shadow camera's near=0 plane → alpha=1.0 in shadow
 *    texture (fully opaque), making the ContactShadows plane visible as a ground surface
 * 3. postprocessing lib sets renderer.autoClear=false during init; ContactShadows
 *    useFrame (priority 0) runs before EffectComposer (priority 1), so the shadow
 *    render target is never cleared between frames → opaque pixels accumulate and
 *    persist after the grid is disabled
 *
 * Fix: ContactShadows removed entirely. The ground plane is intentionally not shown.
 */
describe('Canvas3D - Ground Plane', () => {
  beforeEach(() => {
    useSceneStore.getState().reset()
  })

  it('should not export CONTACT_SHADOWS from sceneConfig (ContactShadows removed)', () => {
    // ContactShadows was removed because it created a persistent ground plane.
    // This test ensures the constant is not re-introduced accidentally.
    expect('CONTACT_SHADOWS' in sceneConfig).toBe(false)
  })

  it('should export SCENE_FLOOR_Y for grid positioning', () => {
    // The grid still needs a Y position constant, now independent of ContactShadows.
    expect(sceneConfig.SCENE_FLOOR_Y).toBeDefined()
    expect(typeof sceneConfig.SCENE_FLOOR_Y).toBe('number')
  })

  it('showGrid should default to false', () => {
    const { showGrid } = useSceneStore.getState()
    expect(showGrid).toBe(false)
  })

  it('showGrid toggle should not affect any other scene state', () => {
    const before = useSceneStore.getState()
    useSceneStore.getState().toggleShowGrid()
    const after = useSceneStore.getState()

    expect(after.showGrid).toBe(!before.showGrid)
    expect(after.environment).toEqual(before.environment)
    expect(after.background).toEqual(before.background)
    expect(after.lights).toEqual(before.lights)
  })

  it('toggling showGrid on then off should return showGrid to false', () => {
    const { toggleShowGrid } = useSceneStore.getState()
    expect(useSceneStore.getState().showGrid).toBe(false)
    toggleShowGrid()
    expect(useSceneStore.getState().showGrid).toBe(true)
    toggleShowGrid()
    expect(useSceneStore.getState().showGrid).toBe(false)
  })
})
