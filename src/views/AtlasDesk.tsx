import AtlasLearning from './AtlasLearning'
import {concepts,queryTerms,matches,validSteps,stages,csvText} from '../utils/atlasAnalysis'
import SourceHistory from './SourceHistory'
import {memo,useEffect,useMemo,useState} from 'react'
import {useIntel} from '../hooks/useIntel'
import {cve,validCatalog} from '../utils/kev'
import {levels,nvdSource,updateSource,validBulletins,type BulletinFeed} from '../utils/intelSources'
import {localList,remember} from '../utils/hubHistory'
import Assistant from './AtlasAssistant'

const nvd=(f:BulletinFeed)=>validBulletins(f,nvdSource)
const updates=(f:BulletinFeed)=>validBulletins(f,updateSource)
const stars='cyvora.intel.stars',review='cyvora.atlas.review'
const ids=(key:string)=>localList(key).filter((v):v is string=>typeof v==='string'&&cve.test(v)).slice(0,10000)
const reference=(id:string)=>'https://nvd.nist.gov/vuln/detail/'+id
const date=(t:number|string)=>new Date(t).toLocaleString()
function download(rows:Record<string,string>[],csv:boolean){
  const content=csv?csvText(rows):JSON.stringify(rows,null,2)
  const link=document.createElement('a')
  link.download='CYVORA-Atlas.'+(csv?'csv':'json')
  link.href=URL.createObjectURL(new Blob([content],{type:csv?'text/csv':'application/json'}))
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}

