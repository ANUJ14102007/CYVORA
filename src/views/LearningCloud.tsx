import WorkflowButton from '../components/WorkflowButton'
import {useState} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {type LearningSnapshot, decodeLearning, mergeLearning, readLearning, writeLearning} from '../utils/learningSync'
import {download} from '../hooks/useWorkspace'

export default function LearningCloud({client}:{client:SupabaseClient}) {
  const [busy,wait]=useState(false),[message,say]=useState('Load cloud progress before saving. Transfers happen only when requested.')
  const [remoteCopy,setRemoteCopy]=useState<LearningSnapshot|null>(null)
  const [base,setBase]=useState<{owner:string;revision:number}|null>(null)
  async function transfer(action:'load'|'save') {
    wait(true)
    try {
      const u=await client.auth.getUser()
      if(u.error||!u.data.user)throw Error('Sign in again before transferring.')
      const owner=u.data.user.id, assurance=await client.auth.mfa.getAuthenticatorAssuranceLevel()
      if(assurance.error||assurance.data?.currentLevel!=='aal2')throw Error('Verify your authenticator first.')
      const table=client.from('cyvora_learning_workspaces')
      if(action==='load') {
        const r=await table.select('snapshot,revision').eq('owner',owner).maybeSingle()
        if(r.error)throw r.error
        const session=await client.auth.getSession()
        if(session.data.session?.user.id!==owner)throw Error('Account changed. Retry with the current account.')
        if(!r.data){setBase({owner,revision:0});say('No cloud snapshot yet. Your device progress is ready to save.');return}
        const remote=decodeLearning(r.data.snapshot)
        setRemoteCopy(remote)
        // Keep a recovery export available before any local write or conflict decision.
        const merged=mergeLearning(readLearning(localStorage),remote)
        writeLearning(localStorage,merged)
        setBase({owner,revision:r.data.revision})
        say('Merged both Academies, scenarios, saved guides and decision scores. Existing progress preserved. Open Academy to see it.')
      } else {
        if(!base||base.owner!==owner)throw Error('Load cloud progress first to detect changes.')
        const snapshot=readLearning(localStorage)
        if(!confirm('Save Academy progress, scenario answers, saved guide titles, workspace lessons and decision scores to your private Supabase account?'))return
        const payload={snapshot,revision:base.revision+1}
        const r=base.revision===0?await table.insert({owner,...payload}).select('revision').single():await table.update(payload).eq('owner',owner).eq('revision',base.revision).select('revision').single()
        if(r.error)throw Error('Cloud save was not confirmed. Load again to check for another device’s changes.')
        setBase({owner,revision:r.data.revision});say('Combined learning progress saved privately.')
      }
    } catch(e) {setBase(null);say(e && typeof e==='object' && 'message' in e && typeof e.message==='string'?e.message:'Learning transfer unavailable.')}
    finally {wait(false)}
  }
  return <fieldset disabled={busy}><legend>Combined learning cloud sync</legend>
    <p>Academy completions, Learning Lab answers, Field Guide bookmarks, original Workspace Academy progress and Decision Room scores. This browser’s progress is shared locally; upload only the progress you intend to keep in this account.</p>
    <WorkflowButton symbol="download" onClick={()=>void transfer('load')}>Load and merge learning</WorkflowButton><WorkflowButton symbol="upload" onClick={()=>void transfer('save')}>Save combined learning</WorkflowButton>
    <WorkflowButton symbol="file" onClick={()=>{try{download(new Blob([JSON.stringify(readLearning(localStorage),null,2)],{type:'application/json'}),'CYVORA-combined-learning.json');say('Device backup prepared.')}catch(e){say(e instanceof Error?e.message:'Export failed.')}}}>Export combined learning</WorkflowButton>
    <label>Import combined learning JSON<input type="file" accept=".json,application/json" onChange={async e=>{const file=e.target.files?.[0];e.target.value='';if(!file)return;try{if(file.size>100000)throw Error('Learning file exceeds 100 KB.');const incoming=decodeLearning(JSON.parse(await file.text()));writeLearning(localStorage,mergeLearning(readLearning(localStorage),incoming));setBase(null);say('Imported and merged device progress. Load cloud progress before saving.')}catch(err){say(err instanceof Error?err.message:'Import failed.')}}}/></label>
    {remoteCopy&&<WorkflowButton symbol="file" onClick={()=>download(new Blob([JSON.stringify(remoteCopy,null,2)],{type:'application/json'}),'CYVORA-cloud-learning.json')}>Export loaded cloud copy</WorkflowButton>}
    <p role="status">{busy?'Transferring…':message}</p>
  </fieldset>
}
