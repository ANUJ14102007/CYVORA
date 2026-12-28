import test from 'node:test'
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
import { VoiceEngine } from '../lib/voice/engine.ts'

function fixture(t, behavior) {
  const streams=[];let requests=0;let amplitude=0;let devices=[{kind:'audioinput',deviceId:'mic1',label:'Test mic'}]
  const media=new EventTarget()
  media.enumerateDevices=async()=>devices
  media.getSupportedConstraints=()=>({echoCancellation:true,noiseSuppression:true,autoGainControl:true})
  const newStream=()=>{const track={enabled:true,stopped:false,stop(){this.stopped=true},getSettings(){return {deviceId:'mic1',echoCancellation:true}}};const stream={getTracks:()=>[track],getAudioTracks:()=>[track]};streams.push(stream);return stream}
  media.getUserMedia=async(args)=>{requests++;assert.equal(args.video,false);return behavior?behavior(newStream):newStream()}
  const contexts=[]
  class FakeAudio {
    state='running';closed=false
    constructor(){contexts.push(this)}
    async resume(){this.state='running'}
    async suspend(){this.state='suspended'}
    async close(){this.state='closed';this.closed=true}
    createMediaStreamSource(){return {connect(){},disconnect(){}}}
    createAnalyser(){return {getFloatTimeDomainData(a){a.fill(amplitude)},disconnect(){}}}
  }
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{mediaDevices:media,permissions:{query:async()=>new EventTarget()}}})
  Object.defineProperty(globalThis,'isSecureContext',{configurable:true,value:true})
  globalThis.AudioContext=FakeAudio
  const engine=new VoiceEngine();let state
  engine.subscribe(s=>state=s)
  t.after(()=>engine.dispose())
  return {engine,streams,contexts,media,get state(){return state},get requests(){return requests},setAmplitude:v=>amplitude=v,disconnect:()=>{devices=[];media.dispatchEvent(new Event('devicechange'))}}
}

test('no automatic capture; duplicate start prevented; pause/resume and stop release resources',async t=>{
 const f=fixture(t);await f.engine.initialize();assert.equal(f.requests,0)
 await f.engine.start();await f.engine.start();assert.equal(f.requests,1);assert.equal(f.state.phase,'listening')
 f.setAmplitude(.1);await delay(100);assert.equal(f.state.activity,'sound');assert.ok(f.state.level>0)
 f.engine.pause();assert.equal(f.state.phase,'paused');assert.equal(f.streams[0].getTracks()[0].enabled,false)
 await f.engine.resume();assert.equal(f.streams[0].getTracks()[0].enabled,true)
 f.engine.stop();assert.equal(f.state.level,0);assert.equal(f.streams[0].getTracks()[0].stopped,true);assert.equal(f.contexts[0].closed,true)
})
test('late permission after cancel is released and cannot overlap another request',async t=>{
 let resolve;const f=fixture(t,make=>new Promise(r=>{resolve=()=>r(make())}));await f.engine.initialize()
 const pending=f.engine.start();f.engine.stop();await f.engine.start();assert.equal(f.requests,1)
 resolve();await pending;assert.equal(f.streams[0].getTracks()[0].stopped,true);assert.equal(f.state.phase,'idle');assert.equal(f.contexts.length,0)
})
test('permission rejection has actionable recovery and no resources retained',async t=>{
 const f=fixture(t,()=>{throw new DOMException('Denied','NotAllowedError')});await f.engine.initialize();await f.engine.start()
 assert.equal(f.state.phase,'error');assert.match(f.state.message,/site settings/);assert.equal(f.streams.length,0)
})
test('device removal releases stream and explains recovery',async t=>{
 const f=fixture(t);await f.engine.initialize();await f.engine.start();f.disconnect();await delay(0)
 assert.equal(f.state.phase,'error');assert.match(f.state.message,/disconnected/);assert.ok(f.streams[0].getTracks()[0].stopped)
})
test('unmount during permission request stops late stream',async t=>{
 let resolve;const f=fixture(t,make=>new Promise(r=>{resolve=()=>r(make())}));await f.engine.initialize()
 const pending=f.engine.start();f.engine.dispose();resolve();await pending;assert.ok(f.streams[0].getTracks()[0].stopped)
})
test('silence is amplitude-based and repeated sessions do not retain tracks',async t=>{
 const f=fixture(t);await f.engine.initialize();await f.engine.start();await delay(3200);assert.equal(f.state.activity,'silent')
 for(let i=0;i<10;i++){f.engine.stop();await f.engine.start()}
 f.engine.reset();assert.equal(f.state.elapsed,0);assert.ok(f.streams.every(s=>s.getTracks()[0].stopped));assert.ok(f.contexts.every(c=>c.closed))
})
test('insecure context stays unsupported without capture',async t=>{
 const f=fixture(t);Object.defineProperty(globalThis,'isSecureContext',{configurable:true,value:false});await f.engine.initialize();await f.engine.start()
 assert.equal(f.requests,0);assert.equal(f.state.phase,'unsupported')
})
