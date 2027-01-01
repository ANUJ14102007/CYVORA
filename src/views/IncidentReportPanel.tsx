import {useState} from 'react'
import type {Incident} from '../utils/incidents'
import {addReport,printableReport} from '../utils/incidentReports'
import {download} from '../hooks/useWorkspace'
import WorkflowButton from '../components/WorkflowButton'
export default function IncidentReportPanel({record,onSave}:{record:Incident;onSave:(r:Incident)=>void}){
  const [selected,select]=useState(''),[message,say]=useState('')
  const reports=record.reports||[],report=reports.find(r=>r.id===selected)||reports.at(-1)
  function run(fn:()=>void){try{fn()}catch(e){say(e instanceof Error?e.message:'Report action failed.')}}
  return <section aria-label="Saved incident reports"><h4>Report snapshots</h4>
    <p>Assembled locally from your record. Existing snapshots stay unchanged when the investigation changes. Review before sharing.</p>
    <WorkflowButton symbol="file" onClick={()=>run(()=>{const next=addReport(record);onSave(next);select(next.reports!.at(-1)!.id);say('Report snapshot saved on this device. Included in incident backup and cloud transfer.')} )}>Generate report snapshot</WorkflowButton>
    {report&&<><label>Saved report<select value={report.id} onChange={e=>select(e.target.value)}>{reports.map((r,i)=><option key={r.id} value={r.id}>{i+1} · {new Date(r.createdAt).toLocaleString()}</option>)}</select></label>
      <details><summary>Preview saved report</summary><pre className="incident-report-preview">{report.markdown}</pre></details>
      <WorkflowButton symbol="download" onClick={()=>run(()=>download(new Blob([report.markdown],{type:'text/markdown;charset=utf-8'}),'CYVORA-incident-summary.md'))}>Download Markdown</WorkflowButton>
      <WorkflowButton symbol="file" onClick={()=>run(()=>{download(new Blob([printableReport(report.markdown)],{type:'text/html;charset=utf-8'}),'CYVORA-incident-print.html');say('Printable HTML prepared. Open it and use your browser’s Print or Save as PDF.')} )}>Download printable HTML</WorkflowButton>
    </>}<p role="status">{message}</p>
  </section>
}
