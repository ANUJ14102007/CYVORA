import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeLearning, mergeLearning, readLearning, writeLearning, learningKeys} from '../src/utils/learningSync.ts'
const empty=()=>({lessons:[],answers:{},guides:[]})
test('combines all three learning sources without dropping progress',()=>{
 const a={lessons:[1],answers:{phishing:{step1:'a'}},guides:['Passwords']}
 const b={lessons:[2,1],answers:{phishing:{step2:'b'}},guides:['Passwords','Privacy']}
 assert.deepEqual(mergeLearning(a,b),{lessons:[1,2],answers:{phishing:{step1:'a',step2:'b'}},guides:['Passwords','Privacy']})
 assert.deepEqual(a.answers,{phishing:{step1:'a'}})
})
test('conflicting answers cannot overwrite local or cloud work',()=>{
 const a={...empty(),answers:{phishing:{step1:'a'}}},b={...empty(),answers:{phishing:{step1:'b'}}}
 assert.throws(()=>mergeLearning(a,b),/Different answers/)
 assert.equal(a.answers.phishing.step1,'a')
})
test('rejects malformed, unbounded and prototype payloads',()=>{
 for(const v of [null,{}, {...empty(),lessons:[54]}, {...empty(),guides:Array(50).fill('x')}, {...empty(),answers:JSON.parse('{"__proto__":{"x":"a"}}')}, {...empty(),answers:{phishing:{x:[]}}}])assert.throws(()=>decodeLearning(v))
})
test('storage roundtrip and partial failure rollback',()=>{
 const map=new Map(), storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)}
 writeLearning(storage,{...empty(),lessons:[1]});assert.deepEqual(readLearning(storage).lessons,[1])
 let fail=true
 const broken={...storage,setItem:(k,v)=>{if(k===learningKeys[1]&&fail){fail=false;throw Error('quota')}map.set(k,v)}}
 assert.throws(()=>writeLearning(broken,{...empty(),lessons:[2]}),/Previous progress restored/)
 assert.deepEqual(readLearning(storage).lessons,[1])
})
