import Assistant from './Assistant'
import {category,supportsSurface} from '../utils/catalog'
import {useState,useEffect} from 'react'
import {Sparkles, Shuffle, Lightbulb} from 'lucide-react'
import {MotionMark} from '../components/MotionMark'
import {FuturisticButton as Button} from '../components/FuturisticButton'
import type {Workspace} from '../hooks/useWorkspace'
import {execute} from '../utils/commands'
import {sceneObjectLabel,themeList} from '../utils/preferences'
import {go} from '../utils/routes'

import {interpret} from '../utils/interpret'
import {validatedPatch} from '../utils/sceneProvider'
import {useLocalVoiceCommands} from '../hooks/useLocalVoiceCommands'

const examples=['Create a rotating blue galaxy','Make a black hole with golden particles','Create a realistic solar system',
 'Make this object look like liquid metal','Create a purple futuristic crystal','Slow down the animation',
 'Create a cinematic camera movement','Optimize this scene for my laptop','Neela cube banao']
export default function Create({w}:{w:Workspace}){
 const [text,write]=useState('')
 const [index,choose]=useState(0)
 const {settings:s,patch}=w
 const space=category(s.object)==='Space'
 const organic=['liquid','wave','world'].includes(s.object)
 const palette=themeList[(index+(space?1:organic?5:0))%themeList.length]
 const backdrop=space?'Cosmic Nebula':organic?'Digital Ocean':'Crystal Dimension'
 const lighting={lightingIntensity:space?1.35:1.1,backgroundBrightness:space?.38:.65,glowIntensity:organic?.65:1.1}
 const movement=space?'Orbit':organic?'Breathing':'Floating'
 const [history,remember]=useState<string[]>(()=>{
   try{const data=JSON.parse(localStorage.getItem('nexus.prompts')||'[]');return Array.isArray(data)?data.filter(v=>typeof v==='string').slice(0,8):[]}catch{return []}
 })
 const [hint,explain]=useState('')
 const voice=useLocalVoiceCommands(preview,w.notify)
 const {show}=w
 useEffect(()=>()=>show(null),[show])
 function cancel(){show(null);explain('')}
 function preview(input:string){
   write(input)
   const {changes,path,optimize}=interpret(input,s)
   cancel()
   if(path||optimize)explain(optimize?'Apply Performance mode with automatic quality.':'Apply the '+path+' camera path.')
   if(Object.keys(changes).length){
    try{
     show({...s,...validatedPatch(changes,s)})
     explain('Preview · '+Object.keys(changes).join(', '))
    }catch{w.notify('Invalid scene settings')}
   }else if(!path&&!optimize)w.notify('Try a command from the examples.')
 }
 function apply(input:string){
   cancel();write(input);execute(input,w,[])
   const next=[input,...history.filter(v=>v!==input)].slice(0,8)
   remember(next)
   try{localStorage.setItem('nexus.prompts',JSON.stringify(next))}catch{w.notify('Command history unavailable')}
 }
 const surface=supportsSurface(s.object)
 const finish=s.object==='cluster'?'Crystal':s.object==='liquid'?'Liquid Metal':'Iridescent'
 return <aside className="v4">
  <div className="eyebrow"><span className="eyebrow-line"/> SCENE CREATOR</div>
  <h1>Start with <span className="gradient-text">an idea.</span></h1>
  <p>Offline commands in English and Hinglish.</p>
  <form className="LiquidGlassDock creator-dock" onSubmit={e=>{e.preventDefault();apply(text)}}>
   <label>Describe your scene <textarea data-entry="prompt" rows={3} maxLength={600} value={text} placeholder={examples[0]} onChange={e=>{cancel();write(e.target.value)}}/></label>
   {hint&&<p role="status">{hint}</p>}
   <div className="row">
   <Button disabled={!text.trim()} onClick={()=>preview(text)}>Preview</Button>
   {hint&&<Button onClick={cancel}>Cancel</Button>}
   {voice.supported&&<Button data-entry="speak" onClick={voice.toggle}>{voice.active?'Stop voice':'Speak'}</Button>}
   <Button type="submit" variant="primary" icon={<MotionMark kind="prompt" icon={Sparkles} size={14}/>} disabled={!text.trim()}>Apply</Button>
   <Button onClick={()=>{cancel();w.move()}}>Undo</Button><Button onClick={()=>go('studio')}>Open in Studio</Button><Button onClick={()=>go('ai-studio')}>AI Studio</Button><Button onClick={()=>go('ai-hub')}>Intelligence Hub</Button></div>
  </form><Assistant w={w} text={text}/>
  <details data-entry="examples"><summary>Try a command</summary><div className="row">{examples.map(v=><Button key={v} onClick={()=>preview(v)}>{v}</Button>)}</div></details>
  {history.length>0&&<details data-entry="history"><summary>Command history</summary><div className="row">
    {history.map(v=><Button key={v} onClick={()=>preview(v)}>{v}</Button>)}
    <Button onClick={()=>{remember([]);localStorage.removeItem('nexus.prompts')}}>Clear history</Button>
  </div></details>}
  <article data-entry="suggestions" onClickCapture={cancel}><h2><MotionMark kind="suggestion" icon={Lightbulb}/> {sceneObjectLabel(s.object)}</h2>
   <p>{s.material} finish in {s.environment}. {s.particlesEnabled?'Particles follow your pointer.':'Particles are off.'} Camera · {w.path}. Motion · {s.animationSpeed.toFixed(2)}×.</p>
   <div className="row">
    <Button data-entry="suggest-world" onClick={()=>patch({environment:backdrop})}>{backdrop}</Button>
    {surface&&<Button data-entry="suggest-material" onClick={()=>patch({material:finish})}>{finish}</Button>}
    <Button data-entry="suggest-light" onClick={()=>patch(lighting)}>Balance lighting</Button>
    <Button data-entry="suggest-color" onClick={()=>patch({color:palette.color,secondaryColor:palette.secondary})}><span style={{color:palette.secondary}}>●</span> {palette.name}</Button>
    <Button data-entry="suggest-animation" onClick={()=>{sessionStorage.setItem('nexus.preset',movement);go('animation')}}>Animate · {movement}</Button>
    <Button data-entry="variation" icon={<MotionMark kind="variation" icon={Shuffle} size={14}/>} onClick={()=>{
      const next=themeList[(index+3)%themeList.length]
      patch({...lighting,color:next.color,secondaryColor:next.secondary,environment:backdrop,rotationSpeed:.4+(index%5)*.25,ry:(index*43)%360})
      choose(index+1)
    }}>Variation</Button>
    <Button onClick={()=>w.save()}>Save scene</Button>
   </div>
  </article>
 </aside>
}
