import type {SceneSettings} from '../types'
import {ENVIRONMENTS} from '../types'
const notes=['A cold star field with a distant blue horizon.','Particles drift through a violet interference field.','A cyan coordinate plane fades into darkness.','Refracted violet facets frame the subject.','A field of blue waves moves beneath the camera.','Clouds of rose and indigo light.','Curved streams of luminous dust.','A procedural skyline on a neon horizon.','A star field slowly expands and contracts.','Bands of light trace a magnetic field.','A family of orbits surrounds the scene.']
const descriptions=[
 'Blue starlight fades into a distant horizon.', 'Moving facets split the light.', 'A city of violet windows.', 'Pulses cross a fine measuring grid.',
 'Bright clouds spiral toward the center.', 'A curtain of green light drifts overhead.', 'An endless grid bends around the scene.',
 'Islands of crystal float above the horizon.', 'Fine lines trace a moving magnetic field.', 'A mirrored tunnel folds light into repeating shapes.',
 'Waves carry light through the water.', 'Clouds of dust catch the glow of distant stars.'
]
export function worldInfo(index:number){return notes[index]??descriptions[index-11]}
export function worldPreset(environment:SceneSettings['environment']):Partial<SceneSettings>{
 const i=ENVIRONMENTS.indexOf(environment)
 return {environment,lightingIntensity:.75+i%6*.15,cameraZoom:4.3+i%7*.24,backgroundBrightness:.46+i%4*.1,
  particleMotion:(['Drift','Spiral','Rise'] as const)[i%3],particleSize:.7+i%5*.18}
}
