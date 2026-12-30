import type {Workspace} from '../hooks/useWorkspace'
import {motionDefaults,amounts,modes,switches,type Motion} from '../utils/motion'
import {FuturisticRange} from '../components/FuturisticControls'

export default function MotionPanel({w}:{w:Workspace}){
 const m=w.profile.motion
 function patch(values:Partial<Motion>){w.personal({motion:{...m,...values}})}
 return <details data-entry="interaction" className="motion-panel">
  <summary>Motion and interaction</summary>
  <div className="row">
   <button aria-pressed={w.paused} onClick={w.pause}>{w.paused?'Resume all animations':'Pause all animations'}</button>
   <button aria-pressed={!m.enabled} onClick={()=>patch({enabled:!m.enabled})}>{m.enabled?'Disable decorative motion':'Enable decorative motion'}</button>
   <button onClick={()=>w.personal({motion:motionDefaults,cursor:true})}>Reset motion</button>
  </div>
  <div className="row">{(Object.keys(modes) as (keyof typeof modes)[]).map(mode=>
   <button key={mode} aria-pressed={m.mode===mode} onClick={()=>patch({mode,...modes[mode],enabled:true})}>{mode}</button>)}</div>
  <FuturisticRange label="Motion intensity" min={0} max={1} step={.05} value={m.intensity} onChange={intensity=>patch({intensity})}/>
  <FuturisticRange label="Motion speed" min={.3} max={2} step={.05} value={m.speed} onChange={speed=>patch({speed})}/>
  <div className="motion-preview" aria-hidden="true"><i/></div>
  <details><summary>Fine adjustments</summary>
   {(Object.keys(amounts) as (keyof typeof amounts)[]).map(key=>
    <div key={key} className="optical-control"><FuturisticRange label={amounts[key]} min={0} max={2} step={.05} value={m[key]} onChange={n=>patch({[key]:n})}/><button aria-label={"Reset "+amounts[key]} disabled={m[key]===motionDefaults[key]} onClick={()=>patch({[key]:motionDefaults[key]})}>↺</button></div>)}
  </details>
  <div className="tiles">{(Object.keys(switches) as (keyof typeof switches)[]).map(k=>
   <label key={k}><input type="checkbox" checked={m[k]} onChange={()=>patch({[k]:!m[k]})}/>{switches[k]}</label>)}
   <label><input type="checkbox" checked={w.profile.cursor} onChange={()=>w.personal({cursor:!w.profile.cursor})}/>Cursor effects</label>
  </div>
  <p>Saved automatically on this device. Graphics quality, reduced motion and glass settings can limit effects.</p>
 </details>
}
