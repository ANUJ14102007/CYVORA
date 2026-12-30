import type {IncomingMessage, ServerResponse} from 'node:http'
import {installed,localChat,describe} from './chat.ts'
import {isLocalModel} from '../src/utils/chatWire.ts'
import {parseInference} from '../src/intelligence.ts'
import {InferenceError,type openAI} from './openai.ts'
import {capabilities,type Draft} from '../src/ai.ts'
import {ENVIRONMENTS} from '../src/types.ts'
import type {createJobs} from './jobs.ts'

export function json(res:ServerResponse,status:number,body:unknown){
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'})
  res.end(JSON.stringify(body))
}
export class HttpError extends Error {
  status:number
  constructor(status:number,message:string){super(message);this.status=status}
}
export async function bodyOf(req:IncomingMessage):Promise<unknown>{
  if(req.headers['content-type']?.split(';')[0].trim().toLowerCase()!=='application/json')
    throw new HttpError(415,'Expected JSON')
  let bytes=0
  const chunks:Buffer[]=[]
  for await(const chunk of req.iterator({destroyOnReturn:false})){
    bytes+=chunk.length
    if(bytes>8192){req.resume();throw new HttpError(413,'Request too large')}
    chunks.push(chunk)
  }
  try{return JSON.parse(Buffer.concat(chunks).toString())}catch{throw new HttpError(400,'Malformed JSON')}
}

async function parse(req:IncomingMessage):Promise<Draft>{
  const body=await bodyOf(req) as Draft
  if(!body||typeof body.tool!=='string'||typeof body.prompt!=='string'||!body.prompt.trim()||body.prompt.length>600)
    throw new HttpError(400,'Expected a tool and 1–600 prompt characters')
  if(Object.hasOwn(capabilities,body.tool))throw new HttpError(503,'Provider unavailable')
  if(body.tool!=='local'||Object.keys(body).some(k=>!['tool','prompt','animationSpeed','environment'].includes(k))||
    !Number.isFinite(body.animationSpeed)||body.animationSpeed<0||body.animationSpeed>2||
    !(body.environment==='Auto'||ENVIRONMENTS.includes(body.environment)))
    throw new HttpError(400,'Invalid scene request')
  return body
}

export async function route(req:IncomingMessage,res:ServerResponse,jobs:ReturnType<typeof createJobs>,hub:ReturnType<typeof openAI>,timeout:number){
  const path=req.url, method=req.method
  if(path==='/api/health'&&method==='GET')return json(res,200,{status:'ok'})
  if(path==='/api/providers'&&method==='GET'){
    const catalog=hub.discover()
    return json(res,200,{protocol:2,local:true,catalog,providers:Object.fromEntries(
      Object.keys(capabilities).map(k=>[k,catalog.access==='configured'&&catalog.tasks.includes(k)]))})
  }
  if(path==='/api/ollama'&&method==='GET'){
    if(!req.headers.origin)throw new HttpError(403,'Studio origin required')
    const signal=AbortSignal.timeout(4000)
    try{return json(res,200,{models:await installed(signal)})}
    catch{throw new HttpError(signal.aborted?504:503,'Local model service unavailable')}
  }
  if(path==='/api/ollama/show'&&method==='POST'){
    if(!req.headers.origin)throw new HttpError(403,'Studio origin required')
    const body=await bodyOf(req) as {model:string}
    if(!isLocalModel(body?.model)||Object.keys(body).length!==1)throw new HttpError(400,'Invalid model')
    const signal=AbortSignal.timeout(7000)
    try{return json(res,200,await describe(body.model,signal))}
    catch{throw new HttpError(signal.aborted?504:503,'Local metadata unavailable')}
  }
  const local=path==='/api/ollama/chat'
  if((local||path==='/api/inference')&&method==='POST'){
    if(!req.headers.origin)throw new HttpError(403,'Studio origin required')
    const raw=await bodyOf(req)
    const candidate=raw as {model:string;prompt:string}
    let input
    if(local){
      if(!isLocalModel(candidate?.model)||typeof candidate.prompt!=='string'||!candidate.prompt.trim()||
        candidate.prompt.length>600||Object.keys(candidate).length!==2)throw new HttpError(400,'Invalid local request')
    }else{
      try{input=parseInference(raw)}catch{throw new HttpError(400,'Invalid selection or missing consent')}
    }
    if(res.destroyed)return
    const abort=new AbortController()
    res.once('close',()=>abort.abort())
    try{
      const stream=local||(input?.task==='chat'&&req.headers.accept==='application/x-ndjson')
      const signal=AbortSignal.any([abort.signal,AbortSignal.timeout(timeout)])
      const emit=(data:unknown)=>{
        signal.throwIfAborted()
        if(!res.headersSent)res.writeHead(200,{'Content-Type':'application/x-ndjson'})
        res.write(JSON.stringify(data)+'\n')
      }
      const delta=(text:string)=>emit({delta:text})
      const result=input?await hub.generate(input,signal,stream?delta:undefined)
        :await localChat(candidate.model,candidate.prompt,signal,delta)
      if(res.destroyed)return
      if(stream){emit({done:true,...result});res.end()}
      else json(res,200,result)
    }catch(error){
      if(res.destroyed)return
      const status=error instanceof InferenceError?error.status:error instanceof Error&&error.name==='TimeoutError'?504:502
      if(res.headersSent){res.end(JSON.stringify({error:status})+'\n');return}
      throw new HttpError(status,'Inference unavailable')
    }
    return
  }
  if(path==='/api/jobs'&&method==='POST'){
    const draft=await parse(req)
    if(res.destroyed)return
    const job=jobs.submit(draft)
    if(!job)throw new HttpError(503,'Job capacity reached')
    res.setHeader('X-Nexus-Job',job.owner)
    res.once('close',()=>{if(!res.writableFinished)job.cancel()})
    return json(res,202,job.data)
  }
  // A URL alone grants no access. Never serialize the private job record.
  const match=path?.match(/^\/api\/jobs\/([a-f0-9-]{36})(\/events)?$/)
  const job=match&&jobs.get(match[1],req.headers['x-nexus-job'])
  if(!job)throw new HttpError(404,'Unknown or expired job')
  if(method==='GET'&&match[2]){
    if(job.listeners.size>=4)throw new HttpError(429,'Too many streams')
    res.writeHead(200,{'Content-Type':'application/x-ndjson'})
    const send=()=>{
      res.write(JSON.stringify(job.data)+'\n')
      if(job.data.state!=='running')res.end()
    }
    job.listeners.add(send)
    res.once('close',()=>job.detach(send))
    return send()
  }
  if(match[2]||!['GET','DELETE'].includes(method??''))throw new HttpError(405,'Method not allowed')
  if(method==='DELETE')job.cancel()
  json(res,200,job.data)
}
