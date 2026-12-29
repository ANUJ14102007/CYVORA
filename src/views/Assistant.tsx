import {useEffect,useRef,useState} from 'react'
import type {Workspace} from '../hooks/useWorkspace'
import {SCENE_OBJECTS,MATERIALS,ENVIRONMENTS,type SceneSettings} from '../types'
import {generateScene} from '../utils/sceneProvider'
import {MessageCircle, Box} from 'lucide-react'
import {MotionMark} from '../components/MotionMark'
import {FuturisticButton as Button} from '../components/FuturisticButton'

interface LocalModel {
 availability():Promise<string>
 create(options:{signal:AbortSignal}):Promise<{prompt(input:string,options:{signal:AbortSignal}):Promise<string>;destroy():void}>
}
const model=(globalThis as typeof globalThis & {LanguageModel?:LocalModel}).LanguageModel
type Props={w:Workspace;text:string}
export default function Assistant(props:Props){
 const [active,setActive]=useState<boolean|null>(null)
 return <>{[false,true].map(scene=>
  <ModelPanel key={String(scene)} {...props} scene={scene} active={active} setActive={setActive}/>
 )}</>
}
function ModelPanel({w,text,scene,active,setActive}:Props & {
 scene:boolean;active:boolean|null;setActive:(value:boolean|null)=>void
}){
 const [available,ready]=useState<boolean>()
 useEffect(()=>{
   let current=true
   if(model)void model.availability().then(value=>{if(current)ready(value==='available')}).catch(()=>{if(current)ready(false)})
   return ()=>{current=false}
 },[])
 const job=useRef<AbortController|null>(null)
 const busy=active===scene
 const [answer,reply]=useState(''),[patch,preview]=useState<Partial<SceneSettings>>()
 useEffect(()=>()=>job.current?.abort(),[])
 async function ask(){
  if(!model||active!==null)return
  const controller=new AbortController(),signal=controller.signal
  job.current=controller;setActive(scene);preview(undefined);reply('')
  try{
   if(await model.availability()!=='available')throw Error('An installed browser model is required. Offline commands remain available.')
   signal.throwIfAborted()
   const session=await model.create({signal})
   try{
    const context='Current scene '+JSON.stringify(w.settings)+' Request '+text.slice(0,600)
    if(scene){
     const result=await generateScene({generate:async()=>JSON.parse(await session.prompt(
      'Return only JSON containing changed properties. Allowed object names '+SCENE_OBJECTS+' materials '+MATERIALS+' environment '+ENVIRONMENTS+' colors #rrggbb. '+context,{signal}))},text,w.settings,signal)
     signal.throwIfAborted()
     preview(result);reply(JSON.stringify(result))
    }else {
     const result=await session.prompt('Briefly help the user with this 3D scene. '+context,{signal})
     if(!signal.aborted)reply(result)
    }
   }finally{session.destroy()}
  }catch(e){if(!signal.aborted)reply(e instanceof Error?e.message:'Model unavailable')}
  finally{if(!signal.aborted)setActive(null)}
 }
 return <details data-model-tool={scene?'generation':'assistant'}>
 <summary><MotionMark kind={scene?'generation':'assistant'} icon={scene?Box:MessageCircle}/> {scene?'On-device scene edits':'On-device AI assistant'}</summary>
 {model&&available===undefined?<p>Checking browser model…</p>:model&&available?<><p>Uses the installed browser model and your scene description above.</p>
 <Button loading={busy} disabled={active!==null||!text.trim()} onClick={ask}>{scene?'Generate scene edits':'Ask assistant'}</Button>
 {busy&&<Button onClick={()=>{job.current?.abort();setActive(null)}}>Cancel</Button>}
 <p role="status" style={{overflowWrap:'anywhere'}}>{answer}</p>
 {patch&&<button onClick={()=>{w.show(null);w.patch(patch);preview(undefined)}}>Apply generated edits</button>}</>:<p>Browser language model unavailable. Use the offline commands above.</p>}</details>
}
