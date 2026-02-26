import { describe, it, expect, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import { Canvas } from '@react-three/fiber'
import { ElementMesh } from './ElementMesh'
import { DEFAULT_ELEMENT_MATERIAL } from '@/constants/elementMaterialPresets'
import { normalizedToWorld } from '@/lib/elements/coordinateConversion'
import type { CompositorElement } from '@/types'

describe('ElementMesh', () => {
  let baseElement: CompositorElement

  beforeEach(() => {
    baseElement = {
      id: 'test-1',
      name: 'Test Element',
      type: 'text',
      face: 'front',
      visible: true,
      locked: false,
      position: { x: 0.5, y: 0.5 },
      size: { width: 0.4, height: 0.08 },
      rotation: 0,
      zIndex: 0,
      materialPreset: null,
      material: { ...DEFAULT_ELEMENT_MATERIAL },
      textData: {
        content: 'Sample Text',
        fontFamily: 'sans-serif',
        fontSize: 0.04,
        fontWeight: 'normal',
        letterSpacing: 0.05,
      },
    }
  })

  it('should render text element as a mesh', () => {
    const { container } = render(
      <Canvas>
        <ElementMesh element={baseElement} />
      </Canvas>
    )

    expect(container).toBeTruthy()
  })

  it('should render logo element', () => {
    const logoElement: CompositorElement = {
      ...baseElement,
      type: 'logo',
      textData: undefined,
      logoData: {
        assetId: 'asset-1',
        url: 'data:image/svg+xml,<svg></svg>',
        aspectRatio: 1.5,
      },
    }

    const { container } = render(
      <Canvas>
        <ElementMesh element={logoElement} />
      </Canvas>
    )

    expect(container).toBeTruthy()
  })

  it('should handle custom material properties', () => {
    const customElement: CompositorElement = {
      ...baseElement,
      material: {
        ...DEFAULT_ELEMENT_MATERIAL,
        color: '#ffd700',
        metalness: 0.9,
        roughness: 0.2,
        clearcoat: 0.8,
        clearcoatRoughness: 0.1,
      },
    }

    const { container } = render(
      <Canvas>
        <ElementMesh element={customElement} />
      </Canvas>
    )

    expect(container).toBeTruthy()
  })

  it('should position back-face elements with mirrored X and negative Z', () => {
    const backElement: CompositorElement = {
      ...baseElement,
      face: 'back',
    }

    // Verify coordinate conversion for back face
    const worldPos = normalizedToWorld(
      backElement.position,
      backElement.size,
      0.025,
      'back'
    )

    const frontPos = normalizedToWorld(
      baseElement.position,
      baseElement.size,
      0.025,
      'front'
    )

    // Back face should have mirrored X
    expect(worldPos.x).toBeCloseTo(-frontPos.x, 4)
    // Back face should have negative Z
    expect(worldPos.z).toBeLessThan(0)
    expect(frontPos.z).toBeGreaterThan(0)

    const { container } = render(
      <Canvas>
        <ElementMesh element={backElement} />
      </Canvas>
    )

    expect(container).toBeTruthy()
  })

  it('should handle rotation', () => {
    const rotatedElement: CompositorElement = {
      ...baseElement,
      rotation: 45,
    }

    const { container } = render(
      <Canvas>
        <ElementMesh element={rotatedElement} />
      </Canvas>
    )

    expect(container).toBeTruthy()
  })

  it('should handle text with no letter spacing', () => {
    const noSpacingElement: CompositorElement = {
      ...baseElement,
      textData: {
        content: 'No Spacing',
        fontFamily: 'sans-serif',
        fontSize: 0.04,
        fontWeight: 'bold',
        letterSpacing: 0,
      },
    }

    const { container } = render(
      <Canvas>
        <ElementMesh element={noSpacingElement} />
      </Canvas>
    )

    expect(container).toBeTruthy()
  })

  it('should handle iridescence material properties', () => {
    const iridElement: CompositorElement = {
      ...baseElement,
      material: {
        ...DEFAULT_ELEMENT_MATERIAL,
        iridescence: 1.0,
        iridescenceIOR: 1.8,
        iridescenceThicknessRange: [200, 600] as [number, number],
      },
    }

    const { container } = render(
      <Canvas>
        <ElementMesh element={iridElement} />
      </Canvas>
    )

    expect(container).toBeTruthy()
  })
})
