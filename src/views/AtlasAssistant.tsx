import {redact} from '../utils/sentinel'
import {useChatRole} from '../hooks/useChatRole'
import {evidencePrompt,safeAnswer} from '../utils/atlasAnalysis'
import {ShieldQuestion} from 'lucide-react'
import {MotionMark} from '../components/MotionMark'
import {useEffect,useRef,useState} from 'react'
import {discoverLocal,infer} from '../utils/hubClient'

export default function AtlasAssistant({title,evidence,source}:{title:string;evidence:string;source?:string}){
  const [opened,activate]=useState(false)
  const [models,set]=useState<string[]>([])
  const [model,choose]=useState('')
  const [language,languageTo]=useState('English')
  const [question,ask]=useState('')
  const [task,change]=useState('Explain simply')
  const [turns,save]=useState<string[]>([])
  const [status,tell]=useState('Checking Ollama…')
  const [draft,stream]=useState('')
  const [attempt,retry]=useState(0)
  const controller=useRef<AbortController|null>(null)
  const role=useChatRole(models,model)
  const busy=status==='Processing locally' || status==='Streaming'
  useEffect(()=>{
    if(!opened)return
    const c=new AbortController()
    discoverLocal(c.signal).then(names=>{
      if(!c.signal.aborted){set(names);tell(names.length?'Select a local model':'Unavailable · No compatible local model')}
    }).catch(error=>{if(!c.signal.aborted)tell(error instanceof Error&&error.message.startsWith('Rate limited')?'Rate limited · Refresh models later':'Offline · Use the source guidance above')})
    return ()=>{c.abort();controller.current?.abort()}
  },[attempt,opened])
  function clear(){
    controller.current?.abort();controller.current=null
    save([]);stream('');ask('');tell('Cleared')
  }
  async function submit(){
    if(controller.current||!role.ready||!models.includes(model))return
    const clean=redact(question)
    if(clean!==question){ask(clean);tell('Sensitive fields masked. Review before submitting.');return}
    const active=new AbortController()
    controller.current=active
    tell('Processing locally');stream('')
    const prompt=evidencePrompt(language,task,evidence,(turns.at(-1)||'').split('\n')[0],question)
    try{
      const reply=await infer({model,prompt},active.signal,text=>{if(!active.signal.aborted){tell('Streaming');stream(safeAnswer(text,title)?redact(text):'Checking source…')}})
      if(active.signal.aborted||reply.task!=='chat')return
      if(!safeAnswer(reply.output,title)){tell('Unsupported reference or claim withheld · Retry with a narrower question');return}
      save(prev=>[...prev.slice(-3),[question||task,model,redact(reply.output)].join('\n')])
      ask('');tell('Complete · Verify against the source')
    }catch(error){
      const reason=error instanceof Error&&['Request timed out.','Request limit reached.','Provider disabled.'].includes(error.message)?error.message:'Unavailable'
      if(!active.signal.aborted)tell(reason+' · Retry or review source guidance')
    }
    finally{if(controller.current===active){controller.current=null;stream('')}}
  }
  return <details className="at-ai" onToggle={e=>{if(e.currentTarget.open)activate(true)}}><summary><MotionMark kind="assistant" icon={ShieldQuestion}/> AI assistant · {title}</summary>
    <p>Ollama only · Sends a short source excerpt, your question and previous topic locally. Leave out private data. Confidence uncalibrated. Check every interpretation.</p>
    <details><summary>Evidence used for this answer</summary><p>{evidence.slice(0,220)}</p></details>
    <label>Installed model<select disabled={busy} value={model} onChange={e=>{clear();choose(e.target.value)}}><option value="">Choose model</option>{models.map(m=><option key={m}>{m}</option>)}</select></label>
    <div className="cy-row"><label>Language<select disabled={busy} value={language} onChange={e=>languageTo(e.target.value)}><option>English</option><option>Hinglish</option><option>Hindi</option></select></label>
    <label>Task<select disabled={busy} value={task} onChange={e=>change(e.target.value)}>{['Explain simply','Summarize timeline','Define terms','Draft report','Remediation checklist','Suggest a lesson','Explain anomalies'].map(t=><option key={t}>{t}</option>)}</select></label></div>
    {turns.map((text,i)=><p className="cy-message" key={i}>{text}<br/>{source?<a href={source} target="_blank" rel="noreferrer">Source · {title} ↗</a>:<small>Source · Frozen local HTTP sample</small>}</p>)}
    {!!turns.length&&<button onClick={()=>{
      const file=new Blob(['CYVORA Atlas · Powered by ANUJ GOYAL',title,source||'Historical API sample',evidence,'Unverified local AI interpretation',turns.at(-1)!].map(t=>t+'\n'),{type:'text/plain'})
      const a=document.createElement('a')
      a.href=URL.createObjectURL(file);a.download='CYVORA-Atlas-report.txt';a.click()
      setTimeout(()=>URL.revokeObjectURL(a.href),1000)
    }}>Export last answer &amp; source</button>}
    <label>Follow-up question<input disabled={busy} maxLength={110} value={question} onChange={e=>ask(e.target.value)}/></label>
    <div className="cy-row">{busy?<button onClick={()=>{controller.current?.abort();controller.current=null;stream('');tell('Stopped')}}>Stop</button>:
    <button disabled={!role.ready} onClick={submit}>{/Retry|Stopped/.test(status)?'Retry':'Ask Ollama'}</button>}
    <button onClick={clear}>Clear conversation</button>
    <button disabled={busy} onClick={()=>{clear();choose('');set([]);tell('Checking Ollama…');retry(n=>n+1)}}>Refresh models</button></div>
    <p role="status">{model?role.note+' · ':''}{status}</p>{draft&&<p className="cy-message">{draft}</p>}
  </details>
}
