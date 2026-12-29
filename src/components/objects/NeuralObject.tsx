import type { VisualizationProps } from './types'

const { nodes: neuralNodes, links: neuralLinks } = createNeuralData()

function createNeuralData() {
  const nodes: number[][] = []
  for (let index = 0; index < 32; index += 1) {
    const ring = Math.floor(index / 8)
    const angle = (index % 8) * Math.PI / 4 + ring * 0.28
    const radius = 0.62 + (ring % 2) * 0.38
    nodes.push([Math.cos(angle) * radius, (ring - 1.5) * 0.5, Math.sin(angle) * radius])
  }
  const lines: number[] = []
  nodes.forEach((point, index) => {
    const next = nodes[(index + 1) % nodes.length]
    const layerNext = nodes[(index + 8) % nodes.length]
    lines.push(...point, ...next, ...point, ...layerNext)
  })
  return { nodes: new Float32Array(nodes.flat()), links: new Float32Array(lines) }
}

export default function NeuralObject({ settings }: VisualizationProps) {
  return (
    <group>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[neuralNodes, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={settings.secondaryColor}
          size={0.055 * settings.particleSize}
          transparent
          opacity={0.9 * settings.transparency}
          depthWrite={false}
        />
      </points>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[neuralLinks, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={settings.color} transparent opacity={0.56 * settings.transparency} />
      </lineSegments>
    </group>
  )
}
