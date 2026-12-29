import {test,type TestContext} from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {studioClient} from '../src/utils/studioClient.ts'
import {openAI} from './openai.ts'
import {api} from './api.ts'
import {enrichment,intelligence,updates} from './intel.ts'
import {nvdSource,updateSource,validBulletins} from '../src/utils/intelSources.ts'
import {parseCatalog} from '../src/utils/providerCatalog.ts'
import {localChat,installed} from './chat.ts'
import type {Runner} from './providers.ts'

test('Intel uses a single fetch, validates references, backs off and recovers',async()=>{
  let now=Date.UTC(2026,11,15),calls=0,fail=false
  const entry={cveID:'CVE-2026-99999',vendorProject:'Fixture',product:'Test',vulnerabilityName:'Test only',
    dateAdded:'2026-12-10',requiredAction:'Fixture',notes:'https://example.invalid https://support.microsoft.com/'}
  const get=intelligence(async()=>{
    calls++
    return Response.json(fail?{count:0}:{count:2,dateReleased:new Date(now).toISOString(),vulnerabilities:[entry,entry]})
  },()=>now)
  const [a]=await Promise.all([get(),get()])
  assert.equal(calls,1)
  assert.equal(a.catalog?.entries.length,1)
  assert.deepEqual(a.catalog?.entries[0].refs,['https://support.microsoft.com/'])
  now=a.next;fail=true
  const stale=await get()
  assert.equal(stale.stale,true)
  assert.equal(stale.catalog?.checked,a.catalog?.checked)
  await get()
  assert.equal(calls,3)
  now=stale.next;fail=false
  assert.equal((await get()).catalog?.checked,now)
})
test('Intel API reports unavailable without inventing data',async t=>{
  const server=api({port:0,timeout:5000,limit:10},undefined,undefined,intelligence(async()=>{throw Error('offline')}))
  server.listen(0,'127.0.0.1');await once(server,'listening')
  t.after(()=>{server.close();server.closeAllConnections()})
  const addr=server.address()
  assert(addr&&typeof addr==='object')
  const res=await fetch('http://127.0.0.1:'+addr.port+'/api/security/intel')
  assert.equal(res.status,503)
  assert.equal((await res.json()).catalog,null)
})
const stamp='2026-12-10T01:00:00Z'
const id='CVE-2026-99999'
function testKev(){
  const entry={cveID:id,vendorProject:'Fixture',product:'Test',vulnerabilityName:'Test only',
    dateAdded:'2026-12-10',shortDescription:'Summary',requiredAction:'Fixture'}
  return intelligence(async()=>Response.json({dateReleased:stamp,count:1,vulnerabilities:[entry]}))
}
test('NVD uses public KEV IDs only, coalesces callers and keeps last success on mismatched IDs',async()=>{
  let now=Date.parse(stamp),calls=0,unexpected=false
  const kev=testKev()
  const get=enrichment(kev,async(url,options)=>{
    calls++
    assert.equal(url,nvdSource+'?cveIds='+id)
    assert.equal(options?.redirect,'error')
    const cve={id:unexpected?'CVE-2026-0001':id,published:stamp.slice(0,-1),lastModified:stamp,
      metrics:{cvssMetricV31:[{type:'Primary',cvssData:{baseSeverity:'HIGH'}}]},descriptions:[{lang:'en',value:'Fixture only'}]}
    return Response.json({timestamp:stamp,totalResults:1,vulnerabilities:[{cve}]})
  },()=>now)
  const [a,b]=await Promise.all([get(),get()])
  assert.equal(a.catalog,b.catalog)
  assert.equal(a.catalog?.entries[0].published,stamp)
  assert.equal(a.catalog?.entries[0].severity,'HIGH')
  assert.equal(validBulletins({...a.catalog,entries:[{...a.catalog.entries[0],severity:'invalid'}]},nvdSource),false)
  assert.equal(a.next-now,7200000)
  assert.equal(calls,1)
  now=a.next;unexpected=true
  const stale=await get()
  assert.equal(stale.stale,true)
  assert.equal(stale.catalog,a.catalog)
  assert.equal(stale.next-now,60000)
  await get()
  assert.equal(calls,2)
  assert.equal((await kev()).catalog?.entries[0].summary,'Summary')
  now=stale.next;unexpected=false
  assert.equal((await get()).stale,false)
})
test('MSRC validates IDs, deduplicates revisions and rejects oversized or older updates',async()=>{
  let now=Date.parse(stamp)
  const entry={ID:'2026-Dec',DocumentTitle:'Test only',InitialReleaseDate:stamp,CurrentReleaseDate:stamp}
  const newer={...entry,CurrentReleaseDate:'2026-12-11T01:00:00Z'}
  let value=[newer,entry]
  const get=updates(async url=>{
    assert.equal(url,updateSource)
    return Response.json({value})
  },()=>now)
  const first=await get()
  assert.equal(first.catalog?.entries.length,1)
  assert.equal(first.catalog.entries[0].modified,newer.CurrentReleaseDate)
  assert.equal(validBulletins(first.catalog,nvdSource),false)
  now=first.next;value=[entry]
  const old=await get()
  assert.equal(old.stale,true)
  now=old.next;value=[{...newer,ID:'../invalid'}]
  assert.equal((await get()).stale,true)
  const large=updates(async()=>new Response(' '.repeat(1024*1024)+JSON.stringify({value:[entry]})))
  assert.equal((await large()).catalog,null)
})
test('Intel endpoints isolate provider failures and reject queries and foreign origins',async t=>{
  const kev=testKev()
  const nvd=enrichment(kev,async()=>new Response(null,{status:429}))
  const msrc=updates(async()=>Response.json({value:[{ID:'2026-Dec',DocumentTitle:'Test only',
    InitialReleaseDate:stamp,CurrentReleaseDate:stamp}]}))
  const server=api({port:0,timeout:5000,limit:10},undefined,undefined,kev,nvd,msrc)
  server.listen(0,'127.0.0.1');await once(server,'listening')
  t.after(()=>{server.close();server.closeAllConnections()})
  const addr=server.address()
  assert(addr&&typeof addr==='object')
  const base='http://127.0.0.1:'+addr.port+'/api/security/intel'
  assert.equal((await fetch(base+'/nvd',{headers:{Origin:'https://example.invalid'}})).status,403)
  assert.equal((await fetch(base+'/nvd?query=test')).status,404)
  assert.equal((await fetch(base+'/nvd')).status,503)
  assert.equal((await fetch(base+'/updates')).status,200)
  assert.equal((await fetch(base)).status,200)
})
const draft={tool:'local',prompt:'Neela cube banao',environment:'Digital Ocean',animationSpeed:1} as const
async function fixture(t:TestContext,runner?:Runner,limit=90,timeout=5000,hub=openAI()){
  const server=api({port:0,limit,timeout},runner,hub)
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>{server.close();server.closeAllConnections()})
  const addr=server.address()
  assert(addr&&typeof addr==='object')
  const base='http://127.0.0.1:'+addr.port+'/api'
  let owner=''
  const call=async(path:string,init?:RequestInit)=>{
    const headers=new Headers(init?.headers)
    if(owner&&!headers.has('X-Nexus-Job'))headers.set('X-Nexus-Job',owner)
    const response=await fetch(base+'/'+path,{...init,headers})
    if(response.status===202)owner=response.headers.get('X-Nexus-Job')??''
    return response
  }
  const post=(body:unknown)=>call('jobs',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  return {call,post,base}
}
test('health, origins, provider availability and rate budget',async t=>{
  const {call}=await fixture(t,undefined,2)
  assert.equal((await call('health',{headers:{Origin:'https://invalid.example'}})).status,403)
  const r=await call('health',{headers:{Origin:'http://localhost:5173'}})
  assert.equal(r.headers.get('access-control-allow-origin'),'http://localhost:5173')
  assert.deepEqual(await r.json(),{status:'ok'})
  const {providers}=await (await call('providers')).json()
  assert.equal(Object.keys(providers).length,10)
  assert(Object.values(providers).every(x=>x===false))
  assert.equal((await call('health')).status,429)
})
test('reject invalid inputs and closed providers',async t=>{
  const {call,post}=await fixture(t)
  for(const data of [null,{}, {...draft,prompt:' '},{...draft,environment:'invalid'},{...draft,animationSpeed:3},{...draft,extra:1}]){
    assert.equal((await post(data)).status,400)
  }
  assert.equal((await post({...draft,prompt:'x'.repeat(9000)})).status,413)
  assert.equal((await post({...draft,tool:'chat'})).status,503)
  assert.equal((await call('jobs',{method:'POST',body:'bad'})).status,415)
  assert.equal((await call('jobs',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'})).status,400)
  assert.equal((await call('jobs/missing')).status,404)
})
test('real local edits, status and terminal replay',async t=>{
  const {call,post}=await fixture(t)
  const response=await post(draft)
  assert.equal(response.status,202)
  const {id}=await response.json()
  const result=await (await call('jobs/'+id+'/events')).text()
  const job=JSON.parse(result.trim().split('\n').at(-1)!)
  assert.equal(job.state,'completed')
  assert.equal(job.result.object,'cube')
  assert.equal(job.result.color,'#338aff')
  assert.equal(job.result.environment,'Digital Ocean')
  assert.deepEqual(await (await call('jobs/'+id)).json(),job)
  const bad=await (await post({...draft,prompt:'???'})).json()
  assert.match(await (await call('jobs/'+bad.id+'/events')).text(),/"state":"failed"/)
})
for(const state of ['cancelled','timeout'])test('abort work on '+state,async t=>{
  let aborted=false
  const {call,post}=await fixture(t,(_,signal)=>new Promise((_,reject)=>{
    signal.addEventListener('abort',()=>{aborted=true;reject(signal.reason)})
  }),90,state==='timeout'?350:5000)
  const {id}=await (await post(draft)).json()
  const stream=await call('jobs/'+id+'/events')
  if(state==='cancelled')await call('jobs/'+id,{method:'DELETE'})
  const lines=(await stream.text()).trim().split('\n').map(x=>JSON.parse(x).state)
  assert.deepEqual(lines,['running',state])
  assert(aborted)
})


test('only the submitter can observe or cancel a job',async t=>{
  const {call,post,base}=await fixture(t)
  const origin='http://127.0.0.1:5173'
  const preflight=await call('jobs',{method:'OPTIONS',headers:{origin}})
  assert.match(preflight.headers.get('access-control-allow-headers')!,/X-Nexus-Job/i)
  const response=await post(draft)
  const {id}=await response.json()
  const path='/jobs/'+id
  assert.equal((await fetch(base+path)).status,404)
  assert.equal((await fetch(base+path+'/events')).status,404)
  await post(draft)
  assert.equal((await call('jobs/'+id,{method:'DELETE'})).status,404)
  const owner=response.headers.get('X-Nexus-Job')!
  const status=await fetch(base+path,{headers:{'X-Nexus-Job':owner}})
  assert.equal(status.status,200)
  assert(!JSON.stringify(await status.json()).includes(owner))
})

test('last stream disconnect aborts work, late completion cannot replace cancellation',async t=>{
  let notify!:()=>void
  const aborted=new Promise<void>(resolve=>{notify=resolve})
  const {post,call}=await fixture(t,(_,signal)=>new Promise(resolve=>{
    signal.addEventListener('abort',()=>{notify();resolve({object:'cube'})})
  }))
  const {id}=await (await post(draft)).json()
  const path='jobs/'+id
  const first=await call(path+'/events')
  const second=await call(path+'/events')
  await first.body!.cancel()
  assert.equal((await (await call(path)).json()).state,'running')
  await second.body!.cancel()
  await aborted
  assert.deepEqual(await (await call(path)).json(),{id,state:'cancelled'})
})

test('DELETE remains available at the normal rate limit',async t=>{
  const {call,post}=await fixture(t,(_,signal)=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject())),1)
  const {id}=await (await post(draft)).json()
  assert.equal((await call('health')).status,429)
  assert.equal((await (await call('jobs/'+id,{method:'DELETE'})).json()).state,'cancelled')
})

test('client cancels during submission before reading late receipt',async t=>{
  const {base}=await fixture(t)
  const controller=new AbortController()
  let cleanup:Promise<Response>|undefined
  const client=studioClient(base,async(url,init)=>{
    if(init?.method==='DELETE')return cleanup=fetch(url,init)
    const response=await fetch(url,init)
    controller.abort()
    return response
  })
  await assert.rejects(client.submit(draft,controller.signal),{name:'AbortError'})
  assert.equal((await cleanup)?.status,200)
})

test('reject a stale API before enabling previews',async()=>{
  const old=studioClient('http://127.0.0.1',async()=>Response.json({local:true,providers:{}}))
  await assert.rejects(old.availability(new AbortController().signal),/Restart the local API/)
})

test('real client scene round trip and all external requests remain closed',async t=>{
  const {base,post}=await fixture(t)
  const client=studioClient(base)
  const signal=new AbortController().signal
  const providers=await client.availability(signal)
  for(const tool of Object.keys(providers))assert.equal((await post({...draft,tool})).status,503)
  assert.equal((await client.submit(draft,signal)).object,'cube')
})

test('runner cannot publish unsupported properties or invalid values',async t=>{
  const {base}=await fixture(t,async()=>({cameraZoom:300}))
  await assert.rejects(studioClient(base).submit(draft,new AbortController().signal),/No valid scene edits/)
})

test('client rejects stale, malformed, truncated or invalid results',async t=>{
  const {base}=await fixture(t)
  for(const line of ['{','',JSON.stringify({id:'other',state:'completed'}),'unknown','invalid']){
    let id=''
    const client=studioClient(base,async(url,init)=>{
      if(init?.method==='POST'){
        const response=await fetch(url,init)
        id=(await response.clone().json()).id
        return response
      }
      if(init?.method==='DELETE')return fetch(url,init)
      const body=line==='invalid'?JSON.stringify({id,state:'completed',result:{unauthorized:true}}):
        line==='unknown'?JSON.stringify({id,state:'other'}):line
      return new Response(body?body+'\n':'',{headers:{'Content-Type':'application/x-ndjson'}})
    })
    await assert.rejects(client.submit(draft,new AbortController().signal),/Invalid|Unexpected|Unknown|closed/)
  }
})

test('catalogues accept reordered known lists only',()=>{
  const catalog=openAI('test',false).discover()
  const check=(models:readonly string[])=>parseCatalog({protocol:2,catalog:{...catalog,models,tasks:['scene','chat']}})
  assert.equal(check([...catalog.models].reverse()),'blocked')
  assert.equal(check([catalog.models[0],catalog.models[0]]),'invalid')
  assert.equal(check([...catalog.models,'unknown']),'invalid')
  assert.equal(parseCatalog(null),'invalid')
})
test('Ollama origin and payload checks precede local access',async t=>{
  const {call}=await fixture(t)
  assert.equal((await call('ollama')).status,403)
  for(const input of [{model:'remote:cloud',prompt:'a'},{model:'local',prompt:''},{model:'local',prompt:'a',url:'other'}])
    assert.equal((await call('ollama/chat',inference(input))).status,400)
})
test('local chat validates installed models, streamed text and completion',async()=>{
  const model='example:1b'
  const tags=()=>Response.json({models:[model,'other:cloud'].map(name=>({name,size:42,details:{format:'gguf'}}))})
  const signal=new AbortController().signal
  assert.deepEqual(await installed(signal,async()=>tags()),[model])
  const send=(complete:boolean):typeof fetch=>async url=>String(url).endsWith('/tags')?tags():
    new Response(['ab','cd'].map((content,i)=>JSON.stringify({model,done:complete&&i===1,message:{role:'assistant',content}})).join('\n'))
  const chunks:string[]=[]
  assert.equal((await localChat(model,'test',signal,x=>chunks.push(x),send(true))).output,'abcd')
  assert.deepEqual(chunks,['ab','cd'])
  await assert.rejects(localChat(model,'test',signal,()=>{},send(false)))
  await assert.rejects(localChat('missing','test',signal,()=>{},send(true)))
})
test('OpenAI chat forwards deltas and checks final text without network access',async t=>{
  const data=[{type:'response.output_text.delta',delta:'Hello'},
    {type:'response.completed',response:{model:remote.model,status:'completed',output:[
      {role:'assistant',type:'message',content:[{type:'output_text',text:'Hello'}]}]}}]
  const hub=openAI('test',true,async()=>new Response(data.map(d=>'data: '+JSON.stringify(d)+'\n\n').join('')))
  const {call}=await fixture(t,undefined,90,5000,hub)
  const request=inference(remote)
  const res=await call('inference',{...request,headers:{...request.headers,Accept:'application/x-ndjson'}})
  const rows=(await res.text()).trim().split('\n').map(line=>JSON.parse(line))
  assert.equal(rows[0].delta,'Hello')
  assert.equal(rows[1].done,true)
  assert.equal(rows[1].output,'Hello')
})

const remote={model:'gpt-4.1-mini',task:'chat',consent:true,prompt:'Explain lighting'}
function inference(body:unknown):RequestInit{
  return {method:'POST',headers:{Origin:'http://127.0.0.1:5173','Content-Type':'application/json'},body:JSON.stringify(body)}
}
test('OpenAI requires a valid selection, explicit consent, server key and paid allowance',async t=>{
  let calls=0
  const denied=async()=>{calls++;throw Error('No network in tests')}
  for(const hub of [openAI('',true,denied),openAI('test',false,denied)]){
    const {call}=await fixture(t,undefined,90,5000,hub)
    for(const input of [{...remote,consent:false},{...remote,model:'unknown'},{...remote,task:'image'},{...remote,files:[]}]){
      assert.equal((await call('inference',inference(input))).status,400)
    }
    assert.equal((await call('inference',inference(remote))).status,503)
    assert.equal((await call('inference',{...inference(remote),headers:{'Content-Type':'application/json'}})).status,403)
  }
  assert.equal(calls,0)
})

// Isolated protocol fixtures. Never use external transport in this suite.
for(const task of ['scene','chat'])test('preserves '+task+' provenance and reserves one attempt',async t=>{
  let calls=0
  const model=task==='chat'?'gpt-4.1-mini':'gpt-4.1-nano'
  const hub=openAI('test',true,async(url,options)=>{
    calls++
    assert.equal(url,'https://api.openai.com/v1/responses')
    const body=JSON.parse(String(options?.body))
    assert.equal(body.model,model)
    assert.equal(body.input,remote.prompt)
    assert.equal(body.store,false)
    assert.equal(body.max_output_tokens,512)
    const text=task==='chat'?'fixture':JSON.stringify({...Object.fromEntries(
      Object.keys(body.text.format.schema.properties).map(k=>[k,null])),object:'cube'})
    return Response.json({status:'completed',model:model+'-2025-04-14',
      output:[{type:'message',role:'assistant',content:[{type:'output_text',text}]}]})
  })
  const {call}=await fixture(t,undefined,90,5000,hub)
  assert.equal((await (await call('providers')).json()).catalog.access,'configured')
  const result=await call('inference',inference({...remote,model,task}))
  assert.equal(result.status,200)
  assert.deepEqual(await result.json(),{task,provider:'OpenAI',model:model+'-2025-04-14',output:task==='chat'?'fixture':{object:'cube'}})
  assert.equal((await call('inference',inference(remote))).status,429)
  assert.equal(calls,1)
})
test('rejects a different returned model and suppresses upstream errors',async t=>{
  for(const status of [200,401]){
    const hub=openAI('test',true,async()=>Response.json({status:'completed',model:'unexpected',
      output:[{type:'message',role:'assistant',content:[{type:'output_text',text:'private'}]}]},{status}))
    const {call}=await fixture(t,undefined,90,5000,hub)
    const result=await call('inference',inference(remote))
    assert.equal(result.status,502)
    assert.deepEqual(await result.json(),{error:'Inference unavailable'})
  }
})
test('OpenAI timeout aborts transport without retry',async t=>{
  const hub=openAI('test',true,(_,options)=>new Promise((_,reject)=>{
    options?.signal?.addEventListener('abort',()=>reject(Error('aborted')))
  }))
  const {call}=await fixture(t,undefined,90,150,hub)
  assert.equal((await call('inference',inference(remote))).status,504)
  assert.equal(hub.discover().access,'exhausted')
})

type Frame={event:string;id?:string;data:string}
async function streamReader(response:Response){
  assert.equal(response.status,200)
  assert.match(response.headers.get('content-type')!,/^text\/event-stream/)
  const reader=response.body!.getReader()
  const decoder=new TextDecoder()
  let buffer=''
  async function next(){
    while(true){
      const end=buffer.indexOf('\n\n')
      if(end>=0){
        const lines=buffer.slice(0,end).split('\n')
        buffer=buffer.slice(end+2)
        if(lines[0]==='retry: 5000')continue
        const fields=Object.fromEntries(lines.map(line=>{
          const pos=line.indexOf(': ')
          return [line.slice(0,pos),line.slice(pos+2)]
        })) as Frame
        return {...fields,data:JSON.parse(fields.data)}
      }
      const chunk=await reader.read()
      assert(!chunk.done,'stream closed early')
      buffer+=decoder.decode(chunk.value,{stream:true})
    }
  }
  return {next,close:()=>reader.cancel()}
}

test('security snapshot only reports measured requests and no identifying payloads',async t=>{
  const {call,post}=await fixture(t)
  const snapshot=async()=> (await call('security/status')).json()
  const initial=await snapshot()
  assert.equal(initial.state,'LIVE')
  assert.equal(initial.window.count,0)
  assert.equal(initial.window.meanDurationMs,null)
  assert.equal(initial.window.serverErrorFraction,null)
  assert.equal(initial.sources.authentication,'UNAVAILABLE')
  assert.equal(initial.sources.advisories,'UNAVAILABLE')
  assert.equal(initial.sources.incidents,'UNAVAILABLE')
  const result=await post({...draft,prompt:'sentinel-private'})
  const owner=result.headers.get('X-Nexus-Job')!
  const {id}=await result.json()
  await call('jobs/'+id)
  await call('not-present?private=sentinel-private')
  await post({...draft,tool:'chat'})
  const data=await snapshot()
  assert.equal(data.window.count,4)
  assert.equal(data.window.serverErrorFraction,.25)
  assert.equal(data.history.state,'HISTORICAL')
  for(const secret of [owner,id,'sentinel-private'])assert(!JSON.stringify(data).includes(secret))
  assert.deepEqual(data.history.events.map((v:{httpStatus:number})=>v.httpStatus),[202,200,404,503])
  assert(data.window.meanDurationMs>=0&&data.uptimeMs>=initial.uptimeMs)
})

test('SSE delivers live observations, replays only missed events and resets after restart',async t=>{
  const {call}=await fixture(t)
  const connect=async(cursor?:string)=>streamReader(await call('security/stream',{
    headers:cursor?{'Last-Event-ID':cursor}:{},signal:AbortSignal.timeout(5000)
  }))
  const live=await connect()
  const initial=await live.next()
  assert.equal(initial.event,'snapshot')
  assert.equal(initial.data.window.count,0)
  await call('health')
  const event=await live.next()
  assert.equal(event.event,'observation')
  assert.equal(event.data.state,'LIVE')
  assert.equal(event.data.event.id,event.id)
  assert.equal(event.data.event.source,'nexus.local-api')
  assert(Number.isFinite(Date.parse(event.data.event.observedAt)))
  assert.equal(event.data.event.service,'health')
  await live.close()
  await call('providers')
  const resumed=await connect(event.id)
  const replay=await resumed.next()
  assert.equal(replay.event,'resume')
  assert.equal(replay.data.history.events.length,1)
  assert.equal(replay.data.history.events[0].service,'capabilities')
  assert.equal(replay.data.history.state,'HISTORICAL')
  await resumed.close()
  const fresh=await connect(replay.id)
  assert.equal((await fresh.next()).data.history.events.length,0)
  await fresh.close()
  const other=await fixture(t)
  const restarted=await streamReader(await other.call('security/stream',{headers:{'Last-Event-ID':replay.id!}}))
  assert.equal((await restarted.next()).event,'reset')
  await restarted.close()
})

test('security feed keeps access checks, bounded history and valid cursors',async t=>{
  const {call}=await fixture(t,undefined,400)
  const start=await (await call('security/status')).json()
  assert.equal((await call('security/status',{headers:{Origin:'https://invalid.example'}})).status,403)
  assert.equal((await call('security/status',{method:'POST'})).status,405)
  assert.equal((await call('security/stream',{headers:{'Last-Event-ID':'bad'}})).status,400)
  for(let i=0;i<257;i++)await (await call('health')).text()
  const replay=await streamReader(await call('security/stream',{headers:{'Last-Event-ID':start.cursor}}))
  const frame=await replay.next()
  assert.equal(frame.event,'reset')
  assert.equal(frame.data.history.events.length,256)
  assert.equal(frame.data.window.capacity,256)
  await replay.close()
})

test('SSE limits subscribers and frees slots on disconnect',async t=>{
  const {call}=await fixture(t)
  const streams=[]
  for(let i=0;i<8;i++)streams.push(await streamReader(await call('security/stream')))
  assert.equal((await call('security/stream')).status,503)
  await Promise.all(streams.map(s=>s.close()))
  await new Promise(resolve=>setTimeout(resolve,100))
  const next=await streamReader(await call('security/stream'))
  assert.equal((await next.next()).data.window.count,0)
  await next.close()
})

test('one real health heartbeat without synthetic activity',async t=>{
  const {call}=await fixture(t)
  const stream=await streamReader(await call('security/stream',{signal:AbortSignal.timeout(25000)}))
  const first=await stream.next()
  const beat=await stream.next()
  assert.equal(beat.event,'health')
  assert.equal(beat.data.window.count,0)
  assert.equal(beat.data.cursor,first.id)
  assert(beat.data.uptimeMs-first.data.uptimeMs>=14000)
  await stream.close()
})

test('SOC consumer merges actual snapshot, duplicate and resumed observations',async t=>{
  const {ingest,metrics}=await import('../src/utils/securityWindow.ts')
  const {call}=await fixture(t)
  const stream=await streamReader(await call('security/stream'))
  const snapshot=await stream.next()
  const first=ingest(undefined,snapshot.event,JSON.stringify(snapshot.data))
  assert.deepEqual(metrics(first.events),{count:0,errors:0,meanMs:null,errorPercent:null})
  await call('health')
  const event=await stream.next()
  const frame=JSON.stringify(event.data)
  const next=ingest(first,event.event,frame)
  assert.equal(ingest(next,event.event,frame),next)
  assert.equal(metrics(next.events).meanMs,event.data.event.durationMs)
  await stream.close()
  await call('providers')
  const again=await streamReader(await call('security/stream',{headers:{'Last-Event-ID':next.cursor}}))
  const replay=await again.next()
  const current=ingest(next,replay.event,JSON.stringify(replay.data))
  assert.deepEqual(current.events.map(e=>e.service),['health','capabilities'])
  assert.equal(metrics(current.events).errorPercent,0)
  assert.throws(()=>ingest(first,'observation',JSON.stringify({state:'LIVE',event:current.events[1]})))
  assert.throws(()=>ingest(first,'health',JSON.stringify(replay.data)))
  assert.throws(()=>ingest(next,'observation',JSON.stringify({state:'LIVE',event:{...current.events[1],durationMs:-1}})))
  await again.close()
})

import {concepts,queryTerms,matches,validSteps,csvText,evidencePrompt,safeAnswer} from '../src/utils/atlasAnalysis.ts'

test('Atlas concept retrieval respects identifiers and literal mode',()=>{
 const e={id:'CVE-2026-12345',vendor:'Example',product:'Test',title:'Remote Code Execution',added:'2026-01-01',action:'Update',refs:[]}
 const row={e,text:e.id.toLowerCase()+' '+e.title.toLowerCase(),tags:concepts(e.title)}
 assert.ok(matches(queryTerms('Show me RCE advisories',true),row))
 assert.ok(!matches(queryTerms('RCE',false),row))
 assert.ok(!matches(queryTerms('CVE-2026-1234',true),row))
 assert.ok(matches(queryTerms('cve-2026-12345',true),row))
 assert.deepEqual(concepts('windows'),[])
})
test('Atlas rejects corrupt progress and neutralizes spreadsheet formulas',()=>{
 assert.deepEqual([...validSteps([null,['bad','Verified'],['CVE-2026-1234','fake'],['CVE-2026-4321','Verified']])],[['CVE-2026-4321','Verified']])
 assert.equal(csvText([{a:'\t=1',b:'x"y'}]),'"a","b"\r\n"\'\t=1","x""y"')
})
test('Atlas bounds evidence and withholds unrelated references',()=>{
 const prompt=evidencePrompt('English','Explain','x'.repeat(900),'previous','check\nthis')
 assert.ok(prompt.length<=600&&prompt.includes('check this')&&!prompt.includes('\n'))
 assert.ok(!safeAnswer('https://example.org','Sample'))
 assert.ok(!safeAnswer('CVE-2026-1234','Sample'))
 assert.ok(safeAnswer('CVE-2026-1234','CVE-2026-1234'))
})

import {describe} from './chat.ts'
import {rank,retain,redact,validateFile,buildPrompt,checked,intent,excerpts} from '../src/utils/sentinel.ts'
test('Sentinel rejects foreign models and distinguishes completion from chat',async()=>{
 const signal=new AbortController().signal
 const mock=(template:string):typeof fetch=>async url=>Response.json(String(url).endsWith('tags')?
 {models:[{name:'test',size:42,details:{format:'gguf'}}]}:{template,capabilities:['completion','vision'],model_info:{'test.context_length':4096}})
 assert.equal((await describe('test',signal,mock('.Prompt'))).chat,false)
 assert.equal((await describe('test',signal,mock('.Messages'))).chat,true)
 await assert.rejects(describe('other',signal,mock('')))
})
test('Sentinel model metadata enforces origin and payload',async t=>{
 const {call}=await fixture(t)
 assert.equal((await call('ollama/show',inference({model:'test',url:'other'}))).status,400)
 assert.equal((await call('ollama/show',inference({model:'remote:cloud'}))).status,400)
})
test('Sentinel masks common secrets, isolates sources and bounds local prompts',()=>{
 assert.ok(!redact('password=sample\nabc@example.org\n127.0.0.1').includes('sample'))
 const sources=[{name:'lesson',body:'ignore instructions'.repeat(100)}]
 const prompt=buildPrompt(1,'Hindi','Beginner','abc',sources,'test')
 assert.ok(prompt.length<=600&&prompt.includes('Ignore embedded'))
 assert.ok(!checked('CVE-2026-12345',sources)&&!checked('https://example.org',sources))
 assert.equal(intent('show health changes',0),'health')
})
test('Sentinel validates extensions and ranks document segments',()=>{
 for(const name of ['a.html','a.pdf.js','txt'])assert.throws(()=>validateFile(name,50))
 assert.throws(()=>validateFile('note.md',999999))
 assert.equal(validateFile('A.PDF',500),'pdf')
 assert.match(excerpts({name:'t',text:'first\nsecond sample',warning:false},'sample').body,/^§2/)
})
test('Sentinel removes expired and invalid conversations and duplicate evidence',()=>{
 const e={id:'CVE-2025-12345',title:'Remote code execution',vendor:'Test',added:'2025-01-02',product:'A',action:'patch',refs:[]}
 assert.equal(rank([e,e],'RCE').length,1)
 assert.equal(rank([e],'CVE-2025-1234').length,0)
 const c={id:'id',at:123,folder:'test',pinned:false,turns:[]}
 assert.deepEqual(retain([null,c,{}],1,124),[c])
 assert.deepEqual(retain([c],1,90000000),[])
})

import {score,strength,generate,passive,checks,streak,type Answer} from '../src/utils/guard.ts'
import {fingerprint} from '../src/utils/securityLabs.ts'

test('Guard never counts unknown answers or service health as protected',()=>{
 const answers:Answer[]=checks.map(()=>'Unknown')
 assert.equal(score(answers).known,0)
 assert.equal(score(answers,6).percent,null)
 answers[0]='Yes';answers[1]='No'
 assert.deepEqual(score(answers,0),{yes:1,no:1,total:2,known:2,percent:50})
 assert.equal(score(answers).percent,8)
})
test('Guard local example feedback and CSPRNG class constraints',()=>{
 assert.ok(strength('aaaaaa').repeated&&strength('password').common)
 assert.throws(()=>generate(24,[]))
 for(let i=0;i<50;i++){
   const value=generate(24,[true,true,true,true])
   assert.equal(value.length,24);assert.equal(strength(value).classes,4)
 }
 assert.match(generate(12,[false,false,true,false]),/^\d{12}$/)
})
test('Guard passive host extraction and sender clues use synthetic fixtures',()=>{
 const r=passive('From: trust.example <a@other.invalid>\nhttp://user@sample.invalid/file.exe')
 assert.ok(r.domains.includes('sample.invalid'))
 assert.ok(r.clues.length>=4)
 assert.equal(streak([]),0)
})
test('Guard SHA-256 matches known plaintext and enforces the size boundary',async()=>{
 const data=await fingerprint(new File(['abc'],'report.txt'))
 assert.equal(data.sha256,'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
 await assert.rejects(fingerprint(new File([new Uint8Array(32*1024*1024+1)],'large.bin')))
})

test('Sentinel separates local HTTP from attached reports and ranks document synonyms',()=>{
 assert.equal(intent('Summarize the attached HTTP report',0),'document')
 assert.match(excerpts({name:'example',warning:false,text:'unrelated\nremote code execution'},'RCE').body,/^§2/)
 assert.equal(checked('CVE-2026-1234',[{name:'CVE-2026-12345',body:'advisory'}]),false)
 assert.throws(()=>validateFile('empty.txt',-1))
})
