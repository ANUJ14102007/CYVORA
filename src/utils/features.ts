import {
 ShieldCheck, Workflow, BrainCircuit, PanelsTopLeft, Paintbrush, Lightbulb, Wrench, Activity, Aperture, Atom, AudioLines, Axis3d, Blend, BookOpen, Bookmark, Box,
 Camera, CircleDot, CodeXml, Columns2, Command, Compass, Contrast, Download,
 Droplets, Eclipse, Expand, Eye, Film, Focus, FolderOpen, Gauge, Grid3X3, 
 Image, Import, Layers3, Map as MapIcon, Mic, MousePointer2, Move3D, Music,
 Orbit, Palette, Play, Radio, Save, Scan, Search, Settings2, Share2,
 Shuffle, SlidersHorizontal, Sparkles, Sun, SwatchBook, Timer, User, Video, Wand2,
 Waves, Wind, type LucideIcon
} from 'lucide-react'
import {ENVIRONMENTS, GRAPHICS_MODES, MATERIALS, SCENE_OBJECTS, type SceneObject, type ThemeDefinition} from '../types'
import {category,info,presets} from './catalog'
import {worldInfo} from './worlds'
import {sceneObjectLabel,themeList} from './preferences'
import {appearances, effects, palettes} from './liquid'
import type {PageEntry} from './entry'
import type {Route} from './routes'
import {securityProducts,products,type SecurityKey} from './branding'

export const sections = {
 explore:['Explore','Explore the universe','Find a new backdrop or take a guided tour.'],
 create:['AI tools','Scene creator','Use offline commands in English and Hinglish. Check optional models in AI Hub.'],
 objects:['3D objects','Interactive objects','Open an object, fine-tune its shape or take it straight to Studio.'],
 studio:['Studio','Creative studio','Shape the scene, from a single edge to the light around it.'],
 animation:['Animation','Animation studio','Set the pace and plan each camera move.'],
 physics:['Physics','Motion and simulation','Follow particles, fields and orbits in motion.'],
 interactive:['Interactive','Interaction tools','Choose how you move through the scene.'],
 gallery:['Gallery','Projects and gallery','Keep your work in this browser or take a copy with you.'],
 settings:['Settings','Make it yours','Choose the colors, sound and feel of your workspace.'],
 system:['Performance','Performance and system','Check frame times and tune the scene to your device.'],
} as const
export type Section=keyof typeof sections
export const categories=Object.keys(sections) as Section[]
export type Capability='voice'|'webm'|'fullscreen'|'camera'|'audio'|'projects'|'history'|'storage'|'webgl'|'surface'
export type World=typeof ENVIRONMENTS[number]
export type Destination=PageEntry | {security:SecurityKey} | {object:SceneObject} | {world:World} | {command:string} | {theme:ThemeDefinition} |
 {action:'radial'|'commands'|'library'|'guide'|'top'|'tour'|'monitor'} |
 {preset:string} | {liquid:'liquid'|'light'|'tint'|'sync'|'palette'} | {simulation:SceneObject}
type MaterialFinish='Liquid Metal'|'Glass'|'Hologram'
export interface Feature {
 id:string
 title:string
 description:string
 section:Section
 icon:LucideIcon
 preview:'symbol'|'world'|'object'|'simulation'
 target:Destination
 keywords:string
 requires?:Capability
 finish?:MaterialFinish
 parent?:string
 order:number
}
export interface Entry {item:Feature;links:Feature[];available:boolean;favorite:boolean}
const registry:Feature[]=[]
function add(section:Section,id:string,title:string,description:string,icon:LucideIcon,
 target:Destination,keywords='',requires?:Capability,parent?:string){
 const preview='world' in target?'world':'object' in target?'object':'simulation' in target?'simulation':'symbol'
 registry.push({section,id,title,description,icon,target,keywords,requires,parent,preview,order:registry.length})
}
function page(page:Route,panel?:PageEntry['panel'],filter?:PageEntry['filter']):PageEntry{return {page,panel,filter}}
function chip(parent:string,id:string,title:string,target:Destination,keywords='',requires?:Capability){
 const base=registry.find(item=>item.id===parent)
 if(!base)throw Error('Missing parent '+parent)
 add(base.section,id,title,base.title,base.icon,target,keywords,requires,parent)
}

