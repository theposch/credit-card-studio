import { describe, it, expect, beforeEach } from 'vitest'
import { useCardStore } from '@/stores'

describe('useCardStore', () => {
  beforeEach(() => {
    useCardStore.getState().reset()
  })

  it('should initialize with default values', () => {
    expect(useCardStore.getState().orientation).toBe('horizontal')
    expect(useCardStore.getState().thickness).toBeCloseTo(0.025, 3)
  })

  it('should set orientation to horizontal', () => {
    useCardStore.getState().setOrientation('horizontal')
    expect(useCardStore.getState().orientation).toBe('horizontal')
  })

  it('should set orientation to vertical', () => {
    useCardStore.getState().setOrientation('vertical')
    expect(useCardStore.getState().orientation).toBe('vertical')
  })

  it('should toggle orientation from horizontal to vertical', () => {
    expect(useCardStore.getState().orientation).toBe('horizontal')
    useCardStore.getState().toggleOrientation()
    expect(useCardStore.getState().orientation).toBe('vertical')
  })

  it('should toggle orientation from vertical to horizontal', () => {
    useCardStore.getState().setOrientation('vertical')
    useCardStore.getState().toggleOrientation()
    expect(useCardStore.getState().orientation).toBe('horizontal')
  })

  it('should update thickness', () => {
    useCardStore.getState().setThickness(0.076)
    expect(useCardStore.getState().thickness).toBeCloseTo(0.076, 3)
  })

  it('should reset to default values', () => {
    useCardStore.getState().setOrientation('vertical')
    useCardStore.getState().setThickness(0.1)
    useCardStore.getState().reset()
    expect(useCardStore.getState().orientation).toBe('horizontal')
    expect(useCardStore.getState().thickness).toBeCloseTo(0.025, 3)
  })

  // --- Position ---

  it('should initialize position to [0, 0, 0]', () => {
    const { position } = useCardStore.getState()
    expect(position).toEqual([0, 0, 0])
  })

  it('should update position via setPosition', () => {
    useCardStore.getState().setPosition([1, 2, 3])
    expect(useCardStore.getState().position).toEqual([1, 2, 3])
  })

  it('should allow negative position values', () => {
    useCardStore.getState().setPosition([-1, -5, 0.5])
    expect(useCardStore.getState().position).toEqual([-1, -5, 0.5])
  })

  // --- Rotation ---

  it('should initialize rotation to [0, 0, 0]', () => {
    const { rotation } = useCardStore.getState()
    expect(rotation).toEqual([0, 0, 0])
  })

  it('should update rotation via setRotation', () => {
    useCardStore.getState().setRotation([Math.PI / 4, 0, Math.PI / 2])
    expect(useCardStore.getState().rotation).toEqual([Math.PI / 4, 0, Math.PI / 2])
  })

  // --- Reset includes position and rotation ---

  it('should reset position and rotation to [0, 0, 0]', () => {
    useCardStore.getState().setPosition([5, 10, 3])
    useCardStore.getState().setRotation([1, 2, 3])
    useCardStore.getState().reset()
    expect(useCardStore.getState().position).toEqual([0, 0, 0])
    expect(useCardStore.getState().rotation).toEqual([0, 0, 0])
  })
})
