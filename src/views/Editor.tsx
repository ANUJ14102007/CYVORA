import MeshLab from './MeshLab'
import {supportsSurface} from '../utils/catalog'
import {ENVIRONMENTS,MATERIALS} from '../types'
import {finishTier,properties} from '../utils/finish'
import {defaultPreferences,modeProfiles,sceneObjectLabel} from '../utils/preferences'
import type {Workspace} from '../hooks/useWorkspace'
import {FuturisticRange} from '../components/FuturisticControls'
import {worldPreset} from '../utils/worlds'
export default function Editor({w}:{w:Workspace}){
 const {settings:s,patch}=w
 const surface=supportsSurface(s.object)
 const tier=finishTier(s.material,modeProfiles[w.preferences.mode].geometryQuality*s.detail)
 const controls=(Object.keys(properties) as (keyof typeof properties)[]).filter(key=>{
  if(key==='transmission'||key==='thickness')return tier.transmissive&&(key!=='thickness'||s.transmission>0)
  if(['iridescence','clearcoat','reflectivity'].includes(key))return tier.optical
  return !tier.basic
 })
 return <div className="v4">
 <MeshLab/>
 <small>SCENE / {sceneObjectLabel(s.object)}</small>
 {w.route==='laboratory'&&<label data-entry="environment-picker">Environment<select value={s.environment} onChange={e=>patch(worldPreset(ENVIRONMENTS[e.target.selectedIndex]))}>{ENVIRONMENTS.map(v=><option key={v}>{v}</option>)}</select></label>}
 <label data-entry="movement">Camera movement<select value={w.path} onChange={e=>w.setPath(e.target.value)}>{['Free','Orbit','Track','Flyby'].map(v=><option key={v}>{v}</option>)}</select></label>
 <div className="row">
  <button onClick={w.pause}>{w.paused?'Resume all animations':'Pause all animations'}</button>
  <button onClick={()=>{
   const {rotationSpeed,rotationDirection,animationSpeed,orbitSpeed,particleSpeed,particleMotion}=defaultPreferences.settings
   patch({rotationSpeed,rotationDirection,animationSpeed,orbitSpeed,particleSpeed,particleMotion})
   w.setPath('Free')
   w.resetCamera()
  }}>Reset movement</button>
 </div>
 <details data-entry="depth"><summary>Camera and depth</summary>
 <FuturisticRange label="Field of view" min={32} max={70} step={1} value={s.fov} onChange={fov=>patch({fov})}/>
 <button aria-pressed={s.shadow} onClick={()=>patch({shadow:!s.shadow})}>Contact shadow · {s.shadow?'on':'off'}</button>
 {s.particlesEnabled&&<><label>Particle movement<select value={s.particleMotion} onChange={e=>patch({particleMotion:e.target.value as typeof s.particleMotion})}>{['Drift','Rise','Spiral'].map(v=><option key={v}>{v}</option>)}</select></label>
 <FuturisticRange label="Particle speed" min={0} max={3} step={.05} value={s.particleSpeed} onChange={particleSpeed=>patch({particleSpeed})}/>
 <FuturisticRange label="Trail intensity" min={0} max={1} step={.05} value={s.trailIntensity} onChange={trailIntensity=>patch({trailIntensity})}/>
 {w.profile.motion.particles&&w.profile.motion.enabled&&w.preferences.mode!=='Battery Saver'&&!w.reduced&&<>
 <FuturisticRange label="Repel / attract" min={-1} max={1} step={.05} value={s.attraction} onChange={attraction=>patch({attraction})}/>
 <FuturisticRange label="Turbulence" min={0} max={1} step={.05} value={s.turbulence} onChange={turbulence=>patch({turbulence})}/>
 </>}
 <label>Particle color<input type="color" value={s.secondaryColor} onChange={e=>patch({secondaryColor:e.target.value})}/></label>
 <FuturisticRange label="Particle spread" min={.15} max={2.5} step={.05} value={s.spread} onChange={spread=>patch({spread})}/></>}
 </details>
 <details data-entry="transform" open><summary>Transform</summary>
 {(['x','y','z','rx','ry','rz','distance','detail'] as const).map(k=>{
 const rotate=k.startsWith('r')
 if(k==='detail'&&['cube','dna','neural','atom','tesseract','magnetic','rings','cluster','reactor','fractal'].includes(s.object))return null
 return <FuturisticRange key={k} label={k==='distance'?'Camera distance':k==='detail'?'Geometry detail':(rotate?'Rotate ':'Position ')+k.slice(-1).toUpperCase()} min={k==='distance'?3:k==='detail'?.5:rotate?-360:-2} max={k==='distance'?10:k==='detail'?1:rotate?360:2} step={rotate?1:.05} value={s[k]} onChange={v=>patch({[k]:v})}/>
 })}
 </details>
 {surface&&<label data-entry="material">Material<select value={s.material} onChange={e=>patch({material:MATERIALS[e.target.selectedIndex]})}>{MATERIALS.map(v=><option key={v}>{v}</option>)}</select></label>}
 {surface&&s.material!=='Original'&&controls.length>0&&<details data-entry="finish" open>
 <summary>Surface properties</summary>
 {controls.map(key=><FuturisticRange key={key} label={properties[key]} min={0} max={1} step={.01} value={s[key]} onChange={v=>patch({[key]:v})}/>)}
 </details>}
 <div className="row" data-entry="before"><button onClick={()=>patch({...defaultPreferences.settings,object:s.object,environment:s.environment})}>Reset object</button>
 <button onClick={()=>w.mark(s)}>Set before</button><button aria-pressed={w.compare} onClick={()=>w.view(!w.compare)}>{w.compare?'Show after':'Show before'}</button></div>
 </div>
}
