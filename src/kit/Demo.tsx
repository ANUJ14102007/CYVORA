import {useEffect,useState,useRef} from 'react'
import {applyFinish,finishes} from './finish'
const effects=['aurora-hero','wave-grid-background','fluid-morph-bg','twisting-ribbon','animated-rays','perspective-grid','light-lines','liquid-ocean']
const words=['Discover','Create','Protect','Explore','Connect']
function Player(){
 const [url,set]=useState('')
 useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url])
 return <label>Play a local audio file<input type="file" accept="audio/*" onChange={e=>{const file=e.target.files?.[0];if(file)set(URL.createObjectURL(file))}}/>{url&&<audio controls src={url}/>}</label>
}
export default function Demo({name,finish}:{name:string;finish:(i:number)=>void}){
 const [step,next]=useState(0)
 const [value,write]=useState('')
 const dialog=useRef<HTMLDialogElement>(null)
 const i=effects.indexOf(name)
 const tick=()=>next(n=>n+1)
 const word=words[step%5]
 const search=<><input type="search" placeholder="Find a workspace" value={value} onChange={e=>write(e.target.value)}/>{['Home','Studio','Settings','Security','Gallery'].filter(k=>k.toLowerCase().includes(value.toLowerCase())).map(k=><a key={k} href={'#/'+k.toLowerCase()}>{k}</a>)}</>
 if(name==='liquid-metal')return null
 function content(){
 if(i>=0)return <button onClick={()=>{applyFinish(i);finish(i)}}><span data-swatch={i}/>Apply {finishes[i]}</button>
 if(name==='music-player')return <Player/>
 if(name.includes('keyboard'))return <><input aria-label="Keyboard demo" value={value} onChange={e=>write(e.target.value)}/><div>{'QWERTYUIOPASDFGHJKLZXCVBNM'.split('').map(k=><button key={k} aria-pressed={value.endsWith(k)} onClick={()=>write(value+k)}>{k}</button>)}<button onClick={()=>write(value.slice(0,-1))}>⌫</button></div></>
 if(name==='share-sheet')return <button onClick={async()=>{try{if(navigator.share)await navigator.share({url:location.href});else await navigator.clipboard.writeText(location.href);write('Shared or copied')}catch{write('Sharing cancelled or unavailable')}}}>{value||'Share gallery'}</button>
 if(name==='faq-accordion')return ['Where are my scenes?','How do I change the lighting?','Does the library upload files?'].map((k,n)=><details key={k}><summary>{k}</summary>{['Saved scenes appear below this library.','Use the finish selector above or open Studio.','Audio previews use a local object URL.'][n]}</details>)
 if(name==='search-modal')return <><button onClick={()=>dialog.current?.showModal()}>Search workspaces</button><dialog ref={dialog}>{search}<button onClick={()=>dialog.current?.close()}>Close</button></dialog></>
 if(name.includes('search'))return search
 if(/navbar|nav$|dock|footer|link/.test(name))return <nav>{['Home','Studio','Security'].map(k=><a key={k} href={'#/'+k.toLowerCase()}>{k}</a>)}</nav>
 if(name==='model-viewer')return <a href="#/explore">Open interactive 3D viewer ↗</a>
 if(/trail|particles|scatter|ripple$/.test(name))return <div className="kit-trail" onPointerMove={e=>{
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const box=e.currentTarget.getBoundingClientRect()
 const el=document.createElement('i')
 if(e.currentTarget.childElementCount>=24)e.currentTarget.firstChild?.remove()
 e.currentTarget.append(el)
 el.style.left=e.clientX-box.left+'px';el.style.top=e.clientY-box.top+'px'
 el.animate([{transform:'scale(1)'},{transform:'translateY(-30px) scale(.2)',opacity:0}],{duration:600}).onfinish=()=>el.remove()
 }}>Move your pointer</div>
 if(name==='solar-system')return <button className="kit-orbit" aria-label="Pause or resume orbit" aria-pressed={!!(step%2)} onClick={tick}><i/></button>
 if(/text|number|counter|loader|marquee/.test(name))return <button onClick={tick}><strong key={step}>{/number|counter/.test(name)?step*125:word}</strong> ↻</button>
 if(/button|tooltip|reveal$/.test(name))return <button className="kit-click" onClick={tick} title="Click to change state"><strong key={step}>{step%2?'✓ Ready':name.startsWith('generate')?'Generate':'Try me'}</strong></button>
 if(/grid|pricing|bento|collage/.test(name))return <div className="kit-bento">{words.slice(0,4).map((k,n)=><button key={k} aria-pressed={step===n} onClick={()=>next(n)}>{k}{step===n&&<span data-swatch={n}/>}</button>)}</div>
 return <div className="kit-deck"><button aria-label="Previous slide" onClick={()=>next(n=>(n+4)%5)}>‹</button><button key={step} onClick={tick}><span data-swatch={step%5}/>{word} · {step%5+1}/5</button><button aria-label="Next slide" onClick={tick}>›</button></div>
 }
 return <div className="kit-demo" data-demo={name}><small>CYVORA interaction sample</small>{content()}</div>
}
