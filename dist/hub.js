import {accepted,confirmUse} from './consent.js';
import {routes} from './directory.js';
import {icon,paintIcons} from './icons.js';
import {getProgress} from './learn.js';
import {mount as measure} from './pulse.js';
import {renderRibbon} from './ribbon.js';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const byId=id=>routes.find(t=>t.id===id);
const prefsKey='cyvora.shell.v1';
let saved={};
try{saved=JSON.parse(localStorage.getItem(prefsKey))||{}}catch{}
const cleanList=v=>Array.isArray(v)?[...new Set(v.filter(byId))]:[];
let favourites=new Set(cleanList(saved.favourites)),recent=cleanList(saved.recent),group='All',current=null;
const defaults={accent:'mint','type-size':'100',motion:'auto'};
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const groups=['All','Learn','Protect','Monitor','Explore','Assist','Favourites','Recent'];
const panels=new Map(),loaded=new Map();
paintIcons();
const render=renderRibbon($('#ribbon'));
function apply(){
  const root=document.documentElement;
  root.style.fontSize=$('#type-size').value+'%';
  root.dataset.theme=$('#accent').value;
  const v=$('#motion').value;
  const quiet=v==='off'||(v==='auto'&&motion.matches);
  root.classList.toggle('calm',quiet);
  $('#art-motion').textContent=quiet?'▷ Animate':'Ⅱ Pause';
  render(!quiet&&!current);
}
function save(){
  const data={favourites:[...favourites],recent,remember:$('#remember').checked};
  for(const key in defaults)data[key]=$('#'+key).value;
  try{localStorage.setItem(prefsKey,JSON.stringify(data))}catch{}
}
function startPrefs(p){
  for(const key in defaults){
    const input=$('#'+key);
    input.value=p[key]||defaults[key];
    if(!input.value)input.value=defaults[key];
    input.onchange=()=>{save();apply()};
  }
  $('#remember').checked=p.remember!==false;
  apply()
}
startPrefs(saved);
motion.addEventListener('change',apply);
$('#art-motion').onclick=()=>{
  $('#motion').value=document.documentElement.classList.contains('calm')?'on':'off';save();apply()
};
$('#remember').onchange=()=>{if(!$('#remember').checked)recent=[];save();list()};
$('#reset-prefs').onclick=()=>{recent=[];startPrefs({});save();list();$('#prefs').close()};
function progress(p){
  $('#course-stat').textContent=p.lessons+' / '+p.totalLessons+' lessons complete';
  $('#drill-stat').textContent=p.scenarios+' / '+p.totalScenarios+' cases solved';
  const a=$('#continue');
  a.href=p.lessons>=p.totalLessons?'#arena':'#academy';
  a.innerHTML=(p.lessons>=p.totalLessons?'Try the Arena':p.lessons?'Continue learning':'Start learning')+' '+icon('arrow')
}
progress(getProgress());
window.addEventListener('cyvora:progress',e=>progress(e.detail));
function matches(t,q){
  const text=[t.name,t.group,t.desc,t.keywords].join(' ').toLowerCase();
  return q.trim().toLowerCase().split(/\s+/).every(w=>text.includes(w))
}
const star=t=>favourites.has(t.id);
function pinButton(b,t,large=false){
  b.setAttribute('aria-label',(star(t)?'Remove from favourites: ':'Add to favourites: ')+t.name);
  b.title=b.getAttribute('aria-label');
  b.setAttribute('aria-pressed',String(star(t)));
  b.innerHTML=icon('star')+(large?(star(t)?'Saved':'Save'):'');
  b.onclick=()=>{
    if(star(t))favourites.delete(t.id);else favourites.add(t.id);
    save();list();
    if(large)pinButton(b,t,true);
    else ($('#pin-'+t.id)||$('#categories button[aria-pressed=true]')).focus({preventScroll:true})
  }
}
for(const name of groups){
  const b=document.createElement('button');b.textContent=name;
  b.onclick=()=>{group=name;list()};
  $('#categories').append(b)
}
function list(){
  all('#categories button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===group)));
  const last=byId(recent[0]),lastLink=$('#last-tool');
  lastLink.textContent=last?'Reopen '+last.name+' ↗':'Check a suspicious link ↗';
  lastLink.href='#'+(last?.id||'verify');
  const items=(group==='Recent'?recent.map(byId):routes.filter(t=>group==='All'||t.group===group||group==='Favourites'&&star(t))).filter(t=>matches(t,$('#filter').value));
  const grid=$('#tool-grid');grid.replaceChildren();
  for(const t of items){
    const card=document.createElement('article');card.className='hub-card';card.dataset.group=t.group;
    card.innerHTML='<a href="#'+t.id+'"><div class="hub-emblem">'+icon(t.icon)+'</div><small>'+t.group+'</small><h3>'+t.name+icon('arrow')+'</h3><p>'+t.desc+'</p></a><button id="pin-'+t.id+'"></button>';
    pinButton(card.querySelector('button'),t);
    grid.append(card)
  }
  $('#nothing').hidden=items.length>0;
  $('#nothing').textContent=$('#filter').value?'No matching tools. Try another keyword or category.':group==='Recent'?'Open a tool to see it here. Recent tools can be turned on in preferences.':'Select a star on a tool to save it here.'
}
$('#filter').oninput=list;
function search(){
  const matchesEl=$('#matches');matchesEl.replaceChildren();
  for(const t of routes.filter(t=>matches(t,$('#find').value))){
    const a=document.createElement('a');a.href='#'+t.id;
    a.innerHTML=icon(t.icon)+t.name+'<small>'+t.group+'</small>';
    a.onclick=()=>$('#finder').close();
    matchesEl.append(a)
  }
  if(!matchesEl.childElementCount)matchesEl.textContent='No matches. Try a shorter phrase.'
}
$('#find').oninput=search;
$('#palette-open').onclick=()=>{$('#find').value='';search();$('#finder').showModal();$('#find').focus()};
$('#prefs-open').onclick=()=>$('#prefs').showModal();
for(const b of all('[data-dismiss]'))b.onclick=()=>b.closest('dialog').close();
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!$('dialog[open]')){
    e.preventDefault();$('#palette-open').click()
  }else if($('#finder').open){
    const a=[$('#find'),...all('#matches a')],i=a.indexOf(document.activeElement);
    if(e.key==='Enter'&&i===0){e.preventDefault();a[1]?.click()}
    if(i>=0&&['ArrowUp','ArrowDown'].includes(e.key)){
      e.preventDefault();a[(i+(e.key==='ArrowDown'?1:-1)+a.length)%a.length].focus()
    }
  }
});
$('.skip-link').onclick=e=>{e.preventDefault();$('#hub-content').focus()};
function panel(name){
  if(!panels.has(name)){
    const p=document.createElement('div');p.hidden=true;
    panels.set(name,p);$('#tool-area').append(p)
  }
  return panels.get(name)
}
const modules={library:()=>import('./library.js'),path:()=>import('./path.js'),visual:()=>import('./visual.js'),learn:()=>import('./learn.js'),intel:()=>import('./intel.js'),guide:()=>import('./guide.js'),protect:()=>import('./protect.js')};
const signal=id=>window.dispatchEvent(new CustomEvent('cyvora:module',{detail:id}));
let navigation=0;
async function route(){
  const generation=++navigation;
  current=byId(location.hash.slice(1).split('/')[0]);
  const id=current?.id||'directory';
  for(const d of all('dialog[open]'))d.close();
  if(current&&id!=='library'&&!accepted()){
    signal('directory');$('#inside').hidden=true;$('#directory-view').hidden=false;list()
    confirmUse(route);return
  }
  for(const a of all('.hub-top nav a')){
    if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
  }
  document.title=(current?current.name+' · ':'')+'CYVORA — Anuj Goyal';
  $('#hub-status').hidden=true;
  $('#directory-view').hidden=!!current;$('#inside').hidden=!current;
  for(const [name,p] of panels)p.hidden=name!==current?.module;
  apply();
  window.scrollTo({top:0,behavior:'instant'});
  if(current){
    $('#tool-title').textContent=current.name;
    $('#tool-path').textContent=current.group;
    pinButton($('#pin-current'),current,true);
    if($('#remember').checked){recent=[id,...recent.filter(key=>key!==id)].slice(0,8);save()}
    $('#tool-title').focus({preventScroll:true});
  }else{list();if(generation>1)$('#hub-content').focus({preventScroll:true})}
  signal(id);
  if(!current)return;
  const m=current.module;
  if(m==='pulse')return;
  const p=panel(m);p.hidden=false;
  if(loaded.has(m))return;
  p.textContent='Opening '+current.name+'…';
  const ready=modules[m]().then(api=>{
    p.replaceChildren();
    return api.mount(p,byId(location.hash.slice(1).split('/')[0])?.module===m?location.hash.slice(1).split('/')[0]:id)
  }).then(()=>{
    if(generation!==navigation)signal(current?.id||'directory');
    else if(m==='protect')signal(id)
  }).catch(error=>{
    console.error(error);loaded.delete(m);
    p.textContent='This tool could not load. Check your connection. ';
    const retry=document.createElement('button');retry.className='btn small';retry.textContent='Retry';retry.onclick=route;p.append(retry)
  });
  loaded.set(m,ready);
}
measure(panel('pulse'),'directory');
window.addEventListener('storage',e=>{
  if((e.key==='cyvora.terms.1'||e.key===null)&&!accepted()&&current&&current.id!=='library')route()
});
window.addEventListener('hashchange',route);
route();
