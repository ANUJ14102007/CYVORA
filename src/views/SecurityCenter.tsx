import {hosted} from '../utils/studioApi'
import {Runtime,Alerts} from './Runtime'
import {Pulse} from './Pulse'
import {reportBrand} from '../utils/branding'
import {useEffect,useMemo,useState} from 'react'
import {Activity,ArrowDownToLine,Bell,Clock3,Pause,Play,RefreshCw,Search,ShieldCheck,Timer,TriangleAlert} from 'lucide-react'
import {FuturisticButton as Button} from '../components/FuturisticButton'
import {MotionMark} from '../components/MotionMark'
import {useSecurityFeed} from '../hooks/useSecurityFeed'
import {metrics,type Observation} from '../utils/securityWindow'
import './security.css'

const empty:Observation[]=[]
const time=(s:string)=>new Date(s).toLocaleTimeString('en-GB',{hour12:false})
const uptime=(ms:number)=>Math.floor(ms/3600000)+'h '+Math.floor(ms/60000)%60+'m '+Math.floor(ms/1000)%60+'s'
const labels={health:'Health',capabilities:'Providers',inference:'Inference',jobs:'Jobs',other:'Other'}
const explain={
  'server-error':'The API returned a 5xx response. Check service availability and configuration.',
  'rate-limited':'Request limit reached. Wait before retrying.',
  'policy-denied':'Access policy denied this request. Review the allowed origin and permissions.',
  'request-rejected':'The API rejected the request. Check the route, input and required permissions.',
  completed:'Response finished. The status describes HTTP delivery only.'
}
const sampleTime=()=>({local:time(new Date().toISOString()),now:performance.now()})
function Clock({received}:{received?:number}){
  const [clock,tick]=useState(sampleTime)
  useEffect(()=>{
    const id=setInterval(()=>{if(!document.hidden)tick(sampleTime())},1000)
    return ()=>clearInterval(id)
  },[])
  return <small>{clock.local} local {received!==undefined&&' · Updated '+Math.max(0,Math.floor((clock.now-received)/1000))+'s ago'}</small>
}

function Chart({events}:{events:Observation[]}){
  const [mode,change]=useState('duration')
  const [point,select]=useState('')
  const data=events.slice(-40)
  const values=data.map(e=>mode==='duration'?e.durationMs:e.httpStatus)
  const max=Math.max(mode==='duration'?.001:599,...values)
  const index=data.findIndex(e=>e.id===point)
  const active=index<0?data.length-1:index
  const item=data[active]
  return <article className="soc-chart">
    <div className="soc-line"><h2>Request activity</h2>
      <select aria-label="Chart metric" value={mode} onChange={e=>change(e.target.value)}>
        <option value="duration">Duration · ms</option><option value="code">HTTP status</option>
      </select>
    </div>
    {item?<><div className="soc-bars" role="group" aria-label="Recent requests, oldest first">
      {data.map((e,i)=><button type="button" key={e.id} aria-label={time(e.observedAt)+' '+labels[e.service]+' '+values[i]}
        className={e.httpStatus>=400?'warn':''} aria-pressed={active===i}
        onClick={()=>select(e.id)} onPointerEnter={()=>select(e.id)} onFocus={()=>select(e.id)}>
        <i style={{height:100*values[i]/max+'%'}}/>
      </button>)}
    </div>
    <div className="soc-line"><span>{time(item.observedAt)} · {labels[item.service]}</span>
      <strong>HTTP {item.httpStatus} · {item.durationMs} ms</strong></div>
    <small>Last {data.length} requests · Health includes automatic checks</small></>:
    <p>Waiting for matching requests.</p>}
  </article>
}

