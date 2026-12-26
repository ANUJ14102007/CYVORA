import { topics, routes, routeFor, matchTopic } from './guide-data.js'

const languages = ['en-IN','hi-IN','en-IN']
const orb = `<svg aria-hidden="true" viewBox="-108 -108 216 216">
<defs>
 <radialGradient id="sg-depth" cx="32%" cy="19%" r="80%">
  <stop stop-color="#78ffed"/><stop offset=".18" stop-color="#23868c"/><stop offset=".57" stop-color="#091429"/>
  <stop offset=".84" stop-color="#15303d"/><stop offset=".97" stop-color="#47eac6"/><stop offset="1" stop-color="#163837"/>
 </radialGradient>
 <linearGradient id="sg-trail" x2="0.8" y2="0.6"><stop stop-color="#cffbff"/><stop offset=".38" stop-color="#4ccaf4" stop-opacity=".25"/><stop offset=".7" stop-color="#4cffc5"/><stop offset="1" stop-color="#efffff"/></linearGradient>
 <clipPath id="sg-clip"><circle r="69"/></clipPath>
</defs>
<circle r="94" stroke="#a1ffe44d" stroke-dasharray="1 6" fill="none"/>
<circle r="71" fill="url(#sg-depth)"/>
<g clip-path="url(#sg-clip)"><g class="sg-silk" stroke="url(#sg-trail)" fill="none">
${Array.from({length:28},(_,i)=>`<path opacity="${.22+i/50}" stroke-width="1.2" d="M-84 ${i*2-55} C-38 ${83-i*4}, 23 ${-147+i*7}, 84 ${30+i/5}"/>`).join('')}
</g></g>
<g class="sg-ring"><ellipse rx="99" ry="36" fill="none" stroke="url(#sg-trail)" transform="rotate(-27)"/><circle cx="88" cy="-45" r="3" fill="#fff"/></g>
</svg>`

const markup = `<div class="sg-guide">
<aside aria-label="Assistant settings">
 <button class="sg-avatar" data-ui="orb" type="button" aria-label="Pause orb animation" title="Pause orb animation">${orb}</button>
 <div class="sg-mast"><h3>Sentinel</h3><div class="sg-tag" data-ui="mode">Local guide</div></div>
 <div class="sg-prefs">
   <label>Answer language<select data-ui="lang"><option>English</option><option>हिन्दी</option><option>Hinglish</option></select></label>
   <button data-ui="model" hidden>Enable on-device AI</button>
   <p data-ui="availability">Checking on-device AI support…</p>
 </div>
 <details data-ui="speech">
  <summary>Voice &amp; privacy</summary>
  <p data-ui="micNote">Your browser may send audio to its speech service. Start only if you consent. Dictation fills the text box for review. Press Send when ready. Use the system mic. Hinglish accuracy varies.</p>
  <button data-ui="mic">Start dictation</button>
  <p data-ui="voiceNote">Read aloud uses your browser’s voice service, which may send answer text for processing.</p>
  <div data-ui="voicePrefs">
    <label>Voice<select data-ui="voice"><option value="">Language default</option></select></label>
    <label>Speed <input type="range" min=".65" max="1.65" step=".05" value="1" data-ui="speed"></label>
    <label>Volume <input type="range" min="0" max="1" step=".1" value=".9" data-ui="volume"></label>
  </div>
 </details>
</aside>
<div class="sg-chat">
 <div class="sg-toolbar"><span data-ui="count" class="sg-tag">This tab</span><button data-ui="export" disabled>Save .txt</button><button data-ui="clear" disabled>Clear</button></div>
 <div class="sg-log" data-ui="log" role="log" tabindex="0" aria-label="Conversation" aria-live="polite">
  <div class="sg-intro" data-ui="intro">
   <span class="sg-tag" data-ui="badge"></span>
   <h3 data-ui="welcome">What would you like to protect?</h3>
   <p data-ui="help"></p>
   <div data-ui="chips"></div>
  </div>
 </div>
 <div class="sg-bottom">
  <div class="sg-tools">
   <select data-ui="topic" aria-label="Choose a guide"><option value="">Browse topics</option></select>
   <button data-ui="dictate">Dictate</button>
   <button data-ui="stop" hidden>Stop</button>
  </div>
  <form class="sg-form"><input autocomplete="off" aria-label="Ask about defensive security or open a tool" spellcheck="false" maxlength="300" data-ui="ask" placeholder="How do I spot phishing?"><button type="submit" data-ui="send">Send ↑</button></form>
  <p role="status" data-ui="status"></p>
  <p class="sg-fine">Last 20 questions stay in this page until cleared or reloaded. Keep passwords, personal data and logs out of chat.</p>
 </div>
</div>
</div>`

