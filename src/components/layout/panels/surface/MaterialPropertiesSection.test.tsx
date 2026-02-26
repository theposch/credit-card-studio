import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { useMaterialStore } from '@/stores'

// Mock the store
vi.mock('@/stores', () => ({
  useMaterialStore: vi.fn(),
}))

// Mock the materials lib
vi.mock('@/lib/materials', () => ({
  MATERIAL_PRESETS: {
    glossyPlastic: {
      config: {
        metalness: 0.0,
        roughness: 0.2,
        clearcoat: 0.0,
        clearcoatRoughness: 0.1,
      },
    },
  },
}))

describe('MaterialPropertiesSection - Synced front/back/core controls', () => {
  const mockSetSurfaceMetalness = vi.fn()
  const mockSetSurfaceRoughness = vi.fn()
  const mockSetSurfaceClearcoat = vi.fn()
  const mockSetSurfaceClearcoatRoughness = vi.fn()

  const createMockStore = (overrides?: Record<string, unknown>) => ({
    surfaces: {
      front: { metalness: 0.5, roughness: 0.5, clearcoat: 0, clearcoatRoughness: 0.1 },
      back: { metalness: 0.5, roughness: 0.5, clearcoat: 0, clearcoatRoughness: 0.1 },
      core: { metalness: 0, roughness: 0.5, clearcoat: 0, clearcoatRoughness: 0.1 },
    },
    textures: {
      front: { presetId: null },
      back: { presetId: null },
    },
    currentPreset: 'glossyPlastic',
    setSurfaceMetalness: mockSetSurfaceMetalness,
    setSurfaceRoughness: mockSetSurfaceRoughness,
    setSurfaceClearcoat: mockSetSurfaceClearcoat,
    setSurfaceClearcoatRoughness: mockSetSurfaceClearcoatRoughness,
    ...overrides,
  } as unknown as ReturnType<typeof useMaterialStore>)

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(useMaterialStore).mockReturnValue(createMockStore())
  })

  it('should extract surface setters from the store', async () => {
    const { MaterialPropertiesSection } = await import('./MaterialPropertiesSection')
    render(<MaterialPropertiesSection />)

    expect(useMaterialStore).toHaveBeenCalled()

    const storeReturn = vi.mocked(useMaterialStore).mock.results[0]?.value
    expect(storeReturn.setSurfaceMetalness).toBeDefined()
    expect(storeReturn.setSurfaceRoughness).toBeDefined()
    expect(storeReturn.setSurfaceClearcoat).toBeDefined()
    expect(storeReturn.setSurfaceClearcoatRoughness).toBeDefined()
  })

  it('should render metalness and roughness sliders', async () => {
    const { MaterialPropertiesSection } = await import('./MaterialPropertiesSection')
    render(<MaterialPropertiesSection />)

    expect(screen.getByText(/Metalness:/)).toBeInTheDocument()
    expect(screen.getByText(/Roughness:/)).toBeInTheDocument()
  })

  it('should show multiplier label when texture is active', async () => {
    vi.mocked(useMaterialStore).mockReturnValue(
      createMockStore({
        textures: {
          front: { presetId: 'gold-paint-metal' },
          back: { presetId: null },
        },
      }),
    )

    const { MaterialPropertiesSection } = await import('./MaterialPropertiesSection')
    render(<MaterialPropertiesSection />)

    expect(screen.getByText('(Multiplier)')).toBeInTheDocument()
  })

  it('should always show reset button', async () => {
    const { MaterialPropertiesSection } = await import('./MaterialPropertiesSection')
    render(<MaterialPropertiesSection />)

    expect(screen.getByText('Reset')).toBeInTheDocument()
  })

  it('should call all surface setters when reset is clicked', async () => {
    const { MaterialPropertiesSection } = await import('./MaterialPropertiesSection')
    render(<MaterialPropertiesSection />)

    const resetButton = screen.getByText('Reset')
    resetButton.click()

    // Should reset metalness to glossy plastic defaults (0.0)
    expect(mockSetSurfaceMetalness).toHaveBeenCalledWith('front', 0.0)
    expect(mockSetSurfaceMetalness).toHaveBeenCalledWith('back', 0.0)

    // Should reset roughness to glossy plastic defaults (0.2)
    expect(mockSetSurfaceRoughness).toHaveBeenCalledWith('front', 0.2)
    expect(mockSetSurfaceRoughness).toHaveBeenCalledWith('back', 0.2)

    // Should reset clearcoat to 0
    expect(mockSetSurfaceClearcoat).toHaveBeenCalledWith('front', 0.0)
    expect(mockSetSurfaceClearcoat).toHaveBeenCalledWith('back', 0.0)
    expect(mockSetSurfaceClearcoat).toHaveBeenCalledWith('core', 0.0)

    // Should reset clearcoat roughness to 0.1
    expect(mockSetSurfaceClearcoatRoughness).toHaveBeenCalledWith('front', 0.1)
    expect(mockSetSurfaceClearcoatRoughness).toHaveBeenCalledWith('back', 0.1)
    expect(mockSetSurfaceClearcoatRoughness).toHaveBeenCalledWith('core', 0.1)
  })
})
