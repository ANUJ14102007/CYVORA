// The same orthographic camera projects both the globe and the editable models.
const {sin,cos,PI,abs,min,max}=Math, tau=PI*2, deg=PI/180
const clamp=(x,a,b)=>min(b,max(a,x))
function sphere(lon,lat,r=1){
  return [r*sin(lon)*cos(lat),r*sin(lat),r*cos(lon)*cos(lat)]
}
function camera(yaw,tilt,r){
  const l=cos(yaw),m=sin(yaw),n=cos(tilt),p=sin(tilt)
  return ([x,y,z])=>{
    const q=x*m+z*l
    return [(x*l-z*m)*r,(q*p-y*n)*r,y*p+q*n]
  }
}
function disc(c,x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill()
}
function bloom(c,x,y,r,tint,intensity='96'){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,tint+intensity);g.addColorStop(.28,tint+'33');g.addColorStop(1,tint+'00')
  disc(c,x,y,r,g)
}
function curve(c,n,fn,color,width=1){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();let down=false
  for(let k=0;k<=n;k++){
    const p=fn(k/n)
    if(!p){down=false;continue}
    if(down)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])
    down=true
  }
  c.stroke()
}
function random(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
const objects=['Galaxy','DNA','Atom','Binary gravity','Black hole','Cube','Liquid metal','Neural network','Ocean planet','Orbit','Planet','Solar system','Sphere','Torus','Wave','Hologram']
const captions=[
  'Rotate the galaxy edge-on to see how a spiral collapses into a thin disk.',
  'Follow a strand around the axis. Each crossbar joins opposite points of two helices.',
  'This stylized orbital model uses rings to show how rotation works. Real electrons occupy probability clouds.',
  'Both bodies share a center. Rotate the view to see their circular paths appear elliptical.',
  'A dark disk masks distant particles in this illustration of a black hole.',
  'A cube has 12 edges. Turn it until one face hides the four edges directly behind it.',
  'Waves vary the radius of a sphere. A moving highlight reveals the shape of the surface.',
  'Nearby points share an edge. Dense clusters form when several points lie close together.',
  'Two waves travel across a sphere. Zoom in to compare their crests.',
  'Each ring uses a different orbital plane. Try lining one up with the camera.',
  'The rings share a plane. Tilt the planet until the rings become a single line.',
  'The outer bodies move more slowly. Sizes and distances in this model are illustrative.',
  'Latitude rings get smaller near the poles even when their angular spacing stays constant.',
  'A circle revolved around an external axis creates a torus. Tilt to look through its center.',
  'Two waves overlap on a surface. Watch where their peaks reinforce each other.',
  'Repeated ripples break up the sphere’s outline. Pause to inspect the silhouette.'
]
const defaults={object:'Galaxy',color:'#4effbd',material:'Plasma',light:85,speed:60,yaw:0,tilt:.48,zoom:1,time:0}
const materials=['Plasma','Frost','Neon']
function valid(v){
  const bound=(k,a,b)=>Number.isFinite(v[k])&&v[k]>=a&&v[k]<=b
  if(!v||!objects.includes(v.object)||!materials.includes(v.material)||typeof v.color!=='string'||!/^#[\da-f]{6}$/i.test(v.color)
    ||!bound('speed',0,200)||!bound('light',10,100)||!bound('yaw',-tau,tau)||!bound('tilt',-1.56,1.56)
    ||!bound('time',0,1e7)||!bound('zoom',.5,2.5))return null
  return Object.fromEntries(Object.keys(defaults).map(k=>[k,v[k]]))
}
function model(c,r,v){
  const p=camera(v.yaw+(v.object==='Cube'?.59:0),v.tilt,r),seed=random(82)
  const t=v.time, white='#edfaff', accent='#99a5ff'
  const color=v.color
  const pigment=v.material==='Frost'?white:color
  const n=objects.indexOf(v.object),wire=v.material==='Neon',frost=v.material==='Frost'
  const px=max(.65,r/195)
  function path(fn,tint=color,opacity='66',width=1,steps=120){
    curve(c,steps,k=>p(fn(k*tau)),tint+opacity,(wire?1.35:1)*px*width)
  }
  function dot(point,size=1,tint=pigment,lit=false){
    const [x,y,d]=p(point),w=max(.4,(.88+.32*d)*size*px)
    if(lit)bloom(c,x,y,w*(wire?9:6),tint)
    disc(c,x,y,w,lit?white:tint+(d>0?'da':'75'))
  }
  function orb(point,scale,tint){
    const [x,y]=p(point),a=scale*r
    bloom(c,x,y,a*2.7,tint)
    const g=c.createRadialGradient(x-a*.36,y-a*.44,0,x,y,a)
    g.addColorStop(0,white);g.addColorStop(.32,tint);g.addColorStop(.92,'#0a1834');g.addColorStop(1,tint)
    disc(c,x,y,a,g)
  }
  c.save();c.globalAlpha=v.light/100;c.globalCompositeOperation='lighter'
  if(frost)bloom(c,0,0,r,'#dfefff','40')
  bloom(c,0,0,r*1.5,color,'30')
  if(n===0||n===4){
    const hole=n===4
    for(let j=0;j<5600;j++){
      const u=seed(),a=t*(.12+.18/(.2+u))+u*5+j%4*PI/2+(seed()-.5)*(hole?tau:1.2)
      const radius=hole?.38+.78*u*u:1.12*u
      const point=[radius*cos(a),(.5-seed())*(.2-.17*u),radius*sin(a)]
      if(hole&&p(point)[2]<0&&Math.hypot(...p(point).slice(0,2))<r*.36)continue
      dot(point,(wire?.58:.35)+seed()*.9,j%5?u>.72?accent:pigment:white,j%74===0)
    }
    if(hole){
      bloom(c,0,0,r*.65,color)
      c.globalCompositeOperation='source-over';c.globalAlpha=1
      disc(c,0,0,r*.34,white);disc(c,0,0,r*.325,'#010409')
    }else bloom(c,0,0,r*.38,white)
  }else if(n===1){
    const helix=(u,sign)=>[.31*sign*cos(u*1.95),u/PI-1,.31*sign*sin(u*1.95)]
    for(let s of [-1,1])path(a=>helix(a,s),s<0?accent:color,'ec',2)
    for(let i=0;i<=34;i++){
      const a=i*tau/34
      path(k=>helix(a,k/PI-1),white,'69',.9,1)
      dot(helix(a,1),2.4,color,true);dot(helix(a,-1),2.4,accent,true)
    }
  }else if(n===2||n===3||n===9||n===11){
    const binary=n===3,atom=n===2,solar=n===11
    if(!binary)orb([0,0,0],solar?.105:atom?.14:.33,solar?'#ffc46b':color)
    for(let i=0;i<(binary?2:solar?8:atom?3:5);i++){
      const radius=solar?.22+i*.122:binary?.54:atom?1:.63+i*.105,angle=solar||binary?0:i*PI/(atom?3:5)
      const orbit=a=>[radius*cos(a)*cos(angle),radius*cos(a)*sin(angle),radius*sin(a)]
      const angleNow=t*.4/(radius**1.5)+i*(binary?PI:1.67)
      path(orbit,pigment,'82')
      path(a=>orbit(angleNow+a*.07-.44),white,'d0',1.5,16)
      orb(orbit(angleNow),binary?.19:solar?.024+(i%3)*.011:.04,i%2?accent:color)
    }
  }else if(n===5){
    for(let k=0;k<3;k++)for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
      const edge=a=>{const xyz=[i*.62,j*.62];xyz.splice(k,0,(a/PI-1)*.62);return xyz}
      path(edge,pigment,'ec',1.3);dot(edge(0),2,color,true)
      for(let h=0;h<20;h++)dot(edge((t+h*.314)%tau),1.1)
    }
    for(let i=0;i<460;i++)dot([seed()-.5,seed()-.5,seed()-.5],1,accent)
  }else if(n===7){
    const pts=Array.from({length:110},(_,i)=>sphere(i*2.4,Math.asin(seed()*2-1),.32+seed()*.77))
    pts.forEach((a,i)=>{
      pts.slice(0,i).forEach(b=>{
        if(Math.hypot(...a.map((x,k)=>x-b[k]))<.45)curve(c,1,j=>p(j?a:b),color+'75')
      })
      dot(a,1.9+sin(t+i),i%4?pigment:accent,true)
    })
  }else if(n===13||n===14){
    for(let i=0;i<64;i++){
      const u=i*tau/64
      const line=a=>n===13?[(.77+.3*cos(u))*sin(a),.3*sin(u),(.77+.3*cos(u))*cos(a)]
        :[a/PI-1,.19*sin(a*1.6+u*.68+t)+.08*cos(u*3-t),u/PI-1]
      path(line,i%4?pigment:accent,i%4?'62':'be',.83)
      dot(line((i*.72+t)%tau),1,white,true)
    }
  }else{
    // Surface normals give the liquid and ocean meshes a moving highlight.
    for(let j=0;j<64;j++){
      const b=(j/63-.5)*PI
      const line=a=>sphere(a,b,.79+cos(b)*(n===6?.105*sin(a*3+t)*sin(b*4+t)+.07*cos(5*a-b*5-t):n===8?.035*sin(a*7-t)*sin(b*11+t):n===15?.06*sin(a*6+t):0))
      path(line,j%8===0?white:color,n===6?'68':'42')
      for(let k=0;k<120;k++){
        const point=line(k*tau/120),[x,y,d]=p(point)
        if(d<0)continue
        const shade=clamp(.62*d-.5*x/r-.6*y/r,0,1)
        const w=px*(.36+shade*(n===6?3:1.25))
        c.fillStyle=shade>.72||frost?white:n===8?'#389eff':color
        c.fillRect(x,y,w,w)
      }
    }
    if(n===10||n===15)for(let i=0;i<15;i++)path(a=>[(.98+i*.018)*sin(a),0,(.98+i*.018)*cos(a)],i%4?color:accent,'85',.7)
  }
  c.restore()
}

