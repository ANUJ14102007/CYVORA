import {useEffect,useRef,useState,useSyncExternalStore} from 'react'
import type {BufferGeometry} from 'three'
import {parseOBJ,readMesh,replaceMesh,sculpt,watchMesh} from '../utils/meshLab'
import {FuturisticRange} from '../components/FuturisticControls'
const defaults={segments:36,waist:.15,twist:.45,taper:0,ridges:.08}
export default function MeshLab(){
 const mesh=useSyncExternalStore(watchMesh,readMesh)
 const base=useRef<BufferGeometry|null>(null)
 const [values,set]=useState(defaults),[message,status]=useState('')
 const ticket=useRef(0)
 useEffect(()=>()=>{ticket.current++;base.current?.dispose();replaceMesh(null)},[])
 function edit(v:typeof defaults){set(v);replaceMesh(sculpt(base.current,v.segments,v.waist,v.twist,v.taper,v.ridges))}
 function close(){ticket.current++;base.current?.dispose();base.current=null;replaceMesh(null);status('')}
 async function load(file:File){
  const at=++ticket.current
  try{
   if(file.size>4000000)throw Error()
   const text=await file.text()
   if(at!==ticket.current)return
   const g=parseOBJ(text)
   base.current?.dispose();base.current=g
   edit({...defaults,twist:0,ridges:0});status(file.name)
  }catch{if(at===ticket.current)status('Choose a valid OBJ under 4 MB with up to 100k vertices and triangles.')}
 }
 function save(){
  if(!mesh)return
  const p=mesh.getAttribute('position'),idx=mesh.index!
  const lines=Array.from({length:p.count},(_,i)=>'v '+p.getX(i)+' '+p.getY(i)+' '+p.getZ(i))
  for(let i=0;i<idx.count;i+=3)lines.push('f '+[0,1,2].map(j=>idx.getX(i+j)+1).join(' '))
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\n')]));a.download='cyvora.obj';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 return <details><summary>Geometry editor · OBJ</summary>
 <p>Temporary mesh replaces the object in this workspace. Export before leaving. Scene JSON keeps the original object. Positions and faces only.</p>
 <label>Import OBJ<input type="file" accept=".obj" onChange={e=>{const f=e.target.files?.[0];if(f)void load(f);e.target.value=''}}/></label>
 <button onClick={()=>{close();edit(defaults)}}>Create lathe</button><small role="status">{message}</small>
 {mesh&&<>
 {([['segments',8,96,1],['waist',-.5,.5,.01],['twist',-3,3,.05],['taper',-.8,.8,.01],['ridges',0,.4,.01]] as const).map(([k,min,max,step])=>
  ['segments','waist'].includes(k)&&mesh.type!=='LatheGeometry'?null:<FuturisticRange key={k} label={k} min={min} max={max} step={step} value={values[k]} onChange={n=>edit({...values,[k]:n})}/>)}
 <button onClick={save}>Export OBJ</button><button onClick={close}>Restore object</button></>}
 </details>
}
