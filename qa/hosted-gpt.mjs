import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const {gpt}=await import(pathToFileURL(process.argv[2]+'/lib/gpt.js'))
const uuid='11111111-1111-4111-8111-111111111111'
const env={OPENAI_API_KEY:'fixture',CYVORA_GPT_OWNER_ID:uuid,CYVORA_GPT_GRANT_ID:uuid}
let calls=0
const req={query:{route:'inference'},headers:{authorization:'Bearer '+uuid,'content-type':'application/json'},method:'POST',body:{model:'gpt-4.1-mini',task:'chat',prompt:'Hello',consent:true}}
function response(){return {code:200,status(v){this.code=v;return this},end(v){this.body=v;return this},json(v){this.body=v;return this},setHeader(){}}}
const send=async (url,opts)=>{
 if(url.includes('/rest/'))return new Response(null,{status:calls?409:201})
 assert.equal(url,'https://api.openai.com/v1/responses')
 assert.equal(opts.headers.Authorization,'Bearer fixture')
 calls++
 return Response.json({status:'completed',model:req.body.model,output:[{type:'message',role:'assistant',content:[{type:'output_text',text:'Test reply'}]}]})
}
assert.equal((await gpt(req,response(),{},send)).code,503)
assert.equal((await gpt({...req,headers:{}},response(),env,send)).code,401)
assert.equal((await gpt({...req,body:{...req.body,consent:false}},response(),env,send)).code,400)
assert.equal((await gpt(req,response(),env,async()=>new Response(null,{status:403}))).code,403)
assert.equal(calls,0)
const result=await gpt(req,response(),env,send)
assert.equal(result.code,200)
assert.equal(JSON.parse(result.body.split('\n')[1]).output,'Test reply')
assert.equal((await gpt(req,response(),env,send)).code,429)
assert.equal(calls,1)
console.log('Hosted GPT fixture PASS · key, login, explicit consent, reservation rejection, response and replay')
