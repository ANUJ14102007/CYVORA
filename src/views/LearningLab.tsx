import {useState} from 'react'
import {SCENARIOS} from '../data/mergedScenarios'
import {GLOSSARY} from '../data/mergedGlossary'
import {download} from '../hooks/useWorkspace'
const key='cyvora.learning-lab.1'
type Answers=Record<string,Record<string,string>>
function read():Answers {try{return clean(JSON.parse(localStorage.getItem(key)||'{}'))}catch{return {}}}
function clean(value:unknown):Answers {
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid learning progress.')
 const out:Answers={}
 for(const s of SCENARIOS){const a=(value as Answers)[s.slug];if(!a||typeof a!=='object')continue;out[s.slug]={};for(const step of s.steps){if(step.options.some(o=>o.id===a[step.id]))out[s.slug][step.id]=a[step.id]}}
 return out
}
export default function LearningLab(){
 const [answers,setAnswers]=useState(read),[slug,select]=useState(SCENARIOS[0].slug),[message,say]=useState(''),[query,search]=useState('')
 const scenario=SCENARIOS.find(s=>s.slug===slug)!,a=answers[slug]||{}
 const done=scenario.steps.every(s=>a[s.id])
 const score=scenario.steps.filter(s=>s.options.find(o=>o.id===a[s.id])?.correct).length
 function save(next:Answers){localStorage.setItem(key,JSON.stringify(next));setAnswers(next)}
 return <section className="prism" aria-label="Merged learning lab"><h2>Learning lab</h2><p>SIMULATED · Three decision-based scenarios from the Security Overview workspace. Progress stays on this device. Use Settings → Cloud for combined learning sync, or export it for transfer.</p>
 <label>Scenario<select value={slug} onChange={e=>select(e.target.value)}>{SCENARIOS.map(s=><option key={s.slug} value={s.slug}>{s.title} · {s.difficulty}</option>)}</select></label>
 <h3>{scenario.title}</h3><p>{scenario.summary}</p><ul>{scenario.objectives.map(s=><li key={s}>{s}</li>)}</ul>
 {scenario.steps.map((step,i)=><details key={step.id} open={i===0||!!a[step.id]}><summary>{i+1}. {step.heading}{a[step.id]?' · Answered':''}</summary><p>{step.prompt}</p>{step.artifact&&<blockquote><strong>{step.artifact.label}</strong>{step.artifact.lines.map((line,n)=><p key={n} style={{whiteSpace:'pre-wrap'}}>{line.label&&<b>{line.label}: </b>}{line.text}</p>)}</blockquote>}<fieldset disabled={!!a[step.id]}><legend>Choose your response</legend>{step.options.map(o=><label key={o.id}><input type="radio" name={slug+step.id} checked={a[step.id]===o.id} onChange={()=>{try{save({...answers,[slug]:{...a,[step.id]:o.id}});say(o.feedback)}catch{say('Browser storage unavailable. Answer was not saved.')}}}/>{o.label}</label>)}</fieldset>{a[step.id]&&<p>{step.options.find(o=>o.id===a[step.id])?.feedback}<br/>{step.takeaway}</p>}</details>)}
 {done&&<div><h3>Debrief · {score}/{scenario.steps.length} recommended decisions</h3>{scenario.debrief.map(d=><div key={d.heading}><h4>{d.heading}</h4><p>{d.body}</p></div>)}</div>}
 <button onClick={()=>{try{save({...answers,[slug]:{}});say('Scenario reset for another attempt.')}catch{say('Reset could not be saved.')}}}>Retry scenario</button>
 <button onClick={()=>download(new Blob([JSON.stringify(answers,null,2)],{type:'application/json'}),'CYVORA-learning-lab.json')}>Export progress</button>
 <label>Restore progress JSON<input type="file" accept=".json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{if(f.size>100000)throw Error('Progress file is too large.');const incoming=clean(JSON.parse(await f.text()));const merged={...answers};for(const [s,steps] of Object.entries(incoming))merged[s]={...steps,...answers[s]};save(merged);say('Progress merged; existing answers preserved.')}catch(err){say(err instanceof Error?err.message:'Restore failed.')}}}/></label>
 <h3>Security field guide</h3><label>Find a concept<input value={query} onChange={e=>search(e.target.value)}/></label>
 {GLOSSARY.filter(g=>(g.term+' '+g.aliases.join(' ')).toLowerCase().includes(query.toLowerCase())).map(g=><details key={g.slug}><summary>{g.term} · {g.category}</summary><p>{g.what}</p><p>{g.why}</p><ul>{g.safeSteps.map(s=><li key={s}>{s}</li>)}</ul><p>{g.reviewNote}</p></details>)}<p role="status">{message}</p></section>
}
