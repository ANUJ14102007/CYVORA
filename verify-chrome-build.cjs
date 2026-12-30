// Offline production bundle smoke test. No server, network, microphone or certificate validation.
const {chromium}=require(process.env.CYVORA_BROWSER_DRIVER||'playwright')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CYVORA_CHROME,headless:true,timeout:120000})
 try{
 const p=await browser.newPage({viewport:{width:1366,height:920},hasTouch:true,reducedMotion:process.argv[5]==='normal'?'no-preference':'reduce',serviceWorkers:'block'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.name))
 const root=path.resolve('dist')
 const local=process.argv[3]==='localhost'
 if(!local)await p.route('**/*',async r=>{
   const u=new URL(r.request().url())
   const file=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname))
   if(u.hostname!=='cyvora.invalid'||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return r.fulfill({status:503,body:'offline'})
   return r.fulfill({path:file})
 })
 await p.addInitScript(()=>{
   window.SpeechRecognition=class{
     processLocally=false
     start(){window.fixture=this}
     abort(){this.aborted=true}
   }
 })
 await p.goto((local?'http://localhost:5173':'https://cyvora.invalid')+'/#/explore',{waitUntil:'domcontentloaded',timeout:90000})
 const l=x=>p.locator(x).first()
 await l('main').waitFor()
 if(await l('.onboarding-skip').count())await l('.onboarding-skip').click()
 assert.ok(await p.evaluate(()=>isSecureContext))
 console.log(local?'Development server':'Built app loaded',browser.version())
 if(process.argv[2]==='footer'){
   for(const width of [1366,390])for(const r of ['explore','security/globe','help','settings']){
     await p.setViewportSize({width,height:850})
     await p.evaluate(r=>{location.hash='/'+r},r)
     await p.waitForTimeout(1100)
     const a=l('.back-top')
     await a.scrollIntoViewIfNeeded()
     await p.waitForTimeout(650)
     assert.ok(await a.evaluate(el=>{
       const b=el.getBoundingClientRect()
       return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
     }),r+' '+width)
     await a.click()
     await p.waitForFunction(()=>scrollY<1)
     assert.equal(new URL(p.url()).hash,'#/'+r)
     console.log('PASS footer',width,r)
   }
 }else if(process.argv[2]==='controls'){
   const observations=[]
   const routes=require('./verification/chrome-first/control-survey-expanded.json')
   for(const {route} of routes){
     await p.evaluate(r=>{location.hash='/'+r},route)
     await p.waitForTimeout(950)
     const rows=await p.evaluate(async()=>{
       const tick=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
       for(const d of document.querySelectorAll('details'))d.open=true
       await tick()
       const rows=[]
       for(const el of document.querySelectorAll('button,a[href],input,textarea,select,summary,[role=button],[role=switch],[role=slider]')){
         const name=(el.getAttribute('aria-label')||el.title||el.labels?.[0]?.textContent||el.textContent||el.placeholder||'').trim().slice(0,65)
         const row={tag:el.localName,name,hit:'hidden',action:'not tested'}
         rows.push(row)
         if(el.matches(':disabled,[aria-disabled=true]')){row.hit='disabled';continue}
         if(!el.isConnected||!el.getClientRects().length||el.closest('[hidden],[inert],[aria-hidden=true]')||getComputedStyle(el).visibility==='hidden')continue
         el.scrollIntoView({block:'center',inline:'center',behavior:'instant'})
         const box=el.getBoundingClientRect()
         const target=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)
         row.hit=el.contains(target)?'center':target?.localName||'outside'
         if(el instanceof HTMLSelectElement&&!/model|provider|source|engine|voice|account|device/i.test(name)){
           const initial=el.value
           const other=[...el.options].find(o=>!o.disabled&&o.value&&o.value!==initial)
           if(!other)continue
           const choose=value=>{el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}))}
           choose(other.value)
           await tick()
           const changed=el.isConnected&&el.value===other.value
           if(el.isConnected)choose(initial)
           await tick()
           row.action=changed&&el.isConnected&&el.value===initial?'value round trip':'inspect'
         }else if(el.localName==='summary'&&el.parentElement instanceof HTMLDetailsElement){
           const d=el.parentElement,initial=d.open
           el.click()
           const changed=d.open!==initial
           if(changed)el.click()
           row.action=changed&&d.open===initial?'toggle round trip':'inspect'
         }
       }
       return rows
     })
     observations.push({route,hash:new URL(p.url()).hash,rows})
     fs.writeFileSync('verification/chrome-first/built-controls.json',JSON.stringify(observations,null,2))
     console.log(route,rows.length,rows.filter(r=>r.action==='inspect').length)
   }
 }else if(process.argv[2]==='memory'){
   const c=await p.context().newCDPSession(p)
   const rapid=process.argv[4]==='rapid'
   for(let i=1;i<=10;i++){
     for(const [name,marker] of [['globe','.atlas'],['phishing','.gd'],['sentinel','.sn']]){
       if(rapid)await p.goto(new URL('#/security/'+name,p.url()).href,{waitUntil:'domcontentloaded'})
       else await p.evaluate(n=>{location.hash='/security/'+n},name)
       await l(marker).waitFor()
       if(!rapid)await p.waitForTimeout(450)
     }
     await p.waitForTimeout(rapid?500:750)
     await c.send('HeapProfiler.collectGarbage')
     const heap=await c.send('Runtime.getHeapUsage')
     const dom=await c.send('Memory.getDOMCounters')
     console.log(i,heap.usedSize,dom.nodes,dom.jsEventListeners,dom.documents)
     assert.ok(await p.locator('canvas').count()<=1)
   }
   await p.waitForTimeout(6000)
   await c.send('HeapProfiler.collectGarbage')
   console.log('settled',(await c.send('Runtime.getHeapUsage')).usedSize,await c.send('Memory.getDOMCounters'))
 }else{
   async function select(title,id){
     await p.keyboard.press('Control+k')
     await l('.command-palette input').fill(title)
     await l('[data-command="feature-'+id+'"]').click({timeout:6000})
   }
   await select('Speak a prompt','speak')
   const speak=l('[data-entry=speak]')
   await speak.waitFor()
   if(!await p.evaluate(()=>!!window.fixture))await speak.click()
   async function result(text){
     await p.waitForFunction(()=>window.fixture?.processLocally&&!window.fixture.aborted)
     await p.evaluate(t=>window.fixture.onresult({resultIndex:0,results:[[{transcript:t}]]}),text)
   }
   await result('Create a rotating blue galaxy')
   await p.waitForFunction(()=>document.querySelector('[data-entry=prompt]').value==='Create a rotating blue galaxy')
   console.log('PASS shortcut:speak simulated')
   await p.evaluate(()=>document.activeElement.blur())
   await select('Voice commands','voice')
   await result('Open Atlas')
   await l('.atlas').waitFor()
   console.log('PASS card:voice simulated')
   await l('.voice-trigger').click()
   await p.waitForFunction(()=>window.fixture?.aborted&&document.querySelector('.voice-trigger').getAttribute('aria-pressed')==='false',null,{timeout:38000})
   console.log('PASS timeout cleanup')
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
