import {redact} from '../utils/sentinel'
import {reportBrand} from '../utils/branding'
import {useEffect,useMemo,useRef,useState} from 'react'
import {EventInsights} from './EventInsights'
import {TraceBoard} from './TraceBoard'
import {timeline,filterEvents,readTrace,type Link} from '../utils/trace'
import {fingerprint} from '../utils/securityLabs'

type Evidence=Awaited<ReturnType<typeof fingerprint>> & {added:string}
export default function Forensics({verify=false}:{verify?:boolean}){
  const [files,store]=useState<(Evidence|null)[]>([null,null])
  const [busy,working]=useState(false)
  const [error,warn]=useState('')
  const [expected,check]=useState('')
  const [notes,note]=useState('')
  const [log,parse]=useState('')
  const [filter,select]=useState('All')
  const [query,search]=useState('')
  const [links,linkItems]=useState<Link[]>([])
  const [revision,reset]=useState(0)
  const [message,inform]=useState('')
  const [active,focus]=useState(0)
  const [a,b]=files
  const token=useRef(0)
  const cancel=useRef<(()=>void)|null>(null)
  useEffect(()=>()=>{token.current++;cancel.current?.()},[])
  function hash(file:File){
    if(typeof Worker==='undefined')return fingerprint(file)
    return new Promise<Awaited<ReturnType<typeof fingerprint>>>((resolve,reject)=>{
      const worker=new Worker(new URL('../utils/guardHash.worker.ts',import.meta.url),{type:'module'})
      const release=()=>{worker.terminate();cancel.current=null}
      cancel.current=()=>{release();reject(Error('Cancelled'))}
      worker.onmessage=e=>{release();if(e.data)resolve(e.data);else reject(Error('Read failed'))}
      worker.onerror=()=>{release();reject(Error('Worker unavailable'))}
      worker.postMessage(file)
    })
  }
  async function add(file:File,i:number){
    const n=++token.current
    const replace=(item:Evidence|null)=>store(old=>old.map((x,j)=>j===i?item:x))
    reset(x=>x+1);inform('');replace(null);focus(i);working(true);warn('')
    if(i===0)check('')
    try{
      const data=await hash(file)
      if(n===token.current)replace({...data,added:new Date().toISOString()})
    }catch{if(n===token.current)warn('Could not hash file. Use a readable file up to 32 MiB on localhost or HTTPS.')}
    finally{if(n===token.current)working(false)}
  }
  const events=useMemo(()=>timeline(redact(log)),[log])
  const names=useMemo(()=>{
    const map=new Map(events.map(e=>['E'+e.index,e.line] as const))
    if(a)map.set('A',a.name)
    if(b)map.set('B',b.name)
    return map
  },[events,a,b])
  const linked=(key:string)=>links.some(l=>l.from.startsWith(key)||l.to.startsWith(key))
  async function restore(file:File){
    const n=++token.current
    working(true);inform('');warn('')
    try{
      if(file.size>2*1024*1024)throw Error('Too large')
      const text=await file.text()
      const data=readTrace(text,files)
      if(n!==token.current)return
      clearFilters()
      const incoming=JSON.parse(text).marks
      if(incoming&&typeof incoming==='object'){
        const restored:Record<number,string>={}
        for(const e of timeline(data.log))if(['Bookmarked','In review','Resolved'].includes(incoming[e.index]))restored[e.index]=incoming[e.index]
        mark(restored)
      }
      parse(redact(data.log));note(redact(data.notes));linkItems(data.links);select('All');search('');reset(x=>x+1)
      inform('Annotations restored. Review their accuracy against your sources.')
    }catch{
      if(n===token.current)inform('Cannot restore. Use a valid Trace report up to 2 MiB with matching files in the original slots.')
    }finally{if(n===token.current)working(false)}
  }
  const groups=['All','Access','Change','Exception','Other']
  const [since,startDate]=useState(''),[until,endDate]=useState('')
  const [saved,saveFilter]=useState<{query:string,filter:string,since:string,until:string}[]>([])
  const [marks,mark]=useState<Record<number,string>>({})
  const [only,showMarked]=useState(false)
  function clearFilters(){startDate('');endDate('');showMarked(false);mark({})}
  const [unique,group]=useState(false)
  const matched=useMemo(()=>filterEvents(events,filter,query).filter(e=>{
    if(only&&!marks[e.index])return false
    if(!since&&!until)return true
    const day=e.line.match(/^\d{4}-\d{2}-\d{2}/)?.[0]
    return day&&(!since||day>=since)&&(!until||day<=until)
  }),[events,filter,query,only,marks,since,until])
  const shown=useMemo(()=>{
    if(!unique)return matched
    const seen=new Set<string>()
    return matched.filter(e=>{if(seen.has(e.line))return false;seen.add(e.line);return true})
  },[matched,unique])
  const comparison=a&&b?(a.sha256===b.sha256?'Same SHA-256':'Different SHA-256'):'Awaiting pair'
  const result=!expected?'':!/^[a-f\d]{64}$/i.test(expected)?'Enter 64 hexadecimal digits':expected.toLowerCase()===a?.sha256?'Matches A':'Mismatch with A'
  function save(){
    const url=URL.createObjectURL(new Blob([JSON.stringify({...reportBrand(verify?'Verify':'Trace'),created:new Date().toISOString(),files:files.map(f=>f&&({sha256:f.sha256,bytes:f.bytes})),comparison,result,
      expected:result&&/^[a-f\d]{64}$/i.test(expected)?expected:undefined,
      ...(!verify?{schema:'cyvora.trace.1',log:redact(log),notes:redact(notes),events,links,marks,classification:'Local keyword labels in input order'}:{})},null,2)],{type:'application/json'}))
    const link=document.createElement('a');link.href=url;link.download=verify?'cyvora-integrity.json':'cyvora-evidence.json';link.click()
    setTimeout(()=>URL.revokeObjectURL(url),2000)
  }
  return <div className="cy-grid">
    <section><small>Local only · 32 MiB per file</small>
    {files.map((f,i)=><label key={i}>File {i?'B':'A'} {f?.name}<input type="file" disabled={busy||linked(i?'B':'A')} onChange={e=>{const file=e.target.files?.[0];if(file)void add(file,i);e.target.value=''}}/></label>)}
    <p role="status">{busy?'Processing local file…':error||comparison}</p>
    {busy&&<><progress aria-label="Processing local file"/><button onClick={()=>{token.current++;cancel.current?.();working(false);warn('Cancelled')}}>Cancel processing</button></>}
    {files[active]&&<p>Extension · {files[active].name.includes('.')?files[active].name.split('.').at(-1):'None'} · A name does not confirm file contents. {/\.[a-z0-9]{1,8}\.(exe|js|lnk|scr|bat|cmd|msi)$/i.test(files[active].name)&&'Potentially misleading double extension.'}</p>}
    <div className="cy-links">{files.map((f,i)=><button key={i} disabled={!f} onClick={()=>focus(i)} aria-pressed={i===active}>{i?'B':'A'}</button>)}</div>
    {files[active]&&<article><strong>{files[active].name}</strong><p>{files[active].bytes} bytes · {files[active].type}<br/>Modified {files[active].modified}</p><code>{files[active].sha256}</code></article>}
    {a&&<label>Trusted SHA-256 for A<input value={expected} maxLength={68} autoComplete="off" spellCheck={false} onChange={e=>check(e.target.value.trim())}/><strong role="status" className={result==='Matches A'?'cy-pass':'cy-warn'}>{result}</strong></label>}
    <p>Matching hashes alone cannot establish safety.</p>
    <h3>Evidence timeline</h3>{files.filter((x):x is Evidence=>!!x).sort((x,y)=>x.added.localeCompare(y.added)).map((f,i)=><p key={i}>{f.added} · Added {f.name}</p>)}
    </section>
    <section>{verify?<><small>Integrity report</small><h2>Compare fingerprints</h2>
    <p>Choose file A, then paste a trusted SHA-256 digest or choose file B. The report includes metadata, fingerprints and comparison results. File contents stay in this tab.</p>
    <div className="cy-row"><button disabled={busy||!a||!!expected&&!/^[a-f\d]{64}$/i.test(expected)} onClick={save}>Download integrity report</button>
    <button onClick={()=>{token.current++;cancel.current?.();working(false);store([null,null]);warn('');check('');focus(0)}}>Clear files</button></div></>:<>
    <small>Authorized logs · Input order</small><h2>Review activity</h2>
    <p>Unlink connected items before changing their source. Clearing the case removes all annotations.</p>
    <EventInsights locked={busy||!!log||linked('E')} capture={lines=>{
      parse(lines);search('');select('All');group(false);reset(x=>x+1)
      inform('Captured '+lines.split('\n').length+' requests · historical copy. Edits are local.')
    }}/>
    <textarea disabled={busy||linked('E')} aria-label="Redacted logs"  placeholder="One redacted event per line…" spellCheck={false} maxLength={12000} value={log} onChange={e=>{mark({});showMarked(false);parse(e.target.value);select('All');reset(x=>x+1);inform('')}}/>
    <p>Keyword labels only. Remove secrets before pasting.</p>
    <div className="cy-row">{groups.map(g=><button key={g} aria-pressed={filter===g} onClick={()=>select(g)}>{g} · {g==='All'?events.length:events.filter(x=>x.type===g).length}</button>)}</div>
    <label>Search events<input type="search" maxLength={120} value={query} onChange={e=>search(e.target.value)}/></label>
    <details><summary>Date range &amp; session filters</summary>
    <p>Date filters match lines starting with YYYY-MM-DD. Editing logs clears event bookmarks.</p>
    <label>From<input type="date" value={since} onChange={e=>startDate(e.target.value)}/></label>
    <label>Through<input type="date" value={until} onChange={e=>endDate(e.target.value)}/></label>
    {since&&until&&since>until&&<p role="alert">End date precedes start.</p>}
    <button disabled={saved.length>=8} onClick={()=>saveFilter([...saved,{query,filter,since,until}])}>Save current filter</button>
    <button onClick={()=>{search('');select('All');startDate('');endDate('');showMarked(false)}}>Reset filters</button>
    {saved.map((f,i)=><button key={i} onClick={()=>{select(f.filter);search(f.query);startDate(f.since);endDate(f.until)}}>{i+1} · {f.filter} {redact(f.query)} {f.since} {f.until}</button>)}
    </details>
    <label><input type="checkbox" checked={only} onChange={e=>showMarked(e.target.checked)}/> Marked events only</label>
    <label><input type="checkbox" checked={unique} onChange={e=>group(e.target.checked)}/> Group identical lines</label>
    <p>{shown.length} visible · {matched.length-shown.length} duplicates hidden. Export includes all masked lines.</p>
    <label>Investigation notes<textarea disabled={busy} maxLength={4000} spellCheck={false} value={notes} onChange={e=>note(e.target.value)}/></label>
    <details><summary>Review masked logs and notes before export</summary><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{redact(log)}{"\n"}{redact(notes)}</pre></details><label>Restore Trace JSON<input type="file" accept=".json" disabled={busy||!!log||!!notes||!!links.length}
      onChange={e=>{const file=e.target.files?.[0];if(file)void restore(file);e.target.value=''}}/></label>
    <p>Restore into an empty review with matching files selected first. Restore uses annotations only.</p>
    <p role="status">{message}</p>
    <p>Common secrets are masked. Check for missed identifiers before sharing. Leaving clears this workspace.</p>
    <div className="cy-row"><button disabled={busy||!(a||b||notes||log)} onClick={save}>Export JSON</button><button onClick={()=>{token.current++;cancel.current?.();working(false);store([null,null]);group(false);clearFilters();saveFilter([]);parse('');note('');warn('');check('');select('All');linkItems([]);search('');inform('');focus(0);reset(x=>x+1)}}>Clear case</button></div>
    </>}</section>
    {!verify&&!busy&&<TraceBoard key={JSON.stringify([revision,filter,query,unique,since,until,only,only?marks:null])} events={shown} marks={marks} updateMarks={mark} names={names} links={links} update={linkItems}/>}
    </div>
}