function background(c,w,h){
  c.fillStyle='#030c13';c.fillRect(0,0,w,h)
  const rng=random(78),factor=max(1,min(w,h)/720)
  for(let i=0;i<380;i++){
    c.fillStyle=i%3?'#69e8ff76':'#afffd944'
    c.fillRect(rng()*w,rng()*h,rng()*1.6*factor,1.1*factor)
  }
}
function renderScene(c,w,h,scene){
  background(c,w,h)
  c.save();c.translate(w/2,h/2)
  model(c,min(w,h)*.365*scene.zoom,scene)
  c.restore()
}
const exportWidth=7680,exportHeight=4320
async function render8k(scene){
  const target=document.createElement('canvas')
  try{
    target.width=exportWidth;target.height=exportHeight
    const context=target.getContext('2d',{alpha:false,willReadFrequently:true})
    if(!context)throw Error('Canvas unavailable')
    renderScene(context,exportWidth,exportHeight,scene)
    if(context.isContextLost?.()||context.getImageData(0,0,1,1).data[2]<10)throw Error('Canvas too large')
    const image=await new Promise(resolve=>target.toBlob(resolve,'image/png'))
    if(!image||image.type!=='image/png')throw Error('Encoding failed')
    const header=new DataView(await image.slice(0,24).arrayBuffer())
    if(header.getUint32(16)!==exportWidth||header.getUint32(20)!==exportHeight)throw Error('Incorrect size')
    return image
  }finally{
    target.width=target.height=1
  }
}

