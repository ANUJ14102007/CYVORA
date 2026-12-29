import {useRef, useState} from 'react'
import {ArrowUpRight, ChevronDown, Search} from 'lucide-react'
import {ProductSymbol} from '../components/Brand'
import {MotionMark} from '../components/MotionMark'
import {LiquidGlass} from '../components/ui/LiquidGlass'
import {useSecurityFeed} from '../hooks/useSecurityFeed'
import {brand, products, securityProducts, type SecurityKey} from '../utils/branding'
import {SecurityArt} from './FeatureArt'

import {useIntel} from '../hooks/useIntel'
import {validCatalog,cve} from '../utils/kev'
import {assessments,guardHistory,localList,remember} from '../utils/hubHistory'
import './hubOverview.css'

const groups = ['All', 'Monitor', 'Investigate', 'Protect', 'Learn','AI security'] as const
export type Group = typeof groups[number]
type Tool = SecurityKey | 'performance'
type Card = [group: Exclude<Group, 'All'>, label: string, description: string, preview: string]

const cards: Record<Tool, Card> = {
  reports:['Monitor','Snapshots','Compare service health and learning progress.','Save a local snapshot or export CSV, JSON and print-ready reports.'],
  awareness:['Learn','Briefings','Understand deepfakes, AI safety and privacy.','Explore six short guides with primary references.'],
  operations: ['Monitor', 'Local API', 'Follow service health and replay the request timeline.',
    'Filter HTTP observations by outcome, inspect a request and export the selection as JSON. Health checks are labelled.'],
  intel: ['Investigate', 'CISA KEV', 'Find public advisories and review remediation guidance.',
    'Filter by vendor, product or month. Browse NVD summaries and Microsoft updates, or save a reading list. Publication alone cannot establish local exposure.'],
  phishing: ['Investigate', 'Local rules', 'Look for pressure tactics in a suspicious message.',
    'Try the fictional example and inspect highlighted wording. Leave out passwords, codes and personal details.'],
  verify: ['Investigate', 'Local files', 'Preview QR codes and compare trusted file hashes.',
    'Choose a file up to 32 MiB. Compare its digest and download a report. Matching bytes cannot prove malware safety.'],
  sentinel: ['AI security', 'Local Ollama', 'Ask a local model about defensive security concepts.',
    'Choose a preset question and installed model. Review the generated explanation alongside the linked tool. Requires Ollama.'],
  shield: ['Protect', 'Checklist', 'Review account security, recovery and backup habits.',
    'Confirm each habit yourself. Checkmarks stay in this browser. No device scan runs.'],
  vault: ['Protect', 'Self-review', 'Keep an encrypted local note and review app permissions.',
    'Choose a task and describe the permissions you granted. Review the local plan without giving the browser access.'],
  forensics: ['Investigate', 'Local evidence', 'Organize file fingerprints, redacted logs and notes.',
    'Compare two authorized files, filter events by keyword and export an investigation report. Review notes before sharing.'],
  globe: ['Monitor', 'Geography', 'Explore country boundaries and replay local activity separately.',
    'Select two regions to illustrate a simulated route. The API timeline has no geographic attribution.'],
  academy: ['Learn', 'Lessons', 'Practice 18 security topics and review saved progress.',
    'Work through fictional cases, check each explanation and resume unfinished lessons in this browser.'],
  arena: ['Learn', 'Simulation', 'Test your judgment in ten defensive challenges.',
    'Pick a case and try an optional 30-second timer. Correct answers earn XP once per case.'],
  cortex: ['AI security', 'AI safety', 'Compare API performance and review AI claims.',
    'Compare each statement with the original notice and decide whether the evidence supports it.'],
  labs: ['Learn', 'Simulation', 'Explore how access rules change who can read or edit.',
    'Adjust permissions for a fictional team. Follow the diagram to see how each choice changes access.'],
  performance: ['Monitor', 'Renderer', 'Inspect frame times and benchmark the 3D scene.',
    'Run a timed benchmark and export JSON or CSV. GPU timing depends on browser support.']
}
const entries = (Object.keys(cards) as Tool[]).map(key => {
  const [group, label, description, preview] = cards[key]
  const id = key === 'performance' ? 'Pulse' : securityProducts[key]
  const href = key === 'performance' ? '#/performance' : '#/security/' + key
  const title = key === 'labs' ? 'Interactive Security Education' : products[id][0]
  const terms = [brand.name,id,key,group,label,title,description,preview,
    key === 'operations' ? 'SOC' : key === 'performance' ? 'fps live monitor' : ''].join(' ').toLowerCase()
  return {key, group, label, description, preview, id, href, title, terms} as const
})

