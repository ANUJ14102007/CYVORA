import type { VisualizationProps } from './types'

export default function TorusObject({ settings, theme, quality }: VisualizationProps) {
  const tubeSegments = Math.max(48, Math.round(112 * quality))
  const ringSegments = Math.max(32, Math.round(96 * quality))
  return (
    <group>
      <mesh>
        <torusKnotGeometry args={[0.7, 0.19, tubeSegments, 12, 2, 5]} />
        <meshBasicMaterial
          color={settings.color}
          wireframe={settings.wireframe}
          transparent
          opacity={(settings.wireframe ? settings.wireframeIntensity : 0.78) * settings.transparency}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[0.8, 0.3, 0.6]}>
        <torusGeometry args={[1.23, 0.012, 6, ringSegments]} />
        <meshBasicMaterial color={settings.secondaryColor} transparent opacity={0.62 * settings.transparency} />
      </mesh>
      <mesh rotation={[0.3, 0.8, 0.1]}>
        <torusGeometry args={[1.4, 0.006, 5, ringSegments]} />
        <meshBasicMaterial color={theme.accent} transparent opacity={0.52 * settings.transparency} />
      </mesh>
    </group>
  )
}
