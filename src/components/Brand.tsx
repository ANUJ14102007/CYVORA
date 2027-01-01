import {useEffect,useRef,useSyncExternalStore} from 'react'
import {brand,destinations,products,type Product} from '../utils/branding'
import type {Route} from '../utils/routes'

export function CreatorAttribution(){
  return <span className="cv-credit">Powered by <b>{brand.creator}</b></span>
}
export function CyvoraLogo(){
  return <><img src="/cyvora.svg" alt="" width="36" height="36"/>
    <span className="cv-word">{brand.name}<CreatorAttribution/></span></>
}

const paths:Partial<Record<Product,string>>={
  Intelligence:'M12 3 4 8v8l8 5 8-5V8ZM4 8l8 4 8-4M12 3v18M4 16l8-4 8 4',
  Sentinel:'M12 2 3 6q0 12 9 16 9-4 9-16ZM7 8l5 4 5-4M12 12v5',
  Nexus:'M3 4h18v13H10l-6 4V4M8 10h8',
  Atlas:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  Pulse:'M1 12h5l3-9 5 18 3-12 2 3h4',
  Intel:'M3 4h8l2 2 2-2h6v15h-7l-2 2-2-2H3ZM12 7v13M6 9h3M15 9h3M6 13h3M15 13h3',
  Academy:'M2 9l10-6 10 6-10 6ZM6 12v5q6 6 12 0v-5M22 9v8',
  Shield:'M12 2 3 6q0 12 9 16 9-4 9-16ZM7 12l3 3 7-7',
  Command:'M2 9V3h6M16 3h6v6M2 15v6h6M16 21h6v-6M5 12h14M12 5v14',
  Guard:'M2 5h20v14H2ZM2 5l10 8L22 5',
  Cortex:'M9 4a4 4 0 0 0-6 5 5 5 0 0 0 1 8 4 4 0 0 0 8 1V6a3 3 0 0 0-3-2ZM12 7h5l2-3M12 17h5l2 3M15 12h7M6 9l3 3-3 3',
  Trace:'M5 7l14 10M5 17 19 7M3 5h4v4H3ZM17 15h4v4h-4ZM3 15h4v4H3ZM17 5h4v4h-4Z',
  Verify:'M4 4h16v16H4Zm3 8 4 4 6-8',
  Arena:'M4 4h16v8l-8 9-8-9ZM8 4l4 6 4-6M10 15h4',
  Studio:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10',
  Labs:'M8 2h8M10 2v7L3 20h18L14 9V2M7 14h10',
  Forge:'M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18',
  Vision:'M2 12Q12-4 22 12 12 28 2 12ZM12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10',
  Echo:'M2 10v4M7 6v12M12 2v20M17 6v12M22 10v4',
  Prism:'M12 2 2 19h20ZM12 2v13L2 19M12 15l10 4',
  Vault:'M4 10h16v11H4ZM7 10V7a5 5 0 1 1 10 0v3M12 14v3'
}
export function ProductSymbol({id}:{id:Product}){
  const ref=useRef<SVGSVGElement>(null)
  useEffect(()=>{
    const el=ref.current
    if(!el||!window.IntersectionObserver)return
    const observer=new IntersectionObserver(([entry])=>el.classList.toggle('cv-visible',entry.isIntersecting))
    observer.observe(el)
    return ()=>observer.disconnect()
  },[])
  return <svg ref={ref} data-product={id} className="cv-symbol" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
    <path d={paths[id]??paths.Intelligence}/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/>
  </svg>
}
export function ProductIdentity({id}:{id:Product}){
  return <div className="cv-product" data-product={id}><ProductSymbol id={id}/><div>
    <strong>{brand.name} {id}</strong><span>{products[id][0]}</span><p>{products[id][1]}</p>
  </div></div>
}
const subscribe=(listener:()=>void)=>{
  window.addEventListener('hashchange',listener)
  return ()=>window.removeEventListener('hashchange',listener)
}
const labels:Partial<Record<Route,string>>={'ai-studio':'AI Studio','ai-hub':'AI Hub',security:'Cybersecurity Hub',create:'Scene Creator',animation:'Animation Studio'}
export function WorkspaceIdentity({route,available}:{route:Route;available:boolean}){
  const hash=useSyncExternalStore(subscribe,()=>location.hash)
  const key=route==='security'?hash.slice(2).split('?')[0]:route
  const id=destinations[key]
  const label=labels[route]??route[0].toUpperCase()+route.slice(1)
  const name=brand.name+(id?' '+id:'')
  const detail=route==='home'?'Intelligence Platform':id&&route!=='ai-studio'?products[id][0]:label
  const local=['settings','gallery','profile','help','security'].includes(route)
  const status=key==='security/operations'?'Local API · See feed status':route==='ai-hub'||route==='ai-studio'?'Provider status in workspace':local?'Browser workspace':available?'3D preview available':'3D preview unavailable'
  useEffect(()=>{document.title=name+' | '+detail},[name,detail])
  return <>{route!=='home'&&<div className="cv-banner" aria-label={name}>
    {id?<ProductIdentity id={id}/>:<div><strong>{brand.name} · {label}</strong><p>{brand.tagline}</p></div>}
    <div className="cv-meta">{status}<CreatorAttribution/></div>
  </div>}</>
}
