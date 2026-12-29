import {openAIModels,type Access} from '../intelligence.ts'

export type Availability=Access|'offline'|'older-api'|'limited'|'timeout'|'invalid'|'unavailable'
function same(list:unknown,allowed:readonly string[]){
  return Array.isArray(list)&&list.length===allowed.length&&allowed.every(x=>list.includes(x))
}
export function parseCatalog(data:unknown):Availability{
  const result=data as {protocol:number;catalog:{provider:string;models:string[];tasks:string[];access:Access}}
  if(!result||typeof result.protocol!=='number')return 'invalid'
  if(result.protocol!==2)return 'older-api'
  const c=result.catalog
  if(c?.provider!=='OpenAI'||!same(c.models,openAIModels)||!same(c.tasks,['chat','scene'])||
    !['missing-key','blocked','configured','exhausted'].includes(c.access))return 'invalid'
  return c.access
}
