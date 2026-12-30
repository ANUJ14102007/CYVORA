import {verifiedOutput,type Inference} from '../intelligence'
import {isLocalModel,lines,type Delta} from './chatWire'
import {parseCatalog,type Availability} from './providerCatalog'
import {studioBase,hosted} from './studioApi'
export type {Availability}

const options={credentials:'omit',redirect:'error',cache:'no-store'} as const
export async function inspectCatalog(signal:AbortSignal):Promise<Availability>{
  const response=await fetch(studioBase+'/providers',{...options,signal:AbortSignal.any([signal,AbortSignal.timeout(5000)])})
  if(response.status===429)return 'limited'
  if(response.status===504)return 'timeout'
  if(!response.ok)return 'unavailable'
  return parseCatalog(await response.json())
}
export async function discoverLocal(signal:AbortSignal):Promise<string[]>{
  // The hosted gateway cannot discover models on the visitor’s device.
  if(hosted)return []
  const res=await fetch(studioBase+'/ollama',{...options,signal:AbortSignal.any([signal,AbortSignal.timeout(5500)])})
  if(!res.ok)throw Error(res.status===404?'Restart the updated API.':res.status===429?'Rate limited. Try later.':
    res.status===504?'Local discovery timed out.':'Ollama unavailable. Check the local service.')
  const {models}=await res.json()
  if(!Array.isArray(models)||models.length>64||!models.every(isLocalModel))throw Error('Invalid local catalogue.')
  return models
}
type Local={model:string;prompt:string}
function failure(status:number){
  return Error(status===401||status===403?'Requires a verified cloud account with an active grant.':status===429?'Request limit reached.':status===503?'Provider disabled.':
    status===504?'Request timed out.':'No verified response. Check the selected provider.')
}
export async function infer(request:Inference|Local,signal:AbortSignal,delta:Delta){
  const remote='task' in request
  const headers:Record<string,string>={'Content-Type':'application/json',Accept:'application/x-ndjson'}
  if(remote&&hosted){
    const token=JSON.parse(sessionStorage.getItem('cyvora-cloud-v7')||'null')?.access_token
    if(!token)throw Error('Sign in and verify your authenticator in Settings before using GPT.')
    headers.Authorization='Bearer '+token
  }
  const response=await fetch(studioBase+(remote?'/inference':'/ollama/chat'),{
    ...options,method:'POST',headers,
    body:JSON.stringify(request),signal:AbortSignal.any([signal,AbortSignal.timeout(130000)])
  })
  if(!response.ok)throw failure(response.status)
  if(remote&&request.task==='scene')return verifiedOutput(request,await response.json())
  let text=''
  for await(const line of lines(response)){
    signal.throwIfAborted()
    const row=JSON.parse(line)
    if(row.error)throw failure(row.error)
    if(row.done===true){
      if(!text.trim()||row.output!==text||row.task!=='chat')throw failure(502)
      if(remote)return verifiedOutput(request,row)
      if(row.provider!=='Ollama'||row.model!==request.model)throw failure(502)
      return {provider:'Ollama',task:'chat' as const,model:request.model,output:text}
    }
    if(typeof row.delta!=='string'||text.length+row.delta.length>6000)throw failure(502)
    text+=row.delta
    delta(text)
  }
  throw Error('Stream interrupted. Retry when ready.')
}

export type LocalDetails={chat:boolean;completion:boolean;vision:boolean;embedding:boolean;context:number|null}
export async function localDetails(model:string,signal:AbortSignal):Promise<LocalDetails>{
  if(!isLocalModel(model))throw Error('Invalid model')
  const response=await fetch(studioBase+'/ollama/show',{...options,method:'POST',headers:{'Content-Type':'application/json'},
    signal:AbortSignal.any([signal,AbortSignal.timeout(9000)]),body:JSON.stringify({model})})
  if(!response.ok)throw failure(response.status)
  const data=await response.json()
  if(!data||![data.chat,data.completion,data.vision,data.embedding].every(v=>typeof v==='boolean')||
    data.context!==null&&(!Number.isSafeInteger(data.context)||data.context<=0))throw Error('Invalid capabilities')
  return data
}
