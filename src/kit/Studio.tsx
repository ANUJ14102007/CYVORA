import Preview from './Preview'
import Demo from './Demo'
import {lazy,Suspense,useEffect,useState} from 'react'
import registry from './list.json'
import templates from './templates.json'
import {applyFinish,finishes} from './finish'
import {go} from '../utils/routes'
import MetalAction from '../views/MetalAction'
const Icons=lazy(()=>import('./IconSheet'))
const all=Object.entries(registry).map(([k,v])=>[k,v==='Registry'&&/\d$/.test(k)?'Blocks':v])
const label=(n:string)=>n.replaceAll('-',' ')
type Item={files:{path:string;content:string}[];dependencies?:string[];name?:string}
function Source({name,category,finish}:{name:string;category:string;finish:(i:number)=>void}){
 const [data,put]=useState<Item>()

 const [message,say]=useState('')
 const path='/ui-kit/'+name+'.json'
 const url='https://www.vengenceui.com/components/'+(name==='animated-button'?'my-animated-button':name)
 useEffect(()=>{
 const ctrl=new AbortController()
 fetch(path,{signal:ctrl.signal}).then(r=>r.json()).then(put).catch(()=>{if(!ctrl.signal.aborted)say('Source unavailable. Reconnect and retry.')})
 return ()=>ctrl.abort()
 },[path])
 async function copy(value:string){
 try{await navigator.clipboard.writeText(value);say('Copied')}catch{say('Copy unavailable. Select the code below.')}
 }
 return <article className="kit-source">
 <h3>{label(name)}</h3>
 {(category==='Components'||category==='Blocks')&&<Preview key={name} name={name}/>}
 {category==='Components'&&name!=='liquid-metal'&&<details><summary>Quick interaction</summary><Demo name={name} finish={finish}/></details>}
 {name==='liquid-metal'&&<form onSubmit={e=>{e.preventDefault();go('ai-hub')}}><MetalAction busy={false} disabled={false}>Open AI Hub</MetalAction></form>}
 <div className="row">
 {category==='Components'&&<><a href={url} target="_blank" rel="noreferrer">Documentation ↗</a></>}
 <a download href={path}>Download JSON</a>
 {data?.name&&<button onClick={()=>copy('npx shadcn@latest add https://raw.githubusercontent.com/Ashutoshx11/VengeanceUI/main/public/r/'+name+'.json')}>Copy install command</button>}
 <button onClick={()=>{try{sessionStorage.setItem('kitPrompt','Design a CYVORA scene inspired by '+label(name)+'. Suggest a palette, lighting and subtle motion.');go('ai-hub')}catch{say('Session storage unavailable')}}}>Draft AI prompt</button>
 </div>
 <small role="status">{message}</small>
 <p>{data?.dependencies?.join(' · ')}</p>
 {data?.files.map((f,i)=><details key={i}><summary>{f.path}</summary><button onClick={()=>copy(f.content)}>Copy code</button><pre>{f.content}</pre></details>)}
 </article>
}
export default function Studio(){
 const [group,change]=useState('Components')
 const [q,search]=useState('')
 const [chosen,select]=useState('liquid-metal')
 const [finish,setFinish]=useState(Number(document.documentElement.dataset.finishKit))
 const list=all.filter(([k,g])=>g===group&&label(k).includes(label(q.toLowerCase().trim())))
 const name=list.find(([n])=>n===chosen)?.[0]||list[0]?.[0]
 return <section className="kit">
 <small>CYVORA / DESIGN STUDIO</small><h2>Surface & motion</h2>
 <div className="kit-finishes">{finishes.map((v,i)=><button key={v} aria-pressed={finish===i} onClick={()=>{applyFinish(i);setFinish(i)}}><span data-swatch={i}/>{v}</button>)}</div>
 <div className="row">{['Components','Icons','Blocks','Registry','Templates'].map(g=><button key={g} aria-pressed={group===g} onClick={()=>{change(g);search('')}}>{g} {g==='Templates'?templates.length:all.filter(([,v])=>g===v).length}</button>)}</div>
 {group==='Templates'?templates.map(t=><article key={t.title}><h3>{t.title}</h3><a href={t.live} target="_blank" rel="noreferrer">Live template ↗</a> · <a href={t.source} target="_blank" rel="noreferrer">GitHub ↗</a></article>):<>
 <input type="search" placeholder={'Search '+group.toLowerCase()} aria-label="Search design library" value={q} onChange={e=>search(e.target.value)}/>
 {name?<div className="kit-layout"><div className="kit-list">{group==='Icons'?<Suspense fallback="Loading icons…"><Icons names={list.map(([k])=>k)} choose={select} current={name}/></Suspense>:list.map(([k])=><button key={k} aria-pressed={name===k} onClick={()=>select(k)}>{label(k)}</button>)}</div>
 <Source finish={setFinish} key={name} name={name} category={group}/></div>:<p>No matches</p>}</>}
 <details><summary>Documentation & resources</summary><p>Select a component to try the CYVORA sample. Run live preview loads the component inside CYVORA. Documentation opens the original site. Download JSON for source files. Review dependencies and the license before installing in your own project.</p><div className="row">{['docs','docs/cli','blocks','showcase','changelog','releases','status','blog','sponsors','about','contact','privacy','terms'].map(k=><a key={k} target="_blank" rel="noreferrer" href={'https://www.vengenceui.com/'+k}>{k} ↗</a>)}</div></details>
 <small>Vengeance UI · Ashutoshx7 · <a href="/ui-kit/LICENSE.txt">Licenses</a></small>
 </section>
}
