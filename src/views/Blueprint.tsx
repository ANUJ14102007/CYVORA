import {useState} from 'react'
const controls=[
 ['Collect','Limit the form to skills and goals','Full résumé, including phone and address','Only skills and goals reach the service','Unnecessary personal details travel with every request.'],
 ['Authorise','Check ownership on the server','Access depends on a hidden button','The server checks each requested record','A hidden control does not enforce ownership.'],
 ['Process','Require approval for external actions','The assistant can send results automatically','Drafts wait for recipient and content review','An incorrect suggestion could send a report to the wrong person.'],
 ['Store','Expire raw submissions after processing','Raw files remain in storage indefinitely','Raw files expire after the task ends','Old uploads add to the impact of a future data exposure.'],
 ['Observe','Keep only redacted operational records','Logs include prompts and uploaded text','Logs record timing, status and a random request ID','Logs create a second copy of the information.'],
 ['Recover','Rehearse recovery with synthetic records','Backups have never been restored','A test restore checks data and permissions','A completed backup does not prove recovery will work.']
]
export default function Blueprint(){
 const [enabled,setEnabled]=useState<number[]>([0,3]),[selected,select]=useState(1)
 const [name,action,before,after,why]=controls[selected]
 const active=enabled.includes(selected)
 return <section className="prism" aria-label="App blueprint"><h2>App blueprint</h2><p>Résumé assistant · Design simulation. These controls explain design choices; they do not change a real service.</p><output aria-live="polite">{enabled.length} / 6 controls on</output><div className="pr-controls">{controls.map(([label],i)=><button key={label} aria-pressed={selected===i} onClick={()=>select(i)}>{label} · {enabled.includes(i)?'On':'Off'}</button>)}</div><h3>{name}: {action}</h3><p>{why}</p><dl><dt>Without control</dt><dd>{before}</dd><dt>With control</dt><dd>{after}</dd></dl><button onClick={()=>setEnabled(active?enabled.filter(i=>i!==selected):[...enabled,selected])}>{active?'Disable':'Enable'} control</button><div className="pr-controls"><button onClick={()=>setEnabled([0,1,2,3,4,5])}>Apply all controls</button><button onClick={()=>{setEnabled([0,3]);select(1)}}>Reset blueprint</button><a href="#/security/arena">Try a decision scenario</a></div><p>{enabled.length===6?'All example controls enabled. A real release still requires testing and review.':'Next review: '+controls.find((_,i)=>!enabled.includes(i))?.[1]}</p></section>
}
