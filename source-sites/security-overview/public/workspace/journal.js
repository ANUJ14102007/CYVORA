import {stories} from './stories.js'
import {icon} from './icons.js'
const $=s=>document.querySelector(s)
const external=' target="_blank" rel="noopener noreferrer"'
const calm=()=>document.documentElement.classList.contains('calm')||matchMedia('(prefers-reduced-motion: reduce)').matches
function arrive(el,keyframes){
  if(!calm()&&el.animate)el.animate(keyframes,{duration:540,easing:'cubic-bezier(.19,1,.22,1)'})
}
const portrait=$('.portrait')
let cyber=false
portrait.onclick=()=>{
  cyber=!cyber
  const img=portrait.querySelector('img')
  img.src=cyber?'assets/anuj.webp':'assets/posts/anuj.jpg'
  img.alt=cyber?'Anuj’s illustrated cyber portrait':'Anuj Goyal'
  portrait.title=cyber?'Show LinkedIn portrait':'Show cyber portrait'
  portrait.setAttribute('aria-label',portrait.title)
  arrive(img,[{opacity:.3,transform:'rotateY(75deg) scale(.92)'},{opacity:1,transform:'none'}])
}
const filters=$('.jr-filter'),strip=$('.jr-strip'),stage=$('.jr-stage'),art=$('.jr-art'),thumbs=$('.jr-images')
const dialog=$('#exhibit'),paper=$('.jr-paper')
let group='All',items=stories,selected=0,picture=0
const story=()=>items[selected]
const number=n=>String(n).padStart(2,'0')
function showPhoto(i){
  const s=story()
  picture=(i+s.images.length)%s.images.length
  const photo=s.images[picture]
  const img=new Image(photo.width,photo.height)
  img.alt=photo.alt
  img.loading='lazy'
  img.src=photo.src
  art.replaceChildren(img)
  art.style.setProperty('--photo','url("'+photo.src+'")')
  art.setAttribute('aria-label','Enlarge '+photo.alt)
  for(const [j,b] of [...thumbs.children].entries())b.setAttribute('aria-pressed',String(picture===j))
  arrive(img,[{opacity:.3,transform:'scale(.91) translateY(15px)'},{opacity:1,transform:'none'}])
}
function choose(i,reveal=false){
  selected=(i+items.length)%items.length
  const s=story()
  const text=$('.jr-text')
  text.innerHTML='<div class="jr-date">'+icon('linkedin')+' '+s.type+' &nbsp; / &nbsp; '+s.date+'</div><h3>'+s.title+'</h3><p>'+s.lead+'</p><p>'+s.note+'</p><div class="jr-links">'+s.links.map(([label,url])=>'<a href="'+url+'"'+external+'>'+label+' ↗</a>').join('')+'</div><a class="jr-original" href="'+s.url+'"'+external+'>Read on LinkedIn '+icon('arrow')+'</a>'
  arrive(text,[{opacity:.2,transform:'translateY(16px)'},{opacity:1,transform:'none'}])
  thumbs.replaceChildren()
  thumbs.hidden=s.images.length<2
  s.images.forEach((photo,j)=>{
    const b=document.createElement('button')
    b.setAttribute('aria-label','Show photo '+(j+1)+' of '+s.images.length)
    b.onclick=()=>showPhoto(j)
    b.innerHTML='<img loading="lazy" src="'+photo.src+'" alt="">'
    thumbs.append(b)
  })
  showPhoto(0)
  $('.jr-nav span').textContent=number(selected+1)+' / '+number(items.length)
  $('.jr-nav').hidden=items.length<2
  for(const [j,b] of [...strip.children].entries())b.setAttribute('aria-pressed',String(j===selected))
  const thumb=strip.children[selected]
  strip.scrollTo({left:thumb.offsetLeft-(strip.clientWidth-thumb.offsetWidth)/2,behavior:calm()?'instant':'smooth'})
  if(reveal&&stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'start',behavior:calm()?'instant':'smooth'})
}
function filter(name,id){
  group=name;items=stories.filter(s=>group==='All'||s.type===group)
  for(const b of filters.children)b.setAttribute('aria-pressed',String(b.textContent===group))
  strip.replaceChildren()
  items.forEach((s,i)=>{
    const b=document.createElement('button')
    b.innerHTML='<img src="'+s.images[0].src+'" alt="" loading="lazy"><span>'+number(i+1)+'<strong>'+s.short+'</strong></span>'
    b.onclick=()=>choose(i,true)
    strip.append(b)
  })
  choose(Math.max(0,items.findIndex(s=>s.id===id)))
}
for(const group of ['All','Projects','Campus','Learning']){
  const b=document.createElement('button')
  b.textContent=group;b.onclick=()=>filter(group);filters.append(b)
}
for(const a of document.querySelectorAll('[data-post]'))a.onclick=()=>filter('All',a.dataset.post)
for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>choose(selected+Number(b.dataset.step),true)
function zoom(on){
  paper.classList.toggle('zoomed',on)
  $('#zoom').textContent=on?'Fit image':'Zoom in'
  paper.scrollTop=paper.scrollLeft=0
}
function view(delta){
  if(picture+delta<0){choose(selected-1);showPhoto(story().images.length-1)}
  else if(picture+delta>=story().images.length)choose(selected+1)
  else if(delta)showPhoto(picture+delta)
  const s=story(),photo=s.images[picture]
  const img=paper.querySelector('img')
  img.src=photo.src;img.alt=photo.alt
  $('#exhibit a').href=s.url
  $('#exhibit span').textContent=s.short+'  ·  '+(picture+1)+' / '+s.images.length
  zoom(false)
  arrive(img,[{opacity:.5,transform:'scale(.95)'},{opacity:1,transform:'none'}])
}
art.onclick=()=>{dialog.showModal();view(0)}
$('#dismiss').onclick=()=>dialog.close()
$('#zoom').onclick=paper.querySelector('img').onclick=()=>zoom(!paper.classList.contains('zoomed'))
$('#back-photo').onclick=()=>view(-1)
$('#next-photo').onclick=()=>view(1)
dialog.onkeydown=e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)&&!paper.classList.contains('zoomed')){
    e.preventDefault();view(e.key==='ArrowLeft'?-1:1)
  }
}
let touch=null
paper.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
paper.addEventListener('touchend',e=>{
  if(!touch||paper.classList.contains('zoomed'))return
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
  if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)view(dx<0?1:-1)
  touch=null
},{passive:true})
filter('All')
// Bind the highlight to the touched panel instead of tracking the whole page.
for(const panel of document.querySelectorAll('.jr-stage,.lab,.repo,.note,.facts>div,.skill-panel,.pitch')){
  panel.classList.add('ag-glass')
  panel.addEventListener('pointermove',e=>{
    if(calm()||e.pointerType!=='mouse')return
    const r=panel.getBoundingClientRect()
    panel.style.setProperty('--px',(e.clientX-r.left)+'px')
    panel.style.setProperty('--py',(e.clientY-r.top)+'px')
  })
}
const reveal=new IntersectionObserver(entries=>{
  for(const e of entries)if(e.isIntersecting){
    reveal.unobserve(e.target)
    arrive(e.target,[{opacity:.1,transform:'translateY(20px) scale(.98)'},{opacity:1,transform:'none'}])
  }
},{threshold:.04})
document.querySelectorAll('.timeline li,.facts>div,.note,.ag-banner,.pitch,.jr-stage,.jr-strip').forEach(el=>reveal.observe(el))
