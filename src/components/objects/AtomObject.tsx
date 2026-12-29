import { Orbit } from './Orbit'
import type { VisualizationProps } from './types'

export default function AtomObject({ settings, theme, active }: VisualizationProps) {
  return (
    <group>
      <mesh>
        <icosahedronGeometry args={[0.32, 2]} />
        <meshBasicMaterial
          color="#ffffff"
          wireframe={settings.wireframe}
          transparent
          opacity={0.9 * settings.wireframeIntensity * settings.transparency}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.18, 20, 16]} />
        <meshBasicMaterial color={settings.color} transparent opacity={settings.transparency} />
      </mesh>
      <Orbit
        radius={0.98}
        color={settings.color}
        tilt={[0.25, 0.1, 0]}
        rate={0.34 * settings.orbitSpeed}
        active={active}
        direction={settings.rotationDirection}
      />
      <Orbit
        radius={1.15}
        color={settings.secondaryColor}
        tilt={[1.2, 0.6, 0.8]}
        rate={-0.24 * settings.orbitSpeed}
        active={active}
        direction={settings.rotationDirection}
      />
      <Orbit
        radius={1.3}
        color={theme.accent}
        tilt={[0.7, 1.25, 0.2]}
        rate={0.18 * settings.orbitSpeed}
        active={active}
        direction={settings.rotationDirection}
      />
    </group>
  )
}
