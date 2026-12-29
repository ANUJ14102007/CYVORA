import {useEffect,useState} from 'react'
import {ingest,type Sample} from '../utils/securityWindow'
import {hosted,studioBase} from '../utils/studioApi'

type State='Connecting'|'Live'|'Reconnecting'|'Stale'|'Offline'|'Unavailable'|'Paused'
type Feed={state:State;sample?:Sample;received?:number;latency?:number}
export function useSecurityFeed(){
  const [feed,set]=useState<Feed>({state:'Connecting'})
  const [attempt,retry]=useState(0)
  useEffect(()=>{
    let source:EventSource|undefined
    let reconnect:number|undefined,watchdog:number|undefined,frame=0,delay=2000
    let probe:AbortController|undefined
    let current:Sample|undefined
    let lastProbe=-Infinity
    function close(){
      source?.close()
      source=undefined
      probe?.abort()
      clearTimeout(reconnect);clearTimeout(watchdog);cancelAnimationFrame(frame);frame=0
    }
    function state(next:State){set(old=>({...old,state:next}))}
    function recover(reason:State){
      close()
      state(reason)
      if(!document.hidden){
        reconnect=window.setTimeout(connect,delay)
        delay=Math.min(30000,delay*2)
      }
    }
    function measure(){
      if(performance.now()-lastProbe<14000)return
      lastProbe=performance.now()
      probe=new AbortController()
      // A real health check is itself recorded as a health observation.
      const started=lastProbe
      const check=probe
      void fetch(studioBase+'/health',{signal:AbortSignal.any([probe.signal,AbortSignal.timeout(5000)]),
        cache:'no-store',credentials:'omit',redirect:'error'}).then(async r=>{
          if(r.ok&&(await r.json()).status==='ok'&&!check.signal.aborted){
            const latency=performance.now()-started
            set(old=>({...old,latency}))
          }
        }).catch(()=>{if(!check.signal.aborted)set(old=>({...old,latency:undefined}))})
    }
    const epoch=crypto.randomUUID()
    let sequence=0
    async function poll(){
      const check=probe=new AbortController()
      const start=performance.now()
      try{
        const response=await fetch('/api/health',{cache:'no-store',signal:AbortSignal.any([check.signal,AbortSignal.timeout(8000)])})
        const {uptimeMs}=await response.json()
        if(check.signal.aborted)return
        if(!response.ok||!Number.isFinite(uptimeMs))throw Error()
        const observedAt=new Date().toISOString(),cursor=epoch+':'+(++sequence),latency=performance.now()-start
        current={observedAt,uptimeMs,cursor,events:[...(current?.events||[]).slice(-119),{observedAt,id:cursor,durationMs:latency,httpStatus:response.status,outcome:'completed',source:'hosted.health',service:'health'}]}
        set({state:'Live',sample:current,received:performance.now(),latency})
        delay=2000
        reconnect=window.setTimeout(connect,15000)
      }catch{if(!check.signal.aborted)recover('Offline')}
    }
    function connect(){
      close()
      if(document.hidden)return state('Paused')
      if(hosted)return void poll()
      // Internet reachability cannot determine whether a loopback API is running.
      if(typeof EventSource==='undefined')return state('Unavailable')
      state(current?'Reconnecting':'Connecting')
      const stream=new EventSource(studioBase+'/security/stream')
      source=stream
      watchdog=window.setTimeout(()=>recover('Offline'),10000)
      stream.onerror=()=>{if(source===stream)recover('Offline')}
      for(const name of ['snapshot','resume','reset','observation','health']){
        stream.addEventListener(name,event=>{
          if(source!==stream)return
          try{current=ingest(current,name,(event as MessageEvent<string>).data)}
          catch{recover('Unavailable');return}
          delay=2000
          clearTimeout(watchdog)
          watchdog=window.setTimeout(()=>recover('Stale'),30000)
          if(!frame)frame=requestAnimationFrame(()=>{
            frame=0
            set(old=>({...old,state:'Live',sample:current,received:performance.now()}))
          })
          if(name!=='observation')measure()
        })
      }
    }
    const offline=()=>{if(!source)connect()}
    connect()
    window.addEventListener('offline',offline)
    window.addEventListener('online',connect)
    document.addEventListener('visibilitychange',connect)
    return ()=>{
      close()
      window.removeEventListener('offline',offline)
      window.removeEventListener('online',connect)
      document.removeEventListener('visibilitychange',connect)
    }
  },[attempt])
  return {...feed,retry:()=>retry(n=>n+1)}
}
