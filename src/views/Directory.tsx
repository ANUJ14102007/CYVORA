import {memo,useCallback,useEffect,useMemo,useRef,useState,type KeyboardEvent,type MouseEvent} from 'react'
import {ArrowLeft,ArrowRight,ArrowUp,ArrowUpRight,Expand,Grid2X2,LayoutGrid,List,Search,Star,X,Pin,RotateCcw} from 'lucide-react'
import {directoryGroups,groupLabel,belongs,homeCards,homeLinks,type Filter} from '../utils/homeDirectory'
import {features,matches,normalize,type Entry,type Feature} from '../utils/features'
import {launch,type LaunchOptions,type ObjectAction} from '../utils/launch'
import {capabilities} from '../utils/availability'
import {duration,previewMotion} from '../utils/previewMotion'
import FeatureArt from './FeatureArt'
import './directory.css'

export type DirectoryProps=LaunchOptions
const categoryTabs=Object.entries(directoryGroups) as [Filter,string][]
type ViewMode='compact'|'detailed'|'list'
type Activity={stars:string[];used:string[];searches:string[]}
const storage='nexus.directory.v1'
function readActivity():Activity{
 try{
  const raw=JSON.parse(localStorage.getItem(storage)??'{}')
  const list=(a:unknown,n:number)=>Array.isArray(a)?a.filter(x=>typeof x==='string'&&x.length<=90).slice(0,n):[]
  return {stars:list(raw.stars,features.length),used:list(raw.used,32),searches:list(raw.searches,6)}
 }catch{return {stars:[],used:[],searches:[]}}
}

const directoryStorage='nexus.directory.layout.v2'
function readLayout(){try{return JSON.parse(sessionStorage.getItem(directoryStorage)??'{}')??{}}catch{return {}}}
function readPins():string[]{
 try{const raw=JSON.parse(localStorage.getItem('nexus.pins.v1')??'[]');return Array.isArray(raw)?raw.filter((id):id is string=>typeof id==='string').slice(0,10):[]}
 catch{return []}
}
const byId=new Map([...homeCards,...homeLinks].map(item=>[item.id,item]))
const children=new Map<string,Feature[]>()
for(const item of homeLinks){
 if(!item.parent)continue
 const list=children.get(item.parent)??[]
 list.push(item)
 children.set(item.parent,list)
}
const Card=memo(function Card({item,starred,pinned,onPin,fullscreen,links,theme,matchId}:{
 item:Feature;starred:boolean;pinned:boolean;onPin:(id:string)=>void;fullscreen:boolean;links:Feature[];theme?:string;matchId?:string
}){
 const object=item.preview==='object'
 const [effect,seconds]=previewMotion(item)
 const Icon=item.icon
 const themes=links.filter(link=>'theme' in link.target)
 const actions=themes.length?links.filter(link=>!('theme' in link.target)):links
 const selected=themes.find(link=>'theme' in link.target&&link.target.theme.id===theme)
 return <article className={'fd-card LiquidGlassCard fd-'+(item.id==='create'?'assembly':item.preview)} data-feature={item.id}>
  <button type="button" className="fd-main" data-launch={item.id} aria-label={(object?'Explore ':'Open ')+item.title}>
   <span className="fd-art" data-art={effect} style={duration(effect,seconds)}><FeatureArt item={item}/></span>
   <span className="fd-kind">{item.preview==='world'?'Environment':item.section==='create'?'Local commands':groupLabel(item)}</span>
   <span className="fd-name">{(item.preview!=='symbol'||item.id==='create')&&<Icon size={14} aria-hidden="true"/>}{item.title}<ArrowUpRight size={15}/></span>
   <span className="fd-description">{item.description}</span>
   {item.preview==='world'&&<span className="fd-explore">Explore ↗</span>}
   {object&&<span className="fd-explore">Explore →</span>}
  </button>
  <button className="fd-star" type="button" data-star={item.id} aria-label={'Favorite '+item.title} aria-pressed={starred} title={starred?'Remove favorite':'Add favorite'}>
   <Star size={16} fill={starred?'currentColor':'none'}/>
  </button>
  <button className="fd-pin" type="button" aria-label={(pinned?'Unpin ':'Pin ')+item.title} aria-pressed={pinned} title={pinned?'Unpin tool':'Pin quick access'} onClick={()=>onPin(item.id)}>
   <Pin size={14}/>
  </button>
  {'world' in item.target&&<div className="fd-actions">
   <button data-launch={item.id} data-action="laboratory">Customize</button>
   <button data-launch={item.id} data-action="studio">Studio</button>
  </div>}
  {object&&<div className="fd-actions">
   <button data-launch={item.id} data-action="laboratory" aria-label={'Customize '+item.title}>Customize</button>
   <button data-launch={item.id} data-action="studio" aria-label={'Open '+item.title+' in Studio'}>Studio</button>
   {fullscreen&&<button data-launch={item.id} data-action="fullscreen" aria-label={'Fullscreen '+item.title} title="Fullscreen"><Expand size={14}/></button>}
  </div>}
  {themes.length>0&&<div className="fd-themes" role="group" aria-label="Theme library">
   <span>{selected?.title??'Custom theme'}</span>
   {themes.map(({id,title,target})=>'theme' in target&&<button key={id} data-launch={id} data-match={id===matchId||undefined}
     title={title} aria-label={title} aria-pressed={target.theme.id===theme}>
     <i style={{background:'linear-gradient(125deg,'+target.theme.color+','+target.theme.secondary+')'}}/>
   </button>)}
  </div>}
  {actions.length>0&&<div className="fd-actions">{actions.map(link=>
   <button key={link.id} data-launch={link.id} data-match={link.id===matchId||undefined}>{link.title}</button>)}</div>}
 </article>
})