const cities=[
  ['India','New Delhi',77.21,28.61,'Asia/Kolkata','www.cert-in.org.in'],
  ['Australia','Canberra',149.13,-35.28,'Australia/Sydney','www.cyber.gov.au'],
  ['Brazil','Brasília',-47.89,-15.79,'America/Sao_Paulo','www.cert.br'],
  ['Canada','Ottawa',-75.7,45.42,'America/Toronto','www.cyber.gc.ca'],
  ['France','Paris',2.35,48.86,'Europe/Paris','www.cert.ssi.gouv.fr'],
  ['Germany','Berlin',13.4,52.52,'Europe/Berlin','www.bsi.bund.de'],
  ['Japan','Tokyo',139.69,35.68,'Asia/Tokyo','www.jpcert.or.jp'],
  ['Kenya','Nairobi',36.8,-1.28,'Africa/Nairobi','ke-cirt.go.ke'],
  ['New Zealand','Wellington',174.78,-41.29,'Pacific/Auckland','www.ncsc.govt.nz'],
  ['Singapore','Singapore',103.85,1.28,'Asia/Singapore','www.csa.gov.sg'],
  ['South Africa','Pretoria',28.19,-25.74,'Africa/Johannesburg','www.cybersecurityhub.gov.za'],
  ['Spain','Madrid',-3.7,40.42,'Europe/Madrid','www.incibe.es'],
  ['United Kingdom','London',-.12,51.5,'Europe/London','www.ncsc.gov.uk'],
  ['United States','Washington, DC',-77.04,38.9,'America/New_York','www.cisa.gov']
]
function decode(raw){
  if(!raw.byteLength||raw.byteLength%4)throw Error('Incomplete map')
  const data=new DataView(raw),cloud=[]
  for(let i=0;i<raw.byteLength;i+=4){
    const y=data.getInt16(i+2,true),coast=y>10000
    cloud.push([...sphere(deg*data.getInt16(i,true)/100,deg*(y-(coast?20000:0))/100),coast])
  }
  return cloud
}
function earth(c,r,v,land,date,mode,index){
  const p=camera(v.yaw,v.tilt,r)
  const day=(date-Date.UTC(date.getUTCFullYear(),0,0))/86400000
  const sun=sphere(PI-(date.getUTCHours()+date.getUTCMinutes()/60)*PI/12,23.44*deg*sin(tau*(day-81)/365.24))
  bloom(c,0,0,r*1.48,'#41ffa2')
  const g=c.createRadialGradient(0,0,0,0,0,r)
  g.addColorStop(0,'#030d18');g.addColorStop(.81,'#06202b');g.addColorStop(.975,'#093b3e');g.addColorStop(1,'#6afcca')
  disc(c,0,0,r,g)
  function front(pt){const q=p(pt);return q[2]>0?q:null}
  for(let i=0;i<24;i++)curve(c,60,u=>front(sphere(i*PI/12,(u-.5)*PI)),'#61ffff2f',.7)
  for(let i=-5;i<=5;i++)curve(c,120,u=>front(sphere(u*tau,i*PI/12)),'#61ffff2f',.7)
  for(const point of land){
    const [x,y,d]=p(point)
    if(d<.01)continue
    const daylit=mode!==1||point[0]*sun[0]+point[1]*sun[1]+point[2]*sun[2]>0
    const w=max(.5,r*.009*(.36+.64*d))
    c.fillStyle=daylit?point[3]?'#c3fff6':'#45e3a9':point[3]?'#a1b8ff':'#4560a3'
    c.fillRect(x-w/2,y-w/2,w,w)
  }
  if(mode===2){
    // Great-circle distances are an educational overlay. There is no traffic data.
    const start=sphere(cities[index][2]*deg,cities[index][3]*deg)
    cities.forEach((city,j)=>{
      if(j===index)return
      const end=sphere(city[2]*deg,city[3]*deg)
      curve(c,90,u=>{
        const a=start.map((x,k)=>x*(1-u)+end[k]*u)
        const d=Math.hypot(...a)
        return front(a.map(x=>x/d))
      },'#addfff9c',1)
    })
  }
  const hit=[]
  cities.forEach((city,j)=>{
    const [x,y,z]=p(sphere(city[2]*deg,city[3]*deg))
    if(z<=0)return
    const selected=j===index
    bloom(c,x,y,selected?25:11,selected?'#ffe05c':'#8ce9ff')
    disc(c,x,y,selected?6:4,'#031727')
    disc(c,x,y,selected?4:2.4,selected?'#ffcb61':'#ffffff')
    if(selected){c.strokeStyle='#ffd787';c.beginPath();c.arc(x,y,11,0,tau);c.stroke()}
    hit.push([x,y,j])
  })
  return hit
}

