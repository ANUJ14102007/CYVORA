import { Orbit } from './Orbit'
import type { VisualizationProps } from './types'

export default function CubeObject({ settings, active }: VisualizationProps) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[1.42, 1.42, 1.42, 4, 4, 4]} />
        <meshBasicMaterial
          color={settings.color}
          wireframe
          transparent
          opacity={settings.wireframe ? 0.72 * settings.wireframeIntensity * settings.transparency : 0}
          depthWrite={false}
        />
      </mesh>
      <mesh scale={0.68} rotation={[0.3, 0.45, 0]}>
        <octahedronGeometry args={[1, 1]} />
        <meshBasicMaterial
          color={settings.secondaryColor}
          wireframe
          transparent
          opacity={settings.wireframe ? 0.42 * settings.wireframeIntensity * settings.transparency : 0}
          depthWrite={false}
        />
      </mesh>
      <mesh>
        <boxGeometry args={[0.93, 0.93, 0.93, 2, 2, 2]} />
        <meshBasicMaterial color={settings.color} transparent opacity={0.07 * settings.transparency} />
      </mesh>
      <Orbit
        radius={1.42}
        color={settings.secondaryColor}
        tilt={[0.3, 0.6, 0.4]}
        rate={0.16 * settings.orbitSpeed}
        active={active}
        direction={settings.rotationDirection}
      />
    </group>
  )
}
