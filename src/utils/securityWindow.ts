const services=['health','capabilities','jobs','inference','other'] as const
const outcomes=['completed','request-rejected','policy-denied','rate-limited','server-error'] as const
export type Observation={
  id:string;source:'nexus.local-api'|'hosted.health';service:typeof services[number];outcome:typeof outcomes[number]
  httpStatus:number;observedAt:string;durationMs:number
}
export type Sample={
  observedAt:string;uptimeMs:number;cursor:string;events:Observation[]
}
const validId=(id:unknown)=>typeof id==='string'&&/^[0-9a-f-]{36}:\d{1,16}$/.test(id)
const date=(time:unknown)=>typeof time==='string'&&Number.isFinite(Date.parse(time))
const duration=(ms:unknown)=>typeof ms==='number'&&Number.isFinite(ms)&&ms>=0
function check(e:Observation):Observation{
  if(e?.source!=='nexus.local-api'||!validId(e.id)||!services.includes(e.service)||!outcomes.includes(e.outcome)||
    !date(e.observedAt)||!duration(e.durationMs)||!Number.isInteger(e.httpStatus)||e.httpStatus<100||e.httpStatus>599)
    throw Error('Invalid observation')
  const {source,id,service,outcome,httpStatus,observedAt,durationMs}=e
  return {source,id,service,outcome,httpStatus,observedAt,durationMs}
}
export function ingest(previous:Sample|undefined,type:string,raw:string):Sample{
  const data=JSON.parse(raw)
  if(type==='observation'){
    if(!previous||data.state!=='LIVE')throw Error('Missing snapshot')
    const e=check(data.event)
    if(previous.events.some(old=>old.id===e.id))return previous
    const [epoch,n]=previous.cursor.split(':')
    if(e.id!==epoch+':'+(Number(n)+1))throw Error('Event gap')
    return {...previous,cursor:e.id,observedAt:e.observedAt,events:[...previous.events.slice(-255),e]}
  }
  if(data?.state!=='LIVE'||data.source!=='nexus.local-api'||!date(data.observedAt)||!duration(data.uptimeMs)||!validId(data.cursor))
    throw Error('Invalid sample')
  const {observedAt,uptimeMs,cursor}=data
  if(type==='health'){
    if(!previous||previous.cursor!==cursor)throw Error('Resync needed')
    return {observedAt,uptimeMs,cursor,events:previous.events}
  }
  if(!['reset','snapshot','resume'].includes(type)||data.history?.state!=='HISTORICAL'||
    !Array.isArray(data.history.events)||data.history.events.length>256)throw Error('Invalid history')
  const merged=new Map<string,Observation>()
  if(type==='resume')for(const e of previous?.events??[])merged.set(e.id,e)
  for(const entry of data.history.events){
    const e=check(entry)
    merged.set(e.id,e)
  }
  const events=Array.from(merged.values()).slice(-256)
  const [epoch,n]=cursor.split(':')
  if(events.length!==Math.min(256,Number(n))||events.some((e,i)=>e.id!==epoch+':'+(Number(n)-events.length+1+i)))
    throw Error('Incomplete replay')
  return {observedAt,uptimeMs,cursor,events}
}

export function metrics(events:Observation[]){
  const count=events.length
  const errors=events.filter(e=>e.httpStatus>=500).length
  return {count,errors,meanMs:count?events.reduce((sum,e)=>sum+e.durationMs,0)/count:null,
    errorPercent:count?errors*100/count:null}
}
