import * as T from 'three'
import type {Country} from './atlas'

const rad=Math.PI/180
function point(c:Country){
  return new T.Vector3().setFromSphericalCoords(1,(90-c.lat)*rad,c.lon*rad)
}

export function earthRenderer(canvas:HTMLCanvasElement,data:Country[],rich:boolean,fail:()=>void){
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:rich})
  if(!gl)throw Error('WebGL unavailable')
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true})
  const scene=new T.Scene(),world=new T.Group()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,12)
  camera.position.z=4
  scene.add(world)
  const surface=document.createElement('canvas')
  const w=surface.width=rich?2048:1024,h=surface.height=w/2
  const ctx=surface.getContext('2d')!
  const shapes=data.map(country=>{
    const path=new Path2D()
    for(const ring of country.rings){
      ring.forEach(([lon,lat],i)=>{
        const x=w*(lon+180)/360,y=h*(90-lat)/180
        if(i)path.lineTo(x,y)
        else path.moveTo(x,y)
      })
      path.closePath()
    }
    return path
  })
  const map=new T.CanvasTexture(surface)
  map.colorSpace=T.SRGBColorSpace
  const sphere=new T.SphereGeometry(1,rich?96:48,rich?64:32)
  const land=new T.MeshLambertMaterial({map})
  const earth=new T.Mesh(sphere,land)
  earth.rotation.y=-Math.PI/2
  world.add(earth)
  const light=new T.DirectionalLight(0xffffff,2.8),ambient=new T.AmbientLight(0xd6ecff,1)
  world.add(light);scene.add(ambient)
  const edge=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying float rim;void main(){rim=pow(1.-abs((normalMatrix*normal).z),3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float rim;void main(){gl_FragColor=vec4(.16,.83,1.,rim);}'})
  const halo=new T.Mesh(sphere,edge)
  halo.scale.setScalar(1.003);scene.add(halo)
  const marker=new T.Mesh(new T.SphereGeometry(.018,12,8),new T.MeshBasicMaterial({color:0xffffff}))
  const arc=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0xffc65b,dashSize:.045,gapSize:.025}))
  world.add(marker,arc)
  const ray=new T.Raycaster()
  let last:Country|undefined,from:Country|undefined,grid:boolean|undefined
  function paint(selected:Country|undefined,lines:boolean){
    ctx.fillStyle='#041832';ctx.fillRect(0,0,w,h)
    if(lines){
      ctx.strokeStyle='#153b55'
      for(let i=1;i<12;i++)ctx.strokeRect(i*w/12,0,w,h)
      for(let i=1;i<6;i++)ctx.strokeRect(0,i*h/6,w,h)
    }
    shapes.forEach((shape,i)=>{
      ctx.fillStyle=data[i]===selected?'#00ffab':'#117284';ctx.strokeStyle='#7be7ec'
      ctx.fill(shape,'evenodd');ctx.stroke(shape)
    })
    map.needsUpdate=true
  }
  canvas.addEventListener('webglcontextlost',fail)
  return {
    draw(yaw:number,pitch:number,zoom:number,night:boolean,selected:Country|undefined,origin:Country|undefined,lines:boolean,time:number){
      const size=Math.min(rich?1200:720,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,rich?1.65:1.15)))
      if(size&&size!==canvas.width)renderer.setSize(size,size,false)
      if(last!==selected||lines!==grid)paint(selected,lines)
      if(last!==selected||origin!==from){
        marker.visible=!!selected
        if(selected)marker.position.copy(point(selected))
        arc.visible=!!origin&&!!selected&&origin!==selected
        if(origin&&selected&&arc.visible){
          const a=point(origin),b=point(selected)
          arc.geometry.dispose()
          arc.geometry=new T.BufferGeometry().setFromPoints(Array.from({length:81},(_,i)=>{
            const t=i/80
            return a.clone().lerp(b,t).normalize().multiplyScalar(1.006+.14*Math.sin(t*Math.PI))
          }))
          arc.computeLineDistances()
        }
      }
      last=selected;from=origin;grid=lines
      world.rotation.set(pitch*rad,-yaw*rad,0,'XYZ')
      camera.zoom=.89*zoom;camera.updateProjectionMatrix()
      const date=new Date(time),day=(time-Date.UTC(date.getUTCFullYear(),0,0))/86400000
      light.position.setFromSphericalCoords(2,(90-23.44*Math.sin((day-81)*Math.PI/182.625))*rad,(180-360*(day%1))*rad)
      light.visible=night;ambient.intensity=night?1.15:3.5
      renderer.render(scene,camera)
    },
    hit(x:number,y:number){
      ray.setFromCamera(new T.Vector2(2*x-1,1-2*y),camera)
      const uv=ray.intersectObject(earth,false)[0]?.uv
      if(uv)return data[shapes.findIndex(path=>ctx.isPointInPath(path,uv.x*w,(1-uv.y)*h,'evenodd'))]
    },
    dispose(){
      canvas.removeEventListener('webglcontextlost',fail)
      for(const obj of [map,sphere,edge,land,arc.geometry,arc.material,marker.geometry,marker.material])obj.dispose()
      renderer.dispose()
    }
  }
}
