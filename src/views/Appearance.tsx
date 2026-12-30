import {appearances,defaults} from '../hooks/useGlass'
import {FuturisticRange,FuturisticToggle} from '../components/FuturisticControls'
import {FuturisticButton} from '../components/FuturisticButton'
import type {Workspace} from '../hooks/useWorkspace'

import {glassFinishes} from '../utils/liquid'
import LiquidColors from './LiquidColors'

const controls=[
 ['thickness','Glass depth',1,5,1],['edge','Edge light',.05,.6,.05],['reflection','Reflections',0,.28,.01],
 ['brightness','Surface brightness',.65,1.5,.05],['interaction','Interaction strength',0,1,.05],
 ['timing','Interface speed',.5,2,.1],['blur','Background blur',0,22,1],
] as const

export default function Appearance({w}:{w:Workspace}){
 const {profile:p,personal}=w
 return <details data-entry="appearance" open><summary>Interface appearance</summary>
 <div className="row">{appearances.map(appearance=><FuturisticButton variant="quiet" key={appearance}
   aria-pressed={p.appearance===appearance} onClick={()=>personal(appearance==='Liquid Crystal'?{appearance,finish:'Liquid Crystal'}:{appearance})}>{appearance}</FuturisticButton>)}</div>
 {(p.appearance==='Liquid Glass'||p.appearance==='Liquid Crystal')&&<>
  <label>Optical finish<select value={p.finish} onChange={e=>personal({finish:e.target.value})}>
   {glassFinishes.map(f=><option key={f}>{f}</option>)}
  </select></label>
  <div className="optical-control"><FuturisticRange label="Glass intensity" min={0} max={1.5} step={.05} value={p.glassIntensity} onChange={glassIntensity=>personal({glassIntensity})}/><button type="button" aria-label="Reset glass intensity" disabled={p.glassIntensity===1} onClick={()=>personal({glassIntensity:1})}>↺</button></div>
  <LiquidColors w={w}/>
 </>}
 {p.appearance!=='Original'&&p.appearance!=='Minimal'&&<>
  <label data-entry="tint">Glass tint<input type="color" value={p.tint} onChange={e=>personal({tint:e.target.value})}/></label>
  {controls.map(([key,label,min,max,step])=>['Battery Saver','Performance'].includes(w.preferences.mode)&&(key==='blur'||key==='interaction')?null:
   <div className="optical-control" key={key}><FuturisticRange label={label} value={p[key]} min={min} max={max} step={step} onChange={v=>personal({[key]:v})}/><button type="button" aria-label={"Reset "+label} disabled={p[key]===defaults[key]} onClick={()=>personal({[key]:defaults[key]})}>↺</button></div>)}
 </>}
 <FuturisticToggle label="Cursor effects" checked={p.cursor} onChange={cursor=>personal({cursor})}/>
 <FuturisticToggle label="Background lighting" checked={p.background} onChange={background=>personal({background})}/>
 <FuturisticButton onClick={()=>personal(defaults)}>Restore original appearance</FuturisticButton>
 </details>
}
