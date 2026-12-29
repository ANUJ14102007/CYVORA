import type {GraphicsMode} from '../types'

export const modes = {
 Minimal: {intensity:.25,speed:.8},
 Smooth: {intensity:.65,speed:1},
 Realistic: {intensity:.8,speed:1},
 Immersive: {intensity:.9,speed:1.1},
 Cinematic: {intensity:1,speed:.7}
}
export const switches = {
 magnetic:'Magnetic buttons',ripples:'Liquid ripples',reflections:'Glass reflections',
 lighting:'Dynamic lighting',particles:'Particle interaction',tilt:'Card tilt',
 background:'Background movement',scroll:'Scroll effects',inertia:'Camera inertia',
 floating:'Floating objects',icons:'Icon animations'
}
export const amounts={
 floatRate:'Floating speed',floatAmount:'Floating intensity', particleRate:'Particle movement', reflectionRate:'Reflection speed',
 tiltAmount:'Card tilt', magnetAmount:'Magnetic strength', inertiaAmount:'Camera inertia',
 backgroundRate:'Background motion',hoverAmount:'Hover intensity',liquidAmount:'Liquid movement',rippleAmount:'Ripple intensity'
}
export const motionDefaults = {
 floatRate:1,floatAmount:1,particleRate:1,reflectionRate:1,tiltAmount:1,magnetAmount:1,inertiaAmount:1,
 backgroundRate:1,hoverAmount:1,liquidAmount:1,rippleAmount:1,
 mode:'Smooth' as keyof typeof modes, enabled:true, ...modes.Smooth,
 magnetic:true,ripples:true,reflections:true,lighting:true,particles:true,tilt:true,
 background:true,scroll:true,inertia:true,floating:true,icons:true
}
export type Motion = typeof motionDefaults
export function readMotion(raw:Partial<Motion>|undefined):Motion {
 const clean={...motionDefaults}
 if(!raw)return clean
 // Former Balanced profiles inherit Smooth and retain their saved speed and intensity.
 for(const key of Object.keys(amounts) as (keyof typeof amounts)[]){
  const n=raw[key]
  if(typeof n==='number'&&Number.isFinite(n))clean[key]=Math.max(0,Math.min(2,n))
 }
 if(raw.mode&&Object.hasOwn(modes,raw.mode))clean.mode=raw.mode
 for(const key of [...Object.keys(switches) as (keyof typeof switches)[], 'enabled'] as const){
  if(typeof raw[key]==='boolean')clean[key]=raw[key]
 }
 if(typeof raw.speed==='number'&&Number.isFinite(raw.speed))clean.speed=Math.min(2,Math.max(.3,raw.speed))
 if(typeof raw.intensity==='number'&&Number.isFinite(raw.intensity))clean.intensity=Math.min(1,Math.max(0,raw.intensity))
 return clean
}
const budget:Record<GraphicsMode,number>={'Battery Saver':0,Performance:.42,Balanced:.8,High:1,Ultra:1}
export function resolveMotion(m:Motion,mode:GraphicsMode,reduce:boolean,trim=0){
 const intensity=reduce||!m.enabled?0:m.intensity*budget[mode]
 return {...m,trim,background:!trim&&m.background,intensity,enabled:intensity>0,rich:intensity>0&&budget[mode]>.5&&m.mode!=='Minimal'}
}
export type Movement=ReturnType<typeof resolveMotion>

export const timing={button:120,card:240,navigation:210,dropdown:200,page:340,control:160,
 toast:{type:'spring',stiffness:320,damping:28} as const,camera:6,object:3,float:.8}
export function damp(rate:number,dt:number){return 1-Math.exp(-rate*Math.min(.05,Math.max(0,dt)))}

// Exact critically damped solution. Preserve incoming velocity on direction changes.
export class Spring {
 value=0
 velocity=0
 step(goal:number,dt:number,frequency:number){
  const t=Math.min(.05,Math.max(0,dt))
  const offset=this.value-goal
  const c=this.velocity+frequency*offset
  const decay=Math.exp(-frequency*t)
  this.velocity=(this.velocity-frequency*c*t)*decay
  this.value=goal+(offset+c*t)*decay
  return this.value
 }
}
