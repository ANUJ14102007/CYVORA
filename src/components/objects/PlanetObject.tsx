import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { HolographicSphere } from '../HolographicSphere'
import { Orbit } from './Orbit'
import type { VisualizationProps } from './types'
import { clampFrameDelta } from '../../utils/frame'

export default function PlanetObject({ settings, theme, active, quality }: VisualizationProps) {
  const planet = useRef<Group>(null)
  useFrame((_, delta) => {
    if (active && planet.current) {
      planet.current.rotation.y += clampFrameDelta(delta) * settings.rotationSpeed * settings.rotationDirection * 0.08
    }
  })
  return (
    <group>
      <group ref={planet} scale={0.78}>
        <HolographicSphere settings={settings} theme={theme} active={active} quality={quality} />
      </group>
      <Orbit
        radius={1.72}
        color={settings.secondaryColor}
        tilt={[1.3, 0.38, 0.2]}
        rate={settings.orbitSpeed * 0.09}
        active={active}
        direction={settings.rotationDirection}
      />
      <mesh rotation={[0.2, 0.6, 0.4]}>
        <torusGeometry args={[1.53, 0.014, 6, Math.max(40, Math.round(112 * quality))]} />
        <meshBasicMaterial color={theme.accent} transparent opacity={0.52 * settings.transparency} />
      </mesh>
    </group>
  )
}
