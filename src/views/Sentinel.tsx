import {useEffect,useRef,useState,type CSSProperties} from 'react'
import {useIntel} from '../hooks/useIntel'
import {useSecurityFeed} from '../hooks/useSecurityFeed'
import {cve,validCatalog} from '../utils/kev'
import {validBulletins,nvdSource,type BulletinFeed} from '../utils/intelSources'
import {getPerformanceMetrics} from '../utils/performanceStore'
import {discoverLocal,infer,inspectCatalog} from '../utils/hubClient'
import {localDetails,type LocalDetails} from '../utils/hubClient'
import {brand} from '../utils/branding'
import {concepts} from '../utils/atlasAnalysis'
import {suggestedMode,depths,languages,modes,redact,rank,buildPrompt,compress,retain,checked,intent,excerpts,type Attachment,type Conversation,type Turn,type Evidence} from '../utils/sentinel'
import {readDocument} from '../utils/sentinelFiles'
import {ResponseText,Voice} from './SentinelElements'
import './sentinel.css'

const lessons=[
  {
    topic:'File integrity',tool:'Verify',path:'verify',
    question:'What can a matching checksum tell me about a download?',
    fact:'A matching SHA-256 digest establishes integrity relative to a trusted reference. It cannot guarantee the file is free of malware.'
  },
  {
    topic:'Public advisories',tool:'Intel',path:'intel',
    question:'Does a public vulnerability advisory mean my device is affected?',
    fact:'A CISA KEV entry documents known exploitation of a vulnerability. The catalog has no information about which versions you have installed.'
  },
  {
    topic:'Service errors',tool:'Command',path:'operations',
    question:'Does a server error prove there was a security incident?',
    fact:'Command records the response status of a local API request. A server error alone cannot establish its cause.'
  }
]

