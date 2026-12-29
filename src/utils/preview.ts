import type {SceneObject} from '../types'

// Small line drawings in a 180 × 100 view box. No renderer, textures or frame loop.
const cache=new Map<SceneObject,string>()
const {PI,cos,sin}=Math
const repeat=(n:number,draw:(i:number)=>string)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const point=(x:number,y:number)=>Math.round(x*10)/10+' '+Math.round(y*10)/10
const path=(n:number,draw:(i:number)=>number[])=>repeat(n,i=>{
 const [x,y]=draw(i)
 return (i?'L':'M')+point(x,y)
})
const oval=(x:number,y:number,r:number,h=r,angle=0)=>{
 const a=angle*PI/180
 const dx=r*cos(a),dy=r*sin(a),arc='A'+r+' '+h+' '+angle+' 0 1 '
 return 'M'+point(x+dx,y+dy)+arc+point(x-dx,y-dy)+arc+point(x+dx,y+dy)
}
const cube=(k:number)=>path(7,i=>[
 90+[0,34,34,0,-34,-34,0][i]*k,50+[-39,-19,19,39,19,-19,-39][i]*k
])+path(3,i=>[90+[-34,0,34][i]*k,50+[-19,0,-19][i]*k])+'M90 50L90 '+(50+39*k)
const drawings:Record<SceneObject,()=>string>={
 sphere:()=>repeat(5,i=>oval(90,50,38,5+8*i,8))+repeat(4,i=>oval(90,50,38,6+9*i,98)),
 dna:()=>repeat(2,i=>path(50,j=>[31+j*2.4,50+26*sin(j*.19+i*PI)]))+
  repeat(23,i=>'M'+point(33+i*5,50+26*sin((2+i*5)*.079))+'V'+(50-Math.round(26*sin((2+i*5)*.079)))),
 torus:()=>repeat(22,i=>oval(90+39*cos(i*PI/11),50+20*sin(i*PI/11),13,17,i*8)),
 galaxy:()=>oval(90,50,4)+repeat(8,i=>path(46,j=>{
  const t=j*.105+Math.floor(i/2)*PI*.5+i%2*.16
  return [90+1.39*j*cos(t),50+j*.79*sin(t)+j*.2*cos(t)]
 })),
 cube:()=>cube(1)+cube(.68),
 neural:()=>repeat(4,i=>repeat(4,j=>oval(36+i*36,20+j*20,3.2)))+
  repeat(3,i=>repeat(4,j=>repeat(4,k=>'M'+(39+i*36)+' '+(20+j*20)+'L'+(69+i*36)+' '+(20+k*20)))),
 atom:()=>oval(90,50,6)+repeat(3,i=>oval(90,50,44,14,i*60)+oval(90+44*cos(i*PI/3),50+44*sin(i*PI/3),2.8)),
 wave:()=>repeat(10,i=>path(36,j=>[21+j*3.5+i*1.9,27+5*i+14*sin(j*.25+.26*i)+4*cos(.34*i+j*.44)])),
 liquid:()=>repeat(9,i=>path(43,j=>{
  const t=j*PI/21,r=35-i*2.7+6*sin(3*t+.4*i)+2*cos(7*t)
  return [90+1.12*r*cos(t),50+r*sin(t)]
 })),
 blackhole:()=>oval(90,50,23)+repeat(6,i=>oval(90,50,39+i*5,5+i,-13))+
  'M47 63C63 57 48 25 84 18S120 38 131 40',
 solar:()=>oval(90,50,10)+repeat(5,i=>oval(90,50,22+11*i,10+3*i,-14)+oval(90+(22+i*11)*cos(i*2),50+(10+i*3)*sin(i*2)-(22+i*11)*.24*cos(i*2),2+i*.65)),
 planet:()=>oval(90,50,31)+repeat(4,i=>oval(90,50,52+i*4,9+i,-17))+oval(90,50,31,13,-17),
 tesseract:()=>cube(1)+cube(.46)+'M56 31L74 41M56 69L74 59M124 31L106 41M124 69L106 59M90 11V32M90 89V68M74 59L106 41M106 59L74 41',
 mobius:()=>repeat(10,i=>path(49,j=>{
  const a=j*PI/24,r=41+(i-4.5)*4*cos(a/2)
  return [90+r*cos(a),50+19*sin(2*a)+(i-4.5)*4*sin(a/2)]
 })),
 magnetic:()=>repeat(2,i=>repeat(7,j=>oval(90+(i?1:-1)*(13+j*3),50,10+j*4,13+j*4)))+'M85 30H95V70H85Z',
 rings:()=>repeat(6,i=>oval(90,50,40,15+i*2,30*i)),
 fractal:()=>repeat(3,k=>repeat(6,i=>{
  const a=i*PI/3,r=15+k*10
  const x=90+r*cos(a),y=50+r*sin(a)
  return path(7,j=>[x+(12-k*3)*cos(j*PI/3),y+(12-k*3)*sin(j*PI/3)])
 })),
 reactor:()=>repeat(3,i=>oval(90,50,8+13*i))+repeat(24,i=>path(2,j=>[90+(30+j*11)*cos(i*PI/12),50+(30+j*11)*sin(i*PI/12)])),
 tornado:()=>repeat(12,i=>oval(90+Math.sin(i*.51)*7,14+6.5*i,46-i*3.6,8-i*.48,-6)),
 cluster:()=>repeat(5,i=>{
  const x=34+i*27,h=[39,22,7,28,45][i]
  return path(7,j=>[x+[0,12,12,0,-12,-12,0][j],[h,h+19,78,86,78,h+19,h][j]])+'M'+x+' '+h+'V86M'+(x-12)+' '+(h+19)+'l12 6 12 -6'
 }),
 world:()=>oval(90,50,37)+'M56 36L69 35L73 25L93 27L87 38L97 42L80 48L75 59L62 54M91 54L111 46L124 53L107 66L97 80Z'+oval(90,50,40,40)+'M71 20Q105 12 117 44M59 64Q81 83 101 76',
 gravity:()=>oval(67,52,11)+oval(117,47,8)+repeat(5,i=>path(53,j=>{
  const t=j*PI/26
  return [91+(40+5*i)*cos(t),50+(34+7*i)*cos(t)*sin(t)-8*cos(t)]
 }))
}
export function drawing(id:SceneObject){
 if(!cache.has(id))cache.set(id,drawings[id]())
 return cache.get(id)
}
