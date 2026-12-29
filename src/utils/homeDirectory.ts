import {Download,SlidersVertical,type LucideIcon} from 'lucide-react'
import {features,type Feature} from './features'

export const directoryGroups={
 all:'All Features',create:'AI Tools',universe:'3D Universe',studio:'Creative Studio',
 animation:'Animation',interaction:'Interaction',projects:'Projects',settings:'Settings'
} as const
export type Filter=keyof typeof directoryGroups
type Group=Exclude<Filter,'all'>
type Selection=[id:string,group:Group,title?:string,description?:string,icon?:LucideIcon]

// The order here is the presentation order. The full registry still powers workspaces and commands.
const selection:Selection[]=[
 ['security','interaction'],
 ['ai-hub','create'],
 ['controls','interaction'],
 ['commands','interaction'],
 ['create','create','Scene Creator','Turn English or Hinglish prompts into scenes with local rules.'],
 ['obj-sphere','universe','Quantum Energy Sphere'],
 ['obj-blackhole','universe','Black Hole'],
 ['obj-galaxy','universe','Interactive Galaxy'],
 ['studio','studio','Scene Builder'],
 ['animation','animation','Animation Studio','Scrub the timeline, set the pace and loop your sequence.'],
 ['suggestions','create','Scene Suggestions'],
 ['variations','create','Smart Scene Customization'],
 ['material','studio','Material Editor'],
 ['lighting','studio','Lighting and Camera Editor'],
 ['keys','animation','Keyframe Editor'],
 ['presets','animation','Cinematic Motion Presets'],
 ['gesture','interaction','Gesture-Based Object Control'],
 ['import','projects','Import Scene JSON'],
 ['export-config','projects','Scene Configuration Export','Save your current scene settings as a JSON file.',Download],
 ['snapshot','projects','High-Resolution Screenshot'],
 ['gallery','projects','Saved Projects'],
 ['performance','settings','Real-Time Performance Monitor'],
 ['themes','settings','Dynamic Theme Customization'],
 ['liquid','settings','Liquid Glass Settings'],
 ['motion-options','settings','Advanced Motion Controller','Adjust movement, reflections, camera inertia and global pause.',SlidersVertical]
]
const finishes:Partial<Record<string,Feature['finish']>>={'obj-liquid':'Liquid Metal','obj-torus':'Glass','obj-cluster':'Hologram'}
const registry=new Map(features.map(item=>[item.id,item]))
const groups=new Map<string,Group>()
export const homeCards:Feature[]=selection.map(([id,group,title,description,icon],order)=>{
 const base=registry.get(id)
 if(!base||groups.has(id))throw Error('Invalid homepage selection '+id)
 groups.set(id,group)
 return {...base,finish:finishes[id],parent:undefined,order,title:title??base.title,description:description??base.description,icon:icon??base.icon}
})
export function belongs(item:Feature,group:Filter){
 return group==='all'?groups.has(item.id):groups.get(item.id)===group
}
export function groupLabel(item:Feature){
 return directoryGroups[groups.get(item.id)!]
}
// Keep only contextual controls. Promoted shortcuts appear once as standalone cards.
export const homeLinks=features.flatMap(f=>{
 // Security workspaces belong to the Hub and command palette, not the homepage grid.
 if(groups.has(f.id)||'security' in f.target)return []
 const related:Record<string,string>={particles:'studio',graphics:'performance',benchmark:'performance',
   'gallery-favorites':'gallery',opened:'gallery',voice:'controls',reactive:'controls',sound:'controls'}
 if(related[f.id])return [{...f,parent:related[f.id]}]
 if(f.id==='camera'||f.parent==='camera')return [{...f,parent:'lighting'}]
 return f.parent&&groups.has(f.parent)?[f]:[]
})
