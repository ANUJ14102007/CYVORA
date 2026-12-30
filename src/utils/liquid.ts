import type {SceneSettings, ThemeDefinition} from '../types'
import {skyTint} from './skyTint'

export const effects = ['Static Glass','Liquid Flow','Aurora','Iridescent','Holographic','Reactive','Cinematic'] as const
export type Effect = typeof effects[number]
export type Palette = {primary:string; secondary:string; accent:string}
export type Swatch = Palette & {name:string}

export const palettes:Swatch[] = [
 ['Arctic Cyan','#297cff','#75efff','#9daaff'],
 ['Electric Sapphire','#245fff','#26ceff','#8755ff'],
 ['Quantum Violet','#8051ed','#b09fff','#47d9ff'],
 ['Aurora Borealis','#148699','#66f2c2','#9985ff'],
 ['Liquid Titanium','#697f99','#d3e9f5','#9aa8ce'],
 ['Cosmic Purple','#712fc5','#dc98fb','#647cff'],
 ['Neon Emerald','#10846c','#53ffc1','#6baeff'],
 ['Sunset Plasma','#fa7652','#ffc079','#ca67cd'],
 ['Rose Gold','#be667a','#ffc5ae','#dc91b4'],
 ['Ocean Depth','#0c469d','#28c6cb','#4588ee'],
 ['Holographic Rainbow','#5d74ed','#70ecd2','#f0a2db'],
 ['Obsidian Black','#22273e','#8393ae','#565374'],
 ['Pearl White','#bbcce7','#fff9f5','#c6b5ee'],
 ['Solar Amber','#d47721','#ffda73','#ff8c70'],
 ['Midnight Galaxy','#293394','#7893f6','#a55fda'],
 ['Crystal Blue','#3574c9','#98efff','#92bcff'],
].map(([name,primary,secondary,accent])=>({name,primary,secondary,accent}))

export const liquidDefaults = {
 primary:'#2563ff', secondary:'#00e5ff', accent:'#8b5cf6', mode:'Liquid Flow' as Effect,
 angle:118, speed:1, glow:.45, distortion:.45, ripple:.55, iris:.55, saturation:1, ambient:1,
 sync:true, flow:true, highlights:true, magnetic:true, trails:false, audio:false,
}
export type Liquid = typeof liquidDefaults
export const ranges = [
 ['angle','Gradient direction',0,360,1,'°'],['speed','Color flow speed',.25,2,.05,'×'],
 ['glow','Glow intensity',0,1,.05,''],['distortion','Surface distortion',0,1,.05,''],
 ['ripple','Ripple intensity',0,1,.05,''],['iris','Iridescence',0,1,.05,''],
 ['saturation','Saturation',0,1.4,.05,''],['ambient','Ambient brightness',.5,1.4,.05,''],
] as const
export const colorKeys = ['primary','secondary','accent'] as const
export const switches = [
 ['sync','Sync with scene'],['flow','Color flow'],['highlights','Pointer reflections'],
 ['magnetic','Magnetic hover'],['trails','Light trails'],['audio','Audio lighting'],
] as const
const hex = (v:unknown):v is string => typeof v==='string' && /^#[a-f0-9]{6}$/i.test(v)
export function readLiquid(value?:Partial<Liquid>|null):Liquid {
 const result = {...liquidDefaults}
 if (!value || typeof value!=='object') return result
 for(const key of colorKeys) if(hex(value[key])) result[key]=value[key]
 if(value.mode && effects.includes(value.mode)) result.mode=value.mode
 for(const [key,,min,max] of ranges){
  const n=value[key]
  if(typeof n==='number' && Number.isFinite(n)) result[key]=Math.max(min,Math.min(max,n))
 }
 for(const [key] of switches) if(typeof value[key]==='boolean') result[key]=value[key]
 return result
}
export function readSwatches(value:unknown):Swatch[]{
 if(!Array.isArray(value)) return []
 return value.filter(v=>v && typeof v.name==='string' && v.name.trim() && v.name.length<=32 &&
  colorKeys.every(key=>hex(v[key]))).slice(0,16).map(({name,primary,secondary,accent})=>({name,primary,secondary,accent}))
}

// Characteristic light reflected by each object. Scene edits always contribute their actual colors.
const light:Record<SceneSettings['object'],string>={
 sphere:'#48cbff',dna:'#af92ff',torus:'#55a8ff',galaxy:'#9769ff',cube:'#aeefff',neural:'#38dfcc',
 atom:'#72aaff',wave:'#20bced',liquid:'#bfcfed',blackhole:'#ff9466',solar:'#ffbf67',planet:'#5f83f5',
 tesseract:'#9679ff',mobius:'#71e6ca',magnetic:'#ff77a0',rings:'#51ecd8',fractal:'#8ae381',
 reactor:'#ff8148',tornado:'#91b9ef',cluster:'#c594ff',world:'#29bacb',gravity:'#fdcc8d',
}
const finishes:Partial<Record<SceneSettings['material'],string>>={
 Chrome:'#c9dbff',Gold:'#ffc45b',Glass:'#d9faff','Liquid Metal':'#a3b9d9',Crystal:'#bca7ff',
 Hologram:'#66edff',Iridescent:'#ff90df',Matte:'#8894a0',Neon:'#53ffb5',Wireframe:'#eef6ff',
}
const rgb=(color:string)=>[1,3,5].map(i=>parseInt(color.slice(i,i+2),16))
const mix=(a:number[],b:number[],t:number)=>a.map((v,i)=>v+(b[i]-v)*t)
function tone(channels:number[], saturation:number, brightness:number){
 const [r,g,b]=channels
 const grey=.2126*r+.7152*g+.0722*b
 return '#'+channels.map(c=>Math.round(Math.max(0,Math.min(255,(grey+(c-grey)*saturation)*brightness))).toString(16).padStart(2,'0')).join('')
}
export function resolveColors(l:Liquid,s:SceneSettings,t:ThemeDefinition):Palette{
 let a=rgb(l.primary), b=rgb(l.secondary), c=rgb(l.accent), level=l.ambient
 if(l.sync){
  const material=finishes[s.material]
  const surface=mix(rgb(s.color),rgb(material??light[s.object]),material ? .6 : .25)
  const sky=skyTint(s.environment).map(n=>n*255)
  a=mix(a,mix(surface,rgb(t.color),.24),.54)
  b=mix(b,mix(mix(rgb(s.secondaryColor),rgb(t.secondary),.28),sky,.62),.55)
  c=mix(c,mix(rgb(light[s.object]),rgb(t.accent),.32),.46)
  level*=Math.min(1.15,.78+.14*s.lightingIntensity+.1*s.backgroundBrightness)
 }
 return {primary:tone(a,l.saturation,level),secondary:tone(b,l.saturation,level),accent:tone(c,l.saturation,level)}
}

export const glassFinishes=['Clear Glass','Frosted Glass','Liquid Crystal','Holographic Glass','Dark Obsidian Glass','Aurora Glass'] as const
export const appearances=['Original','Liquid Glass','Liquid Crystal','Holographic','Minimal','Cinematic'] as const
