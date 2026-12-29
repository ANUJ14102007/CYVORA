import {finishDefaults} from './finish'
import {
  ENVIRONMENTS, MATERIALS, GRAPHICS_MODES,
  SCENE_OBJECTS,
  THEMES,
  type GraphicsMode,

  type ThemeDefinition,
  type ThemeId,
  type ThemeSelection,
  type UserPreferences,
} from '../types'

export const PREFERENCE_STORAGE_KEY = 'nexus3d.preferences.v3'
const LEGACY_PREFERENCE_STORAGE_KEY = 'nexus3d.preferences.v2'

export const themeDefinitions: Record<ThemeId, ThemeDefinition> = {
  'neon-tokyo': {...{"name":"Neon Tokyo","id":"neon-tokyo","color":"#ff318a","secondary":"#39ecff","accent":"#ad52ff"}, glow:colorToRgb('#ff318a')},
  'cosmic-gold': {...{"name":"Cosmic Gold","id":"cosmic-gold","color":"#ffbd42","secondary":"#fff2ab","accent":"#f38133"}, glow:colorToRgb('#ffbd42')},
  'deep-ocean': {...{"name":"Deep Ocean","id":"deep-ocean","color":"#1083cf","secondary":"#18f2ce","accent":"#1250aa"}, glow:colorToRgb('#1083cf')},
  'infrared': {...{"name":"Infrared","id":"infrared","color":"#f04432","secondary":"#ff8855","accent":"#e33275"}, glow:colorToRgb('#f04432')},
  'ghost-white': {...{"name":"Ghost White","id":"ghost-white","color":"#e6eeff","secondary":"#bedcff","accent":"#927cff"}, glow:colorToRgb('#e6eeff')},
  'cyber-blue': {
    id: 'cyber-blue',
    name: 'Cyber Blue',
    color: '#2563ff',
    secondary: '#00e5ff',
    accent: '#8b5cf6',
    glow: '37, 99, 255',
  },
  'quantum-violet': {
    id: 'quantum-violet',
    name: 'Quantum Violet',
    color: '#8b5cf6',
    secondary: '#b026ff',
    accent: '#00e5ff',
    glow: '139, 92, 246',
  },
  'matrix-green': {
    id: 'matrix-green',
    name: 'Matrix Green',
    color: '#22c55e',
    secondary: '#a3e635',
    accent: '#00e5a8',
    glow: '34, 197, 94',
  },
  'solar-flare': {
    id: 'solar-flare',
    name: 'Solar Flare',
    color: '#facc15',
    secondary: '#fb7185',
    accent: '#ff9d42',
    glow: '250, 204, 21',
  },
  'blood-moon': {
    id: 'blood-moon',
    name: 'Blood Moon',
    color: '#ef4444',
    secondary: '#fb7185',
    accent: '#b91c1c',
    glow: '239, 68, 68',
  },
  'arctic-core': {
    id: 'arctic-core',
    name: 'Arctic Core',
    color: '#00e5ff',
    secondary: '#67e8f9',
    accent: '#2563ff',
    glow: '0, 229, 255',
  },
  'titanium-silver': {
    id: 'titanium-silver',
    name: 'Titanium Silver',
    color: '#cbd5e1',
    secondary: '#e8f1ff',
    accent: '#94a3b8',
    glow: '203, 213, 225',
  },
  andromeda: {
    id: 'andromeda',
    name: 'Andromeda',
    color: '#a855f7',
    secondary: '#38bdf8',
    accent: '#ec4899',
    glow: '168, 85, 247',
  },
  'black-diamond': {
    id: 'black-diamond',
    name: 'Black Diamond',
    color: '#94a3b8',
    secondary: '#e2e8f0',
    accent: '#475569',
    glow: '148, 163, 184',
  },
  aurora: {
    id: 'aurora',
    name: 'Aurora',
    color: '#34d399',
    secondary: '#22d3ee',
    accent: '#a78bfa',
    glow: '52, 211, 153',
  },
}

