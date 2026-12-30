import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import type { Group } from 'three'
import { clampFrameDelta } from '../../utils/frame'

export function Orbit({
  radius,
  color,
  tilt,
  rate,
  active,
  direction,
}: {
  radius: number
  color: string
  tilt: [number, number, number]
  rate: number
  active: boolean
  direction: 1 | -1
}) {
  const ref = useRef<Group>(null)
  useFrame((_, delta) => {
    if (active && ref.current) {
      ref.current.rotation.z += clampFrameDelta(delta) * rate * direction
    }
  })

  return (
    <group ref={ref} rotation={tilt}>
      <mesh>
        <torusGeometry args={[radius, 0.006, 5, 96]} />
        <meshBasicMaterial color={color} transparent opacity={0.75} depthWrite={false} />
      </mesh>
      <mesh position={[radius, 0, 0]}>
        <sphereGeometry args={[0.04, 10, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  )
}
