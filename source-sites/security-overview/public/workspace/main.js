import {paintIcons,icon} from './icons.js';
import {categories,projects,profile,historySnapshot} from './data.js';
import {initUniverse} from './universe.js';
import {mountLens} from './portal.js';
import {initLab} from './lab.js';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement,motion=matchMedia('(prefers-reduced-motion: reduce)');
let immersive=!motion.matches,enabled=false,sound;
try{immersive=!motion.matches&&localStorage.getItem('agMode')!=='off'}catch{}
const dialog=$('#modal'),terminal=$('#terminal'),nav=$('#navigation'),bar=$('#bar');
const links=all('.mainnav a'),screens=links.map(a=>$(a.hash)),log=$('#history');
const external=' target="_blank" rel="noopener noreferrer"';
function localSound(){
  if(!enabled)return;
  try{
    sound??=new AudioContext();
    if(sound.state==='suspended')sound.resume();
    const buffer=sound.createBuffer(1,Math.floor(.044*sound.sampleRate),sound.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let j=0;j<samples.length;j++)samples[j]=(Math.random()*2-1)*.084*Math.exp(-j/(sound.sampleRate*.006));
    const source=sound.createBufferSource(),filter=sound.createBiquadFilter();
    source.buffer=buffer;filter.type='lowpass';filter.frequency.value=3400;
    source.connect(filter).connect(sound.destination);source.start()
  }catch{enabled=false}
}
document.addEventListener('click',e=>{if(e.target.closest('a,button'))localSound()});
$('#sound').onclick=()=>{
  enabled=!enabled;$('#sound').innerHTML=icon(enabled?'audio':'mute')+'<span>Sound '+(enabled?'on':'off')+'</span>';
  $('#sound').setAttribute('aria-pressed',enabled);$('#sound').setAttribute('aria-label',enabled?'Mute sound':'Enable sound')
};
let introTimer;
function finishIntro(){
  clearTimeout(introTimer);root.classList.remove('greeting');$('#intro').setAttribute('aria-hidden','true');
  try{sessionStorage.setItem('agIntro','1')}catch{}
}
function intro(){
  $('#intro').setAttribute('aria-hidden','false');root.classList.add('greeting');
  introTimer=setTimeout(finishIntro,2100)
}
if(root.classList.contains('greeting')&&immersive)intro();else finishIntro();
$('#skip').onclick=finishIntro;
$('#replay').onclick=()=>{window.scrollTo({top:0,behavior:'instant'});intro()};
function menu(open){
  bar.classList.toggle('expanded',open);
  $('#menu').setAttribute('aria-expanded',open);$('#menu').setAttribute('aria-label',open?'Close navigation':'Open navigation');
  $('#menu').innerHTML=icon(open?'x':'menu')
}
$('#menu').onclick=()=>menu(!bar.classList.contains('expanded'));
document.addEventListener('click',e=>{if(!e.composedPath().includes($('#menu'))&&bar.classList.contains('expanded'))menu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){menu(false);finishIntro()}
  if(e.key==='Tab'&&root.classList.contains('greeting'))finishIntro();
  if(e.key==='\x60'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!['INPUT','TEXTAREA'].includes(e.target.tagName)&&!dialog.open&&!terminal.open){e.preventDefault();openTerminal()}
});
function showPanel(title,html){
  $('#modaltitle').innerHTML=title;$('#modal-body').innerHTML=html;
  if(!dialog.open)dialog.showModal();
  $('#modal-body').scrollTop=0
}
for(const d of [dialog,terminal]){
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    const b=d.getBoundingClientRect();
    if((e.target===d&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))||e.target.closest('a'))d.close()
  })
}
function paintSkills(i){
  const cat=categories[i];
  all('[data-skill]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.skill)===i));
  $('#skill-list').style.setProperty('--hue',cat.color);
  $('#skill-list').innerHTML='<h3>'+cat.subtitle+'</h3>'+cat.skills.map(([name,desc])=>'<div class="skill"><b>'+icon(cat.icon)+name+'</b><p>'+desc+'</p></div>').join('')
}
function openOrbit(i){
  const cat=categories[i];paintSkills(i);
  showPanel(icon('orbit')+' Skill orbit', '<div class="detail" style="--hue:'+cat.color+'"><div class="detail-icon">'+icon(cat.icon)+'</div><h2>'+cat.name+'</h2><p>'+cat.subtitle+'</p><div class="skillrows">'+cat.skills.map(([name,desc])=>'<div><h3>'+name+'</h3><p>'+desc+'</p></div>').join('')+'</div><div class="actions"><a class="btn primary" href="#skills">All skills</a><a class="btn" href="#showcase">Try the lab</a></div></div>')
}
categories.forEach((cat,i)=>{
  const hue=' style="--hue:'+cat.color+'" ';
  $('#satellites').insertAdjacentHTML('beforeend','<button data-orbit="'+i+'" data-label="'+cat.name+'" aria-label="Skill orbit · '+cat.name+'" '+hue+'>'+icon(cat.icon)+'</button>');
  $('#orbit-keys').insertAdjacentHTML('beforeend','<button data-orbit="'+i+'" '+hue+'>'+cat.name+'</button>');
  $('#skill-select').insertAdjacentHTML('beforeend','<button data-skill="'+i+'" '+hue+'>'+icon(cat.icon)+cat.name+'</button>')
});
all('[data-orbit]').forEach(b=>b.onclick=()=>openOrbit(+b.dataset.orbit));
all('[data-skill]').forEach(b=>b.onclick=()=>paintSkills(+b.dataset.skill));
paintSkills(0);
function tags(p){return '<div class="tags">'+p.tech.map(t=>'<span>'+t+'</span>').join('')+'</div>'}
function projectLink(p){return p.repo?'<a class="btn small" href="'+profile+'/'+p.repo+'"'+external+'>'+icon('github')+'GitHub</a>'+(p.demo?'<a class="btn small" href="'+p.demo+'"'+external+'>Live demo '+icon('arrow')+'</a>':''):'<a class="btn small" href="'+p.link+'">'+icon('orbit')+p.cta+'</a>'}
projects.forEach((p,i)=>{
  const el=document.createElement('article');el.className='panel project';el.style.setProperty('--hue',p.color);
  el.innerHTML='<div class="cardtop"><div class="detail-icon">'+icon(p.icon)+'</div><span class="kicker">'+p.cat+'</span></div><h3>'+p.name+'</h3><p>'+p.desc+'</p>'+tags(p)+'<div class="actions"><button class="btn small" aria-label="Details for '+p.name+'">Details</button>'+projectLink(p)+'</div>';
  el.onclick=e=>{if(e.target.closest('a'))return;showPanel(icon(p.icon)+' '+p.status,'<div class="detail" style="--hue:'+p.color+'"><div class="kicker">'+p.cat+'</div><h2>'+p.name+'</h2>'+tags(p)+'<p>'+p.story+'</p><p>'+p.focus+'</p><div class="actions">'+projectLink(p)+'<a href="#contact" class="btn primary small">Contact me</a></div></div>')};
  $('#project-grid').append(el)
});
Object.entries(historySnapshot).forEach(([repo,commits],idx)=>{
  const item=document.createElement('details');item.open=idx===0;
  const url=profile+'/'+repo;
  item.innerHTML='<summary>'+icon('branch')+repo+'<span>'+commits.length+' commits</span></summary><ol>'+commits.map(([date,id,title])=>'<li><a href="'+url+'/commit/'+id+'"'+external+'><span>'+date.slice(8)+' Dec · '+id.slice(0,7)+'</span>'+title+'</a></li>').join('')+'</ol><a class="repo-link" href="'+url+'"'+external+'>View repository</a>';
  $('#repos').append(item)
});
$('#repos').insertAdjacentHTML('afterend','<small>Commit history captured on 18 December 2026.</small>');
// Each ridge is a separate arc with a unique opening and curvature.
for(let i=0;i<10;i++){
  let r=13+7*i,high=96-r*1.05,left=100-r,right=100+r;
  let path='M '+(left-1)+' '+(123+30*Math.sin(.38*i))+' Q '+left+' 110 '+left+' 96 C '+left+' '+(high+r*.42)+' '+(100-r*.58)+' '+high+' 100 '+high+' S '+right+' '+(high+r*.46)+' '+right+' 96 Q '+right+' 120 '+(right+6)+' '+(144+18*Math.cos(.4*i));
  $('#ridges').insertAdjacentHTML('beforeend','<path d="'+path+'" stroke-dasharray="'+(i%3===0?'58 9 150 0':'300 7 77 0')+'"/>')
}
$('#ridges').insertAdjacentHTML('beforeend','<path d="M100 98q-2 67-14 84m13-51q6 42 13 50m-18-30-15 29m33-52q1 24 13 47m-45-28-16 27m54-42q3 21 18 35m-14-51q8 22 27 43m-79-20-15 27"/>');
paintIcons();
let scrollFrame=0,selected=0;
const universe=initUniverse(),portal=mountLens();
function setMode(on){
  immersive=on;root.classList.toggle('calm',!on);$('#mode').setAttribute('aria-checked',on);
  $('#mode span').textContent=on?'Immersive':'Professional';
  $('#mode').title=on?'Switch to professional mode':'Switch to immersive mode';
  portal(immersive);universe.motion(immersive);universe.scroll(scrollY);
  if(selected>0)screens[selected].scrollIntoView({behavior:'instant'});
}
setMode(immersive);
$('#mode').onclick=()=>{setMode(!immersive);try{localStorage.setItem('agMode',immersive?'on':'off')}catch{}};
motion.addEventListener('change',e=>setMode(!e.matches));
const observer=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){e.target.classList.add('in');observer.unobserve(e.target)}
},{threshold:.045});
all('.screen .wrap').forEach(el=>{observer.observe(el)});