export const modeProfiles: Record<GraphicsMode, {
  particles: number
  pixelRatio: number
  bloom: boolean
  targetFps: number
  geometryQuality: number
}> = {
  'Battery Saver': { particles: 180, pixelRatio: 0.7, bloom: false, targetFps: 30, geometryQuality: 0.5 },
  Performance: { particles: 300, pixelRatio: 0.85, bloom: false, targetFps: 30, geometryQuality: 0.65 },
  Balanced: { particles: 650, pixelRatio: 1.1, bloom: false, targetFps: 60, geometryQuality: 0.85 },
  High: { particles: 900, pixelRatio: 1.4, bloom: true, targetFps: 60, geometryQuality: 1 },
  Ultra: { particles: 1200, pixelRatio: 1.65, bloom: true, targetFps: 60, geometryQuality: 1.2 },
}

export const defaultPreferences: UserPreferences = {
  theme: 'cyber-blue',
  customThemes: [],
  mode: 'Balanced',
  autoQuality: true,
  settings: {
    object: 'sphere', fov:42,shadow:false,spread:1,particleMotion:'Drift',environment:'Deep Space', material:'Original', ...{x:0,y:0,z:0,rx:0,ry:0,rz:0,detail:1,distance:5.15},
    size: 1,
    rotationSpeed: 0.7,
    rotationDirection: 1,
    particleDensity: modeProfiles.Balanced.particles,
    particleSize: 1, particleSpeed:1,attraction:.28,trailIntensity:1,turbulence:.2,
    ...finishDefaults('Original'),
    color: themeDefinitions['cyber-blue'].color,
    secondaryColor: themeDefinitions['cyber-blue'].secondary,
    glowIntensity: 0.7,
    distortion: 0.5,
    animationSpeed: 1,
    wireframe: true,
    wireframeIntensity: 0.65,
    transparency: 1,
    lightingIntensity: 1,
    backgroundBrightness: 0.65,
    cameraZoom: 5.15,
    orbitSpeed: 0.35,
    particlesEnabled: true,
  },
  reducedMotion: false,
  highContrast: false,
  audioEnabled: false,
  ambientAudioEnabled: false,
  volume: 0.35,
  onboardingCompleted: false,
}

export const themeList = THEMES.map(id => themeDefinitions[id])

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isOneOf = <T extends string>(value: unknown, options: readonly T[]): value is T =>
  typeof value === 'string' && options.includes(value as T)

const numberInRange = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback

const isHexColor = (value: unknown): value is string =>
  typeof value === 'string' && /^#[\da-f]{6}$/i.test(value)

const legacyThemeIds: Record<string, ThemeId> = {
  'supernova-orange': 'solar-flare',
  'arctic-cyan': 'arctic-core',
  'lunar-silver': 'titanium-silver',
}

function colorToRgb(value: string) {
  const hex = value.slice(1)
  return [0, 2, 4].map((index) => Number.parseInt(hex.slice(index, index + 2), 16)).join(', ')
}

function sanitizeCustomThemes(value: unknown): ThemeDefinition[] {
  if (!Array.isArray(value)) return []
  return value.slice(0, 6).flatMap((entry): ThemeDefinition[] => {
    if (!isRecord(entry) || typeof entry.id !== 'string' || !/^custom:[\w-]{1,32}$/.test(entry.id)) {
      return []
    }
    if (
      typeof entry.name !== 'string' ||
      entry.name.trim().length === 0 ||
      !isHexColor(entry.color) ||
      !isHexColor(entry.secondary) ||
      !isHexColor(entry.accent)
    ) {
      return []
    }
    return [{
      id: entry.id as `custom:${string}`,
      name: entry.name.trim().slice(0, 24),
      color: entry.color,
      secondary: entry.secondary,
      accent: entry.accent,
      glow: colorToRgb(entry.color),
    }]
  })
}

export function getThemeDefinition(
  theme: ThemeSelection,
  customThemes: readonly ThemeDefinition[] = [],
): ThemeDefinition {
  if (theme.startsWith('custom:')) {
    const custom = customThemes.find((item) => item.id === theme)
    if (custom) return custom
  }
  return themeDefinitions[theme as ThemeId] ?? themeDefinitions['cyber-blue']
}