const recentKey='cyvora.hub.recent', favoriteKey='cyvora.hub.favorites', optionsKey='cyvora.hub.options'
function tools(key:string){
  return [...new Set(localList(key).filter((item):item is Tool=>entries.some(e=>e.key===item)))]
}
function progress(key:string,total:number){
  return new Set(localList(key).filter(n=>typeof n==='number'&&Number.isInteger(n)&&n>=0&&n<total)).size
}

function Emblem({rich}:{rich:boolean}){
  return <LiquidGlass as="a" href="#/security/operations" aria-label="Open Command through the illustrated shield" className="hub-emblem" tilt={rich} spotlight={rich}>
    <svg className="nx-thumb" viewBox="0 0 360 240" aria-hidden="true" fill="none" stroke="currentColor">
      <defs>
        <linearGradient id="hub-metal" x2=".8" y2="1"><stop stopColor="#e8f1ff"/><stop offset=".42" stopColor="var(--beam)"/><stop offset=".65" stopColor="#2962ff"/><stop offset="1" stopColor="var(--mint)"/></linearGradient>
        <linearGradient id="hub-crystal" x1="0" y1="0" x2=".84" y2="1">
          <stop stopColor="#c8ffff" stopOpacity=".64"/><stop offset=".24" stopColor="var(--beam)" stopOpacity=".42"/>
          <stop offset=".48" stopColor="#071736" stopOpacity=".92"/><stop offset=".76" stopColor="var(--theme-primary)" stopOpacity=".42"/>
          <stop offset="1" stopColor="var(--mint)" stopOpacity=".84"/>
        </linearGradient>
        <linearGradient id="hub-sheen" x2=".33" y2="1"><stop stopColor="white" stopOpacity=".75"/><stop offset="1" stopColor="white" stopOpacity="0"/></linearGradient>
        <radialGradient id="hub-core"><stop stopColor="white"/><stop offset=".22" stopColor="var(--mint)"/><stop offset="1" stopColor="#00f5ff" stopOpacity="0"/></radialGradient>
      </defs>
      <g stroke="var(--beam)" opacity=".55">
        <path d="M4 100H60L100 140H260L300 100H355M22 160H80L120 120H240L280 160H340M30 64H74L91 81H269L286 64H330"/>
        <path className="hub-stream" strokeWidth="3" stroke="var(--mint)" strokeDasharray="3 42" d="M4 100H60L100 140H260L300 100H355M22 160H80L120 120H240L280 160H340"/>
      </g>
      <g stroke="url(#hub-metal)" className="hub-orbit">
        <circle cx="180" cy="120" r="106" strokeDasharray="68 10 5 17" strokeWidth="2"/>
        <circle cx="180" cy="120" r="96" strokeDasharray="1 8" strokeWidth="5"/>
        <circle cx="180" cy="14" r="4" fill="var(--mint)"/>
      </g>
      <ellipse cx="180" cy="120" rx="151" ry="57" transform="rotate(-19 180 120)" stroke="var(--mint)" opacity=".6"/>
      <path d="M180 49L246 76Q249 169 180 209Q111 169 114 76Z" stroke="#136abc" strokeWidth="3" fill="#051b45"/>
      <path d="M180 41L246 68Q249 161 180 201Q111 161 114 68Z" fill="#071936" stroke="url(#hub-metal)" strokeWidth="5"/>
      <path d="M180 51L235 74Q235 151 180 188Q125 151 125 74Z" fill="url(#hub-crystal)" stroke="url(#hub-metal)"/>
      <path d="M180 51V188L125 74L235 74L180 188M125 74L180 117L235 74" opacity=".3"/>
      <path d="M120 73L180 47L239 72Q199 70 178 93T132 127Q121 105 120 73Z" fill="url(#hub-sheen)" opacity=".59" stroke="none"/>
      <path d="M125 84Q132 147 180 182Q216 157 229 115" stroke="url(#hub-sheen)" strokeWidth="2"/>
      <path d="M115 67L180 40L246 67" stroke="#efffff" strokeWidth="1.25"/>
      <g className="hub-dust" fill="var(--mint)" stroke="none">
        <circle cx="61" cy="100" r="2"/><circle cx="286" cy="64" r="2"/><circle cx="80" cy="160" r="2.5"/>
        <circle cx="317" cy="132" r="1.5"/><circle cx="253" cy="191" r="2"/><circle cx="91" cy="39" r="1.5"/>
      </g>
      <circle className="hub-heart" cx="180" cy="115" r="40" stroke="none" fill="url(#hub-core)"/>
      <path d="M155 115L173 132L205 96" stroke="white" strokeWidth="6" strokeLinecap="round"/>
    </svg>
  </LiquidGlass>
}

