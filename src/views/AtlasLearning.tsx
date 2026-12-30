import {useState} from 'react'
import {localList,remember} from '../utils/hubHistory'
import Assistant from './AtlasAssistant'

const lessons=[
 ['Public advisory','A public vulnerability appears in KEV. What is known?','Exploitation has been observed publicly','This laptop was attacked','A public listing cannot establish exposure on a particular device.'],
 ['Map attribution','Two locations are connected by the exercise. What can we infer?','Only the locations chosen for practice','The origin of a real incident','No location evidence is present in this simulation.'],
 ['Service health','A fictional health check returns an error. What should you do?','Review the timestamp and compare other checks','Announce a confirmed intrusion','An HTTP response is one observation. Investigate context before classifying it.'],
 ['Updates','A notice names software you use. What comes first?','Confirm the product version with official guidance','Install an unsolicited attachment','Check the affected versions and apply updates through a trusted channel.']
]
export default function AtlasLearning({simulation=false,replay}:{simulation?:boolean;replay?:()=>void}){
 const key=simulation?'cyvora.atlas.scenarios':'cyvora.atlas.awareness'
 const [done,save]=useState(()=>[...new Set(localList(key).filter((n):n is number=>Number.isInteger(n)&&typeof n==='number'&&n>=0&&n<lessons.length))])
 const [index,select]=useState(0),[answer,choose]=useState(''),[temporary,warn]=useState(false)
 const [title,q,good,other,reason]=lessons[index]
 const advance=(n:number)=>{select(n);choose('')}
 return <article className="at-record">
 <small>{simulation?'SIMULATION · Fictional decisions':'Awareness · Practice'} · {done.length}/{lessons.length} complete {done.length===lessons.length?'· Evidence reviewer earned':''}</small>
 <progress aria-label="Learning progress" value={done.length} max={lessons.length}/>
 <label>{simulation?'Scenario':'Lesson'}<select value={index} onChange={e=>advance(+e.target.value)}>{lessons.map(([label],i)=><option key={label} value={i}>{label}</option>)}</select></label>
 <h3>{q}</h3>
 {(index%2?[good,other]:[other,good]).map(a=><button className="cy-answer" key={a} aria-pressed={answer===a} onClick={()=>{
   choose(a)
   if(a===good&&!done.includes(index)){
     const next=[...done,index];save(next);warn(!remember(key,next))
   }
 }}>{a}</button>)}
 <p role="status">{answer&&(answer===good?'Correct. ':'Try again. ')+reason}</p>
 <div className="cy-row">
 {answer===good&&<button onClick={()=>advance((index+1)%lessons.length)}>Next lesson</button>}
 <button onClick={()=>{advance(0);replay?.()}}>Replay exercise</button>
 {!!done.length&&<button onClick={()=>{save([]);warn(!remember(key,[]));advance(0)}}>Reset progress</button>}
 </div>
 {temporary&&<small>Progress applies to this session only.</small>}
 {!simulation&&<Assistant key={index} title={'Lesson · '+title} evidence={reason} source="#/security/academy"/>}
 </article>
}
