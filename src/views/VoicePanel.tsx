import {Orb} from './Orb'
import {useEffect,useRef,useState} from 'react'
import {claimVoice} from '../hooks/useLocalVoiceCommands'
import {voiceAction} from '../utils/voiceRegistry'
import {mountSpeech} from '../../verification/voice-local.js'
import markup from '../../verification/voice-local.html?raw'

type Props={busy:boolean,answer:string,write:(text:string)=>void,command:(text:string)=>void}
export function VoicePanel({busy,answer,write,command}:Props){
  const root=useRef<HTMLDivElement>(null)
  const active=useRef<SpeechSynthesisUtterance|null>(null)
  const [status,setStatus]=useState('')
  const [candidate,review]=useState('')
  const action=voiceAction(candidate)
  const [speaking,speak]=useState(false)
  const [paused,pause]=useState(false)
  const [pitch,setPitch]=useState(1)
  const [rate,setRate]=useState(1),[volume,setVolume]=useState(1)
  const [voices,list]=useState<SpeechSynthesisVoice[]>([])
  const [selected,choose]=useState('')
  const [expanded,expand]=useState(false)
  useEffect(()=>{
    const synth=window.speechSynthesis
    if(!synth)return
    const sync=()=>list(synth.getVoices().filter(v=>v.localService))
    sync()
    synth.addEventListener('voiceschanged',sync)
    return ()=>synth.removeEventListener('voiceschanged',sync)
  },[])
  useEffect(()=>{
    const host=root.current!
    const source=new DOMParser().parseFromString(markup,'text/html').querySelector('main')!
    source.querySelectorAll('h1,p:first-of-type,p:last-of-type').forEach(el=>el.remove())
    host.replaceChildren(...Array.from(source.children))
    const dispose=mountSpeech(host,claimVoice)
    return ()=>{dispose();host.replaceChildren()}
  },[])
  function read(){
    const synth=window.speechSynthesis
    if(!synth||!answer){setStatus('Speech playback unavailable. Read the text instead.');return}
    const code=root.current?.querySelector<HTMLSelectElement>('#locale')?.value
    const lang=code==='mixed'?'en-IN':code||'en-IN'
    const voice=synth.getVoices().find(v=>v.localService&&(selected?v.voiceURI===selected:v.lang.toLowerCase().startsWith(lang.slice(0,2))))
    if(!voice){setStatus('No local playback voice for this language. Install a system voice or read the text.');return}
    const utterance=new SpeechSynthesisUtterance(answer.slice(0,3000))
    utterance.pitch=pitch;utterance.rate=rate
    utterance.volume=volume
    utterance.voice=voice
    utterance.lang=voice.lang
    const release=claimVoice(stop)
    const timer=setTimeout(stop,180000)
    function stop(){
      if(active.current!==utterance)return
      active.current=null
      clearTimeout(timer)
      release()
      utterance.onend=utterance.onerror=null
      synth.cancel()
      if(synth.paused)synth.resume()
      pause(false)
      speak(false)
      setStatus('')
    }
    active.current=utterance
    utterance.onend=stop
    utterance.onerror=()=>{stop();setStatus('Voice playback failed. Try another installed voice.')}
    speak(true)
    setStatus('Speaking · '+voice.name)
    try{synth.speak(utterance)}catch{stop();setStatus('Speech synthesis unavailable.')}
  }
  useEffect(()=>{
    const cancel=()=>{if(active.current)claimVoice(()=>{})()}
    const hide=()=>{if(document.hidden)cancel()}
    document.addEventListener('visibilitychange',hide)
    return ()=>{document.removeEventListener('visibilitychange',hide);cancel()}
  },[])
  useEffect(()=>{if(!answer&&active.current)claimVoice(()=>{})()},[answer])
  const final=()=>root.current?.querySelector('#final')?.textContent?.trim()||''
  return <article className="voice-panel" data-mode={speaking?paused?'Paused':'Speaking':busy?'Processing':'Idle'}>
    <h2>Voice assistant</h2>
    <div className={'nx-orbit'+(expanded?' expanded':'')} aria-hidden="true"><Orb active={busy||(speaking&&!paused)}/><i/><i/><i/></div>
    <button aria-expanded={expanded} onClick={()=>expand(!expanded)}>{expanded?'Compact orb':'Expand orb'}</button>
    <small> Session indicator · input amplitude is measured only during the input test.</small>
    <p>Choose Ollama above for local chat. Review your transcript before sending. You can always type below.</p>
    <div className="speech-wave" aria-hidden="true">{[1,2,3,4,5,6,7].map(i=><i key={i} style={{animationDelay:i*-.13+'s'}}/>)}</div>
    <div ref={root} className="speech-tools"/>
    <details><summary>Local speech playback</summary>
      <label>Pitch · {pitch.toFixed(1)}<input type="range" min="0.5" max="1.5" step="0.1" value={pitch} disabled={speaking} onChange={e=>setPitch(+e.target.value)}/></label>
      <label>Output voice<select disabled={speaking} value={selected} onChange={e=>choose(e.target.value)}>
        <option value="">Match test language</option>
        {voices.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name} · {v.lang}</option>)}
      </select></label>
      {!voices.length&&<p>No local system voices detected.</p>}
      <label>Speed {rate}×<input type="range" min=".5" max="2" step=".1" disabled={speaking} value={rate} onChange={e=>setRate(Number(e.target.value))}/></label>
      <label>Volume {Math.round(volume*100)}%<input type="range" min=".1" max="1" step=".1" disabled={speaking} value={volume} onChange={e=>setVolume(Number(e.target.value))}/></label>
    </details>
    <div className="row">
      <button disabled={busy} onClick={()=>{const text=final();if(text)write(text.slice(0,600));setStatus(text?'Prompt filled. Review before sending.':'Record a final phrase first.')}}>Use transcript</button>
      <button disabled={busy} onClick={()=>{const text=final();review(text);setStatus(voiceAction(text)?'Review the action below.':'Try “Open Atlas”, “Pause animation” or “Change theme”.')}}>Review command</button>
      {action&&<button disabled={busy} onClick={()=>{review('');command(candidate);setStatus(action.label)}}>Confirm · {action.label}</button>}
      {action&&<button onClick={()=>review('')}>Discard command</button>}
      {answer&&<button disabled={speaking||busy} onClick={read}>Read / repeat response</button>}
      {speaking&&<button onClick={()=>{
        if(paused)window.speechSynthesis.resume()
        else window.speechSynthesis.pause()
        pause(!paused)
        setStatus(paused?'Playback resumed':'Playback paused')
      }}>{paused?'Resume playback':'Pause playback'}</button>}
      {speaking&&<button onClick={()=>claimVoice(()=>{})()}>Stop speaking</button>}
    </div>
    <p role="status">{busy?'Processing request…':status}</p>
  </article>
}
