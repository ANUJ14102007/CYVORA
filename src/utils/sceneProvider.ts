import type {SceneSettings} from '../types'
import {defaultPreferences,sanitizePreferences} from './preferences'

// Adapters must use a server-side credential store. Only scene data crosses this boundary.
export interface SceneProvider {
  generate(input: string, current: Readonly<SceneSettings>, signal: AbortSignal): Promise<unknown>
}

export function validatedPatch(value: unknown, current: SceneSettings): Partial<SceneSettings> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Expected a scene')
  const entries = Object.entries(value)
  if (!entries.length || entries.some(([k])=>!Object.hasOwn(defaultPreferences.settings,k))) {
    throw Error('Unknown or empty scene changes')
  }
  const clean = sanitizePreferences({settings:{...current,...value}}).settings
  for(const [key,raw] of entries){
    if(clean[key as keyof SceneSettings]!==raw) throw Error('Invalid scene value for '+key)
  }
  return Object.fromEntries(entries)
}

export async function generateScene(provider: SceneProvider, input: string, current: SceneSettings, signal: AbortSignal){
  const response=await provider.generate(input.slice(0,600),Object.freeze({...current}),signal)
  signal.throwIfAborted()
  return validatedPatch(response,current)
}
