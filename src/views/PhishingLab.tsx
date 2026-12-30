import {passive} from '../utils/guard'
import {redact} from '../utils/sentinel'
import {assessments,guardHistory,remember} from '../utils/hubHistory'
import {Fragment,useMemo,useState} from 'react'
import {inspectMessage} from '../utils/securityLabs'

const example='Urgent! Your profile will be locked. Click here to claim your prize. — Support Team'
export default function PhishingLab({explain}:{explain?:(text:string)=>void}){
  const [saved,notice]=useState('')
  const [text,set]=useState('')
  const [active,pick]=useState('')
  const [answer,choose]=useState('')
  const hits=useMemo(()=>inspectMessage(text),[text])
  const details=useMemo(()=>passive(text),[text])
  const unique=Array.from(new Map(hits.map(m=>[m.title,m])).values())
  function update(value:string){notice('');set(value);pick('');choose('')}
  return <div className="cy-grid">
    <section><small>Local rules · English + Hinglish</small><h2>Inspect a message</h2>
    <p>Paste only redacted text. Remove codes, passwords, account details and personal information first. No message text is uploaded or saved.</p>
    <textarea aria-label="Redacted message"  autoComplete="off" spellCheck={false} placeholder="Enter redacted text…" value={text} maxLength={5000} onChange={e=>{notice('');update(e.target.value)}}/>
    <div className="cy-row"><button onClick={()=>{notice('');update(example)}}>Try a fictional case</button><button onClick={()=>update('')}>Clear</button></div>
    {text.trim()&&text!==example&&<><button disabled={saved==='Saved locally'} onClick={()=>{
      const ok=remember(assessments,[{time:Date.now(),count:unique.length},...guardHistory()].slice(0,5))
      notice(ok?'Saved locally':'Storage unavailable')
    }}>Save assessment count</button><small role="status">{saved||'Optional · Only time and pattern count are kept on this device. Last five only.'}</small></>}
    {text===example&&<><h3>Simulation · What comes first?</h3>{['Follow the link','Check through the official app'].map(a=><button key={a} onClick={()=>choose(a)}>{a}</button>)}<p role="status">{answer&&(answer.startsWith('Check')?'Correct. Verify independently before responding.':'Try again. An unexpected link can mislead you.')}</p></>}
    </section>
    <section><small>Evidence · No probability estimate</small><h2 aria-live="polite">{unique.length} warning patterns</h2>
    <p className="cy-message">{hits.map((m,i)=><Fragment key={m.start}>{text.slice(i?hits[i-1].end:0,m.start)}<mark data-active={!active||active===m.title}>{text.slice(m.start,m.end)}</mark></Fragment>)}{text.slice(hits.at(-1)?.end??0)}</p>
    {unique.map(m=><button className="cy-answer" key={m.title} aria-pressed={active===m.title} onClick={()=>pick(active===m.title?'':m.title)}>{m.title} · {hits.filter(x=>x.title===m.title).length}<br/>{m.tip}</button>)}
    {text&&<>
    <h3>Passive link and email review</h3>
    <p>Sender domain · {details.sender??'Unknown'} · Display names are unverified.</p>
    <p>Hostnames · {details.domains.join(' · ')||'None found'}. Check the hostname before the path. Nothing is opened.</p>
    {details.clues.map(c=><p key={c}>{c}</p>)}
    <button onClick={()=>{update(redact(text));notice('Masking is partial. Review details manually.')}}>Mask common sensitive fields</button>
    {explain&&<button onClick={()=>explain('Explain these message awareness categories · '+[...unique.map(h=>h.title),...details.clues].join(', ').slice(0,126))}>Explain clues locally</button>}
    <details><summary>Email authentication</summary>SPF checks sending servers. DKIM signs message content. DMARC checks domain alignment. Pasted text cannot verify them. Report suspicious messages through your provider.</details>
    </>}
    <p>Patterns can miss scams or flag legitimate text. Check the full sender address and verify through a trusted channel. Links remain plain text.</p></section>
  </div>
}
