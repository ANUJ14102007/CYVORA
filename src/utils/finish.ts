import type {SceneSettings} from '../types'

export const properties={
 roughness:'Roughness',metalness:'Metalness',emission:'Emission intensity',
 clearcoat:'Clearcoat',iridescence:'Iridescence',reflectivity:'Reflectivity',
 transmission:'Transmission',thickness:'Thickness'
}
export function finishDefaults(name:SceneSettings['material']){
 const metal=['Chrome','Brushed Metal','Gold','Titanium','Silver','Polished Metal','Liquid Metal'].includes(name)
 const clear=['Glass','Crystal','Water'].includes(name)
 const polished=metal||clear||name==='Iridescent'
 return {
  metalness:metal?.82:.1,
  roughness:name==='Matte'?.96:name==='Brushed Metal'?.44:name==='Titanium'?.33:name==='Carbon Fiber'?.34:polished?.1:.25,
  clearcoat:polished?.8:.1,iridescence:name==='Iridescent'?.95:0,
  emission:name==='Plasma'?1:name==='Neon'?.95:name==='Hologram'?.55:metal?.035:.09,
  reflectivity:clear?.78:.5,transmission:clear?.62:0,thickness:clear?.4:0
 }
}
export function finishTier(name:SceneSettings['material'],quality:number){
 const basic=quality<.65||name==='Wireframe'
 const optical=!basic&&quality>=1&&['Glass','Crystal','Water','Liquid Metal','Iridescent','Chrome','Polished Metal'].includes(name)
 return {basic,optical,transmissive:optical&&quality>1.1&&['Glass','Water','Crystal'].includes(name)}
}
