import {useState} from 'react'
const habits=[
  ['Use unique account passwords','Replace a reused password with a unique one using a trusted password manager.'],
  ['Enable multi-factor authentication','Start with email. Review available second factors in the official account settings.'],
  ['Review device updates','Use the built-in updater and enable automatic security updates where supported.'],
  ['Check permissions','Remove microphone, location and camera permissions that apps no longer need.'],
  ['Review recovery options','Check your recovery contacts and keep backup codes in a private, secure location.'],
  ['Check your backups','Verify you can restore a non-sensitive test file from your backup.']
]
const lessons=[
  ['Written scope','A school invites a team to review one training application. An unrelated service appears in the project notes.',
    'Pause and confirm written scope','Assume it is also included','Permission applies only to the agreed systems and activities. Clarify the boundary before continuing.'],
  ['Responsible disclosure','A practice site accidentally displays a private record. What belongs in your first report?',
    'A minimal, redacted description through the approved channel','A public copy of the record','Stop, avoid collecting additional information and report privately to the designated owner.'],
  ['Least privilege','A fictional project volunteer only needs to read a shared handbook.',
    'Give access to the handbook only','Grant full workspace administration','Limit access to the task and remove it when the task ends.'],
  ['Evidence handling','An incident coordinator needs an integrity check for an authorized copy.',
    'Compare the copy with a trusted SHA-256 digest','Rely on the visible file name','Use the approved reference and record the result. A matching digest cannot prove a file is safe.']
]
function read(key:string,max:number){
  try{
    const list=JSON.parse(localStorage.getItem(key)||'[]')
    if(Array.isArray(list))return Array.from({length:max},(_,i)=>i).filter(i=>list.includes(i))
  }catch{/* Session fallback */}
  return []
}
export default function Protection({academy=false}:{academy?:boolean}){
  const key=academy?'cyvora.lessons.v1':'cyvora.shield.v1'
  const items=academy?lessons:habits
  const [done,set]=useState(()=>read(key,items.length))
  const [i,open]=useState(()=>Math.max(0,items.findIndex((_,j)=>!done.includes(j))))
  const [answer,choose]=useState('')
  const [error,warn]=useState(false)
  const [title,scenario,good,other,reason]=lessons[i]??[]
  function save(next:number[]){
    set(next)
    try{localStorage.setItem(key,JSON.stringify(next));warn(false)}catch{warn(true)}
  }
  const next=items.findIndex((_,j)=>!done.includes(j))
  function go(index:number){open(index);choose('')}
  return <div className="cy-grid"><section>
    <small>{academy?'Fictional cases · Defensive education':'Self-assessment · No device scan'}</small>
    <h2>{academy?'Responsible practice':'Protection checklist'}</h2>
    <p>{done.length} of {items.length} {academy?'lessons solved':'habits confirmed'} · {error?'Session only':'Stored in this browser'}</p>
    <progress value={done.length} max={items.length} aria-label="Progress"/>
    {items.map(([name],j)=><button className="cy-answer" key={name} aria-pressed={i===j} onClick={()=>go(j)}>{done.includes(j)?'✓ ':''}{name}</button>)}
    <button disabled={!done.length} onClick={()=>{if(confirm('Clear progress for this tool?')){save([]);go(0)}}}>Reset progress</button>
    </section><section>
    {academy?<><small>Lesson {i+1}</small><h2>{title}</h2><p>{scenario}</p>
      {(i%2?[good,other]:[other,good]).map(a=><button key={a} className="cy-answer" aria-pressed={a===answer}
        onClick={()=>{choose(a);if(a===good&&!done.includes(i))save([...done,i])}}>{a}</button>)}
      {answer&&<p role="status">{answer===good?'Correct. ':'Review your choice. '}{reason}</p>}</>:
      <><small>Personal action plan</small><h2>{habits[i][0]}</h2><p>{habits[i][1]}</p>
      <button aria-pressed={done.includes(i)} onClick={()=>save(done.includes(i)?done.filter(x=>x!==i):[...done,i])}>{done.includes(i)?'Undo confirmation':'Mark complete'}</button>
      <p>Only checkmarks are saved. Never enter passwords or codes here.</p></>}
    {next===-1?<p role="status" className="cy-win">{academy?'All lessons solved. Practice in Arena.':'Checklist complete. Review periodically.'}</p>:
      next!==i&&<button onClick={()=>go(next)}>Next unfinished</button>}
    <p><a href={academy?'#/security/arena':'https://www.cisa.gov/secure-our-world'} rel="noreferrer">{academy?'Open Arena →':'CISA · Secure Our World ↗'}</a></p>
  </section></div>
}
