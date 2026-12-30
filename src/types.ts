export const GRAPHICS_MODES = ['Battery Saver', 'Performance', 'Balanced', 'High', 'Ultra'] as const
export type GraphicsMode = (typeof GRAPHICS_MODES)[number]

export const SCENE_OBJECTS = [
  'sphere',
  'dna',
  'torus',
  'galaxy',
  'cube',
  'neural',
  'atom',
  'wave',
  'liquid',
  'blackhole',
  'solar',
  'planet',
  'tesseract', 'mobius', 'magnetic', 'rings', 'fractal', 'reactor', 'tornado', 'cluster', 'world', 'gravity',
] as const
export const CLASSIC_OBJECTS = SCENE_OBJECTS.slice(0, 12)
export type SceneObject = (typeof SCENE_OBJECTS)[number]

export const THEMES = [
  'cyber-blue',
  'quantum-violet',
  'matrix-green',
  'solar-flare',
  'blood-moon',
  'arctic-core',
  'titanium-silver',
  'andromeda',
  'black-diamond',
  'aurora',
  'neon-tokyo', 'cosmic-gold', 'deep-ocean', 'infrared', 'ghost-white',
] as const
export const CLASSIC_THEMES = THEMES.slice(0, 10)
export type ThemeId = (typeof THEMES)[number]
export type ThemeSelection = ThemeId | `custom:${string}`

export interface ThemeDefinition {
  id: ThemeSelection
  name: string
  color: string
  secondary: string
  accent: string
  glow: string
}

export const ENVIRONMENTS=['Deep Space','Quantum Realm','Neon Grid','Crystal Dimension','Digital Ocean','Cosmic Nebula','Particle Storm','Abstract Cyber City','Particle Universe','Magnetic Field','Solar System','Deep Cosmic Space','Liquid Crystal Universe','Neon Metropolis','Quantum Laboratory','Cosmic Storm','Digital Aurora','Holographic Grid','Floating Crystal Islands','Magnetic Energy Field','Abstract Mirror Dimension','Bioluminescent Ocean','Interstellar Nebula'] as const
export const MATERIALS=['Original','Chrome','Glass','Liquid Metal','Hologram','Crystal','Matte','Neon','Gold','Iridescent','Wireframe','Titanium','Brushed Metal','Silver','Polished Metal','Plasma','Carbon Fiber','Water'] as const
export interface SceneSettings {
  fov:number
  shadow:boolean
  spread:number
  particleMotion:'Drift'|'Spiral'|'Rise'
  environment: typeof ENVIRONMENTS[number]
  material: typeof MATERIALS[number]
  x: number
  y: number
  z: number
  rx: number
  ry: number
  rz: number
  detail: number
  distance: number
  object: SceneObject
  size: number
  rotationSpeed: number
  rotationDirection: 1 | -1
  particleDensity: number
  particleSize: number
  particleSpeed:number
  attraction:number
  trailIntensity:number
  turbulence:number
  roughness:number
  metalness:number
  clearcoat:number
  iridescence:number
  reflectivity:number
  transmission:number
  thickness:number
  emission:number
  color: string
  secondaryColor: string
  glowIntensity: number
  distortion: number
  animationSpeed: number
  wireframe: boolean
  wireframeIntensity: number
  transparency: number
  lightingIntensity: number
  backgroundBrightness: number
  cameraZoom: number
  orbitSpeed: number
  particlesEnabled: boolean
}

export interface UserPreferences {
  theme: ThemeSelection
  customThemes: ThemeDefinition[]
  mode: GraphicsMode
  autoQuality: boolean
  settings: SceneSettings
  reducedMotion: boolean
  highContrast: boolean
  audioEnabled: boolean
  ambientAudioEnabled: boolean
  volume: number
  onboardingCompleted: boolean
}

export interface PerformanceMetrics {
  frames:number
  maximumFps:number
  lowFps:number
  p99:number
  spikes:number
  missed:number
  cpuMs:number
  gpuMs?:number
  longTasks?:number
  gpuSupported:boolean
  programs?:number
  fpsHistory:number[]
  gpuHistory:number[]
  deviceRatio:number
  hardware:ReturnType<typeof import('./utils/telemetry').hardware>
  fps: number
  averageFps: number
  minimumFps: number
  frameTimeHistory: number[]
  frameTimeMs: number
  frameTimeP95Ms: number
  renderWidth: number
  renderHeight: number
  pixelRatio: number
  activeParticles: number
  drawCalls: number
  triangles: number
  geometries: number
  textures: number
}

export function sceneObjectLabel(object: SceneObject): string {
  const labels: Record<SceneObject, string> = {
    sphere: 'Quantum Energy Sphere',
    dna: 'DNA Double Helix',
    torus: 'Quantum Torus',
    galaxy: 'Particle Galaxy',
    cube: 'Crystal Cube',
    neural: 'Neural Network',
    atom: 'Atomic Structure',
    wave: 'Animated Wave Surface',
    liquid: 'Liquid Metal Sphere',
    blackhole: 'Black Hole Visualization',
    solar: 'Solar System',
    planet: 'Holographic Planet',
    world: 'Ocean Planet',
    gravity: 'Binary Gravity',
    tesseract:'Tesseract Projection',
    mobius:'Möbius Strip',
    magnetic:'Magnetic Field',
    rings:'Quantum Rings',
    fractal:'Fractal Structure',
    reactor:'Energy Reactor',
    tornado:'Particle Tornado',
    cluster:'Crystal Cluster',
  }
  return labels[object]
}
