import {accounts} from './accounts.ts'
import {bodyOf} from './controller.ts'
import {enrichment,intelligence,updates} from './intel.ts'
import {securityFeed} from './security.ts'
import {createServer} from 'node:http'
import {createJobs} from './jobs.ts'
import {HttpError,json,route} from './controller.ts'
import {openAI} from './openai.ts'
import {local} from './providers.ts'
import {config} from './config.ts'

export function api(options=config(),runner=local,hub=openAI(),intel=intelligence(),nvd=enrichment(intel),msrc=updates()){
  const jobs=createJobs(runner,options.timeout)
  const feed=securityFeed()
  const users=accounts(process.env.CYVORA_DATABASE)
  // One loopback client budget, independent of spoofable forwarded headers.
  let reset=0,count=0,cancellations=0
  const server=createServer({requestTimeout:12000,headersTimeout:6000,maxHeaderSize:8192,connectionsCheckingInterval:1000},async(req,res)=>{
    feed.observe(req,res)
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'")
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    try{
      const origin=req.headers.origin
      const address=server.address()
      if(!address||typeof address==='string'||req.headers.host!=='127.0.0.1:'+address.port)
        throw new HttpError(403,'Host denied')
      if(origin){
        if(!['http://127.0.0.1:5173','http://localhost:5173'].includes(origin))throw new HttpError(403,'Origin denied')
        res.setHeader('Access-Control-Allow-Origin',origin)
        res.setHeader('Vary','Origin')
        res.setHeader('Access-Control-Expose-Headers','X-Nexus-Job')
      }
      if(req.method==='OPTIONS'){
        res.writeHead(204,{'Access-Control-Allow-Methods':'GET, POST, DELETE','Access-Control-Allow-Headers':'Content-Type, X-Nexus-Job, Last-Event-ID'})
        return res.end()
      }
      const now=Date.now()
      if(now>=reset){reset=now+60000;count=0;cancellations=0}
      // Reserve cancellation capacity even when normal requests exhaust the window.
      if(req.method==='DELETE'?++cancellations>options.limit:++count>options.limit){
        res.setHeader('Retry-After',Math.ceil((reset-now)/1000))
        throw new HttpError(429,'Local request limit reached')
      }
      if(req.url==='/api/account'&&req.method==='POST'){if(!origin)throw new HttpError(403,'Origin required');json(res,200,await users.handle(await bodyOf(req)));return}
      if(req.url==='/api/runtime'&&req.method==='GET'){const {rss,heapUsed}=process.memoryUsage();json(res,200,{rss,heapUsed,connections:feed.connections(),database:users.health(),observedAt:new Date().toISOString()});return}
      const source=req.url==='/api/security/intel'?intel:req.url==='/api/security/intel/nvd'?nvd:
        req.url==='/api/security/intel/updates'?msrc:null
      if(source&&req.method==='GET'){
        const result=await source()
        if(!res.destroyed)json(res,result.catalog?200:503,result)
        return
      }
      if(!feed.handle(req,res))await route(req,res,jobs,hub,options.timeout)
    }catch(error){
      if(res.destroyed||res.headersSent)return
      const known=error instanceof HttpError
      json(res,known?error.status:500,{error:known?error.message:'Internal error'})
    }
  })
  server.maxConnections=64
  server.on('close',jobs.close)
  server.on('close',users.close)
  server.on('close',feed.close)
  return server
}
