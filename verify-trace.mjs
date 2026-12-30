import assert from 'node:assert/strict'
import {timeline,filterEvents,canLink,readTrace} from './src/utils/trace.ts'
const log='Login\r\n\nUpdate\rDenied\nlogin'
const events=timeline(log)
assert.deepEqual(events.map(x=>x.type),['Access','Change','Exception','Access'])
assert.deepEqual(filterEvents(events,'Access','LOG').map(x=>x.index),[1,4])
assert.equal(filterEvents(events,'Change','login').length,0)
const links=[{from:'A',to:'E1',label:'Related'}]
const files=[{sha256:'a'.repeat(64)},null]
const base={schema:'cyvora.trace.1',files,log,notes:'case',links}
const read=changes=>readTrace(JSON.stringify({...base,...changes}),files)
assert.deepEqual(read({}),{log,notes:'case',links})
assert.equal(canLink(new Set(['A','E1']),links,{from:'E1',to:'A',label:'Related'}),false)
for(const change of [{schema:0},{files:[null,null]},{files:[{},null]},{notes:5},{notes:'x'.repeat(4001)},{log:'x'.repeat(12001)},{links:Array(129).fill(links[0])},{links:[...links,...links]},...['A','E0','E5','B','__proto__'].map(to=>({links:[{...links[0],to}]}))])assert.throws(()=>read(change))
assert.throws(()=>readTrace('{',files))
console.log('Trace parsing, search, file binding, link invariants and malformed reports passed')
