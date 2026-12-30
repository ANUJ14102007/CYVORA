import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import type { Group } from 'three'
import type { VisualizationProps } from './types'
import { clampFrameDelta } from '../../utils/frame'

export default function GalaxyObject({ settings, active, quality }: VisualizationProps) {
  const cloud = useRef<Group>(null)
  const count = Math.min(settings.particleDensity, 900)
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3)
    for (let index = 0; index < count; index += 1) {
      const arm = index % 4
      const progress = (index / count) ** 0.72
      const angle = progress * Math.PI * 5 + arm * (Math.PI / 2)
      const spread = Math.sin(index * 17.31) * 0.08
      values[index * 3] = Math.cos(angle) * (progress * 1.45 + spread)
      values[index * 3 + 1] = Math.sin(index * 7.18) * 0.16
      values[index * 3 + 2] = Math.sin(angle) * (progress * 1.45 + spread)
    }
    return values
  }, [count])
  useFrame((_, delta) => {
    if (active && cloud.current) {
      cloud.current.rotation.y += clampFrameDelta(delta) * 0.11 * settings.orbitSpeed * settings.rotationDirection
    }
  })

  return (
    <group ref={cloud}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={settings.color}
          size={0.024 * settings.particleSize}
          transparent
          opacity={0.9 * settings.transparency}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
      <mesh>
        <sphereGeometry args={[0.18, Math.max(10, Math.round(16 * quality)), Math.max(8, Math.round(12 * quality))]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={settings.transparency} />
      </mesh>
    </group>
  )
}
