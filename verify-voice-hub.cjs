const {chromium}=require(process.env.CYVORA_BROWSER_DRIVER||'playwright')
const assert=require('node:assert/strict')
async function run(){
 const b=await chromium.launch({executablePath:process.env.CYVORA_CHROME,headless:true,timeout:120000})
 try{
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'})
 p.setDefaultTimeout(40000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message.slice(0,80)))
 const hub='http://localhost:5173/#/ai-hub'
 const el=s=>p.locator('.voice-panel '+s)
 const btn=name=>p.getByRole('button',{name,exact:true}).first()
 await p.goto(hub,{waitUntil:'domcontentloaded',timeout:90000})
 if(await p.locator('.onboarding-skip').count())await p.locator('.onboarding-skip').click()
 await el('#engines').waitFor()
 console.log(await el('#engines').textContent(),await el('#permission').textContent())
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await p.addInitScript(()=>{
  window.SpeechRecognition=class{
    processLocally=true
    static available(){return Promise.resolve('available')}
    start(){this.onstart();this.onresult({results:[{0:{transcript:'Open Atlas'},isFinal:true}]});this.onend()}
    abort(){}
  }
  const track={stop(){window.stopped=true}}
  Object.defineProperty(navigator.mediaDevices,'getUserMedia',{value:async()=>({getTracks:()=>[track],getAudioTracks:()=>[track]})})
  window.AudioContext=class{createAnalyser(){return {getByteTimeDomainData(){}}}createMediaStreamSource(){return {connect(){}}}close(){return Promise.resolve()}}
  Object.defineProperty(window,'speechSynthesis',{value:{speak(){},cancel(){},addEventListener(){},removeEventListener(){},getVoices:()=>[{lang:'en-IN',localService:true,name:'test'}]}})
  window.SpeechSynthesisUtterance=class{}
 })
 await p.reload({waitUntil:'domcontentloaded',timeout:90000})
 if(await p.locator('.onboarding-skip').isVisible())await p.locator('.onboarding-skip').click()
 await el('#deviceTest').click()
 await el('#start').click()
 const c=await p.context().newCDPSession(p)
 assert.equal((await c.send('Runtime.evaluate',{expression:'window.stopped'})).result.value,true)
 await btn('Use transcript').click()
 assert.equal(await p.locator('.creator-dock textarea').inputValue(),'Open Atlas')
 await btn('Review command').click()
 assert.equal(new URL(p.url()).hash,'#/ai-hub')
 if(!process.env.CYVORA_CHROME.includes('Edge')){
  const requests=[]
  await p.route('**/api/ollama',r=>r.fulfill({json:{models:['qwen2.5-coder:1.5b']}}))
  await p.route('**/api/ollama/show',r=>r.fulfill({json:{chat:true,completion:false,vision:false,embedding:false,context:2048}}))
  await p.route('**/api/ollama/chat',r=>{
    const {model,prompt}=r.request().postDataJSON()
    requests.push(prompt)
    const body=[{delta:'Test reply'},{done:true,provider:'Ollama',model,task:'chat',output:'Test reply'}].map(x=>JSON.stringify(x)).join('\n')+'\n'
    return r.fulfill({status:200,contentType:'application/x-ndjson',body})
  })
  await p.locator('.nx-hub select').first().selectOption('ollama')
  await p.locator('.nx-hub select').nth(1).selectOption('qwen2.5-coder:1.5b')
  await btn('Send to Ollama').click()
  await btn('Read / repeat response').click()
  await btn('Stop speaking').click()
  await btn('Read / repeat response').click()
  await btn('Stop speaking').click()
  await p.getByLabel(/Include up to three recent/).check()
  await p.locator('.creator-dock textarea').fill('Next question')
  await btn('Send to Ollama').click()
  await btn('Clear conversation').click()
  assert.equal(requests.length,2)
  assert.match(requests[1],/Test reply/)
  console.log('PASS simulated stream, playback, context, history')
 }
 await btn('Confirm · Open Atlas').click()
 await p.waitForFunction(()=>location.hash==='#/security/globe')
 console.log('PASS input cleanup, final text, review, Atlas')
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
run().catch(e=>{console.error(e.message.slice(0,450));process.exitCode=1})
