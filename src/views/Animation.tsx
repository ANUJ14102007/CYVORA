import {useEffect,useState,useRef} from 'react'
import type {Workspace} from '../hooks/useWorkspace'
import type {SceneSettings} from '../types'
const axes=['x','y','z','rx','ry','rz','size','cameraZoom','spread'] as const
type Frame=Pick<SceneSettings,typeof axes[number]|'color'>&{at:number}
import type {PageEntry} from '../utils/entry'
import {presets} from '../utils/catalog'
function frame(s:SceneSettings,at:number):Frame{
 const {x,y,z,rx,ry,rz,size,cameraZoom,spread,color}=s
 return {x,y,z,rx,ry,rz,size,cameraZoom,spread,color,at}
}
function interpolate(frames:Frame[],at:number,smooth:boolean){
 const b=frames.find(f=>f.at>=at)??frames[frames.length-1]
 const a=frames[Math.max(0,frames.indexOf(b)-1)]
 let t=Math.min(1,Math.max(0,(at-a.at)/(b.at-a.at||1)))
 if(smooth)t=t*t*(3-2*t)
 const result={...a,at}
 for(const k of axes)result[k]=a[k]+(b[k]-a[k])*t
 result.color='#'+[1,3,5].map(i=>Math.round(parseInt(a.color.slice(i,i+2),16)*(1-t)+parseInt(b.color.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
 return result
}
function preset(index:number,s:SceneSettings){
 return Array.from({length:9},(_,i)=>{
 const at=i/8,t=at*Math.PI*2,sin=Math.sin(t),f=frame(s,at)
 return {...f,...[
 {y:.45*sin},{x:.55*Math.cos(t),z:.55*sin,ry:360*at},{size:1+.25*Math.sin(t*2)},
 {size:1+.1*sin,cameraZoom:5+.45*sin},{ry:360*at,y:at*1.5-.75,rz:180*at},
 {x:sin*.65,rz:30*sin,y:.22*Math.sin(t*2)},{size:i===4?1.52:.75,color:i===4?'#ffffff':s.color},
 {cameraZoom:3.2+3*at,ry:180*at,size:.6+.4*at},
 {spread:.15+2.35*Math.sqrt(at),color:i===1?'#ffffff':s.color}
 ][index]}
 })
}
const key='nexus.timeline.v1'
export default function Animation({w}:{w:Workspace}){
 const {settings,show}=w
 const [frames,set]=useState(()=>{
   try{return preset(Math.max(0,presets.indexOf(sessionStorage.getItem('nexus.preset')||'')),settings)}catch{return preset(0,settings)}
 })
 useEffect(()=>{try{sessionStorage.removeItem('nexus.preset')}catch{return}},[])
 const [at,seek]=useState(0),[playing,play]=useState(false),[seconds,duration]=useState(6),[speed,rate]=useState(1),[loop,repeat]=useState(true),[smooth,ease]=useState(true)
 useEffect(()=>{
  function applyEntry(event:Event){
   const entry=(event as CustomEvent<PageEntry>).detail
   if(entry?.page!=='animation'||entry.panel!=='presets')return
   try{
    const index=presets.indexOf(sessionStorage.getItem('nexus.preset')||'')
    if(index<0)return
    sessionStorage.removeItem('nexus.preset')
    set(preset(index,settings));seek(0);play(false)
   }catch{w.notify('Select a preset manually. Session storage is unavailable.')}
  }
  window.addEventListener('nexus:entry',applyEntry)
  return ()=>window.removeEventListener('nexus:entry',applyEntry)
 },[settings,w])
 const playhead=useRef(0)
 const current=interpolate(frames,at,smooth)
 const selected=frames.findIndex(f=>f.at===at)
 useEffect(()=>{
  playhead.current=at
  show({...settings,...interpolate(frames,at,smooth),particlesEnabled:settings.particlesEnabled||frames.some(f=>f.spread!==settings.spread)})
 },[at,frames,settings,show,smooth])
 useEffect(()=>()=>show(null),[show])
 useEffect(()=>{
  if(!playing||!w.active)return
  let start=performance.now();let position=playhead.current
  const id=setInterval(()=>{
   const next=position+(performance.now()-start)*speed/(1000*seconds);start=performance.now();position=loop?next%1:Math.min(1,next)
   if(next>=1&&!loop)play(false)
   seek(loop?next%1:Math.min(1,next))
  },40)
  return ()=>clearInterval(id)
 },[playing,w.active,speed,seconds,loop])
 function put(f:Frame,remove=-1){
  const list=frames.filter((v,i)=>i!==remove&&v.at!==f.at)
  if(list.length>=80)return w.notify('Timeline limit is 80 keys')
  set([...list,f].sort((a,b)=>a.at-b.at));seek(f.at);play(false)
 }
 function save(){try{localStorage.setItem(key,JSON.stringify({frames,seconds,smooth,loop,speed,path:w.path}));w.notify('Animation saved locally')}catch{w.notify('Unable to save animation')}}
 function load(){try{const data=JSON.parse(localStorage.getItem(key)||'null')
 if(Array.isArray(data.frames))for(const f of data.frames) f.spread??=1
 if(!Number.isFinite(data.seconds)||data.seconds<1||data.seconds>60||!Number.isFinite(data.speed)||data.speed<.25||data.speed>3||!Array.isArray(data.frames)||!data.frames.length||data.frames.length>80||!data.frames.every((f:Frame)=>axes.every(k=>Number.isFinite(f[k]))&&/^#[a-f0-9]{6}$/i.test(f.color)&&f.at>=0&&f.at<=1))throw Error()
 if(['Orbit','Flyby','Track','Free'].includes(data.path))w.setPath(data.path)
 set(data.frames);duration(data.seconds);ease(data.smooth);repeat(data.loop);rate(data.speed);seek(0);play(false)
 }catch{w.notify('No valid saved animation')}}
 return <div className="v4"><small>MOTION / {settings.object}</small><h1>Animation studio</h1>
 <div className="row" data-entry="presets">{presets.map((v,i)=><button key={v} onClick={()=>{set(preset(i,settings));seek(0);play(false)}}>{v}</button>)}</div>
 <label data-entry="camera">Camera path<select value={w.path} onChange={e=>w.setPath(e.target.value)}>{['Free','Orbit','Flyby','Track'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label data-entry="timeline">Playhead · {(at*seconds).toFixed(2)} / {seconds}s<input type="range" min="0" max="1" step=".001" value={at} onChange={e=>{play(false);seek(+e.target.value)}}/></label>
 <div className="row">{frames.map(f=><button key={f.at} aria-pressed={at===f.at} onClick={()=>{play(false);seek(f.at)}}>◆ {(f.at*seconds).toFixed(2)}</button>)}</div>
 <div className="row"><button disabled={w.reduced||w.paused} className="primary" onClick={()=>{if(at===1)seek(0);play(!playing)}}>{playing?'Pause':'Play'}</button>
 <button onClick={()=>{play(false);seek(0)}}>Stop</button><button disabled={w.reduced||w.paused} onClick={()=>{seek(0);play(true)}}>Restart</button>
 <button aria-pressed={loop} onClick={()=>repeat(!loop)}>Loop</button><button data-entry="interpolation" onClick={()=>ease(!smooth)}>{smooth?'Smooth':'Linear'}</button>
 {w.canRecord&&<button data-entry="record" onClick={w.record}>{w.recording?'Stop recording':'Record WebM'}</button>}</div>
 {(w.paused||w.reduced)&&<p>Resume scene motion for playback. Scrubbing remains available.</p>}
 <label data-entry="speed">Duration · {seconds}s<input type="range" min="1" max="60" value={seconds} onChange={e=>duration(+e.target.value)}/></label>
 <label>Speed · {speed}×<input type="range" min=".25" max="3" step=".25" value={speed} onChange={e=>rate(+e.target.value)}/></label>
 <div className="row" data-entry="keys"><button onClick={()=>put(current)}>Add key</button><button disabled={selected<0||frames.length===1} onClick={()=>set(frames.filter(f=>f.at!==at))}>Delete key</button>
 <button data-entry="save-timeline" onClick={save}>Save animation</button><button data-entry="load-timeline" onClick={load}>Load animation</button></div>
 <label data-entry="move-key">Move selected key<input disabled={selected<0} type="range" min="0" max="1" step=".001" value={at} onChange={e=>{const t=+e.target.value;if(!frames.some(f=>f.at===t))put({...current,at:t},selected)}}/></label>
 <details data-entry="key-properties" open><summary>Key properties</summary>
 {axes.map(k=><label key={k}>{k} · {current[k].toFixed(2)}<input type="range" min={k==='spread'?.15:k==='size'?.55:k==='cameraZoom'?3.2:k.startsWith('r')?-360:-2} max={k==='spread'?2.5:k==='size'?1.55:k==='cameraZoom'?8:k.startsWith('r')?360:2} step=".01" value={current[k]} onChange={e=>put({...current,[k]:+e.target.value})}/></label>)}
 <label>Color<input type="color" value={current.color} onChange={e=>put({...current,color:e.target.value})}/></label></details></div>
}
