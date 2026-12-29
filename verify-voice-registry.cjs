const assert=require('node:assert/strict')
const ts=require('typescript')
const source=require('fs').readFileSync('src/utils/voiceRegistry.ts','utf8')
const js=ts.transpile(source,{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022})
const context={exports:{},location:{},require:()=>({go:r=>context.route=r})}
require('node:vm').runInNewContext(js,context)
const action=context.exports.voiceAction
for(const [name,destination] of Object.entries({'AI Hub':'ai-hub',Cybersecurity:'security','Performance Monitor':'performance',Explore:'explore',Studio:'studio',Gallery:'gallery',Home:'home'})){
  action('Open '+name+'.').run()
  assert.equal(context.route,destination)
}
action('Open Atlas').run()
assert.equal(context.location.hash,'/security/globe')
for(const [text,id] of [['Pause animation','pause'],['Resume animation','resume'],['Change visual theme','theme'],['animation roko','pause']])assert.equal(action(text).command,id)
for(const input of ['do not open atlas','delete account','run shell','Open Studio and delete','constructor',''])assert.equal(action(input),undefined)
console.log('18 command assertions passed')
let checks=0
for(const [name,destination] of Object.entries({'ai hub':'ai-hub','cybersecurity':'security','cyber security':'security','performance monitor':'performance','live monitor':'/security/operations','guard':'/security/phishing','academy':'/security/academy','reports':'/security/reports','vault':'/security/vault','cortex':'/security/cortex',explore:'explore',studio:'studio',gallery:'gallery',home:'home',laboratory:'laboratory',atlas:'/security/globe','एटलस':'/security/globe'})){
  for(const phrase of [name,'open '+name,'navigate '+name,'go to '+name,name+' kholo',name+' खोलो।']){
    context.route=context.location.hash=undefined
    action(phrase).run()
    assert.equal(context.route??context.location.hash,destination)
    checks++
  }
}
for(const [cmd,phrases] of Object.entries({pause:['pause animation','pause','freeze','animation roko'],resume:['resume animation','resume','play','continue','animation chalao'],theme:['change visual theme','change theme','theme','theme badlo']})){
  for(const phrase of phrases){
    assert.equal(action(phrase).command,cmd)
    checks++
  }
}
console.log(checks,'additional alias cases passed')
