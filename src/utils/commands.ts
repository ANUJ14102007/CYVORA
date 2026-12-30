import {ENVIRONMENTS,GRAPHICS_MODES,SCENE_OBJECTS} from '../types'
import {modeProfiles,sceneObjectLabel,themeList} from './preferences'
import type {PaletteCommand} from '../components/CommandPalette'
import type {Workspace} from '../hooks/useWorkspace'
import {routes,go} from './routes'
import {interpret} from './interpret'
import {validatedPatch} from './sceneProvider'
import {appearances} from './liquid'
export function commandsFor(w:Workspace,base:PaletteCommand[]){
 function action(id:string,title:string,description:string,run:()=>void):PaletteCommand{return {id,title,description,run,icon:'◇'}}
 return [...base.filter(c=>c.id!=='record'||w.canRecord),
 action('creator','AI scene creation','Offline procedural tools · English and Hinglish',()=>go('create')),
 ...appearances.map(appearance=>action('look-'+appearance,appearance+' appearance','Interface style',()=>w.personal({appearance}))),
 ...routes.map(v=>action('nav-'+v,'Go to '+v,'Navigation',()=>go(v))),
 ...SCENE_OBJECTS.map(object=>action('obj-'+object,sceneObjectLabel(object),'Object',()=>w.patch({object}))),
 ...ENVIRONMENTS.map(environment=>action('env-'+environment,environment,'Environment',()=>{w.patch({environment});if(w.route==='home')go('explore')})),
 ...[...themeList,...w.preferences.customThemes].map(t=>action(t.id,t.name,'Theme',()=>w.set(p=>({...p,theme:t.id,settings:{...p.settings,color:t.color,secondaryColor:t.secondary}})))),
 ...GRAPHICS_MODES.map(mode=>action(mode,mode,'Graphics quality',()=>w.set(p=>({...p,mode,autoQuality:false})))),
 ...w.projects.map(item=>action('load-'+item.name,'Load '+item.name,'Saved scene',()=>w.open(item))),
 action('save','Save this scene','Local gallery',()=>w.save())]
}
export function execute(input:string,w:Workspace,base:PaletteCommand[]){
 const s=input.toLowerCase().trim()
 if(/save|bachao/.test(s))return w.save()
 if(/cinema(?:tic)? mode/.test(s)&&base.length)return base.find(v=>v.id==='cinema')?.run()
 if(/quality|graphics/.test(s)&&/reduce|lower|kam/.test(s)){
 const mode=GRAPHICS_MODES[Math.max(0,GRAPHICS_MODES.indexOf(w.preferences.mode)-1)]
 w.set(p=>({...p,mode,autoQuality:false}));return w.notify(mode)
 }
 if(/particle/.test(s)&&/increase|more|badha/.test(s)){
 const cap=modeProfiles[w.preferences.mode].particles
 if(w.settings.particleDensity>=cap)return w.notify('At the particle limit for this graphics mode.')
 w.patch({particleDensity:Math.min(cap,w.settings.particleDensity+100),particlesEnabled:true});return w.notify('Particle density increased')
 }
 const {changes,path,optimize}=interpret(s,w.settings)
 if(optimize){
   w.set(p=>({...p,mode:'Performance',autoQuality:true}))
   return w.notify('Performance mode with automatic quality')
 }
 if(path){
   w.setPath(path)
   if(w.route==='home')go('experience')
   if(!Object.keys(changes).length)return w.notify(path+' camera selected')
 }
 if(!Object.keys(changes).length)return w.notify('Unsupported local command. Try “purple galaxy” or “neela cube banao”.')
 try{
   w.patch(validatedPatch(changes,w.settings))
   if(w.route==='home'&&changes.environment&&!changes.object)go('explore')
   w.notify('Scene updated locally')
 }catch{w.notify('Invalid scene settings')}
}
