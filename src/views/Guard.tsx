import {lazy,useCallback,useEffect,useRef,useState} from 'react'
import {areas,checks,score,type Answer} from '../utils/guard'
import {csvText} from '../utils/atlasAnalysis'
import {useSecurityFeed} from '../hooks/useSecurityFeed'
import {useIntel} from '../hooks/useIntel'
import {validCatalog} from '../utils/kev'
import {reportBrand} from '../utils/branding'
import {guardHistory,localList,remember,assessments} from '../utils/hubHistory'
import GuardShield from './GuardShield'
import {Password,Privacy,Quiz} from './GuardTools'
import './guard.css'

const Messages=lazy(()=>import('./PhishingLab'))
const Files=lazy(()=>import('./Forensics'))
const tabs=['Overview','Messages & links','Password','Privacy','File integrity','Challenges','Timeline','Report']
const historyKey='cyvora.guard.samples',training='cyvora.guard.training'
type Sample={at:number;yes:number;known:number}
type Entry={time:number;category:string;detail:string}
const defaults=():Answer[]=>checks.map(()=>'Unknown')
const date=(at:number)=>new Date(at).toLocaleString()
const today=()=>new Date().toISOString().slice(0,10)
function download(name:string,text:string){
 const a=document.createElement('a')
 a.download='CYVORA-Guard-'+name;a.href=URL.createObjectURL(new Blob([text],{type:name.endsWith('csv')?'text/csv':'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function samples(){
 return localList(historyKey).filter((v):v is Sample=>!!v&&typeof v==='object'&&'at' in v&&typeof v.at==='number'&&v.at>0&&v.at<=Date.now()&&'yes' in v&&'known' in v&&typeof v.yes==='number'&&typeof v.known==='number'&&Number.isInteger(v.yes)&&Number.isInteger(v.known)&&v.yes>=0&&v.known>=v.yes&&v.known<=checks.length).slice(0,30)
}
export default function Guard({motion,rich}:{motion:boolean;rich:boolean}){
 const [tab,open]=useState(0),[area,pick]=useState(0)
 const [answers,answer]=useState(defaults),[times,time]=useState<number[]>([])
 const [log,logTo]=useState<Entry[]>([]),[samplesSaved,save]=useState(samples)
 const [solved,solve]=useState(()=>localList(training).filter((x):x is number=>typeof x==='number'&&Number.isInteger(x)&&x>=0&&x<9))
 const [days,learn]=useState(()=>localList(training+'.days').filter((x):x is string=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)))
 const [query,search]=useState(''),[filter,limit]=useState('All'),[sort,order]=useState(false)
 const [kind,category]=useState(''),[from,start]=useState(''),[to,end]=useState(''),[term,find]=useState('')
 const [reviewed,review]=useState<string[]>([]),[alerts,enable]=useState(true)
 const [remind,plan]=useState(''),[due,schedule]=useState(0),[ready,alertNow]=useState(false)
 const [notice,notify]=useState(''),[full,expand]=useState(false)
 const panel=useRef<HTMLDivElement>(null)
 const chooseArea=useCallback((i:number)=>{pick(i);search('');limit('All')},[])
 const feed=useSecurityFeed(),intel=useIntel('',validCatalog,0)
 const health=feed.sample?.events.filter(e=>e.service==='health').at(-1)
 const live=feed.state==='Live'&&health?.httpStatus===200
 const totals=score(answers)
 const last=Math.max(...times.filter(Boolean),0)
 const records=checks.map(([a,question,tip],i)=>({category:areas[a],question,tip,answer:answers[i],at:times[i]?date(times[i]):'Unknown',i}))
 const actions=records.filter(r=>r.answer!=='Yes').sort((a,b)=>Number(b.answer==='No')-Number(a.answer==='No'))
 const matched=records.filter(r=>(filter==='All'||filter===r.answer)&&(r.question+' '+r.tip+' '+r.category).toLowerCase().includes(query.toLowerCase()))
 if(sort)matched.sort((a,b)=>a.question.localeCompare(b.question))
 const comparison=samplesSaved.filter(s=>s.at<last)[0]
 const delta=comparison?Math.round(100*(totals.yes-comparison.yes)/checks.length):null
 const report={...reportBrand('Guard'),time:last?date(last):'No assessment',coverage:totals.known+'/'+totals.total,score:totals.percent+'%',comparisonPoints:delta,
   limitations:'Self-reported. Yes answers divided by all checks. Unknown gets no credit. No device inspection or guarantee of safety.',
   categories:areas.slice(0,6).map((name,i)=>({name,...score(answers,i)})),records,priorities:actions.map(a=>a.tip)}
 const colors=areas.map((_,i)=>{
   const c=score(answers,i)
   return i===6?live?'#00dfff':'#607797':c.no?'#e99637':c.yes===c.total?'#19ddaa':c.known?'#807bdf':'#607797'
 }).join(',')
 function event(category:string,detail:string,time:number){const entry={category,detail,time};logTo(old=>[entry,...old].slice(0,60))}
 function enter(i:number){open(i);notify('')}
 function ask(text:string){
   try{sessionStorage.setItem('cyvora.sentinel.guard',text.slice(0,160));location.hash='#/security/sentinel'}
   catch{notify('Session storage unavailable. Open Sentinel and ask a general question.')}
 }
 function change(i:number,value:Answer,at:number){
   answer(answers.map((v,k)=>k===i?value:v))
   const next=[...times];next[i]=at;time(next)
   event('Checklist',checks[i][1]+' · '+value,at);notify('Updated in this session')
 }
 function pass(i:number,at:number){
   const next=[...new Set([...solved,i])],dates=[...new Set([...days,today()])].slice(-366)
   solve(next);learn(dates);event('Learning','Fictional scenario '+(i+1)+' completed',at)
   if(!remember(training,next)||!remember(training+'.days',dates))notify('Progress available this session only')
 }
 useEffect(()=>{
   const update=()=>expand(document.fullscreenElement===panel.current)
   document.addEventListener('fullscreenchange',update)
   return ()=>document.removeEventListener('fullscreenchange',update)
 },[])
 useEffect(()=>{
   if(!due)return
   const id=setTimeout(()=>alertNow(true),Math.max(due-Date.now(),0))
   return ()=>clearTimeout(id)
 },[due])
 const entries:Entry[]=[...log,...samplesSaved.map(s=>({time:s.at,category:'Assessment',detail:s.yes+' complete · '+s.known+' answered'})),
 ...guardHistory().map(s=>({time:s.time,category:'Message review',detail:s.count+' patterns'})),
 ...(intel.catalog?.entries.slice(0,6)??[]).map(e=>({time:Date.parse(e.added),category:'Public KEV',detail:e.id+' · added to KEV · '+e.vendor})),
 ...(feed.sample?.events.slice(-10)??[]).map(e=>({time:Date.parse(e.observedAt),category:'Local API',detail:e.service+' · HTTP '+e.httpStatus}))]
 const visible=entries.filter(e=>(!kind||kind===e.category)&&(!from||e.time>=Date.parse(from))&&(!to||e.time<Date.parse(to)+86400000)&&e.detail.toLowerCase().includes(term.toLowerCase())).sort((a,b)=>b.time-a.time)
 const stamp=(e:Entry)=>e.time+e.category+e.detail
 return <div ref={panel} className={'cy-grid gd gd-tab-'+tab}>
 <nav aria-label="Guard tools" className="cy-row">{tabs.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>enter(i)}>{t}</button>)}
 {document.fullscreenEnabled&&<button onClick={()=>void (full?document.exitFullscreen():panel.current!.requestFullscreen()).catch(()=>notify('Fullscreen unavailable'))}>{full?'Exit fullscreen':'Fullscreen'}</button>}</nav>
 {notice&&<p role="status">{notice}</p>}
 {ready&&alerts&&<p role="alert">Your requested security review is due. <button onClick={()=>{alertNow(false);schedule(0)}}>Dismiss</button></p>}
 {tab===0&&<>
 <section><small>CYVORA GUARD · SELF-ASSESSMENT</small><h2>Protection overview</h2>
 <p>Choose a shield segment or a category. No device or network monitoring.</p>
 <GuardShield motion={motion} rich={rich} index={area} pick={chooseArea} colors={colors}/>
 <div className="gd-cards">{areas.map((name,i)=>{
   const c=score(answers,i)
   return <button key={name} aria-pressed={area===i} onClick={()=>chooseArea(i)}><strong>{name}</strong>
   <small>{i===6?live?'Verified HTTP 200':feed.state:c.known?c.percent+'% · '+c.known+'/'+c.total+' answered':'Unknown'}</small></button>
 })}</div></section>
 <section><small>USER-REPORTED · {last?date(last):'No responses yet'}</small>
 <h2>{totals.known?totals.percent+'%':'Unassessed'} · {totals.known}/{totals.total} answered</h2>
 <progress aria-label="Reported checks complete" value={totals.yes} max={checks.length}/>
 <p>{totals.yes} completed · {actions.length} pending · {solved.length}/9 challenges</p>
 <details><summary>How the score works</summary><p>{report.limitations} Each category has two checks. Application health is separate.</p></details>
 <h3>{areas[area]}</h3>
 {area===6?<><p>Local API · {feed.state} · Last observation {health?health.observedAt+' · HTTP '+health.httpStatus:'unavailable'}</p>
 <a href="#/security/operations">Review in Command ↗</a></>:<>
 <div className="gd-pair"><label>Find checks<input type="search" value={query} onChange={e=>search(e.target.value)}/></label>
 <label>Status<select value={filter} onChange={e=>limit(e.target.value)}>{['All','Yes','No','Unknown'].map(s=><option key={s}>{s}</option>)}</select></label></div>
 <button aria-pressed={sort} onClick={()=>order(!sort)}>Sort A–Z</button>
 {matched.filter(r=>query||filter!=='All'||checks[r.i][0]===area).map(r=><article key={r.i}>
 <strong>{r.question}</strong><p>{r.tip}</p><small>{r.answer==='No'?'Needs attention':r.answer==='Yes'?'User-reported complete':'Unknown'} · {r.at}</small>
 <div className="cy-row">{(['Yes','No','Unknown'] as const).map(v=><button key={v} aria-pressed={answers[r.i]===v} onClick={()=>change(r.i,v,Date.now())}>{v}</button>)}</div>
 </article>)}
 {!matched.length&&<p>No matching checks. Clear the filters.</p>}</>}
 <div className="cy-row"><button disabled={!totals.known||samplesSaved[0]?.at===last} onClick={()=>{
   const next=[{at:last,yes:totals.yes,known:totals.known},...samplesSaved].slice(0,30)
   save(next);notify(remember(historyKey,next)?'Saved totals and date only':'Session only')
 }}>Save assessment totals</button>
 <button onClick={()=>{answer(defaults());time([]);limit('All');search('');notify('Current answers cleared')}}>Reassess</button>
 <button onClick={()=>enter(7)}>View report</button></div>
 <p>Answers stay in this tab. Optional saved history contains dates and totals. Learning progress stays in this browser.</p>
 <details><summary>Improvement plan · {actions.length} pending</summary>
 {actions.map(a=><p key={a.i}>{a.answer} · {a.tip}</p>)}
 {!actions.length&&<p>Review your answers regularly.</p>}</details>
 <details><summary>Trends · {samplesSaved.length} saved</summary>
 {samplesSaved.map(s=><p key={s.at}>{date(s.at)} · {s.yes}/{checks.length} completed · {s.known} answered<progress aria-label="Historical completion" max={checks.length} value={s.yes}/></p>)}</details>
 <h3>Sentinel</h3><small>Opens a draft with category names or totals. No raw answers, passwords or message text. Select a model there to generate.</small>
 <div className="cy-row"><button onClick={()=>ask('Explain '+areas[area]+' and limitations of self-reported checks.')}>Explain category</button>
 <button onClick={()=>ask('Plan next steps for '+totals.yes+' of '+checks.length+' complete. Priorities · '+actions.slice(0,2).map(a=>a.question).join(', '))}>Plan with Sentinel</button>
 <button onClick={()=>ask('Create a daily learning exercise for '+areas[area])}>Daily lesson</button>
 <button onClick={()=>ask('Summarize recent official security advisories')}>Advisories</button></div>
 </section></>}
 {tab===1&&<Messages explain={ask}/>}
 {tab===2&&<Password/>}
 {tab===3&&<Privacy record={()=>event('Privacy','Reviewed site permissions',Date.now())}/>}
 {tab===4&&<Files verify/>}
 {tab===5&&<Quiz solved={solved} days={days} pass={pass} ask={ask}/>}
 {tab===6&&<section><h2>Activity timeline</h2>
 <small>KEV {intel.state} · {intel.catalog?'Last sync '+date(intel.catalog.checked):'No public records'} · Local API {feed.state}. Public additions are separate from personal actions.</small>
 <div className="gd-pair"><label>Search activity<input type="search" value={term} onChange={e=>find(e.target.value)}/></label>
 <label>Category<select value={kind} onChange={e=>category(e.target.value)}><option value="">All</option>{[...new Set(entries.map(e=>e.category))].map(k=><option key={k}>{k}</option>)}</select></label>
 <label>From UTC<input type="date" value={from} onChange={e=>start(e.target.value)}/></label><label>Through UTC<input type="date" value={to} onChange={e=>end(e.target.value)}/></label></div>
 <label>Review reminder · local time within 24 days, while Guard is open<input type="datetime-local" value={remind} onChange={e=>plan(e.target.value)}/></label>
 <div className="cy-row"><button onClick={()=>{const t=Date.parse(remind);if(!t||t<=Date.now()||t-Date.now()>2073600000){notify('Choose a future time within 24 days');return}
 schedule(t);alertNow(false);event('Reminder','Review scheduled for '+date(t),Date.now());notify('Reminder scheduled')}}>Set reminder</button>
 {!!due&&<button onClick={()=>{schedule(0);alertNow(false);plan('');event('Reminder','Cancelled scheduled review',Date.now());notify('Review reminder cancelled')}}>Cancel reminder</button>}
 <button aria-pressed={alerts} onClick={()=>{enable(!alerts);event('Preferences',alerts?'In-app reminders off':'In-app reminders on',Date.now())}}>In-app alerts · {alerts?'On':'Off'}</button>
 <button onClick={()=>download('timeline.json',JSON.stringify(visible.map(e=>({...e,reviewed:reviewed.includes(stamp(e))})),null,2))}>Export timeline</button>
 <button onClick={()=>{save([]);logTo([]);review([]);schedule(0);alertNow(false);category('');find('');start('');end('');plan('');solve([]);learn([])
 const cleared=[historyKey,training,training+'.days',assessments].map(k=>remember(k,[])).every(Boolean)
 notify(cleared?'Local history and learning cleared. Live sources remain.':'Storage unavailable')}}>Clear local history</button></div>
 {visible.map((e,i)=><article key={stamp(e)+i}><small>{date(e.time)} · {e.category}</small><p>{e.detail}</p><button aria-pressed={reviewed.includes(stamp(e))} onClick={()=>review(reviewed.includes(stamp(e))?reviewed.filter(v=>v!==stamp(e)):[...reviewed,stamp(e)])}>{reviewed.includes(stamp(e))?'Reviewed':'Mark reviewed'}</button></article>)}
 {!visible.length&&<p>No matching events.</p>}</section>}
 {tab===7&&<section className="gd-report"><h2>{report.product} · Assessment</h2><small>{report.creator} · {report.time}</small>
 {!totals.known?<p>Answer at least one check on Overview.</p>:<>
 <p>Reported completion {report.score} · Coverage {report.coverage} · Change {delta===null?'No previous sample':delta+' percentage points'}</p>
 <p>{report.limitations}</p>
 {report.categories.map(c=><p key={c.name}>{c.name} · {c.percent}% · {c.known}/{c.total} answered</p>)}
 <h3>Priority improvements</h3>{actions.map(a=><p key={a.i}>{a.answer} · {a.question} · {a.tip}</p>)}
 <div className="cy-row"><button onClick={()=>download('assessment.json',JSON.stringify(report,null,2))}>Export JSON</button>
 <button onClick={()=>download('assessment.csv',csvText(records.map(r=>({product:report.product,creator:report.creator,date:report.time,coverage:report.coverage,score:report.score,category:r.category,check:r.question,status:r.answer,action:r.tip,limitations:report.limitations}))))}>Export CSV</button>
 <button onClick={()=>window.print()}>Print / Save PDF</button>
 <button onClick={()=>{answer(defaults());time([]);logTo([]);notify('Current report cleared. Saved totals and downloaded files are separate.')}}>Clear current report</button></div></>}
 </section>}
 </div>
}
