import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import {Vector2,type Group,type WebGLProgramParametersWithUniforms} from 'three'
import type {SceneSettings} from '../types'
import {Spring,damp,type Movement} from '../utils/motion'
import { clampFrameDelta } from '../utils/frame'

interface ParticleFieldProps {
  settings:SceneSettings
  motion:Movement
  count: number
  size: number
  color: string
  brightness: number
  active: boolean
}

function randomUnit(seed: number) {
  const value = Math.sin(seed * 127.1) * 43758.5453
  return value - Math.floor(value)
}

export function ParticleField({ motion,settings,count, size, color, brightness, active }: ParticleFieldProps) {
  const group = useRef<Group>(null)
  const field = useRef({
    pointer:{value:new Vector2()}, strength:{value:0}, noise:{value:0}, phase:{value:0},
    x:new Spring(),y:new Spring()
  })
  function inject(shader:WebGLProgramParametersWithUniforms){
    const f=field.current
    Object.assign(shader.uniforms,{uCursor:f.pointer,uPull:f.strength,uNoise:f.noise,uPhase:f.phase})
    shader.vertexShader='uniform vec2 uCursor; uniform float uPull, uNoise, uPhase;\n'+shader.vertexShader.replace(
      '#include <project_vertex>', `#include <project_vertex>
      vec2 diff=uCursor-gl_Position.xy/max(gl_Position.w,.001);
      float influence=max(.0,1.-dot(diff,diff)*3.);
      vec2 breeze=vec2(sin(uPhase+position.y*2.),cos(uPhase*.69+position.x*2.));
      gl_Position.xy+=gl_Position.w*(diff*influence*influence*uPull+breeze*uNoise);`)
  }
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3)
    for (let index = 0; index < count; index += 1) {
      const seed = index + 1
      values[index * 3] = (randomUnit(seed) - 0.5) * 8.5
      values[index * 3 + 1] = (randomUnit(seed * 2.13) - 0.5) * 6.2
      values[index * 3 + 2] = (randomUnit(seed * 4.77) - 0.5) * 5.5
    }
    return values
  }, [count])

  useFrame(({pointer}, delta) => {
    const f=field.current
    if(!active||!group.current){f.strength.value=0;f.noise.value=0;return}
    const amount=motion.particles?motion.intensity:0
    const frameDelta = clampFrameDelta(delta)
    const step=frameDelta*settings.particleSpeed*settings.animationSpeed
    const x=f.x.step(pointer.x,frameDelta,10),y=f.y.step(pointer.y,frameDelta,10)
    f.pointer.value.set(x,y)
    const velocity=Math.min(1,Math.hypot(f.x.velocity,f.y.velocity)*.12)
    f.strength.value=amount*settings.attraction*(.55+.45*velocity)
    f.noise.value=amount*settings.turbulence*.035
    f.phase.value+=step
    group.current.rotation.y+=step*.012
    group.current.position.x+=(x*.16*amount-group.current.position.x)*damp(2,frameDelta)
    group.current.position.y+=(y*.12*amount-group.current.position.y)*damp(2,frameDelta)
  })

  return (
    <group ref={group}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial onBeforeCompile={inject}
          color={color}
          size={0.018 * size}
          sizeAttenuation
          transparent
          opacity={brightness * 0.72}
          depthWrite={false}
        />
      </points>
    </group>
  )
}
