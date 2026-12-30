import json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1440,'height':900})
 page.add_init_script('window.draws=0;const clear=CanvasRenderingContext2D.prototype.clearRect;CanvasRenderingContext2D.prototype.clearRect=function(...a){window.draws++;return clear.apply(this,a)}')
 page.goto('http://127.0.0.1:3100/',wait_until='networkidle');page.locator('canvas').wait_for();page.wait_for_timeout(300)
 def count():
  start=page.evaluate('draws');page.wait_for_timeout(600);return page.evaluate('draws')-start
 assert count()>0
 page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(100);assert count()==0
 page.emulate_media(reduced_motion='no-preference');page.wait_for_timeout(100);assert count()>0
 page.evaluate('scrollTo({top:document.body.scrollHeight,behavior:"instant"})');page.wait_for_timeout(500);assert count()==0
 page.evaluate('scrollTo({top:0,behavior:"instant"})');page.wait_for_timeout(400);assert count()>0
 # Explicitly simulate visibility event; offscreen behavior above uses actual scrolling.
 page.evaluate('Object.defineProperty(document,"hidden",{configurable:true,value:true});document.dispatchEvent(new Event("visibilitychange"))');assert count()==0
 page.evaluate('Object.defineProperty(document,"hidden",{configurable:true,value:false});document.dispatchEvent(new Event("visibilitychange"))');assert count()>0
 page.get_by_role('switch').first.click();page.wait_for_timeout(200);assert count()==0
 result={'checks':['visible animation','dynamic reduced motion stops rendering','motion preference restored','actual offscreen scroll stops rendering','onscreen recovery','simulated hidden event cleanup','visible recovery','lite mode stops canvas'],'browser':b.version}
 Path('docs/render-lifecycle-results.json').write_text(json.dumps(result,indent=2));print(json.dumps(result));b.close()
