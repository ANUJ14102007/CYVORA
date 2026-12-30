import Studio from "../kit/Studio"
import {initialFilter} from '../utils/entry'
import {useState,useEffect} from 'react'
import {decode,download,type Project,type Workspace} from '../hooks/useWorkspace'
import {category} from '../utils/catalog'
import {themeList,sceneObjectLabel} from '../utils/preferences'
import {Thumb} from './Thumb'
import {go} from '../utils/routes'
import {loadPreview} from '../utils/thumbnails'

function Picture({item}:{item:Project}){
 const [image,set]=useState(item.image)
 useEffect(()=>{
   if(!item.previewId||item.image)return
   let active=true
   loadPreview(item.previewId).then(data=>{if(active)set(data)}).catch(()=>{})
   return ()=>{active=false}
 },[item.previewId,item.image])
 return image?<img loading="lazy" src={image} alt=""/>:<Thumb id={item.settings.object} color={item.settings.color}/>
}
export default function Collection({w}:{w:Workspace}){
 const {projects,personal,profile}=w
 const [query,search]=useState(''),[sort,order]=useState('Modified'),[filter,select]=useState(()=>initialFilter(w.route))
 useEffect(()=>{
  if(w.route!=='gallery')return
  function resetFilter(event:Event){
   const entry=(event as CustomEvent<import('../utils/entry').PageEntry>).detail
   if(entry.page==='gallery'){search('');select(entry.filter??'All')}
  }
  window.addEventListener('nexus:entry',resetFilter)
  return ()=>window.removeEventListener('nexus:entry',resetFilter)
 },[w.route])
 const update=(p:Project,changes:Partial<Project>)=>w.store(projects.map(v=>v===p?{...v,...changes,updated:Date.now()}:v))
 async function upload(file?:File){
  if(!file)return
  try{
   if(file.size>250000)throw Error()
   const item=decode({...JSON.parse(await file.text()),previewId:undefined})
   if(w.store([item,...projects]))w.notify('Imported '+item.name)
  }catch{w.notify('Select a valid CYVORA gallery export under 250 KB')}
 }
 const result=projects.filter(p=>(filter==='All'||(filter==='Favorites'&&p.favorite)||category(p.settings.object)===filter)&&(p.name+' '+sceneObjectLabel(p.settings.object)).toLowerCase().includes(query.toLowerCase()))
 result.sort((a,b)=>sort==='Name'?a.name.localeCompare(b.name):sort==='Created'?(b.created??0)-(a.created??0):(b.updated??0)-(a.updated??0))
 async function exportItem(item:Project,jpeg=false){
  const image=item.image??(item.previewId?await loadPreview(item.previewId).catch(()=>undefined):undefined)
  if(jpeg){
   if(!image)return w.notify('No preview available. Open in Studio to capture a PNG.')
   const link=document.createElement('a');link.download=item.name+'.jpg';link.href=image;link.click()
  }else download({...item,previewId:undefined,image},item.name+'.json')
 }
 const tiles=(list:Project[])=><div className="tiles">{list.map(p=><article key={p.name}>
 <button className="tile" style={{width:'100%'}} onClick={()=>w.open(p)}><Picture item={p}/><strong>{p.name}</strong></button>
 <small>{category(p.settings.object)} / {p.settings.object}</small>
 {w.route==='gallery'&&<>
 <small>Created {p.created?new Date(p.created).toLocaleDateString():'unknown'}<br/>Edited {p.updated?new Date(p.updated).toLocaleDateString():'unknown'}</small>
 <div className="row"><button onClick={()=>w.open(p)}>Open in Studio</button><button aria-pressed={!!p.favorite} onClick={()=>update(p,{favorite:!p.favorite})}>Favorite</button></div>
 <details data-entry="manage"><summary>Manage</summary><div className="row">
 <button data-entry="rename-project" onClick={()=>{const name=prompt('Rename',p.name)?.trim().slice(0,60);if(name)update(p,{name})}}>Rename</button>
 <button data-entry="duplicate-project" onClick={()=>{const name=prompt('Duplicate as',p.name+' copy')?.trim().slice(0,60);if(name)w.store([{...p,name,created:Date.now(),updated:Date.now()},...projects])}}>Duplicate</button>
 <button data-entry="export-project" onClick={()=>exportItem(p)}>Export JSON</button>
 {(p.image||p.previewId)&&<button onClick={()=>exportItem(p,true)}>Preview JPG</button>}
 <button onClick={()=>{if(confirm('Delete '+p.name+' from this browser?'))w.store(projects.filter(item=>item!==p))}}>Delete</button></div></details></>}
 </article>)}</div>
 if(w.route==='home')return <section className="v4 wide"><h2>Featured visualizations</h2>
 <div className="tiles">{(['galaxy','mobius','reactor','planet'] as const).map(id=><button key={id} className="tile" onClick={()=>{w.patch({object:id});go('explore')}}><Thumb id={id}/>{sceneObjectLabel(id)}</button>)}</div>
 {projects.length>0&&<><h2>Recently saved</h2>{tiles(result.slice(0,4))}</>}</section>
 return <div className="v4 wide"><small>LOCAL / THIS BROWSER ONLY</small>
 {w.route==='profile'?<>
 <h1>{profile.avatar} {profile.name||'Creator'}</h1><p>{projects.length} saved scenes · {profile.favorites.length} favorite objects</p>
 <label>Display name<input maxLength={40} value={profile.name} onChange={e=>personal({name:e.target.value})}/></label>
 <div className="row">{['◈','◉','✧','⌬','◒'].map(v=><button key={v} aria-pressed={profile.avatar===v} onClick={()=>personal({avatar:v})}>{v}</button>)}</div>
 <label>Biography<textarea maxLength={240} value={profile.bio} onChange={e=>personal({bio:e.target.value})}/></label>
 <label>Favorite theme<select value={profile.favoriteTheme} onChange={e=>personal({favoriteTheme:e.target.value})}>{[...themeList,...w.preferences.customThemes].map(t=><option value={t.id} key={t.id}>{t.name}</option>)}</select></label>
 <div className="row"><button data-entry="personal-export" onClick={()=>download({profile,projects,preferences:w.preferences,timeline:localStorage.getItem('nexus.timeline.v1')},'cyvora-creator.json')}>Export my data</button><a href="#/settings">Preferences</a></div>
 <h2 data-entry="favorites">Favorite objects</h2><div className="row">{profile.favorites.map(id=><button key={id} onClick={()=>{w.patch({object:id});go('studio')}}>{sceneObjectLabel(id)}</button>)}</div>
 <h2 data-entry="opened">Recently opened</h2>{tiles(profile.opened.flatMap(name=>projects.filter(p=>p.name===name)))}
 </>:<>
 <h1>Gallery</h1><Studio/><p>{w.available?projects.length+' / 48 local projects. Open a scene in Studio to render a full PNG.':'Library unavailable. Existing data has been preserved.'}</p>
 <div className="tiles"><label data-entry="projects">Search<input type="search" value={query} onChange={e=>search(e.target.value)}/></label>
 <label>Filter<select value={filter} onChange={e=>select(e.target.value)}>{['All','Space','Science','Geometry','Favorites'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label>Sort<select value={sort} onChange={e=>order(e.target.value)}>{['Modified','Created','Name'].map(v=><option key={v}>{v}</option>)}</select></label>
 <label data-entry="import">Import scene<input type="file" accept=".json" onChange={e=>{void upload(e.target.files?.[0]);e.target.value=''}}/></label></div>
 {profile.opened.length>0&&<details><summary>Recently opened</summary>{tiles(profile.opened.flatMap(name=>projects.filter(p=>p.name===name)))}</details>}
 {result.length?tiles(result):<a href="#/studio">No matches. Create a scene in Studio →</a>}</>}</div>
}
