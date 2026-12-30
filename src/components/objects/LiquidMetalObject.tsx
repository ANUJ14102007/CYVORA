import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { Color, type Group } from 'three'
import { Orbit } from './Orbit'
import type { VisualizationProps } from './types'
import { clampFrameDelta } from '../../utils/frame'

export default function LiquidMetalObject({ settings, active, quality }: VisualizationProps) {
  const liquid = useRef<Group>(null)
  const color = useMemo(() => new Color(settings.color), [settings.color])
  const secondary = useMemo(() => new Color(settings.secondaryColor), [settings.secondaryColor])

  useFrame((state, delta) => {
    if (!active || !liquid.current) return
    const frameDelta = clampFrameDelta(delta)
    liquid.current.rotation.y += frameDelta * settings.rotationSpeed * settings.rotationDirection * 0.18
    liquid.current.rotation.x += (state.pointer.y * 0.08 - liquid.current.rotation.x) * frameDelta * 0.4
    const pulse = 1 + Math.sin(state.clock.elapsedTime * settings.animationSpeed) * 0.018 * settings.distortion
    liquid.current.scale.setScalar(pulse)
  })

  return (
    <group>
      <directionalLight position={[3, 4, 2]} intensity={settings.lightingIntensity * 3} />
      <directionalLight position={[-3, 1, -2]} color={secondary} intensity={settings.lightingIntensity * 4} />
      <group ref={liquid}>
        <mesh>
          <icosahedronGeometry args={[0.92, Math.max(1, Math.round(5 * quality))]} />
          <meshPhysicalMaterial
            color={color}
            emissive={secondary}
            emissiveIntensity={settings.glowIntensity * 0.32}
            metalness={0.96}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.08}
            transparent
            opacity={settings.transparency}
          />
        </mesh>
        <mesh scale={1.025}>
          <icosahedronGeometry args={[0.92, Math.max(1, Math.round(2 * quality))]} />
          <meshBasicMaterial
            color={settings.secondaryColor}
            wireframe
            transparent
            opacity={settings.wireframe ? settings.wireframeIntensity * 0.42 * settings.transparency : 0}
            depthWrite={false}
          />
        </mesh>
      </group>
      <Orbit
        radius={1.3}
        color={settings.secondaryColor}
        tilt={[0.9, 0.3, 0.2]}
        rate={settings.orbitSpeed * 0.14}
        active={active}
        direction={settings.rotationDirection}
      />
      <pointLight color={settings.color} intensity={settings.glowIntensity * settings.lightingIntensity} distance={4} />
    </group>
  )
}
