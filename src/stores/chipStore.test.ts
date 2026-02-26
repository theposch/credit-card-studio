import { describe, it, expect, beforeEach } from 'vitest'
import { useChipStore } from './chipStore'
import { CHIP_COLORS } from '@/types/chip'

describe('useChipStore', () => {
  beforeEach(() => {
    useChipStore.setState({
      color: 'gold',
      visible: true,
    })
  })

  describe('initial state', () => {
    it('should have gold as default color', () => {
      const state = useChipStore.getState()
      expect(state.color).toBe('gold')
    })

    it('should be visible by default', () => {
      const state = useChipStore.getState()
      expect(state.visible).toBe(true)
    })
  })

  describe('setColor', () => {
    it('should update chip color to silver', () => {
      const { setColor } = useChipStore.getState()
      
      setColor('silver')
      
      const state = useChipStore.getState()
      expect(state.color).toBe('silver')
    })

    it('should update chip color to black', () => {
      const { setColor } = useChipStore.getState()
      
      setColor('black')
      
      const state = useChipStore.getState()
      expect(state.color).toBe('black')
    })

    it('should update chip color back to gold', () => {
      const { setColor } = useChipStore.getState()
      
      setColor('black')
      setColor('gold')
      
      const state = useChipStore.getState()
      expect(state.color).toBe('gold')
    })
  })

  describe('toggleVisible', () => {
    it('should toggle chip visibility from true to false', () => {
      const { toggleVisible } = useChipStore.getState()
      
      toggleVisible()
      
      const state = useChipStore.getState()
      expect(state.visible).toBe(false)
    })

    it('should toggle chip visibility from false to true', () => {
      const { toggleVisible } = useChipStore.getState()
      
      toggleVisible()
      toggleVisible()
      
      const state = useChipStore.getState()
      expect(state.visible).toBe(true)
    })
  })

  describe('reset', () => {
    it('should reset color and visibility to defaults', () => {
      const { setColor, toggleVisible, reset } = useChipStore.getState()
      
      setColor('black')
      toggleVisible()
      
      expect(useChipStore.getState().color).toBe('black')
      expect(useChipStore.getState().visible).toBe(false)
      
      reset()
      
      const state = useChipStore.getState()
      expect(state.color).toBe('gold')
      expect(state.visible).toBe(true)
    })
  })

  describe('getChipColorHex', () => {
    it('should return hex color for gold', () => {
      const state = useChipStore.getState()
      const hexColor = CHIP_COLORS[state.color]
      
      expect(hexColor).toBe('#d4af37')
    })

    it('should return hex color for silver', () => {
      const { setColor } = useChipStore.getState()
      setColor('silver')
      
      const state = useChipStore.getState()
      const hexColor = CHIP_COLORS[state.color]
      
      expect(hexColor).toBe('#c0c0c0')
    })

    it('should return hex color for black', () => {
      const { setColor } = useChipStore.getState()
      setColor('black')
      
      const state = useChipStore.getState()
      const hexColor = CHIP_COLORS[state.color]
      
      expect(hexColor).toBe('#1a1a1a')
    })
  })
})
