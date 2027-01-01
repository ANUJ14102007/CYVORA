import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeIncidents,addEntry,mergeIncidents,incidentReport,keepBothIncidents} from '../src/utils/incidents.ts'
const make=()=>({id:crypto.randomUUID(),title:'Training record',summary:'Synthetic input',severity:'medium',status:'triage',origin:'training_simulation',advisoryUrl:'',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),entries:[]})
test('valid round trip and report labels',()=>{const r=make();assert.deepEqual(decodeIncidents([r]),[r]);assert.match(incidentReport(r),/SIMULATED/)})
test('reject malformed and unsafe imports',()=>{for(const r of [{...make(),advisoryUrl:'javascript:alert(1)'},{...make(),status:'fake'},{...make(),entries:[{}]},{...make(),createdAt:'invalid'}])assert.throws(()=>decodeIncidents([r]));assert.throws(()=>decodeIncidents(Array.from({length:101},make)))})
test('history is appended without changing original',()=>{const r=make();const n=addEntry(r,'finding','Review complete');assert.equal(r.entries.length,0);assert.equal(n.entries.length,1);assert.match(incidentReport(n),/Review complete/)})
test('merge preserves conflicting local records and reports conflicts',()=>{const r=make(),other=make();const m=mergeIncidents([r],[{...r,title:'remote change'},other]);assert.equal(m.conflicts,1);assert.equal(m.records.length,2);assert.equal(m.records[0].title,r.title)})
test('reject duplicate IDs and full history',()=>{const r=make();assert.throws(()=>decodeIncidents([r,r]));let n=r;for(let i=0;i<200;i++)n=addEntry(n,'note','bounded');assert.throws(()=>addEntry(n,'note','overflow'))})

test('explicit keep-both resolution preserves both conflicting histories',()=>{const r=make(),remote=addEntry({...r,title:'Remote title'},'note','Remote evidence');const result=keepBothIncidents([r],[remote]);assert.equal(result.length,2);assert.equal(result[0].id,r.id);assert.notEqual(result[1].id,r.id);assert.match(result[1].title,/cloud copy/);assert.equal(result[1].entries[0].body,'Remote evidence');assert.equal(r.entries.length,0)})
