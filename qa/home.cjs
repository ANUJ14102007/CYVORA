const {chromium}=require(process.env.CYVORA_BROWSER_DRIVER||'playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CYVORA_CHROME||'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({ignoreHTTPSErrors:true,serviceWorkers:'block'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(15000)
  const base=process.argv[2]||'http://127.0.0.1:5173'
  for(const width of [1366,390,320]){
   await p.setViewportSize({width,height:860})
   await p.goto(base+'/#/home')
   const panel=p.locator('#glass-studio')
   await panel.waitFor()
   if(await p.locator('.onboarding-skip').isVisible())await p.locator('.onboarding-skip').click()
   await panel.locator('.deck-palettes button').first().click()
   await panel.locator('.deck-pair select').first().selectOption('Aurora Glass')
   await panel.locator('.deck-pair select').last().selectOption('Iridescent')
   await panel.locator('.kit-finishes button').nth(2).click()
   await panel.getByText('Advanced glass',{exact:false}).first().click()
   await panel.locator('[data-entry="liquid"]').waitFor()
   assert.equal(await p.locator('main').getAttribute('data-look'),'liquid-glass')
   assert.equal(await p.evaluate(()=>document.documentElement.dataset.finishKit),'2')
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   await panel.getByText('Advanced glass',{exact:false}).first().click()
   await p.waitForTimeout(350)
   await p.reload()
   await panel.waitFor()
   assert.equal(await panel.locator('.deck-pair select').first().inputValue(),'Aurora Glass')
   assert.equal(await panel.locator('.deck-pair select').last().inputValue(),'Iridescent')
   await panel.scrollIntoViewIfNeeded()
   if(width===1366&&process.env.CAPTURE)await panel.screenshot({path:process.env.CAPTURE})
   console.log(width,'Liquid Glass, advanced controls and saved preferences PASS')
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