function element(tag, txt, className) {
  const node=document.createElement(tag)
  node.textContent=txt
  if(className)node.className=className
  return node
}

export function mount(root, initial) {
  root.innerHTML=markup
  const ui=Object.fromEntries([...root.querySelectorAll('[data-ui]')].map(el=>[el.dataset.ui,el]))
  const wrap=root.querySelector('.sg-guide')
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition
  const synth=window.speechSynthesis, LM=window.LanguageModel
  const turns=[]
  let route=initial, reading=null, rec=null, task=null, session=null, clearTimer, consent=false
  const say=text=>{ui.status.textContent=text}
  const tell=(en,hi,hg)=>[en,hi,hg][ui.lang.selectedIndex]
  function controls(){
    wrap.dataset.state=rec?'listening':reading?'speaking':task?'thinking':'ready'
    ui.mode.textContent=rec?'Listening':reading?'Speaking':task?task.label:session?'On-device AI · EN':'Local guide'
    ui.stop.hidden=!(rec||reading||task)
    ui.send.disabled=ui.topic.disabled=ui.lang.disabled=ui.model.disabled=!!(task||rec)
    ui.mic.disabled=ui.dictate.disabled=!!task
    ui.mic.textContent=rec?'Finish dictation':'Start dictation'
    ui.dictate.textContent=rec?'Finish':'Dictate'
    ui.clear.disabled=!turns.length
    ui.export.disabled=!turns.length||!!task
    ui.count.textContent=turns.length?turns.length+' / 20':'This tab'
  }
  function speechStop(){
    if(reading){reading=null;synth.cancel()}
    controls()
  }
  function stop(){
    const active=!!(task||reading||rec)
    if(task){const setup=!session;task.controller.abort();task=null;if(setup)checkModel()}
    if(rec){const prior=rec;rec=null;try{prior.abort()}catch{}}
    speechStop()
    if(active)say('Stopped.')
  }
  ui.orb.onclick=()=>{
    const paused=wrap.classList.toggle('sg-paused')
    ui.orb.title=paused?'Resume orb animation':'Pause orb animation'
    ui.orb.setAttribute('aria-label',ui.orb.title)
  }
  ui.stop.onclick=stop
  function release(){
    stop()
    if(session){session.destroy();session=null}
    consent=false
    controls()
  }
  function intro() {
    const ai=route==='ai'
    ui.badge.textContent=ai?'AI Hub / Defensive study':'Sentinel / Security help'
    ui.welcome.textContent=tell(ai?'What do you want to learn?':'What would you like to protect?', ai?'आप क्या सीखना चाहते हैं?':'आप क्या सुरक्षित रखना चाहते हैं?',ai?'Aaj kya seekhna hai?':'Kya secure karna hai?')
    ui.help.textContent=tell('Choose a guide or ask a question. Topic matching finds a written answer and an official reference. Try “Open Atlas” to find a tool.','कोई विषय चुनें या सवाल पूछें। विषय से मिलती जानकारी और आधिकारिक संदर्भ मिलेंगे। टूल के लिए “Atlas खोलो” लिखें।','Topic chuno ya sawaal poocho. Matching guide ke saath official reference milega. Tool dhoondhne ke liye “Atlas kholo” likho.')
    ui.ask.placeholder=tell('How do I spot phishing?','फ़िशिंग कैसे पहचानें?','Phishing kaise pehchane?')
    ui.chips.replaceChildren()
    for(const i of (ai?[24,30,12]:[15,17,0,4])){
      const chip=element('button',topics[i].name)
      chip.onclick=()=>ask(topics[i].name,topics[i])
      ui.chips.append(chip)
    }
  }
  function changeRoute(name){
    if(route!==name)ui.speech.open=false
    release()
    route=name
    if(!['sentinel','ai'].includes(name))return
    intro()
    checkModel()
  }
  window.addEventListener('cyvora:module',e=>changeRoute(e.detail))
  window.addEventListener('pagehide',release)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  ui.lang.onchange=()=>{speechStop();intro();setVoices();say('')}
  topics.forEach((topic,i)=>ui.topic.add(new Option(topic.name,String(i))))
  ui.topic.onchange=()=>{
    const topic=topics[ui.topic.value]
    ui.topic.selectedIndex=0
    if(topic)ask(topic.name,topic)
  }

  // Speech input starts exclusively through an explicit privacy-panel click.
  if(!Recognition||!window.isSecureContext){
    ui.micNote.textContent='Dictation is unavailable in this browser. Try a browser with speech recognition on HTTPS, or type instead.'
    ui.mic.hidden=ui.dictate.hidden=true
  }
  ui.dictate.onclick=()=>{
    if(rec){rec.stop();return}
    ui.speech.open=true
    ui.micNote.scrollIntoView({block:'center'})
    ui.mic.focus({preventScroll:true})
  }
  ui.mic.onclick=()=>{
    if(rec){rec.stop();return}
    if(task)return
    speechStop()
    try{
      const r=new Recognition()
      r.interimResults=true;r.continuous=false;r.lang=languages[ui.lang.selectedIndex]
      let error='',heard=false
      r.onresult=event=>{
        if(rec!==r)return
        const result=event.results[event.resultIndex]
        ui.ask.value=result[0].transcript.slice(0,300)
        heard=true
        say(result.isFinal?'Review the text before sending.':'Transcribing…')
      }
      r.onerror=e=>{
        if(rec!==r)return
        error=e.error==='not-allowed'?'Microphone blocked. Review site permissions or type instead.':
          e.error==='no-speech'?'No speech detected. Try again or type instead.':'Dictation failed. Check your microphone, browser language support and connection.'
        say(error)
      }
      r.onend=()=>{
        if(rec!==r)return
        rec=null;controls()
        say(error||(heard?'Review the text before sending.':'No words captured. Try again or type.'))
        ui.ask.focus()
      }
      rec=r;r.start();controls();say('Listening. Say one short question.')
    }catch{rec=null;controls();say('Microphone unavailable. Type your question instead.')}
  }
  function setVoices(){
    if(!synth)return
    const selected=ui.voice.value
    ui.voice.length=1
    for(const v of synth.getVoices()){
      if(/^(en|hi)(-|$)/i.test(v.lang))ui.voice.add(new Option(v.name+' · '+v.lang+(v.localService?' · local':' · remote'),v.voiceURI))
    }
    ui.voice.value=selected
    if(ui.voice.selectedIndex<0)ui.voice.selectedIndex=0
  }
  if(synth&&window.SpeechSynthesisUtterance){
    setVoices();synth.addEventListener('voiceschanged',setVoices)
  }else{
    ui.voiceNote.textContent='Read aloud is unavailable in this browser.'
    ui.voicePrefs.hidden=true
  }
  function speak(turn){
    if(rec||task)return
    speechStop()
    try{
      const msg=new SpeechSynthesisUtterance(turn.answer)
      msg.lang=languages[turn.lang]
      msg.voice=synth.getVoices().find(v=>v.voiceURI===ui.voice.value)||null
      msg.rate=Number(ui.speed.value);msg.volume=Number(ui.volume.value)
      const end=error=>{
        if(reading!==msg)return
        reading=null;controls();say(error?'This voice was unavailable. Choose another under Voice & privacy.':'')
      }
      msg.onend=()=>end(false);msg.onerror=()=>end(true)
      reading=msg;controls();synth.speak(msg)
    }catch{reading=null;controls();say('Read aloud is unavailable.')}
  }

  // No provider keys and no raw user text in model prompts. Only a preset
  // defensive card is summarized. Downloads require two explicit clicks.
  async function checkModel(){
    ui.model.hidden=true;consent=false
    let state
    try{state=await LM?.availability?.()}catch{}
    if(session||task)return
    if(!['available','downloadable','downloading'].includes(state)){
      ui.availability.textContent='Written guides are available. This browser has no compatible on-device AI.'
      return
    }
    ui.model.hidden=false
    ui.model.textContent=state==='available'?'Enable local AI':'Set up local AI'
    ui.availability.textContent='Optional English summaries run on this device. '+(state==='available'?'The browser model is available.':'Your browser may need a large model download.')
  }
  ui.model.onclick=async()=>{
    if(session){release();checkModel();return}
    if(!consent){
      consent=true
      ui.model.textContent='Allow setup & enable'
      ui.availability.textContent='Setup may download several GB and use local storage. Only prepared English guide text goes to the model. To decline, keep using the guide.'
      return
    }
    const controller=new AbortController()
    const job=task={controller,label:'Setting up'}
    controls()
    const timeout=setTimeout(()=>controller.abort(),300000)
    try{
      const ready=await LM.create({
        signal:controller.signal,
        monitor(m){m.addEventListener('downloadprogress',e=>{
          if(task===job)ui.availability.textContent='Model setup · '+Math.round(e.loaded*100)+'%'
        })}
      })
      if(task!==job||controller.signal.aborted){ready.destroy();return}
      session=ready
      ui.model.textContent='Use written guides only'
      ui.availability.textContent='English answers include an on-device summary. Hindi and Hinglish use the written guides.'
      say('On-device model enabled.')
    }catch{
      if(task===job)say('Could not set up the model. Written guides still work.')
    }finally{
      clearTimeout(timeout)
      if(task===job){task=null;controls();if(!session)checkModel()}
    }
  }
  function scroll(){ui.log.scrollTop=ui.log.scrollHeight}
  function confirmClear(){
    if(!clearTimer){
      ui.clear.textContent='Confirm clear'
      clearTimer=setTimeout(()=>{ui.clear.textContent='Clear';clearTimer=null},4000)
      return
    }
    clearTimeout(clearTimer);clearTimer=null;ui.clear.textContent='Clear'
    release()
    for(const t of turns)t.node.remove()
    turns.length=0;ui.ask.value='';ui.intro.hidden=false;controls();checkModel()
    say('Chat cleared.');ui.ask.focus()
  }
  ui.clear.onclick=confirmClear
  ui.export.onclick=()=>{
    const body=turns.map(t=>[t.query,t.answer,t.ref?.join(' · '),t.link?'#'+t.link:''].filter(Boolean).join('\n')).join('\n\n')
    const url=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}))
    const a=document.createElement('a')
    a.href=url;a.download='cyvora-guide.txt';a.click()
    setTimeout(()=>URL.revokeObjectURL(url),2000)
  }
  function actions(t){
    const row=element('div','','sg-actions')
    function action(label,fn){
      const b=element('button',label);b.onclick=fn;row.append(b)
    }
    if(t.link){
      const a=element('a','Open '+routes[t.link]+' →')
      a.href='#'+t.link
      row.append(a)
    }
    if(t.ref){
      const a=element('a',t.ref[0]+' ↗')
      a.href=t.ref[1];a.target='_blank';a.rel='noopener noreferrer'
      row.append(a)
    }
    action('Copy',async()=>{
      try{await navigator.clipboard.writeText(t.answer+(t.ref?'\n'+t.ref[1]:''));say('Answer copied.')}
      catch{say('Copy unavailable. Select the text to copy manually.')}
    })
    action('Retry',()=>ask(t.query,t.topic))
    if(!ui.voicePrefs.hidden)action('Read aloud',()=>{
      if(!ui.speech.open&&!synth.getVoices().find(v=>v.voiceURI===ui.voice.value&&v.localService)){
        ui.speech.open=true;ui.voiceNote.scrollIntoView({block:'center'})
        ui.voiceNote.textContent='Your browser’s speech service may send the answer text for processing. Choose Read aloud again if you agree.'
        say('Read the voice privacy note, then choose Read aloud again.')
        return
      }
      speak(t)
    })
    t.node.append(row)
  }
  async function summarize(t,output){
    const controller=new AbortController()
    const job=task={controller,label:'Summarizing'}
    const timeout=setTimeout(()=>controller.abort(),30000)
    controls()
    let summary=''
    try{
      const prompt='Give one plain English takeaway from the following defensive security guide. Maximum 35 words. Use only this material. No links, code or commands. Guide: '+t.answer
      const stream=session.promptStreaming?session.promptStreaming(prompt,{signal:controller.signal}):[await session.prompt(prompt,{signal:controller.signal})]
      for await(const part of stream){
        if(controller.signal.aborted||task!==job)break
        summary+=part
        if(summary.length>700)throw Error()
        output.textContent=t.answer+'\n\nOn-device summary · verify before use\n'+summary
        scroll()
      }
      if(!controller.signal.aborted&&summary.trim()&&task===job)t.answer=output.textContent
    }catch{
      if(task===job)say('Summary unavailable. Showing the original guide.')
    }finally{
      output.textContent=t.answer
      clearTimeout(timeout)
      if(task===job){task=null;controls()}
    }
  }
  async function ask(query, preset){
    if(task||rec||!query.trim())return
    query=query.trim()
    speechStop()
    say('')
    if(/(?:[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?<![\w-])\d{6,}\b|(?:password|token|secret|api[_ -]?key)\s*[:=]|\b(?:sk-|ghp_)[a-z0-9_-]{8,})/i.test(query)){
      ui.ask.value='';say('Possible private data removed. Ask in general terms.');return
    }
    ui.ask.value=''
    ui.intro.hidden=true
    const link=preset?null:routeFor(query)
    const topic=link?null:preset||matchTopic(query,turns.at(-1)?.topic)
    const lang=ui.lang.selectedIndex
    const answer=link?tell('Choose the link below to open ','नीचे दिए लिंक से खोलें — ','Neeche diye link se kholo — ')+routes[link]+'.':
      topic?.answers[lang]||tell('I couldn’t match that to a security guide. Browse the topics or type “Open Academy” to explore the lessons.','इस सवाल के लिए कोई विषय नहीं मिला। सूची देखें या “Academy खोलो” लिखें।','Matching guide nahi mili. Topics dekho ya “Academy kholo” likho.')
    const node=element('article','')
    const output=element('p',answer)
    output.lang=lang===1?'hi':lang===2?'hi-Latn':'en'
    const t={node,query,topic,lang,answer,ref:topic?.ref,link:link||topic?.route||'academy'}
    node.append(element('div',query,'sg-q'),element('div',topic?'Guide / '+topic.name:'Guide / Navigator','sg-tag'),output)
    ui.log.append(node)
    turns.push(t)
    if(turns.length>20)turns.shift().node.remove()
    controls();scroll()
    if(topic&&session&&lang===0)await summarize(t,output)
    actions(t);scroll()
  }
  root.querySelector('.sg-form').onsubmit=e=>{e.preventDefault();ask(ui.ask.value)}
  changeRoute(initial)
}
