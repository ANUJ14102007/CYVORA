import {openAI} from './openai.ts'
import {api} from './api.ts'
import {config} from './config.ts'
const settings=config()
const hub=openAI(process.env.OPENAI_API_KEY,process.env.NEXUS_ALLOW_ONE_PAID_REQUEST==='yes')
const server=api(settings,undefined,hub)
server.listen(settings.port,'127.0.0.1',()=>console.log('CYVORA local API on http://127.0.0.1:'+settings.port))
for(const name of ['SIGINT','SIGTERM'])process.once(name,()=>{
  server.close()
  server.closeAllConnections()
})
