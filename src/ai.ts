import type {SceneSettings} from './types.ts'

export const capabilities = {
  chat:'Chat assistant', scene:'Text to scene', model:'Text to 3D',
  reconstruction:'Image to 3D', image:'Image generation', edit:'Image editing',
  animation:'Animation', voice:'Voice assistant', material:'Material generation',
  customize:'Scene customization'
} as const
export type Capability = keyof typeof capabilities
export type Draft = {
  tool:'local'
  prompt:string
  animationSpeed:number
  environment:'Auto' | SceneSettings['environment']
}
export type Job = {
  id:string
  state:'running'|'completed'|'failed'|'cancelled'|'timeout'
  result?:Partial<SceneSettings>
  error?:string
}
