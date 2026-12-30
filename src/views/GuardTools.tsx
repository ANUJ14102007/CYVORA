import {useState} from 'react'
import {generate,strength,challenges,streak} from '../utils/guard'

export function Password(){
 const [value,set]=useState(''),[length,size]=useState(22),[visible,show]=useState(false)
 const [classes,change]=useState([true,true,true,true]),[notice,notify]=useState('')
 const result=strength(value)
 return <section><h2>Password practice</h2><p>Use a fictional example. Never enter a real password. Nothing is saved or sent.</p>
 <label>Example only<input type={visible?'text':'password'} value={value} autoComplete="off" spellCheck={false} maxLength={200} onChange={e=>{notify('');set(e.target.value)}}/></label>
 <p>{result.label} · {result.length} characters · {result.classes} groups</p>
 <p>{result.common&&'Common sequence detected. '}{result.repeated&&'Repetition detected. '}Try a unique phrase with several unrelated words. This estimate cannot predict cracking time.</p>
 <label>Generated length · {length}<input type="range" min="12" max="64" value={length} onChange={e=>size(+e.target.value)}/></label>
 <div className="cy-row">{['Lowercase','Uppercase','Digits','Symbols'].map((v,i)=><button key={v} aria-pressed={classes[i]} onClick={()=>change(classes.map((b,j)=>i===j?!b:b))}>{v}</button>)}</div>
 <div className="cy-row"><button disabled={!classes.some(Boolean)} onClick={()=>{set(generate(length,classes));notify('Generated locally')}}>Generate</button>
 <button onClick={()=>show(!visible)}>{visible?'Hide example':'Reveal example'}</button>
 <button disabled={!value} onClick={async()=>{try{await navigator.clipboard.writeText(value);notify('Copied. Clear your clipboard when finished.')}catch{notify('Clipboard permission unavailable')}}}>Copy example</button>
 <button onClick={()=>{set('');show(false);notify('Cleared')}}>Clear example</button></div>
 <p role="status">{notice}</p></section>
}

export function Privacy({record}:{record:()=>void}){
 const [data,set]=useState<string[]>([])
 async function check(){
   const rows=await Promise.all((['camera','microphone','notifications'] as const).map(async name=>{
     try{return name+' · '+(await navigator.permissions.query({name})).state}catch{return name+' · unavailable'}
   }))
   try{const bytes=(await navigator.storage.estimate()).usage
     if(typeof bytes==='number')rows.push('Origin storage estimate · '+Math.round(bytes/1024)+' KiB')
   }catch{rows.push('Storage estimate unavailable')}
   set([...rows,'Observed '+new Date().toLocaleString()]);record()
 }
 return <section><h2>Privacy on this origin</h2>
 <p>Secure browser context · {window.isSecureContext?'Yes':'No'} · Cookies {navigator.cookieEnabled?'enabled':'disabled'}</p>
 <button onClick={check}>Check site permissions</button>
 {data.map(r=><p key={r}>{r}</p>)}
 <p>Reads available permission states without requesting access. Review camera, microphone and notifications in site settings. Clear copied private data, review third-party cookie controls and use official browser updates.</p>
 <a href="#/security/vault">Review identity and permissions ↗</a></section>
}

export function Quiz({solved,days,pass,ask}:{solved:number[];days:string[];pass:(n:number,at:number)=>void;ask:(s:string)=>void}){
 const [index,set]=useState(0),[answer,choose]=useState('')
 const q=challenges[index]
 const options=index%2?[q[2],q[1]]:[q[1],q[2]]
 return <section><small>Educational simulation · {solved.length}/9 complete · {streak(days)} day streak (UTC)</small>
 <h2>{solved.length===9?'Safety champion':solved.length>=3?'Awareness badge':'Practice decisions'}</h2>
 <label>Scenario<select value={index} onChange={e=>{set(+e.target.value);choose('')}}>{challenges.map(([s],i)=><option key={s} value={i}>{i<3?'Beginner':i<6?'Intermediate':'Advanced'} · {s}</option>)}</select></label>
 <h3>{q[0]}</h3><div className="cy-row">{options.map(s=><button key={s} onClick={()=>{choose(s);if(s===q[1])pass(index,Date.now())}}>{s}</button>)}</div>
 {answer&&<><p role="status">{answer===q[1]?'Correct. ':'Try again. '}{q[3]}</p>
 <div className="cy-row"><button onClick={()=>choose('')}>Retry scenario</button>
 <button onClick={()=>ask('Explain this fictional scenario. '+q[0]+'. '+q[3])}>Ask Sentinel</button></div></>}
 <button onClick={()=>{choose('');const next=challenges.findIndex((_,i)=>!solved.includes(i));set(next<0?(index+1)%9:next)}}>Next practice</button>
 </section>
}
