import {lazy,Suspense,useEffect,useRef,useState,type CSSProperties} from 'react'
import {Palette} from 'lucide-react'
import icons from '../kit/navigation-icons.js'
import {palettes,glassFinishes,effects} from '../utils/liquid'
import type {Workspace} from '../hooks/useWorkspace'
import Appearance from './Appearance'
import {applyFinish,finishes} from '../kit/finish'
import './deck.css'
const Metal = lazy(() => import('@paper-design/shaders-react').then(({ LiquidMetal }) => ({ default: LiquidMetal })))
const destinations=[['Explore','explore',icons['icon-home']],['Studio','studio',icons['icon-sliders']],['Security','security',icons['icon-shield']],['AI Hub','ai-hub',icons['icon-sparkles']],['Gallery','gallery',icons['icon-layers']]] as const
export default function StyleDeck({w}:{w:Workspace}){
 const root=useRef<HTMLElement>(null)
 useEffect(()=>{const ob=new IntersectionObserver(([e])=>e.target.classList.toggle('in-view',e.isIntersecting));ob.observe(root.current!);return ()=>ob.disconnect()},[])
 const {profile:p,personal}=w
 const [surface,show]=useState(Number(document.documentElement.dataset.finishKit))
 const [custom,set]=useState(false)
 const [slide,index]=useState(0)
 const [illuminate, light] = useState(false)
 const colors=p.liquid
 const select=(i:number)=>{
 const {primary,secondary,accent}=palettes[i]
 personal({appearance:'Liquid Glass',liquid:{...colors,sync:false,primary,secondary,accent}})
 }
 const active=palettes.find(v=>v.primary===colors.primary&&v.secondary===colors.secondary&&v.accent===colors.accent)
 const style={'--ice':colors.primary,'--rim':colors.secondary,'--shine':colors.accent} as CSSProperties
 return <section ref={root} className="style-deck" id="glass-studio" style={style} aria-label="Liquid Glass studio">
 <div className="deck-top"><div><small><Palette size={15}/> PERSONALIZE CYVORA</small><h2>Liquid Glass</h2></div><button className="metal-toggle" onPointerEnter={() => light(true)} onPointerLeave={() => light(false)}
 onFocus={() => light(true)} onBlur={() => light(false)} aria-pressed={p.appearance==='Liquid Glass'} onClick={()=>personal({appearance:p.appearance==='Liquid Glass'?'Original':'Liquid Glass'})}>{illuminate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
 <span aria-hidden="true" className="metal-rim"><Suspense fallback={null}><Metal speed={0.5} repetition={4} distortion={0.1} colorTint={colors.primary} style={{width:'100%',height:'100%'}} /></Suspense></span>}
 {p.appearance==='Liquid Glass'?'Glass on · turn off':'Enable Liquid Glass'}</button></div>
 <div className="deck-grid">
 <div className="deck-preview"><div className="deck-orb" aria-hidden="true"/><div className="deck-plaque"><small>{p.appearance} / {colors.mode}</small><strong key={active?.name}>{colors.sync?'Scene colors':active?.name||'Custom mix'}</strong><span>{p.finish}</span></div></div>
 <div className="deck-tools">
 <div className="deck-nav"><strong>Color palettes</strong><button aria-label="Previous colors" onClick={()=>index((slide-1+Math.ceil(palettes.length/6))%Math.ceil(palettes.length/6))}>←</button><button aria-label="Next colors" onClick={()=>index((slide+1)%Math.ceil(palettes.length/6))}>→</button></div>
 <div className="deck-palettes" key={slide}>{palettes.slice(slide*6,slide*6+6).map((v,i)=><button key={v.name} aria-pressed={active===v&&!colors.sync&&p.appearance==='Liquid Glass'} onClick={()=>select(slide*6+i)}><i style={{background:'linear-gradient(115deg,'+[v.primary,v.secondary,v.accent].join(',')+')'}}/>{v.name}</button>)}</div>
 <div className="deck-pair"><label>Finish<select value={p.finish} onChange={e=>personal({appearance:'Liquid Glass',finish:e.target.value})}>{glassFinishes.map(f=><option key={f}>{f}</option>)}</select></label>
 <label>Motion<select value={colors.mode} onChange={e=>personal({appearance:'Liquid Glass',liquid:{...colors,mode:effects[e.target.selectedIndex]}})}>{effects.map(f=><option key={f}>{f}</option>)}</select></label></div>
 <label>Glass intensity · {Math.round(p.glassIntensity*100)}%<input type="range" min="0" max="1.5" step=".05" value={p.glassIntensity} onChange={e=>personal({appearance:'Liquid Glass',glassIntensity:e.target.valueAsNumber})}/></label>
 </div></div>
 <div className="deck-nav"><strong>Animated backgrounds</strong><button onClick={()=>set(!custom)} aria-expanded={custom}>Advanced glass {custom?'−':'+'}</button></div>
 <div className="kit-finishes">{finishes.map((v,i)=><button key={v} aria-pressed={surface===i} onClick={()=>{applyFinish(i);show(i);if(i<8&&!p.background)personal({background:true})}}><span data-swatch={i}/>{v}</button>)}</div>
 {custom&&<div className="v4"><Appearance w={w}/></div>}
 <nav className="deck-dock" aria-label="Glass dock">{destinations.map(([title,path,Icon])=><a href={'#/'+path} key={path}><Icon size={22}/><span>{title}</span></a>)}</nav>
 </section>
}
