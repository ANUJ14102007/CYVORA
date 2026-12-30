export function mountSpeech(root,claim=()=>()=>{}){
const $ = id => root.querySelector('#'+id)
const lifecycle=new AbortController()
const {signal}=lifecycle
let release=()=>{}, permission, capture, micToken=0, micTimer, frame, context
const media=navigator.mediaDevices
function endTest(){
  micToken++
  clearTimeout(micTimer)
  cancelAnimationFrame(frame)
  capture?.getTracks().forEach(track=>track.stop())
  capture=null
  context?.close().catch(()=>{})
  context=null
  $('level').value=0; $('signalState').textContent=''
  root.parentElement?.style.removeProperty('--nx-level')
  $('deviceTest').textContent='Test input for 5 seconds'
  if(!session)release()
}
async function devices(){
  try{
    const inputs=(await media.enumerateDevices()).filter(d=>d.kind==='audioinput')
    if(signal.aborted)return
    const selected=$('micChoice').value
    $('micChoice').replaceChildren(new Option('System default',''),...inputs.filter(d=>d.deviceId&&d.deviceId!=='default').map((d,i)=>new Option(d.label||'Input '+(i+1),d.deviceId)))
    if(inputs.some(d=>d.deviceId===selected))$('micChoice').value=selected
    $('devices').textContent=inputs.length?'Audio inputs listed: '+inputs.length:'No visible input. Allow access or reconnect a microphone.'
    if(!inputs.length && permission?.state==='granted' && session)finish(session,'audio-capture')
  }catch{$('devices').textContent='Device list unavailable. Check browser permissions.'}
}
$('deviceTest').disabled=!media?.getUserMedia || !isSecureContext
$('deviceTest').onclick=async()=>{
  if(capture || $('deviceTest').textContent.startsWith('Stop')){endTest();say('Input test cancelled.');return}
  if(session || document.hidden)return
  release=claim(suspend)
  const id=++micToken
  let peak=0, samplesRead=0
  $('inputResult').textContent=''
  $('deviceTest').textContent='Stop input test'
  say('Allow microphone access. Input test stays on device.')
  micTimer=setTimeout(()=>{endTest();say('Permission timed out. Check site settings.')},20000)
  try{
    const stream=await media.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,...($('micChoice').value?{deviceId:{exact:$('micChoice').value}}:{})}})
    if(id!==micToken){stream.getTracks().forEach(t=>t.stop());return}
    capture=stream
    clearTimeout(micTimer)
    micTimer=setTimeout(()=>{
      const result=!samplesRead?'Audio analyser inactive. Check browser audio permissions.':
        peak?'Input signal detected. Peak range '+peak+'/255. Speech recognition still needs a separate test.':
        'No signal measured. Check mute, Windows input level and the default microphone.'
      record('input',{peak,samplesRead})
      endTest()
      $('inputResult').textContent=result
      say(result)
    },5000)
    stream.getAudioTracks()[0].onended=()=>{if(id===micToken){endTest();say(errors['audio-capture'])}}
    context=new AudioContext()
    if(context.state==='suspended')await context.resume()
    if(id!==micToken)return
    const node=context.createAnalyser()
    node.fftSize=256
    context.createMediaStreamSource(stream).connect(node)
    const data=new Uint8Array(node.fftSize)
    say('Testing microphone locally…')
    let quietSince=performance.now(),lastPaint=0
    function measure(){
      if(id!==micToken)return
      node.getByteTimeDomainData(data)
      $('level').value=Math.max(...data)-Math.min(...data)
      if(context.state==='running'){
        samplesRead++
        const now=performance.now()
        if($('level').value>12)quietSince=now
        if(now-lastPaint>200){lastPaint=now;$('signalState').textContent=now-quietSince>600?'Quiet input':'Recent audio activity'}
        root.parentElement?.style.setProperty('--nx-level',String($('level').value/255))
        peak=Math.max(peak,$('level').value)
      }
      frame=requestAnimationFrame(measure)
    }
    measure()
    devices()
  }catch(e){
    if(id!==micToken)return
    endTest()
    say(e.name==='NotAllowedError'?errors['not-allowed']:errors['audio-capture']+' '+e.name)
  }
}
$('secure').textContent=isSecureContext?'Secure context':'Open localhost or HTTPS for microphone access.'
media?.addEventListener?.('devicechange',devices,{signal})
devices()
const C = window.SpeechRecognition || window.webkitSpeechRecognition
let api = false, local = false
try {
  const probe = new C()
  api = isSecureContext && typeof probe.start === 'function' && typeof probe.abort === 'function'
  local = api && 'processLocally' in probe
} catch { /* Constructor unavailable or restricted */ }
const providers = {
  local: {supported:local, create:()=>recognizer(true)},
  browser: {supported:api, create:()=>recognizer(false)},
  backend: {supported:false}, cloud: {supported:false}
}
const samples = {
  'en-IN':['en-IN','Pause animation'], 'hi-IN':['hi-IN','नीला घन बनाओ'],
  mixed:['en-IN','Neela cube banao'], 'en-US':['en-US','Pause animation']
}
const selection = () => samples[$('locale').value]
const engine = () => $('engine').value
const remote = () => engine()==='browser'
const say = msg => $('status').textContent=msg
const events = []
const serviceFailures=new Map()
const canUseLocal=()=>local && pack==='available'
function browserHelp(){
  return 'If using VS Code, open this page in standalone Google Chrome. '+(canUseLocal()?'You can also choose On device only.':'You can still type in AI Hub.')
}
function record(type,state){
  events.push({locale:selection()[0],sample:$('locale').value,engine:engine(),type,state})
  if(events.length>50) events.shift()
  $('evidence').textContent=JSON.stringify(events,null,2)
}
function recognizer(onDevice){
  const r=new C()
  if('processLocally' in r) r.processLocally=onDevice
  if(onDevice && r.processLocally!==true) throw new Error('Local processing unavailable')
  r.lang=selection()[0]
  r.interimResults=true
  r.continuous=false
  return r
}
let session=null, timer, generation=0, pack='unknown', service='unknown', poll, pending=null, deadline, stopping=false
const allowed = () => providers[engine()].supported && (remote()?!['checking','unsupported','unavailable'].includes(service):['available','unknown'].includes(pack))
function alternative(){
  if(!api) return 'Use a compatible browser on localhost or HTTPS with speech recognition enabled.'
  if(!remote() && service!=='unavailable') return 'Choose Browser service and review audio consent to try without a local pack.'
  if(remote())return browserHelp()
  return 'Try another language, check browser settings or recheck availability.'
}
function render(){
  const busy=!!session
  $('deviceTest').disabled=busy||!media?.getUserMedia||!isSecureContext
  root.classList.toggle('listening',busy)
  root.dataset.busy=String(busy)
  $('locale').disabled=$('engine').disabled=busy
  $('notice').hidden=!remote()
  $('consent').disabled=busy
  $('start').disabled=busy || !allowed() || (remote()&&!$('consent').checked)
  $('stop').disabled=!busy||stopping
  $('cancel').disabled=!busy
  $('clear').disabled=busy
  $('check').disabled=busy
  $('install').disabled=busy||remote()||!!pending||pack!=='downloadable'||typeof C?.install!=='function'
  $('cancelPack').disabled=!pending && !poll
  $('fallback').hidden=busy||(remote()?!canUseLocal():!api||['checking','unsupported','unavailable'].includes(service)||canUseLocal())
  $('fallback').textContent=remote()?'Choose on-device recognition':'Choose browser service'
  const failure=serviceFailures.get(selection()[0])
  $('engines').textContent='On device · '+(local?'API detected':'unsupported')+' | Browser speech · '+(failure?'last attempt failed ('+failure+'). '+browserHelp():api?'API availability: '+service:'unsupported')+'. Browser availability does not guarantee remote or mixed-language support.'
  $('pack').textContent='Local pack ('+selection()[0]+') · '+pack+({
    unavailable:' - This browser profile offers no install for this language. Recheck or try browser service.',
    unsupported:' - This browser lacks on-device recognition. Try standalone Chrome.',
    unknown:' - Availability could not be confirmed. A local attempt may fail.',
    downloadable:remote()?' - Select On device only to install.':typeof C?.install==='function'?' - Install before starting offline.':' - This browser has no install API.',
    downloading:' - Browser download in progress. No second download needed.'
  }[pack]||'')
}
async function capability(device){
  if(!(device?local:api)) return 'unsupported'
  if(typeof C.available!=='function') return 'unknown'
  let timeout
  try{
    return await Promise.race([C.available({langs:[selection()[0]],processLocally:device}),new Promise(resolve=>timeout=setTimeout(()=>resolve('unknown'),5000))])
  }catch {return 'unknown'}finally{clearTimeout(timeout)}
}
function stopPoll(){clearTimeout(poll);poll=null}
async function check(left=20){
  stopPoll()
  const id=++generation
  const states=await Promise.all([capability(true),capability(false)])
  if(signal.aborted||id!==generation)return
  ;[pack,service]=states
  record('availability',{pack,service})
  if(pack==='unavailable' && pending===selection()[0]) finishInstall('Pack unavailable. No automatic retry.')
  if(pack==='available' && pending===selection()[0]) finishInstall('Browser confirmed availability.')
  if(pack==='downloading' && left && !document.hidden) poll=setTimeout(()=>check(left-1),3000)
  if(pack==='downloading' && !left) $('download').textContent='Still downloading. Recheck manually. No new download started.'
  render()
  if(!session && pack==='available' && !remote() && $('status').textContent.startsWith('Choose Browser'))say('Ready to try on device.')
  if(!session && !allowed() && $('status').textContent.startsWith('Checking'))say(alternative())
  else if(!session && allowed() && ($('status').textContent.startsWith('Checking') || $('status').textContent.startsWith('Choose Browser')))say(remote()?'Review consent before starting.':'Ready to try on device.')
}
function finishInstall(text){
  clearTimeout(deadline)
  pending=null
  $('download').textContent=text
  render()
}
let ticket=0
$('install').onclick=async()=>{
  if($('install').disabled)return
  const lang=pending=selection()[0], id=++ticket
  pack='installing'
  say('Checking installation…')
  $('download').textContent='Installing '+lang+'… Browser controls the download.'
  render()
  deadline=setTimeout(()=>{
    if(id!==ticket||!pending)return
    ticket++
    finishInstall('Timed out waiting. Browser download may continue. Rechecking…')
    check()
  },90000)
  try{
    const ok=await C.install({langs:[lang],processLocally:true})
    if(id!==ticket||!pending)return
    pack='checking'
    finishInstall(ok?'Install returned. Check '+lang+' availability above.':'Browser declined or failed installation. Recheck before retrying.')
  }catch(e){
    if(id!==ticket||!pending)return
    finishInstall('Installation failed: '+e.name+'. Recheck to retry.')
  }
  check()
}
$('cancelPack').onclick=()=>{
  ticket++;generation++;stopPoll()
  if(pack==='installing')pack='checking'
  finishInstall('Stopped monitoring. Browser downloads cannot be cancelled here. Recheck before retrying.')
  check(0)
}
$('check').onclick=()=>{say('Checking capabilities…');check()}
const clear=()=>{$('live').textContent=$('final').textContent=''}
$('clear').onclick=clear
$('fallback').onclick=()=>{
  if(session||$('fallback').hidden)return
  $('engine').value=remote()?'local':'browser'
  choose()
  $(remote()?'consent':'engine').focus()
}
function choose(){
  if(pending && pending!==selection()[0]){
    ticket++
    finishInstall('Stopped monitoring '+pending+'. Its browser download may continue.')
  }else if(!pending)$('download').textContent=''
  clear()
  $('consent').checked=false
  $('phrase').textContent='Say “'+selection()[1]+'”'+($('locale').value==='mixed'?' · English (India) hint only. Mixed speech accuracy unverified.':'')
  pack=service='checking'
  say('Checking capabilities…')
  render()
  check()
}
$('engine').onchange=$('locale').onchange=choose
$('consent').onchange=render
const errors={
  'not-allowed':'Allow microphone access in site settings and Windows privacy settings.',
  'service-not-allowed':'Speech service blocked by browser policy.',
  'audio-capture':'Check the selected input device and close competing microphone apps.',
  'network':'Browser service connection failed. Check your connection.',
  'no-speech':'No speech detected. Try again.',
  'language-not-supported':'Language unsupported by this engine.',
  'language-unavailable':'Language unavailable.',
  'aborted':'Recognition was interrupted.'
}
function finish(r,error,abort=true){
  if(!r||session!==r)return
  clearTimeout(timer)
  session=null
  release()
  stopping=false
  r.onstart=r.onresult=r.onerror=r.onend=null
  if(abort)try{r.abort()}catch{/* already closed */}
  $('live').textContent=''
  $('consent').checked=false
  if(error){
    if(remote() && ['network','service-not-allowed','startup timeout','language-not-supported','language-unavailable'].includes(error)){
      serviceFailures.set(selection()[0],error)
    }
    record('error',error)
    say((errors[error]||'Speech failed: '+error+'.')+' '+alternative())
    check()
  }else say(abort?'Cancelled.':$('final').textContent?'Final transcript received.':'No final transcript. Try again.')
  render()
}
$('start').onclick=()=>{
  if($('start').disabled||session||document.hidden||!allowed()||(remote()&&!$('consent').checked))return
  endTest()
  clear()
  let r
  try{
    r=session=providers[engine()].create()
    release=claim(suspend)
    render()
    say('Starting… Allow the microphone if prompted.')
    timer=setTimeout(()=>finish(r,'startup timeout'),30000)
    let startedAt=performance.now();$('recognitionStats').textContent=''
    r.onstart=()=>{startedAt=performance.now()
      if(session!==r||stopping)return
      clearTimeout(timer)
      timer=setTimeout(()=>finish(r,'session timeout'),60000)
      say('Listening · '+selection()[0])
      record('started',true)
    }
    r.onresult=e=>{
      if(session!==r)return
      let final='',interim=''
      for(const item of Array.from(e.results)){
        if(item.isFinal)final+=item[0].transcript
        else interim+=item[0].transcript
      }
      const score=e.results[e.results.length-1]?.[0]?.confidence
      $('recognitionStats').textContent=Math.round(performance.now()-startedAt)+' ms since listening began'+(score>0&&score<=1?' · Browser confidence '+Math.round(score*100)+'%':'')
      $('live').textContent=interim.slice(-2000)
      $('final').textContent=final.slice(-2000)
      if(interim && !r.reportedInterim){record('interim',true);r.reportedInterim=true}
      if(final.trim() && remote() && serviceFailures.delete(selection()[0]))render()
      if(final)record('spoken-fixture',final.normalize('NFKC').toLowerCase().replace(/[.।!?]+$/,'').trim()===selection()[1].toLowerCase())
    }
    r.onerror=e=>finish(r,e.error||'unknown')
    r.onend=()=>finish(r,null,false)
    r.start()
  }catch(e){
    if(r)finish(r,e.name)
    else {$('consent').checked=false;say('Cannot initialize speech. '+alternative());render()}
  }
}
$('stop').onclick=()=>{
  const r=session
  if(!r||stopping)return
  stopping=true
  clearTimeout(timer)
  timer=setTimeout(()=>finish(r,'stop timeout'),3000)
  say('Stopping · waiting for final text')
  render()
  try{r.stop()}catch{finish(r)}
}
$('cancel').onclick=()=>finish(session)
function suspend(){
  endTest()
  finish(session)
  $('consent').checked=false
  stopPoll()
  render()
}
window.addEventListener('pagehide',suspend,{signal})
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else if(!session)check()},{signal})
navigator.permissions?.query({name:'microphone'}).then(p=>{
  if(signal.aborted)return
  permission=p
  p.onchange=()=>{if(p.state==='denied')suspend();$('permission').textContent='Microphone permission · '+p.state}
  p.onchange()
}).catch(()=>{$('permission').textContent='Permission status unavailable. Start to request access.'})
$('export').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify({results:events},null,2)],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url;a.download='cyvora-voice-live-results.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
choose()
return ()=>{
  lifecycle.abort()
  generation++;ticket++
  clearTimeout(deadline)
  if(permission)permission.onchange=null
  suspend()
}
}
