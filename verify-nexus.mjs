import assert from 'node:assert/strict'
import {compose,retain,excerpts} from './src/utils/nexus.ts'
const t={source:'Ollama · q',question:'abc',answer:'def'}
for(const lang of ['Hindi','English','Hinglish']){
 const result=compose([t,t,t,t],'q',true,'Brief',lang,'test')
 assert.equal(result.input.split('Q: ').length,4)
 assert.ok(result.input.includes(lang))
}
assert.equal(compose([t],'x',true,'','','test').input,'test')
assert.equal(compose([t],'q',false,'','','test').input,'test')
assert.equal(compose([t],'q',true,'','','x'.repeat(600)).used,false)
const pinned={...t,pinned:true}
const items=retain([pinned,...Array(7).fill(t)],t)
assert.equal(items.length,8)
assert.equal(items[0],pinned)
assert.equal(excerpts('alpha\nनमस्ते दुनिया','दुनिया')[0].ref,'L2.1')
assert.equal(excerpts('alpha\nbeta alpha','beta alpha')[0].ref,'L2.1')
assert.equal(excerpts('x'.repeat(10000),'').length,5)
assert.equal(excerpts('no','xyz').length,0)
console.log('Nexus context, retention, multilingual matching and excerpt bounds passed')
