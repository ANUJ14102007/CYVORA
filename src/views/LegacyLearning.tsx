import WorkflowButton from '../components/WorkflowButton'
import {download} from '../hooks/useWorkspace'
import {readLearning,decodeLearning,mergeLearning,writeLearning} from '../utils/learningSync'
import {useEffect,useRef,useState,useSyncExternalStore} from 'react'
import {mount as mountLessons} from '../legacy/learn.js'
import {mount as mountPath} from '../legacy/path.js'
import './legacy-learning.css'
const subscribe=(fn:()=>void)=>{window.addEventListener('hashchange',fn);return()=>window.removeEventListener('hashchange',fn)}
const destinations:Record<string,string>={blueprint:'labs',verify:'phishing',guard:'verify',shield:'shield',vault:'vault',intel:'intel',trace:'forensics',sentinel:'sentinel'}
export default function LegacyLearning(){
  const root=useRef<HTMLDivElement>(null)
  const [revision,reload]=useState(0),[message,say]=useState('')
  const hash=useSyncExternalStore(subscribe,()=>location.hash)
  useEffect(()=>{
    const el=root.current!,params=new URLSearchParams(hash.split('?')[1]||'')
    const name=params.get('module')||'academy',module=['academy','arena','awareness','path','cases'].includes(name)?name:'academy'
    const dispose=['path','cases'].includes(module)?mountPath(el,module):mountLessons(el,module)
    function navigate(event:MouseEvent){
      const a=(event.target as Element).closest('a'),href=a?.getAttribute('href')
      if(!href?.startsWith('#')||href.startsWith('#/'))return
      const [target,item]=href.slice(1).split('/')
      if(['academy','arena','awareness','path','cases'].includes(target)){
        event.preventDefault()
        const next='/security/academy?module='+target+(item?'&item='+encodeURIComponent(item):'')
        if(location.hash==='#'+next)window.dispatchEvent(new CustomEvent('cyvora:module',{detail:target}));else location.hash=next
      }else if(destinations[target]){event.preventDefault();location.hash='/security/'+destinations[target]}
    }
    el.addEventListener('click',navigate,true)
    return()=>{el.removeEventListener('click',navigate,true);dispose()}
  },[hash,revision])
  return <section className="prism legacy-learning" aria-label="Original workspace learning"><h2>Workspace Academy</h2>
    <p>Original lessons, fictional cases, flashcards, skill map and decision room, integrated into CYVORA. Progress is saved on this device; Settings → Cloud can transfer it.</p>
    <nav aria-label="Workspace study tools">{[['academy','Lessons'],['arena','Practice cases'],['awareness','Safety checklists'],['path','Skill map'],['cases','Decision room']].map(([id,label])=><a key={id} href={'#/security/academy?module='+id}>{label}</a>)}</nav><div ref={root}/>
    <details><summary>Learning backup and restore</summary><p>Includes both Academies, scenarios, guide bookmarks and Decision Room scores. Conflicting Learning Lab answers are preserved for manual resolution.</p>
      <WorkflowButton symbol="file" onClick={()=>{try{download(new Blob([JSON.stringify(readLearning(localStorage),null,2)],{type:'application/json'}),'CYVORA-all-learning.json');say('Learning backup prepared.')}catch(e){say(e instanceof Error?e.message:'Export failed.')}}}>Export all learning</WorkflowButton>
      <label>Import all learning JSON<input type="file" accept=".json,application/json" onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;try{if(file.size>100000)throw Error('Backup exceeds 100 KB.');writeLearning(localStorage,mergeLearning(readLearning(localStorage),decodeLearning(JSON.parse(await file.text()))));reload(n=>n+1);say('Learning progress merged. Existing decision scores kept.')}catch(err){say(err instanceof Error?err.message:'Import failed.')}}}/></label><p role="status">{message}</p>
    </details>
  </section>
}