function Overview(){
  const {state,sample,latency}=useSecurityFeed()
  const {catalog,state:sync}=useIntel('',validCatalog,0)
  const last=sample?.events.at(-1)
  return <section className="hub-over" aria-label="Security overview">
    <div><small>LOCAL API · HEALTH</small><strong className="soc-state" role="status" data-live={state==='Live'}>{state}</strong>
      {sample&&<><p>{state!=='Live'&&'Historical · '}Uptime {Math.floor(sample.uptimeMs/60000)} min</p>
        <small>{new Date(sample.observedAt).toLocaleString()} {latency!==undefined&&' · '+latency.toFixed(1)+' ms round trip'}</small></>}
    </div>
    <a href="#/security/operations"><small>RECENT API ACTIVITY</small>
      <strong>{sample?sample.events.length+' retained requests':'No sample available'}</strong>
      {last&&<small>{state!=='Live'&&'Historical · '}{last.service} · HTTP {last.httpStatus} · {new Date(last.observedAt).toLocaleTimeString()}</small>}
      <small>Includes health checks</small>
    </a>
    <a href="#/security/intel"><small>CISA KEV · {sync.toUpperCase()}</small>
      {catalog?<><strong>{sync!=='Synced'&&'Historical · '}{catalog.entries[0].id} · {catalog.entries[0].vendor}</strong>
        <small>Added {catalog.entries[0].added} · Last sync {new Date(catalog.checked).toLocaleString()}</small>
        <small>Public advisory only · Local exposure unknown</small></>:<strong>{sync==='Checking'?'Checking catalogue…':'No cached advisories'}</strong>}
    </a>
  </section>
}

type Filter = {group:Group; select:(value:Group)=>void; query:string; search:(value:string)=>void}

