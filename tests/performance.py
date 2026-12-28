import json,sys,time
from pathlib import Path
from playwright.sync_api import sync_playwright
name=sys.argv[1]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 context=browser.new_context(viewport={'width':1440,'height':900},device_scale_factor=1)
 page=context.new_page()
 page.add_init_script('''window.perfEvidence={draws:0,lcp:0,cls:0,longTasks:[]};
 const clear=CanvasRenderingContext2D.prototype.clearRect;
 CanvasRenderingContext2D.prototype.clearRect=function(...args){window.perfEvidence.draws++;return clear.apply(this,args)};
 for(const [type,run] of [['largest-contentful-paint',e=>window.perfEvidence.lcp=e.startTime],['layout-shift',e=>{if(!e.hadRecentInput)window.perfEvidence.cls+=e.value}],['longtask',e=>window.perfEvidence.longTasks.push(e.duration)]]){try{new PerformanceObserver(l=>l.getEntries().forEach(run)).observe({type,buffered:true})}catch{}}
 ''')
 samples=[]
 for run in range(3):
  response=page.goto('http://127.0.0.1:3100/',wait_until='networkidle',timeout=60000)
  page.locator('canvas').first.wait_for()
  page.wait_for_timeout(1000)
  before=page.evaluate('perfEvidence.draws');page.wait_for_timeout(2000)
  visible=page.evaluate('perfEvidence.draws')-before
  page.evaluate('scrollTo({top:document.body.scrollHeight,behavior:"instant"})');page.wait_for_timeout(500)
  box=page.locator('canvas').first.bounding_box()
  before=page.evaluate('perfEvidence.draws');page.wait_for_timeout(2000)
  offscreen=page.evaluate('perfEvidence.draws')-before
  sample=page.evaluate('''({...perfEvidence,resourceBytes:performance.getEntriesByType('resource').reduce((s,r)=>s+r.encodedBodySize,0),nav:performance.getEntriesByType('navigation').map(n=>({ttfb:n.responseStart-n.requestStart,domContentLoaded:n.domContentLoadedEventEnd,load:n.loadEventEnd}))})''')
  sample.update({'run':run,'cache':'cold browser / warm server' if run==0 else 'warm browser / warm server','http':response.status,'visibleDraws2s':visible,'offscreenDraws2s':offscreen,'canvasBelowViewport':box['y']+box['height']<0 or box['y']>900})
  samples.append(sample)
 page.evaluate('scrollTo({top:0,behavior:"instant"})');page.wait_for_timeout(500)
 page.screenshot(path=f'/workspace/cyvora-deploy/docs/{name}.png')
 result={'browser':browser.version,'hardware':'Cloud Linux; headless Chromium; not Ryzen/Vega physical hardware','viewport':'1440x900 DPR1','mode':'full','network':'local loopback, no throttling','samples':samples}
 Path(f'docs/{name}.json').write_text(json.dumps(result,indent=2))
 print(json.dumps(result))
 browser.close()
