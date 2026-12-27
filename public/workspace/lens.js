// Render in normalized coordinates so the lens scales with its container.
export function lens(c,size,time,angle,tilt){
  c.save()
  c.scale(size/1000,size/1000)
  const a=time*.52+angle
  c.rotate(-.24+.12*Math.sin(angle)+tilt*.18)
  const glow=c.createRadialGradient(0,0,155,0,0,460)
  ;['#000408','#14ffc875','#04999539','#008cb500'].forEach((v,i)=>glow.addColorStop([0,.14,.45,1][i],v))
  c.fillStyle=glow;c.fillRect(-500,-500,1000,1000)
  c.globalCompositeOperation='lighter'
  const light=c.createLinearGradient(-470,0,470,0)
  ;['#00cdff00','#008aff','#49ffce','#eaffff','#00ffa1','#00ffa500'].forEach((v,i)=>light.addColorStop(i/5,v))
  c.strokeStyle=light
  function stream(k){
    const f=k/64, phase=a*1.5+f*5
    c.beginPath()
    for(let j=-100;j<=100;j++){
      const x=j*4.7,u=j/100
      const y=(f-.5)*(32+42*u*u)+Math.sin(phase+u*6)*12+Math.sin(phase*2-u*11)*4
      const bend=Math.sqrt(Math.max(0,1-(x/226)**2))
      c.lineTo(x,y-bend*(166+35*f)+12*u*u)
    }
    c.stroke()
  }
  for(let k=0;k<64;k++){
    c.lineWidth=k%8?1.35:16;c.globalAlpha=k%8?.13:.045;stream(k)
  }
  for(let k=0;k<68;k++){
    const f=k/68
    c.lineWidth=k%9?1.6:10
    c.globalAlpha=k%9?.12:.045
    c.beginPath()
    for(let j=0;j<=180;j++){
      const b=j*Math.PI/90
      const r=172+f*f*95+f*(16*Math.sin(3*b+a+f*5)+10*Math.cos(5*b-a*2)+7*Math.sin(8*b+a))
      c.lineTo(r*Math.cos(b),r*Math.sin(b))
    }
    c.closePath();c.stroke()
  }
  c.globalAlpha=1;c.globalCompositeOperation='source-over'
  const core=c.createRadialGradient(0,0,80,0,0,174)
  ;['#010509','#021616','#074445','#54ffd1','#f1ffff'].forEach((v,i)=>core.addColorStop([0,.65,.91,.982,1][i],v))
  c.fillStyle=core;c.beginPath();c.arc(0,0,174,0,Math.PI*2);c.fill()
  for(let i=0;i<470;i++){
    const b=i*2.4+a*(1+i%7*.15),r=180+i%137*1.95
    c.fillStyle=i%3?'#92fff78a':'#ffffffdd'
    c.fillRect(r*Math.cos(b),r*Math.sin(b)*(.2+.8*(i%13)/13)+(Math.sin(b)>0?145:0),1+i%2,1)
  }
  c.globalCompositeOperation='lighter'
  for(let i=0;i<32;i++){
    c.globalAlpha=.16;c.lineWidth=i%6?1.4:10
    c.beginPath()
    for(let j=-100;j<=100;j++){
      const u=j/100
      c.lineTo(u*470,(139+i*.88)*Math.exp(-u*u*7)+Math.sin(u*8+a+i*.09)*9+(i-16)*u*u)
    }
    c.stroke()
  }
  c.restore()
  c.save();c.scale(size/1000,size/1000)
  c.shadowColor='#00ffbc';c.shadowBlur=16;c.lineWidth=15;c.strokeStyle='#d8fff7'
  c.stroke(new Path2D('M-99 40 L-56 -47 L-12 40 M-78 8 H-33 M92 -27 A44 44 0 1 0 93 29 V1 H54'))
  c.restore()
}
