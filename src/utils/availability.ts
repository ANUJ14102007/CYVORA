import type {Capability} from './features'
import type {SceneObject} from '../types'
import {supportsSurface} from './catalog'

export function capabilities(object:SceneObject,voice:boolean,fullscreen:boolean,webgl:boolean,
 canRecord:boolean,storage:boolean,projects:number):Record<Capability,boolean>{
 let history=false
 try{
  const prompts=JSON.parse(localStorage.getItem('nexus.prompts')??'[]')
  history=Array.isArray(prompts)&&prompts.some(p=>typeof p==='string'&&p.length>0)
 }catch{/* history is optional */}
 return {surface:supportsSurface(object),voice,fullscreen,webgl,webm:webgl&&canRecord,storage,
  projects:projects>0,history,camera:typeof navigator.mediaDevices?.getUserMedia==='function',
  audio:typeof AudioContext==='function'}
}
