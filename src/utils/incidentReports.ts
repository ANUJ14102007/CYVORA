import {decodeIncidents, type Incident} from './incidents.ts'
const escapeMarkdown=(s:string)=>s.replace(/[\\`*_{}[\]<>#|]/g,'\\$&')
export function buildReport(record:Incident,generatedAt=new Date().toISOString()) {
  const r=decodeIncidents([record])[0]
  const narrative=r.entries.filter(e=>e.kind!=='report')
  const steps=r.origin==='training_simulation'
    ? ['Review the relevant Academy or Learning Lab debrief.','Record which signals need independent verification.','Keep this exercise separate from real incident telemetry.']
    : r.origin==='public_advisory'
      ? ['Confirm whether the referenced issue affects products and versions you operate.','Validate the publisher’s remediation guidance and assign an owner and deadline.','Record verified findings before a human reviewer closes the record.']
      : ['Record what was observed, when and from which source.','Contact your incident lead if real systems or data may be affected.','Preserve evidence and document authorized response actions.']
  return ['# CYVORA incident summary',escapeMarkdown(r.title),'',
    r.origin==='training_simulation'?'SIMULATED TRAINING RECORD — not real telemetry.':'User-maintained record — verify evidence before external use.',
    'Assembled locally from recorded data. This is not AI-generated analysis.',
    '', '## Provenance',`Record ID: ${escapeMarkdown(r.id)}`,`Generated: ${generatedAt}`,`Origin: ${r.origin}`,`Severity: ${r.severity}`,`Status: ${r.status}`,`Created: ${r.createdAt}`,`Last updated: ${r.updatedAt}`,
    r.advisoryUrl?'User-provided reference: '+escapeMarkdown(r.advisoryUrl):'No external source attached by default.',
    '', '## Summary',escapeMarkdown(r.summary||'No summary recorded.'),'','## Findings, actions and notes',
    ...(narrative.length?narrative.flatMap((e,i)=>[`### ${i+1}. ${e.kind} · ${e.createdAt}`,escapeMarkdown(e.body),'']):['No history entries recorded.']),
    '## Timeline',`${r.createdAt} — record created`,...narrative.map(e=>`${e.createdAt} — ${e.kind}`),`${generatedAt} — report assembled`,
    '', '## Suggested next steps','Suggestions only. A human reviewer must assess the actual environment.',...steps.map((s,i)=>`${i+1}. ${s}`),
    '', '## Review and sign-off','Prepared by: ____________________','Reviewed by: ____________________','Review date: ____________________','Decision and evidence references: ____________________'].join('\n')
}
export function addReport(record:Incident) {
  const generatedAt=new Date().toISOString(),markdown=buildReport(record,generatedAt)
  if(markdown.length>180000)throw Error('Report exceeds 180 KB. Export the full incident JSON instead.')
  if((record.reports?.length||0)>=10)throw Error('Ten report snapshots already saved. Export them before creating a new record.')
  return decodeIncidents([{...record,reports:[...(record.reports||[]),{id:crypto.randomUUID(),createdAt:generatedAt,markdown}]}])[0]
}
export function printableReport(markdown:string) {
  const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!))
  const body=markdown.split('\n').map(line=>line.startsWith('### ')?'<h3>'+escape(line.slice(4))+'</h3>':line.startsWith('## ')?'<h2>'+escape(line.slice(3))+'</h2>':line.startsWith('# ')?'<h1>'+escape(line.slice(2))+'</h1>':'<p>'+escape(line)+'</p>').join('\n')
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>CYVORA incident report</title><style>body{font:16px/1.55 system-ui,sans-serif;max-width:850px;margin:32px auto;padding:24px;color:#152231;background:white}p{white-space:pre-wrap;overflow-wrap:anywhere;margin:.45em 0}h2{border-top:1px solid #aab;padding-top:16px}h1,h2,h3{break-after:avoid}@media print{body{margin:0;padding:0;font-size:11pt}}@page{margin:20mm}</style><main>'+body+'</main></html>'
}
