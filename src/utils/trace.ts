import {classify} from './securityLabs.ts'

export type Link={from:string,to:string,label:string}
export type TraceFile={sha256:string}|null
export const relations=['Related','Precedes','Supports'] as const
export function timeline(log:string){
  return log.split(/\r\n?|\n/).filter(x=>x.trim()).map((line,i)=>({line,index:i+1,type:classify(line)}))
}
export function filterEvents(events:ReturnType<typeof timeline>,group:string,query:string){
  const text=query.trim().toLowerCase()
  return events.filter(e=>(group==='All'||e.type===group)&&e.line.toLowerCase().includes(text))
}
export function canLink(nodes:Pick<Set<string>,'has'>,links:Link[],edge:Link){
  const {from,to,label}=edge
  return links.length<128&&nodes.has(from)&&nodes.has(to)&&from!==to&&
    relations.some(x=>x===label)&&!links.some(x=>x.label===label&&(
      x.from===from&&x.to===to||label==='Related'&&x.to===from&&x.from===to))
}
// Import annotations only. Derive labels again and require fresh matching files.
export function readTrace(text:string,files:TraceFile[]){
  const data=JSON.parse(text)
  if(data?.schema!=='cyvora.trace.1'||typeof data.log!=='string'||data.log.length>12000||
    typeof data.notes!=='string'||data.notes.length>4000||!Array.isArray(data.links)||data.links.length>128||
    !Array.isArray(data.files)||data.files.length!==2)throw Error('Invalid report')
  const ids=new Set(timeline(data.log).map(e=>'E'+e.index))
  for(const [i,key] of ['A','B'].entries()){
    const record=data.files[i]
    if(record===null&&files[i]===null)continue
    if(!files[i]||typeof record?.sha256!=='string'||record.sha256!==files[i]?.sha256)throw Error('File mismatch')
    ids.add(key)
  }
  const links:Link[]=[]
  for(const {from,to,label} of data.links){
    const edge={from,to,label}
    if(!canLink(ids,links,edge))throw Error('Invalid relationship')
    links.push(edge)
  }
  return {log:String(data.log),notes:String(data.notes),links}
}
