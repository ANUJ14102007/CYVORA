const {chromium}=require(process.env.CYVORA_BROWSER_DRIVER||'playwright-core')
const items=Object.keys(require('../src/kit/list.json')).filter(k=>require('../src/kit/list.json')[k]==='Components'||(require('../src/kit/list.json')[k]==='Registry'&&/\d$/.test(k)))
;(async()=>{
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({ignoreHTTPSErrors:true})
p.on("response",r=>{if(r.status()>=400)console.log("HTTP",r.status(),new URL(r.url()).pathname)})
p.on('pageerror',e=>console.log('error',e.message.slice(0,115)))
p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('image')) console.log(m.text().slice(0,135))})
const base=process.argv[2]||'http://127.0.0.1:5173'
await p.goto(base+'/cloud.json')
let fail=0
for(const name of items.slice(Number(process.argv[3]||0),Number(process.argv[4]||items.length))){
const result=await p.evaluate(async name=>{
const frame=document.createElement('iframe')
frame.sandbox='allow-scripts'
frame.width=690;frame.height=510
frame.src='/play/?component='+name
document.body.replaceChildren(frame)
return await new Promise(resolve=>{
const finish=status=>{clearTimeout(timer);window.removeEventListener('message',listen);resolve(status)}
const timer=setTimeout(()=>finish('timeout'),6500)
function listen(e){if(e.source===frame.contentWindow&&e.data?.name===name)finish(e.data.status)}
window.addEventListener('message',listen)
})
},name)
console.log(name,result)
if(result!=='ready'&&++fail>=5)break
}
if(fail)process.exitCode=1
}finally{await b.close()}
})()