add('explore','explore','Explore','Browse every object and switch environments.',Compass,page('explore'),'start exploring universe duniya')
chip('explore','choose-world','Environment selector',page('explore','environment'),'sky change world')
add('explore','experience','Immersive experience','Move between worlds with a free or guided camera.',Orbit,page('experience'),'experience orbit zoom')
chip('experience','steps','Previous and next',page('experience','steps'),'previous next object change agla pichla')
chip('experience','zoom','Zoom',page('experience','zoom'),'camera kareeb door')
add('explore','map','Galaxy map','Pick a star to jump to a visualization.',MapIcon,page('explore','map'),'galaxy explorer navigation')
add('explore','tour','Guided tour','Choose how long to stay at each stop.',Timer,page('experience','tour'),'autoplay cinematic pause resume duration')
chip('tour','paths','Camera paths',page('experience','paths'),'orbit tracking free flyby')
chip('tour','start-tour','Start tour',{action:'tour'},'guided tour autoplay')
add('explore','compare','Compare objects','Pin a view, then swap between two scenes.',Columns2,page('explore','compare'),'before after compare')
add('explore','find','Object finder','Search by name or browse space, science and geometry.',Search,page('explore','object-search'),'category filters dhundo')
chip('find','recent-objects','Recently viewed',page('explore','object-search','Recent'))
chip('find','favorite-objects','Favorites',page('explore','object-search','Favorites'))
ENVIRONMENTS.forEach((world,i)=>add('explore','env-'+world,world,worldInfo(i),Eclipse,{world},
 'environment world backdrop background space '+(world==='Digital Aurora'?'aurora world':'')+' '+(world==='Abstract Cyber City'?'cyber city':'')+' mahaul'))

add('create','create','Text to scene','Describe an idea, preview it and apply the changes.',Wand2,page('create','prompt'),'ai assistant 3d banana banao create text to 3d offline prompt scene customization')
add('create','ai-hub','CYVORA Intelligence','Choose a model and review where your prompt goes.',Workflow,page('ai-hub'),'ai hub chat openai capability models intelligence')
add('create','ai-studio','AI Studio','Preview local scene edits and check provider availability.',BrainCircuit,page('ai-studio'),'local preview providers')
chip('create','speak','Speak a prompt',page('create','speak'),'voice control mic bolo','voice')
add('create','examples','Try a command','Start with a galaxy, a crystal or a camera move.',CodeXml,page('create','examples'),'ai english hinglish commands language laptop optimize')
chip('examples','prompt-history','Command history',page('create','history'),'recent prompts clear','history')
add('create','suggestions','Scene suggestions','Try a finish, balance lighting or change the environment.',Lightbulb,page('create','suggestions'),'ai material suggestions lighting recommendations backdrop')
chip('suggestions','suggest-world','Environment',page('create','suggest-world'),'recommend background')
chip('suggestions','suggest-material','Material',page('create','suggest-material'),'finish chrome recommendation','surface')
chip('suggestions','suggest-light','Lighting',page('create','suggest-light'),'balance light roshni')
add('create','variations','Scene variations','Explore new color combinations and motion for your object.',Shuffle,page('create','variation'),'ai palette color change animation suggestions generation rang badlo variation')

chip('variations','suggest-color','Palette',page('create','suggest-color'),'color suggestion colour rang')
chip('variations','suggest-animation','Animation',page('create','suggest-animation'),'motion recommendation')
for(const object of SCENE_OBJECTS)add('objects','obj-'+object,sceneObjectLabel(object),info[object],Box,{object},
 '3d object '+object+' '+category(object)+' '+(object==='galaxy'?'galaxy explorer spiral':'')+(object==='planet'||object==='world'?' grah duniya':''))
