import type {Capability,Draft} from '../src/ai.ts'
import type {SceneSettings} from '../src/types.ts'
import {interpret} from '../src/utils/interpret.ts'

type Scene = Partial<SceneSettings>
type Asset = {assetId:string}
type Prompt = {prompt:string}
type Media<T extends string> = Asset & {format:T}
export interface Contracts {
  chat:[Prompt,{text:string}]
  scene:[Prompt,Scene]
  model:[Prompt,Media<'glb'>]
  reconstruction:[Asset,Media<'glb'>]
  image:[Prompt,Media<'png'|'webp'>]
  edit:[Prompt & Asset,Media<'png'|'webp'>]
  animation:[Prompt & {scene:Scene},{frames:Scene[]}]
  voice:[Asset,{text:string;audio?:Asset}]
  material:[Prompt,Pick<SceneSettings,'color'|'material'>]
  customize:[Prompt & {scene:Scene},Scene]
}
export interface Provider<K extends Capability> {
  readonly capability:K
  generate(input:Contracts[K][0],signal:AbortSignal,emit:(chunk:string)=>void):Promise<Contracts[K][1]>
}
export type Providers = {[K in Capability]?:Provider<K>}
// Remote routes stay closed until adapters and their input/output validators ship together.
export const providers:Providers = {}
export type Runner = (draft:Draft,signal:AbortSignal)=>Promise<Scene>
export const local:Runner = async (draft,signal)=>{
  signal.throwIfAborted()
  const {changes}=interpret(draft.prompt,draft)
  if(Object.keys(changes).length && draft.environment!=='Auto') changes.environment=draft.environment
  return changes
}
