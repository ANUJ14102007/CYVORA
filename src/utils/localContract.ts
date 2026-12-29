import {ENVIRONMENTS,MATERIALS,SCENE_OBJECTS,type SceneSettings} from '../types.ts'

// Only the edits supported by the local interpreter may cross the job boundary.
const range=(min:number,max:number)=>(value:unknown)=>
  typeof value==='number'&&Number.isFinite(value)&&value>=min&&value<=max
const color=(value:unknown)=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value)
const member=(list:readonly string[])=>(value:unknown)=>typeof value==='string'&&list.includes(value)
const allowed=new Map<string,(value:unknown)=>boolean>([
  ['object',member(SCENE_OBJECTS)],['environment',member(ENVIRONMENTS)],['material',member(MATERIALS)],
  ['color',color],['secondaryColor',color],['particlesEnabled',v=>typeof v==='boolean'],
  ['rotationSpeed',range(0,2)],['animationSpeed',range(0,2)],['cameraZoom',range(3.2,8)],
  ['size',range(.55,1.55)],['transparency',range(.1,1)],['lightingIntensity',range(0,2)],
  ['glowIntensity',range(0,1.5)],['backgroundBrightness',range(.1,1)]
])
export function localPatch(input:unknown):Partial<SceneSettings>{
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid scene edits')
  const entries=Object.entries(input)
  if(!entries.length||entries.some(([key,value])=>!allowed.get(key)?.(value)))throw Error('Invalid scene edits')
  return Object.fromEntries(entries)
}
