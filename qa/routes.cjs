const {chromium}=require(process.env.CYVORA_BROWSER_DRIVER||'playwright-core')
const routes=['home','explore','experience','laboratory','studio','create','ai-studio','ai-hub','security','animation','gallery','performance','settings','profile','help',...['operations','intel','globe','sentinel','phishing','forensics','verify','academy','arena','shield','vault','cortex','labs','reports','awareness'].map(x=>'security/'+x)]
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CYVORA_CHROME,headless:true})
try{
const p=await b.newPage({reducedMotion:'reduce',serviceWorkers:'block'})
const errors=[]
let current
p.on('pageerror',e=>errors.push([current,e.message.slice(0,140)]))
p.setDefaultTimeout(12000)
const base='http://127.0.0.1:5173/#/'
await p.goto(base+'security/academy')
await p.getByText(/ACADEMY \//).first().waitFor()
if(await p.locator('.onboarding-skip').isVisible())await p.locator('.onboarding-skip').click()
for(const width of [1366,390,320]){
await p.setViewportSize({width,height:880})
for(const route of routes){
current=route
await p.goto(base+route,{waitUntil:'domcontentloaded'})
await p.waitForTimeout(450)
const result=await p.evaluate(()=>[document.documentElement.scrollWidth,document.body.innerText.length,document.querySelector('main')?.innerText.slice(0,42).replace(/\n/g,' ')])
console.log(width,route,...result)
if(result[0]>width+1||result[1]<80||!result[2])errors.push([width,route,result])
}}
console.log('exceptions',JSON.stringify(errors))
if(errors.length)process.exitCode=1
}finally{await b.close()}
})()
