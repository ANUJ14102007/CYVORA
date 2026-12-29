import {SCENE_OBJECTS,type SceneObject} from '../types'
import {drawing} from '../utils/preview'
import {duration,objectMotion} from '../utils/previewMotion'
import {MotionTrace} from './MotionTrace'
export function Thumb({id,color}: {id:SceneObject;color?:string}){
 const n=SCENE_OBJECTS.indexOf(id)+1
 const [effect,time,path]=objectMotion[id]
 return <svg data-art={effect} className="nx-thumb" viewBox="0 0 180 100" aria-hidden style={{...duration(effect,time),background:'#040818',color:color||'hsl('+ (177+n*9)+' 95% 72%)'}}>
  <g className="nx-subject">
   <path d={drawing(id)} fill="none" stroke="currentColor" strokeWidth=".9"/>
   <MotionTrace path={path}/>
  </g>
 </svg>
}
