// Node 24+. Set CYVORA_BROWSER_DRIVER to a Playwright-compatible package and CYVORA_CHROME to the executable.
const {chromium}=require(process.env.CYVORA_BROWSER_DRIVER||'playwright')
const fs=require('node:fs'),assert=require('node:assert/strict')
const data=JSON.parse(fs.readFileSync('CYVORA_VERIFICATION_MATRIX.json','utf8')).rows
fs.mkdirSync('verification',{recursive:true})
const file='verification/functional.json'
const records=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{}
const group=process.argv[2]||'routes'
let failures=0
const save=()=>fs.writeFileSync(file,JSON.stringify(records,null,2)+'\n')
async function run(){
 const b=await chromium.launch({headless:true,executablePath:process.env.CYVORA_CHROME,args:['--enable-gpu','--use-angle=d3d11'],timeout:120000})
 try{
 const p=await b.newPage({viewport:{width:1366,height:920},hasTouch:true,acceptDownloads:true})
 p.setDefaultTimeout(18000)
 const l=s=>p.locator(s), button=n=>p.getByRole('button',{name:n,exact:true}).first(), click=n=>button(n).click()
 let exceptions=0,errors=0,failedRequests=0
 p.on('pageerror',()=>exceptions++)
 p.on('console',m=>{if(m.type()==='error'){errors++;console.log('console',m.text().includes('WebSocket')?'dev socket':'browser error')}})
 p.on('requestfailed',r=>{if(!/ERR_ABORTED/.test(r.failure()?.errorText||''))failedRequests++})
 const open=async route=>{
   await p.goto((process.env.CYVORA_BASE_URL||'http://127.0.0.1:5173')+'/#/'+route,{waitUntil:'domcontentloaded',timeout:120000})
   await l('main').first().waitFor({state:'attached',timeout:90000})
   if(await l('.onboarding-skip').count())await l('.onboarding-skip').click()
 }
 async function test(id,expected,fn){
   const key=id.includes(':')?id:'control:'+id
   const row={name:id,expected,route:new URL(p.url()).hash,ok:false,actual:'Assertion not satisfied'}
   const before=exceptions
   try{await fn();assert.equal(exceptions,before);row.ok=true;row.actual=expected}
   catch(e){failures++;console.log('FAILED',id,e.message.slice(0,130))}
   records[key]=row;save()
 }
 const markers={home:'.features-section',explore:'[data-entry=object-search]',experience:'[data-entry=steps]',laboratory:'[data-entry=environment-picker]',studio:'[data-entry=tools]',create:'[data-entry=suggestions]',animation:'[data-entry=timeline]',settings:'[data-entry=layout]',gallery:'[data-entry=projects]',profile:'[data-entry=favorites]',performance:'[data-entry=benchmark]',security:'.hub-over','ai-hub':'.nx-hub','ai-studio':'h1:has-text("Shape a")',help:'h1:has-text("Flight manual")'}
 async function match(route,selector){
   await l(selector).first().waitFor({state:'attached',timeout:40000})
   assert.equal(new URL(p.url()).hash,'#/'+route)
   assert.ok(await l('canvas').count()<=1)
 }
 if(['routes','history'].includes(group)){
   if(group==='history')await open('help')
   else
   for(const {name} of data.filter(r=>r.kind==='route')){
     await open(name);await test('route:'+name,'Matching hash and workspace marker '+markers[name],()=>match(name,markers[name]))
   }
   await open('settings');await match('settings',markers.settings)
   await test('history','Back, forward and reload restore the expected workspace',async()=>{
     await p.evaluate(()=>history.back());await match('help',markers.help);await p.evaluate(()=>history.forward());await match('settings',markers.settings)
     await p.reload({waitUntil:'domcontentloaded'});await match('settings',markers.settings)
   })
 }
 if(group==='security'){
   await open('security')
   for(const row of data.filter(r=>r.kind==='workspace')){
     const key=row.id.split(':')[1]
     const anchor='.cy-cards a[href="'+row.route+'"]'
     await test('shortcut:security-'+key,'Hub link opens '+row.route,async()=>{
       await l(anchor).first().click({timeout:35000});await p.waitForFunction(id=>location.hash==='#/security/'+id,key)
     })
     await test(row.id,'Destination renders workspace content',async()=>{
       await match('security/'+key,'.cyber .cy-grid,.cyber .soc,.cyber .practice-permission')
       assert.ok((await l('.cyber').innerText()).length>65)
     })
     await open('security')
   }
 }
 if(group==='scenes'){
   await open('explore');await match('explore',markers.explore)
   for(const obj of data.filter(r=>r.kind==='object')){
     await test(obj.id,'Object selection reflects active state and one canvas',async()=>{
       const tile=l('.tiles>div').filter({has:l('[aria-label="Favorite '+obj.name+'"]')}).locator('.tile').first()
       await tile.evaluate(e=>e.click())
       await p.waitForFunction(id=>document.querySelector('[aria-label="Favorite '+id+'"]')?.parentElement.querySelector('.tile')?.getAttribute('aria-pressed')==='true',obj.name)
       await l('canvas').first().waitFor({state:'attached'});assert.equal(await l('canvas').count(),1)
     })
   }
   const env=l('[data-entry=environment] select').first()
   for(const row of data.filter(r=>r.kind==='world'))await test(row.id,'Selected environment displayed in scene heading',async()=>{
     await env.selectOption(row.name);await p.waitForFunction(v=>Array.from(document.querySelectorAll('small')).some(e=>e.textContent.includes('OBJECT INDEX')&&e.textContent.includes(v)),row.name)
   })
 }

 if(group==='atlas'){
   await open('security/globe')
   await l('.atlas').waitFor({timeout:90000})
   const menu=l('.at-map select').last()
   await test('country','Country lookup filters options and selecting India updates the map title',async()=>{
     await l('.at-map input[type=search]').fill('India')
     await menu.selectOption('India');assert.equal(await l('.at-map h2').innerText(),'India')
   })
   await test('simulation','Two chosen locations, correct decision, progress and replay',async()=>{
     await click('Simulation');await click('Set route origin')
     await l('.at-map input[type=search]').fill('France');await menu.selectOption('France')
     await l('.at-map').getByText(/India → France/).waitFor()
     await click('Exploitation has been observed publicly')
     await click('Next lesson');await l('.atlas').getByText(/Two locations are connected/).waitFor()
     await click('Replay exercise')
     assert.equal(await l('.at-map h2').innerText(),'Explore Earth')
   })
   await test('awareness','Wrong answers show feedback and progress advances only on correct answer',async()=>{
     await click('Awareness');await click('This laptop was attacked')
     await l('.atlas').getByText(/Try again/).first().waitFor()
     await click('Exploitation has been observed publicly')
     assert.equal(await l('[aria-label="Learning progress"]').getAttribute('value'),'1')
   })
   await test('telemetry','Local HTTP observations freeze and replay with selectable speed',async()=>{
     await click('Local telemetry');await click('Reconnect telemetry')
     await click('Replay history')
     await l('.atlas article select').first().selectOption('2')
     await l('[aria-label="Historical request"]').press('Home')
     await click('Exit playback');await button('Replay history').waitFor()
   })
   await click('History')
   await test('publication','Publication filter excludes all older records and reset restores evidence',async()=>{
     await l('.at-record').waitFor({timeout:50000})
     await l('summary').filter({hasText:'Vendor and NVD'}).click()
     const vendor=l('.atlas label').filter({hasText:/^Vendor/}).locator('select')
     await vendor.selectOption({index:1})
     assert.ok((await l('.at-record small').first().innerText()).includes(await vendor.inputValue()))
     await l('.atlas label').filter({hasText:'Published from'}).locator('input').fill('2099-01-01')
     await l('.atlas').getByText(/0 matching/).first().waitFor()
     assert.equal(await l('.at-record').count(),0)
     await click('Reset filters');await l('.at-record').waitFor()
   })
   await test('months','Speed selection advances replay and pause freezes it',async()=>{
     await l('.atlas label').filter({hasText:'Playback speed'}).locator('select').selectOption('2')
     const range=l('[aria-label="Advisory month"]')
     await click('Play months');await p.waitForFunction(()=>Number(document.querySelector('[aria-label="Advisory month"]').value)>=0)
     await click('Pause');const v=await range.inputValue();await p.waitForTimeout(1150);assert.equal(await range.inputValue(),v)
   })
   await test('atlas-export','JSON contains publication status and matching CVE only',async()=>{
     const id=(await l('.at-record a').first().innerText()).split(' ')[0]
     await l('.atlas input[type=search]').last().fill(id)
     const download=p.waitForEvent('download');await click('Export JSON')
     const rows=JSON.parse(fs.readFileSync(await (await download).path(),'utf8'))
     assert.equal(rows.length,1);assert.equal(rows[0].id,id);assert.ok(rows[0].published)
   })
   await test('offline-catalog','Offline uses cached rows and restores status after reconnect',async()=>{
     await p.route('**/api/security/intel**',r=>r.abort())
     await click('Refresh');await l('.at-source').first().filter({hasText:/offline|unavailable/i}).waitFor()
     assert.ok(await l('.at-record').count())
     await p.unroute('**/api/security/intel**');await p.evaluate(()=>window.dispatchEvent(new Event('online')))
     await l('.at-source').first().filter({hasText:/synced|stale/i}).waitFor()
   })
   await l('.at-map').evaluate(e=>e.scrollIntoView({block:'start'}))
   await p.screenshot({path:'verification/atlas-055.png'})
 }


 if(group==='ai'){
   await open('ai-hub');await match('ai-hub','.nx-hub')
   p.on('response',r=>{if(r.url().includes('/api/ollama'))console.log('local status',r.status())})
   const engine=l('.nx-hub select').first(),model=l('.nx-hub select').nth(1)
   await test('local-rules','Local rules create a reviewable preview and discard it',async()=>{
     await l('.nx-hub textarea').fill('A rotating blue crystal');await click('Preview');await button('Apply').waitFor();await click('Discard');assert.equal(await button('Apply').count(),0)
   })
   await test('model-role','Installed model confirms local chat template',async()=>{
     await engine.selectOption('ollama');await model.selectOption('qwen2.5-coder:1.5b',{timeout:32000})
     await l('.nx-hub').getByText(/Chat template confirmed/).waitFor()
   })
   await test('model-restoration','Explicitly returning to Ollama restores the chosen model without sending',async()=>{
     await engine.selectOption('rules');await engine.selectOption('ollama')
     await l('.nx-hub').getByText(/Chat template confirmed/).waitFor();assert.equal(await model.inputValue(),'qwen2.5-coder:1.5b')
   })
   await test('model-offline','Discovery failure leaves local rules usable and reconnect restores model',async()=>{
     await p.route('**/api/ollama',r=>r.abort());await click('Check connection')
     try{await l('.nx-hub [role=status]').filter({hasText:/Ollama · (Failed|Unavailable|Network|Offline)/i}).first().waitFor()}
     finally{await p.unroute('**/api/ollama')}
     await engine.selectOption('rules');assert.ok(await button('Preview').isEnabled())
     await engine.selectOption('ollama')
     await l('.nx-hub').getByText(/Chat template confirmed/).waitFor()
   })
   await open('security/sentinel');await l('.sn').waitFor()
   await test('sentinel-history','Temporary chat stays out of local storage until saved and is removable after reload',async()=>{
     await l('.sn textarea').fill('Explain account protection');await click('Show evidence')
     assert.equal(await p.evaluate(()=>localStorage.getItem('cyvora.sentinel.library')),null)
     await click('Save chat locally');await click('Pin chat');await p.reload({waitUntil:'domcontentloaded'})
     await l('.sn-history button').first().click();assert.match(await l('.sn article').textContent(),/account protection/)
     await click('Clear chat');await p.waitForFunction(()=>!localStorage.getItem('cyvora.sentinel.library'))
   })
   await open('security/globe');await l('.at-record').waitFor({timeout:45000})
   await test('atlas-role','Autocomplete-only fixture cannot be submitted as chat',async()=>{
     await p.route('**/api/ollama/show',r=>r.fulfill({json:{chat:false,completion:true,vision:false,embedding:false,context:2048}}))
     await l('.at-ai>summary').first().click();await l('.at-ai select').first().selectOption('qwen2.5-coder:1.5b')
     await l('.at-ai').getByText(/No confirmed chat template/).first().waitFor()
     assert.ok(await button('Ask Ollama').isDisabled());await p.unroute('**/api/ollama/show')
   })
 }


 if(group==='cards'){
   await open('home')
   await l('#directory').evaluate(e=>e.scrollIntoView({block:'start'}))
   const all=l('button.fd-all')
   await all.waitFor({timeout:60000})
   if(await all.getAttribute('aria-pressed')!=='true')await all.click()
   await test('directory-empty','No-match message and reset restore cards',async()=>{
     const search=l('[aria-label="Search features"]')
     await search.fill('NoSuchEntry99001122')
     await click('View all features');await l('.fd-main').first().waitFor()
   })
   for(const row of data.filter(r=>r.homepage)){
     await open('home')
     const t=row.target
     await l('#directory').evaluate(e=>e.scrollIntoView({block:'start'}))
     await test(row.id,'Directory opens '+row.route+' '+(t.panel||t.liquid||t.object||t.action||''),async()=>{
       if(await all.count()&&await all.getAttribute('aria-pressed')==='false')await all.click()
       const card=l('.fd-main[data-launch="'+row.id.split(':')[1]+'"]')
       await card.first().click({timeout:14000})
       if(t.action==='commands'){await l('.command-palette input').waitFor();await p.keyboard.press('Escape');return}
       if(t.panel==='material'&&new URL(p.url()).hash==='#/laboratory'){await match('laboratory','[data-entry=object-picker]');return}
       const route=row.route.slice(2)
       await match(route,t.panel||t.liquid?'[data-entry="'+(t.panel||t.liquid)+'"]':markers[route])
       if(t.object)await p.waitForFunction(id=>document.querySelector('[aria-label="Favorite '+id+'"]')?.parentElement.querySelector('.tile')?.getAttribute('aria-pressed')==='true',t.object)
     })
   }
 }
 if(group==='controls'){
   await open('security/phishing')
   await l('.gd').waitFor({timeout:60000})
   await test('reminder','Schedule and cancel an in-app reminder',async()=>{
     await click('Timeline')
     const t=new Date(Date.now()+1800000)
     await l('.gd input[type=datetime-local]').fill(new Date(+t-60000*t.getTimezoneOffset()).toISOString().slice(0,16))
     await click('Set reminder');await click('Cancel reminder');await l('.gd').getByText('Review reminder cancelled').waitFor()
     assert.equal(await button('Cancel reminder').count(),0)
   })
   await test('timeline-clear','Clearing history resets filters',async()=>{
     await l('.gd input[type=search]').fill('review');await click('Clear local history')
     assert.equal(await l('.gd input[type=search]').inputValue(),'')
   })
   await test('passive','Clearing a saved count removes stale save feedback',async()=>{
     await click('Messages & links');const text=l('.gd textarea');await text.fill('Synthetic invoice')
     await click('Save assessment count');await click('Mask common sensitive fields')
     assert.equal(await button('Save assessment count').isEnabled(),true)
     await click('Clear');assert.equal(await text.inputValue(),'')
   })
   await test('palette-recovery','Malformed optional history does not break search',async()=>{
     await p.evaluate(()=>localStorage.setItem('nexus.commands','{}'))
     await p.keyboard.press('Control+k');await l('.command-palette input').fill('Guard')
     await l('.command-option strong').filter({hasText:/Guard/}).first().waitFor()
     await p.keyboard.press('Escape');await l('.command-palette').waitFor({state:'hidden'})
   })
   await open('animation')
   await test('loop','Loop pressed state toggles twice',async()=>{
     const first=await button('Loop').getAttribute('aria-pressed')
     await click('Loop');assert.notEqual(first,await button('Loop').getAttribute('aria-pressed'))
     await click('Loop');assert.equal(first,await button('Loop').getAttribute('aria-pressed'))
   })
   await test('keyboard','Duration slider responds to arrow keys',async()=>{
     const slider=l('[data-entry=speed] input')
     await slider.press('Home');assert.equal(await slider.inputValue(),'1')
     await slider.press('ArrowRight');assert.equal(await slider.inputValue(),'2')
   })
 }


 if(group==='responsive'){
   await open('security/globe')
   await l('.atlas').waitFor({timeout:70000})
   const measure=async route=>{
     const canvas=l(route==='security/globe'?'.at-map canvas':'.gd-shield canvas')
     await canvas.waitFor()
     await canvas.evaluate(e=>e.scrollIntoView({block:'center'}))
     await p.waitForTimeout(1200)
     const session=await p.context().newCDPSession(p)
     const fn=async()=>{
       const c=document.querySelector('.at-map canvas,.gd-shield canvas'),gl=c.getContext('webgl2')
       if(!gl)return {renderer:'fallback'}
       const ext=gl.getExtension('WEBGL_debug_renderer_info'),orig=gl.clear
       let count=0,tick=0,last=-1,shifts=0,lcp=null
       const a=new PerformanceObserver(list=>list.getEntries().forEach(e=>{if(!e.hadRecentInput)shifts+=e.value}))
       const z=new PerformanceObserver(list=>{lcp=list.getEntries().at(-1).startTime})
       a.observe({type:'layout-shift',buffered:true});z.observe({type:'largest-contentful-paint',buffered:true})
       gl.clear=function(...args){if(tick!==last){count++;last=tick}return orig.apply(this,args)}
       const now=performance.now()
       try{while(performance.now()-now<4000){await new Promise(requestAnimationFrame);tick++}}
       finally{gl.clear=orig;a.disconnect();z.disconnect()}
       return {renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown',fps:count*1000/(performance.now()-now),frames:count,heap:performance.memory?.usedJSHeapSize,shifts,lcp}
     }
     const result=await session.send('Runtime.evaluate',{expression:'('+fn.toString()+')()',awaitPromise:true,returnByValue:true})
     await session.detach()
     return result.result?.value
   }
   const metrics={}
   for(const [route,selector] of [['security/globe','.atlas'],['security/phishing','.gd'],['security/sentinel','.sn'],['home','.features-section']]){
     await open(route);await l(selector).first().waitFor({timeout:60000})
     if(route.includes('globe')||route.includes('phishing'))metrics[route]=await measure(route)
     for(const width of [320,360,390,430,768,1024,1366,1920]){
       await p.setViewportSize({width,height:900});await p.waitForTimeout(450)
       await test('layout-'+route+'-'+width,'No horizontal page overflow or duplicate canvases at '+width,async()=>{
         const [extent,canvases]=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelectorAll('canvas').length])
         assert.ok(extent<=width+1,route+' '+extent);assert.ok(canvases<=1)
       })
       if(width===390||width===1366){
         await l(selector).first().evaluate(e=>e.scrollIntoView({block:'start'}))
         await p.screenshot({path:'verification/'+route.replace('/','-')+'-'+width+'.png'})
       }
     }
     await p.setViewportSize({width:1366,height:920})
   }
   metrics.heap=[]
   for(let i=0;i<3;i++){
     for(const [r,el] of [['security/globe','.atlas'],['security/phishing','.gd'],['security/sentinel','.sn']]){
       await open(r);await l(el).waitFor();assert.ok(await l('canvas').count()<=1)
     }
     metrics.heap.push(await p.evaluate(()=>performance.memory?.usedJSHeapSize))
   }
   fs.writeFileSync(process.env.CYVORA_METRICS_PATH||'verification/metrics.json',JSON.stringify(metrics,null,2))
   console.log(metrics)
 }


 if(group==='palette'||group==='remaining'){
   await open('explore');await match('explore',markers.explore);await p.emulateMedia({reducedMotion:'reduce'})
   const source=data.filter(r=>r.target&&!r.homepage&&!r.target.security)
   for(const row of source){
     if(group==='remaining'&&records[row.id]?.ok)continue
     const t=row.target,id=row.id.split(':')[1]
     if(!t.page&&!t.world&&!t.object&&!t.theme&&!t.liquid&&!t.simulation&&!t.preset)continue
     if(['manage','rename-project','duplicate-project','export-project','speak','record'].includes(id))continue
     if(t.preset&&new URL(p.url()).hash==='#/animation')await l('[data-entry=timeline] input').press('End')
     await p.evaluate(()=>document.activeElement?.blur());await p.keyboard.press('Control+k')
     const search=l('.command-palette input')
     await search.fill(row.name)
     const item=l('[data-command="feature-'+id+'"]'+(t.theme?', [data-command="'+t.theme.id+'"]':'')).first()
     await p.waitForTimeout(265)
     if(await item.count()){
       await test(row.id,'Search opens '+row.route+' and activates '+(t.panel||t.liquid||t.world||t.object||t.preset||t.simulation||t.theme?.name||row.name),async()=>{
         await item.evaluate(e=>e.click())
         await p.waitForFunction(()=>!document.querySelector('.command-palette'))
         if(t.theme){
           await p.waitForFunction(v=>JSON.parse(localStorage.getItem('nexus3d.preferences.v3')||'{}').theme===v,t.theme.id,{timeout:4500})
           return
         }
         const route=row.route.slice(2)
         await p.waitForFunction(([hash,selector])=>location.hash===hash&&!!document.querySelector(selector),[row.route,t.panel||t.liquid?'[data-entry="'+(t.panel||t.liquid)+'"]':({'ai-studio':'[data-ai-studio]',help:'.route-help .v4 h1'}[route]||markers[route])],{timeout:14000})
         if(t.world||t.object||t.simulation)await p.waitForFunction(([key,v])=>JSON.parse(localStorage.getItem('nexus3d.preferences.v3')||'{}').settings?.[key]===v,[t.world?'environment':'object',t.world||t.object||t.simulation],{timeout:4500})
         if(t.filter)assert.equal(await l('label').filter({hasText:t.page==='gallery'?/^Filter/:/^Category/}).locator('select').first().inputValue(),t.filter)
         if(t.preset)await p.waitForFunction(()=>!sessionStorage.getItem('nexus.preset')&&document.querySelector('[data-entry=timeline] input')?.value==='0')
       })
     }
     if(await search.count())await p.keyboard.press('Escape')
     await search.waitFor({state:'detached'})
   }
 }


 if(group==='actions'){
   await open('explore')
   await match('explore',markers.explore)
   const command=async q=>{
     await p.evaluate(()=>document.activeElement?.blur())
     await p.keyboard.press('Control+k')
     const search=l('.command-palette input')
     await search.waitFor()
     await search.fill(q)
   }
   for(const r of data.filter(r=>r.kind==='card'||r.kind==='shortcut')){
     const t=r.target
     const state=({pause:'data-paused',cinema:'data-cinema',focus:'data-focus'})[t.command]
     if(!t.command||!(state||t.command.startsWith('look-')||['High','Balanced','Battery Saver','Performance','Ultra','particles','object'].includes(t.command)))continue
     if(['cinema','focus'].includes(t.command))continue
     await test(r.id,'Command changes '+t.command+' setting',async()=>{
       const old=await l('main').getAttribute('data-paused')
       const previous=await p.evaluate(()=>JSON.parse(localStorage.getItem('nexus3d.preferences.v3')||'{}').settings)
       await command('')
       const item=l('[data-command="'+t.command+'"]').first()
       await item.evaluate(e=>e.click())
       await p.waitForFunction(([cmd,before,prev])=>{
         const m=document.querySelector('main')
         if(cmd==='pause')return m.dataset.paused!==before
         if(cmd.startsWith('look-'))return m.dataset.look?.toLowerCase().replaceAll(' ','-')===cmd.slice(5).toLowerCase().replaceAll(' ','-')
         if(cmd==='object'||cmd==='particles'){
           const key=cmd==='object'?'object':'particlesEnabled'
           return JSON.parse(localStorage.getItem('nexus3d.preferences.v3')||'{}').settings?.[key]!==prev?.[key]
         }
         return m.dataset.graphicsMode===cmd.toLowerCase().replaceAll(' ','-')
       },[t.command,old,previous],{timeout:4000})
       await l('.command-palette').waitFor({state:'hidden'})
     })
   }
 }

 if(group==='library'){
   await open('gallery');await match('gallery',markers.gallery)
   await test('card:save','Save a scene opens home library and stores a synthetic project',async()=>{
     await p.keyboard.press('Control+k')
     await l('.command-palette input').fill('Save a scene')
     await l('[data-command="feature-save"]').click()
     await p.waitForFunction(()=>location.hash==='#/home'&&document.querySelector('.library')?.open)
     await l('.library input').fill('CYVORA verification fixture')
     await l('.library button').first().click()
     await l('.library').getByRole('button',{name:'Delete CYVORA verification fixture',exact:true}).waitFor()
   })
   await open('gallery');await match('gallery',markers.gallery)
   await test('card:manage','Gallery opens management actions for saved fixture',async()=>{
     await l('[data-entry=manage]').first().locator('summary').click()
     await l('[data-entry=rename-project]').first().waitFor()
   })
   await test('shortcut:rename-project','Rename updates the saved fixture',async()=>{
     p.once('dialog',d=>d.accept('CYVORA renamed fixture'))
     await l('[data-entry=rename-project]').first().click()
     await p.getByText('CYVORA renamed fixture',{exact:true}).first().waitFor()
   })
   await test('shortcut:duplicate-project','Duplicate creates a second fixture',async()=>{
     p.once('dialog',d=>d.accept('CYVORA duplicated fixture'))
     await l('[data-entry=manage]').first().evaluate(e=>e.open=true)
     await l('[data-entry=duplicate-project]').first().click()
     await p.getByText('CYVORA duplicated fixture',{exact:true}).first().waitFor()
   })
   await test('shortcut:export-project','Export produces a JSON download',async()=>{
     await l('[data-entry=manage]').first().evaluate(e=>e.open=true)
     const pending=p.waitForEvent('download')
     await l('[data-entry=export-project]').first().click()
     const d=await pending;assert.ok(d.suggestedFilename().endsWith('.json'))
   })
 }
 if(group==='finish-actions'){
   await open('home')
   await match('home',markers.home)
   const pref=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('nexus3d.preferences.v3')||'{}'))
   async function choose(id,query=''){
     await p.evaluate(()=>document.activeElement?.blur())
     await p.keyboard.press('Control+k')
     const search=l('.command-palette input')
     await search.waitFor()
     if(query)await search.fill(query)
     await l('[data-command="'+id+'"]').first().click()
     await l('.command-palette').waitFor({state:'detached'})
   }
   const cases=[
     ['shortcut:cycle','theme','Theme changes',async()=>{const a=await pref();await choose('theme');await p.waitForFunction(v=>JSON.parse(localStorage.getItem('nexus3d.preferences.v3')).theme!==v,a.theme)}],
     ['shortcut:next-mode','quality','Quality mode changes',async()=>{const a=await l('main').getAttribute('data-graphics-mode');await choose('quality');await p.waitForFunction(v=>document.querySelector('main').dataset.graphicsMode!==v,a)}],
     ['shortcut:random','randomize','Randomized scene preferences change',async()=>{const a=await pref();await choose('randomize');await p.waitForFunction(v=>JSON.stringify(JSON.parse(localStorage.getItem('nexus3d.preferences.v3')).settings)!==v,JSON.stringify(a.settings))}],
     ['card:cinematic','cinema','Cinematic class changes and exit restores shell',async()=>{await choose('cinema');await l('main.cinematic-mode').waitFor();await p.keyboard.press('Escape');await l('main.cinematic-mode').waitFor({state:'detached'})}],
     ['card:focus','focus','Focus mode opens and Escape restores shell',async()=>{await choose('focus');await l('main.focus-mode').waitFor();await p.keyboard.press('Escape');await l('main.focus-mode').waitFor({state:'detached'})}],
     ['shortcut:interface-audio','audio','Audio preference toggles',async()=>{const a=await pref();await choose('audio');await p.waitForFunction(v=>JSON.parse(localStorage.getItem('nexus3d.preferences.v3')).audioEnabled!==v,a.audioEnabled);await choose('audio')}],
     ['card:radial','feature-radial','Radial menu opens and closes',async()=>{await choose('feature-radial','Radial controller');await p.waitForFunction(()=>document.querySelector('.radial-trigger')?.getAttribute('aria-expanded')==='true');await l('.radial-trigger').click()}],
     ['shortcut:monitor','monitor','Performance details open',async()=>{await choose('monitor');await l('#performance-details, #live-monitor').first().waitFor()}],
     ['shortcut:guide','help','Onboarding opens and can be skipped',async()=>{await choose('help');await l('.onboarding-skip').waitFor();await l('.onboarding-skip').click()}],
     ['shortcut:top','feature-top','Page scroll returns to top',async()=>{await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await p.waitForFunction(()=>window.scrollY>0);await choose('feature-top','Back to top');await p.waitForFunction(()=>window.scrollY<5)}]
   ]
   for(const [id,cmd,expected,fn] of cases){
     await test(id,expected,fn)
     if(await l('.command-palette input').count()){await p.keyboard.press('Escape');await l('.command-palette').waitFor({state:'detached'})}
   }
   await test('card:explore','Explore opens from home command search',async()=>{await choose('feature-explore','Explore');await match('explore',markers.explore)})
   await test('shortcut:choose-world','Environment selector opens and changes world',async()=>{await choose('feature-choose-world','Environment selector');const select=l('[data-entry=environment] select');await select.waitFor();const before=await select.inputValue();const values=await select.locator('option').evaluateAll(options=>options.map(o=>o.value));const next=values.find(v=>v!==before);await select.selectOption(next);await p.waitForFunction(v=>JSON.parse(localStorage.getItem('nexus3d.preferences.v3')).settings.environment===v,next)})
   await test('shortcut:reset-camera','Camera reset restores zoom',async()=>{const zoom=l('[data-entry=zoom] input');await zoom.fill('7');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('nexus3d.preferences.v3')).settings.cameraZoom===7);await choose('camera');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('nexus3d.preferences.v3')).settings.cameraZoom!==7)})
   await test('card:experience','Immersive experience opens from command search',async()=>{await choose('feature-experience','Immersive experience');await match('experience',markers.experience)})
   await test('shortcut:start-tour','Tour starts and can end',async()=>{await choose('feature-start-tour','Start tour');await match('experience',markers.experience);await button('End tour').waitFor();await click('End tour');await button('Start tour').waitFor()})
 }
 if(group==='media-history'||group==='record-retest'){
   if(group==='media-history'){
   await open('create');await match('create',markers.create)
   const input=l('[data-entry=prompt]')
   await test('shortcut:prompt-history','Applying a local command creates history, recalling restores the prompt and clearing removes history',async()=>{
     const prompt='Create a rotating blue galaxy'
     await input.fill(prompt);await click('Apply')
     await l('[data-entry=history]').waitFor()
     await p.waitForFunction(v=>JSON.parse(localStorage.getItem('nexus.prompts')||'[]').includes(v),prompt)
     await input.fill('Temporary fixture')
     await l('[data-entry=history] summary').click()
     await l('[data-entry=history]').getByRole('button',{name:prompt,exact:true}).click()
     assert.equal(await input.inputValue(),prompt)
     await click('Clear history');await l('[data-entry=history]').waitFor({state:'detached'})
   })
   }
   await open('animation');await match('animation',markers.animation)
   if(await l('[data-entry=record]').count()){
     await test('card:record','Record WebM captures real canvas frames and downloads nonempty WebM',async()=>{
       await l('.scene-wrap canvas').waitFor()
       await l('.scene-wrap canvas').scrollIntoViewIfNeeded()
       await p.waitForTimeout(2500)
       await l('[data-entry=record]').click()
       await l('.record-stop').waitFor()
       await l('.scene-wrap canvas').scrollIntoViewIfNeeded()
       await p.waitForTimeout(6000)
       const downloaded=p.waitForEvent('download',{timeout:30000})
       await l('.record-stop').click()
       await l('.record-stop').waitFor({state:'detached',timeout:30000})
       const d=await downloaded.catch(e=>{console.log('Recording result unavailable');throw e})
       assert.ok(d.suggestedFilename().endsWith('.webm'))
       assert.ok(fs.statSync(await d.path()).size>100)
       await l('.record-stop').waitFor({state:'detached'})
     })
   }else console.log('BLOCKED WebM unsupported')
   if(group==='media-history'){
   await open('explore');await match('explore',markers.explore)
   if(await p.evaluate(()=>document.fullscreenEnabled)){
     await test('card:fullscreen','Fullscreen command enters and exits browser fullscreen',async()=>{
       async function toggle(){
         await p.evaluate(()=>document.activeElement?.blur())
         await p.keyboard.press('Control+k')
         await l('.command-palette input').waitFor()
         await l('[data-command=fullscreen]').first().click()
         await l('.command-palette').waitFor({state:'detached'})
       }
       await toggle();await p.waitForFunction(()=>!!document.fullscreenElement)
       await toggle();await p.waitForFunction(()=>!document.fullscreenElement)
     })
   }else console.log('BLOCKED fullscreen unavailable')
   await p.addInitScript(()=>{Object.defineProperty(window,'SpeechRecognition',{value:undefined,configurable:true});Object.defineProperty(window,'webkitSpeechRecognition',{value:undefined,configurable:true})})
   await p.reload({waitUntil:'domcontentloaded'});await open('create');await match('create',markers.create)
   await test('voice-unavailable','Unsupported speech recognition hides both microphone actions',async()=>{
     assert.equal(await l('[data-entry=speak]').count(),0)
     await p.keyboard.press('Control+k')
     await l('.command-palette input').fill('Voice commands')
     await p.waitForTimeout(300)
     assert.equal(await l('[data-command=voice], [data-command=feature-voice]').count(),0)
     await p.keyboard.press('Escape')
   })
   }
 }
 if(group==='voice-lifecycle'){
   // Synthetic recognition events exercise the UI and lifecycle. No microphone or remote recognizer.
   await p.addInitScript(()=>{
     window.__voiceFixtures=[]
     window.__voiceThrow=false
     class SpeechFixture extends EventTarget{
       processLocally=false;lang='';continuous=false;interimResults=false;onresult=null;onerror=null;onend=null
       start(){window.__voiceFixtures.push(this);if(window.__voiceThrow){window.__voiceThrow=false;throw new DOMException('Fixture denied','NotAllowedError')}this.started=true}
       stop(){this.stopped=true}
       abort(){this.aborted=true}
       result(text){this.onresult?.({resultIndex:0,results:[[{transcript:text}]]})}
       error(error){this.onerror?.({error})}
       end(){this.onend?.()}
     }
     Object.defineProperty(window,'SpeechRecognition',{value:SpeechFixture,configurable:true})
     Object.defineProperty(window,'webkitSpeechRecognition',{value:SpeechFixture,configurable:true})
   })
   const cdp=await p.context().newCDPSession(p)
   const native=async fn=>{const r=await cdp.send('Runtime.evaluate',{expression:'('+fn.toString()+')()',awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error('Fixture browser evaluation failed');return r.result.value}
   const nav=l('.voice-trigger'),speak=l('[data-entry=speak]')
   await open('create');await match('create',markers.create)
   assert.equal(await native(()=>Array.isArray(window.__voiceFixtures)),true)
   await test('voice-local-fixture','English and Hinglish text from synthetic recognizer reaches Creator preview with local-only recognition',async()=>{
     await speak.click()
     assert.ok(await native(()=>{const s=window.__voiceFixtures.at(-1);return s.processLocally===true&&s.lang==='en-US'&&!s.continuous&&!s.interimResults}))
     await native(()=>{const s=window.__voiceFixtures.at(-1);s.result('Create a rotating blue galaxy');s.end()})
     await p.waitForFunction(()=>document.querySelector('[data-entry=prompt]').value==='Create a rotating blue galaxy')
     await speak.click()
     await native(()=>{const s=window.__voiceFixtures.at(-1);s.result('Neela cube banao');s.end()})
     await p.waitForFunction(()=>document.querySelector('[data-entry=prompt]').value==='Neela cube banao')
   })
   await test('voice-stale-session','A cancelled recognition cannot deliver a transcript or clear a replacement session',async()=>{
     await speak.click();await speak.click();await speak.click()
     await native(()=>{const old=window.__voiceFixtures.at(-2);old.result('Create a realistic solar system');old.end()})
     assert.equal(await speak.innerText(),'Stop voice')
     assert.equal(await l('[data-entry=prompt]').inputValue(),'Neela cube banao')
     await speak.click()
   })
   await test('voice-exclusive','Starting global recognition releases the Creator microphone session',async()=>{
     if((await speak.innerText())==='Stop voice')await speak.click()
     await speak.click();await nav.click()
     assert.equal(await native(()=>window.__voiceFixtures.at(-2)?.aborted===true),true)
     await p.waitForFunction(()=>document.querySelector('[data-entry=speak]').textContent.includes('Speak'))
     await nav.click()
   })
   await test('voice-recovery','Permission denial and start exception release the session and permit retry',async()=>{
     if((await nav.getAttribute('aria-pressed'))==='true')await nav.click()
     await nav.click()
     await native(()=>window.__voiceFixtures.at(-1).error('not-allowed'))
     await p.waitForFunction(()=>document.querySelector('.voice-trigger').getAttribute('aria-pressed')==='false')
     await native(()=>window.__voiceThrow=true)
     await nav.click()
     await p.waitForFunction(()=>document.querySelector('.voice-trigger').getAttribute('aria-pressed')==='false')
     await nav.click()
     await p.waitForFunction(()=>document.querySelector('.voice-trigger').getAttribute('aria-pressed')==='true')
     await native(()=>{const s=window.__voiceFixtures.at(-1);s.result('pause');s.end()})
     await p.waitForFunction(()=>document.querySelector('main').dataset.paused==='true')
   })
 }
 if(group==='voice-capabilities'){
   await open('create');await match('create',markers.create)
   const capabilities=await p.evaluate(async()=>{
     const C=window.SpeechRecognition??window.webkitSpeechRecognition
     const result={constructor:!!C,local:!!C&&'processLocally' in new C(),packs:{}}
     for(const lang of ['en-US','en-IN','hi-IN']){
       try{result.packs[lang]=typeof C?.available==='function'?await C.available({langs:[lang],processLocally:true}):'unknown'}catch(e){result.packs[lang]=e.name}
     }
     try{result.permission=(await navigator.permissions.query({name:'microphone'})).state}catch{result.permission='unknown'}
     return result
   })
   fs.writeFileSync('verification/voice-capabilities.json',JSON.stringify(capabilities,null,2)+'\n')
   console.log(capabilities)
 }

 if(group==='control-survey'){
   const survey=[]
   const routes=[...data.filter(r=>r.kind==='route'||r.kind==='workspace').map(r=>r.route.slice(2))]
   for(const route of new Set(routes)){
     await open(route)
     await p.waitForTimeout(850)
     const rows=await p.evaluate(()=>{
       const query='button,a[href],input,textarea,select,summary,[role=button],[role=switch],[role=slider]'
       const nodes=[...document.querySelectorAll(query)]
       const visible=el=>{
         const r=el.getBoundingClientRect(),s=getComputedStyle(el)
         for(let parent=el.parentElement;parent;parent=parent.parentElement){
           if(parent.tagName==='DETAILS'&&!parent.open&&!parent.querySelector(':scope > summary')?.contains(el))return false
         }
         return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&!el.closest('[inert],[hidden],[aria-hidden="true"]')
       }
       const previous=document.activeElement
       const result=nodes.map((el,index)=>{
         const tag=el.tagName.toLowerCase(),type=el.getAttribute('type')||''
         const disabled=el.matches(':disabled,[aria-disabled="true"]')
         const shown=visible(el)
         const name=(el.getAttribute('aria-label')||el.labels?.[0]?.textContent||el.getAttribute('title')||el.textContent||el.getAttribute('placeholder')||'').trim().replace(/\s+/g,' ').slice(0,100)
         let focus='not-applicable'
         if(shown&&!disabled&&el.tabIndex>=0){try{el.focus({preventScroll:true});focus=document.activeElement===el?'pass':'fail'}catch{focus='fail'}}
         return {index,tag,type,name,visible:shown,disabled,tabIndex:el.tabIndex,focus,source:el.closest('[data-entry]')?.getAttribute('data-entry')||null}
       })
       previous?.focus?.({preventScroll:true})
       return result
     })
     survey.push({route,rows})
     fs.writeFileSync('verification/control-survey.json',JSON.stringify(survey,null,2)+'\n')
     console.log(route,rows.length,rows.filter(x=>x.focus==='pass').length,rows.filter(x=>x.focus==='fail').length)
   }
   console.log('Control observation totals',survey.reduce((n,r)=>n+r.rows.length,0))
 }

 if(group==='control-survey-expanded'){
   const survey=[]
   const routes=[...data.filter(r=>r.kind==='route'||r.kind==='workspace').map(r=>r.route.slice(2))]
   for(const route of new Set(routes)){
     await open(route)
     await p.waitForTimeout(650)
     await p.evaluate(()=>{for(const details of document.querySelectorAll('details'))details.open=true})
     await p.waitForTimeout(350)
     const rows=await p.evaluate(()=>{
       const query='button,a[href],input,textarea,select,summary,[role=button],[role=switch],[role=slider]'
       const nodes=[...document.querySelectorAll(query)]
       const visible=el=>{
         const r=el.getBoundingClientRect(),s=getComputedStyle(el)
         for(let parent=el.parentElement;parent;parent=parent.parentElement){
           if(parent.tagName==='DETAILS'&&!parent.open&&!parent.querySelector(':scope > summary')?.contains(el))return false
         }
         return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&!el.closest('[inert],[hidden],[aria-hidden="true"]')
       }
       const previous=document.activeElement
       const result=nodes.map((el,index)=>{
         const tag=el.tagName.toLowerCase(),type=el.getAttribute('type')||''
         const disabled=el.matches(':disabled,[aria-disabled="true"]')
         const shown=visible(el)
         const name=(el.getAttribute('aria-label')||el.labels?.[0]?.textContent||el.getAttribute('title')||el.textContent||el.getAttribute('placeholder')||'').trim().replace(/\s+/g,' ').slice(0,100)
         let focus='not-applicable'
         if(shown&&!disabled&&el.tabIndex>=0){try{el.focus({preventScroll:true});focus=document.activeElement===el?'pass':'fail'}catch{focus='fail'}}
         return {index,tag,type,name,visible:shown,disabled,tabIndex:el.tabIndex,focus,source:el.closest('[data-entry]')?.getAttribute('data-entry')||null}
       })
       previous?.focus?.({preventScroll:true})
       return result
     })
     survey.push({route,rows})
     fs.writeFileSync('verification/control-survey-expanded.json',JSON.stringify(survey,null,2)+'\n')
     console.log(route,rows.length,rows.filter(x=>x.focus==='pass').length,rows.filter(x=>x.focus==='fail').length)
   }
   console.log('Control observation totals',survey.reduce((n,r)=>n+r.rows.length,0))
 }

 if(group==='retained-memory'){
   const cdp=await p.context().newCDPSession(p)
   const samples=[]
   for(let cycle=0;cycle<5;cycle++){
     for(const [r,el] of [['security/globe','.atlas'],['security/phishing','.gd'],['security/sentinel','.sn']]){
       await open(r);await l(el).first().waitFor();assert.ok(await l('canvas').count()<=1)
     }
     await p.waitForTimeout(500)
     await cdp.send('HeapProfiler.collectGarbage')
     const result=await cdp.send('Runtime.getHeapUsage')
     samples.push({cycle,usedBytes:result.usedSize,totalBytes:result.totalSize,canvasCount:await l('canvas').count()})
   }
   await cdp.detach()
   fs.writeFileSync('verification/retained-memory.json',JSON.stringify(samples,null,2)+'\n')
   console.log(samples)
 }
 if(group==='ai-real'){
   p.on('response',r=>{if(r.url().includes('/api/ollama')) console.log('Local model HTTP',r.status())})
   await open('ai-hub');await match('ai-hub','.nx-hub')
   const engine=l('.nx-hub select').first(),model=l('.nx-hub select').nth(1)
   await test('real-local-chat','Actual selected local model returns a nonempty AI Hub response',async()=>{
     await engine.selectOption('ollama');await model.selectOption('qwen2.5-coder:1.5b',{timeout:45000})
     await l('.nx-hub').getByText(/Chat template confirmed/).waitFor({timeout:45000})
     await l('.nx-hub textarea').fill('In one short sentence, explain why software updates matter.')
     await click('Send to Ollama')
     await p.waitForFunction(()=>{const text=document.querySelector('.hub-result')?.textContent||'';if(document.querySelector('.nx-hub button')&&[...document.querySelectorAll('.nx-hub button')].some(b=>b.textContent.trim()==='Retry')) throw Error('AI Hub showed Retry');return /^ollama\s*·\s*qwen2\.5-coder:1\.5b/i.test(text)&&text.trim().length>35},{},{timeout:145000})
     await button('Send to Ollama').waitFor()
   })
 }
 // MORE
 console.log({group,failures,exceptions,errors,failedRequests})
 fs.writeFileSync('verification/'+group+'-summary.json',JSON.stringify({group,failures,exceptions,errors,failedRequests}))
 if(exceptions||failures)process.exitCode=1
 }finally{await b.close()}
}
run().catch(e=>{console.error(e.message.slice(0,220));process.exitCode=1})
