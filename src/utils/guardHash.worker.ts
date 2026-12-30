import {fingerprint} from './securityLabs'
self.onmessage=async({data}:{data:File})=>{
 try{self.postMessage(await fingerprint(data))}
 catch{self.postMessage(null)}
}