add('studio','studio','CYVORA Studio','Bring your object, environment and properties together.',Layers3,page('studio'),'discover the studio create new project workspace 3d banana')
add('studio','laboratory','CYVORA Labs','Switch objects and adjust their properties in real time.',Box,page('laboratory','object-picker'),'object laboratory editor customization lab')
add('studio','transform','Transform and geometry','Change position, rotation, distance and supported detail.',Axis3d,page('studio','transform'),'geometry editor xyz scale')
chip('transform','form','Size and speed',page('studio','motion'),'form reverse rotation wireframe animation orbit scale')
add('studio','material','Material editor','Choose a surface finish for a compatible object.',Blend,page('studio','material'),MATERIALS.join(' '))
add('studio','lighting','Lighting and effects','Adjust glow, transparency, distortion and available lighting.',Sun,page('studio','render'),'light roshni wireframe intensity background brightness')
chip('lighting','balance','Balance lighting',page('create','suggest-light'))
add('studio','colors','Color editor','Choose primary and secondary scene colors.',Palette,page('studio','colors'),'color change colours rang badlo')
add('studio','camera','Camera editor','Set the zoom or choose a camera preset.',Camera,page('studio','camera'),'camera close up wide reset distance')
chip('camera','movement','Camera movement',page('studio','movement'),'orbit flyby tracking')
chip('camera','depth','Field of view',page('studio','depth'),'fov contact shadow depth')
add('studio','particles','Particle editor','Tune particle size and density for your graphics mode.',Sparkles,page('studio','render'),'particle field star dust')
chip('particles','spread','Spread and movement',page('studio','depth'),'drift rise spiral')
add('studio','environment','Environment editor','Change the world around your object.',Eclipse,page('laboratory','environment-picker'),'background sky')
add('studio','before','Before and after','Keep a reference, compare edits or reset the object.',Eye,page('laboratory','before'),'compare restore')
add('studio','tools','Scene tools','Undo, redo, randomize and save a preset.',Wrench,page('studio','tools'),'customization settings')
chip('tools','random','Randomize scene',{command:'randomize'})
add('studio','transfer','Share and transfer','Copy a link or import and export settings as JSON.',Share2,page('laboratory','transfer'),'share settings import export file reset download')

chip('transfer','share','Copy link',page('laboratory','share'),'share scene url bhejo')
chip('transfer','export-config','Export settings',page('laboratory','export-config'),'json download')
chip('transfer','import-config','Import settings',page('laboratory','import-config'),'json upload')
add('animation','animation','Animation timeline','Scrub, play, pause, restart or loop a sequence.',Film,page('animation','timeline'),'timeline stop smooth linear interpolation')
chip('animation','timing','Duration and speed',page('animation','speed'),'motion controls playback')
chip('animation','interpolation','Interpolation',page('animation','interpolation'),'linear smooth easing')
add('animation','keys','Keyframe editor','Add, move and delete keys. Save or load an animation.',CircleDot,page('animation','keys'),'keyframes save load animation')
chip('keys','move-key','Move key',page('animation','move-key'),'keyframe timing')
chip('keys','save-timeline','Save animation',page('animation','save-timeline'),'save timeline')
chip('keys','load-timeline','Load animation',page('animation','load-timeline'),'load timeline restore')
add('animation','animate','Animate an object','Key position, scale, rotation, color and particle spread.',Move3D,page('animation','key-properties'),'animation movement size transitions')
add('animation','animate-camera','Camera animation','Choose a path and animate camera zoom.',Video,page('animation','camera'),'flyby track orbit motion')
add('animation','record','WebM recording','Start or stop recording in the animation editor.',Radio,page('animation','record'),'record video export download','webm')
add('animation','presets','Motion presets','Choose a starting movement for your scene.',Play,page('animation','presets'),'animation preset motion')
for(const preset of presets)chip('presets','preset-'+preset,preset,{preset},'animation motion preset')

