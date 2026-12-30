import type {CSSProperties} from 'react'
import type {SceneObject} from '../types'
import type {Feature, World} from './features'

// Tool icons retain their original artwork. Detail animates a specific SVG component.
type Route = [effect:string, seconds:number, path?:string]
const tools:Record<string,Route>={
 paths:['pan',5,'M7 33Q18 0 40 25T73 16'], 'motion-options':['spring',6], 'export-config':['send',6],
 'gallery-favorites':['pulse',5],opened:['tick',8],
 explore:['compass',8],experience:['spin',14],map:['signal',6],tour:['tick',10],compare:['split',5],find:['scan',5],
 'ai-hub':['signal',4.75],'ai-studio':['turn',5.5],create:['spark',4],examples:['type',4],suggestions:['light',5],variations:['split',6],
 studio:['lift',5],laboratory:['turn',7],transform:['grow',5],
 material:['shine',5,'M24 28Q40 6 54 15Q42 13 24 32'],
 lighting:['light',4,'M20 20L8 42M36 20L58 42M29 22L32 30'],
 colors:['tint',6],camera:['zoom',5,'M29 25A11 11 0 1 0 51 25A11 11 0 1 0 29 25'],
 particles:['scatter',4],environment:['rise',9],before:['blink',4],tools:['turn',5],transfer:['send',4],
 animation:['playhead',5,'M8 30C30 30 34 8 68 8'],
 keys:['sweep',4],animate:['bounce',3],'animate-camera':['pan',6],record:['pulse',3],presets:['spring',4],
 controls:['grab',5],commands:['type',5],radial:['spin',8],cinematic:['pan',8],focus:['zoom',5],
 fullscreen:['grow',6],voice:['wave',3],gesture:['grab',6],
 reactive:['wave',2.5,'M4 23V27M10 18V32M16 12V38M22 20V30M28 6V44M34 14V36M40 19V31M46 9V41M52 5V45M58 15V35M64 20V30M70 14V36M76 23V27'],
 gallery:['lift',6,'M26 12V6H75V36H47M49 26L61 15L75 29'],
 save:['drop',4],import:['drop',5],manage:['lift',4],snapshot:['flash',5],profile:['lift',7],
 settings:['spin',12],liquid:['flow',6],light:['tint',5],themes:['tint',8],layout:['split',7],sound:['wave',4],
 accessibility:['pulse',6],security:['pulse',5.75],performance:['signal',4.5],benchmark:['compass',5],graphics:['rise',5],privacy:['lock',6],help:['type',6]
}
const objects:Record<SceneObject,Route>={
 sphere:['spin',22,'M52 50Q90 77 128 50Q90 23 52 50'],
 dna:['helix',6,'M31 50C45 85 57 85 71 50S97 15 111 50S137 85 149 50'],
 torus:['turn',10,'M51 50A39 20 0 1 1 129 50A39 20 0 1 1 51 50'],
 galaxy:['spiral',24,'M90 50C83 29 48 53 82 68S159 34 87 16'],
 cube:['shine',7,'M56 31L90 11 124 31V69L90 89V50Z'],
 neural:['signal',4,'M36 20L72 60 108 40 144 80'],
 atom:['electron',3,'M46 50A44 14 0 1 1 134 50A44 14 0 1 1 46 50'],
 wave:['flow',6,'M20 56Q45 24 68 56T115 56T162 56'],
 liquid:['melt',6,'M61 54C53 7 112 21 123 39S107 96 76 82Z'],
 blackhole:['disk',4,'M32 63A59 9 -13 1 1 148 37A59 9 -13 1 1 32 63'],
 solar:['orbit',8,'M37 63A55 19 -14 1 1 143 37A55 19 -14 1 1 37 63'],
 planet:['roll',10,'M40 65A52 9 -17 1 1 140 35A52 9 -17 1 1 40 65'],
 tesseract:['turn',9,'M74 41L90 32 106 41V59L90 68 74 59Z'],
 mobius:['flow',7,'M48 50C60 -17 119 117 132 50S60 117 48 50'],
 magnetic:['field',5,'M85 30C-9 -37 -9 137 85 70M95 70C189 137 189 -37 95 30'],
 rings:['spin',17,'M50 50A40 15 0 1 0 130 50A40 15 0 1 0 50 50'],
 fractal:['grow',8,'M55 50L73 20H107L125 50 107 80H73Z'],
 reactor:['spin',12,'M69 50A21 21 0 1 0 111 50A21 21 0 1 0 69 50'],
 tornado:['funnel',5,'M90 86Q125 76 78 66T112 47T64 29T135 14'],
 cluster:['shine',6,'M22 78V58L34 39 46 58M49 78V41L61 22 73 41M76 78V26L88 7 100 26'],
 world:['roll',14,'M57 36Q95 23 125 43M59 65Q93 76 120 70'],
 gravity:['binary',6,'M42 58C46 -3 130 111 140 42S49 116 42 58']
}
const worlds:Record<World,Route>={
 'Deep Space':['drift',15,'M12 28L95 9'], 'Deep Cosmic Space':['pan',18,'M249 6L134 46'],
 'Quantum Realm':['pulse',6,'M40 47L88 19 122 48 188 24 225 53'],
 'Neon Grid':['rise',6,'M10 82L130 42 195 82'],
 'Crystal Dimension':['lift',7,'M8 82L46 21 62 82 110 34 126 82'],
 'Digital Ocean':['flow',7,'M0 50Q60 28 137 52T280 50'],
 'Cosmic Nebula':['melt',14,'M0 58Q52 5 122 40T260 29'],
 'Particle Storm':['scatter',4,'M0 43L80 30M65 64L145 51M161 29L252 14'],
 'Abstract Cyber City':['scan',7,'M0 76H42V64H123V72H260'],
 'Particle Universe':['spark',8,'M10 5L65 32 97 12 142 61 197 35 250 55'],
 'Magnetic Field':['field',6,'M75 45C44 4 208 4 185 45S44 86 75 45'],
 'Solar System':['orbit',9,'M34 42A91 26 0 1 0 216 42A91 26 0 1 0 34 42'],
 'Liquid Crystal Universe':['flow',9,'M7 81L46 35 61 81 110 19 126 81'],
 'Neon Metropolis':['light',6,'M3 54H21M62 63H82M151 50H171M210 72H230'],
 'Quantum Laboratory':['signal',5,'M128 80V45H2M128 45H260'],
 'Cosmic Storm':['flash',7,'M211 4L174 29 195 25 140 70'],
 'Digital Aurora':['curtain',12,'M0 20C86 84 148 -25 260 25'],
 'Holographic Grid':['sweep',8,'M0 55H260M0 64H260'],
 'Floating Crystal Islands':['lift',8,'M95 79L134 19 151 79Z'],
 'Magnetic Energy Field':['binary',7,'M25 48C40 -10 205 90 237 35S40 99 25 48'],
 'Abstract Mirror Dimension':['split',10,'M55 8L128 69 204 8'],
 'Bioluminescent Ocean':['wave',8,'M5 57Q80 34 150 54T260 44'],
 'Interstellar Nebula':['drift',16,'M5 52C62 22 180 84 255 34']
}
export function previewMotion({id,target}:Feature):Route {
 if('world' in target)return worlds[target.world]
 if('object' in target)return objects[target.object]
 if('simulation' in target){
  const [effect,time,path]=objects[target.simulation]
  return [effect,time*.68,path]
 }
 return tools[id]
}
export {objects as objectMotion}
// Compact tool marks use the same motion vocabulary as the directory.
const marks = {
  orbit: ['spin', 18], form: ['turn', 7], focus: ['spark', 5],
  security: tools.security, hub: tools['ai-hub'], assistant: ['type', 4], generation: ['lift', 6],
  prompt: tools.create, suggestion: tools.suggestions, variation: tools.variations,
} satisfies Record<string, Route>
export type Mark = keyof typeof marks
export function markMotion(id: Mark) {
  const [effect, seconds] = marks[id]
  return duration(effect, seconds)
}
export function duration(effect:string,seconds:number){
 return {'--cycle':seconds+'s','--action':'art-'+effect} as CSSProperties
}