function onScroll(){
  scrollFrame=0;
  const y=window.scrollY;
  bar.classList.toggle('scrolled',y>10);
  const i=screens.reduce((last,el,idx)=>el.getBoundingClientRect().top<=innerHeight*.39?idx:last,0);
  if(i!==selected){
    links[selected].removeAttribute('aria-current');links[i].setAttribute('aria-current','location');selected=i
  }
  const max=root.scrollHeight-innerHeight;
  $('#progress').style.transform='scaleX('+Math.min(1,y/Math.max(1,max))+')';
  universe.scroll(y)
}
window.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(onScroll)},{passive:true});
window.addEventListener('resize',onScroll);onScroll();
$('#gateway').onclick=()=>{
  if(immersive){root.classList.add('warping');setTimeout(()=>root.classList.remove('warping'),1100)}
  location.hash='home';window.scrollTo({top:0,behavior:immersive?'smooth':'instant'})
};
$('#copy-profile').onclick=async()=>{
  try{await navigator.clipboard.writeText(profile);$('#copy-profile span').textContent='Copied';setTimeout(()=>$('#copy-profile span').textContent='Copy GitHub link',2000)}
  catch{$('.copyinfo').textContent=profile}
};
function say(txt,cls){
  const p=document.createElement('p');p.className=cls||'';p.textContent=txt;log.append(p);
  while(log.children.length>100)log.firstElementChild.remove();log.scrollTop=log.scrollHeight
}
function openTerminal(cmd){
  if(!log.childElementCount){
    say('ANUJ GOYAL  /  PORTFOLIO TERMINAL','response');
    say('Type "help" for commands. Try "sudo hire-anuj" for a surprise.\n')
  }
  if(!terminal.open)terminal.showModal();
  if(cmd)run(cmd);$('#cmd').focus()
}
const previous=[];let pos=0;
function run(raw){
  const cmd=raw.trim().toLowerCase();if(!cmd)return;
  previous.push(raw);pos=previous.length;
  say('anuj@portfolio:~$ '+raw,'response');
  const info={
    'help':'whoami    about    skills    projects    github    linkedin    journey\nhobbies   contact  lab       clear       exit\n\nJump to a section with “open projects”, “open live” or “open skills”.',
    'whoami':'Anuj Goyal · B.Tech CSE, first year · IITM College of Engineering, Janakpuri · New Delhi, India\nWeb development, AI tools and cybersecurity.',
    'about':'I build student tools and explore how to protect the data they use.',
    'skills':categories.map(c=>c.name+' · '+c.skills.map(a=>a[0]).join(', ')).join('\n'),
    'projects':projects.map(p=>p.name+' · '+p.desc).join('\n'),
    'linkedin':'https://www.linkedin.com/in/anuj-goyal-458a61434/','github':profile,'contact':'LinkedIn · https://www.linkedin.com/in/anuj-goyal-458a61434/\nGitHub · '+profile+'\nType “open contact” for project feedback.',
    'journey':'School (PCM)  /  B.Tech CSE  /  GradLaunch AI  /  NEXUS 3D  /  CYVORA',
    'hobbies':'Football. Type “open hobbies” to take a shot.',
    'lab':'Try SHA-256, inbox safety and permissions. Type “open live”.',
    'sudo hire-anuj':'Access granted!\nYou found the hidden command. Let’s build something together.\n'+profile
  };
  if(cmd==='clear'){log.replaceChildren();return}
  if(cmd==='exit'){terminal.close();return}
  if(cmd.startsWith('open ')){
    const section=cmd.slice(5).trim();const link=links.find(a=>a.textContent.toLowerCase()===section);
    if(link){terminal.close();link.click();return}
  }
  say(Object.hasOwn(info,cmd)?info[cmd]:'Unknown command. Type “help” to see the list.')
}
all('[data-terminal]').forEach(b=>b.onclick=()=>openTerminal());
all('[data-command]').forEach(b=>b.onclick=()=>openTerminal(b.dataset.command));
$('#prompt').onsubmit=e=>{e.preventDefault();const v=$('#cmd').value;$('#cmd').value='';run(v)};
$('#cmd').onkeydown=e=>{
  if(!['ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();pos=Math.min(previous.length,Math.max(0,pos+(e.key==='ArrowUp'?-1:1)));e.target.value=previous[pos]||''
};
all('.quick button').forEach(btn=>btn.onclick=()=>{run(btn.textContent);$('#cmd').focus()});
let x=50,y=50,goals=0,busy=false,goalTimeout;
function moveBall(nx,ny){
  if(busy)return;
  x=Math.max(5,Math.min(97,nx));y=Math.max(7,Math.min(93,ny));
  $('#ball').style.left=x+'%';$('#ball').style.top=y+'%';
  $('#ball').style.transform='translate(-50%,-50%) rotate('+(x+y)*13+'deg)';
  if(x>=94&&Math.abs(y-50)<10){
    busy=true;
    goalTimeout=setTimeout(()=>{$('#goal-message').textContent='GOAL!';$('#goals').textContent='Goals · '+(++goals);
    localSound();goalTimeout=setTimeout(()=>{busy=false;$('#goal-message').textContent='';moveBall(50,50)},930)},330)
  }
}
$('#pitch').onclick=e=>{const r=$('#pitch').getBoundingClientRect();moveBall(100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height)};
$('#pitch').onkeydown=e=>{
  const v={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
  if(v){e.preventDefault();moveBall(x+v[0],y+v[1])}
};
$('#resetball').onclick=()=>{busy=false;clearTimeout(goalTimeout);$('#goal-message').textContent='';moveBall(50,50)};
initLab();
for(const card of all('#project-grid .project')){
  card.onpointermove=e=>{
    const r=card.getBoundingClientRect();
    card.style.setProperty('--mx',(e.clientX-r.left)+'px');
    card.style.setProperty('--my',(e.clientY-r.top)+'px');
  }
}
