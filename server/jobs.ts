import {randomUUID} from 'node:crypto'
import type {Draft,Job} from '../src/ai.ts'
import {localPatch} from '../src/utils/localContract.ts'
import type {Runner} from './providers.ts'

type Listener=(data:Job)=>void
export function createJobs(run:Runner,timeout:number){
  const records=new Map<string,ReturnType<typeof start>>()
  function start(draft:Draft){
    const controller=new AbortController()
    const listeners=new Set<Listener>()
    const id=randomUUID()
    const owner=randomUUID()
    let data:Job={id,state:'running'}
    const deadline=performance.now()+timeout
    let expiry:NodeJS.Timeout|undefined
    const timer=setTimeout(()=>finish({id,state:'timeout'}),timeout)
    function finish(next:Job){
      if(data.state!=='running')return
      data=performance.now()>=deadline?{id,state:'timeout'}:next
      clearTimeout(timer)
      if(data.state!=='completed')controller.abort()
      for(const send of listeners)send(data)
      listeners.clear()
      expiry=setTimeout(()=>records.delete(id),300000).unref()
    }
    setImmediate(async()=>{
      if(controller.signal.aborted)return
      try{
        const result=await run(draft,controller.signal)
        if(controller.signal.aborted)return
        finish(Object.keys(result).length?{id,state:'completed',result:localPatch(result)}:
          {id,state:'failed',error:'No supported scene edits found.'})
      }catch{finish({id,state:'failed',error:'Scene processing failed.'})}
    })
    const cancel=()=>finish({id,state:'cancelled'})
    return {
      get data(){return data},owner,listeners,cancel,
      detach(send:Listener){
        if(listeners.delete(send)&&!listeners.size)cancel()
      },
      dispose(){cancel();clearTimeout(expiry)}
    }
  }
  return {
    submit(draft:Draft){
      if(records.size>=256||Array.from(records.values()).filter(j=>j.data.state==='running').length>=8)return
      const record=start(draft)
      records.set(record.data.id,record)
      return record
    },
    get(id:string,owner:unknown){
      const record=records.get(id)
      return record&&record.owner===owner?record:undefined
    },
    close(){for(const j of records.values())j.dispose();records.clear()}
  }
}
