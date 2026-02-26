/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { describe, it, expect, beforeEach } from 'vitest'
import { useCompositorStore } from './compositorStore'
import { DEFAULT_ELEMENT_MATERIAL } from '@/constants/elementMaterialPresets'

/** Shorthand material for tests */
const MAT = { ...DEFAULT_ELEMENT_MATERIAL }

describe('compositorStore', () => {
  beforeEach(() => {
    useCompositorStore.setState({
      elements: [],
      selectedId: null,
      activeFace: 'front',
      assets: [],
    })
  })

  describe('Initial State', () => {
    it('should initialize with empty elements and no selection', () => {
      expect(useCompositorStore.getState().elements).toEqual([])
      expect(useCompositorStore.getState().selectedId).toBeNull()
      expect(useCompositorStore.getState().activeFace).toBe('front')
      expect(useCompositorStore.getState().assets).toEqual([])
    })
  })

  describe('Add Elements', () => {
    it('should add logo element to front face', () => {
      useCompositorStore.getState().addElement({
        name: 'VISA Logo',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.15 },
        size: { width: 0.2, height: 0.12 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
        logoData: {
          assetId: 'asset-1',
          url: 'data:image/svg+xml,test',
          aspectRatio: 2.0,
        },
      })

      expect(useCompositorStore.getState().elements).toHaveLength(1)
      expect(useCompositorStore.getState().elements[0]!.name).toBe('VISA Logo')
      expect(useCompositorStore.getState().elements[0]!.type).toBe('logo')
      expect(useCompositorStore.getState().elements[0]!.face).toBe('front')
    })

    it('should add text element with default content', () => {
      useCompositorStore.getState().addElement({
        name: 'Card Number',
        type: 'text',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.65 },
        size: { width: 0.8, height: 0.08 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
        textData: {
          content: '4242 4242 4242 4242',
          fontFamily: 'monospace',
          fontSize: 0.04,
          fontWeight: 'normal',
          letterSpacing: 0.1,
        },
      })

      expect(useCompositorStore.getState().elements).toHaveLength(1)
      expect(useCompositorStore.getState().elements[0]!.type).toBe('text')
      expect(useCompositorStore.getState().elements[0]!.textData?.content).toBe('4242 4242 4242 4242')
    })

    it('should auto-generate unique IDs', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })
      useCompositorStore.getState().addElement({
        name: 'Element 2',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.3, y: 0.3 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      expect(useCompositorStore.getState().elements).toHaveLength(2)
      expect(useCompositorStore.getState().elements[0]!.id).toBeTruthy()
      expect(useCompositorStore.getState().elements[1]!.id).toBeTruthy()
      expect(useCompositorStore.getState().elements[0]!.id).not.toBe(useCompositorStore.getState().elements[1]!.id)
    })

    it('should set zIndex based on current max + 1', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })
      useCompositorStore.getState().addElement({
        name: 'Element 2',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.3, y: 0.3 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      expect(useCompositorStore.getState().elements[0]!.zIndex).toBe(0)
      expect(useCompositorStore.getState().elements[1]!.zIndex).toBe(1)
    })
  })

  describe('Selection', () => {
    it('should select element by ID', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      const elementId = useCompositorStore.getState().elements[0]!.id

      useCompositorStore.getState().selectElement(elementId)

      expect(useCompositorStore.getState().selectedId).toBe(elementId)
    })

    it('should deselect when ID is null', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      const elementId = useCompositorStore.getState().elements[0]!.id

      useCompositorStore.getState().selectElement(elementId)

      expect(useCompositorStore.getState().selectedId).toBeTruthy()

      useCompositorStore.getState().selectElement(null)

      expect(useCompositorStore.getState().selectedId).toBeNull()
    })
  })

  describe('Update Elements', () => {
    it('should update element position', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      const elementId = useCompositorStore.getState().elements[0]!.id

      useCompositorStore.getState().updateElement(elementId, {
        position: { x: 0.5, y: 0.5 }
      })

      expect(useCompositorStore.getState().elements[0]!.position.x).toBe(0.5)
      expect(useCompositorStore.getState().elements[0]!.position.y).toBe(0.5)
    })

    it('should update element material', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      const elementId = useCompositorStore.getState().elements[0]!.id

      useCompositorStore.getState().updateElement(elementId, {
        material: {
          ...MAT,
          color: '#ffd700',
          metalness: 0.9,
          roughness: 0.2,
          clearcoat: 0.8,
          clearcoatRoughness: 0.1,
        },
        materialPreset: 'goldFoil'
      })

      expect(useCompositorStore.getState().elements[0]!.material.color).toBe('#ffd700')
      expect(useCompositorStore.getState().elements[0]!.material.metalness).toBe(0.9)
      expect(useCompositorStore.getState().elements[0]!.materialPreset).toBe('goldFoil')
    })

    it('should update text content', () => {
      useCompositorStore.getState().addElement({
        name: 'Card Number',
        type: 'text',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.65 },
        size: { width: 0.8, height: 0.08 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
        textData: {
          content: '4242 4242 4242 4242',
          fontFamily: 'monospace',
          fontSize: 0.04,
          fontWeight: 'normal',
          letterSpacing: 0.1,
        },
      })

      const elementId = useCompositorStore.getState().elements[0]!.id

      useCompositorStore.getState().updateElement(elementId, {
        textData: {
          content: '1234 5678 9012 3456',
          fontFamily: 'monospace',
          fontSize: 0.04,
          fontWeight: 'normal',
          letterSpacing: 0.1,
        }
      })

      expect(useCompositorStore.getState().elements[0]!.textData?.content).toBe('1234 5678 9012 3456')
    })

    it('should update element visibility', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      const elementId = useCompositorStore.getState().elements[0]!.id

      useCompositorStore.getState().updateElement(elementId, { visible: false })

      expect(useCompositorStore.getState().elements[0]!.visible).toBe(false)
    })

    it('should update element lock state', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      const elementId = useCompositorStore.getState().elements[0]!.id

      useCompositorStore.getState().updateElement(elementId, { locked: true })

      expect(useCompositorStore.getState().elements[0]!.locked).toBe(true)
    })
  })

  describe('Delete Elements', () => {
    it('should delete element and clear selection if selected', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      const elementId = useCompositorStore.getState().elements[0]!.id

      useCompositorStore.getState().selectElement(elementId)

      expect(useCompositorStore.getState().selectedId).toBe(elementId)

      useCompositorStore.getState().deleteElement(elementId)

      expect(useCompositorStore.getState().elements).toHaveLength(0)
      expect(useCompositorStore.getState().selectedId).toBeNull()
    })

    it('should preserve other elements when deleting one', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })
      useCompositorStore.getState().addElement({
        name: 'Element 2',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.3, y: 0.3 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      const firstElementId = useCompositorStore.getState().elements[0]!.id

      useCompositorStore.getState().deleteElement(firstElementId)

      expect(useCompositorStore.getState().elements).toHaveLength(1)
      expect(useCompositorStore.getState().elements[0]!.name).toBe('Element 2')
    })
  })

  describe('Duplicate Elements', () => {
    it('should duplicate element with new ID and offset position', () => {
      useCompositorStore.getState().addElement({
        name: 'Original',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      const originalId = useCompositorStore.getState().elements[0]!.id

      useCompositorStore.getState().duplicateElement(originalId)

      expect(useCompositorStore.getState().elements).toHaveLength(2)
      expect(useCompositorStore.getState().elements[1]!.name).toBe('Original Copy')
      expect(useCompositorStore.getState().elements[1]!.id).not.toBe(originalId)
      expect(useCompositorStore.getState().elements[1]!.position.x).toBeGreaterThan(0.1)
      expect(useCompositorStore.getState().elements[1]!.zIndex).toBeGreaterThan(useCompositorStore.getState().elements[0]!.zIndex)
    })
  })

  describe('Reorder Elements', () => {
    it('should move element forward in zIndex', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })
      useCompositorStore.getState().addElement({
        name: 'Element 2',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.3, y: 0.3 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      const firstElementId = useCompositorStore.getState().elements[0]!.id
      const initialZIndex = useCompositorStore.getState().elements[0]!.zIndex

      useCompositorStore.getState().moveElementForward(firstElementId)

      const updated = useCompositorStore.getState().elements.find(e => e.id === firstElementId)!
      expect(updated.zIndex).toBeGreaterThan(initialZIndex)
    })

    it('should move element backward in zIndex', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })
      useCompositorStore.getState().addElement({
        name: 'Element 2',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.3, y: 0.3 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      const secondElementId = useCompositorStore.getState().elements[1]!.id
      const initialZIndex = useCompositorStore.getState().elements[1]!.zIndex

      useCompositorStore.getState().moveElementBackward(secondElementId)

      const updated = useCompositorStore.getState().elements.find(e => e.id === secondElementId)!
      expect(updated.zIndex).toBeLessThan(initialZIndex)
    })

    it('should not move forward if already at top', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })
      useCompositorStore.getState().addElement({
        name: 'Element 2',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.3, y: 0.3 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      const secondElementId = useCompositorStore.getState().elements[1]!.id
      const initialZIndex = useCompositorStore.getState().elements[1]!.zIndex

      useCompositorStore.getState().moveElementForward(secondElementId)

      const updated = useCompositorStore.getState().elements.find(e => e.id === secondElementId)!
      expect(updated.zIndex).toBe(initialZIndex) // No change
    })

    it('should not move backward if already at bottom', () => {
      useCompositorStore.getState().addElement({
        name: 'Element 1',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
      })

      const elementId = useCompositorStore.getState().elements[0]!.id
      const initialZIndex = useCompositorStore.getState().elements[0]!.zIndex

      useCompositorStore.getState().moveElementBackward(elementId)

      expect(useCompositorStore.getState().elements[0]!.zIndex).toBe(initialZIndex) // No change
    })
  })

  describe('Face Switching', () => {
    it('should switch active face', () => {
      expect(useCompositorStore.getState().activeFace).toBe('front')

      useCompositorStore.getState().setActiveFace('back')

      expect(useCompositorStore.getState().activeFace).toBe('back')
    })
  })

  describe('Library Assets', () => {
    it('should add asset to library', () => {
      useCompositorStore.getState().addAsset({
        name: 'VISA Logo',
        type: 'logo',
        url: 'data:image/png;base64,123',
        thumbnail: 'data:image/png;base64,456',
      })

      expect(useCompositorStore.getState().assets).toHaveLength(1)
      expect(useCompositorStore.getState().assets[0]!.name).toBe('VISA Logo')
      expect(useCompositorStore.getState().assets[0]!.id).toBeTruthy()
      expect(useCompositorStore.getState().assets[0]!.createdAt).toBeTruthy()
    })

    it('should track asset usage count', () => {
      useCompositorStore.getState().addAsset({
        name: 'VISA Logo',
        type: 'logo',
        url: 'data:image/png;base64,123',
        thumbnail: 'data:image/png;base64,456',
      })

      const assetId = useCompositorStore.getState().assets[0]!.id

      // Not used yet
      expect(useCompositorStore.getState().getAssetUsageCount(assetId)).toBe(0)

      // Add element using asset
      useCompositorStore.getState().addElement({
        name: 'VISA Logo',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
        logoData: {
          assetId: assetId,
          url: 'data:image/svg+xml,test',
          aspectRatio: 2.0,
        },
      })

      expect(useCompositorStore.getState().getAssetUsageCount(assetId)).toBe(1)
    })

    it('should prevent deleting assets in use', () => {
      useCompositorStore.getState().addAsset({
        name: 'VISA Logo',
        type: 'logo',
        url: 'data:image/png;base64,123',
        thumbnail: 'data:image/png;base64,456',
      })

      const assetId = useCompositorStore.getState().assets[0]!.id

      // Add element using asset
      useCompositorStore.getState().addElement({
        name: 'VISA Logo',
        type: 'logo',
        face: 'front',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.2 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
        logoData: {
          assetId: assetId,
          url: 'data:image/svg+xml,test',
          aspectRatio: 2.0,
        },
      })

      // Try to delete
      useCompositorStore.getState().deleteAsset(assetId)

      // Should still be there
      expect(useCompositorStore.getState().assets).toHaveLength(1)
    })

    it('should allow deleting unused assets', () => {
      useCompositorStore.getState().addAsset({
        name: 'VISA Logo',
        type: 'logo',
        url: 'data:image/png;base64,123',
        thumbnail: 'data:image/png;base64,456',
      })

      const assetId = useCompositorStore.getState().assets[0]!.id

      useCompositorStore.getState().deleteAsset(assetId)

      expect(useCompositorStore.getState().assets).toHaveLength(0)
    })
  })

  describe('reset', () => {
    it('should clear all elements, selection, assets and reset activeFace', () => {
      useCompositorStore.getState().addElement({
        name: 'Test',
        type: 'text',
        face: 'back',
        visible: true,
        locked: false,
        position: { x: 0.1, y: 0.1 },
        size: { width: 0.2, height: 0.1 },
        rotation: 0,
        materialPreset: null,
        material: MAT,
        textData: {
          content: 'Hello',
          fontFamily: 'Inter',
          fontSize: 12,
          fontWeight: 'normal',
          letterSpacing: 0,
        },
      })
      useCompositorStore.getState().setActiveFace('back')

      expect(useCompositorStore.getState().elements).toHaveLength(1)
      expect(useCompositorStore.getState().activeFace).toBe('back')

      useCompositorStore.getState().reset()

      expect(useCompositorStore.getState().elements).toEqual([])
      expect(useCompositorStore.getState().selectedId).toBeNull()
      expect(useCompositorStore.getState().activeFace).toBe('front')
      expect(useCompositorStore.getState().assets).toEqual([])
    })
  })

  describe('Edge Cases', () => {
    it('should handle updating non-existent element gracefully', () => {
      useCompositorStore.getState().updateElement('non-existent-id', { visible: false })

      expect(useCompositorStore.getState().elements).toHaveLength(0)
    })

    it('should handle deleting non-existent element gracefully', () => {
      useCompositorStore.getState().deleteElement('non-existent-id')

      expect(useCompositorStore.getState().elements).toHaveLength(0)
    })

    it('should handle duplicating non-existent element gracefully', () => {
      useCompositorStore.getState().duplicateElement('non-existent-id')

      expect(useCompositorStore.getState().elements).toHaveLength(0)
    })
  })
})
