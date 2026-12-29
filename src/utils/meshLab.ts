import {BufferGeometry,Float32BufferAttribute,LatheGeometry,Vector2} from 'three'
let mesh:BufferGeometry|null=null
const listeners=new Set<()=>void>()
export const readMesh=()=>mesh
export function watchMesh(fn:()=>void){listeners.add(fn);return ()=>{listeners.delete(fn)}}
export function replaceMesh(next:BufferGeometry|null){
 const old=mesh
 mesh=next
 listeners.forEach(fn=>fn())
 old?.dispose()
}
// Parse positions and polygon faces only. Ignore external references and materials.
export function parseOBJ(text:string){
 const vertices:number[]=[],faces:number[]=[]
 for(const line of text.split('\n')){
  const [tag,...args]=line.split('#')[0].trim().split(/\s+/)
  if(tag==='v'){
   const coords=args.slice(0,3).map(Number)
   if(coords.length!==3||coords.some(n=>!Number.isFinite(n)||Math.abs(n)>1e8))throw Error()
   vertices.push(...coords)
  }else if(tag==='f'){
   if(args.length<3||args.length>256)throw Error()
   const ids=args.map(a=>{
    const i=Number(a.split('/')[0]),id=i<0?vertices.length/3+i:i-1
    if(!Number.isInteger(id)||id<0||id>=vertices.length/3)throw Error()
    return id
   })
   for(let i=2;i<ids.length;i++)faces.push(ids[0],ids[i-1],ids[i])
  }
  if(vertices.length>300000||faces.length>300000)throw Error()
 }
 if(!faces.length)throw Error()
 const g=new BufferGeometry()
 g.setAttribute('position',new Float32BufferAttribute(vertices,3));g.setIndex(faces)
 g.center();g.computeBoundingSphere()
 const radius=g.boundingSphere!.radius
 if(!radius)throw Error()
 g.scale(1/radius,1/radius,1/radius)
 return g
}
export function sculpt(base:BufferGeometry|null,segments:number,waist:number,twist:number,taper:number,ridges:number){
 const g=base?base.clone():new LatheGeometry(Array.from({length:33},(_,i)=>{
  const t=i/32
  return new Vector2(.65+waist*Math.cos((t-.5)*Math.PI*2),2*t-1)
 }),segments)
 const p=g.getAttribute('position')
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=y*twist
  const scale=(1+taper*y)*(1+ridges*Math.cos(6*Math.atan2(x,z)))
  p.setXYZ(i,scale*(x*Math.cos(a)-z*Math.sin(a)),y,scale*(z*Math.cos(a)+x*Math.sin(a)))
 }
 g.computeVertexNormals();g.computeBoundingSphere()
 return g
}
