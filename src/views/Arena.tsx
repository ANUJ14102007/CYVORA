import {useState,useEffect} from 'react'

const cases=[
  ['Phishing','Which message needs independent verification?','A surprise prize asking for a sign-in code','A newsletter listing public opening times','Sign-in codes belong only in the trusted sign-in flow.'],
  ['Permissions','A torch app requests contact access. What would you do?','Deny unnecessary access','Allow every permission','The stated task needs no address book.'],
  ['Account safety','How should two club accounts be protected?','Unique credentials and a second factor','One shared password','Separate credentials limit the impact of reuse.'],
  ['Privacy','A form asks for optional identity details.','Share only necessary fields','Complete every field','Minimize the information retained by others.'],
  ['Social engineering','A caller claims to manage the help desk and wants an urgent exception.','Use a known help desk contact','Trust the displayed number','Caller identity needs independent verification.'],
  ['Concept match','Which activity checks integrity?','Comparing a file hash to a trusted digest','Renaming the file','A digest comparison checks whether content matches the reference.'],
  ['AI literacy','An AI summary cites an unfamiliar policy.','Read the original policy','Trust confident wording','Generated citations may be incorrect. Check the primary source.'],
  ['Organization','A fictional school plans for data loss.','Test restoring protected backups','Keep the only copy on a shared desktop','Restoration tests reveal unusable backups before an emergency.'],
  ['Event review','A log contains several failed sign-ins. What is established?','The attempts failed','The account was taken over','Failure alone does not establish successful access.'],
  ['Incident response','A team notices unexpected account changes.','Preserve records and notify the responsible team','Erase the records','Preserve evidence for authorized review and follow the response plan.']
]
const key='nexus.arena.v1'
function load():number[]{
  try{const data:unknown=JSON.parse(localStorage.getItem(key)||'[]')
    if(Array.isArray(data))return cases.flatMap((_,i)=>data.includes(i)?[i]:[])
  }catch{/* Storage can be disabled. */}
  return []
}
export default function Arena(){
  const [done,set]=useState(load)
  const [index,go]=useState(()=>Math.max(0,cases.findIndex((_,i)=>!done.includes(i))))
  const [answer,pick]=useState('')
  const [seconds,time]=useState<number|null>(null)
  const [failed,warn]=useState(false)
  const [title,prompt,correct,other,reason]=cases[index]
  const count=done.length
  const choices=[1,3,4,7,9].includes(index)?[other,correct]:[correct,other]
  useEffect(()=>{
    if(answer||!seconds)return
    const t=setInterval(()=>{if(!document.hidden)time(seconds-1)},1000)
    return ()=>clearInterval(t)
  },[seconds,answer])
  function open(i:number){go(i);pick('');time(seconds===null?null:30)}
  function choose(a:string){
    pick(a)
    if(a!==correct||done.includes(index))return
    const next=[...done,index];set(next)
    try{localStorage.setItem(key,JSON.stringify(next));warn(false)}catch{warn(true)}
  }
  return <div className="cy-grid">
    <section><small>Simulation · {index<4?'Beginner':index<7?'Intermediate':'Advanced'}</small>
    <h2>{title}</h2><p>{prompt}</p>
    {choices.map(a=><button className="cy-answer" key={a} disabled={!!answer||seconds===0} aria-pressed={answer===a} onClick={()=>choose(a)}>{a}</button>)}
    <p role="status">{answer?(answer===correct?'Correct. ':'Review. ')+reason:seconds===0?'Time is up. Try again.':'Choose one response.'}</p>
    <div className="cy-row"><button onClick={()=>open(index)}>Retry</button><button onClick={()=>open((index+1)%cases.length)}>Next case</button>
    <button disabled={!!answer} aria-pressed={seconds!==null&&seconds>0} onClick={()=>time(seconds===null||seconds===0?30:null)}>{seconds===null?'Start 30s timer':seconds===0?'Restart 30s timer':seconds+'s · Turn off'}</button></div>
    </section>
    <section>{count===cases.length&&<div className="cy-win" role="status"><small>Simulation complete</small><h2>Guardian badge earned</h2>All ten cases solved · {count*10} XP</div>}<small>{failed?'Session only':'Local progress'} · {count*10} XP</small>
    <h2>{count===10?'Guardian':count>=5?'Analyst':'Observer'} · {count}/{cases.length}</h2>
    <progress value={count} max={cases.length} aria-label="Cases solved"/>
    <p>{count>=4?'◆ Awareness badge':'Solve four cases for your first badge'} {count===10&&' · ◆ Response badge'}</p>
    <div className="cy-row">{cases.map(([name],i)=><button key={name} aria-pressed={index===i} onClick={()=>open(i)}>{done.includes(i)?'✓ ':''}{name}</button>)}</div>
    </section></div>
}
