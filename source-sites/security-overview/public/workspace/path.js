import {lessons,scenarios} from './learn-data.js'
import {missions} from './missions.js'
import {architecture} from './architecture.js'
const key='cyvora.decisions.1'
function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{return {}}}
const saved=read(key),scores={}
for(const [id] of missions)if([0,1,2,3].includes(saved[id]))scores[id]=saved[id]
function save(){try{localStorage.setItem(key,JSON.stringify(scores));return true}catch{return false}}
const topics=['Everyday safety','Identity & privacy','App security','Cloud & updates','Response','Future systems']
const tool=['verify','shield','vault','intel','trace','sentinel']
export function mount(root,initial){
 root.classList.add('px')
 const $=s=>root.querySelector(s)
 const nav='<nav><a href="#path">Skill map</a><a href="#cases">Decision room</a><a href="#blueprint">App blueprint</a></nav>'
 let topic=0
 function map(recommend=true){
   const progress=read('cyvora.learn.v1')
   const has=(name,id)=>Array.isArray(progress[name])&&progress[name].includes(id)
   const cells=topics.map((name,i)=>{
     const list=lessons.slice(i*3,i*3+3)
     const tasks=list.flatMap(l=>[
       {id:l.id,label:l.title,kind:'academy',done:has('lessons',l.id)},
       ...scenarios.filter(s=>s.id===l.id).map(s=>({id:s.id,label:s.title,kind:'arena',done:has('scenarios',s.id)})),
       ...missions.filter(m=>m[0]===l.id).map(m=>({id:m[0],label:m[1],kind:'cases',done:scores[m[0]]===3}))
     ])
     const review=tasks.find(t=>t.kind==='academy'&&has('review',t.id))||tasks.find(t=>t.kind==='cases'&&scores[t.id]<3)
     const ratio=tasks.filter(t=>t.done).length/tasks.length
     return {name,tasks,ratio,review}
   })
   const next=cells.find(c=>c.review)||cells.reduce((a,b)=>a.ratio<=b.ratio?a:b)
   if(recommend)topic=cells.indexOf(next)
   const cell=cells[topic],action=cell.review||cell.tasks.find(t=>!t.done)||cell.tasks[new Date().getDate()%cell.tasks.length]
   const points=(i,r)=>[150+Math.sin(i*Math.PI/3)*r,150-Math.cos(i*Math.PI/3)*r].join(',')
   const poly=k=>cells.map((c,i)=>points(i,k||c.ratio*107)).join(' ')
   const link=t=>t.kind==='cases'?'#cases/'+t.id:'#'+t.kind+'/'+t.id
   root.innerHTML=nav+'<div class="px-split"><section class="px-box"><small>Learning progress · This browser</small><svg viewBox="0 0 300 300" role="img" aria-label="Completion by topic. Exact counts below.">'+[27,54,81,107].map(k=>'<polygon points="'+poly(k)+'"/>').join('')+'<polygon class="px-area" points="'+poly(0)+'"/>'+cells.map((c,i)=>'<text x="'+points(i,130).split(',')[0]+'" y="'+points(i,130).split(',')[1]+'">0'+(i+1)+'</text><circle cx="'+points(i,c.ratio*107).split(',')[0]+'" cy="'+points(i,c.ratio*107).split(',')[1]+'" r="4"/>').join('')+'</svg><div class="px-topics">'+cells.map((c,i)=>'<button aria-pressed="'+(topic===i)+'"><span>0'+(i+1)+' &nbsp; '+c.name+'</span><b>'+c.tasks.filter(t=>t.done).length+' / '+c.tasks.length+'</b></button>').join('')+'</div></section><section class="px-box"><small>'+ (cell.review?'Review a missed decision':cell.ratio===1?'Daily refresher':cell===next?'Suggested next step':'Selected track')+'</small><h2>'+action.label+'</h2><p>'+(cell.review?'A previous answer needs a second look. Revisit the reasoning, then try the case again.':cell.ratio===1?'You finished this track. Rehearse one of its decisions today.':cell===next?'This is your least-completed track. Start with the next unfinished activity.':'Follow this track in order, or pick any activity below.')+'</p><a class="px-primary" href="'+link(action)+'">Open activity →</a><h3>'+cell.name+'</h3><div class="px-list">'+cell.tasks.map(t=>'<a href="'+link(t)+'"><small>'+(t.done?'✓ ':'')+t.kind+'</small>'+t.label+' ↗</a>').join('')+'</div><a class="px-more" href="#'+tool[topic]+'">Explore '+tool[topic]+' ↗</a><button data-suggest>Suggest a track</button></section></div>'
   ;[...$('.px-topics').children].forEach((b,i)=>b.onclick=()=>{topic=i;map(false);$('.px-topics').children[i].focus({preventScroll:true});if(innerWidth<750) $('.px-box:last-child').scrollIntoView({block:'start'})})
   $('[data-suggest]').onclick=()=>map()
 }
 function cases(){
   root.innerHTML=nav+'<p>Six fictional incidents. Make three decisions in each, inspect the consequences and practise again. Only your latest score per case is kept in this browser.</p><div class="px-grid">'+missions.map(([id,title,intro])=>'<a href="#cases/'+id+'"><small>'+(scores[id]===undefined?'New case':scores[id]+' / 3 correct')+'</small><h3>'+title+'</h3><p>'+intro+'</p><b>Take the case →</b></a>').join('')+'</div><button data-clear>Reset case scores</button>'
   $('[data-clear]').onclick=()=>{if(confirm('Clear all six decision scores in this browser?')){for(const id in scores)delete scores[id];save();cases()}}
 }
 function play([id,title,intro,steps]){
   let round=0,results=[]
   function step(){
     const [q,a,b,outcomeA,outcomeB]=steps[round]
     const answer=[0,1,0,1,0,1][missions.findIndex(m=>m[0]===id)]^(round%2)
     root.innerHTML=nav+'<div class="px-box px-case"><small>Simulation · Decision '+(round+1)+' / 3</small><h2>'+title+'</h2><p>'+intro+'</p><h3>'+q+'</h3><div class="px-choices"><button>'+a+'</button><button>'+b+'</button></div><div role="status"></div></div>'
     const btns=[...$('.px-choices').children]
     btns.forEach((btn,i)=>btn.onclick=()=>{
       btns.forEach(b=>b.disabled=true)
       const ok=i===answer
       const outcome=i===0?outcomeA:outcomeB
       results.push({q,ok,why:outcome,correct:[a,b][answer]})
       btns[answer].classList.add('right')
       $('[role=status]').innerHTML='<p>'+(ok?'Good decision. ':'Review this step. ')+outcome+'</p><button class="px-primary">'+(round<2?'Next decision':'See debrief')+' →</button>'
       const next=$('.px-primary')
       next.onclick=()=>{round++;if(round<3)step();else finish()}
       next.focus({preventScroll:true})
     })
     btns[0].focus({preventScroll:true})
   }
   function finish(){
     scores[id]=results.filter(r=>r.ok).length
     const persisted=save()
     root.innerHTML=nav+'<div class="px-box px-case"><small>Debrief · '+(persisted?'Saved locally':'Session only')+'</small><h2>'+scores[id]+' / 3 decisions correct</h2>'+results.map(r=>'<h3>'+(r.ok?'✓ ':'↺ ')+r.q+'</h3><p>'+r.correct+'. '+r.why+'</p>').join('')+'<a class="px-primary" href="#academy/'+id+'">Study the principle →</a><button data-repeat>Retry case</button><a class="px-more" href="#path">My skill map ↗</a></div>'
     $('[data-repeat]').onclick=()=>play(missions.find(m=>m[0]===id))
   }
   step()
 }
 function route(id){
   if(id==='path')map()
   if(id==='blueprint'){root.innerHTML=nav+'<p>Try six design changes on a fictional résumé assistant. Select a stage and toggle its control to compare the data flow. No real data is processed.</p><div class="px-model"></div>';architecture($('.px-model'))}
   if(id==='cases'){const item=missions.find(m=>m[0]===location.hash.split('/')[1]);if(item)play(item);else cases()}
 }
 window.addEventListener('cyvora:module',e=>route(e.detail))
 route(initial)
}
