import IncidentReportPanel from './IncidentReportPanel'
import WorkflowButton from '../components/WorkflowButton'
import { useState,useRef } from 'react'
import { connectCloud } from '../utils/cloud'
import { addEntry, decodeIncidents, incidentReport, mergeIncidents, keepBothIncidents, origins, severities, statuses, type Incident } from '../utils/incidents'
import { download } from '../hooks/useWorkspace'
import './incidents.css'
const storageKey='cyvora.incidents.1'
function load() {
  try { return {records:decodeIncidents(JSON.parse(localStorage.getItem(storageKey)||'[]')), error:''} }
  catch { return {records:[] as Incident[], error:'Saved records could not be read. Export or recover the original browser data before saving.'} }
}
export default function Incidents() {
  const [initial]=useState(load)
  const [records,setRecords]=useState(initial.records), [message,say]=useState(initial.error)
  const latest=useRef(records)
  const [selected,select]=useState(''), [query,search]=useState(''), [filter,setFilter]=useState('all')
  const [busy,setBusy]=useState(false), [note,setNote]=useState('')
  const [kind,setKind]=useState<'finding'|'action'|'decision'|'note'>('note')
  const [cloud,setCloud]=useState<{owner:string;revision:number}|null>(null)
  const [pending,setPending]=useState<{owner:string;revision:number;records:Incident[]}|null>(null)
  const current=records.find(r=>r.id===selected)
  function save(next:Incident[]) {
    if(initial.error)throw Error(initial.error)
    const valid=decodeIncidents(next)
    const encoded=JSON.stringify(valid)
    if(new TextEncoder().encode(encoded).length>1000000)throw Error('Workspace exceeds the 1 MB transfer limit. Export your records before making further changes.')
    localStorage.setItem(storageKey,encoded)
    latest.current=valid
    setRecords(valid)
  }
  function act(fn:()=>void) {try{fn()}catch(e){say(e instanceof Error?e.message:'Action unavailable.')}}
  function update(next:Incident) {save(latest.current.map(r=>r.id===next.id?next:r))}
  function exportData() {
    download(new Blob([JSON.stringify(records,null,2)],{type:'application/json'}),'CYVORA-incidents.json')
    say('Incident export prepared. Keep this file private.')
  }
  async function sync(action:'read'|'write') {
    setBusy(true)
    if(action==='read')setPending(null)
    try {
      const c=await connectCloud(), u=await c.auth.getUser()
      if(u.error||!u.data.user)throw Error('Sign in through Settings → Cloud first.')
      const owner=u.data.user.id
      const assurance=await c.auth.mfa.getAuthenticatorAssuranceLevel()
      if(assurance.data?.currentLevel!=='aal2')throw Error('Verify your authenticator in Settings before cloud transfer.')
      const table=c.from('cyvora_incident_workspaces')
      if(action==='read') {
        const r=await table.select('records,revision').eq('owner',owner).maybeSingle()
        if(r.error)throw r.error
        const session=await c.auth.getSession()
        if(session.data.session?.user.id!==owner)throw Error('Account changed during transfer. Retry with the current account.')
        if(!r.data){setCloud({owner,revision:0});say('No cloud records yet. You can now save this workspace.');return}
        const merged=mergeIncidents(latest.current,decodeIncidents(r.data.records))
        if(merged.conflicts){setCloud(null);setPending({owner,revision:r.data.revision,records:decodeIncidents(r.data.records)});say(`${merged.conflicts} conflicts found. Export both copies or keep both versions below; nothing was overwritten.`);return}
        save(merged.records);setCloud({owner,revision:r.data.revision});say('Cloud records merged. Existing local records preserved.')
      } else {
        if(!cloud||cloud.owner!==owner)throw Error('Load cloud records first to check for conflicts.')
        if(!confirm('Upload these incident records and notes to your private cloud workspace? Do not include passwords or secrets.'))return
        const payload={records:decodeIncidents(latest.current),revision:cloud.revision+1}
        const r=cloud.revision===0
          ? await table.insert({owner,...payload}).select('revision').single()
          : await table.update(payload).eq('owner',owner).eq('revision',cloud.revision).select('revision').single()
        if(r.error){setCloud(null);throw Error('Save was not confirmed. Load cloud records again to check for changes or connection errors.')}
        setCloud({owner,revision:r.data.revision});say('Private cloud workspace saved.')
      }
    }catch(e){say(e&&typeof e==='object'&&'message' in e&&typeof e.message==='string'?e.message:'Cloud transfer unavailable.')}
    finally{setBusy(false)}
  }
  return <section className="prism incident-workspace" aria-label="Incident workspace">
    <header><h2>Incident workspace</h2><span>Local records · optional private cloud</span></header>
    <p>Track manual investigations, advisory reviews and clearly labelled training scenarios. An advisory does not prove an incident on your systems.</p>
    <form onSubmit={e=>{e.preventDefault();const form=e.currentTarget;const d=new FormData(form);act(()=>{
      const now=new Date().toISOString();const r=decodeIncidents([{id:crypto.randomUUID(),title:String(d.get('title')).trim(),summary:String(d.get('summary')),severity:d.get('severity'),origin:d.get('origin'),advisoryUrl:String(d.get('url')).trim(),status:'triage',createdAt:now,updatedAt:now,entries:[]}])[0]
      save([...latest.current,r]);select(r.id);form.reset();say('Incident record created on this device.')
    })}}>
      <div className="pr-controls"><label>Title<input name="title" required maxLength={160}/></label>
      <label>Severity<select name="severity" defaultValue="medium">{severities.map(s=><option key={s}>{s}</option>)}</select></label>
      <label>Origin<select name="origin">{origins.map(s=><option key={s}>{s}</option>)}</select></label></div>
      <label>Summary<textarea name="summary" maxLength={6000}/></label>
      <label>Public advisory reference (optional HTTPS URL)<input name="url" type="url" pattern="https://.*" maxLength={2048}/></label>
      <button disabled={busy||!!initial.error}>Create incident</button>
    </form>
    <div className="pr-controls"><label>Search records<input value={query} onChange={e=>search(e.target.value)}/></label><label>Filter status<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All stages</option>{statuses.map(s=><option key={s}>{s}</option>)}</select></label></div>
    <div className="incident-board">{statuses.filter(s=>filter==='all'||filter===s).map(status=><section key={status} aria-label={status}><h3>{status}</h3>{records.filter(r=>r.status===status&&(r.title+' '+r.summary).toLowerCase().includes(query.toLowerCase())).map(r=><button className="incident-card" key={r.id} aria-pressed={selected===r.id} onClick={()=>select(r.id)}><strong>{r.title}</strong><span>{r.severity} · {r.origin==='training_simulation'?'SIMULATED':r.origin}</span><small>{r.entries.length} history entries</small></button>)}</section>)}</div>
    {current&&<article key={current.id} aria-label="Incident details"><h3>{current.title}</h3><p>{current.summary}</p>
      {current.advisoryUrl&&<a href={current.advisoryUrl} target="_blank" rel="noopener noreferrer">Open advisory reference</a>}
      <details><summary>Edit incident details</summary><form onSubmit={e=>{e.preventDefault();const d=new FormData(e.currentTarget);act(()=>{const next=decodeIncidents([{...current,title:String(d.get('title')).trim(),summary:String(d.get('summary')),severity:d.get('severity'),advisoryUrl:String(d.get('url')).trim()}])[0];update(addEntry(next,'note','Record details edited. Previous title: '+current.title+'; previous severity: '+current.severity+'; previous reference: '+(current.advisoryUrl||'none')+'; previous summary:\n'+current.summary));say('Details updated with an audit history entry.')})}}>
      <label>Edit title<input name="title" required maxLength={160} defaultValue={current.title}/></label><label>Edit summary<textarea aria-label="Edit summary" name="summary" maxLength={6000} defaultValue={current.summary}/></label><label>Edit severity<select name="severity" defaultValue={current.severity}>{severities.map(s=><option key={s}>{s}</option>)}</select></label><label>Edit advisory reference<input type="url" pattern="https://.*" name="url" maxLength={2048} defaultValue={current.advisoryUrl}/></label><button>Save incident details</button></form></details>
      <IncidentReportPanel key={current.id} record={current} onSave={update}/>
      <label>Investigation stage<select value={current.status} onChange={e=>act(()=>{const status=e.target.value as Incident['status'];update(addEntry({...current,status},'status',`Stage changed from ${current.status} to ${status}`));say('Stage and history saved.')})}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label>
      <form onSubmit={e=>{e.preventDefault();act(()=>{update(addEntry(current,kind,note));setNote('');say('History entry saved.')})}}><label>Entry type<select value={kind} onChange={e=>setKind(e.target.value as typeof kind)}>{['finding','action','decision','note'].map(s=><option key={s}>{s}</option>)}</select></label><label>Investigation note<textarea required maxLength={12000} value={note} onChange={e=>setNote(e.target.value)}/></label><button>Add history entry</button></form>
      <ol>{current.entries.map(e=><li key={e.id}><strong>{e.kind}</strong> · <time>{new Date(e.createdAt).toLocaleString()}</time><p className="incident-note">{e.body}</p></li>)}</ol>
      <button onClick={()=>act(()=>{download(new Blob([incidentReport(current)],{type:'text/plain'}),'CYVORA-incident-report.txt');say('Report prepared.')})}>Export incident report</button>
    </article>}
    <fieldset disabled={busy}><legend>Backup and restore</legend><WorkflowButton symbol="file" onClick={exportData}>Export all records</WorkflowButton>
      <label>Import records (JSON, maximum 1 MB)<input type="file" accept=".json,application/json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{if(f.size>1000000)throw Error('File exceeds 1 MB.');const result=mergeIncidents(latest.current,decodeIncidents(JSON.parse(await f.text())));save(result.records);say(`Imported records. ${result.conflicts} conflicting IDs kept their local version.`)}catch(err){say(err instanceof Error?err.message:'Import failed.')}}}/></label>
      <WorkflowButton symbol="download" onClick={()=>void sync('read')}>Load cloud records</WorkflowButton><WorkflowButton symbol="upload" onClick={()=>void sync('write')}>Save to cloud</WorkflowButton><a href="#/settings">Account and MFA settings</a>
      {pending&&<div role="group" aria-label="Resolve cloud record conflicts"><p>Keep both preserves your local records and adds differently identified cloud copies. The cloud is unchanged until you explicitly save.</p>
      <WorkflowButton symbol="download" onClick={()=>download(new Blob([JSON.stringify(pending.records,null,2)],{type:'application/json'}),'CYVORA-cloud-conflicts.json')}>Export conflicting cloud copy</WorkflowButton>
      <WorkflowButton symbol="save" onClick={async()=>{setBusy(true);try{const c=await connectCloud(),u=await c.auth.getUser();if(u.error||u.data.user?.id!==pending.owner)throw Error('Account changed. Load cloud records again.');save(keepBothIncidents(latest.current,pending.records));setCloud({owner:pending.owner,revision:pending.revision});setPending(null);say('Both versions preserved locally. Review the cloud copies before saving.')}catch(e){say(e instanceof Error?e.message:'Could not preserve both copies.')}finally{setBusy(false)}}}>Keep both incident versions</WorkflowButton></div>}
    </fieldset><p role="status">{busy?'Transferring…':message}</p>
  </section>
}
