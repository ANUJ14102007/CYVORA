import {useEffect,useRef,useState} from 'react'
import {Boxes, PencilRuler,RotateCcw} from 'lucide-react'
import type {Workspace} from '../hooks/useWorkspace'
import {FuturisticButton as Button} from '../components/FuturisticButton'
import {MotionMark} from '../components/MotionMark'
import {capabilities,type Draft} from '../ai'
import {ENVIRONMENTS,type SceneSettings} from '../types'
import {ProtocolError} from '../utils/studioClient'
import {availability,submit} from '../utils/studioApi'
import {validatedPatch} from '../utils/sceneProvider'
import {finishDefaults} from '../utils/finish'
import {go} from '../utils/routes'

const key='nexus.ai.local.history'
function history():Draft[]{
  try{
    const items=JSON.parse(sessionStorage.getItem(key)||'[]')
    return Array.isArray(items)?items.filter(x=>x?.tool==='local'&&typeof x.prompt==='string'&&x.prompt.length<=600&&
      Number.isFinite(x.animationSpeed)&&(x.environment==='Auto'||ENVIRONMENTS.includes(x.environment))).slice(0,8):[]
  }catch{return []}
}

export default function AIStudio({w}:{w:Workspace}){
  const [providers,status]=useState<Record<string,boolean>|null>()
  const [attempt,check]=useState(0)
  const [prompt,write]=useState('')
  const [environment,choose]=useState<Draft['environment']>('Auto')
  const [items,remember]=useState(history)
  const [message,report]=useState('')
  const [busy,setBusy]=useState(false)
  const [changes,preview]=useState<Partial<SceneSettings>>()
  const active=useRef<AbortController|null>(null)
  const {show,settings}=w
  useEffect(()=>{
    const controller=new AbortController()
    availability(controller.signal).then(result=>{if(!controller.signal.aborted)status(result)})
      .catch(error=>{
        if(controller.signal.aborted)return
        status(null)
        if(error instanceof ProtocolError)report(error.message)
      })
    return ()=>controller.abort()
  },[attempt])
  useEffect(()=>()=>{
    active.current?.abort()
    active.current=null
    show(null)
  },[show])
  function discard(){
    active.current?.abort()
    active.current=null
    setBusy(false);show(null);preview(undefined);report('')
  }
  function save(next:Draft[]){
    remember(next)
    try{sessionStorage.setItem(key,JSON.stringify(next))}catch{w.notify('History available until you leave Studio')}
  }
  async function run(draft:Draft){
    discard()
    write(draft.prompt);choose(draft.environment)
    save([draft,...items.filter(x=>x.prompt!==draft.prompt||x.environment!==draft.environment)].slice(0,8))
    const controller=new AbortController()
    active.current=controller
    setBusy(true)
    try{
      const result=await submit(draft,controller.signal)
      if(controller.signal.aborted||active.current!==controller)return
      const patch=validatedPatch(result,settings)
      const defaults=patch.material&&patch.material!==settings.material?finishDefaults(patch.material):{}
      show({...settings,...defaults,...patch})
      preview(patch)
      report('Preview ready · '+Object.keys(patch).join(', '))
    }catch(e){
      if(!controller.signal.aborted&&active.current===controller){
        if(e instanceof TypeError)status(null)
        report(e instanceof TypeError?'Local connection lost. Check connection before retrying.':
          e instanceof Error?e.message:'Preview unavailable')
      }
    }finally{
      if(active.current===controller){active.current=null;setBusy(false)}
    }
  }
  return <aside className="v4" data-ai-studio="">
    <div className="eyebrow"><span className="eyebrow-line"/> AI STUDIO</div>
    <h1><MotionMark kind="generation" icon={Boxes} size={26}/> Shape a <span className="gradient-text">scene.</span></h1>
    <p role="status">{providers===undefined?'Checking local API…':providers?'Local rules available · No external generation':'Local API unavailable. Start the backend or use Create.'}</p>
    <div className="row">
      <Button disabled={busy||providers===undefined} onClick={()=>{report('');status(undefined);check(n=>n+1)}}>Check connection</Button>
      <Button onClick={()=>go('ai-hub')}>Intelligence Hub</Button>
      <Button onClick={()=>go('create')}>Open Create</Button>
    </div>
    <form className="LiquidGlassDock creator-dock" onSubmit={e=>{
      e.preventDefault()
      if(providers&&!busy&&prompt.trim())void run({tool:'local',prompt:prompt.trim(),animationSpeed:settings.animationSpeed,environment})
    }}>
      <label>Scene prompt<textarea rows={3} maxLength={600} value={prompt} disabled={busy}
        placeholder="A rotating blue crystal" onChange={e=>{discard();write(e.target.value)}}/></label>
      <label>Preview environment
        <select value={environment} disabled={busy} onChange={e=>{discard();choose(e.target.value as Draft['environment'])}}>
          <option value="Auto">Follow prompt</option>
          {ENVIRONMENTS.map(name=><option key={name}>{name}</option>)}
        </select>
      </label>
      <p>English or Hinglish · Local scene edits only. Drag the object to orbit.</p>
      <div className="row">
        <Button type="submit" icon={<MotionMark kind="prompt" icon={PencilRuler}/>} loading={busy} disabled={!providers||!prompt.trim()}>Preview</Button>
        {busy&&<Button onClick={()=>{discard();report('Preview cancelled')}}>Cancel</Button>}
        {changes&&<><Button variant="primary" onClick={()=>{w.patch(changes);discard();report('Scene applied')}}>Apply</Button>
          <Button onClick={discard}>Discard</Button></>}
        {items.length>0&&<Button disabled={!providers||busy} icon={<RotateCcw size={14}/>} onClick={()=>run(items[0])}>Retry</Button>}
      </div>
      <p role="status">{busy?'Processing local request…':message}</p>
    </form>
    <details><summary>AI providers</summary>
      {Object.entries(capabilities).map(([id,label])=><p key={id}>{label} · {providers?.[id]===true?'Configured in Hub':'Unavailable'}</p>)}
    </details>
    {items.length>0&&<details open><summary>Prompt history · This tab</summary>
      <div className="row">{items.map((x,i)=><Button key={i} disabled={busy} style={{whiteSpace:'normal',overflowWrap:'anywhere'}}
        onClick={()=>{discard();write(x.prompt);choose(x.environment)}}>{x.prompt}</Button>)}
        <Button disabled={busy} onClick={()=>save([])}>Clear history</Button></div>
    </details>}
  </aside>
}
