import {useSecurityFeed} from '../hooks/useSecurityFeed'
export function EventInsights({capture,locked}:{capture:(lines:string)=>void,locked:boolean}){
 const {state,sample}=useSecurityFeed()
 const rows=sample?.events??[]
 const lines=rows.slice(-64).map(e=>new Date(e.observedAt).toISOString()+' '+e.service+' #'+e.id.split(':')[1]+' HTTP '+e.httpStatus+' '+e.outcome+' '+e.durationMs.toFixed(1)+' ms')
 const ok=rows.filter(e=>e.httpStatus>=200&&e.httpStatus<300).length
 const sorted=rows.map(e=>e.durationMs).sort((a,b)=>a-b)
 return <div>
  <strong>Local API · {state.toUpperCase()}</strong>
  <p>{sample?'Observed '+new Date(sample.observedAt).toLocaleString():'Awaiting validated observations.'} Includes health checks. HTTP outcomes do not identify attacks.</p>
  {rows.length>0&&<>
    <p>{ok}/{rows.length} successful (2xx) · p95 {sorted[Math.ceil(rows.length*.95)-1].toFixed(1)} ms</p>
    <meter aria-label="Successful requests" min={0} max={rows.length} value={ok}/>
  </>}
  <button disabled={locked||!lines.length} onClick={()=>capture(lines.join('\n'))}>Capture API snapshot</button>
  <small> Last {lines.length} retained requests · static copy into empty log. Clear case to replace.</small>
 </div>
}