for(const [object,title,icon] of [
 ['gravity', 'Binary gravity',Orbit],['tornado','Particle tornado',Wind],['solar','Orbital motion',Sun],
 ['wave','Wave interference',Waves],['magnetic','Magnetic field',Radio],['atom','Atomic orbits',Atom]
] as const)add('physics','sim-'+object,title,info[object],icon,{simulation:object},'physics simulation particles '+object)
add('interactive','controls','Mouse and touch','Drag to orbit, pinch to zoom or double-click to focus.',MousePointer2,page('experience'),'touch gestures interaction')
chip('controls','reset-camera','Reset camera',{command:'camera'})
chip('controls','next-object','Next object',{command:'object'})
add('interactive','commands','Command palette','Find a command or type a local request with Ctrl + K.',Command,{action:'commands'},'ai shortcuts search commands')
add('interactive','radial','Radial controller','Open quick actions for capture, motion and cinema.',Grid3X3,{action:'radial'},'menu toggle')
chip('radial','pause','Pause or resume',{command:'pause'})
chip('radial','toggle-particles','Toggle particles',{command:'particles'})
add('interactive','cinematic','Cinematic mode','Watch the scene from a moving camera.',Aperture,{command:'cinema'},'cinema camera orbit')
add('interactive','focus','Focus mode','Hide the interface and stay with the scene.',Focus,{command:'focus'},'hide ui')
add('interactive','fullscreen','Fullscreen','Use the entire display for your scene.',Expand,{command:'fullscreen'},'full screen','fullscreen')
add('interactive','voice','Voice commands','Start or stop on-device English voice control.',Mic,{command:'voice'},'ai speak bolo microphone','voice')
add('interactive','gesture','Motion camera','Use local camera swipes to rotate an object.',Scan,page('experience','gestures'),'hand gesture control','camera')
add('interactive','reactive','Audio visualization','Let the object respond to ambient sound.',AudioLines,page('settings','reactive'),'audio reactive music','audio')

add('gallery','gallery','Saved projects','Find, sort and reopen scenes in your local gallery.',FolderOpen,page('gallery'),'search gallery filters saved presets restore projects')
chip('gallery','search-projects','Search and sort',page('gallery','projects'),'find projects gallery dhundo')
chip('gallery','gallery-favorites','Favorites',page('gallery','projects','Favorites'))
chip('gallery','opened','Recently opened',page('profile','opened'))
add('gallery','save','Save a scene','Name the current scene and keep it in this browser.',Save,{action:'library'},'create new project save preset','storage')
add('gallery','import','Import a project','Select an exported gallery scene in JSON format.',Import,page('gallery','import'),'upload JSON gallery restore','storage')
add('gallery','manage','Manage projects','Rename, duplicate, export or delete a saved project.',Bookmark,page('gallery','manage'),'export json jpg preview download favorite','projects')
chip('manage','rename-project','Rename',page('gallery','rename-project'),'name project')
chip('manage','duplicate-project','Duplicate',page('gallery','duplicate-project'),'copy project')
chip('manage','export-project','Export JSON',page('gallery','export-project'),'download backup project')
add('gallery','snapshot','Scene screenshot','Select an image size and save a PNG.',Image,page('laboratory','snapshot'),'photo image resolution screenshot export capture','webgl')
add('gallery','profile','Creator profile','Choose an avatar, write a bio and pick a favorite theme.',User,page('profile'),'display name personal creator')
chip('profile','profile-stars','Favorite objects',page('profile','favorites'))
chip('profile','profile-export','Export my data',page('profile','personal-export'),'download backup')

add('settings','settings','Interface appearance','Choose your look, cursor effects and background lighting.',Settings2,page('settings','appearance'),'advanced settings controls appearance')
for(const look of appearances)chip('settings','look-'+look,look,{command:'look-'+look},'appearance style')
add('settings','liquid','Liquid Glass','Switch to Liquid Glass and customize its surfaces.',Droplets,{liquid:'liquid'},'tint depth edge reflections blur transparency interaction strength speed')
chip('liquid','tint','Tint and reflections',{liquid:'tint'},'edge brightness reflect rang')
chip('liquid','palette','Color presets',{liquid:'palette'},'save palette color picker')
chip('liquid','sync','Sync with scene',{liquid:'sync'},'synchronize automatic color')
add('settings','light','Dynamic colors','Switch to Liquid Glass to tune light and movement.',Paintbrush,{liquid:'light'},'color change palette sync gradient glow ripple saturation iridescence trails '+effects.join(' ')+' '+palettes.map(p=>p.name).join(' '))
add('settings','themes','Theme library','Choose a color system for the interface and scene.',SwatchBook,page('settings','themes'),'themes color change rang '+themeList.map(t=>t.name).join(' '))
for(const theme of themeList)chip('themes','theme-'+theme.id,theme.name,{theme},'theme color rang')
chip('themes','custom-theme','Create a theme',page('settings','theme-editor'),'custom theme editor')
chip('themes','cycle','Next theme',{command:'theme'})
add('settings','layout','Layout and themes','Set density and opacity or duplicate, import and export themes.',PanelsTopLeft,page('settings','layout'),'theme json general compact panel')
add('settings','sound','Audio settings','Choose an ambient soundscape and adjust the volume.',Music,page('settings','sound'),'audio effects mute','audio')
chip('sound','interface-audio','Toggle sound',{command:'audio'})
chip('settings','motion-options','Motion and interaction',page('settings','interaction'),'spring inertia card tilt cursor motion speed particles')
add('settings','accessibility','Motion and contrast','Reduce movement or increase contrast for easier reading.',Contrast,page('settings','accessibility'),'motion accessibility')

