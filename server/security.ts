import {randomUUID} from 'node:crypto'
import type {IncomingMessage,ServerResponse} from 'node:http'
import {HttpError,json} from './controller.ts'

const source='nexus.local-api'
const capacity=256
const heartbeatMs=15000
const limit=8
const statusPath='/api/security/status'
const streamPath='/api/security/stream'
const cursorPattern=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}:(0|[1-9]\d{0,15})$/

// Keep only coarse route groups. Never retain headers, bodies, URLs or identifiers.
function service(path:string|undefined){
  if(path==='/api/health')return 'health'
  if(path==='/api/providers'||path==='/api/ollama')return 'capabilities'
  if(path==='/api/inference'||path==='/api/ollama/chat')return 'inference'
  if(path==='/api/jobs'||path?.startsWith('/api/jobs/'))return 'jobs'
  return 'other'
}
function outcome(status:number){
  if(status===403)return 'policy-denied'
  if(status===429)return 'rate-limited'
  if(status>=500)return 'server-error'
  if(status>=400)return 'request-rejected'
  return 'completed'
}
type Observation={
  id:string
  source:typeof source
  observedAt:string
  service:ReturnType<typeof service>
  outcome:ReturnType<typeof outcome>
  httpStatus:number
  durationMs:number
}
export function securityFeed(){
  const epoch=randomUUID()
  const started=performance.now()
  let sequence=0
  const history:Observation[]=[]
  const clients=new Set<ServerResponse>()
  let timer:NodeJS.Timeout|undefined
  const cursor=()=>epoch+':'+sequence

  function health(){
    const count=history.length
    const errors=history.filter(item=>item.httpStatus>=500).length
    return {
      source,observedAt:new Date().toISOString(),state:'LIVE',cursor:cursor(),
      uptimeMs:Math.floor(performance.now()-started),heartbeatMs,
      sources:{application:'LIVE',authentication:'UNAVAILABLE',advisories:'UNAVAILABLE',incidents:'UNAVAILABLE'},
      window:{capacity,count,serverErrors:errors,
        serverErrorFraction:count?errors/count:null,
        meanDurationMs:count?history.reduce((sum,item)=>sum+item.durationMs,0)/count:null,
        firstAt:history[0]?.observedAt??null,lastAt:history.at(-1)?.observedAt??null}
    }
  }
  function detach(res:ServerResponse){
    clients.delete(res)
    if(!clients.size){clearInterval(timer);timer=undefined}
  }
  function write(res:ServerResponse,event:string,data:unknown,id?:string){
    const frame=(id?'id: '+id+'\n':'')+'event: '+event+'\ndata: '+JSON.stringify(data)+'\n\n'
    if(res.destroyed||res.writableEnded||!res.write(frame)){
      // Stop slow consumers instead of growing an unbounded write queue.
      detach(res)
      res.destroy()
      return false
    }
    return true
  }
  function observe(req:IncomingMessage,res:ServerResponse){
    const {url,method}=req
    if(method==='OPTIONS'||url===statusPath||url===streamPath||url==="/api/runtime")return
    const group=service(url)
    const start=performance.now()
    res.once('finish',()=>{
      sequence++
      const event:Observation={
        id:cursor(),source,observedAt:new Date().toISOString(),service:group,
        outcome:outcome(res.statusCode),httpStatus:res.statusCode,
        durationMs:Math.round((performance.now()-start)*1000)/1000
      }
      if(history.length===capacity)history.shift()
      history.push(event)
      if(clients.size){
        const payload={state:'LIVE',event}
        for(const client of clients)write(client,'observation',payload,event.id)
      }
    })
  }
  function handle(req:IncomingMessage,res:ServerResponse){
    if(req.url!==statusPath&&req.url!==streamPath)return false
    if(req.method!=='GET')throw new HttpError(405,'GET required')
    if(req.url===statusPath){
      json(res,200,{...health(),history:{state:'HISTORICAL',events:history}})
      return true
    }
    const last=req.headers['last-event-id']
    if(last!==undefined&&(typeof last!=='string'||!cursorPattern.test(last)))
      throw new HttpError(400,'Invalid event cursor')
    if(clients.size>=limit)throw new HttpError(503,'Stream capacity reached')
    res.writeHead(200,{'Content-Type':'text/event-stream; charset=utf-8',
      'Cache-Control':'no-store, no-transform','X-Accel-Buffering':'no'})
    res.write('retry: 5000\n\n')
    const after=last?Number(last.split(':')[1]):sequence
    const reset=!!last&&(!last.startsWith(epoch+':')||after>sequence||after<sequence-history.length)
    const events=last&&!reset?history.slice(history.length-(sequence-after)):[]
    // Deliver replay atomically. Batch small frames so a fresh client can recover
    // even when the full history exceeds the socket write high-water mark.
    const initial=reset?'reset':last?'resume':'snapshot'
    const replay=last&&!reset?events:history
    const summary=health()
    const packet='id: '+cursor()+'\nevent: '+initial+'\ndata: '+
      JSON.stringify({...summary,history:{state:'HISTORICAL',events:replay}})+'\n\n'
    // Exactly one bounded initial write is allowed to back up. If still blocked
    // on a subsequent update, disconnect and let EventSource resume.
    res.write(packet)
    clients.add(res)
    res.once('close',()=>detach(res))
    if(!timer){
      timer=setInterval(()=>{
        const sample=health()
        for(const client of clients)write(client,'health',sample)
      },heartbeatMs)
      timer.unref()
    }
    return true
  }
  function close(){
    clearInterval(timer)
    timer=undefined
    for(const client of clients)client.end()
    clients.clear()
  }
  return {observe,handle,close,connections:()=>clients.size}
}
