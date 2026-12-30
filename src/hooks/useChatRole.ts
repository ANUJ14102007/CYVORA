import {useEffect,useState} from 'react'
import {localDetails} from '../utils/hubClient'

// Query the selected model only. A stale reply cannot authorize a different list.
export function useChatRole(models:string[],model:string){
 const [result,set]=useState<{models:string[];model:string;ready:boolean;note:string}>()
 useEffect(()=>{
   if(!model||!models.includes(model))return
   const c=new AbortController()
   localDetails(model,c.signal).then(info=>{
     if(!c.signal.aborted)set({model,models,ready:info.chat,note:info.chat?'Chat template confirmed':info.embedding?'Embedding model · Chat unavailable':'No confirmed chat template'})
   }).catch(()=>{if(!c.signal.aborted)set({model,models,ready:false,note:'Metadata unavailable. Refresh models to retry.'})})
   return ()=>c.abort()
 },[models,model])
 return result&&model===result.model&&models===result.models?result:{ready:false,note:model?'Checking chat support…':''}
}