add('system','security','Cybersecurity','Explore security labs, challenges and local API health.',ShieldCheck,page('security'),'security center SOC health timeline replay notifications export phishing forensics SHA-256 globe challenges arena intel cisa advisories verify academy shield digital protection')
for(const key of Object.keys(securityProducts) as SecurityKey[]){
 const product=securityProducts[key]
 const label=key==='labs'?'Security Labs':product
 chip('security','security-'+key,'CYVORA '+label,{security:key},key+' '+products[product][0])
}
add('system','performance','CYVORA Pulse','Inspect FPS, frame times, render resolution and GPU workload.',Activity,page('performance'),'performance dashboard real-time monitoring draw calls triangle geometry textures dpr frame time history statistics')
chip('performance','monitor','Live monitor',{action:'monitor'},'performance monitor')
chip('performance','resolution','Render resolution',page('performance','resolution'),'resolution pixel ratio quality device')
add('system','benchmark','Benchmark','Measure frame delivery, see a recommendation and export JSON.',Gauge,page('performance','benchmark'),'start stop reset benchmark results export','webgl')
chip('benchmark','report','Export results',page('performance','report'),'benchmark report download json')
add('system','graphics','Graphics quality','Set a graphics profile or enable automatic quality.',SlidersHorizontal,page('settings','graphics'),'performance adaptive graphics resolution fps optimize laptop')
for(const mode of GRAPHICS_MODES)chip('graphics','quality-'+mode,mode,{command:mode},'graphics mode')
chip('graphics','auto-quality','Adaptive quality',page('settings','auto-quality'),'automatic adaptive graphics laptop')
chip('graphics','next-mode','Cycle quality',{command:'quality'})
chip('graphics','defaults','Reset controls',page('settings','reset-config'),'reset scene restore balanced defaults')
add('system','privacy','Storage and privacy','Review local preferences and restore defaults.',Download,page('settings','privacy'),'advanced settings storage about reset')
add('system','help','Help and shortcuts','Learn the controls for scenes, commands and animation.',BookOpen,page('help'),'keyboard shortcuts help manual')
chip('help','guide','Replay guide',{action:'guide'},'onboarding')
chip('help','top','Back to top',{action:'top'},'home')

export const features:readonly Feature[]=registry
export const normalize=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const searchIndex=new Map(features.map(f=>[f.id,normalize([f.title,f.description,f.keywords,...sections[f.section].slice(0,2)].join(' ')).split(' ')]))
const aliases:Record<string,string>={
 colour:'color',colours:'color',badalna:'change',badlo:'change',badal:'change',rang:'color',
 akashganga:'galaxy',dharti:'ocean',gola:'sphere',heera:'crystal',awaaz:'audio',aawaz:'audio',tasveer:'screenshot',photo:'screenshot',bachao:'save',banao:'create',
 banaye:'create',banana:'create',roshni:'lighting',ghumao:'orbit',dhundo:'search',tez:'speed'
}
// One substitution, insertion, deletion or adjacent transposition for longer terms.
export function nearWord(a:string,b:string){
 if(a===b)return true
 if(a.length<4||Math.abs(a.length-b.length)>1)return false
 let i=0
 while(i<a.length&&a[i]===b[i])i++
 if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i)
 return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
}

export function matches(feature:Feature,query:string){
 const words=[...searchIndex.get(feature.id)??[],...normalize(feature.title+' '+feature.description).split(' ')]
 return normalize(query).split(' ').every(term=>words.some(word=>
  word.startsWith(term)||nearWord(term,word)||(Object.hasOwn(aliases,term)&&word.startsWith(aliases[term]))))
}
