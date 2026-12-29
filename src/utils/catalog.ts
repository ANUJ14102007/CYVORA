import type {SceneObject} from '../types'
export function supportsSurface(id:SceneObject){
 return !['gravity','neural','galaxy','dna','tornado','wave','tesseract'].includes(id)
}
export function category(id:SceneObject){return ['world','gravity','blackhole','solar','planet','galaxy'].includes(id)?'Space':['dna','atom','neural','magnetic','reactor','wave'].includes(id)?'Science':'Geometry'}

export const info:Record<SceneObject,string> = {
 sphere:'Trace the ripples inside a shell of light.',
 dna:'Two strands wind around a shared axis.',
 torus:'Follow a single loop as it crosses itself.',
 galaxy:'Four spiral arms sweep out from a bright core.',
 cube:'Nested edges reveal the space inside a cube.',
 neural:'Follow the links between four layers of nodes.',
 atom:'Three paths circle a shared nucleus.',
 wave:'Two waves meet across a moving grid.',
 liquid:'Watch the highlights travel across a polished surface.',
 blackhole:'A band of bright dust circles a dark center.',
 solar:'Five worlds move at different speeds around one star.',
 planet:'A holographic globe wrapped in fine rings.',
 tesseract:'Watch a four-dimensional cube turn in projection.',
 mobius:'Follow the twist to discover a single continuous side.',
 magnetic:'Curved loops suggest the field around a magnet.',
 rings:'Six tilted rings weave in and out of view.',
 fractal:'A repeating structure at different scales.',
 reactor:'A pulsing core surrounded by concentric rings.',
 tornado:'Particles spiral from a narrow base into a wide funnel.',
 cluster:'Turn a group of tapered crystals to see how their edges catch the light.',
 world:'Explore an ocean planet with ridges, clouds and a sunlit edge.',
 gravity:'Dust follows the changing pull of two orbiting masses.'
}
export const presets=['Floating','Orbit','Pulse','Breathing','Spiral','Energy Wave','Energy Burst','Cinematic Reveal','Particle Explosion']
