const targets=[{name:'CYVORA 3D',url:'https://cyvora-anuj-goyal.vercel.app/'},{name:'Security Overview',url:'https://anuj-goyal-cyvora.vercel.app/'},{name:'Legacy Workspace',url:'https://anuj-goyal-cyvora.vercel.app/workspace/cyvora.html'},{name:'Portfolio',url:'https://anujgoyal-blue.vercel.app/'}]
let cached,pending,expires=0
export async function monitoring(send=fetch){
 if(cached&&Date.now()<expires)return cached
 if(pending)return pending
 pending=Promise.all(targets.map(async target=>{const start=performance.now();try{const r=await send(target.url,{method:'HEAD',redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(8000)});return {...target,status:r.status,reachable:r.ok,latencyMs:Math.round(performance.now()-start),checkedAt:new Date().toISOString()}}catch{return {...target,status:null,reachable:false,latencyMs:null,checkedAt:new Date().toISOString()}}})).then(checks=>{cached={checks,scope:'Public website HTTP availability measured from the hosting server. This is not intrusion detection.'};expires=Date.now()+30000;return cached}).finally(()=>{pending=undefined})
 return pending
}
