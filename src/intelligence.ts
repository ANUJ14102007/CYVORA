import {localPatch} from './utils/localContract.ts'
export const openAIModels=['gpt-4.1-mini','gpt-4.1-nano'] as const
export type Model=typeof openAIModels[number]
export type Task='chat'|'scene'
export type Selection={model:Model;task:Task}
export type Inference=Selection & {prompt:string;consent:true}
export type Access='missing-key'|'blocked'|'configured'|'exhausted'
export function parseInference(raw:unknown):Inference{
  const input=raw as Inference
  if(!input||typeof input!=='object'||Object.keys(input).length!==4||
     !openAIModels.includes(input.model)||!['chat','scene'].includes(input.task)||
     input.consent!==true||typeof input.prompt!=='string'||!input.prompt.trim()||input.prompt.length>600)
    throw Error('Invalid selection or missing consent')
  return input
}
export function verifiedOutput(selection:Selection,raw:unknown){
  const data=raw as {provider:string;model:string;task:string;output:unknown}
  if(data?.provider!=='OpenAI'||data.task!==selection.task||typeof data.model!=='string'||
    !(data.model===selection.model||new RegExp('^'+selection.model.replace('.','\\.')+'-\\d{4}-\\d{2}-\\d{2}$').test(data.model)))
    throw Error('Unexpected response source')
  const source={provider:'OpenAI',model:data.model}
  if(selection.task==='scene')return {...source,task:'scene' as const,output:localPatch(data.output)}
  if(typeof data.output!=='string'||!data.output.trim()||data.output.length>6000)
    throw Error('Invalid response')
  return {...source,task:'chat' as const,output:data.output}
}