function AtlasDesk({mode,onTime,motion}:{mode:string;onTime:(t?:number)=>void;motion:boolean}){
  const [attempt,retry]=useState(0)
  const kev=useIntel('',validCatalog,attempt),info=useIntel('/nvd',nvd,attempt),vendor=useIntel('/updates',updates,attempt)
  const [semantic,expand]=useState(true)
  const [maker,manufacturer]=useState('')
  const [publishedFrom,minDate]=useState('')
  const [publishedTo,maxDate]=useState('')
  const [speed,pace]=useState(1)
  const [stage,limitStage]=useState('')
  const [steps,track]=useState(()=>validSteps(localList('cyvora.atlas.steps')))
  const [query,search]=useState('')
  const [start,from]=useState('')
  const [end,to]=useState('')
  const [severity,filter]=useState('')
  const [marks,bookmark]=useState(()=>ids(stars))
  const [done,finish]=useState(()=>ids(review))
  const [only,saved]=useState(false)
  const [message,notify]=useState('')
  const [offset,page]=useState(0)
  const [baseline,compare]=useState('')
  const [month,select]=useState('')
  const [playing,play]=useState(false)
  const [current,open]=useState('')
  const historical=mode==='History'
  const index=useMemo(()=>{
    const extra=new Map(info.catalog?.entries.map(e=>[e.id,e]))
    return (kev.catalog?.entries??[]).map(e=>{
      const record=extra.get(e.id)
      return {e,record,level:record?.severity??'Unrated',tags:concepts([e.title,e.summary,record?.text,e.action].join(' ')),text:[e.vendor,e.product,e.id,e.title,e.action,e.summary,record?.text].join(' ').toLowerCase()}
    })
  },[kev.catalog,info.catalog])
  const vendors=useMemo(()=>Array.from(new Set(index.map(r=>r.e.vendor))).sort(),[index])
  const words=useMemo(()=>queryTerms(query,semantic),[query,semantic])
  const {rows,months,counts}=useMemo(()=>{
    const marked=new Set(marks)
    const pool=index.filter(row=>(!maker||row.e.vendor===maker)&&
      (!publishedFrom||row.record&&row.record.published.slice(0,10)>=publishedFrom)&&
      (!publishedTo||row.record&&row.record.published.slice(0,10)<=publishedTo)&&(!start||row.e.added>=start)&&(!end||row.e.added<=end)&&(!only||marked.has(row.e.id))&&
      (!stage||stage===(steps.get(row.e.id)??stages[0]))&&matches(words,row))
    const counts=new Map<string,number>(),months=new Map<string,number>()
    for(const {level} of pool)counts.set(level,(counts.get(level)??0)+1)
    const filtered=pool.filter(r=>!severity||r.level===severity)
    for(const {e} of filtered){
      const m=e.added.slice(0,7)
      months.set(m,(months.get(m)??0)+1)
    }
    return {counts,months:[...months].reverse(),rows:filtered.filter(({e})=>!month||e.added.startsWith(month))}
  },[index,words,only,start,end,severity,marks,month,stage,steps,maker,publishedFrom,publishedTo])
  const position=months.findIndex(([m])=>m===month)
  useEffect(()=>{
    onTime(month?Date.parse(month+'-01T12:00:00Z'):undefined)
    if(!playing||!motion||!months.length||position>=months.length-1)return
    const t=setInterval(()=>{if(!document.hidden)select(months[position+1][0])},1700/speed)
    return ()=>clearInterval(t)
  },[month,playing,motion,position,months,onTime,speed])
  function reset(){compare('');select('');play(false);page(0);open('')}
  function toggle(id:string,key:string,list:string[],set:(v:string[])=>void){
    const next=list.includes(id)?list.filter(x=>x!==id):[id,...list]
    set(next);notify(remember(key,next)?'Saved on this device':'Session only · Storage unavailable')
  }
  const first=offset>=rows.length?0:offset
  const chosen=rows.find(r=>r.e.id===current)??rows[first]
  const {publications,categories}=useMemo(()=>{
    const publications=new Map<string,number>()
    const categories=new Map<string,number>()
    for(const row of rows){
      const date=row.record?.published.slice(0,7)
      if(date)publications.set(date,(publications.get(date)??0)+1)
      for(const tag of row.tags)categories.set(tag,(categories.get(tag)??0)+1)
    }
    return {publications,categories}
  },[rows])
  function advance(id:string,value:string){
    const next=new Map(steps)
    if(value===stages[0])next.delete(id)
    else next.set(id,value)
    track(next);page(0)
    notify(remember('cyvora.atlas.steps',[...next])?'Progress saved on this device':'Session only · Storage unavailable')
  }
  function exportRows(csv:boolean){
    download(rows.map(({e,level,record})=>({published:record?.published??'Unavailable',source:'CISA KEV',status:kev.state,checked:new Date(kev.catalog!.checked).toISOString(),id:e.id,vendor:e.vendor,product:e.product,added:e.added,action:e.action,nvd:reference(e.id),severity:level,nvdState:info.state,selfReportedRemediation:steps.get(e.id)??stages[0],reviewed:done.includes(e.id)?'Yes':'No'})),csv)
  }
  const peak=Math.max(1,...months.map(m=>m[1]))
  const last=position>=0?position:months.length-1
  const comparison=months.find(([m])=>m===baseline)??months[last-1]
  const totals=useMemo(()=>{
    const reviewed=new Set(done)
    const counts=new Map<string,number>()
    let reviewedCount=0
    for(const {e} of rows){
      const stage=steps.get(e.id)??stages[0]
      counts.set(stage,(counts.get(stage)??0)+1)
      if(reviewed.has(e.id))reviewedCount++
    }
    return {counts,reviewedCount}
  },[rows,steps,done])
  return <>
    <div className="soc-line"><h2>{historical?'Historical comparison':mode==='Awareness'?'Security awareness':'Advisory intelligence'}</h2><button onClick={()=>retry(n=>n+1)}>Refresh</button></div>
    {([['CISA KEV',kev],['NVD',info],['Microsoft',vendor]] as const).map(([name,f])=><div className="at-source" key={name}>
      <strong>{name}</strong><small>{f.state.toUpperCase()} {f.catalog&&<>· {f.state!=='Synced'&&'Historical · '}Last sync {date(f.catalog.checked)}</>}</small>
    </div>)}
    <SourceHistory states={[kev.state,info.state,vendor.state].join(',')}/>
     {kev.state==='Checking'&&!kev.catalog&&<div className={motion?"at-loading":"at-loading at-static"} role="status">Loading public advisories…</div>}
    {(kev.memory||info.memory||vendor.memory)&&<small>Offline cache unavailable for one or more sources.</small>}
    <small>Public guidance only · No evidence of local exposure or location</small>
    {kev.catalog&&<small>KEV release {date(kev.catalog.released)} · {index.length} unique CVEs</small>}
    {vendor.catalog&&<details><summary>Microsoft security updates</summary>{vendor.catalog.entries.map(e=><p key={e.id}><a target="_blank" rel="noreferrer" href={'https://api.msrc.microsoft.com/cvrf/v3.0/cvrf/'+e.id}>{e.text} ↗</a> · {date(e.published)}</p>)}</details>}
    {mode==='Awareness'&&<p>KEV tracks known exploitation. Check affected versions with the vendor before taking action. {done.length?'Practice evidence review':'Start with security fundamentals'} in <a href="#/security/academy">Academy</a>.</p>}
    {mode==='Awareness'&&<AtlasLearning/>}
    <label>Search public records<input type="search" value={query} placeholder="Show me advisories for Microsoft" maxLength={100} onChange={e=>{reset();search(e.target.value)}}/></label>
    <div className="cy-row"><button aria-pressed={semantic} onClick={()=>{reset();expand(!semantic)}}>Concept search · {semantic?'On':'Off'}</button>
    <small>{words.groups.join(' · ')||'Local keywords and security synonyms'}</small></div>
    <details><summary>Vendor and NVD publication dates{maker?' · '+maker:''}</summary>
      <label>Vendor<select value={maker} onChange={e=>{reset();manufacturer(e.target.value)}}><option value="">All vendors</option>{vendors.map(v=><option key={v}>{v}</option>)}</select></label>
      <small>Publication filters use UTC and exclude records without matched NVD dates. KEV addition dates are separate.</small>
      <div className="at-dates"><label>Published from<input type="date" value={publishedFrom} onChange={e=>{reset();minDate(e.target.value)}}/></label>
      <label>Published through<input type="date" value={publishedTo} onChange={e=>{reset();maxDate(e.target.value)}}/></label></div>
    </details>
    {((publishedFrom&&publishedTo&&publishedFrom>publishedTo)||(start&&end&&start>end))&&<p role="alert">Start date must be on or before the end date.</p>}
    <label>Remediation filter<select value={stage} onChange={e=>{reset();limitStage(e.target.value)}}>
      <option value="">All stages</option>{stages.map(v=><option key={v}>{v}</option>)}</select></label>
    <div className="at-dates"><label>Added from<input type="date" value={start} onChange={e=>{reset();from(e.target.value)}}/></label>
    <label>Through<input type="date" value={end} onChange={e=>{reset();to(e.target.value)}}/></label></div>
    <div className="cy-row"><button aria-pressed={only} onClick={()=>{reset();saved(!only)}}>Bookmarks</button>
    <button onClick={()=>{reset();search('');filter('');limitStage('');expand(true);from('');to('');saved(false);manufacturer('');minDate('');maxDate('')}}>Reset filters</button></div>
    <details open={historical}><summary>Severity &amp; monthly trends</summary>
      <small>NVD primary CVSS · Limited to enriched records. Unrated means missing data.</small>
      <div className="cy-row">{[...levels,'Unrated'].map(level=><button key={level} disabled={!counts.has(level)&&severity!==level} aria-pressed={severity===level} onClick={()=>{reset();filter(severity===level?'':level)}}>{level} · {counts.get(level)??0}</button>)}</div>
      <details><summary>Publication dates &amp; categories</summary>
        <small>Matching NVD publication months · Only enriched records. Categories overlap and follow terms in the text.</small>
        {!publications.size&&<p>No matched publication dates available.</p>}
        {[...publications].sort().reverse().map(([m,n])=><p key={m}>{m} · {n}<progress aria-label={m} value={n} max={Math.max(...publications.values())}/></p>)}
        <div className="cy-row">{[...categories].map(([tag,n])=><button key={tag} onClick={()=>{reset();expand(true);search(tag)}}>{tag} · {n}</button>)}</div>
      </details>
      {months.length>0&&<>
        <div className="intel-bars">{months.slice(-12).map(([m,n])=><button key={m} title={m+' · '+n} aria-label={m+' · '+n+' additions'} aria-pressed={month===m} onClick={()=>{page(0);open('');play(false);select(m===month?'':m)}}><i style={{height:100*n/peak+'%'}}/></button>)}</div>
        <small>KEV additions · Last 12 matching months. Scrub to change map sunlight.</small>
        <input type="range" aria-label="Advisory month" min="-1" max={months.length-1} value={position} onChange={e=>{page(0);open('');play(false);select(months[+e.target.value]?.[0]??'')}}/>
        <p>{months[last][0]} · {months[last][1]} additions {comparison&&'vs '+comparison[1]+' in '+comparison[0]}</p>
        {months.length>1&&<label>Compare against<select value={baseline} onChange={e=>compare(e.target.value)}>
          <option value="">Previous matching month</option>{months.map(([m])=><option key={m}>{m}</option>)}</select></label>}
        {motion&&months.length>1&&<label>Playback speed<select value={speed} onChange={e=>pace(+e.target.value)}>{[.5,1,2,4].map(n=><option key={n} value={n}>{n}×</option>)}</select></label>}
        {motion&&months.length>1&&<button onClick={()=>{page(0);open('');if(position===months.length-1){select(months[0][0]);play(true)}else play(!playing)}}>{playing&&position<months.length-1?'Pause':'Play months'}</button>}
      </>}
    </details>
    <p role="status">{rows.length} matching · {totals.reviewedCount} reviewed {severity} {month}</p>
    {rows.length>0&&<details><summary>Remediation · {totals.counts.get('Verified')??0} marked verified</summary>
      <small>Self-reported actions only. Atlas cannot inspect your device or confirm a fix.</small>
      {stages.map(v=>{const count=totals.counts.get(v)??0
        return <p key={v}>{v} · {count}<progress aria-label={v} value={count} max={rows.length}/></p>})}
    </details>}
    {!chosen&&<p>{kev.state==='Checking'?'Checking sources…':index.length?'Change your date range or reset filters.':'No catalogue available. Refresh to retry.'}</p>}
    {chosen&&<>
      <div className="at-record"><small>{chosen.e.vendor} / {chosen.e.product} · Added {chosen.e.added}</small>
      <h3>{chosen.e.title}</h3>
      <a href={reference(chosen.e.id)} target="_blank" rel="noreferrer">{chosen.e.id} · NVD ↗</a> · {chosen.level}
      {chosen.record&&<small>Published {date(chosen.record.published)} · Updated {date(chosen.record.modified)}</small>}
      <small>{chosen.tags.join(' · ')||'Unclassified'}</small>
      <p>{chosen.e.action}</p>
      <label>My remediation stage<select value={steps.get(chosen.e.id)??stages[0]} onChange={e=>advance(chosen.e.id,e.target.value)}>
        {stages.map(v=><option key={v}>{v}</option>)}</select></label>
      <small>Self-reported · Review the vendor guidance, confirm affected versions and verify the change independently.</small>
      <details><summary>Source evidence</summary><p>{chosen.e.summary}</p><p>{chosen.record?.text}</p>
      {chosen.e.refs.map(url=><a key={url} href={url} target="_blank" rel="noreferrer">{new URL(url).hostname} ↗ </a>)}</details>
      <div className="cy-row"><button aria-pressed={marks.includes(chosen.e.id)} onClick={()=>toggle(chosen.e.id,stars,marks,bookmark)}>Bookmark</button>
      <button aria-pressed={done.includes(chosen.e.id)} onClick={()=>toggle(chosen.e.id,review,done,finish)}>Reviewed</button>
      <button onClick={async()=>{try{await navigator.clipboard.writeText(reference(chosen.e.id));notify('Reference copied')}catch{notify('Clipboard unavailable. Use the NVD link.')}}}>Copy link</button>
      <button onClick={()=>{try{sessionStorage.setItem('cyvora.sentinel.advisory',chosen.e.id)}catch{notify('Session unavailable. Copy the CVE ID instead.');return}location.hash='#/security/sentinel'}}>Ask Sentinel</button></div>
      <small role="status">{message}</small>
      <Assistant key={chosen.e.id} title={chosen.e.id} source={reference(chosen.e.id)} evidence={[chosen.e.id,chosen.e.added,chosen.level,chosen.e.title.slice(0,80),chosen.e.action.slice(0,95),chosen.record?.text.slice(0,60)].join(' · ')}/></div>
      {rows.slice(first,first+5).map(({e})=><button className="cy-answer" key={e.id} aria-pressed={chosen.e.id===e.id} onClick={()=>open(e.id)}>{e.id} · {e.vendor} / {e.product}</button>)}
      <div className="cy-row">
        {first>0&&<button onClick={()=>{page(first-5);open(rows[first-5].e.id)}}>Previous</button>}
        {first+5<rows.length&&<button onClick={()=>{page(first+5);open(rows[first+5].e.id)}}>Next five</button>}
        <button onClick={()=>exportRows(false)}>Export JSON</button><button onClick={()=>exportRows(true)}>Export CSV</button>
      </div>
    </>}
  </>
}

export default memo(AtlasDesk)
