import {useEffect,useState,lazy,Suspense} from 'react'
import {ENVIRONMENTS,SCENE_OBJECTS,type SceneObject} from '../types'
import {go} from '../utils/routes'
import {sceneObjectLabel} from '../utils/preferences'
import type {Workspace} from '../hooks/useWorkspace'
import {category} from '../utils/catalog'
import {Thumb} from './Thumb'

import ExploreTools from './ExploreTools'
import {worldPreset,worldInfo} from '../utils/worlds'
const MotionInput=lazy(()=>import('./MotionInput'))
import {initialFilter,type PageEntry} from '../utils/entry'
export default function Discovery({w}:{w:Workspace}){
 const {settings:s,patch,route,profile,personal}=w
 const [query,search]=useState('')
 const [filter,select]=useState(()=>initialFilter(route))
 useEffect(()=>{
  function showFilter(event:Event){
   const entry=(event as CustomEvent<PageEntry>).detail
   if(entry?.page!==route||entry.panel!=='object-search')return
   search('');select(entry.filter??'All')
  }
  window.addEventListener('nexus:entry',showFilter)
  return ()=>window.removeEventListener('nexus:entry',showFilter)
 },[route])
 const {tour,setTour:play}=w
 const [seconds,duration]=useState(10)
 const experience=route==='experience'
 const step=(by:number)=>patch({object:SCENE_OBJECTS[(SCENE_OBJECTS.indexOf(s.object)+by+SCENE_OBJECTS.length)%SCENE_OBJECTS.length]})
 useEffect(()=>{
  if(!experience||!tour||!w.active||w.reduced)return
  const timer=setTimeout(()=>patch({object:SCENE_OBJECTS[(SCENE_OBJECTS.indexOf(s.object)+1)%SCENE_OBJECTS.length],environment:ENVIRONMENTS[(ENVIRONMENTS.indexOf(s.environment)+1)%ENVIRONMENTS.length]}),seconds*1000)
  return ()=>clearTimeout(timer)
 },[experience,tour,seconds,w.active,w.reduced,patch,s.object,s.environment])
 function favorite(id:SceneObject){personal({favorites:profile.favorites.includes(id)?profile.favorites.filter(v=>v!==id):[id,...profile.favorites]})}
 const candidates=filter==='Recent'?profile.recent:SCENE_OBJECTS.filter(id=>filter==='All'||filter===category(id)||(filter==='Favorites'&&profile.favorites.includes(id)))
 const list=candidates.filter(id=>sceneObjectLabel(id).toLowerCase().includes(query.trim().toLowerCase()))
 return <aside className="v4 shelf">
 <small>{experience?'GUIDED FLIGHT':'OBJECT INDEX'} / {s.environment}</small>
 <h1>{experience?sceneObjectLabel(s.object):route==='studio'?'Library':'Explore'}</h1>
 <label data-entry="environment">Environment<select value={s.environment} onChange={e=>patch(worldPreset(ENVIRONMENTS[e.target.selectedIndex]))}>{ENVIRONMENTS.map(v=><option key={v}>{v}</option>)}</select></label>
 {route==='explore'&&<ExploreTools w={w}/>}
 <p>{worldInfo(ENVIRONMENTS.indexOf(s.environment))}</p>
 <div data-entry="steps" className="row"><button onClick={()=>step(-1)}>← Prev</button><button onClick={()=>step(1)}>Next →</button></div>
 {route!=='studio'&&<><label data-entry="zoom">Camera zoom<input type="range" min="3.2" max="8" step=".05" value={s.cameraZoom} onChange={e=>patch({cameraZoom:+e.target.value})}/></label>
 <div className="row"><button onClick={w.resetCamera}>Reset camera</button><button onClick={w.focus}>Hide UI</button><button onClick={()=>go('studio')}>Open in Studio</button></div></>}
 {experience?<><label data-entry="paths">Camera path<select value={w.path} onChange={e=>w.setPath(e.target.value)}>{['Free','Orbit','Flyby','Track'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label data-entry="tour">Seconds per stop · {seconds}<input type="range" min="3" max="60" value={seconds} onChange={e=>duration(+e.target.value)}/></label>
 <div className="row"><button disabled={w.reduced} onClick={()=>{play(!tour);w.setPath(tour?'Free':'Flyby')}}>{tour?'End':'Start'} tour</button><button onClick={w.pause}>{w.paused?'Resume':'Pause'}</button>
 <button onClick={w.ambient}>Ambient sound {w.ambientOn?'on':'off'}</button><button onClick={()=>go(w.previous)}>Return</button></div>
 <Suspense fallback={null}><MotionInput w={w}/></Suspense>
 {w.reduced&&<p>Turn off reduced motion to run a tour.</p>}</>:<>
 <input data-entry="object-search" type="search" placeholder="Find an object" aria-label="Search objects" value={query} onChange={e=>search(e.target.value)}/>
 <label>Category<select value={filter} onChange={e=>select(e.target.value)}>{['All','Space','Science','Geometry','Favorites','Recent'].map(v=><option key={v}>{v}</option>)}</select></label>
 <div className="tiles">{list.map(id=><div key={id}><button style={{width:'100%'}} className="tile" aria-pressed={s.object===id} onClick={()=>patch({object:id})}><Thumb id={id}/>{sceneObjectLabel(id)}</button><button aria-label={'Favorite '+id} aria-pressed={profile.favorites.includes(id)} onClick={()=>favorite(id)}>☆</button></div>)}</div>
 {!list.length&&<p>No objects here yet.</p>}</>}
 </aside>
}
