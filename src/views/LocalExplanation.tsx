import {useChatRole} from '../hooks/useChatRole'
import {useEffect,useRef,useState} from 'react'
import {ShieldQuestion} from 'lucide-react'
import {MotionMark} from '../components/MotionMark'
import {discoverLocal,infer} from '../utils/hubClient'

type Stage='idle'|'processing'|'streaming'|'completed'|'stopped'|'failed'

export default function LocalExplanation({prompt,disclosure}:{prompt:string;disclosure:string}){
  const [models,setModels]=useState<string[]>([])
  const [model,setModel]=useState('')
  const [attempt,refresh]=useState(0)
  const [availability,setAvailability]=useState('')
  const [stage,setStage]=useState<Stage>('idle')
  const [answer,setAnswer]=useState('')
  const active=useRef<AbortController|null>(null)
  const role=useChatRole(models,model)
  const busy=stage==='processing'||stage==='streaming'

  useEffect(()=>{
    const controller=new AbortController()
    discoverLocal(controller.signal).then(names=>{
      if(controller.signal.aborted)return
      setModels(names)
      setModel(current=>names.includes(current)?current:'')
      setAvailability(names.length?'Choose an installed chat model.':'UNAVAILABLE · No compatible local model found.')
    }).catch(error=>{
      if(controller.signal.aborted)return
      setModel('')
      setAvailability(error instanceof TypeError?'OFFLINE · Check the local CYVORA API.':
        error.name==='TimeoutError'?'UNAVAILABLE · Local discovery timed out.':
        'UNAVAILABLE · Check the local API and Ollama, then refresh models.')
    })
    return ()=>{controller.abort();active.current?.abort()}
  },[attempt])

  function reset(){
    active.current?.abort()
    active.current=null
    setStage('idle')
    setAnswer('')
  }

  async function ask(){
    if(active.current||!role.ready||!models.includes(model))return
    const controller=new AbortController()
    active.current=controller
    setStage('processing')
    setAnswer('')
    try{
      let receiving=false
      const reply=await infer({model,prompt},controller.signal,chunk=>{
        if(!receiving&&chunk&&!controller.signal.aborted){
          receiving=true
          setStage('streaming')
        }
      })
      if(controller.signal.aborted)return
      if(reply.task!=='chat')throw Error('Unexpected result')
      setAnswer(reply.output)
      setStage('completed')
    }catch(error){
      if(controller.signal.aborted)return
      setStage('failed')
      setAnswer(error instanceof TypeError?'OFFLINE · Check the local API and Ollama.':
        error instanceof Error&&error.name==='TimeoutError'?'Local request timed out.':
        'UNAVAILABLE · No complete answer received. Check that the selected model supports chat.')
    }finally{
      if(active.current===controller)active.current=null
    }
  }

  return <>
      <small className="cy-row"><MotionMark kind="assistant" icon={ShieldQuestion}/> Ollama · Local only</small>
      <h2>AI explanation</h2>
      <p>{disclosure}</p>
      <label>Local model
        <select value={model} disabled={busy||!models.length} onChange={e=>{reset();setModel(e.target.value)}}>
          <option value="">Select a model</option>
          {models.map(name=><option key={name} value={name}>{name}</option>)}
        </select>
      </label>
      <div className="cy-row">
        {busy?<button onClick={()=>{reset();setStage('stopped')}}>Stop</button>:
          <button disabled={!role.ready} onClick={ask}>{stage==='stopped'||stage==='failed'?'Retry':'Ask Ollama'}</button>}
        <button disabled={busy||!availability} onClick={()=>{reset();setModels([]);setAvailability('');refresh(n=>n+1)}}>Refresh models</button>
      </div>
      <p role="status" style={{overflowWrap:'anywhere'}}>
        {stage==='idle'?(!availability?'Checking local models…':model?role.note:availability):
          stage==='processing'?'Processing locally…':stage==='streaming'?'Receiving model response…':
          stage==='stopped'?'Stopped. Partial output discarded.':stage==='failed'?answer:
          'Completed · Ollama · '+model}
      </p>
      {stage==='completed'&&<>
        <strong className="cy-warn">AI suggestion · Check it against the source</strong>
        <p className="cy-message" style={{overflowWrap:'anywhere'}}>{answer}</p>
      </>}
  </>
}