const nvd=(data:BulletinFeed)=>validBulletins(data,nvdSource)
const library='cyvora.sentinel.library',preferences='cyvora.sentinel.settings'
const initial={language:'English',depth:'Beginner',model:'',mode:0,interest:'',days:7,learned:false}
function settings(){
 try{
   const p=JSON.parse(localStorage.getItem(preferences)??'null')
   if(p&&languages.includes(p.language)&&depths.includes(p.depth)&&typeof p.model==='string'&&Number.isInteger(p.mode)&&modes[p.mode]&&
    typeof p.interest==='string'&&[1,7,30].includes(p.days)&&typeof p.learned==='boolean')return p as typeof initial
 }catch{/* temporary */}
 return initial
}
function history(days:number){
 try{return retain(JSON.parse(localStorage.getItem(library)??'[]'),days,Date.now())}catch{return []}
}
function incoming(){
 try{const guard=sessionStorage.getItem('cyvora.sentinel.guard');if(guard)return redact(guard).slice(0,160);const id=sessionStorage.getItem('cyvora.sentinel.advisory');return id&&cve.test(id)?'Explain '+id+' from Atlas.':''}catch{return ''}
}
function download(file:string,value:string){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}))
 link.download='CYVORA-Sentinel-'+file;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500)
}
function blank():Conversation{return {id:crypto.randomUUID(),turns:[],pinned:false,folder:'',at:Date.now()}}
function reference(ref?:string){
 return ref&&(/^(?:#\/(?:performance|security\/(?:academy|verify|intel|operations|globe))|https:\/\/nvd\.nist\.gov\/vuln\/detail\/CVE-\d{4}-\d{4,12})$/.test(ref))?ref:undefined
}
export default function Sentinel({motion,rich}:{motion:boolean;rich:boolean}){
 const [pref,adjust]=useState(()=>{
   const p=settings()
   try{if(sessionStorage.getItem('cyvora.sentinel.guard'))return {...p,mode:2}}catch{return p}
   return p
 })
 const {mode,depth,language,model}=pref
 const [saved,store]=useState(()=>history(pref.days))
 const [chat,set]=useState(blank)
 const [persist,keep]=useState(false)
 const [memory,remember]=useState(true)
 const [folder,filter]=useState('')
 const [find,search]=useState('')
 const [stars,bookmarks]=useState(false)
 const [topic,select]=useState(0)
 const [prompt,type]=useState(incoming)
 const [docs,attach]=useState<Attachment[]>([])
 const [message,notify]=useState('')
 const [processing,progress]=useState('')
 const [voice,sound]=useState('')
 const [result,respond]=useState('')
 const [draft,stream]=useState('')
 const [models,discover]=useState<string[]>([])
 const [connection,status]=useState('Discovering')
 const [cloud,access]=useState('Checking')
 const [info,capability]=useState<LocalDetails>()
 const [attempt,recheck]=useState(0)
 const [collapsed,collapse]=useState(()=>innerWidth<971)
 const [full,expand]=useState(false)
 const [width,resize]=useState(290)
 const [limit,more]=useState(6)
 const [vendor,restrict]=useState('')
 const [since,after]=useState('')
 const [retry,failed]=useState('')
 const [visible,show]=useState(false)
 const [awake,wake]=useState(!document.hidden)
 const root=useRef<HTMLDivElement>(null),end=useRef<HTMLDivElement>(null),input=useRef<HTMLTextAreaElement>(null)
 const currentQuestion=useRef('')
 const request=useRef<AbortController|null>(null),reader=useRef<AbortController|null>(null)
 const intel=useIntel('',validCatalog,attempt),extra=useIntel('/nvd',nvd,attempt)
 const feed=useSecurityFeed()
 const lesson=lessons[topic]
 const turns=chat.turns,last=turns.at(-1)
 const busy=result==='Processing'||result==='Responding'
 const active=voice||processing&&'Retrieving'||result||(connection==='Offline'?'Offline':'Idle')
 const chosen=modes[mode]
 const suggestion=suggestedMode(prompt)
 const allowed=!!model&&models.includes(model)&&!!info?.chat
 const [pulse,mark]=useState(0)
 useEffect(()=>{
   const visibility=()=>wake(!document.hidden)
   document.addEventListener('visibilitychange',visibility)
   const ob=new IntersectionObserver(([e])=>show(e.isIntersecting))
   ob.observe(root.current!)
   const full=()=>expand(document.fullscreenElement===root.current)
   document.addEventListener('fullscreenchange',full)
   try{sessionStorage.removeItem('cyvora.sentinel.advisory');sessionStorage.removeItem('cyvora.sentinel.guard')}catch{/* optional */}
   return ()=>{document.removeEventListener('visibilitychange',visibility);ob.disconnect();document.removeEventListener('fullscreenchange',full);request.current?.abort();reader.current?.abort()}
 },[])
 useEffect(()=>{
   const c=new AbortController()
   let timer=0
   async function probe(round=0){
     try{
       const list=await discoverLocal(c.signal)
       if(!c.signal.aborted){discover(list);status(list.length?'Connected':'No local models')}
     }catch(error){
       if(c.signal.aborted)return
       if(error instanceof Error&&error.message.startsWith('Rate limited')){status('Rate limited');return}
       status('Offline')
       if(round<2)timer=window.setTimeout(()=>{if(!document.hidden)void probe(round+1)},1000*2**round)
     }
   }
   void probe()
   inspectCatalog(c.signal).then(s=>{if(!c.signal.aborted)access(s)}).catch(()=>{if(!c.signal.aborted)access('Offline')})
   return ()=>{clearTimeout(timer);c.abort()}
 },[attempt])
 useEffect(()=>{
   if(!model||!models.includes(model))return
   const c=new AbortController()
   localDetails(model,c.signal).then(m=>{if(!c.signal.aborted)capability(m)})
   .catch(()=>{if(!c.signal.aborted)notify('Model metadata unavailable. Test connection to retry.')})
   return ()=>c.abort()
 },[models,model])
 useEffect(()=>{
   try{if(saved.length)localStorage.setItem(library,JSON.stringify(saved));else localStorage.removeItem(library)}
   catch{const timer=setTimeout(()=>notify('Storage unavailable. Export before leaving.'),0);return ()=>clearTimeout(timer)}
 },[saved])
 useEffect(()=>{
   if(!last)return
   end.current?.scrollIntoView({block:'nearest'})
 },[last])
 function stop(){
   if(request.current){failed(currentQuestion.current);request.current.abort();request.current=null;stream('');respond('Stopped')}
 }
 function switchTo(c=blank(),save=false){
   stop();reader.current?.abort();reader.current=null;progress('');sound('');attach([]);type('');failed('');notify('');respond('')
   more(6);set(c);keep(save);mark(n=>n+1)
 }
 function commit(c:Conversation,save=persist){
   set(c)
   if(save)store(prev=>[c,...prev.filter(v=>v.id!==c.id)].slice(0,30))
 }
 function update(i:number,changes:Partial<Turn>){
   if(busy){notify('Wait for the current response or stop it first.');return}
   commit({...chat,turns:turns.map((t,k)=>i===k?{...t,...changes}:t)})
 }
 function remove(id:string){
   store(prev=>prev.filter(c=>c.id!==id))
   if(id===chat.id)switchTo()
 }
 async function upload(files:File[]){
   if(!files.length||reader.current)return
   if(files.length+docs.length>2){notify('Use up to two files.');return}
   const c=new AbortController();reader.current=c;notify('')
   try{
     const next=[...docs]
     for(const file of files){
       progress('Reading '+(next.length+1))
       const doc=await readDocument(file,c.signal,progress)
       c.signal.throwIfAborted()
       if(next.some(d=>d.text===doc.text&&!d.image))throw Error('Duplicate document')
       next.push(doc)
     }
     attach(next)
   }catch(error){if(!c.signal.aborted)notify(error instanceof Error&&error.constructor===Error?error.message.slice(0,70):'Cannot read file. Check format, encryption and size.')}
   finally{if(reader.current===c){reader.current=null;progress('')}}
 }
 function evidence(q:string):Evidence[]{
   const kind=intent(q,mode)
   const fixed=lessons.find(l=>l.question===q)
   if(fixed)return [{name:'Offline · '+fixed.topic,body:fixed.fact,ref:'#/security/'+fixed.path}]
   if(memory&&last&&kind==='lesson'&&/^(why|how so|explain (this|that|it)|more detail|aur batao|क्यों)\b/i.test(q))return last.sources
   if(kind==='health'){
     const events=feed.sample?.events.filter(e=>e.service==='health').slice(-4)??[]
     return events.length?[{name:'Command · '+feed.state+' · '+events.at(-1)?.observedAt,ref:'#/security/operations',body:'Local health responses only. '+events.map(e=>e.httpStatus+' / '+e.durationMs+' ms').join(' → ')+'. Errors alone do not establish incidents.'}]:[]
   }
   if(kind==='monitor'){
     const m=getPerformanceMetrics()
     return m?[{name:'Live Monitor · last renderer sample · historical',ref:'#/performance',body:m.frames+' frames, '+m.spikes+' spikes. Renderer data only.'}]:[]
   }
   if(kind==='intel'){
     const entries=intel.catalog?.entries.filter(e=>e.vendor.toLowerCase().includes(vendor.toLowerCase())&&e.added>=since)??[]
     return rank(entries,q).map(e=>{
       const record=extra.catalog?.entries.find(x=>x.id===e.id)
       return {name:'CISA KEV · '+intel.state+' · synced '+new Date(intel.catalog!.checked).toLocaleString()+' · added '+e.added+' · NVD publication '+(record?.published??'unavailable'),
         ref:'https://nvd.nist.gov/vuln/detail/'+e.id,body:e.id+' '+e.title.slice(0,115)+' · '+e.action.slice(0,260)}
     })
   }
   if(docs.length)return docs.filter(d=>!d.image).map(d=>excerpts(d,q))
   if(kind==='document'&&mode!==6)return []
   const fact=lesson
   if(mode===0&&suggestedMode(q)>0){
     const target=modes[suggestedMode(q)]
     return [{name:'Offline · '+target[0],body:target[3],ref:'#/security/academy'}]
   }
   return [{name:'Offline · '+(mode===0?fact.topic:chosen[0]),body:mode===0?fact.fact:chosen[3]+(mode===3?' Interest '+pref.interest+' · '+(pref.learned?'Practise in Arena':'Start in Academy'):''),
     ref:mode===0?'#/security/'+fact.path:'#/security/academy'}]
 }
 async function send(raw:string,ai:boolean){
   if(request.current||processing||!raw.trim())return
   const q=redact(raw.trim()).slice(0,160)
   if(ai&&q!==raw.trim()){type(q);notify('Sensitive fields masked. Review the draft and submit again.');return}
   const sources=evidence(q)
   if(!sources.length){notify('Evidence unavailable. Check the source, filters or text attachment.');return}
   if(ai&&!allowed){notify('Choose an installed chat model first.');return}
   const c=new AbortController()
   currentQuestion.current=q;request.current=c;notify('');failed('');respond('Processing');type('')
   let timer=0,pending=''
   try{
     let a=sources.map(s=>s.body).join('\n\n')
     if(docs.length===2&&!ai&&sources.length===2&&sources.every(s=>s.name.includes('text segments'))){
       const terms=docs.map(d=>new Set(concepts(d.text)))
       a+='\n\nComparison · categories unique to each file\n'+terms.map((t,i)=>docs[i].name+' · '+([...t].filter(x=>!terms[1-i].has(x)).join(', ')||'None detected')).join('\n')
     }
     if(!ai&&mode===6)a='## Executive review\n\n'+a+'\n\n**Next steps** '+chosen[3]
     if(ai){
       const prompt=buildPrompt(mode,language,depth,q,sources,memory?compress(turns):'')
       const reply=await infer({model,prompt},c.signal,text=>{
         pending=text
         if(!timer)timer=window.setTimeout(()=>{timer=0;if(!c.signal.aborted){respond('Responding');stream(checked(pending,sources)?redact(pending):'Checking references…')}},90)
       })
       if(reply.task!=='chat'||!checked(reply.output,sources))throw Error('Unverified reference withheld')
       a=redact(reply.output)
     }
     if(c.signal.aborted)return
     const at=Date.now()
     commit({...chat,at,turns:[...turns.slice(-39),{q,a,at,mode,model:ai?model:'Local evidence',sources}]})
     respond('Completed')
   }catch(error){
     if(!c.signal.aborted){respond('Error');failed(q);notify(error instanceof Error&&/^(Request |Unverified |Shorten )/.test(error.message)?error.message:'No verified reply. Check the provider or use local evidence.')}
   }finally{clearTimeout(timer);if(request.current===c){request.current=null;stream('')}}
 }
 const matches=saved.filter(c=>(!folder||c.folder===folder)&&(!stars||c.turns.some(t=>t.star))&&(!find||c.turns.some(t=>(t.q+' '+t.a).toLowerCase().includes(find.toLowerCase())))).sort((a,b)=>Number(b.pinned)-Number(a.pinned))
 const follow=last?.sources[0]?.body.match(/CVE-\d{4}-\d{4,12}/)?.[0]
 const running=motion&&visible&&awake
 return <div ref={root} className={'cy-grid sn'+(collapsed?' sn-closed':'')} style={{'--sn-width':width+'px'} as CSSProperties}
 onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(!busy)void upload([...e.dataTransfer.files])}}>
 <div className="sn-bar cy-row">
 <button aria-expanded={!collapsed} onClick={()=>collapse(!collapsed)}>{collapsed?'Show':'Hide'} library</button>
 <button onClick={()=>switchTo()}>+ Temporary chat</button>
 <small>{persist?'Saved in this browser':'Temporary · memory only'}</small>
 {document.fullscreenEnabled&&<button onClick={()=>void (full?document.exitFullscreen():root.current!.requestFullscreen()).catch(()=>notify('Fullscreen unavailable'))}>{full?'Exit fullscreen':'Fullscreen'}</button>}
 </div>
 {!collapsed&&<aside>
 <h2>Conversations</h2>
 <small>Up to 30 saved chats · 40 turns each. Shared browser profiles can read saved data.</small>
 <label>Search history<input type="search" value={find} onChange={e=>search(e.target.value)}/></label>
 <label>Folder filter<select value={folder} onChange={e=>filter(e.target.value)}><option value="">All folders</option>{[...new Set(saved.map(c=>c.folder).filter(Boolean))].map(f=><option key={f}>{f}</option>)}</select></label>
 <button aria-pressed={stars} onClick={()=>bookmarks(!stars)}>Bookmarked only</button>
 <div className="sn-history">{matches.map(c=><div key={c.id}><button aria-pressed={c.id===chat.id} onClick={()=>switchTo(c,true)}>{c.pinned?'★ ':''}{c.turns[0]?.q.slice(0,46)||'Untitled'}<small>{c.folder}</small></button>
 <button onClick={()=>remove(c.id)} aria-label={'Delete '+(c.turns[0]?.q||'chat')}>×</button></div>)}</div>
 {!matches.length&&<p>No matching saved conversations.</p>}
 <details><summary>Storage &amp; retention</summary>
 <label>Expire on next visit after<select value={pref.days} onChange={e=>{const days=+e.target.value;adjust({...pref,days});store(retain(saved,days,Date.now()))}}>{[1,7,30].map(n=><option value={n} key={n}>{n} days</option>)}</select></label>
 <small>Save preferences to keep this retention setting. Saved answers may include excerpts.</small>
 <button disabled={!saved.length} onClick={()=>{if(confirm('Delete all saved conversations in this browser?')){store([]);filter('');switchTo()}}}>Delete all history</button></details>
 <label className="sn-size">Panel width<input type="range" min={245} max={380} value={width} onChange={e=>resize(+e.target.value)}/></label>
 <details><summary>Learning topics</summary>
 <label>Learning topic<select value={topic} onChange={e=>select(+e.target.value)}>{lessons.map((l,i)=><option key={l.path} value={i}>{l.topic}</option>)}</select></label>
 <p>{lesson.question}</p><p>{lesson.fact}</p><button onClick={()=>{adjust({...pref,mode:0});type(lesson.question)}}>Use question</button>
 <a href={'#/security/'+lesson.path}>Open CYVORA {lesson.tool} ↗</a></details>
 <details><summary>Connected workspaces</summary><div className="cy-row">{['intel','globe','operations','academy','arena'].map((id,i)=><a key={id} href={'#/security/'+id}>{['Intel','Atlas','Command','Academy','Arena'][i]} ↗</a>)}<a href="#/performance">Live Monitor ↗</a></div></details>
 </aside>}
 <section className="sn-main">
 <header className={'sn-head '+(running?'sn-live ':'')+(rich?'sn-rich':'')} data-phase={active}
 onPointerMove={e=>{if(running&&rich&&!matchMedia("(prefers-reduced-motion: reduce)").matches){const box=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--tilt',((e.clientX-box.left)/box.width-.5)*30+'deg')}}}>
 <div><small>CYVORA / {chosen[0].toUpperCase()}</small><h2>{mode?chosen[0]:'Sentinel'}</h2><p>{chosen[1]}</p>
 <small role="status">{active} · Ollama {connection}</small></div>
 <div className="sn-core" aria-hidden="true"><div>{Array.from({length:rich?10:5},(_,i)=><i key={i} style={{transform:'rotateY('+i*(rich?18:36)+'deg)'}}/>)}
 <svg viewBox="0 0 100 100"><path d="M7 54 29 15 74 20 92 60 52 94 7 54 74 20 52 94 29 15 92 60Z"/></svg></div></div>
 </header>
 <div className="sn-options">
 <label>Assistant mode<select disabled={busy} value={mode} onChange={e=>adjust({...pref,mode:+e.target.value})}>{modes.map((m,i)=><option key={m[0]} value={i}>{m[0]}</option>)}</select></label>
 <label>Local model<select disabled={busy} value={model} onChange={e=>{adjust({...pref,model:e.target.value});capability(undefined)}}><option value="">Evidence only</option>{model&&!models.includes(model)&&<option disabled value={model}>Unavailable · {model}</option>}{models.map(m=><option key={m}>{m}</option>)}</select></label></div>
 <details><summary>Settings · {language} · {depth}</summary>
 <div className="sn-options">
 <label>AI language<select value={language} onChange={e=>adjust({...pref,language:e.target.value})}>{languages.map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Depth<select value={depth} onChange={e=>adjust({...pref,depth:e.target.value})}>{depths.map(v=><option key={v}>{v}</option>)}</select></label></div>
 <label>Learning interests<input maxLength={60} value={pref.interest} onChange={e=>adjust({...pref,interest:redact(e.target.value)})}/></label>
 <div className="cy-row"><button aria-pressed={memory} onClick={()=>remember(!memory)}>Use previous turns · {memory?'On':'Off'}</button>
 <button onClick={()=>{try{localStorage.setItem(preferences,JSON.stringify(pref));notify('Preferences saved locally')}catch{notify('Cannot save preferences')}}}>Save preferences</button>
 <button onClick={()=>download('preferences.json',JSON.stringify(pref,null,2))}>Export settings</button>
 <button disabled={busy} onClick={()=>{adjust(initial);capability(undefined);try{localStorage.removeItem(preferences);notify('Preferences cleared')}catch{notify('Storage unavailable')}}}>Clear preferences</button>
 </div>
 <p>OpenAI · {cloud} · Cloud disabled. Browser AI, Gemini and Anthropic are not connected here. No automatic switching.</p>
 <button disabled={busy} onClick={()=>{discover([]);capability(undefined);status('Discovering');recheck(attempt+1);feed.retry()}}>Test connection</button>
 </details>
 {model&&<small>{info?(info.chat?'Chat template · Streaming':info.embedding?'Embedding only · Chat disabled':'No confirmed chat template')+' · Vision '+(info.vision?'model capable, adapter disabled':'unavailable')+' · Embedding '+(info.embedding?'reported':'unavailable')+' · Model context '+(info.context??'unknown')+' · Local runtime 2048 tokens':'Chat capability unconfirmed'}</small>}
 <details><summary>Sources · KEV {intel.state} · Command {feed.state}</summary>
 <small>Public advisories cannot identify local incidents. Atlas shares only a selected public CVE. Health measurements are local HTTP observations.</small>
 <label>KEV vendor<input maxLength={70} value={vendor} onChange={e=>restrict(e.target.value)}/></label>
 <label>Added since<input type="date" value={since} onChange={e=>after(e.target.value)}/></label>
 <p>NVD {extra.state} · Last sync {extra.catalog?new Date(extra.catalog.checked).toLocaleString():'unknown'}</p>
 <button onClick={()=>recheck(attempt+1)}>Refresh sources</button>
 </details>
 {mode===3&&<details open><summary>Knowledge check</summary><p>Does a public advisory prove local exposure?</p>
 <button onClick={()=>notify('Try again. Check installed versions against vendor guidance.')}>Yes</button>
 <button onClick={()=>{adjust({...pref,learned:true});notify('Correct. Save preferences to remember this result.')}}>No</button>
 <p>{pref.learned?'Next · practise in Arena':'Start with the public advisory lesson'}</p></details>}
 <div className="sn-thread" role="region" aria-label="Conversation" tabIndex={0}>
 {!turns.length&&<><h3>Where would you like to start?</h3><p>Ask about a public advisory, inspect a local sample or review an authorized document.</p></>}
 {turns.length>limit&&<button onClick={()=>more(limit+6)}>Show earlier messages</button>}
 {turns.slice(-limit).map((t,index)=>{
   const i=Math.max(0,turns.length-limit)+index
   return <article key={t.at}><h3>{t.q}</h3><small>{modes[t.mode][0]} · {t.model} · {new Date(t.at).toLocaleString()}</small>
   <ResponseText text={t.a}/>
   {t.model!=='Local evidence'&&<small>Unverified model interpretation · Check source evidence</small>}
   {t.sources.map((s,j)=><details key={j}><summary>{s.name}</summary><p>{s.body}</p>{reference(s.ref)&&<a href={reference(s.ref)} target={s.ref?.startsWith('https')?'_blank':undefined} rel="noreferrer">Open source ↗</a>}</details>)}
   <div className="cy-row"><button onClick={()=>{type(t.q);input.current?.focus()}}>Edit</button>
   <button disabled={busy} onClick={()=>{if(t.model!=='Local evidence'&&t.model!==model){notify('Select '+t.model+' to regenerate');return}void send(t.q,t.model!=='Local evidence')}}>Regenerate</button>
   <button onClick={async()=>{try{await navigator.clipboard.writeText(t.a);notify('Copied')}catch{notify('Select the text to copy manually')}}}>Copy</button>
   <button aria-pressed={!!t.star} onClick={()=>update(i,{star:!t.star})}>Bookmark</button>
   {['Helpful','Needs review'].map(f=><button key={f} aria-pressed={t.feedback===f} onClick={()=>update(i,{feedback:f})}>{f}</button>)}</div></article>
 })}
 {busy&&<p role="status" className="sn-stream">{draft||'Processing locally…'}</p>}
 <div ref={end}/></div>
 {!!last&&<><div className="cy-row">
 <button onClick={()=>end.current?.scrollIntoView({block:'nearest'})}>Latest ↓</button>
 {!persist?<button disabled={busy} onClick={()=>{keep(true);commit(chat,true);notify('Saved locally with source excerpts')}}>Save chat locally</button>:<>
 <button disabled={busy} aria-pressed={chat.pinned} onClick={()=>commit({...chat,pinned:!chat.pinned})}>Pin chat</button>
 <input disabled={busy} aria-label="Conversation folder" placeholder="Folder" maxLength={40} value={chat.folder} onChange={e=>commit({...chat,folder:redact(e.target.value)})}/></>}
 <button onClick={()=>download('conversation.json',JSON.stringify({creator:brand.credit,notice:'Review AI output independently',...chat},null,2))}>Export chat</button>
 <button onClick={()=>remove(chat.id)}>Clear chat</button></div>
 {memory&&<details><summary>Recent context · Extractive summary</summary>{compress(turns)}</details>}</>}
 <div className="cy-row sn-suggest">{[chosen[2],follow?'Explain '+follow+' in simpler terms':'Show changes in application health',docs.length?'Compare files and summarize evidence':'Summarize recent official security advisories'].filter((s,i,a)=>a.indexOf(s)===i).map(q=><button key={q} onClick={()=>{type(q);input.current?.focus()}}>{q}</button>)}</div>
 <details open={!!docs.length||!!processing||undefined}><summary>Attach or drop documents · {docs.length}/2</summary>
 <small>Authorized files only. Text, Markdown, CSV, logs or JSON ≤256 KiB. PDF ≤30 pages or PNG, JPEG, WebP ≤4 MiB. Image metadata only. Masking can miss secrets. Check before asking or saving.</small>
 <input aria-label="Attach documents" disabled={busy||!!processing} type="file" multiple accept=".pdf,.txt,.md,.log,.json,.csv,.png,.jpg,.jpeg,.webp" onChange={e=>{void upload([...(e.target.files??[])]);e.target.value=''}}/>
 {processing&&<button onClick={()=>{reader.current?.abort();progress('');notify('Read cancelled')}}>Cancel · {processing}</button>}
 {docs.map((d,i)=><div key={i}><p>{d.name} · {d.warning?'Sensitive or control text masked':'Review required'}</p>
 <pre>{d.text.slice(0,500)}</pre><small>{concepts(d.text).join(' · ')}</small>
 <button onClick={()=>{stop();attach(docs.filter(v=>v!==d))}}>Remove file {i+1}</button></div>)}</details>
 <Voice key={pulse} language={language} answer={last?.a??''} state={sound} notify={notify} append={s=>type(q=>(q+' '+redact(s)).trim().slice(0,160))}/>
 <label>Message {chosen[0]}<textarea ref={input} value={prompt} maxLength={160} rows={3} placeholder="Ask a defensive security question…" onChange={e=>type(e.target.value)}
 onKeyDown={e=>{if(e.key==='Enter'&&e.ctrlKey)void send(prompt,allowed);if(e.key==='Escape'&&busy)stop()}}/></label>
 {suggestion>0&&suggestion!==mode&&<button disabled={busy} onClick={()=>adjust({...pref,mode:suggestion})}>Use {modes[suggestion][0]} for this question</button>}
 <small>Ctrl + Enter to send · Esc to stop. Evidence uses local excerpts. Ask Ollama sends a bounded question, evidence and enabled context to this device only.</small>
 <div className="cy-row">
 {busy?<button onClick={stop}>Stop generation</button>:<>
 <button className="sn-primary" disabled={!prompt.trim()||!!processing} onClick={()=>void send(prompt,false)}>Show evidence</button>
 <button disabled={!allowed||!prompt.trim()||!!processing} onClick={()=>void send(prompt,true)}>Ask Ollama</button>
 {retry&&<button disabled={!allowed||!!processing} onClick={()=>void send(retry,true)}>Retry</button>}</>}
 </div><p role="status">{message}</p>
 </section></div>
}
