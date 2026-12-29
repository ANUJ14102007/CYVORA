import {useEffect,useRef,useState} from 'react'
import {key,pinned} from './pin'
export default function Preview({name,home=false}:{name:string;home?:boolean}){
 const [active,open]=useState(false)
 const [pin,save]=useState(pinned)
 const [status,say]=useState('')
 const [wide,expand]=useState(false)
 const frame=useRef<HTMLIFrameElement>(null)
 useEffect(()=>{
 if(!active)return
 function receive(e:MessageEvent){
 if(e.source!==frame.current?.contentWindow||e.data?.type!=='cyvora-preview'||e.data.name!==name)return
 clearTimeout(timer)
 say(e.data.status==='ready'?'':'Preview unavailable. Try another effect or switch on hardware acceleration.')
 }
 const timer=setTimeout(()=>say('Preview took too long. Close and retry.'),18000)
 function pause(){if(document.hidden){open(false);expand(false)}}
 window.addEventListener('message',receive)
 document.addEventListener('visibilitychange',pause)
 return ()=>{clearTimeout(timer);window.removeEventListener('message',receive);document.removeEventListener('visibilitychange',pause)}
 },[active,name])
 function toggle(){
 const next=pin===name?'':name
 try{localStorage.setItem(key,next);save(next)}catch{say('Browser storage unavailable.')}
 }
 if(home&&pin!==name)return null
 return <section className="kit-player">
 {home&&<h3>{name.replaceAll('-',' ')}</h3>}
 <div className="row">
 <button onClick={()=>{open(!active);expand(false);say(active?'':'Loading…')}}>{active?'Close live preview':'Run live preview'}</button>
 <button onClick={toggle} aria-pressed={pin===name}>{pin===name?'Unpin from Home':'Pin to Home'}</button>
 {active&&<button onClick={()=>expand(!wide)}>{wide?'Compact':'Taller view'}</button>}
 </div>
 <small role="status">{status}</small>
 {active&&<><p>Interactive example · sample information only. Links and submissions are disabled. Close to stop motion.</p>
 <iframe ref={frame} title={'Live preview of '+name} sandbox="allow-scripts" referrerPolicy="no-referrer" src={'/play/?component='+name} style={{height:wide?'78vh':'460px',width:'100%',border:0,borderRadius:16}}/></>}
 </section>
}
