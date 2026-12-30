import {ENVIRONMENTS,MATERIALS,SCENE_OBJECTS,type SceneObject,type SceneSettings} from '../types.ts'
import {sceneObjectLabel} from '../types.ts'

const colors:Record<string,string>={
  purple:'#ad51ff',violet:'#a552ff',blue:'#318aff',neela:'#338aff',neeli:'#338aff',nila:'#338aff',
  golden:'#ffc04a',gold:'#ffc04a',sunehra:'#ffc04a',red:'#ff384f',laal:'#ff384f',
  green:'#19ff99',hara:'#19ff99',cyan:'#41ffff',pink:'#ff4992',baingani:'#ad51ff',white:'#eef7ff'
}
const aliases:[RegExp,SceneObject][]=[
 [/black hole/,'blackhole'],[/solar system|saur mandal/,'solar'],[/realistic planet|ocean planet|earth|dharti/,'world'],
 [/crystal|heera/,'cluster'],[/galax|akashganga/,'galaxy'],[/gola/,'sphere'],[/liquid metal/,'liquid'],
 [/magnetic field/,'magnetic'],[/binary|gravity/,'gravity'],[/mobius|möbius/,'mobius']
]
export function interpret(text:string, current:Pick<SceneSettings,'animationSpeed'>) {
 const s=text.toLowerCase().replace(/[.,!?]/g,' ').trim()
 const changes:Partial<SceneSettings>={}
 const background=/environment|background|backdrop/.test(s)
 const materialOnly=/look like|material|jaisa|metal bana/.test(s)
 const named=SCENE_OBJECTS.find(id=>s.includes(sceneObjectLabel(id).toLowerCase()))
 const object=named??SCENE_OBJECTS.find(id=>s.split(/\s+/).includes(id))??aliases.find(([re])=>re.test(s))?.[1]
 const environment=ENVIRONMENTS.find(name=>s.includes(name.toLowerCase()))
 const material=MATERIALS.find(name=>s.includes(name.toLowerCase()))
 if(object&&!background&&!(materialOnly&&object==='liquid')){
   changes.object=object
   changes.material='Original'
   if(object==='cluster')changes.material='Crystal'
   if(object==='solar'||object==='galaxy'||object==='blackhole')changes.environment='Deep Space'
   if(object==='world') changes.color='#1463ac'
 }
 if(environment&&(background||!object||environment==='Cosmic Nebula')) changes.environment=environment
 const color=s.split(/\s+/).map(k=>colors[k]).find(v=>typeof v==='string')
 if(color&&/particle|dust|kanika/.test(s)){
   changes.secondaryColor=color;changes.particlesEnabled=true
 }else{
   if(color)changes.color=color
   if(material&&!(material==='Liquid Metal'&&changes.object==='liquid'))changes.material=material
 }
 if(/rotat|ghuma|ghoom/.test(s))changes.rotationSpeed=1.3
 if(/slow|dheere|dhima/.test(s))changes.animationSpeed=Math.max(.1,current.animationSpeed*.5)
 if(/faster|tez/.test(s))changes.animationSpeed=Math.min(2,current.animationSpeed+.4)
 if(/transparent|paaradarshi/.test(s))changes.transparency=.35
 if(/holographic/.test(s)&&!background)changes.material='Original'
 if(/zoom in|close.up|paas/.test(s))changes.cameraZoom=7
 if(/zoom out|wide|door karo/.test(s))changes.cameraZoom=3.8
 if(/bright|roshni|light up/.test(s)){changes.lightingIntensity=1.6;changes.glowIntensity=1.2;changes.backgroundBrightness=.88}
 if(/dim|darken/.test(s)){changes.lightingIntensity=.55;changes.glowIntensity=.4;changes.backgroundBrightness=.35}
 if(/bigger|bada/.test(s))changes.size=1.35
 if(/smaller|chota/.test(s))changes.size=.75
 const path=/cinematic|flyby/.test(s)?'Flyby':/orbit/.test(s)?'Orbit':/track/.test(s)?'Track':/free camera/.test(s)?'Free':undefined
 const optimize=/optimi[sz]e|laptop|lag kam/.test(s)
 return {changes,path,optimize}
}
