import {memo,useEffect,useRef,useState} from 'react'

type Recognition={processLocally:boolean;lang:string;start:()=>void;stop:()=>void;abort:()=>void;onresult:(e:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void;onerror:()=>void;onend:()=>void}
type Engine=new()=>Recognition
export function Voice({language,answer,append,notify,state}:{language:string;answer:string;append:(s:string)=>void;notify:(s:string)=>void;state:(s:string)=>void}){
 const [speed,change]=useState(1)
 const [reading,read]=useState('')
 const [listening,listen]=useState(false)
 const device=window as Window&{SpeechRecognition?:Engine;webkitSpeechRecognition?:Engine}
 const Engine=device.SpeechRecognition??device.webkitSpeechRecognition
 const mic=useRef<Recognition|null>(null)
 const speech=useRef<SpeechSynthesisUtterance|null>(null)
 const locale=language==='English'?'en':'hi'
 useEffect(()=>()=>{const r=mic.current;mic.current=null;r?.abort();if(speech.current){speech.current=null;window.speechSynthesis.cancel()}},[])
 function stop(){
   if(speech.current){speech.current=null;window.speechSynthesis.cancel()}
   read('');state('')
 }
 function speak(){
   const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.startsWith(locale))
   if(!voice){notify('No local voice available for this language.');return}
   const u=new SpeechSynthesisUtterance(answer)
   u.voice=voice;u.lang=voice.lang;u.rate=speed
   speech.current=u
   u.onend=()=>{if(speech.current===u)stop()}
   u.onerror=()=>{if(speech.current===u){stop();notify('Speech unavailable')}}
   state('Speaking');read('Speaking');window.speechSynthesis.speak(u)
 }
 function start(){
   if(!Engine||mic.current)return
   try{
     const r=new Engine()
     if(!('processLocally' in r))throw Error()
     r.lang=locale==='hi'?'hi-IN':'en-US';r.processLocally=true
     if(!r.processLocally)throw Error()
     r.onresult=e=>{if(mic.current===r)append(e.results[0][0].transcript)}
     r.onend=()=>{if(mic.current===r){mic.current=null;listen(false);state('')}}
     r.onerror=()=>{if(mic.current===r){notify('Check microphone permission and installed language support. Type instead.');r.onend()}}
     mic.current=r;r.start();listen(true);state('Listening')
   }catch{mic.current=null;notify('On-device recognition unavailable. Type instead.')}
 }
 return <details><summary>Voice · Local only {listening?' • Listening':reading}</summary>
 <small>Hold to dictate into the draft. Release to stop. No audio saved. Text follows conversation settings.</small>
 <div className="cy-row">{Engine&&'processLocally' in Engine.prototype?<button disabled={!!reading}
 onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);start()}} onLostPointerCapture={()=>mic.current?.stop()}
 onKeyDown={e=>{if(e.key===' '&&!e.repeat){e.preventDefault();start()}}} onKeyUp={e=>{if(e.key===' ')mic.current?.stop()}}
 onBlur={()=>mic.current?.stop()}>Hold to talk</button>:<small>Local microphone recognition unavailable</small>}
 {listening&&<span className="sn-wave" role="status">Listening  ▂▅▇▃▆</span>}
 {window.speechSynthesis&&answer&&<><label>Speed<select disabled={!!reading} value={speed} onChange={e=>change(+e.target.value)}>{[.75,1,1.25,1.5].map(n=><option key={n}>{n}</option>)}</select></label>
 {!reading?<button disabled={listening} onClick={speak}>Read latest</button>:<>
 <button onClick={()=>{const pause=reading==='Speaking';if(pause)window.speechSynthesis.pause();else window.speechSynthesis.resume();read(pause?'Paused':'Speaking');state(pause?'Paused':'Speaking')}}>{reading==='Speaking'?'Pause':'Resume'}</button>
 <button onClick={stop}>Stop speaking</button></>}
 </>}</div></details>
}

function Table({lines}:{lines:string[]}){
 const [key,sort]=useState(0)
 const [head,,...rows]=lines.map(l=>l.trim().replace(/^\||\|$/g,'').split('|').map(s=>s.trim()))
 if(key)rows.sort((a,b)=>Math.sign(key)*(a[Math.abs(key)-1]??'').localeCompare(b[Math.abs(key)-1]??''))
 return <div className="sn-table"><table><thead><tr>{head.map((h,i)=><th key={i}><button onClick={()=>sort(key===i+1?-key:i+1)}>{h} ↕</button></th>)}</tr></thead>
 <tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>
}
export const ResponseText=memo(function ResponseText({text}:{text:string}){
 return <>{text.split('```').map((part,i)=>{
   if(i%2)return <pre key={i}>{part.split(/(\b(?:const|let|return|if|else|true|false|class|function|def|import)\b)/g).map((s,j)=>j%2?<b key={j}>{s}</b>:s)}</pre>
   return part.split(/\n\n+/).map((block,k)=>{
     const lines=block.trim().split('\n')
     if(lines.length>2&&lines.length<100&&lines[0].includes('|')&&/^\|?[ :|-]+$/.test(lines[1]))return <Table key={i+'-'+k} lines={lines}/>
     return <p key={i+'-'+k}>{block.split(/(\*\*[^*\n]+\*\*|`[^`\n]+`|^#{1,4} [^\n]+)/gm).map((s,j)=>j%2?s.startsWith('`')?<code key={j}>{s.slice(1,-1)}</code>:<strong key={j}>{s.replace(/^#+ |\*\*/g,'')}</strong>:s)}</p>
   })
 })}</>
})
