import { useEffect, useMemo, useRef } from 'react'
import { Color, Object3D, type InstancedMesh } from 'three'
import { Orbit } from './Orbit'
import type { VisualizationProps } from './types'

export default function DnaObject({ settings, theme, active }: VisualizationProps) {
  const beads = useMemo(() => {
    const points: Array<[number, number, number, boolean]> = []
    for (let index = 0; index < 36; index += 1) {
      const progress = index / 35
      const y = (progress - 0.5) * 2.65
      const angle = progress * Math.PI * 4.4
      points.push([Math.cos(angle) * 0.55, y, Math.sin(angle) * 0.55, false])
      points.push([Math.cos(angle + Math.PI) * 0.55, y, Math.sin(angle + Math.PI) * 0.55, true])
    }
    return points
  }, [])
  const connectors = useMemo(() => {
    const values: number[] = []
    for (let index = 0; index < 36; index += 3) {
      const progress = index / 35
      const angle = progress * Math.PI * 4.4
      const y = (progress - 0.5) * 2.65
      values.push(
        Math.cos(angle) * 0.55, y, Math.sin(angle) * 0.55,
        Math.cos(angle + Math.PI) * 0.55, y, Math.sin(angle + Math.PI) * 0.55,
      )
    }
    return new Float32Array(values)
  }, [])
  const instances = useRef<InstancedMesh>(null)

  useEffect(() => {
    const mesh = instances.current
    if (!mesh) return
    const transform = new Object3D()
    beads.forEach(([x, y, z, alternate], index) => {
      transform.position.set(x, y, z)
      transform.scale.setScalar(0.048)
      transform.updateMatrix()
      mesh.setMatrixAt(index, transform.matrix)
      mesh.setColorAt(index, new Color(alternate ? settings.secondaryColor : settings.color))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [beads, settings.color, settings.secondaryColor])

  return (
    <group>
      <instancedMesh ref={instances} args={[undefined, undefined, beads.length]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshBasicMaterial toneMapped={false} transparent opacity={settings.transparency} />
      </instancedMesh>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[connectors, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          color={settings.secondaryColor}
          transparent
          opacity={0.5 * settings.transparency}
        />
      </lineSegments>
      <Orbit
        radius={1.28}
        color={theme.accent}
        tilt={[1.25, 0.2, 0.4]}
        rate={0.08 * settings.orbitSpeed}
        active={active}
        direction={settings.rotationDirection}
      />
    </group>
  )
}
