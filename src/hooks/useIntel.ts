import {useEffect,useRef,useState} from 'react'
import {studioBase} from '../utils/studioApi'
import type {Catalog} from '../utils/kev'
import type {BulletinFeed} from '../utils/intelSources'
const cacheName='cyvora-intel-v1'

export function useIntel<T extends Catalog|BulletinFeed>(path:string,validate:(data:T)=>boolean,attempt:number){
  const endpoint=studioBase+'/security/intel'+path
  const newest=useRef({endpoint,time:0,checked:0})
  const [catalog,set]=useState<T>()
  const [state,status]=useState('Checking')
  const [memory,warn]=useState(false)
  const lifetime=path?7200000:1800000
  useEffect(()=>{
    const controller=new AbortController()
    const {signal}=controller
    let timer=0,busy=false,delay=60000

    function update(data:T){
      const time=Date.parse(data.released)
      const prev=newest.current
      if(prev.endpoint===endpoint&&(time<prev.time||time===prev.time&&data.checked<prev.checked))throw Error('Older snapshot')
      newest.current={endpoint,time,checked:data.checked}
      set(data)
    }
    async function refresh(){
      if(document.hidden||busy||signal.aborted)return
      busy=true;clearTimeout(timer)
      status('Checking')
      try{
        const res=await fetch(endpoint,{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(path==='/nvd'?40000:28000)])})
        if(!res.ok)throw Error('Unavailable')
        const {catalog:data,stale,next}=await res.json()
        if(signal.aborted)return
        if(!validate(data)||typeof stale!=='boolean'||!Number.isFinite(next))throw Error('Invalid catalogue')
        update(data)
        const age=Date.now()-data.checked
        status(stale||age>2*lifetime||age< -60000?'Stale':'Synced')
        delay=Math.max(60000,Math.min(lifetime,next-Date.now()))
        try{
          const cache=await caches.open(cacheName)
          await cache.put(endpoint,new Response(JSON.stringify(data)))
          if(!signal.aborted)warn(false)
        }catch{if(!signal.aborted)warn(true)}
      }catch(error){
        if(signal.aborted)return
        status(error instanceof TypeError?'Offline':'Unavailable')
        delay=Math.min(delay,120000)
      }finally{
        busy=false
        if(!signal.aborted&&!document.hidden)timer=window.setTimeout(refresh,delay)
      }
    }
    async function start(){
      try{
        const data=await (await caches.open(cacheName)).match(endpoint)
        if(data){
          const parsed=await data.json()
          if(!signal.aborted&&validate(parsed))update(parsed)
        }
      }catch{/* Network still usable */}
      if(!signal.aborted)void refresh()
    }
    void start()
    function visible(){if(document.hidden)clearTimeout(timer);else void refresh()}
    document.addEventListener('visibilitychange',visible)
    window.addEventListener('online',refresh)
    return ()=>{controller.abort();clearTimeout(timer);document.removeEventListener('visibilitychange',visible);window.removeEventListener('online',refresh)}
  },[attempt,endpoint,lifetime,path,validate])
  return {catalog,state,memory}
}

