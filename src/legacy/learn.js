import { lessons, scenarios, tracks, levels, checklists } from './learn-data.js'

const key = 'cyvora.learn.v1'
const tabs = {academy:'Academy',arena:'Arena',awareness:'Awareness'}
function today(){
  const now=new Date()
  return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)
}
function readProgress(){
  let data={}
  try{data=JSON.parse(localStorage.getItem(key))||{}}catch{}
  const valid=(items,field)=>items.filter(i=>Array.isArray(data[field])&&data[field].includes(i.id)).map(i=>i.id)
  return {
    lessons:valid(lessons,'lessons'), scenarios:valid(scenarios,'scenarios'), review:valid(lessons,'review'),
    days:Array.isArray(data.days)?data.days.filter(Number.isSafeInteger):[],
    track:[0,1,2].includes(data.track)?data.track:-1
  }
}
function summary(state){
  const days=new Set(state.days)
  let day=today(), streak=0
  if(!days.has(day))day--
  while(days.has(day--))streak++
  return {lessons:state.lessons.length,totalLessons:lessons.length,
    scenarios:state.scenarios.length,totalScenarios:scenarios.length,streak}
}
export function getProgress(){return summary(readProgress())}

export function mount(root, initial='academy'){
  const state=readProgress()
  const host=document.createElement('div')
  host.className='cvlearn'
  root.replaceChildren(host)
  let tab=initial, current=null, search='', timed=false, timer, start, volatile=false, hinted=false
  let deck=[], card=0
  const $=selector=>host.querySelector(selector)
  const announce=()=>window.dispatchEvent(new CustomEvent('cyvora:progress',{detail:summary(state)}))
  function save(){
    try{localStorage.setItem(key,JSON.stringify(state)); volatile=false}catch{volatile=true}
    if($('.cl-note'))$('.cl-note').textContent=note()
    announce()
  }
  const note=()=>volatile?'Progress is temporary because browser storage is unavailable.':'Progress and preferred path are saved in this browser.'
  const inPath=l=>state.track===-1||l.track===state.track
  const passed=l=>state.lessons.includes(l.id)
  const completed=s=>state.scenarios.includes(s.id)
  const action=(id,label,cls='')=>`<button type="button" class="cl-action ${cls}" data-cl="${id}">${label}</button>`
  const heading=(eyebrow,title,more='')=>`<div class="cl-label">${eyebrow}</div><h3 class="cl-title" tabindex="-1">${title}</h3>${more}`
  function focus(element){
    if(!element)return
    element.focus({preventScroll:true})
    const b=element.getBoundingClientRect()
    if(b.top<110||b.bottom>window.innerHeight-20)element.scrollIntoView({block:'center',behavior:'instant'})
  }
  function render(content, autofocus=true){
    clearInterval(timer)
    host.innerHTML=`<nav aria-label="Learning modules">${Object.entries(tabs).map(([id,label])=>
      `<a href="#${id}" ${tab===id?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
      <div class="cl-body">${content}</div><p class="cl-note">${note()}</p>
      <div class="cl-reset">${action('reset','Reset learning progress')}</div>`
    if(autofocus)focus($('.cl-title'))
  }
  function banner(count,total,caption,subtitle,buttons){
    return `<div class="cl-banner"><div class="cl-ring" style="--arc:${count*360/total}deg" aria-hidden="true">
      <strong>${count}<small>/${total}</small></strong></div><div>
      ${heading(`${count} of ${total} ${caption}`,subtitle)}
      <div class="cl-row">${buttons}</div></div></div>`
  }
  function entry(l,simulation){
    const done=simulation?completed(l):passed(l)
    const info=simulation?l.role:l.flow[0]
    return `<button type="button" class="cl-entry" data-cl="${simulation?'drill':'read'}:${l.id}">
      <span class="cl-label">${done?'✓ Passed':info}</span><strong>${l.title}</strong>
      <span class="cl-go" aria-hidden="true">↗</span></button>`
  }
  function catalog(){
    const query=search.toLowerCase().trim().split(/\s+/)
    const filtered=lessons.filter(l=>inPath(l)&&query.every(term=>
      [l.id,l.title,l.concept,l.action,l.example,tracks[l.track],levels[l.track]].join(' ').toLowerCase().includes(term)))
    $('.cl-results').textContent=filtered.length+' matching lesson'+(filtered.length===1?'':'s')
    $('.cl-list').innerHTML=tracks.map((name,i)=>{
      const items=filtered.filter(l=>l.track===i)
      return items.length?`<h4>${name} <small>${levels[i]}</small></h4>
        <div class="cl-grid">${items.map(l=>entry(l,false)).join('')}</div>`:''
    }).join('') || `<p>Try a different keyword or path.</p>${action('clear','Show all lessons')}`
  }
  function academy(auto=true){
    tab='academy'; current=null
    const path=lessons.filter(inPath)
    const next=path.find(l=>state.review.includes(l.id))||path.find(l=>!passed(l))
    const badges=tracks.filter((_,i)=>lessons.filter(l=>l.track===i).every(passed))
    const day=summary(state).streak
    render(banner(path.filter(passed).length,path.length,'lessons passed · '+day+' day streak',
      next?next.title:'Path complete',
      (next?action('read:'+next.id,passed(next)?'Review lesson':'Continue learning','cl-primary'):'')+
      action('cards','Flashcards')+(state.review.length?action('revise','Revise missed · '+state.review.length):''))+
      (badges.length?`<p class="cl-badge">CYVORA learning badges · ${badges.join(' / ')}</p>`:'')+
      `<div class="cl-filters"><input type="search" placeholder="Search lessons" aria-label="Search lessons">
      <select aria-label="Preferred learning path">${['All learning paths',...tracks].map((t,i)=>
        `<option value="${i-1}" ${i-1===state.track?'selected':''}>${t}</option>`).join('')}</select></div>
      <div role="status" class="cl-results"></div><div class="cl-list"></div>`,auto)
    $('input').value=search
    catalog()
  }
  function arena(auto=true){
    tab='arena'; current=null
    const daily=scenarios[today()%scenarios.length]
    render(banner(state.scenarios.length,scenarios.length,'cases solved · daily challenge',daily.title,
      action('drill:'+daily.id,'Play daily case','cl-primary')+action('timer','Timer '+(timed?'on':'off')))+
      `<p>All cases and records are fictional. Each correct decision solves one case. Try again as often as you like.</p>
      <p>Optional timer target is 60 seconds. Take more time whenever you need it.</p>`+
      levels.map((name,i)=>`<h4>${name}</h4><div class="cl-grid">${scenarios.filter(s=>s.level===i).map(s=>entry(s,true)).join('')}</div>`).join(''),auto)
    $('[data-cl="timer"]').setAttribute('aria-pressed',timed)
  }
  function awareness(auto=true){
    tab='awareness'; current=null
    render(heading('Everyday safety','What happened?')+
      '<p>Pick a situation for a short checklist. These check marks reset when you leave this view.</p>'+
      checklists.map(([id,title,steps],i)=>`<details ${!i?'open':''}><summary>${title}</summary>
        ${steps.map(step=>`<label><input type="checkbox"><span>${step}</span></label>`).join('')}
        ${action('read:'+id,'Related lesson ↗')}</details>`).join(''),auto)
  }
  function quiz(l,simulation){
    return `<div class="cl-quiz">${simulation?action('hint','Show hint')+
      '<p hidden class="cl-hint" role="status">'+l.hint+'</p>':''}
      <fieldset><legend>${l.question}</legend>
      ${l.choices.map((choice,i)=>action('answer:'+i,choice,'cl-choice')).join('')}</fieldset>
      <div class="cl-feedback" tabindex="-1" role="status"></div></div>`
  }
  function showItem(id,simulation){
    current=(simulation?scenarios:lessons).find(l=>l.id===id)
    const l=current
    if(!l)return home(tab,true)
    history.replaceState(null,'','#/security/academy?module='+tab+'&item='+encodeURIComponent(id))
    hinted=false
    const intro=action('back','← '+tabs[tab])
    if(simulation){
      render(`<article>${intro}${heading('Fictional case · '+l.role,l.title)}
       ${timed?'<span class="cl-clock" role="timer">0 s</span>':''}
       <p>${l.story}</p><pre>${l.evidence}</pre>${quiz(l,true)}</article>`)
      start=performance.now()
      if(timed)timer=setInterval(()=>{
        if(document.hidden)return
        const clock=$('.cl-clock')
        if(!clock)return clearInterval(timer)
        clock.textContent=Math.floor((performance.now()-start)/1000)+' s'
      },500)
    }else{
      render(`<article>${intro}${heading(tracks[l.track]+' · '+levels[l.track],l.title)}
        <p>${l.concept}</p>
        <ol class="cl-flow">${l.flow.map(step=>`<li>${step}</li>`).join('')}</ol>
        <h4>In practice</h4><p>${l.example}</p><p>${l.action}</p>
        <a class="cl-source" href="${l.source[1]}" rel="noopener noreferrer" target="_blank">${l.source[0]} ↗</a>
        ${quiz(l,false)}</article>`)
    }
  }
  function score(choice){
    const simulation=tab==='arena'
    const l=current
    if(!l||$('fieldset').disabled)return
    clearInterval(timer)
    $('fieldset').disabled=true
    $('button[data-cl="answer:'+choice+'"]').classList.add('cl-selected')
    const correct=l.answer===choice
    const progress=simulation?state.scenarios:state.lessons
    if(correct){
      if(!progress.includes(l.id))progress.push(l.id)
      if(!state.days.includes(today()))state.days.push(today())
      if(!simulation)state.review=state.review.filter(id=>id!==l.id)
    }else if(!state.review.includes(l.id))state.review.push(l.id)
    save()
    const group=simulation?scenarios:lessons.filter(inPath)
    const further=group.find(item=>!progress.includes(item.id))
    const prefix=simulation?'drill:':'read:'
    const elapsed=Math.round((performance.now()-start)/1000)
    const clock=simulation&&timed?' · '+elapsed+' s'+(elapsed<=60?' within target':' elapsed'):''
    const info=correct?(simulation?'Case solved':'Lesson passed'):'Review the decision'
    $('.cl-feedback').innerHTML=`<strong>${info}${clock}${hinted?' · hint used':''}</strong>
      <p>${correct?'':('Best answer — '+l.choices[l.answer]+'. ')}${l.reason}</p>
      <div class="cl-row">${correct&&further?action(prefix+further.id,simulation?'Next case':'Next lesson','cl-primary'):''}
      ${action(prefix+l.id,correct?'Replay':'Try again')}${action('back','Back to '+tabs[tab])}</div>`
    focus($('.cl-feedback'))
  }
  function flashcard(flip=false){
    const l=deck[card]
    render(`<article>${action('back','← Academy')}
      ${heading('Flashcard '+(card+1)+' / '+deck.length,l.recall)}
      ${flip?'<p>'+l.concept+'</p>':''}<div class="cl-row">
      ${action(flip?'turn':'flip',flip?'Hide answer':'Reveal answer','cl-primary')}
      ${action('read:'+l.id,'Open lesson')}${card+1<deck.length?action('next','Next card →'):action('back','Finish')}</div></article>`)
  }
  function home(id,auto=false){
    if(!Object.hasOwn(tabs,id))return clearInterval(timer)
    const target=new URLSearchParams(location.hash.split('?')[1]||'').get('item')
    const source=id==='academy'?lessons:id==='arena'?scenarios:[]
    if(target&&!auto&&source.some(l=>l.id===target)){
      tab=id;showItem(target,id==='arena');return
    }
    ;({academy,arena,awareness})[id](auto)
  }
  host.addEventListener('input',e=>{
    if(e.target.type==='search'){search=e.target.value;catalog()}
  })
  host.addEventListener('change',e=>{
    if(e.target.tagName==='SELECT'){
      state.track=Number(e.target.value);save();academy(false);focus($('select'))
    }
  })
  host.addEventListener('click',event=>{
    const b=event.target.closest('[data-cl]')
    if(!b){
      if(event.target.closest('nav a')?.hash==='#'+tab)home(tab,true)
      return
    }
    const [cmd,id]=b.dataset.cl.split(':')
    switch(cmd){
      case 'reset':
        $('.cl-reset').innerHTML='<p>Clear your preferred path, lessons, case scores and streak from this browser?</p><div class="cl-row">'+action('cancel','Cancel')+action('erase','Clear progress')+'</div>'
        focus($('[data-cl="cancel"]'))
        break
      case 'cancel':
        $('.cl-reset').innerHTML=action('reset','Reset learning progress')
        focus($('[data-cl="reset"]'))
        break
      case 'erase':
        Object.assign(state,{lessons:[],scenarios:[],review:[],days:[],track:-1})
        search=''
        try{localStorage.removeItem(key);volatile=false}catch{volatile=true}
        announce();home(tab,true)
        if(volatile)$('.cl-note').textContent='This session has reset. Browser storage could not be cleared.'
        break
      case 'back':history.replaceState(null,'','#/security/academy?module='+tab);home(tab,true);break
      case 'read':
      case 'drill':showItem(id,cmd==='drill');break
      case 'answer':score(Number(id));break
      case 'hint':
        hinted=true
        $('.cl-hint').hidden=!$('.cl-hint').hidden
        b.textContent=$('.cl-hint').hidden?'Show hint':'Hide hint'
        break
      case 'timer':timed=!timed;arena(false);focus($('[data-cl="timer"]'));break
      case 'clear':state.track=-1;search='';save();academy(false);focus($('input'));break
      case 'cards':
      case 'revise':
        deck=lessons.filter(l=>cmd==='cards'?inPath(l):state.review.includes(l.id))
        card=0;flashcard();break
      case 'next':card++;flashcard();break
      case 'flip':flashcard(true);break
      case 'turn':flashcard();break
    }
  })
  const onModule=e=>home(e.detail)
  window.addEventListener('cyvora:module',onModule)
  home(Object.hasOwn(tabs,initial)?initial:'academy')
  announce()
  return ()=>{clearInterval(timer);window.removeEventListener('cyvora:module',onModule);root.replaceChildren()}
}
