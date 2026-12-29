// Run with Node 24+ from the repository root. No browser, renderer or bundler needed.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {registerHooks} from 'node:module'
registerHooks({resolve(id,context,next){
 return next(context.parentURL?.includes('/src/')&&id.startsWith('.')&&!id.endsWith('.ts')?id+'.ts':id,context)
}})
const {features,categories,sections,matches}=await import('./src/utils/features.ts')
const {homeCards,homeLinks,belongs,directoryGroups,groupLabel}=await import('./src/utils/homeDirectory.ts')
const {routes}=await import('./src/utils/routes.ts')
const {securityProducts,destinations}=await import('./src/utils/branding.ts')
for(const [key,id] of Object.entries(securityProducts)){
 const entries=features.filter(f=>f.target.security===key)
 assert.equal(entries.length,1,key)
 assert.equal(entries[0].parent,'security')
 assert.equal(destinations['security/'+key],id)
 assert.ok(!homeLinks.includes(entries[0]))
}
const {ENVIRONMENTS,SCENE_OBJECTS,GRAPHICS_MODES}=await import('./src/types.ts')
const {presets}=await import('./src/utils/catalog.ts')
const {drawing}=await import('./src/utils/preview.ts')
const {appearances}=await import('./src/utils/liquid.ts')
const files=readdirSync('src',{recursive:true}).filter(s=>s.endsWith('.tsx'))
const code=files.map(f=>readFileSync('src/'+f,'utf8')).join('\n')
const app=readFileSync('src/App.tsx','utf8')
const commands=new Set([...app.matchAll(/\{ id: '([^']+)', title:/g)].map(m=>m[1]))
const generated=[...GRAPHICS_MODES,...appearances.map(a=>'look-'+a)]
const navbar=readFileSync('src/components/Navbar.tsx','utf8')
const menu=navbar.split('const moreGroups = [')[1].split('] as const')[0]
const links=[...menu.matchAll(/\['([^']+)',\s*'([^']+)'\]/g)]
assert.ok(links.length,'Missing navigation targets')
for(const [,label,id] of links)assert.ok(features.some(f=>f.id===id),label+' missing '+id)
const cards=features.filter(f=>!f.parent)
const {previewMotion}=await import('./src/utils/previewMotion.ts')
const css=readFileSync('src/previewMotion.css','utf8')
const identities=new Set()
for(const item of cards){
 const route=previewMotion(item)
 assert.ok(route&&route[1]>0&&css.includes('@keyframes art-'+route[0]+' {'),item.id+' needs motion')
 const key=JSON.stringify(route)
 assert.ok(!identities.has(key),item.id+' duplicate motion')
 identities.add(key)
 if(item.preview!=='symbol')assert.match(route[2],/^M/,item.id)
}
console.log(identities.size,'workspace preview recipes,',homeCards.length,'homepage cards')
assert.ok(homeCards.length<=49)
assert.equal(new Set(homeCards.map(f=>f.id)).size,homeCards.length)
assert.equal(new Set(homeCards.map(f=>f.title)).size,homeCards.length)
assert.equal(new Set(homeCards.map(f=>JSON.stringify(previewMotion(f)))).size,homeCards.length)
assert.equal(Object.keys(directoryGroups).length,8)
for(const f of homeLinks)assert.ok(homeCards.some(c=>c.id===f.parent)&&!homeCards.some(c=>c.id===f.id),f.id)
assert.equal(new Set(features.map(f=>f.id)).size,features.length,'Duplicate directory IDs')
for(const [i,f] of features.entries()){
 assert.ok(f.title&&f.description&&f.icon&&f.preview&&f.order===i&&categories.includes(f.section),f.id)
 if(f.parent)assert.ok(cards.some(p=>p.id===f.parent&&p.section===f.section),f.id)
 const t=f.target
 if(t.page)assert.ok(routes.includes(t.page),f.id)
 if(t.panel||t.liquid)assert.ok(code.includes('data-entry="'+(t.panel||t.liquid)+'"'),f.id)
 if(t.command)assert.ok(commands.has(t.command)||generated.includes(t.command),f.id)
 assert.ok(matches(f,f.title),f.id)
}
// Commands that open an existing group instead of firing immediately.
const equivalent={studio:'laboratory',reset:'defaults',performance:'quality-Performance',capture:'snapshot',
 settings:'settings',record:'record',help:'guide',monitor:'monitor'}
for(const command of commands){
 assert.ok(features.some(f=>f.target.command===command||f.id===equivalent[command]),'Unregistered command '+command)
}
for(const route of routes)assert.ok(route==='home'?features.some(f=>f.target.action==='top'):cards.some(f=>f.target.page===route),'Missing route '+route)
for(const [list,key] of [[ENVIRONMENTS,'world'],[SCENE_OBJECTS,'object'],[presets,'preset'],[generated,'command']]){
 for(const v of list)assert.equal(features.filter(f=>f.target[key]===v).length,1,'Missing or duplicate '+v)
}
for(const id of SCENE_OBJECTS)assert.match(drawing(id),/^M(?!.*NaN)/)
for(const term of ['Galaxy','Planet','AI','Color change','3D banana','Animation','Voice','Glass','Camera','Performance','rang badalna','colour change','akashganga','awaaz'])
 assert.ok(cards.some(f=>matches(f,term)),term)
// Exercise the real dispatcher with isolated browser and workspace adapters. Nothing
// opens a device, touches a user's storage, or executes an editor or renderer.
const {launch}=await import('./src/utils/launch.ts')
const {defaultPreferences,themeList}=await import('./src/utils/preferences.ts')
const hits=[]
const stub=key=>()=>hits.push(key)
globalThis.location={hash:''}
globalThis.window={scrollTo:stub('top')}
globalThis.document={querySelector:selector=>{
 if(selector==='.radial-trigger')return {click:stub('radial'),getAttribute:()=>null,focus(){}}
 if(selector==='.library')return {querySelector:()=>null,scrollIntoView:stub('library')}
 throw Error('Unexpected selector '+selector)
}}
globalThis.matchMedia=()=>({matches:false})
const session=new Map()
Object.defineProperty(globalThis,'sessionStorage',{value:{setItem:(k,v)=>session.set(k,v)},configurable:true})
const options={
 commands:[...commands].map(id=>({id,run:stub(id)})),
 showCommands:stub('commands'),webgl:true,
 w:{projects:[],canRecord:true,preferences:defaultPreferences,settings:defaultPreferences.settings,
  personal:patch=>hits.push(patch.appearance),
  startTour:stub('tour'),patch:patch=>hits.push(patch.environment??patch.object),
  set:fn=>{
   const next=fn(defaultPreferences)
   hits.push(next.theme,next.mode)
  },
  notify:message=>{throw Error(message)}
 }
}
const groups=Object.keys(directoryGroups)
for(const f of homeCards){
 const [effect,seconds]=previewMotion(f)
 assert.ok(seconds>0&&css.includes('@keyframes art-'+effect+' {'),f.id)
 assert.ok(belongs(f,'all')&&groups.some(g=>g!=='all'&&belongs(f,g)),f.id)
 assert.ok(matches(f,f.title),f.title)
}
for(const g of groups){
 const total=homeCards.filter(f=>belongs(f,g)).length
 if(g!=='all')assert.ok(total>=3&&total<=4,g+' has '+total+' featured cards')
}
const symbols=cards.filter(f=>f.preview==='symbol')
assert.equal(new Set(symbols.map(f=>f.icon)).size,symbols.length,'Reused primary tool icon')
assert.ok(cards.some(f=>matches(f,'galxy')),'Typo search')
let dispatched=0
for(const f of [...features,...homeCards]){
 const t=f.target
 for(const mode of t.object?[undefined,'laboratory','studio','fullscreen']:t.world?[undefined,'studio','laboratory']:[undefined]){
  location.hash=''
  hits.length=0
  session.clear()
  launch(f,options,mode)
  if(t.security)assert.equal(location.hash,'/security/'+t.security,f.id)
  const page=t.page??(t.object?(mode==='fullscreen'?'experience':mode??'explore'):
    t.world?(mode??'explore'):t.simulation?'laboratory':t.preset?'animation':t.liquid?'settings':null)
  if(page)assert.equal(location.hash,'/'+page,f.id)
  if(t.preset)assert.equal(session.get('nexus.preset'),t.preset,f.id)
  if(t.object||t.simulation||t.world)assert.ok(hits.includes(t.object??t.simulation??t.world),f.id)
  if(t.liquid)assert.ok(hits.includes('Liquid Glass'),f.id)
  if(t.theme)assert.ok(hits.includes(t.theme.id),f.id)
  if(t.command)assert.ok(hits.includes(t.command.replace(/^look-/,'')),f.id)
  if(t.action)assert.ok(hits.includes(t.action==='guide'?'help':t.action),f.id)
  if(mode==='fullscreen')assert.ok(hits.includes('fullscreen'),f.id)
  dispatched++
 }
}
for(const t of themeList)assert.equal(features.filter(f=>f.target.theme?.id===t.id).length,1,t.name)
console.log('Passed',dispatched,'isolated dispatch checks including all object action variants')

const inventory=['# CYVORA feature inventory','', 'See the Unseen. Secure the Future.','', 'AI-Powered Cybersecurity & Real-Time Intelligence','', 'Powered by ANUJ GOYAL','', 'See [product names and availability](MASTER_ROADMAP.md#official-product-catalogue) for nested workspaces.','',
 'Generated from homeDirectory.ts and the full workspace registry. Run `node check-directory.mjs --write` to update this file.','',
 cards.length+' workspace entries and '+(features.length-cards.length)+' shortcuts across '+categories.length+' categories. Requirements hide unavailable entries. Counts exclude repeat links, saved data, individual slider values and object action variants.','',
 'Every object includes Explore, Customize, Studio and Favorite. Fullscreen appears where supported. All worlds reuse the Explore environment presets. Simulation links open the corresponding laboratory object. Commands call the existing palette handlers.','']
inventory.push('## Homepage filters','',
 'The homepage has up to '+homeCards.length+' unique tools. Device capabilities, starred scenes and recent projects determine availability. AI Tools includes local rules and opt-in model workflows.','')
for(const group of groups)inventory.push('- '+directoryGroups[group]+' — '+homeCards.filter(f=>belongs(f,group)).length)
inventory.push('','## Homepage order','','| # | Name | Filter | Registry ID | Finish or condition |','| --- | --- | --- | --- | --- |')
for(const f of homeCards)inventory.push('| '+(f.order+1)+' | '+f.title+' | '+groupLabel(f)+' | '+f.id+' | '+(f.finish??f.requires??(f.id==='opened'?'Recent project':f.id==='gallery-favorites'?'Starred project':''))+' |')
inventory.push('','## Advanced workspace entries','','These remain available outside the main card grid.','')
for(const section of categories){
 const names=cards.filter(f=>f.section===section&&!belongs(f,'all')).map(f=>f.title)
 if(names.length)inventory.push('- **'+sections[section][1]+'** — '+names.join(', '))
}
inventory.push('','## Full registry','')
for(const id of categories){
 const group=features.filter(f=>f.section===id)
 assert.ok(group.some(f=>!f.parent),id)
 console.log(id,group.filter(f=>!f.parent).length,'cards,',group.filter(f=>f.parent).length,'shortcuts')
 inventory.push('## '+sections[id][1],'','| Entry | Group | Destination | Requires |','| --- | --- | --- | --- |')
 for(const f of group){
  const t=f.target
  const label=t.security?'#/security/'+t.security:t.page?['#/'+t.page,t.panel,t.filter].filter(Boolean).join(' / '):t.theme?'Theme / '+t.theme.name:Object.entries(t).flat().join(' / ')
  inventory.push('| '+f.title+' | '+(f.parent??'Card')+' | '+label+' | '+(f.requires??features.find(p=>p.id===f.parent)?.requires??'')+' |')
 }
 inventory.push('')
}
const path='FEATURE_INVENTORY.md'
if(process.argv.includes('--write'))writeFileSync(path,inventory.join('\n'))
else assert.equal(readFileSync(path,'utf8').replaceAll('\r\n','\n'),inventory.join('\n'),'Refresh the inventory with --write')
console.log('Validated',routes.length,'routes,',cards.length,'cards,',features.length-cards.length,'shortcuts,',SCENE_OBJECTS.length,'objects and',ENVIRONMENTS.length,'worlds')
