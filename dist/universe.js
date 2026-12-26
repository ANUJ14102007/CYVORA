import {lens} from './lens.js';
// A globe in object space. The same rotation matrix projects land, cities, meridians and routes.
const TAU=2*Math.PI, rad=Math.PI/180;
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
const byId=id=>document.getElementById(id);
const sphere=(lon,lat,r=1)=>[Math.sin(lon*rad)*Math.cos(lat*rad)*r,Math.sin(lat*rad)*r,Math.cos(lon*rad)*Math.cos(lat*rad)*r];
function randomSequence(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function rgbGradient(c,x,y,r,stops){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  stops.forEach(([at,col])=>g.addColorStop(at,col));return g
}
function disc(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill()}
function line(c,pts,color,w=1){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();let gap=true;
  for(const p of pts){if(!p){gap=true;continue} if(gap)c.moveTo(p[0],p[1]);else c.lineTo(p[0],p[1]);gap=false}
  c.stroke()
}
function glint(c,x,y,r,rgb){
  const col='rgba('+rgb+',';
  disc(c,x,y,r*6,rgbGradient(c,x,y,r*6,[[0,col+'.98)'],[.24,col+'.41)'],[1,col+'0)']]));
  disc(c,x,y,r,'#e5fff6')
}
function sizeCanvas(canvas,width,height,pixelRatio){
  canvas.width=Math.round(width*pixelRatio);canvas.height=Math.round(height*pixelRatio);
  const c=canvas.getContext('2d');c.setTransform(pixelRatio,0,0,pixelRatio,0,0);
  return c;
}
const cities=[[77.21,28.61],[72.87,19.07],[55.27,25.2],[103.85,1.28],[139.69,35.68],[116.4,39.9],[37.62,55.75],[2.35,48.86],[-.12,51.5],[-74,40.71],[-122.4,37.77],[-46.63,-23.55],[151.21,-33.87],[31.24,30.04],[18.4,-33.9],[36.8,-1.28],[100.5,13.75],[126.98,37.57],[-99.14,19.4],[10.75,59.92],[-70.6,-33.45],[-79,8.97],[-3,5.35],[69.24,41.3],[104,52.2]].map(p=>sphere(...p));
const paths=[[0,3],[0,2],[0,6],[0,4],[0,13],[3,12],[3,5],[3,1],[4,5],[4,10],[6,19],[6,7],[7,13],[7,2],[6,23],[2,15],[15,14],[13,22],[15,1],[8,9],[9,10],[9,11],[9,18],[10,18],[18,21],[21,11],[11,20],[11,14],[22,14],[23,5],[24,4],[17,16],[13,15],[24,6]].map(([from,to],i)=>{
  const a=cities[from],b=cities[to],d=Math.acos(clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1));
  return Array.from({length:57},(_,k)=>{
    const t=k/56;
    const h=(1+Math.sin(Math.PI*t)*Math.min(.32,.32*d+(i%3)*.026))/Math.sin(d);
    return a.map((v,j)=>h*(Math.sin((1-t)*d)*v+Math.sin(t*d)*b[j]))
  })
});
const grid=[];
for(let i=-75;i<=75;i+=15)grid.push(Array.from({length:121},(_,k)=>sphere(k*3,i)));
for(let i=0;i<360;i+=15)grid.push(Array.from({length:61},(_,k)=>sphere(i,k*3-90)));
const ringDefs=[
  [.477,.171,-.46,'74,240,191'],
  [.424,.214,.69,'75,207,255'],
  [.458,.136,.26,'102,252,147'],
  [.378,.37,-.65,'87,248,192']
];
function orbitAt(index,angle,s){
  const [x,y,tilt]=ringDefs[index],u=s*x*Math.cos(angle),v=s*y*Math.sin(angle);
  return [u*Math.cos(tilt)-v*Math.sin(tilt),u*Math.sin(tilt)+v*Math.cos(tilt)]
}
function orbitLines(c,s,time,front){
  for(let n=0;n<ringDefs.length;n++){
    const [x,y,tilt,rgb]=ringDefs[n];
    if(front&&n===3)continue;
    c.save();c.rotate(tilt);c.lineWidth=n===0?.95:.75;
    if(n===3)c.setLineDash([1,5]);
    c.beginPath();c.ellipse(0,0,s*x,s*y,0,front?0:Math.PI,front?Math.PI:TAU);c.strokeStyle='rgba('+rgb+','+(front?.36:.31)+')';c.stroke();
    c.setLineDash([]);c.lineWidth=.6;c.strokeStyle='rgba('+rgb+',.14)';
    c.beginPath();c.ellipse(0,0,s*x+4,s*y+4,0,front?0:Math.PI,front?Math.PI:TAU);c.stroke();
    c.restore();
    const count=n===3?18:5;
    for(let j=0;j<count;j++){
      let a=(time*(.08+.013*n)+j*TAU/count+n*.73)%TAU;
      if((a<=Math.PI)!==front)continue;
      let [px,py]=orbitAt(n,a,s);
      if(j%3===0&&n<3){
        let tail=Array.from({length:17},(_,k)=>orbitAt(n,a-.013*k,s));
        let g=c.createLinearGradient(px,py,...tail[16]);g.addColorStop(0,'rgba('+rgb+',.96)');g.addColorStop(1,'rgba('+rgb+',0)');
        line(c,tail,g,1.6);glint(c,px,py,s*.0034,rgb)
      }else disc(c,px,py,s*(n===3?.0013:.0023),'rgba('+rgb+',.9)')
    }
  }
}
function paintBackdrop(canvas,immersive){
  const w=innerWidth,h=innerHeight,rand=randomSequence(731);
  const c=sizeCanvas(canvas,w,h,Math.min(1.55,devicePixelRatio));
  if(!immersive)return;
  const amount=Math.floor(w*h/2650);
  for(let j=0;j<amount;j++){
    let x=rand()*w,y=rand()*h;
    let strength=(.15+rand()*.72)*((x<w*.49&&y>h*.22&&y<h*.76)?.52:1);
    const color=['72,255,149','67,247,222','146,214,212','67,207,205','150,251,201'][j%5];
    c.globalAlpha=strength;
    if(j%32===0){glint(c,x,y,1.25,color)}
    else if(j%11===0){c.fillStyle='rgb('+color+')';c.fillRect(x,y,1.7,1.8)}
    else disc(c,x,y,.26+rand()*.92,'rgb('+color+')')
  }
  // Small packets in the margins, kept clear of the introduction.
  const code='10011010ABCDEF0123456789';
  c.font='11px DM,monospace';
  for(let i=0;i<w/42;i++){
    let x=rand()*w,y=rand()*h,count=rand()*14+3;
    if(x<w*.51&&y>h*.13&&y<h*.79)continue;
    for(let j=0;j<count;j++){
      c.globalAlpha=(.035+rand()*.13)*Math.sin(j/count*Math.PI);c.fillStyle='#42ee9f';
      c.fillText(code[Math.floor(rand()*code.length)],x,y+13*j)
    }
  }
  c.globalAlpha=1;
  for(let k=0;k<7;k++){
    let pts=Array.from({length:14},()=>[(k%2?w:0)+(k%2?-1:1)*rand()*w*.32,h*k/6+(rand()-.5)*h*.35]);
    pts.forEach(([x,y],i)=>{
      for(let j=i+1;j<pts.length;j++){
        let p=pts[j],d=Math.hypot(x-p[0],y-p[1]);
        if(d<146)line(c,[[x,y],p],'rgba(65,244,156,'+(.16*(1-d/155))+')',.8)
      }
      disc(c,x,y,1.25,'#42ee9f47')
    })
  }
}
export function initUniverse(){
  const canvas=byId('globe'),sky=byId('starfield'),planet=byId('planet'),spin=byId('spin'),home=byId('home');
  const sats=[...byId('satellites').children];
  const satelliteLayout=[[.735,.204],[.872,.50],[.67,.814],[.162,.72],[.206,.241]];
  const paletteGroups=[[],[],[],[]];
  let land=new Float32Array(0),c,s=0,active=true,moving=true,visible=true;
  let longitude=55,latitude=18,roll=-.125,velocity=0,t=0,drag=null,stamp=0,handle=0;
  let pointer=[0,0],target=[0,0],progress=0,slow=innerWidth<770||navigator.hardwareConcurrency<=4;
  const rnd=randomSequence(530);
  const dust=Array.from({length:540},()=>[rnd()*TAU,(rnd()**2)*.19+.299,rnd(),rnd()]);
  let showLens=false;
  const swap=byId('swapScene'),originalLabel=canvas.getAttribute('aria-label');
  function labelScene(){
    swap.textContent=showLens?'◎ View globe':'◉ View lens';
    canvas.setAttribute('aria-label',showLens?'AG gravitational lens. Drag to tilt or press space to pause.':originalLabel);
  }
  labelScene();
  swap.onclick=()=>{showLens=!showLens;labelScene();draw();if(active)canvas.animate([{opacity:.22},{opacity:1}],{duration:450})};
  function prepare(raw){
    const data=new Int16Array(raw);land=new Float32Array(data.length*2);
    for(let i=0;i<data.length;i+=2){
      const coast=data[i+1]>10000;
      land.set(sphere(data[i]*.01,(data[i+1]-(coast?20000:0))*.01),i*2);
      land[i*2+3]=coast?3:rnd()>.73?2:rnd()>.48?1:0;
    }
    requestDraw()
  }
  function draw(){
    if(!c||!s)return;
    c.clearRect(0,0,s,s);c.save();c.translate(s/2,s/2);
    const R=s*.301,L=(longitude+progress*49)*rad+pointer[0]*.05,B=(latitude+progress*6)*rad+pointer[1]*.05;
    let cl=Math.cos(L),sl=Math.sin(L),cb=Math.cos(B),sb=Math.sin(B);
    const project=([x,y,z])=>{
      let x1=x*cl-z*sl,z1=x*sl+z*cl,y1=y*cb-z1*sb,z2=y*sb+z1*cb;
      return [x1*R,-y1*R,z2]
    };
    disc(c,0,0,R*1.66,rgbGradient(c,0,0,R*1.66,[[0,'#0ce48a0e'],[.46,'#00ef841e'],[.60,'#00fb9330'],[.67,'#00e69112'],[1,'#01ed7500']]));
    for(const [a,r,p,q] of dust){
      let u=a+t*(.008+.008*p);
      disc(c,Math.cos(u)*r*s,Math.sin(u)*r*s*(1-q*.13),.23+p*.99,'rgba(64,255,161,'+(.12+.7*p*(1-(r-.30)*4))+')');
    }
    if(showLens)lens(c,s,t,L,B);else {
    orbitLines(c,s,t,false);
    c.save();c.rotate(roll);
    // Ocean, catchlight and a narrow atmospheric rim.
    c.shadowColor='#00ffa577';c.shadowBlur=21;
    disc(c,0,0,R,rgbGradient(c,0,0,R,[[0,'#021015'],[.6,'#03171b'],[.86,'#05322c'],[.969,'#08603d'],[1,'#38ec93']]));
    c.shadowBlur=0;
    c.save();c.beginPath();c.arc(0,0,R,0,TAU);c.clip();
    disc(c,-R*.39,-R*.53,R*1.24,rgbGradient(c,-R*.39,-R*.53,R*1.24,[[0,'#1a985353'],[1,'#0d766200']]));
    for(const points of grid){
      line(c,points.map(p=>{let v=project(p);return v[2]>-.005?v:null}),'#32daaa3b',.6)
    }
    const groups=paletteGroups;for(const group of groups)group.length=0;
    for(let i=0;i<land.length;i+=4){
      const X=land[i],Y=land[i+1],Z=land[i+2],z=X*sl+Z*cl,d=Y*sb+z*cb;
      if(d<.015)continue;
      const col=groups[land[i+3]];
      col.push((X*cl-Z*sl)*R,(z*sb-Y*cb)*R,d)
    }
    const palette=['#10b075','#23e48d','#72ffc1','#a2ffcc'];
    const dim=R*.0079;
    for(let k=0;k<4;k++){
      const group=groups[k];c.fillStyle=palette[k];
      for(let j=0;j<group.length;j+=3){
        let size=(.36+.64*group[j+2])*(.83+.095*k)*dim;
        c.fillRect(group[j]-.5*size,group[j+1]-.5*size,size,size)
      }
    }
    disc(c,0,0,R,rgbGradient(c,0,0,R,[[0,'#00131c00'],[.8,'#00131c08'],[.974,'#13eea329'],[1,'#a1ffdf80']]));
    c.restore();
    c.beginPath();c.arc(0,0,R+.9,0,TAU);c.strokeStyle='#59ffc8a1';c.lineWidth=1;c.stroke();
    // Routes lift off the surface. Occlude points behind the opaque globe.
    paths.forEach((route,i)=>{
      const points=route.map(v=>{let p=project(v);return (p[2]>=0||p[0]**2+p[1]**2>R*R)?p:null});
      if(!points[0]&&!points[56])return;
      const tint=i%3?'85,255,161':'81,228,255';
      line(c,points,'rgba('+tint+','+(i<5?.71:.48)+')',i<5?1.08:.85);
      let f=((t*(.14+(i%6)*.033)+i*.435)%1)*55,k=Math.floor(f);
      const p=points[k],q=points[k+1];
      if(!p||!q)return;
      const x=p[0]+(q[0]-p[0])*(f-k),y=p[1]+(q[1]-p[1])*(f-k);
      line(c,points.slice(Math.max(0,k-4),k+1),'rgba('+tint+',.85)',1.44);
      glint(c,x,y,1.7,tint)
    });
    cities.forEach((v,i)=>{
      let [x,y,d]=project(v);if(d<=0)return;
      let u=(t*.57+i*.337)%1;
      const rgb=i===0?'255,221,105':i%3?'80,255,157':'69,226,255';
      c.strokeStyle='rgba('+rgb+','+(.85*(1-u))+')';c.lineWidth=1;
      c.beginPath();c.arc(x,y,2+u*R*.049,0,TAU);c.stroke();
      glint(c,x,y,i===0?3.45:2.2,rgb)
    });
    c.restore();
    orbitLines(c,s,t,true);
    // A broken, calibrated outer ring.
    for(let j=0;j<180;j++){
      const a=j*TAU/180+t*.011;
      if(Math.cos(a*4+.3)<-.42)continue;
      let r=.337*s,dist=j%5===0?s*.011:s*.004,ca=Math.cos(a),sa=Math.sin(a);
      line(c,[[ca*r,sa*r],[ca*(r+dist),sa*(r+dist)]],j%5===0?'#77fcc59e':'#6afdbd52',.84)
    }
    }
    c.restore();
    sats.forEach((b,i)=>{
      const [x,y]=satelliteLayout[i];
      b.style.transform='translate3d('+((x+.01*Math.sin(.22*t+1.4*i))*s)+'px,'+((y+.013*Math.cos(.23*t+i))*s)+'px,0)';
    })
  }
  function animate(now){
    handle=0;if(!visible||document.hidden)return;
    if(now-stamp>(slow?41:32)||!moving||!active){
      const dt=Math.min(.075,(now-stamp)/1000);stamp=now;
      if(active&&moving&&!drag){
        t+=dt;
        longitude+=dt*(1.65+velocity);velocity*=Math.exp(-3*dt);
        pointer[0]+=(target[0]-pointer[0])*.08;pointer[1]+=(target[1]-pointer[1])*.08;
      }
      draw()
    }
    if(active&&moving&&!drag)requestDraw()
  }
  function requestDraw(){if(!handle&&visible&&!document.hidden)handle=requestAnimationFrame(animate)}
  function resize(){
    s=planet.offsetWidth;slow=innerWidth<770||navigator.hardwareConcurrency<=4;
    if(s)c=sizeCanvas(canvas,s,s,Math.min(slow?1.75:3,Math.max(1.2,devicePixelRatio)));
    paintBackdrop(sky,active);draw();requestDraw()
  }
  function toggle(){
    moving=!moving;spin.querySelector('span').textContent=moving?'Drag to rotate':'Resume rotation';
    spin.title=moving?'Pause rotation':'Resume rotation';spin.setAttribute('aria-label',spin.title);
    spin.classList.toggle('paused',!moving);requestDraw()
  }
  spin.addEventListener('click',toggle);
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,time:e.timeStamp};velocity=0
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||!e.isPrimary)return;
    let angle=(drag.x-e.clientX)*164/s;
    longitude+=angle;latitude=clamp(latitude+(e.clientY-drag.y)*120/s,-72,72);
    velocity=clamp(angle*700/Math.max(10,e.timeStamp-drag.time),-100,100);
    drag={x:e.clientX,y:e.clientY,time:e.timeStamp};requestDraw()
  });
  for(const ev of ['pointerup','lostpointercapture','pointercancel'])canvas.addEventListener(ev,()=>{drag=null;requestDraw()});
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))return;
    e.preventDefault();
    if(e.key===' ')toggle();
    if(e.key==='ArrowLeft')longitude+=10;if(e.key==='ArrowRight')longitude-=10;
    if(e.key==='ArrowUp')latitude=Math.min(75,latitude+8);if(e.key==='ArrowDown')latitude=Math.max(-75,latitude-8);
    requestDraw()
  });
  window.addEventListener('pointermove',e=>{
    if(!active||!visible||e.pointerType!=='mouse')return;
    target=[e.clientX/innerWidth-.5,e.clientY/innerHeight-.5]
  },{passive:true});
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)requestDraw()}).observe(home);
  document.addEventListener('visibilitychange',requestDraw);
  let timer;
  window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(resize,130)});
  new ResizeObserver(resize).observe(planet);
  resize();
  fetch('assets/earth.bin').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(prepare).catch(()=>canvas.setAttribute('aria-label','3D network routes. Drag to rotate.'));
  return {
    motion(on){active=on;spin.hidden=!on;canvas.tabIndex=on?0:-1;resize()},
    scroll(y){
      if(!active){planet.style.transform='';sky.style.transform='';return}
      const f=clamp(y/home.offsetHeight,0,1);
      if(f!==progress){progress=f;const shift=innerWidth<=820?0:f;planet.style.transform='translate3d(0,'+(shift*9)+'%,0) scale('+(1+shift*.13)+')';if(!moving)requestDraw()}
      sky.style.transform='scale(1.09) translateY('+(-3*Math.sin(y/innerHeight*.48))+'%)'
    }
  }
}
