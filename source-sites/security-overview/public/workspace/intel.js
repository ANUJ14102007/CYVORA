// Only display remediation metadata from reviewed public GitHub advisories.
// Names, searches, bookmarks and package follows are never sent to the API.
const feed='https://api.github.com/advisories?type=reviewed&per_page=100'
const source='https://github.com/advisories/'
const severity=['critical','high','medium','low']
const key='cyvora.intel.v1'
const validId=id=>typeof id==='string'&&/^GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}$/.test(id)
const validTime=t=>typeof t==='string'&&/^\d{4}-\d\d-\d\dT/.test(t)&&Number.isFinite(Date.parse(t))
const validText=v=>typeof v==='string'&&v.trim()&&v.length<=220&&!/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(v)
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x])
const newTab='target="_blank" rel="noopener noreferrer"'
const stamp=t=>new Date(t).toISOString().slice(0,16).replace('T',' ')+' UTC'
function category(cwes){
  const ids=new Set((Array.isArray(cwes)?cwes:[]).map(x=>x?.cwe_id))
  for(const [name,nums] of [
    ['Access checks',[862,863,639,285,287,306,269,284]],
    ['Resource use',[400,770,407,405,1333,674]],
    ['File safety',[22,23,36,73,59,434]],
    ['Memory safety',[416,125,787,119,120,190]],
    ['Privacy',[532,200,209,359]],
    ['Input handling',[20,79,80,88,89,94,78,77,918,502]]
  ]) if(nums.some(n=>ids.has('CWE-'+n)))return name
  return 'Software update'
}
const explanations={
  'Access checks':'Access rules can fail. After updating, test that each account role can only reach the data and actions intended for it.',
  'Resource use':'A task may consume too much memory or processing time. After updating, check that normal requests still finish within your service limits.',
  'File safety':'The software may handle file locations or contents incorrectly. Limit file permissions and check that the update preserves intended access.',
  'Memory safety':'The software may handle memory incorrectly. Update dependent applications too, then restart the affected processes.',
  'Privacy':'Sensitive details may be exposed. Review access to stored data and logs, and follow your incident plan if you find evidence of exposure.',
  'Input handling':'The software may process incoming data in an unintended way. After patching, repeat your usual input validation and regression tests.',
  'Software update':'A component has a published security notice. Review the maintainer’s instructions and verify whether your installed version needs an update.'
}
function validRow(r){
  return r&&validId(r.id)&&typeof r.cve==='string'&&(!r.cve||/^CVE-\d{4}-\d{4,16}$/.test(r.cve))
    &&severity.includes(r.level)&&typeof r.topic==='string'&&Object.hasOwn(explanations,r.topic)
    &&validTime(r.published)&&validTime(r.updated)&&Array.isArray(r.packages)&&r.packages.length>0&&r.packages.length<=200
    &&r.packages.every(p=>p&&validText(p.system)&&validText(p.name)&&Array.isArray(p.fixes)&&p.fixes.length<=100&&p.fixes.every(validText))
}
export function project(raw){
  if(!Array.isArray(raw)||!raw.length||raw.length>100)throw Error('Unexpected advisory list')
  const unique=new Map()
  for(const r of raw){
    if(!r||r.type!=='reviewed'||r.withdrawn_at||!Array.isArray(r.vulnerabilities))continue
    const packages=new Map()
    for(const v of r.vulnerabilities){
      const name=v?.package?.name,system=v?.package?.ecosystem
      if(!validText(name)||!validText(system))continue
      const ref=system+':'+name
      if(!packages.has(ref))packages.set(ref,{system,name,fixes:[]})
      const fixes=packages.get(ref).fixes,fix=v.first_patched_version
      if(validText(fix)&&!fixes.includes(fix))fixes.push(fix)
    }
    const row={id:r.ghsa_id,cve:r.cve_id??'',level:r.severity,published:r.published_at,updated:r.updated_at,topic:category(r.cwes),packages:[...packages.values()]}
    if(validRow(row))unique.set(row.id,row)
  }
  if(!unique.size)throw Error('No usable records')
  return [...unique.values()]
}
const label=p=>p.system+' / '+p.name
const order=(a,b)=>Date.parse(b.published)-Date.parse(a.published)
const safeCSV=s=>'"'+(/^[\s=+@-]/.test(String(s))?"'":'')+String(s).replaceAll('"','""')+'"'
export function csv(records){
  return [['Advisory','CVE','Severity','Topic','Published','Updated','Retrieved','Ecosystem','Package','First patched versions','Reference'],
    ...records.flatMap(r=>r.packages.map(p=>[r.id,r.cve,r.level,r.topic,r.published,r.updated,r.retrieved,p.system,p.name,p.fixes.join(' | '),source+r.id]))]
    .map(row=>row.map(safeCSV).join(',')).join('\r\n')
}
function validBatch(b){
  return b&&validTime(b.time)&&Array.isArray(b.rows)&&b.rows.length>0&&b.rows.length<=100&&b.rows.every(validRow)
}
function load(){
  let d
  try{ d=JSON.parse(localStorage.getItem(key)) }catch{}
  const list=(s,test=validText)=>Array.isArray(s)?s.filter(test):[]
  return {withdrawn:list(d?.withdrawn,validId).slice(0,800),history:list(d?.history,validBatch).slice(0,4),saved:list(d?.saved,r=>validRow(r)&&validTime(r.retrieved)),
    seen:list(d?.seen,validId),following:list(d?.following,v=>typeof v==='string'&&v.length<=460)}
}
function download(type,records){
  const data=type==='csv'?csv(records):JSON.stringify({source:feed,license:'https://creativecommons.org/licenses/by/4.0/',records:records.map(r=>({...r,reference:source+r.id}))},null,2)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([data],{type:type==='csv'?'text/csv;charset=utf-8':'application/json'}))
  a.download='cyvora-patch-list.'+type
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function request(url,signal){
  const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal})
  if(!r.ok||Number(r.headers.get('content-length'))>6e6)throw Error('Unavailable feed')
  const text=await r.text()
  if(text.length>6e6)throw Error('Unexpected feed size')
  return JSON.parse(text)
}
export async function mount(root){
  root.classList.add('ci-feed')
  root.innerHTML=`
    <div class="ci-head">
      <div><div class="ci-eyebrow">GitHub Advisory Database</div>
      <h2>Patch advisories</h2><p>Public software notices. These don’t indicate an incident on your device.</p></div>
      <button type="button" class="ci-refresh" data-refresh>↻ &nbsp; Refresh from GitHub</button>
    </div>
    <div class="ci-source"><span data-source>Loading saved catalog…</span><details><summary>Sync history</summary><div data-log></div></details></div>
    <div class="ci-ticker"><button data-sync type="button" disabled aria-pressed="false">Start 30 min sync</button><span data-cycle>Manual refresh only</span></div>
    <p class="ci-feedback" role="status" data-feedback></p>
    <p class="ci-feedback" data-privacy hidden>Local storage is unavailable. New changes last only while this page stays open.</p>
    <div class="ci-meter" data-meter></div>
    <form class="ci-tools">
      <label class="ci-query">Search advisories<input type="search" data-query placeholder="CVE, package, topic or GHSA" maxlength="120"></label>
      <label>Ecosystem<select data-system><option value="">All ecosystems</option></select></label>
      <label>Severity<select data-level><option value="">All levels</option>${severity.map(v=>'<option value="'+v+'">'+v[0].toUpperCase()+v.slice(1)+'</option>').join('')}</select></label>
      <label>Published since<input type="date" data-since></label>
    </form>
    <div class="ci-tabs" aria-label="View">
      <button data-view="all">All</button><button data-view="unread">Unread</button>
      <button data-view="saved">Saved</button><button data-view="watch">Watching</button>
      <button data-clear>Clear filters</button>
    </div>
    <div class="ci-strip"><output data-count></output><div>Export results <button data-file="csv">CSV</button><button data-file="json">JSON</button></div></div>
    <div data-rows></div>
    <nav class="ci-pages" aria-label="Advisory pages"><button data-prev>Previous</button><span data-page></span><button data-next>Next</button></nav>
    <p class="ci-credit">Selected fields from the <a href="https://github.com/advisories" ${newTab}>GitHub Advisory Database ↗</a> · <a href="https://creativecommons.org/licenses/by/4.0/" ${newTab}>CC BY 4.0</a>. Topics and guidance are added by CYVORA. A refresh requests the latest 100 reviewed notices from GitHub. Searches, saved items and watchlists stay in this browser. A package watch filters downloaded notices only.</p>`
  const $=s=>root.querySelector(s)
  const data=load(),size=8
  let snapshot,rows=[],matches=[],page=0,view='all',opened=null
  function save(){
    try{localStorage.setItem(key,JSON.stringify(data))}catch{$('[data-privacy]').hidden=false}
  }
  function update(){
    const batches=[...data.history,snapshot].filter(Boolean).sort((a,b)=>Date.parse(b.time)-Date.parse(a.time))
    const dict=new Map()
    for(const batch of batches)for(const row of batch.rows)if(!dict.has(row.id))dict.set(row.id,{...row,retrieved:batch.time})
    data.saved=data.saved.map(row=>dict.get(row.id)||row)
    for(const row of data.saved)if(!dict.has(row.id))dict.set(row.id,row)
    for(const id of data.withdrawn)dict.delete(id)
    rows=[...dict.values()].sort(order)
    const current=batches[0]
    $('[data-source]').textContent=current?(current===snapshot?'Bundled snapshot':'Browser sync')+' · Retrieved '+stamp(current.time)+' · '+rows.length+' notices in library':'No snapshot available. Refresh to try GitHub.'
    $('[data-log]').innerHTML=batches.map(b=>'<p>'+stamp(b.time)+' · '+(b===snapshot?'Snapshot':'Refresh')+' · '+b.rows.length+' records</p>').join('')||'No successful sync yet.'
    const select=$('[data-system]'),old=select.value
    const systems=[...new Set(rows.flatMap(r=>r.packages.map(p=>p.system)))].sort()
    select.innerHTML='<option value="">All ecosystems</option>'+systems.map(s=>'<option>'+esc(s)+'</option>').join('')
    if(systems.includes(old))select.value=old
    render()
  }
  function card(r){
    const first=r.packages[0],seen=data.seen.includes(r.id),saved=data.saved.some(s=>s.id===r.id)
    return `<details data-id="${r.id}" ${opened===r.id?'open':''}>
      <summary><span class="ci-level ci-${r.level}">${r.level}</span>
        <span class="ci-product"><strong>${esc(first.name)}${r.packages.length>1?' +'+(r.packages.length-1):''}</strong><small>${esc(first.system)} · ${r.topic}</small></span>
        <span class="ci-id">${r.cve||r.id}<small>${r.published.slice(0,10)} · ${seen?'Read':'Unread'}${saved?' · Saved':''}</small></span>
      </summary>
      <div class="ci-detail"><div><h3>${r.topic}</h3><p>${explanations[r.topic]}</p>
        <p class="ci-dates">${r.id} · Published ${stamp(r.published)}<br>Updated by source ${stamp(r.updated)}<br>Retrieved ${stamp(r.retrieved)}</p>
        <div class="ci-actions"><a href="${source+r.id}" ${newTab}>Official notice ↗</a>${r.cve?'<a href="https://nvd.nist.gov/vuln/detail/'+r.cve+'" '+newTab+'>NVD ↗</a>':''}
        <button data-save aria-pressed="${saved}">${saved?'Unsave':'Save'}</button>
        <button data-read>Mark ${seen?'unread':'read'}</button></div>
      </div><div><h3>Update plan</h3>
        <p>Check the notice for your release branch. Back up, test a supported patched release, then deploy and verify the installed version.</p>
        <ul>${r.packages.map((p,i)=>{
          const watched=data.following.includes(label(p))
          return '<li><div>'+esc(label(p))+'<small>'+(p.fixes.length?'First patched by branch · '+esc(p.fixes.join(', ')):'No fixed version listed. Check maintainer guidance.')+'</small></div><button data-watch="'+i+'" aria-pressed="'+watched+'">'+(watched?'Unwatch':'Watch')+'</button></li>'
        }).join('')}</ul>
      </div></div>
    </details>`
  }
  function render(){
    const terms=$('[data-query]').value.toLowerCase().trim().split(/\s+/),level=$('[data-level]').value,system=$('[data-system]').value,date=$('[data-since]').value
    matches=rows.filter(r=>{
      if(level&&r.level!==level||date&&r.published.slice(0,10)<date)return false
      if(view==='unread'&&data.seen.includes(r.id)||view==='saved'&&!data.saved.some(s=>s.id===r.id))return false
      const packages=r.packages.filter(p=>(!system||system===p.system)&&(view!=='watch'||data.following.includes(label(p))))
      const haystack=[r.id,r.cve,r.topic,...packages.map(label)].join(' ').toLowerCase()
      return packages.length&&terms.every(term=>haystack.includes(term))
    })
    const counts=severity.map(v=>matches.filter(r=>r.level===v).length)
    $('[data-meter]').innerHTML=severity.map((v,i)=>'<div class="ci-'+v+'"><span>'+v+'</span><strong>'+counts[i]+'</strong><b style="width:'+100*counts[i]/Math.max(1,matches.length)+'%"></b></div>').join('')
    root.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view))
    const total=Math.ceil(matches.length/size)
    page=Math.max(0,Math.min(page,total-1))
    $('[data-count]').textContent=matches.length+' of '+rows.length+' notices'
    $('[data-rows]').innerHTML=matches.slice(page*size,(page+1)*size).map(card).join('')||
      '<p class="ci-empty">'+(view==='watch'&&!data.following.length?'Open a notice and choose Watch beside a package.':view==='saved'&&!data.saved.length?'Open a notice and choose Save to keep it here.':'No matching notices in this library. Try clearing the filters.')+'</p>'
    $('[data-page]').textContent=(page+1)+' / '+total
    $('.ci-pages').hidden=total<=1
    $('[data-prev]').disabled=!page
    $('[data-next]').disabled=page+1>=total
    root.querySelectorAll('[data-file]').forEach(b=>b.disabled=!matches.length)
  }
  const resetPage=()=>{page=0;opened=null;render()}
  $('form').onsubmit=e=>e.preventDefault()
  $('form').oninput=resetPage
  root.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;resetPage()})
  $('[data-clear]').onclick=()=>{$('form').reset();view='all';resetPage()}
  for(const [attr,step] of [['prev',-1],['next',1]])$('[data-'+attr+']').onclick=()=>{
    page+=step;opened=null;render()
    $('[data-rows] summary')?.focus()
  }
  root.querySelectorAll('[data-file]').forEach(b=>b.onclick=()=>download(b.dataset.file,matches))
  $('[data-rows]').onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    const record=rows.find(r=>r.id===b.closest('details').dataset.id)
    opened=record.id
    let focus
    if(b.hasAttribute('data-save')){
      data.saved=data.saved.some(r=>r.id===opened)?data.saved.filter(r=>r.id!==opened):[record,...data.saved]
      focus='[data-save]'
    }else if(b.hasAttribute('data-read')){
      data.seen=data.seen.includes(opened)?data.seen.filter(s=>s!==opened):[opened,...data.seen].slice(0,2000)
      focus='[data-read]'
    }else if(b.hasAttribute('data-watch')){
      const name=label(record.packages[b.dataset.watch])
      data.following=data.following.includes(name)?data.following.filter(v=>v!==name):[name,...data.following]
      focus='[data-watch="'+b.dataset.watch+'"]'
    }else return
    save();render()
    const next=$('details[data-id="'+opened+'"] '+focus)||$('[data-view="'+view+'"]')
    next.focus({preventScroll:true})
  }
  const refresh=$('[data-refresh]'),note=$('[data-feedback]')
  refresh.disabled=true
  try{
    const b=await request(new URL('./intel-snapshot.json',import.meta.url),AbortSignal.timeout(6000))
    if(validBatch(b))snapshot=b
  }catch{}
  update()
  refresh.disabled=false
  refresh.onclick=async()=>{
    refresh.disabled=true
    note.textContent='Checking the public GitHub feed…'
    try{
      const raw=await request(feed,AbortSignal.timeout(12000))
      const batch={time:new Date().toISOString(),rows:project(raw)}
      const withdrawn=new Set(data.withdrawn)
      for(const row of raw)if(validId(row?.ghsa_id)&&validTime(row.withdrawn_at))withdrawn.add(row.ghsa_id)
      for(const row of batch.rows)withdrawn.delete(row.id)
      data.withdrawn=[...withdrawn].slice(-800)
      data.history=[batch,...data.history].slice(0,4)
      page=0;update();save()
      note.textContent='Checked '+batch.rows.length+' reviewed notices. Earlier entries may have changed. Confirm patch advice at the source.'
    }catch{
      note.textContent='GitHub refresh unavailable. Your library is unchanged. Try again later.'
    }finally{refresh.disabled=false}
  }
  const opt=$('[data-sync]'),cycle=$('[data-cycle]')
  let interval=0,enabled=false,visible=!root.hidden
  opt.disabled=false
  function schedule(immediate=false){
    clearInterval(interval)
    opt.setAttribute('aria-pressed',String(enabled))
    opt.textContent=enabled?'Stop auto-sync':'Start 30 min sync'
    if(!enabled){cycle.textContent='Manual refresh only';return}
    if(!visible||root.hidden||document.hidden){cycle.textContent='Auto-sync paused';return}
    const sync=()=>{if(!document.hidden&&!root.hidden&&!refresh.disabled)refresh.click()}
    if(immediate)sync()
    cycle.textContent='GitHub · Every 30 minutes while open'
    interval=setInterval(sync,1800000)
  }
  opt.onclick=()=>{enabled=!enabled;schedule(enabled)}
  window.addEventListener('cyvora:module',e=>{visible=e.detail==='intel';schedule()})
  document.addEventListener('visibilitychange',()=>schedule())
  window.addEventListener('pagehide',()=>{enabled=false;schedule()})

}