const options=arr=>arr.map(a=>'<option>'+a+'</option>').join('')
const key='cyvora.studio.scenes.1'
export function mount(root,initial){
  root.innerHTML=`
  <div class="vx">
    <div class="vx-main">
      <div class="vx-screen">
        <canvas tabindex="0" role="group"></canvas>
        <div class="vx-label"></div>
        <div class="vx-buttons">
          <button data-v="out" aria-label="Zoom out">−</button>
          <button data-v="in" aria-label="Zoom in">+</button>
          <button data-v="home">Center</button>
          <button data-v="spin">Pause</button>
          <button data-v="full">Expand</button>
        </div>
      </div>
      <p class="vx-hint">Drag or use arrow keys to rotate. Press + or − to zoom and space to pause.</p>
      <p class="vx-caption"></p>
      <div class="vx-play">
        <label>Incident time · UTC<input type="datetime-local" data-v="date" min="1970-01-01T00:00" max="2099-12-31T23:59"></label>
        <div class="vx-buttons"><button data-v="now">Now</button><button data-v="play">Play day</button></div>
        <input type="range" min="0" max="1439" step="1" data-v="hour" aria-label="Minute of UTC day">
      </div>
    </div>
    <div class="vx-panel vx-atlas">
      <h3>Incident handoff</h3>
      <p>Choose a pin or region to convert event times for a response team.</p>
      <label>Country<select data-v="country">${options(cities.map(v=>v[0]))}</select></label>
      <div class="vx-place"></div>
      <label>Map layer<select data-v="mode">${options(['Reference cities','Day & night','Great circles'])}</select></label>
      <p class="vx-legend"></p>
      <p class="vx-note">Land points from <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a>. City clocks use your browser’s time zone rules.</p>
      <p class="vx-error" role="status"></p>
    </div>
    <div class="vx-panel vx-studio">
      <h3>Object studio</h3>
      <label>Scene<select data-v="object">${options(objects)}</select></label>
      <div class="vx-row">
        <label>Finish<select data-v="material">${options(materials)}</select></label>
        <label>Tint<input type="color" data-v="color"></label>
      </div>
      <label>Light <output></output><input type="range" min="10" max="100" data-v="light"></label>
      <label>Speed <output></output><input type="range" min="0" max="200" data-v="speed"></label>
      <div class="vx-buttons"><button data-v="undo">Undo</button><button data-v="redo">Redo</button><button data-v="reset">Reset</button></div>
      <div class="vx-buttons"><button data-v="save">Save</button><button data-v="upload">Import</button><button data-v="export">JSON</button><button data-v="png">PNG</button></div>
      <details class="vx-hd">
        <summary>8K PNG · 7680 × 4320</summary>
        <p data-v="warning">A 16∶9 render needs several hundred MB of free memory and may take a few seconds. Save your scene first.</p>
        <button data-v="hd">Render 8K PNG</button>
        <p role="status" data-v="render"></p>
      </details>
      <input type="file" data-v="file" accept=".json" hidden>
      <label>Local scenes · Last 12<select data-v="saved"></select></label>
      <p data-v="status" role="status"></p>
    </div>
  </div>`
  const $=selector=>root.querySelector(selector), q=name=>$('[data-v="'+name+'"]')
  const canvas=$('canvas'),screen=$('.vx-screen'),c=canvas.getContext('2d')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const preferenceControl=document.querySelector('#motion')
  const quiet=()=>preferenceControl?.value==='off'||(preferenceControl?.value!=='on'&&(motion.matches||document.documentElement.classList.contains('calm')))
  let studio={...defaults},map={yaw:77.21*deg,tilt:28.61*deg,zoom:1,time:0,speed:60}
  let active=false,atlas=false,land=[],hits=[],date=new Date(),index=0,play=false,ready=false,visible=true
  let drag=null,frame=0,prev=0,lastTick=0,w=0,h=0,dirty=true
  const spin={atlas:!quiet(),studio:!quiet()}
  const state=()=>atlas?map:studio, mode=()=>atlas?'atlas':'studio'
  function running(){return spin[mode()]&&state().speed>0}
  function changed(){dirty=true;request()}
  function buttons(){
    q('spin').textContent=running()?'Pause':'Rotate'
    q('out').disabled=state().zoom<=.5
    q('in').disabled=state().zoom>=2.5
    q('play').textContent=play?'Stop day':'Play day'
  }
  function stop(){spin[mode()]=false;buttons()}
  function center(){
    state().yaw=atlas?cities[index][2]*deg:0
    state().tilt=atlas?cities[index][3]*deg:.48
    state().zoom=1
    buttons();changed()
  }
  function time(){
    q('date').value=date.toISOString().slice(0,16)
    q('hour').value=date.getUTCHours()*60+date.getUTCMinutes()
    const [,city,lon,lat,zone,domain]=cities[index]
    const txt=date.toLocaleString('en-GB',{timeZone:zone,day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',timeZoneName:'short'})
    $('.vx-place').innerHTML=`<b>${city}</b><strong>${txt}</strong><small>${abs(lat)}° ${lat>0?'N':'S'} · ${abs(lon)}° ${lon>0?'E':'W'}</small><a href="https://${domain}/" target="_blank" rel="noopener noreferrer">National cyber resource ↗</a>`
    $('.vx-legend').textContent=['Gold marks the selected city. Pins indicate reference cities only.','Green shows estimated daylight, blue shows night. The model uses UTC and a seasonal solar approximation.','Lines show shortest paths on a sphere from the selected city. This illustration uses no traffic or attack data.'][q('mode').selectedIndex]
    changed()
  }
  q('now').onclick=()=>{play=false;date=new Date();time();buttons()}
  q('date').onchange=()=>{
    const next=new Date(q('date').valueAsNumber)
    if(q('date').validity.valid&&Number.isFinite(+next))date=next
    play=false;time();buttons()
  }
  q('hour').oninput=()=>{play=false;date.setUTCHours(0,+q('hour').value,0,0);time();buttons()}
  q('play').onclick=()=>{play=!play;buttons();changed()}
  function select(j){index=j;q('country').selectedIndex=j;stop();center();time()}
  q('country').onchange=()=>select(q('country').selectedIndex)
  q('mode').onchange=time
  function load(){
    if(ready)return
    ready=true
    fetch(new URL('./assets/earth.bin',import.meta.url)).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
      .then(data=>{land=decode(data);changed()})
      .catch(()=>{$('.vx-error').textContent='Land data unavailable. City pins and clocks still work.'})
  }

  const undo=[],redo=[]
  let saved=[]
  try{
    const rows=JSON.parse(localStorage.getItem(key))
    if(Array.isArray(rows))saved=rows.slice(0,12).map(valid).filter(Boolean)
  }catch{}
  function list(){
    q('saved').innerHTML=options([saved.length?'Restore a scene':'No saved scenes',...saved.map((row,i)=>(i+1)+' · '+row.object+' / '+row.material)])
    q('saved').disabled=!saved.length
  }
  function sync(){
    $('.vx-caption').textContent=captions[objects.indexOf(studio.object)]
    for(const k of ['object','material','light','speed','color'])q(k).value=studio[k]
    for(const k of ['light','speed'])q(k).parentElement.querySelector('output').value=studio[k]+'%'
    q('undo').disabled=!undo.length;q('redo').disabled=!redo.length
    buttons();changed()
  }
  function record(before=studio){
    undo.push({...before});if(undo.length>48)undo.shift()
    redo.length=0;q('undo').disabled=false;q('redo').disabled=true
  }
  function replace(v){record();studio={...v};sync()}
  for(const k of ['object','material','light','speed','color']){
    let start=null
    q(k).oninput=e=>{
      if(!start)start={...studio}
      studio[k]=k==='light'||k==='speed'?+e.target.value:e.target.value
      if(k==='object')Object.assign(studio,{time:0,yaw:0,tilt:.48,zoom:1})
      sync()
    }
    q(k).onchange=()=>{if(start)record(start);start=null}
  }
  q('undo').onclick=()=>{if(undo.length){redo.push(studio);studio=undo.pop();sync()}}
  q('redo').onclick=()=>{if(redo.length){undo.push(studio);studio=redo.pop();sync()}}
  q('reset').onclick=()=>replace(defaults)
  const note=msg=>q('status').textContent=msg
  q('save').onclick=()=>{
    saved=[{...studio},...saved].slice(0,12);list()
    try{localStorage.setItem(key,JSON.stringify(saved));note('Scene saved in this browser.')}
    catch{note('Saved until this tab closes. Export JSON to keep it.')}
  }
  q('saved').onchange=()=>{const row=saved[q('saved').selectedIndex-1];if(row){replace(row);stop()}q('saved').selectedIndex=0}
  q('upload').onclick=()=>q('file').click()
  q('file').onchange=async e=>{
    const file=e.target.files[0];e.target.value=''
    if(!file)return
    try{
      if(file.size>8192)throw Error()
      const v=valid(JSON.parse(await file.text()))
      if(!v)throw Error()
      replace(v);spin.studio=false;buttons();note('Imported scene.')
    }catch{note('Choose a Studio JSON file up to 8 KB.')}
  }
  function download(blob,suffix,base='cyvora-scene'){
    if(!blob){note('Export failed. Try a smaller view.');return}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob)
    a.download=base+'.'+suffix;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  }
  q('export').onclick=()=>download(new Blob([JSON.stringify(studio)],{type:'application/json'}),'json')
  q('png').onclick=()=>{draw();canvas.toBlob(blob=>download(blob,'png'))}
  const constrained=(navigator.deviceMemory&&navigator.deviceMemory<=4)
    ||(!navigator.deviceMemory&&matchMedia('(pointer: coarse)').matches)
    ||navigator.hardwareConcurrency<=2
  if(!c||constrained){
    q('hd').disabled=true
    q('warning').textContent='8K export is unavailable here to limit memory use. Save the JSON and import it on a desktop with at least 8 GB of RAM.'
  }
  q('hd').onclick=async()=>{
    const button=q('hd'),status=q('render')
    if(button.disabled)return
    const snapshot={...studio}
    button.disabled=q('png').disabled=true
    status.textContent='Rendering the current frame…'
    try{
      await new Promise(resolve=>setTimeout(resolve,60))
      const image=await render8k(snapshot)
      download(image,'png','cyvora-scene-8k')
      status.textContent='8K PNG ready · '+(image.size/1048576).toFixed(1)+' MB'
    }catch{
      status.textContent='8K rendering failed in this browser. Try the standard PNG or save your scene as JSON.'
    }finally{
      button.disabled=q('png').disabled=false
    }
  }
  function zoom(step){
    if(!atlas)record()
    state().zoom=clamp(Math.round((state().zoom+step)*10)/10,.5,2.5)
    buttons();changed()
  }
  function toggle(){
    if(!atlas&&!studio.speed){record();studio.speed=60;spin.studio=true;sync()}
    else spin[mode()]=!spin[mode()]
    buttons();changed()
  }
  q('in').onclick=()=>zoom(.2)
  q('out').onclick=()=>zoom(-.2)
  q('home').onclick=()=>{if(!atlas)record();stop();center()}
  q('spin').onclick=toggle
  if(!document.fullscreenEnabled)q('full').hidden=true
  q('full').onclick=async()=>{
    try{if(document.fullscreenElement===screen)await document.exitFullscreen();else await screen.requestFullscreen()}
    catch{q('full').hidden=true}
  }
  document.addEventListener('fullscreenchange',()=>{q('full').textContent=document.fullscreenElement===screen?'Exit':'Expand'})
  function rotate(dx,dy){
    const v=state()
    v.yaw=(v.yaw+dx)%tau;v.tilt=clamp(v.tilt+dy,-1.56,1.56)
    changed()
  }
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    drag={x:e.clientX,y:e.clientY,moved:false};stop()
  }
  canvas.onpointermove=e=>{
    if(!e.isPrimary||!drag)return
    const dx=drag.x-e.clientX,dy=e.clientY-drag.y
    if(!drag.moved&&Math.hypot(dx,dy)<4)return
    if(!drag.moved&&!atlas)record()
    drag={x:e.clientX,y:e.clientY,moved:true}
    rotate(dx*3/min(w,h),dy*3/min(w,h))
  }
  canvas.onpointerup=e=>{
    if(!e.isPrimary||!drag)return
    if(!drag.moved&&atlas){
      const b=canvas.getBoundingClientRect()
      let dist=18,choice=-1
      for(const [x,y,j] of hits){
        const d=Math.hypot(x+w/2-e.clientX+b.left,y+h/2-e.clientY+b.top)
        if(d<dist){dist=d;choice=j}
      }
      if(choice>=0)select(choice)
    }
    drag=null
  }
  canvas.onlostpointercapture=canvas.onpointercancel=()=>drag=null
  canvas.onkeydown=e=>{
    const key=e.key
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','+','=','-'].includes(key))return
    e.preventDefault()
    if(key===' ')return toggle()
    if(key.length===1)return zoom(key==='-'?-.2:.2)
    if(!atlas)record()
    stop();rotate(key==='ArrowRight'?-.16:key==='ArrowLeft'?.16:0,key==='ArrowUp'?.12:key==='ArrowDown'?-.12:0)
  }
  function draw(){
    if(!w||!h||!c)return
    const v=state(),r=min(w,h)*.365*v.zoom
    if(atlas){
      background(c,w,h)
      c.save();c.translate(w/2,h/2)
      hits=earth(c,r,v,land,date,q('mode').selectedIndex,index)
      c.restore()
    }else renderScene(c,w,h,v)
    const label=(atlas?'Earth · UTC '+q('date').value.slice(-5):v.object)+' / '+v.zoom.toFixed(1)+'×'
    if($('.vx-label').textContent!==label)$('.vx-label').textContent=label
  }
  function request(){
    if(active&&visible&&!document.hidden&&!root.hidden&&c&&!frame)frame=requestAnimationFrame(tick)
  }
  function tick(now){
    frame=0
    if(!active||!visible||document.hidden||root.hidden)return
    if(atlas&&play&&now-lastTick>420){
      lastTick=now
      date.setUTCHours((date.getUTCHours()+1)%24)
      time()
    }
    if(dirty||now-prev>=32){
      if(running()){
        const v=state(),delta=min(.05,(now-prev)/1000)*v.speed/60
        v.time+=delta;v.yaw=(v.yaw+delta*(atlas?.052:.23))%tau
      }
      prev=now;dirty=false;draw()
    }
    if(running()||(atlas&&play))request()
  }
  function resize(){
    if(!c||!canvas.clientWidth)return
    w=canvas.clientWidth;h=canvas.clientHeight
    const ratio=min(devicePixelRatio||1,2,2600/max(w,h))
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    c.setTransform(ratio,0,0,ratio,0,0);changed()
  }
  function switchTo(name){
    active=name==='atlas'||name==='studio'
    if(!active){play=false;return}
    atlas=name==='atlas'
    $('.vx-caption').hidden=$('.vx-studio').hidden=atlas;$('.vx-atlas').hidden=$('.vx-play').hidden=!atlas
    canvas.setAttribute('aria-label',atlas?'Rotating map. Pick a pin or use the country list.':'3D scene. Use arrow keys to rotate.')
    if(atlas)load()
    play=false;sync();resize()
  }
  if(!c){q('png').disabled=true;$('.vx-label').textContent='Canvas unavailable on this browser.';$('.vx-buttons').hidden=true}
  new ResizeObserver(resize).observe(screen)
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;changed()}).observe(screen)
  document.addEventListener('visibilitychange',changed)
  function preference(){if(quiet()){spin.atlas=spin.studio=play=false;buttons();changed()}}
  motion.addEventListener('change',preference)
  preferenceControl?.addEventListener('change',()=>{
    spin.atlas=spin.studio=!quiet()
    preference();buttons();changed()
  })
  new MutationObserver(preference).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
  window.addEventListener('cyvora:module',e=>switchTo(e.detail))
  list();time();switchTo(initial)
}
