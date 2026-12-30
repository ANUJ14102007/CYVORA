import {capabilities,type Draft} from '../ai.ts'
import {localPatch} from './localContract.ts'

const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/
const failure={
  failed:'No valid scene edits. Try another prompt.',
  cancelled:'Preview cancelled.',
  timeout:'Scene processing timed out. Retry when ready.'
}
export class ProtocolError extends Error {}
export function studioClient(base:string,send:typeof fetch=fetch){
  async function request(path:string,signal:AbortSignal,init?:RequestInit){
    signal.throwIfAborted()
    const response=await send(base+path,{...init,signal,redirect:'error',credentials:'omit'})
    if(!response.ok){
      void response.body?.cancel().catch(()=>{})
      throw Error(response.status===429?'Request limit reached. Try again later.':
        response.status===503?'Service unavailable. Try again later.':'Studio API returned '+response.status)
    }
    return response
  }

  async function availability(signal:AbortSignal){
    const data=await (await request('/providers',AbortSignal.any([signal,AbortSignal.timeout(4000)]))).json()
    // Only the reviewed Hub tasks may be configured.
    if(data?.protocol!==2)throw new ProtocolError('Restart the local API to use this version of Studio.')
    if(data.local!==true||!data.providers||Object.keys(data.providers).length!==Object.keys(capabilities).length||
      Object.keys(capabilities).some(key=>data.providers[key]!==false&&
        !(data.providers[key]===true&&['chat','scene'].includes(key)&&data.catalog?.access==='configured')))throw Error('Invalid provider list')
    return data.providers as Record<string,boolean>
  }

  async function submit(draft:Draft,signal:AbortSignal){
    signal.throwIfAborted()
    const deadline=AbortSignal.any([signal,AbortSignal.timeout(130000)])
    // Complete the bounded handshake even if cancelled so a late job can be deleted.
    const start=await request('/jobs',AbortSignal.timeout(15000),{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(draft)
    })
    const owner=start.headers.get('X-Nexus-Job')
    const job=await start.json()
    if(start.status!==202||!owner||!uuid.test(owner)||typeof job?.id!=='string'||!uuid.test(job.id)||
      job.state!=='running')throw Error('Invalid job receipt')
    const headers={'X-Nexus-Job':owner}
    const path='/jobs/'+job.id
    let terminal=false
    try{
      const response=await request(path+'/events',deadline,{headers})
      if(response.headers.get('Content-Type')?.split(';')[0]!=='application/x-ndjson'||!response.body){
        await response.body?.cancel()
        throw Error('Invalid stream')
      }
      const reader=response.body.getReader()
      const decoder=new TextDecoder('utf-8',{fatal:true})
      let buffer='',bytes=0
      try{
        while(true){
          const {done,value}=await reader.read()
          deadline.throwIfAborted()
          if(done)throw Error('Stream closed before completion')
          bytes+=value.byteLength
          if(bytes>32768)throw Error('Invalid job response')
          const lines=(buffer+decoder.decode(value,{stream:true})).split('\n')
          buffer=lines.pop()!
          for(const line of lines){
            let update
            try{update=JSON.parse(line)}catch{throw Error('Invalid job event')}
            if(update?.id!==job.id)throw Error('Unexpected job')
            if(update.state==='running')continue
            if(update.state==='completed'){
              const result=localPatch(update.result)
              terminal=true
              return result
            }
            if(typeof update.state!=='string'||!Object.hasOwn(failure,update.state))throw Error('Unknown job state')
            terminal=true
            throw Error(failure[update.state as keyof typeof failure])
          }
        }
      }finally{
        void reader.cancel().catch(()=>{})
        reader.releaseLock()
      }
    }finally{
      if(!terminal)void request(path,AbortSignal.timeout(4000),{method:'DELETE',headers,keepalive:true})
        .then(r=>r.body?.cancel()).catch(()=>{})
    }
  }
  return {availability,submit}
}