export function sanitizePreferences(value: unknown, base = defaultPreferences): UserPreferences {
  if (!isRecord(value)) return base
  const rawSettings = isRecord(value.settings) ? value.settings : {}
  const surfaceDefaults=finishDefaults(isOneOf(rawSettings.material,MATERIALS)?rawSettings.material:'Original')
  const customThemes = sanitizeCustomThemes(value.customThemes ?? base.customThemes)
  const legacyTheme = typeof value.theme === 'string' ? legacyThemeIds[value.theme] : undefined
  const selectedTheme = isOneOf(value.theme, THEMES) ? value.theme : legacyTheme
  const theme: ThemeSelection = selectedTheme ??
    (typeof value.theme === 'string' && customThemes.some((item) => item.id === value.theme)
      ? value.theme as `custom:${string}`
      : base.theme)
  const mode = isOneOf(value.mode, GRAPHICS_MODES) ? value.mode : base.mode
  const themeDefinition = getThemeDefinition(theme, customThemes)
  const object = isOneOf(rawSettings.object, SCENE_OBJECTS)
    ? rawSettings.object
    : base.settings.object
  const color =
    isHexColor(rawSettings.color)
      ? rawSettings.color
      : themeDefinition.color
  const secondaryColor = isHexColor(rawSettings.secondaryColor)
    ? rawSettings.secondaryColor
    : themeDefinition.secondary

  return {
    theme,
    customThemes,
    mode,
    autoQuality: typeof value.autoQuality === 'boolean' ? value.autoQuality : base.autoQuality,
    reducedMotion: typeof value.reducedMotion === 'boolean' ? value.reducedMotion : base.reducedMotion,
    highContrast: typeof value.highContrast === 'boolean' ? value.highContrast : base.highContrast,
    audioEnabled: typeof value.audioEnabled === 'boolean' ? value.audioEnabled : base.audioEnabled,
    ambientAudioEnabled:
      typeof value.ambientAudioEnabled === 'boolean'
        ? value.ambientAudioEnabled
        : base.ambientAudioEnabled,
    volume: numberInRange(value.volume, 0, 1, base.volume),
    onboardingCompleted:
      typeof value.onboardingCompleted === 'boolean'
        ? value.onboardingCompleted
        : base.onboardingCompleted,
    settings: {
      object,
      fov:numberInRange(rawSettings.fov,32,70,base.settings.fov),
      shadow:typeof rawSettings.shadow==='boolean'?rawSettings.shadow:base.settings.shadow,
      spread:numberInRange(rawSettings.spread,.15,2.5,base.settings.spread),
      particleMotion:isOneOf(rawSettings.particleMotion,['Drift','Spiral','Rise'] as const)?rawSettings.particleMotion:base.settings.particleMotion,
      environment:isOneOf(rawSettings.environment,ENVIRONMENTS)?rawSettings.environment:base.settings.environment,
      material:isOneOf(rawSettings.material,MATERIALS)?rawSettings.material:base.settings.material,
      x:numberInRange(rawSettings.x,-2,2,base.settings.x),
      y:numberInRange(rawSettings.y,-2,2,base.settings.y),
      z:numberInRange(rawSettings.z,-2,2,base.settings.z),
      rx:numberInRange(rawSettings.rx,-360,360,base.settings.rx),
      ry:numberInRange(rawSettings.ry,-360,360,base.settings.ry),
      rz:numberInRange(rawSettings.rz,-360,360,base.settings.rz),
      detail:numberInRange(rawSettings.detail,.5,1,base.settings.detail),
      distance:numberInRange(rawSettings.distance,3,10,base.settings.distance),
      size: numberInRange(rawSettings.size, 0.55, 1.55, base.settings.size),
      rotationSpeed: numberInRange(rawSettings.rotationSpeed, 0, 2, base.settings.rotationSpeed),
      rotationDirection: rawSettings.rotationDirection === -1 ? -1 : 1,
      particleDensity: Math.round(
        numberInRange(rawSettings.particleDensity, 100, 1800, modeProfiles[mode].particles) / 5,
      ) * 5,
      particleSpeed:numberInRange(rawSettings.particleSpeed,0,3,1),
      attraction:numberInRange(rawSettings.attraction,-1,1,.28),
      trailIntensity:numberInRange(rawSettings.trailIntensity,0,1,1),
      turbulence:numberInRange(rawSettings.turbulence,0,1,.2),
      roughness:numberInRange(rawSettings.roughness,0,1,surfaceDefaults.roughness),
      metalness:numberInRange(rawSettings.metalness,0,1,surfaceDefaults.metalness),
      clearcoat:numberInRange(rawSettings.clearcoat,0,1,surfaceDefaults.clearcoat),
      iridescence:numberInRange(rawSettings.iridescence,0,1,surfaceDefaults.iridescence),
      reflectivity:numberInRange(rawSettings.reflectivity,0,1,surfaceDefaults.reflectivity),
      transmission:numberInRange(rawSettings.transmission,0,1,surfaceDefaults.transmission),
      thickness:numberInRange(rawSettings.thickness,0,1,surfaceDefaults.thickness),
      emission:numberInRange(rawSettings.emission,0,1,surfaceDefaults.emission),
      particleSize: numberInRange(rawSettings.particleSize, 0.5, 2, base.settings.particleSize),
      color,
      secondaryColor,
      glowIntensity: numberInRange(rawSettings.glowIntensity, 0, 1.5, base.settings.glowIntensity),
      distortion: numberInRange(rawSettings.distortion, 0, 1, base.settings.distortion),
      animationSpeed: numberInRange(rawSettings.animationSpeed, 0, 2, base.settings.animationSpeed),
      wireframe: typeof rawSettings.wireframe === 'boolean' ? rawSettings.wireframe : base.settings.wireframe,
      wireframeIntensity: numberInRange(
        rawSettings.wireframeIntensity,
        0,
        1,
        base.settings.wireframeIntensity,
      ),
      transparency: numberInRange(rawSettings.transparency, 0.1, 1, base.settings.transparency),
      lightingIntensity: numberInRange(
        rawSettings.lightingIntensity,
        0,
        2,
        base.settings.lightingIntensity,
      ),
      backgroundBrightness: numberInRange(
        rawSettings.backgroundBrightness,
        0.1,
        1,
        base.settings.backgroundBrightness,
      ),
      cameraZoom: numberInRange(rawSettings.cameraZoom, 3.2, 8, base.settings.cameraZoom),
      orbitSpeed: numberInRange(rawSettings.orbitSpeed, 0, 2, base.settings.orbitSpeed),
      particlesEnabled:
        typeof rawSettings.particlesEnabled === 'boolean'
          ? rawSettings.particlesEnabled
          : base.settings.particlesEnabled,
    },
  }
}

export function loadPreferences(): UserPreferences {
  const systemDefaults: UserPreferences = {
    ...defaultPreferences,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  }
  let saved: unknown = systemDefaults
  try {
    const stored = window.localStorage.getItem(PREFERENCE_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_PREFERENCE_STORAGE_KEY)
    if (stored) saved = JSON.parse(stored) as unknown
  } catch (error) {
    console.error('CYVORA preferences could not be loaded from local storage.', error)
  }

  const base = sanitizePreferences(saved, systemDefaults)
  const shared = new URLSearchParams(window.location.search).get('nexus')
  if (!shared) return base
  try {
    return sanitizePreferences(JSON.parse(shared) as unknown, base)
  } catch (error) {
    console.error('The shared CYVORA settings URL is invalid.', error)
    return base
  }
}

export function serializePreferences(preferences: UserPreferences): string {
  return JSON.stringify({
    theme: preferences.theme,
    customThemes: preferences.customThemes,
    mode: preferences.mode,
    autoQuality: preferences.autoQuality,
    settings: preferences.settings,
    reducedMotion: preferences.reducedMotion,
    highContrast: preferences.highContrast,
  })
}

export {sceneObjectLabel} from '../types'