function exportReport(events:Observation[],state:string,observedAt?:string){
  const report={...reportBrand('Command'),source:hosted?'hosted.health':'nexus.local-api',state,observedAt,exportedAt:new Date().toISOString(),
    scope:'Filtered API response observations, including health checks. No incident classification.',
    metrics:metrics(events),events}
  const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
  const link=document.createElement('a')
  link.href=url
  link.download='cyvora-security-'+Date.now()+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
export default function SecurityCenter(){
  const {state,sample,received,retry,latency}=useSecurityFeed()
  const events=sample?.events??empty
  const [query,search]=useState('')
  const [group,filter]=useState('all')
  const [limit,show]=useState(8)
  const [history,freeze]=useState<Observation[]>()
  const [position,seek]=useState(1)
  const [playing,play]=useState(false)
  const [read,mark]=useState<string[]>([])
  const [expanded,toggle]=useState(false)
  const [selected,inspect]=useState('')
  const live=state==='Live'
  const matching=useMemo(()=>events.filter(e=>{
    if(group==='issues'&&e.httpStatus<400)return false
    if(group!=='issues'&&group!=='all'&&e.service!==group)return false
    return [labels[e.service],e.outcome,e.httpStatus,e.observedAt,time(e.observedAt)].join(' ').toLowerCase().includes(query.trim().toLowerCase())
  }),[events,group,query])
  const rows=history?history.slice(0,position):matching
  const summary=metrics(rows)
  const notices=events.filter(e=>e.httpStatus>=400).reverse()
  const unread=notices.filter(e=>!read.includes(e.id)).length
  const historical=!!history||!live
  const running=playing&&!!history&&position<history.length
  useEffect(()=>{
    if(!running||!history)return
    const id=setInterval(()=>{
      if(!document.hidden)seek(p=>Math.min(history.length,p+1))
    },1000)
    return ()=>clearInterval(id)
  },[history,running])
  const cards=[
    {label:'API uptime',value:sample?uptime(sample.uptimeMs):'—',icon:Clock3},
    {label:'Requests',value:sample?summary.count:'—',icon:Activity},
    {label:'Mean duration',value:summary.meanMs===null?'—':summary.meanMs.toFixed(2)+' ms',icon:Timer},
    {label:'Server errors · 5xx',value:summary.errorPercent===null?'—':summary.errorPercent.toFixed(1)+'%',icon:TriangleAlert}
  ]
  return <section className="wide soc" aria-label="Cybersecurity Command Center">
    <div className="soc-line soc-title"><div>
      <div className="eyebrow"><span className="eyebrow-line"/> LIVE DEFENSIVE CYBERSECURITY</div>
      <h1><MotionMark kind="security" icon={ShieldCheck} size={27}/> Security <span className="gradient-text">Command Center</span></h1>
      <small>{hosted?'Hosted health checks · this tab':'CYVORA local API'} · {sample?'Last observation '+new Date(sample.observedAt).toLocaleString():'No sample yet'}</small>
    </div>
    <div><div className="soc-line"><strong className="soc-state" data-live={live} role="status">{state}</strong>
      <Button icon={<RefreshCw size={15}/>} onClick={retry}>Reconnect</Button></div>
      <Clock received={received}/></div>
    </div>
    {!live&&<p role="status">{sample?'Historical data only. ':''}{state==='Offline'?'Feed offline. Check the local API.':state==='Stale'?'No fresh sample for 30 seconds.':state==='Unavailable'?'Feed unavailable. Verify the backend version.':state+'…'}</p>}
    <div className="soc-metrics">{cards.map(({label,value,icon:Icon})=><div key={label} className="v4">
      <span><Icon size={16}/> {label}</span><strong>{value}</strong></div>)}</div>
    <a className="cy-back" href="#/security/reports">Report history and comparisons →</a>
    <Pulse rows={rows} status={historical?"Historical":state}/>
    <Runtime live={live} latency={latency}/>
    <div className="soc-line soc-meta"><small>Uptime at last health sample · Other metrics follow filters · Server duration includes streaming time</small>
      <strong>{historical?'HISTORICAL':sample?'CURRENT WINDOW':'WAITING'}</strong></div>
    <div className="soc-grid">
      <div className="v4"><Chart events={rows}/></div>
      <div className="v4 soc-notices">
        <div className="soc-line"><h2><Bell size={17}/> Notifications</h2><span aria-live="polite">{unread} unread</span></div>
        <Alerts events={events} live={live}/>
        {!notices.length?<p>{sample?'No HTTP errors in the current window.':'Awaiting observations.'}</p>:<>
          {notices.slice(0,expanded?256:2).map(e=><details key={e.id}>
            <summary>{time(e.observedAt)} · {labels[e.service]} · HTTP {e.httpStatus}</summary>{explain[e.outcome]}</details>)}
          <div className="row"><Button disabled={!unread} onClick={()=>mark(notices.map(e=>e.id))}>Mark all read</Button>
            {notices.length>2&&<Button onClick={()=>toggle(!expanded)}>{expanded?'Collapse':'View all'}</Button>}</div>
        </>}
        <small>HTTP errors alone do not establish an incident.</small>
        <p>Authentication and incident feeds · <strong>Unavailable</strong></p>
        <a className="cy-back" href="#/security/intel">Public advisories in Intel →</a>
      </div>
    </div>
    <div className="v4 soc-log">
      <div className="soc-line"><h2>Event timeline</h2>
        <div className="row"><Button icon={<ArrowDownToLine size={15}/>} disabled={!rows.length}
          onClick={()=>exportReport(rows,historical?'HISTORICAL':'LIVE',sample?.observedAt)}>Export JSON</Button>
        <Button disabled={!matching.length&&!history} onClick={()=>{
          if(history){freeze(undefined);play(false);return}
          freeze(matching);seek(1);play(true);inspect('')
        }}>{history?'Exit playback':'Replay history'}</Button></div></div>
      {history?<div className="soc-controls">
        <Button icon={running?<Pause size={14}/>:<Play size={14}/>} onClick={()=>{
          if(position===history.length)seek(1)
          play(!running)
        }}>{running?'Pause':position===history.length?'Restart':'Play'}</Button>
        <input type="range" aria-label="Replay position" min={1} max={history.length} value={position}
          onChange={e=>{play(false);seek(Number(e.target.value))}}/>
        <span>{position} / {history.length} · 1 event/s</span>
      </div>:<div className="soc-controls">
        <label><Search size={16}/> <input type="search" aria-label="Search events" placeholder="Search service, outcome, time or status" value={query}
          onChange={e=>{search(e.target.value);show(8)}}/></label>
        <select aria-label="Filter events" value={group} onChange={e=>{filter(e.target.value);show(8)}}>
          <option value="all">All services</option><option value="issues">HTTP errors</option>
          {Object.entries(labels).map(([k,v])=><option key={k} value={k}>{v}</option>)}
        </select>
        <Button disabled={!query&&group==='all'} onClick={()=>{filter('all');search('');show(8)}}>Clear</Button>
      </div>}
      <small>{rows.length} matching · Newest first · Up to 256 observations in memory</small>
      {!rows.length&&<p>No matching observations.</p>}
      {rows.slice(-limit).reverse().map(e=><div key={e.id}>
        <button className="soc-event" aria-expanded={selected===e.id} onClick={()=>inspect(selected===e.id?'':e.id)}>
          <time dateTime={e.observedAt}>{time(e.observedAt)}</time><strong>{labels[e.service]}</strong>
          <span className={e.httpStatus>=400?'warn':''}>{e.httpStatus} · {e.outcome}</span><span>{e.durationMs} ms</span>
        </button>
        {selected===e.id&&<p>{e.source} · {e.observedAt}<br/>{explain[e.outcome]}</p>}
      </div>)}
      {limit<rows.length&&<Button onClick={()=>show(n=>n+16)}>Older events</Button>}
    </div>
  </section>
}
