import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { AdditiveBlending, type Group } from 'three'
import { Orbit } from './Orbit'
import type { VisualizationProps } from './types'
import { clampFrameDelta } from '../../utils/frame'

export default function BlackHoleObject({ settings, theme, active, quality }: VisualizationProps) {
  const disk = useRef<Group>(null)
  useFrame((_, delta) => {
    if (active && disk.current) {
      disk.current.rotation.z += clampFrameDelta(delta) * settings.orbitSpeed * settings.rotationDirection * 0.22
    }
  })

  return (
    <group>
      <group rotation={[1.16,.1,.2]}>
        {Array.from({length: Math.max(3,Math.round(7*quality))},(_,i)=>
          <mesh key={i} rotation={[0,0,i*1.82]}>
            <ringGeometry args={[.64+i*.105,.69+i*.105,64,1,0,Math.PI*1.64]}/>
            <meshBasicMaterial color={i%2?settings.secondaryColor:settings.color} transparent
              opacity={settings.transparency*settings.glowIntensity*.64} blending={AdditiveBlending} depthWrite={false} side={2}/>
          </mesh>)}
      </group>
      <group ref={disk} rotation={[0.62, 0.16, 0]}>
        <mesh>
          <torusGeometry args={[0.92, 0.18, 10, Math.max(40, Math.round(112 * quality))]} />
          <meshBasicMaterial
            color={settings.color}
            transparent
            opacity={settings.transparency * 0.76}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[0, 0, 0.12]}>
          <torusGeometry args={[1.14, 0.035, 6, Math.max(40, Math.round(112 * quality))]} />
          <meshBasicMaterial
            color={settings.secondaryColor}
            transparent
            opacity={0.76 * settings.transparency}
          />
        </mesh>
        <mesh rotation={[0, 0, -0.08]}>
          <torusGeometry args={[1.4, 0.012, 5, Math.max(40, Math.round(112 * quality))]} />
          <meshBasicMaterial color={theme.accent} transparent opacity={0.52 * settings.transparency} />
        </mesh>
      </group>
      <mesh>
        <sphereGeometry args={[0.57, Math.max(20, Math.round(48 * quality)), Math.max(16, Math.round(32 * quality))]} />
        <meshBasicMaterial color="#01030a" transparent opacity={settings.transparency} />
      </mesh>
      <mesh scale={1.08}>
        <sphereGeometry args={[0.57, Math.max(16, Math.round(32 * quality)), Math.max(12, Math.round(24 * quality))]} />
        <meshBasicMaterial
          color={settings.color}
          wireframe
          transparent
          opacity={settings.wireframe ? settings.wireframeIntensity * 0.32 * settings.transparency : 0}
          depthWrite={false}
        />
      </mesh>
      <Orbit
        radius={1.58}
        color={settings.secondaryColor}
        tilt={[1.2, 0.2, 0.4]}
        rate={settings.orbitSpeed * 0.08}
        active={active}
        direction={settings.rotationDirection}
      />
    </group>
  )
}
