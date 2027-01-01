const SiteMonitor=lazy(()=>import('./SiteMonitor'))
import './prism.css'
const Cortex=lazy(()=>import('./Pulse').then(m=>({default:m.Cortex})))
import {lazy, Suspense, useLayoutEffect, useRef, useState, useSyncExternalStore} from 'react'
import {securityProducts, type SecurityKey} from '../utils/branding'
import HubDirectory, {type Group} from './HubDirectory'
import './security.css'
import './cyber.css'

const Reports=lazy(()=>import('./Reports'))
const Awareness=lazy(()=>import('./Reports').then(m=>({default:m.Awareness})))
const LegacyLearning=lazy(()=>import('./LegacyLearning'))
const FieldGuide=lazy(()=>import('./FieldGuide'))
const Blueprint=lazy(()=>import('./Blueprint'))
const LearningLab=lazy(()=>import('./LearningLab'))
const Path=lazy(()=>import('./Path'))
const Scenario=lazy(()=>import('./Path').then(m=>({default:m.Scenario})))
const Vault=lazy(()=>import('./Vault'))
const Inspect=lazy(()=>import('./Inspect'))
const Intel=lazy(()=>import('./Intel'))
const Protection=lazy(()=>import('./Protection'))
const Center=lazy(()=>import('./SecurityCenter'))
const Guard=lazy(()=>import('./Guard'))
const Forensics=lazy(()=>import('./Forensics'))
const Arena=lazy(()=>import('./Arena'))
const Globe=lazy(()=>import('./CyberGlobe'))
const Practice=lazy(()=>import('./SecurityPractice'))
const Sentinel=lazy(()=>import('./Sentinel'))

const titles:Record<SecurityKey,string> = {
  reports:'Reports and insights',awareness:'Awareness center',operations:'Live Security Operations Center', intel:'Security Intelligence',
  phishing:'CYVORA Guard', verify:'File Integrity Laboratory',
  academy:'Ethical Hacking Education', shield:'Digital Protection',
  forensics:'Digital Forensics Workspace', arena:'Cybersecurity Challenge Arena',
  globe:'Interactive Cyber Globe', vault:'Privacy and Identity Protection',
  cortex:'Cortex · Service insights', labs:'Interactive Security Education',
  sentinel:'AI Cybersecurity Assistant'
}

function subscribe(change:()=>void){
  window.addEventListener('hashchange',change)
  return ()=>window.removeEventListener('hashchange',change)
}

type Motion = {motion:boolean;rich:boolean}
function Workspace({tool,motion,rich}:Motion & {tool:SecurityKey}){
  switch(tool){
    case 'reports':return <Reports/>
    case 'awareness':return <Awareness/>
    case 'intel': return <Intel/>
    case 'operations': return <><SiteMonitor/><Center/></>
    case 'phishing': return <Guard motion={motion} rich={rich}/>
    case 'forensics': case 'verify': return <Forensics key={tool} verify={tool==='verify'}/>
    case 'academy': case 'shield': return <Protection key={tool} academy={tool==='academy'}/>
    case 'arena': return <Arena/>
    case 'globe': return <Globe motion={motion} rich={rich}/>
    case 'sentinel': return <Sentinel motion={motion} rich={rich}/>
    case 'cortex': return <><Cortex/><Practice tool="cortex"/></>
    case 'vault': return <><Vault/><Practice tool="vault"/></>
    case 'labs': return <><Blueprint/><Practice key={tool} tool={tool}/></>
  }
}

export default function SecurityHub({motion,rich}:Motion){
  const hash=useSyncExternalStore(subscribe,()=>location.hash)
  const key=(Object.keys(securityProducts) as SecurityKey[]).find(id=>hash.split('?')[0]==='#/security/'+id)
  const root=useRef<HTMLElement>(null)
  const previous=useRef<SecurityKey | undefined>(undefined)
  const [group,select]=useState<Group>('All')
  const [query,search]=useState('')
  useLayoutEffect(()=>{
    const link=!key && previous.current && root.current?.querySelector<HTMLAnchorElement>('a[href="#/security/'+previous.current+'"]')
    if(link){
      link.focus({preventScroll:true})
      link.scrollIntoView({block:'center',behavior:'instant'})
    }else{
      window.scrollTo({top:0,behavior:'instant'})
      root.current?.focus({preventScroll:true})
    }
    previous.current=key
  },[key])
  return <section ref={root} tabIndex={-1} className="wide soc cyber" aria-label={key?titles[key]:'Cybersecurity Hub'}>
    {key&&<a className="cy-back" href="#/security">← Cybersecurity Hub</a>}
    {key&&key!=='operations'&&<div className="soc-title"><div className="eyebrow"><span className="eyebrow-line"/> DEFENSIVE SECURITY</div>
    <h1>{titles[key]}</h1></div>}
    <Suspense fallback={<div style={{minHeight:"90svh"}} role="status">Opening workspace…</div>}>
      {key==="academy"&&<><LegacyLearning/><Path/><LearningLab/><FieldGuide/></>}{key==="arena"&&<Scenario/>}
      {key==="phishing"&&<Inspect/>}
      {key==="verify"&&<Inspect qr/>}
      {key ? <Workspace tool={key} motion={motion} rich={rich}/> :
        <HubDirectory filter={{group,select,query,search}} rich={rich} motion={motion}/>}
    </Suspense>
  </section>
}
