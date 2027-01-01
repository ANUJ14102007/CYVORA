import {monitoring} from '../lib/monitoring.js'
import {gpt} from '../lib/gpt.js'
import {intelligence,enrichment,updates} from '../lib/server/intel.js'
const intel=intelligence()
const feeds=new Map([['security/intel',intel],['security/intel/nvd',enrichment(intel)],['security/intel/updates',updates()]])
export default async function gateway(req,res){
 res.setHeader('Cache-Control','no-store')
 const route=req.query.route
 if(route==='providers'||route==='inference')return gpt(req,res)
 if(req.method!=='GET')return res.status(405).end()
 if(route==='monitoring')return res.json(await monitoring())
 if(route==='health')return res.json({uptimeMs:Math.floor(process.uptime()*1000)})
 if(route==='runtime'){
 const {rss,heapUsed}=process.memoryUsage()
 return res.json({rss,heapUsed,connections:req.socket.server?.connections||0,database:'Not opened',observedAt:new Date().toISOString()})
 }
 if(feeds.has(route)){
 const result=await feeds.get(route)()
 if(result.catalog)res.setHeader('Vercel-CDN-Cache-Control','max-age=300, stale-while-revalidate=600')
 return res.status(result.catalog?200:503).json(result)
 }
 return res.status(503).json({error:'This feature requires the local CYVORA server.'})
}
