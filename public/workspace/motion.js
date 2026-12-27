// Shared continuous background. Geometry is calculated at display time, with a
// bounded pixel budget so high-density monitors don't multiply the work.
const root=document.documentElement,canvas=document.createElement('canvas')
canvas.id='ambient';canvas.setAttribute('aria-hidden','true')
document.body.prepend(canvas)
const ctx=canvas.getContext('2d',{alpha:true})
const modes=['Aurora','Constellation','Horizon']
let mode=0,w,h,t=0,x=.6,y=.5,px=x,py=y,last=0,frame=0,scroll=0,section=0,paused=false
const buttons=document.querySelectorAll('[data-scene]')
try{mode=Math.max(0,modes.indexOf(localStorage.getItem('ag-ambient')))}catch{}
const mobile=()=>innerWidth<760||navigator.hardwareConcurrency<=4
const quiet=()=>root.classList.contains('calm')||document.hidden||paused
const seeds=Array.from({length:140},(_,i)=>[Math.abs(Math.sin(i*59.21)),(i*.61803399)%1,.1+(i*1.721)%1])
const colors=['#39faba','#37dcec','#749eff','#73f7da','#66baff','#b394ff']
function resize(){
  w=innerWidth;h=innerHeight
  const scale=Math.min(devicePixelRatio||1,Math.sqrt((mobile()?510000:1400000)/(w*h)))
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
  ctx.setTransform(scale,0,0,scale,0,0)
  draw()
}
function draw(){
  ctx.clearRect(0,0,w,h)
  const {sin,cos,PI}=Math
  const phase=t*.38+scroll*.69
  const ink=colors[section%colors.length],second=colors[(section+2)%colors.length]
  const g=ctx.createLinearGradient(0,h*.85,w,h*.2)
  g.addColorStop(0,second);g.addColorStop(.48,ink);g.addColorStop(1,second)
  ctx.strokeStyle=g
  if(mode===0){
    for(let i=0;i<38;i++){
      const u=i/37
      ctx.beginPath()
      ctx.moveTo(-.15*w,h*(.52+.3*u+.19*sin(phase)))
      ctx.bezierCurveTo(w*(.28+x*.21),h*(1.2+.36*sin(phase+u*2)),w*(.54+.2*cos(phase*.68)),h*(.18+y*.38+.31*cos(phase+u)),w*1.12,h*(.01+.33*u+.25*sin(phase+u)))
      ctx.lineWidth=i%6===0?19:1
      ctx.globalAlpha=(i%6===0?.013:.088)*(.65+.35*cos(u*10-phase))
      ctx.stroke()
    }
  }else if(mode===2){
    const horizon=h*(.54+.07*sin(phase))
    ctx.globalAlpha=.16;ctx.lineWidth=.8;ctx.beginPath()
    for(let i=-18;i<=18;i++){
      ctx.moveTo(w*(.5+(x-.5)*.18+i*.017),horizon)
      ctx.lineTo(w*(.5+i*.09),h)
    }
    for(let i=0;i<19;i++){
      const line=horizon+(h-horizon)*((i+(t*.54)%1)/19)**2
      ctx.moveTo(0,line);ctx.lineTo(w,line)
    }
    ctx.stroke()
  }
  const points=[]
  for(const [a,b,s] of seeds.slice(0,mobile()?65:140)){
    const X=((a+t*.003*s+(x-.5)*.065*s+2)%1)*w
    const Y=((b-t*.012*s-scroll*.036*s+(y-.5)*.075*s)%1+1)%1*h
    ctx.fillStyle=g;ctx.globalAlpha=.33+s*.22+.13*sin(phase+s*31)
    ctx.beginPath();ctx.arc(X,Y,.45+s*.94,0,2*PI);ctx.fill()
    if(mode===1){
      const r=Math.min(175,w*.21)
      for(const [ax,ay] of points){
        const d=(ax-X)**2+(ay-Y)**2
        if(d>r*r)continue
        ctx.globalAlpha=.25*(1-d/(r*r));ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(X,Y);ctx.stroke()
      }
      points.push([X,Y])
    }
  }
}
function tick(now){
  frame=0
  if(quiet())return
  if(now-last>(mobile()?55:36)){
    t+=Math.min(85,now-last)/1000;last=now
    x+=(px-x)*.07;y+=(py-y)*.07;scroll+=(scrollY/Math.max(1,h)-scroll)*.07
    draw()
  }
  frame=requestAnimationFrame(tick)
}
function sync(){
  if(frame)cancelAnimationFrame(frame)
  frame=0
  if(!quiet())frame=requestAnimationFrame(tick)
  canvas.hidden=root.classList.contains('calm')
}
function label(){
  buttons.forEach(b=>{
    b.textContent='✧  '+modes[mode]
    b.title='Switch background to '+modes[(mode+1)%3]
    b.setAttribute('aria-label','Current background '+modes[mode]+'. '+b.title)
  })
}
for(const b of buttons)b.onclick=()=>{
  mode=(mode+1)%3;label();draw()
  try{localStorage.setItem('ag-ambient',modes[mode])}catch{}
}
addEventListener('pointermove',e=>{
  if(quiet()||e.pointerType==='touch')return
  px=e.clientX/w;py=e.clientY/h
  const el=e.target.closest?.('.project,.hub-card,.hub-feature,.btn,.jr-stage,.story-card')
  if(el){
    const rect=el.getBoundingClientRect()
    el.style.setProperty('--hx',(e.clientX-rect.left)+'px')
    el.style.setProperty('--hy',(e.clientY-rect.top)+'px')
  }
},{passive:true})
addEventListener('cyvora:module',e=>{
  section=e.detail.length
  const panel=document.querySelector('#inside')
  if(!quiet()&&panel&&!panel.hidden)panel.animate?.([{opacity:.35,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
})
const screens=[...document.querySelectorAll('main>section.screen,#home')]
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting)section=screens.indexOf(entry.target)
},{rootMargin:'-38% 0px -38% 0px'})
screens.forEach(el=>observer.observe(el))
new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']})
document.addEventListener('visibilitychange',sync)
addEventListener('pagehide',()=>{paused=true;sync()})
addEventListener('pageshow',()=>{paused=false;sync()})
addEventListener('resize',resize)
if(ctx){label();resize();sync()}