export default function HubDirectory({filter,rich,motion}:{filter:Filter;rich:boolean;motion:boolean}){
  const searchBox=useRef<HTMLInputElement>(null)
  const [favorites,pin]=useState(()=>tools(favoriteKey))
  const [recent,recall]=useState(()=>tools(recentKey))
  const [list,layout]=useState(()=>localList(optionsKey).includes('list'))
  const [privateMode,hide]=useState(()=>localList(optionsKey).includes('private'))
  const [only,narrow]=useState(()=>localList(optionsKey).includes('favorites'))
  const [failed,warn]=useState(false)
  const [history,review]=useState(guardHistory)
  const [learning]=useState(()=>({
    lessons:progress('cyvora.lessons.v1',4),cases:progress('nexus.arena.v1',10),
    bookmarks:[...new Set(localList('cyvora.intel.stars').filter((v):v is string=>typeof v==='string'&&cve.test(v)))]
  }))
  function save(key:string,items:unknown[]){if(!remember(key,items))warn(true)}
  function preferences(compact:boolean,off:boolean){
    layout(compact);hide(off)
    save(optionsKey,[compact?'list':'grid',off?'private':'recent',only?'favorites':'all'])
  }
  function launch(target:EventTarget){
    if(privateMode||!(target instanceof Element))return
    const href=target.closest('a')?.getAttribute('href')
    const entry=entries.find(e=>e.href===href)
    if(entry)save(recentKey,[entry.key,...recent.filter(x=>x!==entry.key)].slice(0,5))
  }
  const {group,select,query,search} = filter
  const words = query.toLowerCase().trim().split(/\s+/)
  const results = entries.filter(item => (!only||favorites.includes(item.key)) && (group === 'All' || item.group === group) && words.every(word => item.terms.includes(word)))
  function favoritesOnly(value:boolean){
    narrow(value)
    save(optionsKey,[list?'list':'grid',privateMode?'private':'recent',value?'favorites':'all'])
  }
  function clear(){search('');select('All');favoritesOnly(false)}
  return <div className="hub-main" data-rich={rich&&motion} onClickCapture={event=>launch(event.target)}>
    <LiquidGlass as="section" className="hub-hero" tilt={false} spotlight={rich&&motion}>
      <div><div className="eyebrow">CYVORA · DEFENSIVE SECURITY</div>
      <h1>Cybersecurity <span className="gradient-text">Intelligence</span></h1>
      <p>Explore live intelligence, investigate digital risks and strengthen your security awareness.</p>
      <div className="cy-row"><a className="hub-primary" href="#/security/operations">Open Command Center ↗</a>
      <button onClick={()=>{clear();searchBox.current?.focus();searchBox.current?.scrollIntoView({block:'center'})}}>Explore Security Tools</button>
      <a href="#/security/arena">Start a Challenge</a><a href="#/security/intel">Open Security Intelligence</a></div></div>
      <Emblem rich={rich&&motion}/>
    </LiquidGlass>
    <Overview/>
    <nav className="hub-quick cy-row" aria-label="Quick actions"><strong>Quick actions</strong>
      {(['intel','verify','phishing','arena','vault'] as const).map((key,i)=><a key={key} href={'#/security/'+key}>
        <ProductSymbol id={securityProducts[key]}/>{['Advisories','Check a file','Assess a message','Challenge','Privacy review'][i]}</a>)}
    </nav>
    <div className="soc-line"><h2>Security tools</h2>
      <div className="cy-row"><button aria-pressed={only} onClick={()=>favoritesOnly(!only)}>★ Favorites · {favorites.length}</button>
      <button aria-pressed={list} onClick={()=>preferences(!list,privateMode)}>List view</button>
      {(query||only||group!=='All')&&<button onClick={clear}>Clear filters</button>}</div>
    </div>
    {failed&&<p role="alert">Browser storage unavailable. Changes may be temporary.</p>}
    <div className="soc-line cy-finder">
      <div role="group" aria-label="Filter by task" className="cy-row">
        {groups.map(name => <button type="button" key={name} aria-pressed={name === group} onClick={() => select(name)}>{name}</button>)}
      </div>
      <label><MotionMark kind="security" icon={Search} size={18}/>
        <input ref={searchBox} type="search" list="hub-names" aria-label="Search security tools" placeholder="Search tools or tasks" maxLength={80}
          value={query} onChange={event => search(event.target.value)}/>
      </label>
      <datalist id="hub-names">{entries.map(e=><option key={e.key} value={e.id}/>)}</datalist>
      <small role="status">{results.length} of {entries.length} tools</small>
    </div>
    {!results.length && <div className="cy-empty">
      <p>No matching tools. Try a different task or search for a product name.</p>
      <button type="button" onClick={() => {select('All'); search('')}}>Clear filters</button>
    </div>}
    <div className="cy-cards" data-list={list}>{results.map(({key,id,href,title,label,description,preview}) =>
      <LiquidGlass as="article" className="cy-card" key={key} tilt={rich&&motion&&!list} spotlight={rich&&motion}>
        <a href={href} className="cy-open" aria-label={'Open '+brand.name+' '+id+' · '+title}>
          <span className="cy-row"><ProductSymbol id={id}/><small>{label}</small><SecurityArt id={id}/></span>
          <h2>{brand.name} {id}<ArrowUpRight size={18} aria-hidden="true"/></h2>
          <strong>{title}</strong>
          <p>{description}</p>
        </a>
        <button className="hub-pin" aria-label={'Favorite '+id} aria-pressed={favorites.includes(key)} onClick={()=>{
          const next=favorites.includes(key)?favorites.filter(x=>x!==key):[...favorites,key]
          pin(next);save(favoriteKey,next)
        }}>{favorites.includes(key)?'★':'☆'}</button>
        <details>
          <summary aria-label={'Preview '+id}>Preview <ChevronDown size={15} aria-hidden="true"/></summary>
          <p>{preview}</p>
        </details>
      </LiquidGlass>
    )}</div>
    <div className="hub-bottom">
      <section><small>FICTIONAL PRACTICE · LOCAL PROGRESS</small><h2>Learning &amp; challenges</h2>
      <a href="#/security/academy">Continue learning · {learning.lessons}/4 lessons</a>
      <progress aria-label="Lessons solved" max="4" value={learning.lessons}/>
      <a href="#/security/arena">{learning.cases}/10 cases · {learning.cases*10} XP</a>
      <progress aria-label="Cases solved" max="10" value={learning.cases}/>
      <small>{learning.cases===10?'Guardian earned':learning.cases>=4?'Awareness earned · Complete ten for Guardian':'Solve four cases for Awareness'}</small></section>
      <section><small>ON THIS DEVICE</small><h2>Workspace activity</h2>
        <div className="cy-row">{recent.map(id=>{const tool=entries.find(e=>e.key===id)!;return <a key={id} href={tool.href}>{tool.id}</a>})}
        {!recent.length&&<span>No recent tools</span>}</div>
        <a href="#/security/intel">Intel bookmarks · {learning.bookmarks.length}</a>
        <small>{learning.bookmarks.slice(0,3).join(' · ')}</small>
        {history.map((item,i)=><small key={i}>Guard · {new Date(item.time).toLocaleString()} · {item.count} patterns</small>)}
        <div className="cy-row"><button aria-pressed={privateMode} onClick={()=>preferences(list,!privateMode)}>{privateMode?'Resume history':'Pause history'}</button>
        {!!recent.length&&<button onClick={()=>{recall([]);save(recentKey,[])}}>Clear recent</button>}
        {!!history.length&&<button onClick={()=>{review([]);save(assessments,[])}}>Clear assessments</button>}</div>
      </section>
    </div>
  </div>
}
