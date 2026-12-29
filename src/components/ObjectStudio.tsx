import {useSyncExternalStore} from 'react'
import {readMesh,watchMesh} from '../utils/meshLab'
import { useFrame } from '@react-three/fiber'
import { lazy, Suspense, useEffect, useMemo, useRef } from 'react'
import type { ComponentType, LazyExoticComponent } from 'react'
import {
  AdditiveBlending,
  Color,
  Object3D,
  type Group,
  type InstancedMesh,
} from 'three'
import type { SceneSettings, SceneObject, ThemeDefinition } from '../types'
import {damp,timing,type Movement} from '../utils/motion'
import { clampFrameDelta } from '../utils/frame'
import type { VisualizationProps } from './objects/types'

import {Surface} from './Surface'
const extended=lazy(()=>import('./objects/Extensions'))
const visualizations = {
  world: lazy(()=>import('./objects/OceanPlanet')),
  gravity: lazy(()=>import('./objects/BinaryGravity')),
 tesseract:extended, mobius:extended, magnetic:extended, rings:extended, fractal:extended, reactor:extended, tornado:extended, cluster:extended,
  sphere: lazy(() => import('./objects/SphereObject')),
  dna: lazy(() => import('./objects/DnaObject')),
  torus: lazy(() => import('./objects/TorusObject')),
  galaxy: lazy(() => import('./objects/GalaxyObject')),
  cube: lazy(() => import('./objects/CubeObject')),
  neural: lazy(() => import('./objects/NeuralObject')),
  atom: lazy(() => import('./objects/AtomObject')),
  wave: lazy(() => import('./objects/WaveObject')),
  liquid: lazy(() => import('./objects/LiquidMetalObject')),
  blackhole: lazy(() => import('./objects/BlackHoleObject')),
  solar: lazy(() => import('./objects/SolarSystemObject')),
  planet: lazy(() => import('./objects/PlanetObject')),
} satisfies Record<SceneObject, LazyExoticComponent<ComponentType<VisualizationProps>>>

import {getLevel} from '../hooks/useInterfaceAudio'
interface ObjectStudioProps {
  motion: Movement
  reactive:boolean
  settings: SceneSettings
  theme: ThemeDefinition
  active: boolean
  cinematic: boolean
  quality: number
}

function TrailParticles({
  settings,
  active,
  quality,
}: {
  settings: SceneSettings
  active: boolean
  quality: number
}) {
  const trails = useRef<Group>(null)
  const positions = useMemo(() => {
    const count = Math.max(32, Math.round(96 * quality))
    const values = new Float32Array(count * 3)
    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2
      const radius = 1.12 + Math.sin(index * 4.3) * 0.07
      values[index * 3] = Math.cos(angle) * radius
      values[index * 3 + 1] = Math.sin(angle * 2.2) * 0.52
      values[index * 3 + 2] = Math.sin(angle) * radius
    }
    return values
  }, [quality])
  useFrame((_, delta) => {
    if (active && trails.current) {
      trails.current.rotation.y += clampFrameDelta(delta) * settings.particleSpeed * settings.orbitSpeed * settings.rotationDirection * 0.16
    }
  })
  return (
    <group ref={trails}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={settings.secondaryColor}
          size={0.025 * settings.particleSize}
          transparent
          opacity={settings.glowIntensity * settings.trailIntensity * 0.74}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </group>
  )
}

function FragmentField({ theme }: { theme: ThemeDefinition }) {
  const ref = useRef<InstancedMesh>(null)
  const transforms = useMemo(() => {
    const dummy = new Object3D()
    const items: Array<{ matrix: Object3D['matrix']; color: Color }> = []
    for (let index = 0; index < 12; index += 1) {
      const angle = index * 2.399
      const radius = 1.58 + (index % 3) * 0.12
      dummy.position.set(Math.cos(angle) * radius, Math.sin(index * 2.7) * 1.3, Math.sin(angle) * radius)
      dummy.rotation.set(angle * 0.4, angle, index * 0.2)
      dummy.scale.setScalar(0.45 + (index % 3) * 0.18)
      dummy.updateMatrix()
      items.push({ matrix: dummy.matrix.clone(), color: new Color(index % 2 ? theme.secondary : theme.accent) })
    }
    return items
  }, [theme.accent, theme.secondary])
  useEffect(() => {
    if (!ref.current) return
    transforms.forEach(({ matrix, color }, index) => {
      ref.current?.setMatrixAt(index, matrix)
      ref.current?.setColorAt(index, color)
    })
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [transforms])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, transforms.length]} frustumCulled>
      <octahedronGeometry args={[0.1, 0]} />
      <meshBasicMaterial transparent opacity={0.5} depthWrite={false} />
    </instancedMesh>
  )
}

export function ObjectStudio({ motion, reactive, settings, theme, active, cinematic, quality }: ObjectStudioProps) {
  const root = useRef<Group>(null)
  const progress = useRef(0)
  const phase=useRef(0)
  const tint = useMemo(() => new Color(settings.color), [settings.color])
  const mesh=useSyncExternalStore(watchMesh,readMesh)
  const ActiveObject = visualizations[settings.object]

  useEffect(() => {
    progress.current = 0
  }, [settings.object])

  useEffect(() => {
    root.current?.scale.setScalar(settings.size * (active && progress.current===0 ? 1-.18*motion.intensity : 1))
  }, [settings.size, settings.object, active,motion.intensity])

  useFrame((state, delta) => {
    if (!active || !root.current) return
    const frameDelta = clampFrameDelta(delta)
    const parallax = cinematic ? 0 : 0.1*motion.intensity
    phase.current+=frameDelta*timing.float*settings.animationSpeed*motion.floatRate
    const lift=motion.floating?Math.sin(phase.current)*.036*motion.intensity*motion.floatAmount:0
    root.current.position.x += (state.pointer.x * parallax - root.current.position.x) * damp(timing.object,frameDelta)
    root.current.position.y += (lift + state.pointer.y * parallax - root.current.position.y) * damp(timing.object,frameDelta)
    progress.current = Math.min(1, progress.current + frameDelta * 2)
    const scaleIn = 1 - (1 + Math.cos(progress.current * Math.PI)) * .09*motion.intensity
    root.current.scale.setScalar(settings.size * scaleIn * (reactive?1+Math.min(.22,getLevel()*4):1))
    root.current.rotation.y += frameDelta * settings.rotationSpeed * settings.rotationDirection * 0.16
    root.current.rotation.x += (state.pointer.y * 0.035 * motion.intensity - root.current.rotation.x) * frameDelta * 0.35
  })

  return (
    <group position={[settings.x,settings.y,settings.z]} rotation={[settings.rx*Math.PI/180,settings.ry*Math.PI/180,settings.rz*Math.PI/180]}>
    <group ref={root}>
      <Suspense fallback={null}>
        <Surface key={mesh?"mesh":"library"} motion={motion} active={active} settings={settings} quality={quality}>{mesh?<mesh geometry={mesh}><meshStandardMaterial side={2} color={settings.color} wireframe={settings.wireframe}/></mesh>:<ActiveObject motion={motion} settings={settings} theme={theme} active={active} quality={quality} />}</Surface>
      </Suspense>
      {settings.particlesEnabled && (
        <>
          {settings.trailIntensity>0&&<TrailParticles settings={settings} active={active} quality={quality} />}
          <FragmentField theme={theme} />
        </>
      )}
      <pointLight
        color={tint}
        intensity={settings.glowIntensity * settings.lightingIntensity * 1.8}
        distance={4.5}
      />
    </group></group>
  )
}
