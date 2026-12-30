import MetalAction from './MetalAction'
import Archive from './Archive'
import Research from './Research'
import Memory from './Memory'
import {compose,retain,type Turn} from '../utils/nexus'
import {LocalReader,TurnLibrary} from './TurnLibrary'
import {VoicePanel} from './VoicePanel'
import {ProductIdentity} from '../components/Brand'
import {useEffect,useRef,useState} from 'react'
import {Box,MessageCircle,Workflow,RefreshCw} from 'lucide-react'
import {FuturisticButton as Button} from '../components/FuturisticButton'
import {MotionMark} from '../components/MotionMark'
import type {Workspace} from '../hooks/useWorkspace'
import type {SceneSettings} from '../types'
import {openAIModels,type Model,type Task} from '../intelligence'
import {discoverLocal,localDetails,inspectCatalog,infer,type Availability} from '../utils/hubClient'
import {finishDefaults} from '../utils/finish'
import {interpret} from '../utils/interpret'
import {validatedPatch} from '../utils/sceneProvider'
import {go} from '../utils/routes'
import Assistant from './Assistant'
import './hub.css'

const accessText:Record<Availability,string>={
  limited:'Rate limited. Wait before checking again.',
  unavailable:'API returned an error. Check the backend.',
  timeout:'Configuration check timed out.',
  invalid:'Provider catalogue is incompatible.',
  offline:'Local API offline. Browser tools remain available.',
  'older-api':'Restart the updated backend to discover OpenAI models.',
  'missing-key':'Server key missing. No requests enabled.',
  blocked:'Paid requests disabled on the server.',
  configured:'Configured for one request. Model access unverified.',
  exhausted:'Server request allowance used.'
}
const savedModel='cyvora.hub.preferredLocal'
function preference(){
  try{return localStorage.getItem(savedModel)??''}catch{return ''}
}
type Engine='rules'|'device'|'ollama'|Model
export default function AIHub({w,command}:{w:Workspace,command:(text:string)=>void}){
  const {settings,show}=w
  const [engine,select]=useState<Engine>('rules')
  const [access,status]=useState<Availability>()
  const [attempt,refresh]=useState(0)
  const [task,choose]=useState<Task>('scene')
  const [prompt,write]=useState(()=>{try{return sessionStorage.getItem('kitPrompt')||''}catch{return ''}})
  useEffect(()=>{try{sessionStorage.removeItem('kitPrompt')}catch{/* private mode */}},[])
  const [consent,approve]=useState(false)
  const [busy,pending]=useState(false)
  const [message,report]=useState('')
  const [patch,preview]=useState<Partial<SceneSettings>>()
  const active=useRef<AbortController|null>(null)
  const [localModels,list]=useState<string[]>([])
  const [model,pick]=useState('')
  const [confirmed,confirmChat]=useState('')
  const [localStatus,describe]=useState('')
  const [retry,offer]=useState(false)
  const ollama=engine==='ollama'
  const external=!ollama&&engine!=='rules'&&engine!=='device'
  useEffect(()=>{
    if(!ollama)return
    const controller=new AbortController()
    const {signal}=controller
    let timer=0
    function probe(retry:boolean){
      discoverLocal(signal).then(models=>{
      if(signal.aborted)return
      list(models)
      pick(old=>models.includes(old)?old:models.includes(preference())?preference():'')
      describe(models.length?'Installed locally · Choose a model to check chat support':'No compatible local models installed.')
    }).catch(e=>{
      if(signal.aborted)return
      if(retry&&(e.name==='TimeoutError'||e.message==='Local discovery timed out.')){
        describe('Discovery timed out. Retrying once…')
        timer=window.setTimeout(()=>probe(false),1200)
        return
      }
      if(!signal.aborted){list([]);pick('');describe(e instanceof TypeError?'Offline · Local API unreachable.':e.name==='TimeoutError'?'Discovery timed out.':e.message)}
    })
    }
    probe(true)
    return ()=>{clearTimeout(timer);controller.abort()}
  },[attempt,ollama])
  useEffect(()=>{
    if(!ollama||!model||!localModels.includes(model))return
    const c=new AbortController()
    localDetails(model,c.signal).then(info=>{
      if(c.signal.aborted)return
      confirmChat(info.chat?model:'')
      describe([info.chat?'Chat template confirmed':info.completion?'Completion only · No confirmed chat template':'Chat unavailable',info.embedding?'Embeddings':'',info.vision?'Vision · Text adapter only':'',info.context?'Model context '+info.context+' · Runtime 2048':''].filter(Boolean).join(' · '))
    }).catch(()=>{if(!c.signal.aborted){confirmChat('');describe('Cannot confirm chat support. Check connection.')}})
    return ()=>c.abort()
  },[ollama,model,localModels])
  const [history,remember]=useState<Turn[]>([])
  const previous=history.at(-1)
  const [context,include]=useState(false)
  const [depth,setDepth]=useState(''),[language,setLanguage]=useState('')
  const {input,used}=compose(history,model,context,depth,language,prompt)
  const ready=!!prompt.trim()&&!busy&&(!ollama||input.length<=600&&confirmed===model&&localModels.includes(model))&&(!external||(access==='configured'&&consent))
  useEffect(()=>{
    const controller=new AbortController()
    inspectCatalog(controller.signal).then(result=>{if(!controller.signal.aborted)status(result)})
      .catch(e=>{if(!controller.signal.aborted)status(e.name==='TimeoutError'?'timeout':e instanceof SyntaxError?'invalid':'offline')})
    return ()=>controller.abort()
  },[attempt])
  useEffect(()=>()=>{active.current?.abort();show(null)},[show])
  function reset(){
    active.current?.abort()
    active.current=null
    pending(false);offer(false);approve(false);report('');preview(undefined);show(null)
  }
  function reconnect(){confirmChat('');list([]);describe('');status(undefined);refresh(x=>x+1);approve(false)}
  function stage(output:unknown,source:string){
    const next=validatedPatch(output,settings)
    const defaults=next.material&&next.material!==settings.material?finishDefaults(next.material):{}
    show({...settings,...defaults,...next})
    preview(next)
    report(source+' · '+Object.keys(next).join(', '))
  }
  async function run(){
    if(active.current||!ready||engine==='device')return
    reset()
    if(engine==='rules'){
      const {changes}=interpret(prompt,settings)
      if(!Object.keys(changes).length){report('Try a colour, material or object name.');return}
      try{stage(changes,'Local rules')}catch{report('Unsupported scene edits.')}
      return
    }
    const controller=new AbortController()
    active.current=controller
    pending(true)
    let frame=0,partial=''
    try{
      const reply=await infer(engine==='ollama'?{model,prompt:input}:{task,model:engine,prompt:prompt.trim(),consent:true},controller.signal,text=>{
        partial=text
        if(!frame)frame=requestAnimationFrame(()=>{
          frame=0
          if(active.current===controller)report('Receiving · '+partial)
        })
      })
      if(active.current!==controller)return
      const source=reply.provider+' · '+reply.model
      if(reply.task==='chat'){
        report(source+'\n'+reply.output)
        remember(old=>retain(old,{source,question:prompt.trim(),answer:String(reply.output)}))
      }
      else stage(reply.output,source)
    }catch(error){
      if(active.current===controller&&!controller.signal.aborted){
        offer(true)
        report(error instanceof TypeError?'Connection lost. Check the local API.':error instanceof Error?error.message:'Request failed.')
      }
    }finally{
      cancelAnimationFrame(frame)
      if(active.current===controller){active.current=null;pending(false);if(external)reconnect()}
    }
  }
  return <aside className="v4 nx-hub" data-task={ollama?'chat':engine==='rules'?'scene':engine==='device'?'device':task}>
    <div className="eyebrow"><span className="eyebrow-line"/> AI STUDIO</div>
    <h1><MotionMark kind="hub" icon={Workflow} size={24}/> Intelligence <span className="gradient-text">Hub</span></h1>
    <div className="row">
      <Button onClick={()=>go('ai-studio')}>AI Studio</Button>
      <Button disabled={busy||!access} icon={<RefreshCw size={14}/>} onClick={reconnect}>Check connection</Button>
    </div>
    <article>
      <label>Processing source
        <select disabled={busy} value={engine} onChange={e=>{reset();confirmChat('');list([]);pick('');describe('');select(e.target.value as Engine)}}>
          <option value="rules">Local rules · Offline</option>
          <option value="ollama">Ollama · Local chat</option>
          <option value="device">Browser model · On device</option>
          {openAIModels.map(model=><option key={model} value={model} disabled={access!=='configured'}>OpenAI · {model}</option>)}
        </select>
      </label>
      {ollama&&<>
        <label>Installed model<select value={model} disabled={busy||!localModels.length} onChange={e=>{reset();confirmChat('');describe(e.target.value?'Checking model capabilities…':'Choose an installed model')
          pick(e.target.value)
          try{if(e.target.value)localStorage.setItem(savedModel,e.target.value);else localStorage.removeItem(savedModel)}catch{report('Selection applies to this session only.')}}}>
          <option value="">Choose a local model</option>
          {localModels.map(id=><option key={id} value={id}>{id}</option>)}
        </select></label>
        <p role="status">Ollama · {localStatus||'Checking the local service…'}</p>
      </>}
      <p role="status">OpenAI · {access?accessText[access]:'Checking local configuration…'}</p>
      {external&&<div className="row">
        {(['scene','chat'] as const).map(t=><Button key={t} disabled={busy} aria-pressed={task===t}
          icon={<MotionMark icon={t==='scene'?Box:MessageCircle} kind={t==='scene'?'generation':'assistant'}/>}
          onClick={()=>{reset();choose(t)}}>{t==='scene'?'Text to scene':'Chat'}</Button>)}
      </div>}
    </article>
    {(ollama||external&&task==='chat')&&<ProductIdentity id="Nexus"/>}
    {ollama&&<Memory busy={busy||prompt.length>358} apply={text=>{reset();write(text+"\n"+prompt)}}/>}
    {ollama&&<LocalReader busy={busy} onExcerpt={text=>{reset();write(text)}}/>}
    <Archive turns={history} busy={busy} restore={items=>{reset();include(false);remember(items);write('')}}/>
    <Research insert={ollama&&!busy?text=>{reset();write(text)}:undefined}/>
    <VoicePanel busy={busy} answer={previous?.answer??''} command={command} write={text=>{reset();write(text)}}/>
    {previous&&<article>
      <h2>Conversation · this tab</h2>
      <TurnLibrary history={history} update={remember} busy={busy} edit={text=>{reset();write(text)}}/>
      {ollama&&<label><input type="checkbox" checked={context} disabled={busy} onChange={e=>include(e.target.checked)}/> Include up to three recent same-model excerpts</label>}
      {context&&ollama&&<p>{used?'Context ready · same model only':'Context omitted · use the same model and a shorter prompt.'}</p>}
      <Button disabled={busy} onClick={()=>{remember([]);include(false);write('');reset()}}>Clear conversation</Button>
    </article>}
    <form className="creator-dock LiquidGlassDock" onSubmit={e=>{e.preventDefault();void run()}}>
      {ollama&&<>
        <label>Reply language<select value={language} disabled={busy} onChange={e=>setLanguage(e.target.value)}>
          <option value="">Model default</option>{['English','Hindi','Hinglish'].map(x=><option key={x}>{x}</option>)}
        </select></label>
        <label>Explanation depth<select value={depth} disabled={busy} onChange={e=>setDepth(e.target.value)}>
          <option value="">Model default</option>{['Brief','Beginner','Advanced'].map(x=><option key={x}>{x}</option>)}
        </select></label>
        <small>{input.length}/600 including instructions. {input.length>600?'Shorten the prompt.':'Language quality depends on the selected model.'}</small>
      </>}
      <label>Prompt<textarea rows={3} maxLength={600} disabled={busy} value={prompt}
        placeholder={ollama?'Ask your local model…':external&&task==='chat'?'How can I light a crystal?':'A rotating blue crystal'}
        onChange={e=>{reset();write(e.target.value)}}/></label>
      {engine==='rules'&&<p>English or Hinglish. Processed in this tab without a model.</p>}
      {external&&<label className="hub-consent"><input type="checkbox" disabled={busy} checked={consent}
        onChange={e=>approve(e.target.checked)}/> Send this prompt to OpenAI · {engine} for one paid request. No project files. Cancelling may still incur charges.</label>}
      <div className="row">
        {engine!=='device'&&<MetalAction disabled={!ready} busy={busy}
          >{retry?'Retry':ollama?'Send to Ollama':external?'Send to OpenAI':'Preview'}</MetalAction>}
        {busy&&<Button onClick={()=>{reset();offer(true);report('Request cancelled.');if(external)reconnect()}}>Cancel</Button>}
        {patch&&<><Button onClick={()=>{w.patch(patch);reset();report('Scene applied.')}}>Apply</Button><Button onClick={reset}>Discard</Button></>}
      </div>
      {message&&<p className="hub-result" role="status">{message}</p>}
    </form>
    {engine==='device'&&<Assistant key={prompt} w={w} text={prompt}/>}
  </aside>
}
