import {lazy,Suspense,useEffect,useRef,useState} from 'react'
import type {DirectoryProps} from './Directory'
import Boundary from './Boundary'

let loaded=false
const Directory=lazy(async()=>{
 const module=await import('./Directory')
 loaded=true
 return module
})

// Reuse the cached chunk immediately on Back so the router can restore scroll.
export default function DirectorySlot(props:DirectoryProps){
 const ref=useRef<HTMLDivElement>(null)
 const [near,setNear]=useState(()=>loaded||location.hash==='#directory'||!window.IntersectionObserver)
 useEffect(()=>{
  const node=ref.current
  if(near||!node)return
  function onHash(){
   if(location.hash==='#directory')setNear(true)
  }
  window.addEventListener('hashchange',onHash)
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){setNear(true);observer.disconnect()}
  },{rootMargin:'1200px 0px'})
  observer.observe(node)
  return ()=>{observer.disconnect();window.removeEventListener('hashchange',onHash)}
 },[near])
 return <div ref={ref} className="directory-slot" id="directory">
  {near&&<Boundary><Suspense fallback={<p role="status">Loading tools…</p>}><Directory {...props}/></Suspense></Boundary>}
 </div>
}
