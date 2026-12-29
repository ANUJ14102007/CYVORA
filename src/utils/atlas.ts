import {earthRenderer} from './earthRenderer'
export type Country={name:string;region:string;area:string;lon:number;lat:number;rings:number[][][]}
type Point=[number,number,number]
const rad=Math.PI/180
function vector(lon:number,lat:number):Point{
  const c=Math.cos(lat*rad)
  return [c*Math.sin(lon*rad),Math.sin(lat*rad),c*Math.cos(lon*rad)]
}
export function atlas(canvas:HTMLCanvasElement,data:Country[],rich:boolean,onPick:(c:Country)=>void,fail:()=>void,pinch:(n:number)=>void,flat=false){
  const gpu=flat?undefined:earthRenderer(canvas,data,rich,fail)
  let lines=true,stamp:number|undefined
  const pointers=new Map<number,[number,number]>()
  const gap=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
  const ctx=gpu?null!:canvas.getContext('2d')!
  const shapes=gpu?[]:data.map(c=>c.rings.map(r=>r.map(([x,y])=>vector(x,y))))
  const grid=Array.from({length:17},(_,i)=>Array.from({length:121},(_,j)=>i<12?vector(i*30,j*1.5-90):vector(j*3,(i-14)*30)))
  const hits=new Map<Country,Path2D>()
  let yaw=65,pitch=20,zoom=1,target=1,spin=false,night=true,animate=false,focus:Country|undefined,selected:Country|undefined
  let origin:Country|undefined,phase=0
  let visible=false,frame=0,last=0,drag=false,x=0,y=0,distance=0
  const size=rich?920:620
  if(!gpu)canvas.width=canvas.height=size
  const half=size/2
  function draw(){
    if(gpu)return gpu.draw(yaw,pitch,zoom,night,selected,origin,lines,stamp??Date.now())
    const cy=Math.cos(yaw*rad),sy=Math.sin(yaw*rad),cp=Math.cos(pitch*rad),sp=Math.sin(pitch*rad)
    const radius=half*.89*zoom
    function project([x,y,z]:Point):Point{
      const depth=z*cy+x*sy
      return [x*cy-z*sy,depth*sp-y*cp,depth*cp+y*sp]
    }
    ctx.resetTransform();ctx.clearRect(0,0,size,size)
    ctx.translate(half,half);ctx.scale(radius,radius)
    ctx.save()
    ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2)
    ctx.fillStyle='#083459';ctx.fill();ctx.strokeStyle='#6aefff';ctx.lineWidth=.005;ctx.stroke();ctx.clip()
    hits.clear()
    ctx.lineWidth=1.1/radius
    for(let i=0;i<data.length;i++){
      const c=data[i],path=new Path2D()
      let drew=false
      for(const ring of shapes[i]){
        if(!ring.some(([x,y,z])=>(z*cy+x*sy)*cp+y*sp>=0))continue
        for(let j=0;j<ring.length;j++){
          const [a,b,d]=project(ring[j])
          const scale=d<0?1/Math.max(.0001,Math.hypot(a,b)):1
          if(j===0)path.moveTo(a*scale,b*scale)
          else path.lineTo(a*scale,b*scale)
        }
        path.closePath();drew=true
      }
      if(!drew)continue
      hits.set(c,path)
      ctx.fillStyle=c===selected?'#00ff9d':'#197d89'
      ctx.strokeStyle='#82dada';ctx.fill(path,'evenodd');ctx.stroke(path)
    }
    ctx.strokeStyle='#b7f8ff32';ctx.beginPath()
    if(lines)for(const line of grid){
      let start=true
      for(const p of line){
        const [a,b,d]=project(p)
        if(d<0){start=true;continue}
        if(start)ctx.moveTo(a,b);else ctx.lineTo(a,b)
        start=false
      }
    }
    ctx.stroke()
    if(night){
      const now=new Date(stamp??Date.now()),day=(now.getTime()-Date.UTC(now.getUTCFullYear(),0,0))/86400000
      const [a,b,d]=project(vector(180-360*(day%1),23.44*Math.sin((day-81)*Math.PI/182.625)))
      ctx.save();ctx.rotate(Math.atan2(b,a))
      ctx.fillStyle='#010520aa';ctx.beginPath();ctx.arc(0,0,1,Math.PI/2,Math.PI*1.5)
      for(let j=0;j<=90;j++){
        const t=Math.PI*j/90
        ctx.lineTo(-d*Math.sin(t),-Math.cos(t))
      }
      ctx.fill();ctx.restore()
    }
    const glow=ctx.createRadialGradient(0,0,.55,0,0,1)
    glow.addColorStop(0,'#02040800');glow.addColorStop(.9,'#02042855');glow.addColorStop(1,'#69efffcc')
    ctx.fillStyle=glow;ctx.fillRect(-1,-1,2,2)
    if(selected&&origin&&origin!==selected){
      const start=vector(origin.lon,origin.lat),end=vector(selected.lon,selected.lat)
      ctx.beginPath()
      let pen=false
      for(let j=0;j<=80;j++){
        const t=j/80,u=start[0]*(1-t)+end[0]*t,v=start[1]*(1-t)+end[1]*t,w=start[2]*(1-t)+end[2]*t
        const len=Math.hypot(u,v,w)||1
        const [x,y,z]=project([u/len,v/len,w/len])
        if(z<0){pen=false;continue}
        if(pen)ctx.lineTo(x,y);else ctx.moveTo(x,y)
        pen=true
      }
      ctx.setLineDash([10/radius,5/radius]);ctx.lineDashOffset=-phase/radius
      ctx.lineWidth=2/radius;ctx.strokeStyle='#ffcc69';ctx.stroke()
    }
    if(selected){
      const [a,b,d]=project(vector(selected.lon,selected.lat))
      if(d>0){ctx.beginPath();ctx.arc(a,b,5/radius,0,2*Math.PI);ctx.fillStyle='#fff';ctx.fill()}
    }
    ctx.restore()
  }
  function wake(){
    if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(step)
  }
  function step(now:number){
    frame=0
    if(!visible||document.hidden)return
    if(last&&now-last<(gpu?(rich?15:32):(rich?33:65))){wake();return}
    const dt=Math.min(.08,(now-last)/1000);last=now
    const k=animate?1-Math.exp(-7*dt):1
    if(focus){
      const dx=((focus.lon-yaw)%360+540)%360-180
      yaw+=dx*k;pitch+=(focus.lat-pitch)*k
      if(!animate||Math.abs(dx)+Math.abs(focus.lat-pitch)<.05)focus=undefined
    }else if(spin&&animate&&!drag)yaw+=dt*5
    zoom+=(target-zoom)*k
    if(animate)phase=(phase+dt*30)%15
    draw()
    if(focus||!gpu&&animate&&origin&&selected&&origin!==selected||spin&&animate&&!drag||Math.abs(zoom-target)>.001)wake()
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()})
  observer.observe(canvas)
  const resize=new ResizeObserver(wake)
  resize.observe(canvas)
  document.addEventListener('visibilitychange',wake)
  canvas.onpointerdown=e=>{
    pointers.set(e.pointerId,[e.clientX,e.clientY])
    canvas.setPointerCapture(e.pointerId);drag=true;x=e.clientX;y=e.clientY;distance=0;focus=undefined
  }
  canvas.onpointermove=e=>{
    if(!drag)return
    if(pointers.size===2&&pointers.has(e.pointerId)){
      const before=gap()
      pointers.set(e.pointerId,[e.clientX,e.clientY])
      distance=10
      return pinch(Math.max(1,Math.min(4,target*gap()/Math.max(1,before))))
    }
    const dx=e.clientX-x,dy=e.clientY-y
    x=e.clientX;y=e.clientY;distance+=Math.abs(dx)+Math.abs(dy)
    yaw-=dx*.34/zoom;pitch=Math.max(-89,Math.min(89,pitch+dy*.34/zoom));wake()
  }
  canvas.onpointerup=e=>{
    pointers.delete(e.pointerId)
    if(pointers.size){[x,y]=pointers.values().next().value!;distance=10;return}
    drag=false;wake()
    if(distance>5)return
    const box=canvas.getBoundingClientRect()
    if(gpu){
      const hit=gpu.hit((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
      if(hit)onPick(hit)
      return
    }
    for(const [country,path] of hits)if(ctx.isPointInPath(path,(e.clientX-box.left)*size/box.width,(e.clientY-box.top)*size/box.height,'evenodd')){
      onPick(country);break
    }
  }
  canvas.onpointercancel=()=>{pointers.clear();drag=false;wake()}
  return {
    update(c:Country|undefined,motion:boolean,rotate:boolean,scale:number,shade:boolean,from?:Country,grid=true,at?:number){
      lines=grid;stamp=at
      origin=from
      if(selected!==c)focus=c
      selected=c;animate=motion;spin=rotate;target=scale;night=shade;wake()
    },
    reset(){yaw=65;pitch=20;zoom=target=1;focus=undefined;wake()},
    dispose(){
      gpu?.dispose()
      resize.disconnect();observer.disconnect();cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',wake)
      canvas.onpointerdown=canvas.onpointerup=canvas.onpointermove=canvas.onpointercancel=null
    }
  }
}
