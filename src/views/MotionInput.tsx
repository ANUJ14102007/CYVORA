import {handSession} from '../utils/xr'
import {useEffect,useRef,useState} from 'react'
import type {Workspace} from '../hooks/useWorkspace'
import {FuturisticButton} from '../components/FuturisticButton'

// Track horizontal movement in a small luminance buffer. No video leaves the browser.
export default function MotionInput({w}:{w:Workspace}){
 const [enabled,enable]=useState(false)
 const preview=useRef<HTMLVideoElement>(null)
 const {patch,notify}=w
 useEffect(()=>{
   const video=preview.current
   if(!enabled||!video)return
   let disposed=false,timer=0,stream:MediaStream|undefined
   function release(){
     disposed=true
     clearInterval(timer)
     stream?.getTracks().forEach(t=>t.stop())
     if(video)video.srcObject=null
   }
   function hide(){if(document.hidden){release();enable(false)}}
   document.addEventListener('visibilitychange',hide)
   async function start(){
    if(!video)return
    try{
     stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:160},height:{ideal:120},frameRate:{ideal:10}}})
     if(disposed){release();return}
     video.srcObject=stream
     await video.play()
     if(disposed)return
     const buffer=document.createElement('canvas')
     buffer.width=40;buffer.height=30
     const ctx=buffer.getContext('2d',{willReadFrequently:true})
     if(!ctx)throw Error()
     const last=new Uint8Array(1200)
     let origin=-1,when=0
     timer=window.setInterval(()=>{
      if(video.readyState<2)return
      ctx.drawImage(video,0,0,40,30)
      const pixels=ctx.getImageData(0,0,40,30).data
      let sum=0,count=0
      for(let i=0;i<1200;i++){
       const value=pixels[4*i+1]
       if(Math.abs(value-last[i])>35){count++;sum+=i%40}
       last[i]=value
      }
      const now=performance.now()
      if(count<24||count>600||now<when)return
      const x=sum/count
      if(origin<0||now-when>750){origin=x;when=now}
      if(Math.abs(x-origin)>11){
       patch({ry:x>origin?-65:65})
       origin=-1;when=now+600
      }
     },110)
    }catch{
     if(!disposed){enable(false);notify('Camera unavailable. Drag to rotate instead.')}
     release()
    }
   }
   void start()
   return ()=>{document.removeEventListener('visibilitychange',hide);release()}
 },[enabled,patch,notify])
 const [xr,setXR]=useState<XRSession|null>(null)
 const [supported,support]=useState(false)
 const live=useRef(false)
 useEffect(()=>{
  live.current=true
  navigator.xr?.isSessionSupported('immersive-vr').then(support).catch(()=>support(false))
  return ()=>{live.current=false}
 },[])
 useEffect(()=>()=>{if(xr)void xr.end().catch(()=>{})},[xr])
 async function track(){
  if(xr){await xr.end();return}
  try{
   const session=await handSession()
   if(!live.current){await session.end();return}
   session.addEventListener('end',()=>setXR(null),{once:true})
   setXR(session)
  }catch{notify('A WebXR headset with hand tracking and permission is required.')}
 }
 return <article data-entry="gestures">
  {supported?<><p>WebXR · Pinch index and thumb, then move your wrist to rotate. Exit VR with the headset controls.</p>
  <button disabled={enabled} onClick={track}>{xr?'Exit VR':'Start hand tracking'}</button></>:<p>Skeletal hand tracking requires a compatible WebXR headset.</p>}
  {navigator.mediaDevices&&<><p>Swipe across the camera to turn the object. Any moving shape can trigger it. Processed on this device.</p>
  {enabled&&<video muted playsInline ref={preview} style={{width:'100%',maxHeight:124,transform:'scaleX(-1)'}}/>}
  <FuturisticButton disabled={!!xr} onClick={()=>enable(!enabled)}>{enabled?'Stop camera':'Enable motion camera'}</FuturisticButton></>}
 </article>
}
