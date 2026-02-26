import { describe, it, expect, beforeEach } from 'vitest'
import * as THREE from 'three'
import { applyTexturesToMaterial, clearMaterialTextures } from './applyTextures'
import type { LoadedTextures, SurfaceTextureState } from '@/types/texture'

describe('applyTextures', () => {
  let material: THREE.MeshPhysicalMaterial
  
  beforeEach(() => {
    material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      roughness: 0.5,
      metalness: 0.5,
    })
  })
  
  describe('applyTexturesToMaterial', () => {
    it('should apply color texture with tint', () => {
      const colorTexture = new THREE.Texture()
      colorTexture.repeat = new THREE.Vector2(1, 1)
      colorTexture.offset = new THREE.Vector2(0, 0)
      colorTexture.rotation = 0
      colorTexture.center = new THREE.Vector2(0.5, 0.5)
      
      const textures: LoadedTextures = {
        color: colorTexture,
        normal: null,
        roughness: null,
        metalness: null,
        ao: null,
        displacement: null,
      }
      
      const textureState: SurfaceTextureState = {
        presetId: 'test',
        tintColor: '#ff0000',
        displacementEnabled: false,
        displacementScale: 0.05,
        uvTransform: {
          scaleX: 1.0,
          scaleY: 1.0,
          offsetX: 0.0,
          offsetY: 0.0,
          rotation: 0.0,
        },
      }
      
      applyTexturesToMaterial(material, textures, textureState, '#ffffff')
      
      expect(material.map).toBe(colorTexture)
      expect(material.color.getHexString()).toBe('ff0000')
    })
    
    it('should apply normal map', () => {
      const normalTexture = new THREE.Texture()
      normalTexture.repeat = new THREE.Vector2(1, 1)
      normalTexture.offset = new THREE.Vector2(0, 0)
      normalTexture.rotation = 0
      normalTexture.center = new THREE.Vector2(0.5, 0.5)
      
      const textures: LoadedTextures = {
        color: null,
        normal: normalTexture,
        roughness: null,
        metalness: null,
        ao: null,
        displacement: null,
      }
      
      const textureState: SurfaceTextureState = {
        presetId: 'test',
        tintColor: '#ffffff',
        displacementEnabled: false,
        displacementScale: 0.05,
        uvTransform: {
          scaleX: 1.0,
          scaleY: 1.0,
          offsetX: 0.0,
          offsetY: 0.0,
          rotation: 0.0,
        },
      }
      
      applyTexturesToMaterial(material, textures, textureState, '#ffffff')
      
      expect(material.normalMap).toBe(normalTexture)
      expect(material.normalScale).toEqual(new THREE.Vector2(1, 1))
    })
    
    it('should apply roughness map with slider as multiplier', () => {
      const roughnessTexture = new THREE.Texture()
      roughnessTexture.repeat = new THREE.Vector2(1, 1)
      roughnessTexture.offset = new THREE.Vector2(0, 0)
      roughnessTexture.rotation = 0
      roughnessTexture.center = new THREE.Vector2(0.5, 0.5)
      
      const textures: LoadedTextures = {
        color: null,
        normal: null,
        roughness: roughnessTexture,
        metalness: null,
        ao: null,
        displacement: null,
      }
      
      const textureState: SurfaceTextureState = {
        presetId: 'test',
        tintColor: '#ffffff',
        displacementEnabled: false,
        displacementScale: 0.05,
        uvTransform: {
          scaleX: 1.0,
          scaleY: 1.0,
          offsetX: 0.0,
          offsetY: 0.0,
          rotation: 0.0,
        },
      }
      
      material.roughness = 0.8
      
      applyTexturesToMaterial(material, textures, textureState, '#ffffff')
      
      expect(material.roughnessMap).toBe(roughnessTexture)
      expect(material.roughness).toBe(0.8) // Slider value preserved as multiplier
    })
    
    it('should apply UV transform to all textures', () => {
      const texture1 = new THREE.Texture()
      const texture2 = new THREE.Texture()
      texture1.repeat = new THREE.Vector2(1, 1)
      texture1.offset = new THREE.Vector2(0, 0)
      texture1.rotation = 0
      texture1.center = new THREE.Vector2(0.5, 0.5)
      texture2.repeat = new THREE.Vector2(1, 1)
      texture2.offset = new THREE.Vector2(0, 0)
      texture2.rotation = 0
      texture2.center = new THREE.Vector2(0.5, 0.5)
      
      const textures: LoadedTextures = {
        color: texture1,
        normal: texture2,
        roughness: null,
        metalness: null,
        ao: null,
        displacement: null,
      }
      
      const textureState: SurfaceTextureState = {
        presetId: 'test',
        tintColor: '#ffffff',
        displacementEnabled: false,
        displacementScale: 0.05,
        uvTransform: {
          scaleX: 2.0,
          scaleY: 1.5,
          offsetX: 0.1,
          offsetY: 0.2,
          rotation: Math.PI / 4,
        },
      }
      
      applyTexturesToMaterial(material, textures, textureState, '#ffffff')
      
      expect(texture1.repeat.x).toBe(2.0)
      expect(texture1.repeat.y).toBe(1.5)
      expect(texture1.offset.x).toBe(0.1)
      expect(texture1.offset.y).toBe(0.2)
      expect(texture1.rotation).toBe(Math.PI / 4)
      
      expect(texture2.repeat.x).toBe(2.0)
      expect(texture2.repeat.y).toBe(1.5)
    })
    
    it('should apply displacement only when enabled', () => {
      const displacementTexture = new THREE.Texture()
      displacementTexture.repeat = new THREE.Vector2(1, 1)
      displacementTexture.offset = new THREE.Vector2(0, 0)
      displacementTexture.rotation = 0
      displacementTexture.center = new THREE.Vector2(0.5, 0.5)
      
      const textures: LoadedTextures = {
        color: null,
        normal: null,
        roughness: null,
        metalness: null,
        ao: null,
        displacement: displacementTexture,
      }
      
      const textureStateDisabled: SurfaceTextureState = {
        presetId: 'test',
        tintColor: '#ffffff',
        displacementEnabled: false,
        displacementScale: 0.05,
        uvTransform: {
          scaleX: 1.0,
          scaleY: 1.0,
          offsetX: 0.0,
          offsetY: 0.0,
          rotation: 0.0,
        },
      }
      
      applyTexturesToMaterial(material, textures, textureStateDisabled, '#ffffff')
      expect(material.displacementMap).toBeNull()
      
      const textureStateEnabled: SurfaceTextureState = {
        ...textureStateDisabled,
        displacementEnabled: true,
      }
      
      applyTexturesToMaterial(material, textures, textureStateEnabled, '#ffffff')
      expect(material.displacementMap).toBe(displacementTexture)
      expect(material.displacementScale).toBe(0.05)
    })
    
    it('should apply AO map', () => {
      const aoTexture = new THREE.Texture()
      aoTexture.repeat = new THREE.Vector2(1, 1)
      aoTexture.offset = new THREE.Vector2(0, 0)
      aoTexture.rotation = 0
      aoTexture.center = new THREE.Vector2(0.5, 0.5)
      
      const textures: LoadedTextures = {
        color: null,
        normal: null,
        roughness: null,
        metalness: null,
        ao: aoTexture,
        displacement: null,
      }
      
      const textureState: SurfaceTextureState = {
        presetId: 'test',
        tintColor: '#ffffff',
        displacementEnabled: false,
        displacementScale: 0.05,
        uvTransform: {
          scaleX: 1.0,
          scaleY: 1.0,
          offsetX: 0.0,
          offsetY: 0.0,
          rotation: 0.0,
        },
      }
      
      applyTexturesToMaterial(material, textures, textureState, '#ffffff')
      
      expect(material.aoMap).toBe(aoTexture)
      expect(material.aoMapIntensity).toBe(1.0)
    })
    
    it('should preserve material clearcoat values (controlled by material properties)', () => {
      const colorTexture = new THREE.Texture()
      const textures: LoadedTextures = {
        color: colorTexture,
        normal: null,
        roughness: null,
        metalness: null,
        ao: null,
        displacement: null,
      }
      
      const textureState: SurfaceTextureState = {
        presetId: 'rock-texture',
        tintColor: '#ffffff',
        displacementEnabled: false,
        displacementScale: 0.05,
        uvTransform: {
          scaleX: 1.0,
          scaleY: 1.0,
          offsetX: 0.0,
          offsetY: 0.0,
          rotation: 0.0,
        },
      }
      
      // Set clearcoat on material (like a glossy plastic preset)
      material.clearcoat = 0.8
      material.clearcoatRoughness = 0.2
      
      applyTexturesToMaterial(material, textures, textureState, '#ffffff')
      
      // Should preserve clearcoat values (not modified by texture application)
      expect(material.clearcoat).toBe(0.8)
      expect(material.clearcoatRoughness).toBe(0.2)
    })
  })
  
  describe('clearMaterialTextures', () => {
    it('should clear all texture maps', () => {
      material.map = new THREE.Texture()
      material.normalMap = new THREE.Texture()
      material.roughnessMap = new THREE.Texture()
      material.metalnessMap = new THREE.Texture()
      material.aoMap = new THREE.Texture()
      material.displacementMap = new THREE.Texture()
      
      clearMaterialTextures(material)
      
      expect(material.map).toBeNull()
      expect(material.normalMap).toBeNull()
      expect(material.roughnessMap).toBeNull()
      expect(material.metalnessMap).toBeNull()
      expect(material.aoMap).toBeNull()
      expect(material.displacementMap).toBeNull()
    })
    
    it('should handle material with no textures', () => {
      material.map = null
      material.normalMap = null
      
      // Should not throw
      expect(() => clearMaterialTextures(material)).not.toThrow()
      
      expect(material.map).toBeNull()
      expect(material.normalMap).toBeNull()
    })
  })
})
