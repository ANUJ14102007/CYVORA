// Node 24+; inventory source templates separately from measured actions.
import ts from 'typescript'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs'
import {registerHooks} from 'node:module'
registerHooks({resolve(id,context,next){return next(context.parentURL?.includes('/src/')&&id.startsWith('.')&&!id.endsWith('.ts')?id+'.ts':id,context)}})
const {features}=await import('./src/utils/features.ts')
const {routes}=await import('./src/utils/routes.ts')
const {homeCards}=await import('./src/utils/homeDirectory.ts')
const {SCENE_OBJECTS,ENVIRONMENTS}=await import('./src/types.ts')
const {securityProducts}=await import('./src/utils/branding.ts')
const evidence=existsSync('verification/functional.json')?JSON.parse(readFileSync('verification/functional.json','utf8')):{}
const rows=[],counts={}
function record(kind,id,name,route,action,expected,source,details={}){
 const key=kind+':'+id,result=evidence[key]
 if(kind==='control'&&id.startsWith('layout-'))kind='layout'
 const verified=result?.ok===true
 const ai=/ollama|sentinel|assistant|ai-hub/i.test(route+' '+name)
 rows.push({id:key,kind,name,route,action,expected,actual:result?.actual??'No individual browser assertion',backend:ai?'Loopback for inference':/intel|globe|operations|phishing/.test(route)?'Loopback for data':'See source for optional services',provider:ai?'Optional local Ollama':'No mandatory provider established',functional:verified?'VERIFIED WORKING':result?'PARTIALLY WORKING':'IMPLEMENTED BUT UNVERIFIED',security:'Not individually certified',performance:'See batch measurements',evidence:result?'verification/functional.json#'+key:source,source,blockers:verified?[]:[result?'Retest failed assertion':'Needs outcome test'],...details})
 counts[kind]??={discovered:0,verified:0};counts[kind].discovered++;if(verified)counts[kind].verified++
}
for(const route of routes)record('route',route,route,'#/'+route,'Navigate','Render matching workspace','src/utils/routes.ts')
for(const [path,name] of Object.entries(securityProducts))record('workspace',path,name,'#/security/'+path,'Navigate','Render '+name,'src/utils/branding.ts')
for(const f of features){
 const t=f.target
 const route=t.security?'security/'+t.security:t.page??(t.world||t.object?'explore':t.simulation?'laboratory':t.liquid?'settings':t.preset?'animation':'home')
 record(f.parent?'shortcut':'card',f.id,f.title,'#/'+route,'Open '+f.title,f.description,'src/utils/features.ts',{target:t,homepage:homeCards.some(c=>c.id===f.id),parent:f.parent,requires:f.requires})
}
for(const [kind,list] of [['object',SCENE_OBJECTS],['world',ENVIRONMENTS]])for(const key of list)record(kind,key,key,'#/explore','Select '+key,'Active scene selection changes','src/types.ts')
const locations={Home:'home',Directory:'home',Discovery:'explore|experience|studio',Editor:'laboratory|studio',Collection:'gallery|profile',Settings:'settings|help',AIStudio:'ai-studio',AIHub:'ai-hub',Performance:'performance',Create:'create',Animation:'animation',SecurityHub:'security',HubDirectory:'security',Intel:'security/intel',SecurityCenter:'security/operations',SecurityPractice:'security/vault|security/cortex|security/labs',Forensics:'security/forensics|security/verify|security/phishing',PhishingLab:'security/phishing',Arena:'security/arena',Protection:'security/shield|security/academy',CyberGlobe:'security/globe',SourceHistory:'security/globe'}
const ids=new Map()
for(const path of readdirSync('src',{recursive:true}).filter(s=>s.endsWith('.tsx')).sort()){
 const file='src/'+path.replaceAll('\\','/'),stem=file.split('/').pop().split('.')[0]
 const route=locations[stem]??(/^Atlas/.test(stem)?'security/globe':/^Guard/.test(stem)?'security/phishing':/^Sentinel/.test(stem)?'security/sentinel':'shared')
 const tree=ts.createSourceFile(file,readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX)
 function visit(n){
  if(ts.isJsxOpeningElement(n)||ts.isJsxSelfClosingElement(n)){
   const tag=n.tagName.getText(tree),attrs=n.attributes.properties.filter(ts.isJsxAttribute)
   const events=attrs.filter(a=>/^on[A-Z]/.test(a.name.text)).map(a=>a.name.text)
   if(events.length||/^(a|button|summary|input|textarea|select|canvas|Button|FuturisticButton|dialog|details|form|nav)$/.test(tag)){
    const attr=k=>attrs.find(a=>a.name.text===k)?.initializer?.getText(tree)
    const body=ts.isJsxElement(n.parent)?n.parent.children.map(c=>ts.isJsxText(c)||ts.isJsxExpression(c)?c.getText(tree):'').join(' '):''
    const label=(attr('aria-label')||attr('title')||attr('data-entry')||attr('placeholder')||body.trim()||attr('value')||tag).replace(/\s+/g,' ').slice(0,100)
    const base=stem+'.'+createHash('sha256').update([file,tag,label,events,attr('href')].join('|')).digest('hex').slice(0,14)
    ids.set(base,1+(ids.get(base)??0))
    const line=tree.getLineAndCharacterOfPosition(n.pos).line+1
    record('template',base+'.'+ids.get(base),label,route==='shared'?'Shared shell or component':route.split('|').map(v=>'#/'+v).join(' or '),events.join(', ')||'Native or delegated '+tag,attr('href')||attr('aria-pressed')||attr('value')||'Activate '+label,file+':'+line,{tag,events})
   }
  }
  ts.forEachChild(n,visit)
 }
 visit(tree)
}
for(const [key,e] of Object.entries(evidence))if(key.startsWith('control:'))record('control',key.slice(8),e.name,e.route,e.name,e.expected,e.source??'verify-functional.cjs')
if(new Set(rows.map(r=>r.id)).size!==rows.length)throw Error('Duplicate IDs')
writeFileSync('CYVORA_VERIFICATION_MATRIX.json',JSON.stringify({counts,scope:'Static JSX templates, registry entries and independent browser assertions. Repeated list items are one template. Categories overlap.',rows},null,2)+'\n')
console.log(counts)
