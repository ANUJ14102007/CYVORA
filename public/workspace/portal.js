import {lens} from './lens.js';

// The second scene has its own clock so the home globe keeps its rotation.
export function mountLens(){
  const canvas=document.getElementById('ag-lens'), play=document.getElementById('ag-play');
  const ctx=canvas.getContext('2d');
  let motion=false, paused=false, inView=false, frame=0, time=0, previous=0, pointer=0, target=0;
  const running=()=>motion&&!paused&&inView&&!document.hidden;
  function paint(){
    const n=canvas.width;
    ctx.setTransform(1,0,0,1,n/2,n/2);
    ctx.clearRect(-n/2,-n/2,n,n);
    lens(ctx,n,time,1+pointer,.15+pointer*.45)
  }
  function tick(now){
    frame=0;
    if(!running())return;
    const dt=now-previous;
    if(dt>=1000/(innerWidth<=800?22:30)){
      time+=Math.min(dt,80)/1000;
      pointer+=(target-pointer)*.1;
      previous=now;
      paint()
    }
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    play.hidden=!motion;
    play.textContent=paused?'▷  Play lens':'Ⅱ  Pause lens';
    play.setAttribute('aria-pressed',String(paused));
    if(inView)paint();
    if(running())frame=requestAnimationFrame(tick)
  }
  canvas.onpointermove=e=>{target=(e.offsetX/canvas.clientWidth-.5)*2};
  canvas.onpointerleave=()=>{target=0};
  play.onclick=()=>{paused=!paused;sync()};
  new ResizeObserver(()=>{
    canvas.width=canvas.height=Math.min(2048,Math.round(canvas.clientWidth*Math.min(2.5,devicePixelRatio||1)));
    sync()
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()}).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  return on=>{motion=on;sync()}
}
