import {useState} from 'react'
import {Star, Map, Columns2} from 'lucide-react'
import {FuturisticButton as Button} from '../components/FuturisticButton'
import {sceneObjectLabel} from '../utils/preferences'
import type {Workspace} from '../hooks/useWorkspace'
import {SCENE_OBJECTS, type SceneSettings} from '../types'

import {info} from '../utils/catalog'
export default function ExploreTools({w}:{w:Workspace}) {
 const s=w.settings
 const [pin,setPin]=useState<SceneSettings>()
 const fav=w.profile.favorites.includes(s.object)
 return <>
  <h2>{sceneObjectLabel(s.object)}</h2>
  <p>{info[s.object]}</p>
  <div className="row" data-entry="compare">
   <Button icon={<Star size={14}/>} aria-pressed={fav} onClick={()=>w.personal({favorites:fav?w.profile.favorites.filter(id=>id!==s.object):[s.object,...w.profile.favorites]})}>{fav?'Saved favorite':'Favorite'}</Button>
   <Button icon={<Columns2 size={14}/>} onClick={()=>setPin(s)}>Pin to compare</Button>
   <Button onClick={()=>w.startTour()}>Guided tour</Button>
  </div>
  {pin&&<article>
   <small>Compare in the same viewport</small>
   <p>{sceneObjectLabel(pin.object)} · {pin.environment} · {pin.material}</p>
   <p>{sceneObjectLabel(s.object)} · {s.environment} · {s.material}</p>
   <div className="row"><Button onClick={()=>{setPin(s);w.patch(pin)}}>Swap views</Button><Button onClick={()=>setPin(undefined)}>Clear</Button></div>
  </article>}
  <details data-entry="map"><summary><Map size={14}/> Galaxy map</summary>
   <p>Choose a star to visit an object. Drag the scene to orbit.</p>
   <div className="star-map">
    {SCENE_OBJECTS.map((object,i)=>{
     const angle=i*2.4,radius=43*Math.sqrt(i/SCENE_OBJECTS.length)
     return <button key={object} aria-label={sceneObjectLabel(object)} title={sceneObjectLabel(object)} aria-pressed={object===s.object}
       style={{left:(50+radius*Math.cos(angle))+'%',top:(50+radius*Math.sin(angle))+'%'}}
       onClick={()=>w.patch({object,cameraZoom:4.75+radius/32})}>{i+1}</button>
    })}
   </div>
  </details>
 </>
}
