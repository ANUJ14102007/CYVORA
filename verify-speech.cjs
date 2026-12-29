const {chromium}=require(process.env.CYVORA_BROWSER_DRIVER||'playwright')
const assert=require('node:assert/strict')
async function run(){
 const b=await chromium.launch({executablePath:process.env.CYVORA_CHROME,headless:true,timeout:120000})
 try{
 const p=await b.newPage({viewport:{width:360,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.name))
 const url='http://localhost:5173/verification/voice-local.html'
 const el=id=>p.locator('#'+id)
 const wait=async()=>p.waitForFunction(()=>!document.querySelector('#pack').textContent.includes('checking'))
 const load=async()=>{await p.goto(url,{waitUntil:'domcontentloaded'});await wait()}
 await load()
 for(const lang of ['en-IN','hi-IN','mixed','en-US']){
  await el('locale').selectOption(lang);await wait()
  console.log(lang,await el('engines').textContent(),await el('pack').textContent(),await el('permission').textContent())
 }
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.addInitScript(()=>{
  const state=window.mock={pack:'unavailable',count:0,abort:0,install:0}
  window.SpeechRecognition=class{
   processLocally=false
   static available(o){return Promise.resolve(o.processLocally?state.pack:'available')}
   static install(){state.install++;state.pack='downloading';return Promise.resolve(true)}
   start(){state.r=this;state.count++;this.onstart()}
   stop(){this.onend()}
   abort(){state.abort++}
  }
 })
 const c=await p.context().newCDPSession(p)
 async function main(expression){
  const r=await c.send('Runtime.evaluate',{expression,returnByValue:true})
  assert.ok(!r.exceptionDetails,r.exceptionDetails?.exception?.description)
  return r.result.value
 }
 await load()
 await el('locale').selectOption('hi-IN');await wait()
 assert.ok(await el('start').isDisabled()&&await el('install').isDisabled())
 await el('fallback').click();await wait()
 assert.equal(await el('engine').inputValue(),'browser')
 assert.ok(!await el('consent').isChecked())
 assert.equal(await main('mock.count'),0)
 assert.ok(await el('start').isDisabled())
 for(const lang of ['hi-IN','en-IN','mixed']){
  await el('locale').selectOption(lang);await wait()
  await el('consent').check();await el('start').click()
  assert.deepEqual(await main('[mock.r.lang,mock.r.processLocally]'),[lang==='mixed'?'en-IN':lang,false])
  assert.ok(await el('start').isDisabled())
  await main("mock.r.onresult({results:[{0:{transcript:'sample'},isFinal:false}]})")
  assert.equal(await el('live').textContent(),'sample')
  await main("mock.r.onresult({results:[{0:{transcript:'private words'},isFinal:true}]})")
  assert.equal(await el('final').textContent(),'private words')
  assert.ok(!(await el('evidence').textContent()).includes('private words'))
  await el('stop').click()
  assert.ok(await el('start').isDisabled())
 }
 await el('consent').check();await el('start').click()
 await main("mock.r.onerror({error:'not-allowed'})")
 assert.match(await el('status').textContent(),/Allow microphone/)
 await el('consent').check();await el('start').click();await el('cancel').click()
 assert.deepEqual(await main('[mock.abort,mock.r.onend,mock.count]'),[2,null,5])
 await main("mock.pack='downloadable'")
 await el('engine').selectOption('local');await wait()
 await el('install').click()
 await p.waitForFunction(()=>document.querySelector('#pack').textContent.includes('downloading'))
 assert.ok(await el('install').isDisabled()&&await el('start').isDisabled())
 await main("mock.pack='available'");await el('check').click()
 await el('start').click()
 assert.deepEqual(await main('[mock.install,mock.r.processLocally]'),[1,true])
 await main("window.dispatchEvent(new Event('pagehide'))")
 assert.equal(await main('mock.abort'),3)
 await el('start').click()
 await main("mock.r.onerror({error:'network'})")
 assert.match(await el('status').textContent(),/connection failed/)
 assert.ok(await el('cancel').isDisabled())
 // A positive browser capability probe can coexist with a failed service.
 await el('engine').selectOption('browser');await wait()
 await el('consent').check();await el('start').click()
 await main("mock.r.onerror({error:'network'})")
 assert.match(await el('status').textContent(),/standalone Google Chrome/)
 assert.ok(await el('start').isDisabled() && !await el('consent').isChecked())
 assert.deepEqual(await main('[mock.count,mock.abort,mock.r.onresult,mock.r.onend]'),[8,5,null,null])
 await el('check').click();await wait()
 assert.match(await el('engines').textContent(),/last attempt failed .network./)
 assert.equal(await el('engine').inputValue(),'browser')
 await el('fallback').click();await wait()
 assert.equal(await el('engine').inputValue(),'local')
 assert.equal(await main('mock.count'),8)
 await main("mock.pack='unavailable'")
 await el('engine').selectOption('browser');await wait()
 assert.ok(await el('fallback').isHidden())
 await el('consent').check();await el('start').click()
 await main("mock.r.onerror({error:'service-not-allowed'})")
 assert.match(await el('status').textContent(),/blocked by browser policy/)
 assert.ok(await el('start').isDisabled())
 await el('consent').check();await el('start').click()
 await main("mock.r.onresult({results:[{0:{transcript:'sample'},isFinal:true}]});mock.r.onend()")
 assert.doesNotMatch(await el('engines').textContent(),/last attempt failed/)
 await el('engine').selectOption('local');await wait()
 console.log('PASS browser service failure, manual fallback, consent reset and recovery')
 await main("mock.pack='downloadable';SpeechRecognition.install=async()=>false")
 await el('check').click();await el('install').click()
 assert.match(await el('download').textContent(),/declined/)
 await main("SpeechRecognition.install=()=>new Promise(()=>{});const original=setTimeout;window.setTimeout=(fn,ms,...rest)=>original(fn,ms===90000?50:ms,...rest)")
 await el('install').click()
 await p.waitForFunction(()=>document.querySelector('#download').textContent.includes('Timed out'))
 await main("window.setTimeout=original")
 await el('install').click();await el('cancelPack').click()
 assert.match(await el('download').textContent(),/Stopped monitoring/)
 await main("delete SpeechRecognition.prototype.processLocally;SpeechRecognition.prototype.start=function(){throw new Error('startup')}")
 await el('engine').selectOption('browser');await wait()
 await el('consent').check();await el('start').click()
 assert.match(await el('status').textContent(),/failed/)
 assert.ok(await el('cancel').isDisabled())
 await p.addInitScript(()=>{window.SpeechRecognition=window.webkitSpeechRecognition=undefined})
 await load()
 assert.ok(await el('start').isDisabled())
 assert.match(await el('status').textContent(),/compatible browser/)
 await main(`Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>{
   const ctx=window.toneContext=new AudioContext()
   const out=ctx.createMediaStreamDestination()
   const tone=ctx.createOscillator()
   tone.connect(out)
   if(window.withTone)tone.start()
   await ctx.resume()
   return window.generated=out.stream
 }})`)
 for(const enabled of [true,false]){
   await main('window.withTone='+enabled)
   await el('deviceTest').click()
   await p.waitForFunction(()=>document.querySelector('#inputResult').textContent.length>0,null,{timeout:12000})
   assert.match(await el('inputResult').textContent(),enabled?/Input signal detected/:/No signal measured/)
   assert.equal(await main('generated.getTracks()[0].readyState'),'ended')
   await main('toneContext.close();true')
 }
 console.log('PASS synthetic Web Audio tone, silence and track release')
 assert.deepEqual(errors,[])
 console.log('PASS speech browser scenarios')
 }finally{await b.close()}
}
run().catch(e=>{console.error(e.message.slice(0,500));process.exitCode=1})
