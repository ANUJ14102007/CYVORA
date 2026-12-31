import {openAI} from '../lib/server/openai.js'
import {parseInference} from '../lib/src/intelligence.js'
import config from '../lib/cloud.json' with {type:'json'}
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export async function gpt(req,res,env=process.env,send=fetch){
 const owner=env.CYVORA_GPT_OWNER_ID,grant=env.CYVORA_GPT_GRANT_ID
 const enabled=uuid.test(owner)&&uuid.test(grant)
 const hub=openAI(env.OPENAI_API_KEY||'',enabled,send)
 const catalog=hub.discover()
 if(req.query.route==='providers'){
  if(req.method!=='GET')return res.status(405).end()
  return res.json({protocol:2,catalog})
 }
 if(req.method!=='POST')return res.status(405).end()
 if(catalog.access!=='configured')return res.status(503).end()
 const token=req.headers.authorization
 if(!/^Bearer [A-Za-z0-9_.-]{30,8000}$/.test(token||''))return res.status(401).end()
 if(!req.headers['content-type']?.startsWith('application/json'))return res.status(415).end()
 let input
 try{input=parseInference(req.body)}catch{return res.status(400).end()}
 try{
  // Postgres checks the signed JWT, owner and AAL2, then atomically spends this single grant.
  const reservation=await send(config.url+'/rest/v1/cyvora_gpt_allowance',{
   method:'POST',redirect:'error',signal:AbortSignal.timeout(7000),
   headers:{apikey:config.key,Authorization:token,'Content-Type':'application/json',Prefer:'return=minimal'},
   body:JSON.stringify({owner,grant_id:grant})
  })
  if(reservation.status!==201)return res.status(reservation.status===409?429:403).end()
  const result=await hub.generate(input,AbortSignal.timeout(45000))
  if(input.task==='scene')return res.json(result)
  res.setHeader('Content-Type','application/x-ndjson')
  return res.end(JSON.stringify({delta:result.output})+'\n'+JSON.stringify({...result,done:true})+'\n')
 }catch{return res.status(502).end()}
}
