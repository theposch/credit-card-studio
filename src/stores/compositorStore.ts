import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { CompositorElement, LibraryAsset } from '@/types'

/**
 * Elements Slice
 * Manages compositor elements (logos, text) on the card
 */
interface ElementsSlice {
  elements: CompositorElement[]
  selectedId: string | null
  activeFace: 'front' | 'back'
  
  // Element CRUD
  addElement: (element: Omit<CompositorElement, 'id' | 'zIndex'>) => string
  updateElement: (id: string, updates: Partial<CompositorElement>) => void
  deleteElement: (id: string) => void
  duplicateElement: (id: string) => void
  
  // Selection
  selectElement: (id: string | null) => void
  
  // Ordering
  moveElementForward: (id: string) => void
  moveElementBackward: (id: string) => void
  
  // Face
  setActiveFace: (face: 'front' | 'back') => void
  
  reset: () => void
}

/**
 * Library Slice
 * Manages asset library (uploaded logos)
 */
interface LibrarySlice {
  assets: LibraryAsset[]
  
  addAsset: (asset: Omit<LibraryAsset, 'id' | 'createdAt'>) => void
  deleteAsset: (id: string) => void
  getAssetUsageCount: (id: string) => number
}

type CompositorState = ElementsSlice & LibrarySlice

/**
 * Compositor Store
 * Combined store for element management and asset library
 */
export const useCompositorStore = create<CompositorState>()(
  immer((set, get) => ({
    // Initial State
    elements: [],
    selectedId: null,
    activeFace: 'front',
    assets: [],

    // Add Element — returns the new element's ID for auto-selection
    addElement: (element) => {
      const id = crypto.randomUUID()
      set((state) => {
        const maxZIndex = state.elements.reduce((max, el) => Math.max(max, el.zIndex), -1)

        const newElement: CompositorElement = {
          ...element,
          id,
          zIndex: maxZIndex + 1,
        }

        state.elements.push(newElement)
      })
      return id
    },

    updateElement: (id, updates) => {
      set((state) => {
        const element = state.elements.find((el) => el.id === id)
        if (element) {
          Object.assign(element, updates)
        }
      })
    },

    deleteElement: (id) => {
      set((state) => {
        const index = state.elements.findIndex((el) => el.id === id)
        if (index !== -1) {
          state.elements.splice(index, 1)
          
          // Clear selection if deleted element was selected
          if (state.selectedId === id) {
            state.selectedId = null
          }
        }
      })
    },

    // Duplicate Element (deep copy to avoid shared nested refs)
    duplicateElement: (id) => {
      const source = get().elements.find((el) => el.id === id)
      if (!source) return

      const maxZIndex = get().elements.reduce(
        (max, el) => Math.max(max, el.zIndex),
        -1
      )

      // structuredClone produces a true deep copy outside the Immer draft
      const duplicate: CompositorElement = {
        ...structuredClone(source),
        id: crypto.randomUUID(),
        name: `${source.name} Copy`,
        position: {
          x: Math.min(source.position.x + 0.05, 0.9),
          y: Math.min(source.position.y + 0.05, 0.9),
        },
        zIndex: maxZIndex + 1,
      }

      set((state) => {
        state.elements.push(duplicate)
      })
    },

    selectElement: (id) => {
      set((state) => {
        state.selectedId = id
      })
    },

    moveElementForward: (id) => {
      set((state) => {
        const element = state.elements.find((el) => el.id === id)
        if (!element) return
        
        // Find next higher zIndex
        const sorted = [...state.elements].sort((a, b) => a.zIndex - b.zIndex)
        const currentIndex = sorted.findIndex((el) => el.id === id)
        
        if (currentIndex < sorted.length - 1) {
          // Swap zIndex with next element
          const nextElement = sorted[currentIndex + 1]
          if (nextElement) {
            const tempZIndex = element.zIndex
            element.zIndex = nextElement.zIndex
            nextElement.zIndex = tempZIndex
          }
        }
      })
    },

    moveElementBackward: (id) => {
      set((state) => {
        const element = state.elements.find((el) => el.id === id)
        if (!element) return
        
        // Find next lower zIndex
        const sorted = [...state.elements].sort((a, b) => a.zIndex - b.zIndex)
        const currentIndex = sorted.findIndex((el) => el.id === id)
        
        if (currentIndex > 0) {
          // Swap zIndex with previous element
          const prevElement = sorted[currentIndex - 1]
          if (prevElement) {
            const tempZIndex = element.zIndex
            element.zIndex = prevElement.zIndex
            prevElement.zIndex = tempZIndex
          }
        }
      })
    },

    setActiveFace: (face) => {
      set((state) => {
        state.activeFace = face
      })
    },

    reset: () => {
      set((state) => {
        state.elements = []
        state.selectedId = null
        state.activeFace = 'front'
        state.assets = []
      })
    },

    addAsset: (asset) => {
      set((state) => {
        const newAsset: LibraryAsset = {
          ...asset,
          id: crypto.randomUUID(),
          createdAt: Date.now(),
        }
        
        state.assets.push(newAsset)
      })
    },

    deleteAsset: (id) => {
      const usageCount = get().getAssetUsageCount(id)
      
      // Prevent deletion if asset is in use
      if (usageCount > 0) {
        return
      }
      
      set((state) => {
        const index = state.assets.findIndex((asset) => asset.id === id)
        if (index !== -1) {
          state.assets.splice(index, 1)
        }
      })
    },

    getAssetUsageCount: (id) => {
      const { elements } = get()
      return elements.filter(
        (el) => el.logoData?.assetId === id
      ).length
    },
  }))
)
