import {useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {areas} from '../utils/guard'

function create(canvas:HTMLCanvasElement,rich:boolean,pick:(n:number)=>void,fail:()=>void){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:rich})
 if(!gl)throw Error()
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true})
 const scene=new T.Scene(),root=new T.Group(),halo=new T.Group()
 const cam=new T.PerspectiveCamera(38,1,.1,25)
 cam.position.z=5.4
 scene.add(root,new T.AmbientLight(0x90bcff,1.35))
 root.add(halo)
 const light=new T.DirectionalLight(0x9bffff,3.5)
 light.position.set(-2,3,4);scene.add(light)
 const violet=new T.PointLight(0xb08cff,14)
 violet.position.set(1.6,-1.5,2);scene.add(violet)
 const corners=[[0,1.27],[-1.08,.84],[-.91,-.36],[-.55,-.99],[0,-1.39],[.84,-.64],[1.08,.84]]
 const plates=corners.map(([x,y],i)=>{
   const [a,b]=corners[(i+1)%7]
   const shape=new T.Shape()
   shape.moveTo(0,0);shape.lineTo(x,y);shape.lineTo(a,b);shape.closePath()
   const g=new T.ExtrudeGeometry(shape,{depth:.105,bevelThickness:.024,bevelSize:.012,bevelSegments:2})
   const m=new T.MeshStandardMaterial({transparent:true,opacity:.78,roughness:.19,metalness:.44,side:T.DoubleSide})
   const mesh=new T.Mesh(g,m)
   mesh.scale.setScalar(.955);mesh.position.set((x+a)*.022,(y+b)*.022,0)
   const edge=new T.LineSegments(new T.EdgesGeometry(g,50),new T.LineBasicMaterial({color:0x8deaff,transparent:true,opacity:.78}))
   mesh.add(edge);root.add(mesh)
   return mesh
 })
 const core=new T.Mesh(new T.IcosahedronGeometry(.24,1),new T.MeshBasicMaterial({color:0xc8ffff,wireframe:true}))
 core.position.z=.34;root.add(core)
 for(let i=0;i<3;i++){
   const ring=new T.Mesh(new T.TorusGeometry(1.47+.084*i,.009,6,rich?112:60,5.55),new T.MeshBasicMaterial({color:i===1?0xa98cff:0x40e9ff,transparent:true,opacity:.69}))
   ring.rotation.set(i*.36,i*.17,i*2);halo.add(ring)
 }
 const points=new T.BufferGeometry().setFromPoints(Array.from({length:rich?88:28},(_,i)=>new T.Vector3().setFromSphericalCoords(1.6,Math.acos(1-2*(i+.5)/(rich?88:28)),i*2.39996)))
 halo.add(new T.Points(points,new T.PointsMaterial({color:0x8cfbff,size:.023})))
 let visible=false,frame=0,last=0,t=0,spin=false,rotation=0,zoom=1
 function wake(){if(visible&&!document.hidden&&!frame)frame=requestAnimationFrame(draw)}
 function draw(now:number){
   frame=0
   if(!visible||document.hidden)return
   if(spin&&now-last<(rich?15:32)){wake();return}
   if(spin)t+=Math.min(60,now-last)/1000
   last=now
   const size=Math.min(rich?900:550,Math.round(canvas.clientWidth*Math.min(rich?1.5:1,devicePixelRatio)))
   if(size&&canvas.width!==size)renderer.setSize(size,size,false)
   root.rotation.set(.09*Math.sin(t),rotation+.19*Math.sin(t*.6),0)
   root.position.y=.04*Math.sin(t*1.4)
   cam.zoom=zoom;cam.updateProjectionMatrix()
   core.rotation.set(t*.32,t*.9,0);halo.rotation.z=t*.19
   renderer.render(scene,cam)
   if(spin)wake()
 }
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;wake()})
 const resize=new ResizeObserver(wake)
 resize.observe(canvas);observer.observe(canvas)
 const ray=new T.Raycaster()
 function hit(e:MouseEvent){
   const box=canvas.getBoundingClientRect()
   ray.setFromCamera(new T.Vector2(2*(e.clientX-box.left)/box.width-1,1-2*(e.clientY-box.top)/box.height),cam)
   const obj=ray.intersectObjects(plates,false)[0]?.object
   if(obj)pick(plates.findIndex(p=>p===obj))
 }
 canvas.addEventListener('click',hit)
 canvas.addEventListener('webglcontextlost',fail)
 document.addEventListener('visibilitychange',wake)
 return {
   update(index:number,colors:string,play:boolean,angle:number,scale:number,rings:boolean){
     plates.forEach((p,i)=>{
       p.material.color.set(colors.split(',')[i]);p.position.z=i===index ? .17 : 0
       p.material.emissive.set(i===index?0x1766a3:0x030a21)
     })
     halo.visible=rings;spin=play;rotation=angle*Math.PI/180;zoom=scale;wake()
   },
   dispose(){
     cancelAnimationFrame(frame);observer.disconnect();resize.disconnect()
     canvas.removeEventListener('click',hit);canvas.removeEventListener('webglcontextlost',fail)
     document.removeEventListener('visibilitychange',wake)
     root.traverse(obj=>{if(obj instanceof T.Mesh||obj instanceof T.Line||obj instanceof T.Points){
       obj.geometry.dispose();obj.material.dispose()
     }})
     renderer.dispose()
   }
 }
}
export default function GuardShield({motion,rich,index,pick,colors}:{motion:boolean;rich:boolean;index:number;pick:(i:number)=>void;colors:string}){
 const ref=useRef<HTMLCanvasElement>(null),engine=useRef<ReturnType<typeof create>|null>(null)
 const [spin,play]=useState(true),[rings,toggle]=useState(true),[angle,rotate]=useState(0),[scale,zoom]=useState(1)
 const [quality,change]=useState('Auto'),[failed,fail]=useState(false)
 const high=quality==='High'||quality==='Auto'&&rich
 useEffect(()=>{
   if(!ref.current||failed)return
   try{engine.current=create(ref.current,high,pick,()=>fail(true))}
   catch{const id=requestAnimationFrame(()=>fail(true));return ()=>cancelAnimationFrame(id)}
   return ()=>{engine.current?.dispose();engine.current=null}
 },[failed,high,pick])
 useEffect(()=>{engine.current?.update(index,colors,motion&&spin,angle,scale,rings)},[failed,high,index,colors,motion,spin,angle,scale,rings])
 return <div className="gd-shield">
 {failed?<p>3D unavailable. Use the category list. <button onClick={()=>fail(false)}>Retry 3D</button></p>:<>
 <canvas key={String(high)} ref={ref} aria-label="Protection shield. Choose a segment or use the category list."/>
 <div className="cy-row">
 {motion&&<button onClick={()=>play(!spin)}>{spin?'Pause shield':'Resume shield'}</button>}
 <button aria-pressed={rings} onClick={()=>toggle(!rings)}>Orbit layers</button>
 <button onClick={()=>{rotate(0);zoom(1);toggle(true);play(true);change('Auto')}}>Reset view</button>
 <select aria-label="Shield quality" value={quality} onChange={e=>change(e.target.value)}>{['Auto','Low','High'].map(s=><option key={s}>{s}</option>)}</select></div>
 <div className="gd-pair"><label>Rotate<input type="range" min="-180" max="180" value={angle} onChange={e=>rotate(+e.target.value)}/></label>
 <label>Zoom<input type="range" min=".7" max="1.45" step=".05" value={scale} onChange={e=>zoom(+e.target.value)}/></label></div></>}
 <small>Selected · {areas[index]} · Grey unknown · Violet partial · Amber attention · Emerald self-reported complete · Cyan API response</small>
 </div>
}
