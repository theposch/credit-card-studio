export const ASPECT_RATIO_PRESETS = [
  // Screen / Video
  { id: '16:9',      label: 'Screen 16:9',           cssValue: '16/9',    w: 16,  h: 9    },
  { id: '21:9',      label: 'Ultrawide 21:9',         cssValue: '21/9',    w: 21,  h: 9    },
  { id: '4:3',       label: 'Screen 4:3',             cssValue: '4/3',     w: 4,   h: 3    },
  { id: '1:1',       label: 'Square',                 cssValue: '1/1',     w: 1,   h: 1    },
  // Social Media
  { id: '4:5',       label: 'Instagram Portrait 4:5', cssValue: '4/5',     w: 4,   h: 5    },
  { id: '9:16',      label: 'TikTok / Reels / Story', cssValue: '9/16',    w: 9,   h: 16   },
  { id: '1.91:1',    label: 'Facebook / LinkedIn',    cssValue: '191/100', w: 191, h: 100  },
  // iPhone (App Store)
  { id: 'iphone-67', label: 'iPhone 6.7"',            cssValue: '9/19.5',  w: 9,   h: 19.5 },
  // iPad (App Store)
  { id: '3:4',       label: 'iPad Portrait 3:4',      cssValue: '3/4',     w: 3,   h: 4    },
  { id: 'ipad-11',   label: 'iPad Pro 11"',           cssValue: '139/199', w: 139, h: 199  },
] as const

export type AspectRatioId = typeof ASPECT_RATIO_PRESETS[number]['id']
export type AspectRatioPreset = typeof ASPECT_RATIO_PRESETS[number]

export const DEFAULT_ASPECT_RATIO_ID: AspectRatioId = '16:9'

export interface PresetGroup {
  label: string
  presets: ReadonlyArray<AspectRatioId>
}

export const PRESET_GROUPS: ReadonlyArray<PresetGroup> = [
  { label: 'Screen', presets: ['16:9', '21:9', '4:3', '1:1'] },
  { label: 'Social', presets: ['4:5', '9:16', '1.91:1'] },
  { label: 'iPhone', presets: ['iphone-67'] },
  { label: 'iPad',   presets: ['3:4', 'ipad-11'] },
]
