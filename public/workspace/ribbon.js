// A stack of warped orbits, from the back of the vortex to the near rim.
export function drawRibbon(c,w,h,time,x=0,y=0){
  const tau=2*Math.PI,scale=Math.min(w/560,h/345);
  c.save();
  c.clearRect(0,0,w,h);c.translate(w*.51,h*.5);c.scale(scale,scale);
  c.rotate(-.21+x*.14);
  const halo=c.createRadialGradient(0,0,40,0,0,256);
  for(const [at,col] of [[0,'#051219'],[.45,'#00ffc519'],[1,'#007eff00']])halo.addColorStop(at,col);
  c.fillStyle=halo;c.fillRect(-300,-300,600,600);
  for(let k=0;k<5;k++){
    c.beginPath();c.setLineDash(k%2?[1,5]:[]);
    c.ellipse(0,0,212+18*k,103-k*7,.15*Math.sin(k+time*.2),0,tau);
    c.strokeStyle='#79efde42';c.lineWidth=.65;c.stroke()
  }
  c.setLineDash([]);
  for(let k=0;k<320;k++){
    const a=k*2.4+time*.035,r=146+120*Math.sin(k*138.1)**2;
    c.fillStyle=k%6?'#a1ffc485':'#54baff';
    c.fillRect(r*Math.cos(a),r*.63*Math.sin(a),k%7?.95:2,1)
  }
  const g=c.createLinearGradient(-175,-70,170,115);
  ['#176d90','#37e7ff','#bbffde','#25ffab','#008776','#72d5ff'].forEach((col,i)=>g.addColorStop(i/5,col));
  c.globalCompositeOperation='lighter';
  c.strokeStyle=g;
  for(let j=0;j<=86;j++){
    const v=j/86, p=v*tau, phase=time*.43+v*2;
    const light=.5+.5*Math.cos(p*3+time*.55);
    c.beginPath();
    for(let i=0;i<=180;i++){
      const a=i/180*tau,twist=a*3+phase;
      const r=124+(29+10*Math.sin(twist))*Math.cos(p+twist*.6666666667)+18*Math.sin(twist);
      const z=39*Math.sin(p+twist*.6666666667)+27*Math.cos(twist);
      const d=1+z/540;
      const u=r*Math.cos(a)*d, b=(r*Math.sin(a)*(.76+.07*y)+z*.56)*d;
      c.lineTo(u,b)
    }
    c.closePath();c.globalAlpha=.1+.46*light**3;
    c.lineWidth=j%13===0?1.9:.78;
    c.stroke()
  }
  c.restore()
}
export function renderRibbon(canvas){
  const c=canvas.getContext('2d');
  if(!c)return ()=>{};
  let on=false,visible=false,frame=0,last=0,t=0,tx=0,ty=0,x=0,y=0;
  function tick(now){
    frame=0;
    if(!on||!visible||document.hidden)return;
    if(now-last>=40){
      t+=Math.min(80,now-last)/1000;last=now;
      x+=(tx-x)*.09;y+=(ty-y)*.09;
      drawRibbon(c,canvas.width,canvas.height,t,x,y)
    }
    frame=requestAnimationFrame(tick)
  }
  function update(){
    if(frame)cancelAnimationFrame(frame);
    if(canvas.width&&canvas.height)drawRibbon(c,canvas.width,canvas.height,t,x,y);
    tick(performance.now())
  }
  canvas.onpointermove=e=>{tx=e.offsetX/canvas.clientWidth-.5;ty=e.offsetY/canvas.clientHeight-.5};
  canvas.onpointerleave=()=>{tx=ty=0};
  new ResizeObserver(()=>{
    const d=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(canvas.clientWidth*d);
    canvas.height=Math.round(canvas.clientHeight*d);update()
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas);
  document.addEventListener('visibilitychange',update);
  return enable=>{on=enable;update()}
}
