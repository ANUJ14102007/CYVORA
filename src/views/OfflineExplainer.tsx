import {useState} from 'react'
import {useIntel} from '../hooks/useIntel'
import {validCatalog} from '../utils/kev'
import {explainLocally} from '../utils/offlineExplainer'
import {download} from '../hooks/useWorkspace'
import WorkflowButton from '../components/WorkflowButton'
import './offline-explainer.css'
function ReferenceLookup(){
 const [question,setQuestion]=useState(''),[answer,setAnswer]=useState(''),[attempt,retry]=useState(0)
 const {catalog,state}=useIntel('',validCatalog,attempt)
 function explain(){try{setAnswer(explainLocally(question,catalog,state))}catch(e){setAnswer(e instanceof Error?e.message:'Lookup failed.')}}
 return <div className="reference-lookup">
 <p>Original Security Overview reference assistant · Local glossary and validated CISA snapshot. This is a reference lookup, not GPT. Your question stays in this browser; opening this panel refreshes public advisories.</p>
 <p>Feed: {state}{catalog?` · Snapshot ${catalog.released}`:' · No snapshot loaded'}</p>
 <form onSubmit={e=>{e.preventDefault();explain()}}>
 <label htmlFor="reference-question">Concept or CVE identifier</label>
 <textarea id="reference-question" value={question} onChange={e=>setQuestion(e.target.value)} rows={3} maxLength={4000} placeholder="What should I do about a phishing email?"/>
 <div className="row"><WorkflowButton type="submit" symbol="file" disabled={!question.trim()}>Explain locally</WorkflowButton><WorkflowButton symbol="refresh" onClick={()=>retry(n=>n+1)}>Refresh public feed</WorkflowButton></div>
 </form>
 {answer&&<><pre className="reference-answer" aria-live="polite">{answer}</pre><div className="row"><WorkflowButton symbol="download" onClick={()=>download(new Blob([answer],{type:'text/plain;charset=utf-8'}),'CYVORA-local-explanation.txt')}>Download explanation</WorkflowButton><WorkflowButton symbol="refresh" onClick={()=>{setAnswer('');setQuestion('')}}>Clear lookup</WorkflowButton></div></>}
 </div>
}
export default function OfflineExplainer(){
 const [open,setOpen]=useState(false)
 return <section className="prism reference-panel"><h2>Local reference assistant</h2><p>Explain defensive concepts and advisory records without a model account.</p><WorkflowButton symbol="file" aria-expanded={open} aria-controls="reference-panel" onClick={()=>setOpen(!open)}>{open?'Close reference assistant':'Open reference assistant'}</WorkflowButton><div id="reference-panel">{open&&<ReferenceLookup/>}</div></section>
}
