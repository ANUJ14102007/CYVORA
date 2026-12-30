import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import type { VisualizationProps } from './types'
import { clampFrameDelta } from '../../utils/frame'

const bodies = [
  { radius: 0.29, orbit: 0.62, color: '#67e8f9', rate: 1.1 },
  { radius: 0.19, orbit: 0.93, color: '#fbbf24', rate: 0.78 },
  { radius: 0.25, orbit: 1.27, color: '#60a5fa', rate: 0.56 },
  { radius: 0.15, orbit: 1.58, color: '#fb7185', rate: 0.4 },
  { radius: 0.34, orbit: 1.94, color: '#c084fc', rate: 0.27 },
]

function OrbitingBody({
  radius,
  orbit,
  color,
  rate,
  active,
  speed,
  transparency,
  quality,
}: {
  radius: number
  orbit: number
  color: string
  rate: number
  active: boolean
  speed: number
  transparency: number
  quality: number
}) {
  const group = useRef<Group>(null)
  useFrame((_, delta) => {
    if (active && group.current) {
      group.current.rotation.y += clampFrameDelta(delta) * rate * speed
    }
  })

  return (
    <group ref={group}>
      <mesh position={[orbit, 0, 0]}>
        <sphereGeometry args={[radius, Math.max(12, Math.round(20 * quality)), Math.max(10, Math.round(16 * quality))]} />
        <meshBasicMaterial color={color} transparent opacity={transparency} />
      </mesh>
    </group>
  )
}

export default function SolarSystemObject({ settings, active, quality }: VisualizationProps) {
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.38, Math.max(16, Math.round(32 * quality)), Math.max(12, Math.round(24 * quality))]} />
        <meshBasicMaterial color={settings.color} transparent opacity={settings.transparency} />
      </mesh>
      <pointLight
        color={settings.color}
        intensity={settings.lightingIntensity * settings.glowIntensity}
        distance={5}
      />
      {bodies.map((body) => (
        <group key={body.orbit}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[body.orbit, 0.003, 4, Math.max(32, Math.round(96 * quality))]} />
            <meshBasicMaterial
              color={settings.secondaryColor}
              transparent
              opacity={0.34 * settings.transparency}
            />
          </mesh>
          <OrbitingBody
            {...body}
            active={active}
            speed={settings.orbitSpeed * settings.rotationDirection}
            transparency={settings.transparency}
            quality={quality}
          />
        </group>
      ))}
    </group>
  )
}