export default function Directory(props:DirectoryProps){
 const {w,commands,webgl}=props
 const [savedLayout]=useState(readLayout)
 const [query,search]=useState(typeof savedLayout.query==='string'?savedLayout.query:'')
 const [filter,select]=useState<Filter>(Object.hasOwn(directoryGroups,savedLayout.filter)?savedLayout.filter:'all')
 const [allPages,showAll]=useState(savedLayout.allPages===true)
 const [columns,setColumns]=useState(4)
 const [viewMode,setViewMode]=useState<ViewMode>(savedLayout.view==='detailed'||savedLayout.view==='list'||savedLayout.view==='compact'?savedLayout.view:'compact')
 const [page,setPage]=useState(Number.isSafeInteger(savedLayout.page)?Math.max(1,savedLayout.page):1)
 const [pins,setPins]=useState<string[]>(readPins)
 const [onlyStars,starredOnly]=useState(savedLayout.onlyStars===true)
 const [activity,setActivity]=useState(readActivity)

 const root=useRef<HTMLElement>(null)
 const input=useRef<HTMLInputElement>(null)
 useEffect(()=>{
  const node=root.current
  if(!node)return
  const update=()=>{
   const width=node.clientWidth-20
   setColumns(width>=1000?4:width>=780?3:width>=530?2:1)
  }
  update()
  const observer=new ResizeObserver(update)
  observer.observe(node)
  window.addEventListener('resize',update)
  return ()=>{observer.disconnect();window.removeEventListener('resize',update)}
 },[])
 useEffect(()=>{
  const focusSearch=()=>{
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||!!document.querySelector('.reduce-motion')
   if(location.hash!=='#directory')return
   input.current?.focus({preventScroll:true})
   document.getElementById('directory')?.scrollIntoView({block:'start',behavior:reduced||window.scrollY<innerHeight?'instant':'smooth'})
  }
  const frame=requestAnimationFrame(focusSearch)
  window.addEventListener('hashchange',focusSearch)
  window.addEventListener('nexus:search',focusSearch)
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener('hashchange',focusSearch);window.removeEventListener('nexus:search',focusSearch)}
 },[])
 const voice=commands.some(c=>c.id==='voice')
 const full=document.fullscreenEnabled&&typeof document.documentElement.requestFullscreen==='function'
 const caps=useMemo(()=>capabilities(w.settings.object,voice,full,webgl,w.canRecord,w.available,w.projects.length),
  [w.settings.object,voice,full,webgl,w.canRecord,w.available,w.projects.length])
 const tools=useMemo(()=>{
  const visible=(item:Feature)=>(!item.requires||caps[item.requires])&&
    (item.id!=='opened'||w.projects.some(p=>w.profile.opened.includes(p.name)))&&
    (item.id!=='gallery-favorites'||w.projects.some(p=>p.favorite))
  return homeCards.filter(visible).map(item=>({
    item,links:(children.get(item.id)??[]).filter(visible)
  }))
 },[caps,w.projects,w.profile.opened])
 const available=useMemo(()=>tools.map(({item,links})=>{
  const favorite='object' in item.target?w.profile.favorites.includes(item.target.object):activity.stars.includes(item.id)
  return {item,links,favorite,available:true} satisfies Entry
 }),[tools,activity.stars,w.profile.favorites])
 const visible=useMemo(()=>{
  const term=normalize(query)
  const result=available.filter(({item,links,favorite})=>
   (!onlyStars||favorite)&&belongs(item,filter)&&
   (!term||matches(item,term)||links.some(link=>matches(link,term)))
  ).map(card=>({...card,matchId:term?card.links.find(link=>normalize(link.title)===term)?.id:undefined}))
  if(term){
   const rank=(item:Feature)=>normalize(item.title)===term?0:normalize(item.title).includes(term)?1:2
   result.sort((a,b)=>rank(a.item)-rank(b.item))
  }
  return result
 },[available,filter,query,onlyStars])
 const tabs=useMemo(()=>categoryTabs.map(([id,label])=>({
  id,label,count:available.filter(a=>belongs(a.item,id)).length
 })).filter(t=>t.count>0||t.id===filter),[available,filter])
 const pageSize=allPages?Math.max(1,visible.length):viewMode==='list'?8:columns===1?6:columns===2?8:12
 const pageCount=Math.max(1,Math.ceil(visible.length/pageSize))
 const safePage=Math.min(page,pageCount)
 function turnPage(next:number){
  setPage(next)
  requestAnimationFrame(()=>root.current?.querySelector<HTMLButtonElement>('.fd-main')?.focus())
 }
 const paged=visible.slice((safePage-1)*pageSize,safePage*pageSize)
 useEffect(()=>{
  try{sessionStorage.setItem(directoryStorage,JSON.stringify({query,filter,view:viewMode,page:safePage,onlyStars,allPages}))}catch{/* optional layout state */}
 },[query,filter,viewMode,safePage,onlyStars,allPages])
 function write(next:Activity){
  setActivity(next)
  try{localStorage.setItem(storage,JSON.stringify(next))}catch{w.notify('Activity is available for this visit only.')}
 }
 function remember(id?:string){
  const term=query.trim()
  write({...activity,used:id?[id,...activity.used].slice(0,32):activity.used,
   searches:term?[term,...activity.searches.filter(s=>s!==term)].slice(0,6):activity.searches})
 }
 function handleAction(e:MouseEvent<HTMLElement>){
  const button=(e.target as Element).closest<HTMLButtonElement>('[data-launch],[data-star]')
  if(!button)return
  const {launch:id,star,action}=button.dataset
  const item=byId.get(id??star??'')
  if(!item)return
  if(star){
   if('object' in item.target){
    const {object}=item.target, list=w.profile.favorites
    w.personal({favorites:list.includes(object)?list.filter(v=>v!==object):[object,...list]})
   }else{
    const list=activity.stars
    write({...activity,stars:list.includes(star)?list.filter(v=>v!==star):[star,...list]})
   }
   return
  }
  remember(item.id)
  launch(item,props,action as ObjectAction|undefined)
 }
 function reset(){
   search('');select('all');starredOnly(false);setPage(1)
  input.current?.focus({preventScroll:true})
 }
 function jump(section:Filter){
   select(section);setPage(1)
 }
 function keys(e:KeyboardEvent<HTMLElement>){
  const target=e.target as HTMLElement
  if(e.key==='Escape'&&target.tagName!=='SELECT'){e.preventDefault();reset();return}
  if(target===input.current&&e.key==='Enter'){
   e.preventDefault()
   if(visible.length){
    remember()
    const match=root.current?.querySelector<HTMLButtonElement>('[data-match]')
    const first=root.current?.querySelector<HTMLButtonElement>('.fd-main')
    if(match)match.focus()
    else first?.focus()
   }
   return
  }
  if(!['ArrowUp','ArrowDown'].includes(e.key)||!(target===input.current||target.matches('.fd-main,[data-match]')))return
  const list=Array.from(root.current?.querySelectorAll<HTMLButtonElement>('.fd-main')??[])
  if(!list.length)return
  e.preventDefault()
  const main=target.closest('.fd-card')?.querySelector<HTMLButtonElement>('.fd-main')
  const idx=main?list.indexOf(main):-1
  if(idx===0&&e.key==='ArrowUp')return input.current?.focus()
  const next=idx<0?(e.key==='ArrowUp'?list.length-1:0):Math.min(list.length-1,idx+(e.key==='ArrowUp'?-1:1))
  list[next].focus()
 }
 const recent=Array.from(new Set(activity.used)).flatMap(id=>{
  const item=byId.get(id)
  return item&&available.some(a=>a.item.id===id)?[item]:[]
 })
 const frequent=recent.filter(item=>activity.used.filter(id=>id===item.id).length>=2).slice(0,3)
 const favorites=available.filter(a=>a.favorite).map(a=>a.item)
 const opened=w.profile.opened.flatMap(name=>w.projects.filter(p=>p.name===name)).slice(0,4)
 const shortcuts=(title:string,items:Feature[])=>items.length>0&&<div className="fd-actions"><span>{title}</span>{items.map(item=><button key={item.id} data-launch={item.id}>{item.title}</button>)}</div>
 const searches=activity.searches.filter(term=>available.some(({item,links})=>matches(item,term)||links.some(link=>matches(link,term))))
 const past=recent.length+opened.length+searches.length>0
 const togglePin=useCallback((id:string)=>{
 const next=pins.includes(id)?pins.filter(value=>value!==id):[id,...pins].slice(0,10)
 setPins(next)
 try{localStorage.setItem('nexus.pins.v1',JSON.stringify(next))}catch{/* optional pin state */}
 },[pins])
 const pinned=pins.flatMap(id=>available.filter(entry=>entry.item.id===id).map(entry=>entry.item)).slice(0,10)
 return <section className="fd" data-reflection={w.profile.motion.reflections} aria-label="Feature directory" ref={root} onClick={handleAction} onKeyDown={keys}>
  <header className="section-heading" data-category="all">
   <div><div className="eyebrow"><span className="eyebrow-line"/> FEATURE DIRECTORY</div>
    <h2>Find your <span className="gradient-text">next tool</span>.</h2></div>
   <p>Choose a world, shape a scene or pick up where you left off.</p>
  </header>
  <div className="fd-search" role="search">
   <div className="fd-input LiquidGlassInput"><Search size={18}/>
    <input ref={input} type="search" placeholder="Search tools, objects and environments" aria-label="Search features" maxLength={80} value={query} onChange={e=>{search(e.target.value);setPage(1)}}/>
    {query&&<button aria-label="Clear search" onClick={()=>{search('');setPage(1);input.current?.focus()}}><X size={16}/></button>}
   </div>
   <button aria-pressed={onlyStars} onClick={()=>{starredOnly(v=>!v);setPage(1)}}><Star size={14}/> Favorites</button>
  </div>
  {query.trim()&&<div className="fd-actions fd-suggest">
    {visible.slice(0,3).map(({item})=>{
    return <button key={item.id} data-launch={item.id}>{item.title}</button>
   })}
  </div>}
  <nav aria-label="Feature categories" className="fd-category-tabs">
   {tabs.map(({id,label,count})=><button type="button" aria-pressed={filter===id} key={id}
     onClick={()=>{starredOnly(false);jump(id)}}>{label}<span>{count}</span></button>)}
  </nav>
  {filter==='create'&&<p>Local scene commands · English and Hinglish</p>}
  <div className="fd-toolbar">
   <div className="fd-result" role="status">{visible.length} of {available.length} features{(onlyStars||filter!=='all'||query)&&<button onClick={reset}>Clear filters</button>}</div>
   <div className="fd-view-modes" aria-label="Display mode" role="group">
    <button className="fd-all" aria-pressed={allPages} onClick={()=>{showAll(!allPages);setPage(1)}}>{allPages?'Use pages':'View all'}</button>
    <button type="button" title="Compact grid" aria-label="Compact grid" aria-pressed={viewMode==='compact'} onClick={()=>{setViewMode('compact');setPage(1)}}><Grid2X2 size={15}/></button>
    <button type="button" title="Detailed grid" aria-label="Detailed grid" aria-pressed={viewMode==='detailed'} onClick={()=>{setViewMode('detailed');setPage(1)}}><LayoutGrid size={15}/></button>
    <button type="button" title="List view" aria-label="List view" aria-pressed={viewMode==='list'} onClick={()=>{setViewMode('list');setPage(1)}}><List size={16}/></button>
   </div>
  </div>
  <aside className="fd-pin-dock LiquidGlassDock" aria-label="Pinned tools">
   <span className="fd-pin-label">QUICK ACCESS</span>
   {(pinned.length?pinned:['explore','studio','create','animation','gallery','performance','motion-options'].flatMap(id=>available.filter(a=>a.item.id===id).map(a=>a.item))).map(item=>
    <button type="button" key={item.id} data-launch={item.id} title={item.title}
     aria-label={item.title}><item.icon size={15}/>{item.title}</button>)}
   {pins.length>0&&<button title="Restore default shortcuts" aria-label="Restore default shortcuts" onClick={()=>{
     setPins([])
     try{localStorage.removeItem('nexus.pins.v1')}catch{w.notify('Reset for this visit only.')}
   }}><RotateCcw size={15}/></button>}
  </aside>
  {!onlyStars&&filter==='all'&&!query&&(past||favorites.length>0)&&<aside className="fd-quick LiquidGlassPanel" aria-label="Quick access">
   <div className="fd-title"><h3>Quick access</h3>{past&&<button onClick={()=>{
    if(!confirm('Clear recent directory searches, tool activity and the recently opened project list? Saved projects and favorites will stay.'))return
    write({...activity,used:[],searches:[]});w.personal({opened:[]})
   }}>Clear activity</button>}</div>
   {shortcuts('Favorites',favorites.slice(0,6))}
   {shortcuts('Recent tools',recent.filter(i=>!frequent.includes(i)).slice(0,5))}
   {shortcuts('Used often',frequent)}
   {opened.length>0&&<div className="fd-actions"><span>Continue creating</span>{opened.map(p=><button key={p.name} onClick={()=>w.open(p)}>{p.name}</button>)}</div>}
   {searches.length>0&&<div className="fd-actions"><span>Recent searches</span>{searches.map(q=><button key={q} onClick={()=>{search(q);setPage(1);input.current?.focus()}}>{q}</button>)}</div>}
  </aside>}
  {!visible.length&&<div className="fd-empty"><h3>{onlyStars&&!favorites.length?'No favorites yet.':'No matching tools.'}</h3><p>{onlyStars?'Select the star on a card to keep it here.':'Try “sphere”, “glass” or “3D banana”.'}</p><button onClick={reset}>View all features</button></div>}
  {paged.length>0&&<div key={filter} style={{gridTemplateColumns:'repeat('+(viewMode==='list'?1:columns)+',minmax(0,1fr))'}} className={'fd-grid fd-view-'+viewMode+(allPages?' fd-unpaged':'')} role="region" aria-label="Feature results">
   {paged.map(({item,links,favorite,matchId})=>
    <Card key={item.id} item={item} starred={favorite} fullscreen={full} links={links}
      pinned={pins.includes(item.id)} onPin={togglePin}
      matchId={matchId} theme={item.id==='themes'?w.preferences.theme:undefined}/>)}
  </div>}
  {visible.length>pageSize&&<nav className="fd-pagination" aria-label="Feature pages">
   <button type="button" aria-label="Previous page" disabled={safePage===1} onClick={()=>turnPage(safePage-1)}><ArrowLeft size={14}/> Previous</button>
   {Array.from({length:pageCount},(_,index)=>index+1).filter(number=>number===1||number===pageCount||Math.abs(number-safePage)<=1).map((number,index,shown)=>
    <span key={number}>{index>0&&number-shown[index-1]>1&&<i>…</i>}<button type="button" aria-current={number===safePage?'page':undefined} onClick={()=>turnPage(number)}>{number}</button></span>)}
   <button type="button" aria-label="Next page" disabled={safePage===pageCount} onClick={()=>turnPage(safePage+1)}>Next <ArrowRight size={14}/></button>
  </nav>}
  <button className="fd-top" onClick={()=>{document.querySelector<HTMLElement>('.brand')?.focus({preventScroll:true});window.scrollTo({top:0,behavior:w.reduced?'instant':'smooth'})}}><ArrowUp size={14}/>Back to top</button>
 </section>
}
