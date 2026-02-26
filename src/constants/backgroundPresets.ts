import type { SceneBackground } from '@/types/environment'
import { DEFAULT_IMAGE_TRANSFORM, DEFAULT_BACKGROUND_EFFECTS } from '@/types/environment'

export interface BackgroundPreset {
  id: string
  name: string
  category: 'solid' | 'gradient' | 'custom'
  background: SceneBackground
}

/**
 * Built-in background presets for Credit Card Studio
 * Designed for product photography and professional card renders
 */
export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  // === SOLID COLORS ===
  {
    id: 'pure-black',
    name: 'Pure Black',
    category: 'solid',
    background: {
      mode: 'solid',
      color: '#000000',
      gradientStops: [],
      gradientAngle: 0,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
      effects: { ...DEFAULT_BACKGROUND_EFFECTS },
    },
  },
  {
    id: 'studio-white',
    name: 'Studio White',
    category: 'solid',
    background: {
      mode: 'solid',
      color: '#ffffff',
      gradientStops: [],
      gradientAngle: 0,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
      effects: { ...DEFAULT_BACKGROUND_EFFECTS },
    },
  },
  {
    id: 'neutral-gray',
    name: 'Neutral Gray',
    category: 'solid',
    background: {
      mode: 'solid',
      color: '#808080',
      gradientStops: [],
      gradientAngle: 0,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
      effects: { ...DEFAULT_BACKGROUND_EFFECTS },
    },
  },
  {
    id: 'warm-beige',
    name: 'Warm Beige',
    category: 'solid',
    background: {
      mode: 'solid',
      color: '#d4c4b0',
      gradientStops: [],
      gradientAngle: 0,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
      effects: { ...DEFAULT_BACKGROUND_EFFECTS },
    },
  },

  // === GRADIENTS ===
  {
    id: 'dark-drama',
    name: 'Dark Drama',
    category: 'gradient',
    background: {
      mode: 'linear-gradient',
      color: '#000000',
      gradientStops: [
        { color: '#1a1a2e', position: 0 },
        { color: '#000000', position: 1 },
      ],
      gradientAngle: 180,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
      effects: { ...DEFAULT_BACKGROUND_EFFECTS },
    },
  },
  {
    id: 'warm-glow',
    name: 'Warm Glow',
    category: 'gradient',
    background: {
      mode: 'linear-gradient',
      color: '#ff6a00',
      gradientStops: [
        { color: '#ff9a56', position: 0 },
        { color: '#ff6a00', position: 1 },
      ],
      gradientAngle: 135,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
      effects: { ...DEFAULT_BACKGROUND_EFFECTS },
    },
  },
  {
    id: 'cool-blue',
    name: 'Cool Blue',
    category: 'gradient',
    background: {
      mode: 'linear-gradient',
      color: '#0066cc',
      gradientStops: [
        { color: '#4a90e2', position: 0 },
        { color: '#0066cc', position: 1 },
      ],
      gradientAngle: 135,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
      effects: { ...DEFAULT_BACKGROUND_EFFECTS },
    },
  },
  {
    id: 'luxury-gold',
    name: 'Luxury Gold',
    category: 'gradient',
    background: {
      mode: 'radial-gradient',
      color: '#d4af37',
      gradientStops: [
        { color: '#ffd700', position: 0 },
        { color: '#b8860b', position: 0.7 },
        { color: '#8b6914', position: 1 },
      ],
      gradientAngle: 0,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
      effects: { ...DEFAULT_BACKGROUND_EFFECTS },
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    category: 'gradient',
    background: {
      mode: 'linear-gradient',
      color: '#ff6b6b',
      gradientStops: [
        { color: '#ff9068', position: 0 },
        { color: '#ff6b6b', position: 0.5 },
        { color: '#4a4e69', position: 1 },
      ],
      gradientAngle: 180,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
      effects: { ...DEFAULT_BACKGROUND_EFFECTS },
    },
  },
  {
    id: 'ocean-depth',
    name: 'Ocean Depth',
    category: 'gradient',
    background: {
      mode: 'linear-gradient',
      color: '#006994',
      gradientStops: [
        { color: '#00b4d8', position: 0 },
        { color: '#0077b6', position: 0.5 },
        { color: '#023e8a', position: 1 },
      ],
      gradientAngle: 180,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
      effects: { ...DEFAULT_BACKGROUND_EFFECTS },
    },
  },
  {
    id: 'purple-haze',
    name: 'Purple Haze',
    category: 'gradient',
    background: {
      mode: 'radial-gradient',
      color: '#6a4c93',
      gradientStops: [
        { color: '#a663cc', position: 0 },
        { color: '#6a4c93', position: 0.6 },
        { color: '#3c2a4d', position: 1 },
      ],
      gradientAngle: 0,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
      effects: { ...DEFAULT_BACKGROUND_EFFECTS },
    },
  },
  {
    id: 'soft-light',
    name: 'Soft Light',
    category: 'gradient',
    background: {
      mode: 'radial-gradient',
      color: '#f5f5f5',
      gradientStops: [
        { color: '#ffffff', position: 0 },
        { color: '#e8e8e8', position: 0.5 },
        { color: '#d0d0d0', position: 1 },
      ],
      gradientAngle: 0,
      imageUrl: null,
      imageFit: 'cover',
      imageTransform: { ...DEFAULT_IMAGE_TRANSFORM },
      effects: { ...DEFAULT_BACKGROUND_EFFECTS },
    },
  },
]

/**
 * Get preset by ID
 */
export function getBackgroundPresetById(id: string): BackgroundPreset | undefined {
  return BACKGROUND_PRESETS.find((p) => p.id === id)
}

/**
 * Get presets by category
 */
export function getBackgroundPresetsByCategory(
  category: 'solid' | 'gradient' | 'custom' | 'all'
): BackgroundPreset[] {
  if (category === 'all') return BACKGROUND_PRESETS
  return BACKGROUND_PRESETS.filter((p) => p.category === category)
}
