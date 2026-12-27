import json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
 c=b.new_context(viewport={'width':1440,'height':1000},permissions=['microphone'])
 page=c.new_page();errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.add_init_script('''window.testStreams=[];window.micCalls=0;
 const get=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
 navigator.mediaDevices.getUserMedia=async(...a)=>{window.micCalls++;const s=await get(...a);window.testStreams.push(s);return s};''')
 r=page.goto('http://127.0.0.1:3100/voice',wait_until='networkidle');expect(page.get_by_role('button',name='Start microphone')).to_be_enabled()
 assert page.evaluate('micCalls')==0
 assert 'microphone=(self)' in r.headers.get('permissions-policy','')
 page.get_by_role('button',name='Start microphone').click();expect(page.get_by_role('button',name='Pause',exact=True)).to_be_visible()
 expect(page.get_by_role('meter')).to_have_attribute('aria-valuenow',__import__('re').compile(r'\d+'))
 page.screenshot(path='docs/voice-desktop.png')
 page.get_by_role('button',name='Pause',exact=True).click();assert page.evaluate('testStreams[0].getAudioTracks()[0].enabled')==False
 page.get_by_role('button',name='Resume',exact=True).click();expect(page.get_by_role('button',name='Pause',exact=True)).to_be_visible()
 page.get_by_role('button',name='Stop microphone').click();expect(page.get_by_role('button',name='Start microphone')).to_be_enabled()
 assert page.evaluate('testStreams.every(s=>s.getTracks().every(t=>t.readyState==="ended"))')
 for i in range(5):
  page.get_by_role('button',name='Start microphone').click();expect(page.get_by_role('button',name='Pause',exact=True)).to_be_visible()
  page.get_by_role('button',name='Stop microphone').click();expect(page.get_by_role('button',name='Start microphone')).to_be_enabled()
 assert page.evaluate('testStreams.every(s=>s.getTracks().every(t=>t.readyState==="ended"))')
 page.get_by_role('button',name='Start microphone').click();expect(page.get_by_role('button',name='Pause',exact=True)).to_be_visible()
 page.get_by_role('link',name='Open text assistant').click();page.wait_for_url('**/assistant');assert page.evaluate('testStreams.every(s=>s.getTracks().every(t=>t.readyState==="ended"))')
 page.goto('http://127.0.0.1:3100/voice');page.set_viewport_size({'width':390,'height':844});page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(200)
 assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
 assert page.locator('.voice-orbit-core').evaluate('(e)=>getComputedStyle(e).transform')=='none'
 page.screenshot(path='docs/voice-mobile.png',full_page=True)
 # A denied browser permission must surface a retry message, never a fake input signal.
 denied=b.new_context(viewport={'width':390,'height':844})
 denied.add_init_script('navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException("Denied","NotAllowedError")}')
 dp=denied.new_page();dp.goto('http://127.0.0.1:3100/voice');dp.get_by_role('button',name='Start microphone').click();expect(dp.get_by_role('button',name='Retry microphone')).to_be_visible();expect(dp.get_by_role('status')).to_contain_text('site settings')
 result={'browser':b.version,'voiceHTTP':r.status,'checks':['no automatic mic request','route-scoped microphone policy','fake-device start','pause disables track','resume','stop releases tracks','5 repeated cycles released','navigation cleanup','390px no overflow','reduced motion respected','permission denial recovery'],'physicalMicrophone':'NOT TESTED — browser fake input','pageErrors':errors}
 assert not errors
 Path('docs/voice-browser-results.json').write_text(json.dumps(result,indent=2));print(json.dumps(result))
 b.close()
