import {GLOSSARY,matchGlossary} from '../data/mergedGlossary.ts'
import {validCatalog,type Catalog} from './kev.ts'
export function explainLocally(question:string,catalog?:Catalog,state='Unavailable'){
 const q=question.trim().slice(0,4000)
 if(!q)throw Error('Enter a concept or CVE identifier.')
 const trusted=catalog&&validCatalog(catalog)?catalog:undefined
 const lines=['LOCAL EXPLAINER — deterministic reference lookup, not GPT.','Your question is processed in this browser and is not sent to a model.','']
 if(trusted)lines.push(`Advisory snapshot: ${trusted.released}; checked ${new Date(trusted.checked).toISOString()}; feed state: ${state}.`, `Source: ${trusted.source}`,'')
 else lines.push('No validated advisory snapshot is available. Glossary guidance is still available.','')
 const ids=[...new Set((q.match(/\bCVE-\d{4}-\d{4,12}\b/gi)||[]).map(id=>id.toUpperCase()))].slice(0,3)
 for(const id of ids){
  const item=trusted?.entries.find(e=>e.id===id)
  lines.push(id)
  if(item)lines.push(`${item.vendor} — ${item.product}`,item.title,item.summary||'',`Added to KEV: ${item.added}`,`Publisher action: ${item.action}`,...item.refs.map(ref=>`Reference: ${ref}`))
  else lines.push('Not found in the available snapshot. This does not establish that the CVE is invalid or the product is safe. Check CISA and the vendor directly.')
  lines.push('Confirm affected versions in your own inventory before applying a vendor-approved mitigation.','')
 }
 const terms=matchGlossary(q,2)
 for(const term of terms)lines.push(term.term,term.what,term.why,...term.safeSteps.map(step=>`• ${step}`),term.reviewNote,'')
 if(!ids.length&&!terms.length)lines.push('No matching entry. Available concepts:',...GLOSSARY.slice(0,10).map(term=>`• ${term.term}: ${term.short}`),'')
 lines.push('Human review required. Public guidance does not establish exposure or compromise of your environment.')
 return lines.filter(line=>line!==undefined).join('\n')
}
