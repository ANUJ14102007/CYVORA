// Page health and review. The collector intentionally never stores a path, free
// text, stack trace, response body, header, device ID or caller-supplied label.
const pages = ['command','trace','cortex','reports']
const titles = ['Command','Trace','Cortex','Reports']
const categories = ['Resource','Connection','Page','Runtime']
const finite = value => typeof value === 'number' && Number.isFinite(value) && value >= 0
const time = value => new Date(value).toLocaleTimeString([], {hour12:false})
const ms = value => finite(value) ? Math.round(value).toLocaleString() + ' ms' : '—'
const pct = (n,d) => d ? Math.round(n/d*1000)/10+'%' : '—'
const median = list => {
  if (!list.length) return null
  const sorted = [...list].sort((a,b)=>a-b)
  return (sorted[(sorted.length-1)>>1] + sorted[sorted.length>>1]) / 2
}
function classify(e, threshold){
  if (e.httpStatus >= 400 || e.kind === 'Runtime') return 'Error'
  if (e.offline) return 'Offline'
  if (e.durationMs > threshold) return 'Slow'
  return 'Info'
}
function stats(events, threshold){
  const assets = events.filter(e=>e.kind==='Resource')
  const durations = assets.map(e=>e.durationMs)
  const known = assets.filter(e=>e.httpStatus)
  const errors = known.filter(e=>e.httpStatus >= 400).length
  const observations = events.filter(e=>classify(e,threshold)!=='Info')
  const pending = observations.filter(e=>!e.reviewed).length
  return {
    events:events.length,loads:assets.length,medianMs:median(durations),peakMs:durations.length?Math.max(...durations):null,
    knownStatuses:known.length,httpErrors:errors,http2xx:known.filter(e=>e.httpStatus>=200&&e.httpStatus<300).length,
    runtimeErrors:events.filter(e=>e.kind==='Runtime').length,offlineChanges:events.filter(e=>e.offline).length,
    slow:durations.filter(n=>n>threshold).length,observations:observations.length,pending
  }
}
function evidence(s, threshold){
  const lines = []
  if (s.httpErrors) lines.push(['Check delivery',s.httpErrors+' of '+s.knownStatuses+' reported HTTP statuses were 4xx or 5xx. Review recent resource entries. A 404 can point to a missing asset, while a 5xx usually needs server-side investigation.'])
  if (s.offlineChanges) lines.push(['Connection interrupted','The browser reported offline status '+s.offlineChanges+' time(s). Check connectivity before retrying and confirm any unsaved progress.'])
  if (s.runtimeErrors) lines.push(['Inspect runtime failures','The tab reported '+s.runtimeErrors+' script errors or unhandled promise rejections. Reproduce the issue with browser developer tools before changing code.'])
  if (s.slow) lines.push(['Review long loads',s.slow+' of '+s.loads+' resources took longer than '+ms(threshold)+'. Compare repeat visits under similar connection and cache conditions before drawing conclusions.'])
  if (!lines.length) lines.push(['Keep a baseline',s.loads ? 'No observed errors, offline events or durations over the selected limit in these records. Save a report for comparison after opening another tool.' : 'There are no page resource timings in this period. Open another workspace or choose a longer interval.'])
  return lines
}
function protectEntry(entry){
  let url
  try {url = new URL(entry.name)} catch {return null}
  if (url.origin !== location.origin || !['https:','http:'].includes(url.protocol) || !finite(entry.duration)) return null
  const labels = new Map([['script','Script'],['link','Linked resource'],['css','Style dependency'],['img','Image'],['fetch','Fetch'],['xmlhttprequest','XHR'],['other','Other resource']])
  const code = entry.responseStatus
  return {kind:'Resource',summary:labels.get(entry.initiatorType) || 'Page resource',
    durationMs:Math.round(entry.duration*10)/10, httpStatus:Number.isInteger(code)&&code>=100&&code<=599?code:null}
}
function collect(notify){
  const data = {events:[],dropped:0,paused:false,progress:null,source:'Unavailable'}
  let sequence=0, observer, resumedAt=0
  function append(item,at=Date.now()){
    if(data.paused)return
    data.events.push({id:++sequence,at,...item,star:false,reviewed:false})
    if(data.events.length>250){data.events.shift(); data.dropped++}
    notify()
  }
  function ingest(entries){
    for(const e of entries){
      if(e.entryType!=='resource' || !finite(e.startTime) || e.startTime<resumedAt) continue
      const safe=protectEntry(e)
      if(safe) append(safe,Math.round((performance.timeOrigin??Date.now()-performance.now())+e.startTime+e.duration))
    }
  }
  function connect(){
    try{
      observer=new PerformanceObserver(list=>ingest(list.getEntries()))
      observer.observe({type:'resource',buffered:true})
      data.source='Resource Timing'
    }catch{
      observer?.disconnect()
      if(performance.getEntriesByType){
        ingest(performance.getEntriesByType('resource'))
        data.source='Initial timings only'
      }
    }
  }
  const offline = ()=>append({kind:'Connection',summary:'Browser offline',offline:true})
  const online = ()=>append({kind:'Connection',summary:'Browser online'})
  window.addEventListener('offline',offline)
  window.addEventListener('online',online)
  window.addEventListener('error',()=>append({kind:'Runtime',summary:'Script error'}))
  window.addEventListener('unhandledrejection',()=>append({kind:'Runtime',summary:'Unhandled rejection'}))
  window.addEventListener('cyvora:progress',event=>{
    if(data.paused)return
    const p=event.detail
    if(!p)return
    const keys=['lessons','totalLessons','scenarios','totalScenarios']
    if(keys.every(k=>Number.isSafeInteger(p[k])&&p[k]>=0))data.progress=Object.fromEntries(keys.map(k=>[k,p[k]]))
  })
  data.toggle=()=>{
    data.paused=!data.paused
    if(data.paused){observer?.disconnect(); data.frozen=Date.now()}
    else {
      resumedAt=performance.now()
      connect()
      append({kind:'Page',summary:'Collection resumed'})
      if(navigator.onLine===false)offline()
    }
  }
  connect()
  append({kind:'Page',summary:'Workspace loaded'})
  if(navigator.onLine===false)offline()
  return data
}
function download(data, format){
  let body
  if (format==='json') body=JSON.stringify(data,null,2)
  else {
    const columns=['id','timeUTC','kind','summary','durationMs','httpStatus','classification','reviewed','star']
    // Only allowlisted labels, generated ISO dates, finite numbers and flags.
    body=[columns.join(','),...data.records.map(e=>columns.map(k=>e[k]??'').join(','))].join('\r\n')
  }
  const uri=URL.createObjectURL(new Blob([body],{type:format==='json'?'application/json':'text/csv;charset=utf-8'}))
  const link=document.createElement('a')
  link.href=uri;link.download='cyvora-'+data.savedAt.slice(0,10)+'-'+data.records.length+'.'+format
  document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(uri),30000)
}
const action = (id,label,extra='') => '<button type="button" data-p-act="'+id+'" '+extra+'>'+label+'</button>'
const options=(choices,value)=>choices.map(([id,label])=>'<option value="'+id+'"'+(String(id)===String(value)?' selected':'')+'>'+label+'</option>').join('')
const head=(over,title)=>'<span class="pl-code">'+over+'</span><h3>'+title+'</h3>'
function numbers(s){
  return '<div class="pl-nums">'+[
    [s.loads,'Resources','Same origin, including cache'],
    [ms(s.medianMs),'Median load','Peak '+ms(s.peakMs)],
    [pct(s.http2xx,s.knownStatuses),'HTTP 2xx',s.knownStatuses+' known statuses'],
    [s.pending,'To review',s.observations+' observations']
  ].map(([v,k,d])=>'<div><span class="pl-code">'+k+'</span><strong>'+v+'</strong><small>'+d+'</small></div>').join('')+'</div>'
}
function bars(events,threshold){
  const loads=events.filter(e=>e.kind==='Resource').slice(-36)
  if(!loads.length) return '<p class="pl-empty">No resource timings in this interval.</p>'
  const peak=Math.max(1,...loads.map(e=>e.durationMs))
  const chart=loads.map((e,i)=>{
    const height=Math.max(.7,110*e.durationMs/peak)
    return '<rect class="pl-'+classify(e,threshold)+'" x="'+(i*18+3)+'" y="'+(115-height)+'" width="12" height="'+height+'" rx="'+Math.min(3,height/2)+'"><title>'+e.summary+' · '+time(e.at)+' · '+e.durationMs+' ms</title></rect>'
  }).join('')
  const n=loads.length
  return '<div class="pl-chart"><svg viewBox="0 0 '+Math.max(180,n*18)+' 116" role="img" aria-label="'+n+' recent resource loads. Longest '+peak+' milliseconds. See Trace for individual timings." preserveAspectRatio="none">'+chart+'</svg></div><div class="pl-row pl-axis"><span>'+time(loads[0].at)+'</span><span>'+n+' loads · peak '+ms(peak)+'</span><span>'+time(loads[n-1].at)+'</span></div>'
}
function recommendations(s, threshold){
  return evidence(s,threshold).map(([title,p])=>'<div class="pl-rec"><h4>'+title+'</h4><p>'+p+'</p></div>').join('')
}
const intervals=[[0,'All retained events'],[1,'Last minute'],[5,'Last 5 minutes'],[15,'Last 15 minutes'],[60,'Last hour']]
function reportPage(r){
  const p=r.learning
  return '<article class="pl-card pl-sheet">'+head('CYVORA · Browser report','Page health summary')+
    '<p>'+new Date(r.savedAt).toLocaleString()+' · '+r.interval+' · '+r.summary.events+' events · '+r.source+'</p>'+
    numbers(r.summary)+'<p>HTTP errors '+r.summary.httpErrors+' / '+r.summary.knownStatuses+' known statuses ('+pct(r.summary.httpErrors,r.summary.knownStatuses)+'). Runtime errors '+r.summary.runtimeErrors+'. Offline signals '+r.summary.offlineChanges+'. Slow loads '+r.summary.slow+' (over '+ms(r.limitMs)+').</p>'+
    recommendations(r.summary,r.limitMs)+
    (p?'<div class="pl-rec"><h4>Learning progress</h4><p>'+p.lessons+' / '+p.totalLessons+' lessons · '+p.scenarios+' / '+p.totalScenarios+' scenarios reported by Academy this session.</p></div>':'')+
    '<small>Scope covers this tab’s recorded browser events only. No server probes, private inputs or full URLs. A successful load alone cannot establish security.</small></article>'
}
function printReport(r){
  const sheet=document.createElement('div')
  sheet.className='cyvora-print'
  sheet.innerHTML=reportPage(r)
  document.body.append(sheet)
  const remove=()=>sheet.remove()
  window.addEventListener('afterprint',remove,{once:true})
  try{window.print()}catch{remove()}
}
export function mount(root,initial){
  let page=initial,range=0,threshold=1000,kind='',level='',term='',starred=false,report,offset=0,dirty=true,clock
  const saved=[]
  const data=collect(()=>{dirty=true})
  const q=sel=>root.querySelector(sel)
  const now=()=>data.paused?data.frozen:Date.now()
  function current(){
    const start=now()-range*60000
    return data.events.filter(e=>!range||e.at>=start).sort((a,b)=>a.at-b.at||a.id-b.id)
  }
  function filtered(){
    return current().filter(e=>(!kind||e.kind===kind)&&(!level||level===classify(e,threshold)||(level==='pending'&&!e.reviewed&&classify(e,threshold)!=='Info'))&&(!starred||e.star)&&
      [e.summary,e.kind,e.httpStatus,'#'+e.id,classify(e,threshold),time(e.at)].join(' ').toLowerCase().includes(term.toLowerCase().trim())).reverse()
  }
  function snapshot(rows=current()){
    return {source:data.source,scope:'CYVORA browser tab only',savedAt:new Date().toISOString(),
      interval:intervals.find(([r])=>r===range)[1],limitMs:threshold,summary:stats(rows,threshold),learning:data.progress,
      records:rows.map(({at,...e})=>({...e,timeUTC:new Date(at).toISOString(),classification:classify(e,threshold)}))}
  }
  function draw(){
    clearInterval(clock)
    if(!pages.includes(page))return
    root.innerHTML='<div class="cy-pulse"><div class="pl-row"><nav aria-label="Page health">'+titles.map((t,i)=>'<a href="#'+pages[i]+'"'+(page===pages[i]?' aria-current="page"':'')+'>'+t+'</a>').join('')+'</nav>'+
      '<div class="pl-tools"><select data-p-field="range" aria-label="Time interval">'+options(intervals,range)+'</select>'+action('pause',data.paused?'Resume capture':'Pause capture')+'</div></div>'+
      '<div class="pl-row pl-meta"><span data-p-state></span><span>Current tab only · 250 event limit · cleared on reload</span></div>'+
      '<div data-p-body></div><div class="pl-foot"><span>HTTP status can be unavailable for some entries. Timings include browser cache and page processing. Backend and AI provider health are unavailable.</span></div></div>'
    if(page==='trace')trace()
    if(page==='command')command()
    if(page==='cortex')cortex()
    if(page==='reports'){report=snapshot();reports()}
    updateState()
    startTimer()
  }
  function startTimer(){
    clearInterval(clock)
    if(!document.hidden&&!data.paused&&pages.includes(page)) clock=setInterval(()=>{
      if(document.hidden||root.hidden)return
      if(page==='command' && (dirty||range) && !q('[data-p-body]').contains(document.activeElement))command()
      updateState()
    },1000)
  }
  function updateState(){
    const e=q('[data-p-state]')
    if(!e)return
    const pending=dirty&&page!=='command'&&!data.paused
    e.textContent=(data.paused?'Paused':navigator.onLine===false?'Browser offline':'Capturing')+' · '+data.events.length+' recorded'+(data.dropped?' · '+data.dropped+' expired':'')+(pending?' · New events available · refresh to view':'')
    e.className='pl-code'+(data.paused||navigator.onLine===false?' pl-warn':'')
  }
  function command(){
    dirty=false
    const rows=current(),s=stats(rows,threshold)
    const rowsByType=['Resource','Connection','Runtime','Page'].map(k=>[k,rows.filter(e=>e.kind===k).length])
    q('[data-p-body]').innerHTML=numbers(s)+'<div class="pl-split"><div class="pl-card">'+head(data.source,'Load times')+
      bars(rows,threshold)+'<div class="pl-legend"><span>Resource</span><span>Above '+ms(threshold)+'</span><span>HTTP error</span></div></div>'+
      '<section class="pl-card">'+head('Event mix',s.events+' records')+rowsByType.map(([k,n])=>'<div class="pl-meter"><div class="pl-row"><span>'+k+'</span><b>'+n+'</b></div><div><i style="width:'+100*n/Math.max(s.events,1)+'%"></i></div></div>').join('')+'</section></div>'+
      '<div class="pl-card"><div class="pl-row">'+head('Latest first','Activity')+'<a href="#trace">Open Trace ↗</a></div>'+
      (rows.length?rows.slice(-4).reverse().map(e=>'<div class="pl-log"><time>'+time(e.at)+'</time><b>'+e.summary+'</b><span class="pl-code pl-'+classify(e,threshold)+'">'+classify(e,threshold)+'</span><span>'+ms(e.durationMs)+'</span></div>').join(''):'<p class="pl-empty">No events in this interval.</p>')+'</div>'
  }
  function trace(){
    q('[data-p-body]').innerHTML='<div class="pl-card"><div class="pl-row"><div>'+head('Event review','Trace timeline')+'</div><div class="pl-tools">'+action('refresh','Refresh')+action('csv','Export CSV')+'</div></div>'+
      '<div class="pl-tools pl-filters"><input type="search" data-p-field="search" aria-label="Search captured events" maxlength="60" placeholder="Search event, time or status">'+
      '<select aria-label="Event type" data-p-field="kind">'+options([['','All categories'],...categories.map(k=>[k,k])],kind)+'</select>'+
      '<select aria-label="Classification" data-p-field="level">'+options([['','All levels'],['pending','Pending reviews'],...['Info','Slow','Offline','Error'].map(k=>[k,k])],level)+'</select>'+
      action('starfilter','Starred','aria-pressed="'+starred+'"')+action('reset','Reset filters')+'</div>'+
      '<div data-p-list></div><div class="pl-row pl-pagination">'+action('newer','← Newer')+'<small data-p-total role="status"></small>'+action('older','Older →')+'</div></div>'
    q('[data-p-field="search"]').value=term
    list()
  }
  function list(){
    dirty=false
    const rows=filtered()
    if(offset>=rows.length)offset=Math.max(0,Math.floor((rows.length-1)/12)*12)
    const visible=rows.slice(offset,offset+12)
    q('[data-p-total]').textContent=rows.length?(offset+1)+'–'+(offset+visible.length)+' of '+rows.length:'0 results'
    q('[data-p-act="newer"]').disabled=offset===0
    q('[data-p-act="older"]').disabled=offset+visible.length>=rows.length
    q('[data-p-act="csv"]').disabled=!rows.length
    q('[data-p-list]').innerHTML=visible.map(e=>{
      const flag=classify(e,threshold)
      const extra=e.kind==='Resource'?' · '+e.durationMs+' ms · HTTP '+(e.httpStatus??'unknown'):''
      const why=flag==='Slow'?'This duration exceeds your '+ms(threshold)+' review limit.':flag==='Offline'?'This browser reported offline status. Service availability is uncertain.':flag==='Error'?'The browser reported a failure. Check the timing and related errors before diagnosing it.':'Recorded as context. No review limit was crossed.'
      return '<details data-p-id="'+e.id+'"><summary><span class="pl-log"><time>'+time(e.at)+'</time><b>'+(e.star?'★ ':'')+e.summary+(e.reviewed?' ✓':'')+'</b><span class="pl-code pl-'+flag+'">'+flag+'</span><span>'+ms(e.durationMs)+'</span></span></summary>'+
        '<div class="pl-data"><p>#'+e.id+' · '+e.kind+extra+' · '+new Date(e.at).toISOString()+'</p><p>'+why+'</p><div class="pl-tools">'+action('star',e.star?'Remove star':'Star event','aria-pressed="'+e.star+'"')+action('ack',e.reviewed?'Reopen':'Mark reviewed')+'</div></div></details>'
    }).join('')||'<p class="pl-empty">No matching events. Try a wider interval or reset your filters.</p>'
  }
  function cortex(){
    dirty=false
    const rows=current(),s=stats(rows,threshold),times=rows.filter(e=>e.kind==='Resource').map(e=>e.durationMs)
    const a=median(times.slice(-10,-5)),b=median(times.slice(-5))
    const note=times.length<10?'A comparison needs 10 resource loads. This interval contains '+times.length+'.':
      'The latest five loads have a median of '+ms(b)+', compared with '+ms(a)+' for the previous five. Different file types and cache hits can shift this value.'
    q('[data-p-body]').innerHTML='<div class="pl-card"><div class="pl-row"><div>'+head('Rules · '+time(now()),'Review signals')+'</div><div class="pl-tools"><label>Slow above<select aria-label="Slow load threshold in milliseconds" data-p-field="limit">'+options([250,500,1000,2000,5000].map(k=>[k,ms(k)]),threshold)+'</select></label>'+action('refresh','Refresh')+'</div></div>'+
      numbers(s)+'<p>Counts include HTTP errors, script failures, offline events and slow loads. Each event counts once. An observation alone cannot identify a security incident.</p></div>'+
      '<div class="pl-split"><div class="pl-card">'+head('Ordered by impact','Next steps')+recommendations(s,threshold)+
      '<div class="pl-tools">'+action('observations','Review pending in Trace',s.pending?'':'disabled')+'<a href="#reports">Create report ↗</a></div></div>'+
      '<div class="pl-card">'+head('Resource trend','Median comparison')+bars(rows,threshold)+'<p>'+note+'</p></div></div>'
  }
  function reports(){
    dirty=false
    const previous=saved.find(r=>r.savedAt<report.savedAt&&r.interval===report.interval&&r.limitMs===report.limitMs)
    const delta=previous?report.summary.pending-previous.summary.pending:0
    q('[data-p-body]').innerHTML='<div class="pl-tools pl-exports">'+action('refresh','New snapshot')+action('save','Keep in tab',saved.includes(report)?'disabled':'')+
      action('json','JSON')+action('csv','Events CSV')+action('print','Print / PDF')+'</div><div class="pl-split">'+reportPage(report)+
      '<div class="pl-card">'+head('Up to 8 snapshots','Kept in this tab')+
      (previous?'<p>Change in pending reviews since '+time(Date.parse(previous.savedAt))+' with the same interval and threshold · '+(delta>0?'+':'')+delta+'.</p>':'')+
      (saved.length?saved.map((item,i)=>'<div class="pl-row pl-history">'+action('load',time(Date.parse(item.savedAt))+' · '+item.summary.events+' events','data-index="'+i+'" aria-pressed="'+(report===item)+'"')+action('delete','Remove','data-index="'+i+'" aria-label="Remove snapshot '+(i+1)+'"')+'</div>').join(''):'<p class="pl-empty">Keep this snapshot to compare another set of measurements in this tab. Download a copy to keep it after reload.</p>')+
      '<small>JSON includes the summary and recorded events. CSV contains events only. Print the summary to save a PDF where your browser supports it.</small></div></div>'
  }
  root.addEventListener('click',event=>{
    const b=event.target.closest('[data-p-act]')
    if(!b)return
    const i=Number(b.dataset.index)
    switch(b.dataset.pAct){
      case 'pause': data.toggle();b.textContent=data.paused?'Resume capture':'Pause capture';updateState();startTimer();break
      case 'refresh': draw();q('[data-p-act="refresh"]').focus();break
      case 'starfilter': starred=!starred;b.setAttribute('aria-pressed',starred);offset=0;list();break
      case 'reset': level=kind=term='';starred=false;offset=0;trace();q('[data-p-field="search"]').focus();break
      case 'star':case 'ack': {
        const id=Number(b.closest('details').dataset.pId)
        const e=data.events.find(e=>e.id===id)
        if(e){const key=b.dataset.pAct==='star'?'star':'reviewed';e[key]=!e[key]}
        list()
        const el=q('[data-p-id="'+id+'"]')
        if(el){el.open=true;el.querySelector('[data-p-act="'+b.dataset.pAct+'"]').focus()}
        else q('[data-p-field="search"]').focus()
        break
      }
      case 'newer': offset=Math.max(0,offset-12);list();break
      case 'older': offset+=12;list();break
      case 'observations': level='pending';kind=term='';starred=false;offset=0;location.hash='trace';break
      case 'save': if(!saved.includes(report)) saved.unshift(report);saved.splice(8);reports();break
      case 'load': report=saved[i];reports();break
      case 'delete': {const [removed]=saved.splice(i,1);if(report===removed)report=snapshot();reports();break}
      case 'print': printReport(report);break
      case 'json': download(report,'json');break
      case 'csv': download(page==='trace'?snapshot(filtered()):report,'csv');break
    }
  })
  root.addEventListener('input',event=>{
    if(event.target.dataset.pField==='search'){term=event.target.value;offset=0;list()}
  })
  root.addEventListener('change',event=>{
    const {dataset,value}=event.target
    switch(dataset.pField){
      case 'range':range=Number(value);offset=0;draw();q('[data-p-field="range"]').focus();break
      case 'kind':kind=value;offset=0;list();break
      case 'level':level=value;offset=0;list();break
      case 'limit':threshold=Number(value);cortex();q('[data-p-field="limit"]').focus();break
    }
  })
  window.addEventListener('cyvora:module',({detail})=>{if(page!==detail){page=detail;draw()}})
  document.addEventListener('visibilitychange',()=>{
    startTimer()
  })
  draw()
}
