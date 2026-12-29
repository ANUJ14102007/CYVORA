import {topics,extended} from './guide-data.js'
import {lessons} from './learn-data.js'
const groups=['All','Ethical practice','Guides','Academy','Saved']
const catalog=[...extended.slice(0,4),...topics.filter(t=>!extended.slice(0,4).includes(t))].map((t,i)=>({
 title:t.name,category:i<4?groups[1]:groups[2],text:t.answers,search:t.terms.join(' '),source:t.ref,link:'#'+t.route
})).concat(lessons.map(l=>({title:l.title,category:'Academy',text:[l.concept],example:l.example,action:l.action,search:l.recall,source:l.source,link:'#academy/'+l.id})))
const key='cyvora.guide.saves'
const checks=[
 ['The app owner signed off on this exact environment.','Confirm written permission with the responsible owner.'],
 ['The planned activities and time window are documented.','Agree on permitted work, exclusions and the end time.'],
 ['Only approved practice data will be used.','Replace real personal information with fictional records.'],
 ['A stop condition and private reporting channel are agreed.','Agree on who to contact and when to stop.']
]
export function mount(root){
 root.innerHTML=`<div class="kb">
 <div class="kb-hero"><div><div class="hub-micro"><b></b> Reference library</div>
 <h2>Learn the boundaries.<br><span class="glowtext">Build the defence.</span></h2>
 <p>31 multilingual guides and 18 Academy lessons. Explore a principle, follow the source and try it in a simulation.</p>
 <a href="#intel">View patch advisories ↗</a></div>
 <div class="kb-art" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><img src="assets/mark.svg" alt=""></div></div>
 <div class="kb-tools"><input type="search" aria-label="Search the field guide" placeholder="Search by concept, question or keyword…" maxlength="120"><select aria-label="Guide language"><option>English</option><option>हिन्दी</option><option>Hinglish</option></select></div>
 <div class="kb-groups" role="group" aria-label="Topic filters"></div>
 <div class="kb-body"><div><small data-count role="status"></small><div class="kb-items"></div></div>
 <article tabindex="-1"></article></div>
 <details class="kb-check"><summary>Permission checklist · Before any security assessment</summary>
 <p>Consider a fictional college app. What has its owner confirmed in writing?</p>
 ${checks.map(([label])=>'<label><input type="checkbox">'+label+'</label>').join('')}
 <output aria-live="polite"></output><button data-kb-reset>Reset</button></details>
 <p class="kb-note">Guide translations are available in three languages. Academy lessons and the permission checklist are in English. <a href="terms.html">Terms &amp; privacy ↗</a></p>
 </div>`
 const $=s=>root.querySelector(s)
 const list=$('.kb-items'),detail=$('article'),query=$('[type=search]'),lang=$('select')
 let group='All',active=catalog[0],saved=new Set(),temporary=false
 try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
 function render(){
   const words=query.value.normalize('NFKC').trim().toLowerCase().split(/\s+/)
   const subset=catalog.filter(c=>{
     if(group==='Saved'?!saved.has(c.title):group!=='All'&&group!==c.category)return false
     const search=[c.title,c.search,...c.text,c.example,c.action].join(' ').normalize('NFKC').toLowerCase()
     return words.every(w=>search.includes(w))
   })
   if(!subset.includes(active))active=subset[0]
   ;[...$('.kb-groups').children].forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===group)))
   $('[data-count]').textContent=subset.length+' of '+catalog.length+' entries'
   list.replaceChildren()
   for(const c of subset){
     const b=document.createElement('button')
     b.textContent=(saved.has(c.title)?'★  ':'')+c.title
     b.setAttribute('aria-pressed',String(active===c))
     b.onclick=()=>{active=c;render();detail.focus({preventScroll:true});if(innerWidth<=780)detail.scrollIntoView({block:'start'})}
     list.append(b)
   }
   if(!active){detail.textContent=group==='Saved'&&!saved.size?'Save a guide to find it here.':'No entries match. Try a shorter search or change the filter.';return}
   const c=active
   detail.innerHTML='<small>'+c.category+'</small><h3></h3><p data-body></p><div data-extra></div><div class="kb-links"><button data-save></button><a data-ref target="_blank" rel="noopener noreferrer"></a><a data-link></a></div><p data-storage role="status"></p><button data-next>Next topic →</button>'
   $('article h3').textContent=c.title
   const l=c.text[lang.selectedIndex]?lang.selectedIndex:0
   $('[data-body]').lang=['en','hi','hi-Latn'][l]
   $('[data-body]').textContent=c.text[l]
   if(c.example)for(const s of [c.example,c.action]){
     const p=document.createElement('p');p.textContent=s;$('[data-extra]').append(p)
   }
   $('[data-ref]').href=c.source[1];$('[data-ref]').textContent=c.source[0]+' ↗'
   $('[data-link]').href=c.link
   $('[data-link]').textContent=c.category==='Academy'?'Open lesson →':'Open '+c.link.slice(1)+' →'
   if(c.link==='#library'){
     $('[data-link]').textContent='Permission checklist ↓'
     $('[data-link]').onclick=e=>{e.preventDefault();$('.kb-check').open=true;$('.kb-check summary').focus()}
   }
   $('[data-save]').textContent=saved.has(c.title)?'★ Saved':'☆ Save locally'
   $('[data-save]').onclick=()=>{
     if(saved.has(c.title))saved.delete(c.title);else saved.add(c.title)
     try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{temporary=true}
     render();($('[data-save]')||detail).focus({preventScroll:true})
   }
   if(temporary)$('[data-storage]').textContent='Saved only until this page closes.'
   $('[data-next]').hidden=subset.length===1
   $('[data-next]').onclick=()=>{
     active=subset[(subset.indexOf(c)+1)%subset.length];render()
     list.scrollTop=list.querySelector('[aria-pressed=true]').offsetTop
     detail.focus({preventScroll:true})
   }
 }
 for(const name of groups){
   const b=document.createElement('button');b.textContent=name
   b.onclick=()=>{group=name;list.scrollTop=0;render()}
   $('.kb-groups').append(b)
 }
 const boxes=[...root.querySelectorAll('.kb-check input')]
 function assess(){
   const i=boxes.findIndex(b=>!b.checked)
   $('output').textContent=i<0?'All four points reviewed. Only the owner can grant permission. Stop whenever circumstances change.':'Pause · '+checks[i][1]
 }
 $('.kb-check').onchange=assess
 $('[data-kb-reset]').onclick=()=>{boxes.forEach(b=>b.checked=false);assess()}
 query.oninput=()=>{list.scrollTop=0;render()}
 lang.onchange=render
 assess();render()
}
