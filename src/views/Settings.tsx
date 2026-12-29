import {hosted} from '../utils/studioApi'
import {lazy,Suspense,useState} from 'react'
const Cloud=lazy(()=>import('./Cloud'))
import Account from './Account'
import {brand} from '../utils/branding'
import type {Workspace} from '../hooks/useWorkspace'
import {defaultPreferences,themeList,getThemeDefinition,sanitizePreferences} from '../utils/preferences'
import {download} from '../hooks/useWorkspace'
import {go} from '../utils/routes'
import {defaults} from '../hooks/useGlass'
import MotionPanel from './MotionPanel'
import Appearance from './Appearance'
export default function Settings({w,guide}:{w:Workspace;guide:()=>void}){
 const [cloud,showCloud]=useState(()=>hosted||new URLSearchParams(location.search).has("code"))
 const {preferences:p,personal,profile,set}=w
 const theme=getThemeDefinition(p.theme,p.customThemes)
 function add(data:unknown){
 const clean=sanitizePreferences({customThemes:[data]}).customThemes[0]
 if(!clean||p.customThemes.length>=6||p.customThemes.some(t=>t.id===clean.id))return w.notify('Invalid, duplicate or full theme collection.')
 set(old=>({...old,theme:clean.id,customThemes:[...old.customThemes,clean],settings:{...old.settings,color:clean.color,secondaryColor:clean.secondary}}))
 }
 const copy=()=>({...theme,id:'custom:'+theme.id.replace('custom:','').slice(0,18)+'-'+Date.now().toString(36)})
 if(w.route==='help')return <div className="v4 wide"><h1>Flight manual</h1><p>Drag to rotate, pinch or scroll to zoom. Double-click to recenter. Open Explore to find objects and Studio to save a project.</p>
 <p>Use Ctrl + K for local rules. Try “create a purple galaxy”, “neela cube banao”, “particles badhao”, “graphics kam karo” or “save this scene”. Speech requires on-device English recognition.</p>
 <p>Ctrl + Z undoes a scene edit. Ctrl + Shift + Z redoes it. Escape exits focus and cinema. Save your projects as JSON before clearing site data.</p>
 <p>Add timeline keys by scrubbing and changing properties. Save animation stores one reusable motion sequence in this browser. Start recording before playback, then stop to download WebM.</p>
 <button onClick={guide}>Replay guide</button></div>
 return <div className="v4"><h1>Settings</h1>{!hosted&&<Account/>}<button aria-expanded={cloud} onClick={()=>showCloud(!cloud)}>Cloud account &amp; sync</button>{cloud&&<Suspense fallback={<p>Loading cloud tools…</p>}><Cloud w={w}/></Suspense>}<Appearance w={w}/>
 <details data-entry="layout" open><summary>General · Appearance</summary><label>Density<select value={profile.density} onChange={e=>personal({density:e.target.value})}><option>Compact</option><option>Comfortable</option></select></label>
 <label>Panel opacity<input type="range" min=".6" max="1" step=".05" value={profile.glass} onChange={e=>personal({glass:+e.target.value})}/></label>
 <div className="row"><button onClick={()=>personal({density:'Comfortable',glass:.9})}>Reset layout</button>
 <button onClick={()=>add({...copy(),name:theme.name+' copy'})}>Duplicate theme</button><button onClick={()=>download(copy(),'cyvora-theme.json')}>Export theme</button></div>
 <label>Import theme<input type="file" accept=".json" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>10000)throw Error();add(JSON.parse(await file.text()))}catch{w.notify('Invalid theme')}}}/></label>
 {p.customThemes.map(t=><button key={t.id} onClick={()=>{if(confirm('Remove '+t.name+'?'))set(old=>({...old,theme:t.id===p.theme?themeList[0].id:p.theme,customThemes:old.customThemes.filter(v=>v.id!==t.id)}))}}>Remove {t.name}</button>)}</details>
 <details data-entry="sound"><summary>Audio · Experimental</summary>
 <button onClick={w.ambient}>Ambient {p.ambientAudioEnabled?'on':'off'}</button>
 <label>Soundscape<select value={profile.sound} onChange={e=>personal({sound:e.target.value})}><option>Orbit</option><option>Aurora</option><option>Deep</option><option value="Spatial orbit">Spatial orbit · 12 s loop</option></select></label>
 <label>Volume<input type="range" min="0" max="1" step=".05" value={p.volume} onChange={e=>set({...p,volume:+e.target.value})}/></label>
 <button data-entry="reactive" aria-pressed={profile.reactive} onClick={()=>personal({reactive:!profile.reactive})}>Audio reactive · {profile.reactive?'on':'off'}</button></details>
 <MotionPanel w={w}/>
 <details data-entry="accessibility"><summary>Motion · Accessibility</summary>
 <button onClick={()=>set({...p,reducedMotion:!p.reducedMotion})}>Reduced motion {p.reducedMotion?'on':'off'}</button>
 <button onClick={()=>set({...p,highContrast:!p.highContrast})}>High contrast {p.highContrast?'on':'off'}</button></details>
 <details><summary>Controls · Keyboard shortcuts</summary><button onClick={()=>go('help')}>Show shortcuts</button></details>
 <details data-entry="privacy"><summary>Local storage · Privacy · About</summary><p>{brand.name} · {brand.description}<br/>{brand.tagline}<br/>{brand.credit}<br/> Settings save automatically in this browser. Share links include scene and theme values. Voice is opt-in and local.</p>
 <button onClick={()=>{if(confirm('Restore preferences? Saved scenes and profile remain.')){set({...defaultPreferences,onboardingCompleted:true});personal({...defaults,density:'Comfortable',sound:'Orbit',reactive:false})}}}>Restore defaults</button></details>
 <p>Graphics, themes, scene properties and JSON import/export are below.</p></div>
}
