import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useReducedMotion, useScroll, useSpring, type MotionValue } from 'framer-motion'
import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import {
  AdditiveBlending,
  BoxGeometry,
  Color,
  DoubleSide,
  FrontSide,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PerspectiveCamera,
  QuadraticBezierCurve3,
  RingGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import type { BufferGeometry, Group, ShaderMaterial } from 'three'
import type { GraphicsMode, PerformanceMetrics, SceneSettings, ThemeDefinition } from '../types'
import { damp, type Movement } from '../utils/motion'
import { modeProfiles } from '../utils/preferences'
import { PerformanceSampler } from './PerformanceSampler'

const CYAN = '#22D3E0'
const CYAN_BRIGHT = '#22D3EE'
const AMBER = '#F59E0B'
const OBSIDIAN = '#03060e'
const FOG_COLOR = '#02040d'
const GLOBE_RADIUS = 1.9
const FOV = 44

type ModeProfile = (typeof modeProfiles)[GraphicsMode]

export interface CyberScene3DProps {
  motion: Movement
  settings: SceneSettings
  theme: ThemeDefinition
  mode: GraphicsMode
  active: boolean
  visible: boolean
  cinematic: boolean
  immersive?: boolean
  /** True while the canvas is docked inside the studio live-preview card. */
  preview?: boolean
  cameraResetToken: number
  onMetrics: (metrics: PerformanceMetrics) => void
  onCaptureReady: (capture: ((height: number) => Promise<Blob>) | null) => void
  onContextLost: () => void
  onContextRestored: () => void
}

interface CyberWorldProps extends CyberScene3DProps {
  reduced: boolean
  scroll: MotionValue<number>
  profile: ModeProfile
}

function watchViewport(update: () => void) {
  window.addEventListener('resize', update)
  return () => window.removeEventListener('resize', update)
}

function viewportDensity() {
  return Math.min(window.devicePixelRatio || 1, window.innerWidth < 720 ? 1.25 : 1.6)
}

function seeded(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

function CanvasCapture({ onReady }: { onReady: CyberScene3DProps['onCaptureReady'] }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    onReady((requestedHeight) => {
      const originalSize = gl.getSize(new Vector2())
      const originalPixelRatio = gl.getPixelRatio()
      const perspectiveCamera = camera instanceof PerspectiveCamera ? camera : null
      const originalAspect = perspectiveCamera?.aspect
      const maxTextureSize = gl.capabilities.maxTextureSize
      const height = Math.min(requestedHeight, Math.floor((maxTextureSize * 9) / 16))
      const width = Math.round((height * 16) / 9)
      try {
        gl.setDrawingBufferSize(width, height, 1)
        if (perspectiveCamera) {
          perspectiveCamera.aspect = width / height
          perspectiveCamera.updateProjectionMatrix()
        }
        gl.render(scene, camera)
        return new Promise<Blob>((resolve, reject) => {
          gl.domElement.toBlob((blob) => {
            if (blob) resolve(blob)
            else reject(new Error('PNG encoding failed'))
          }, 'image/png')
        })
      } finally {
        if (perspectiveCamera && originalAspect !== undefined) {
          perspectiveCamera.aspect = originalAspect
          perspectiveCamera.updateProjectionMatrix()
        }
        gl.setDrawingBufferSize(originalSize.x, originalSize.y, originalPixelRatio)
        gl.render(scene, camera)
      }
    })
    return () => onReady(null)
  }, [camera, gl, onReady, scene])
  return null
}

function WebGLRecovery({
  onLost,
  onRestored,
}: {
  onLost: () => void
  onRestored: () => void
}) {
  const { gl } = useThree()
  useEffect(() => {
    const handleLost = (event: Event) => {
      event.preventDefault()
      onLost()
    }
    const handleRestored = () => onRestored()
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextlost', handleLost)
    canvas.addEventListener('webglcontextrestored', handleRestored)
    return () => {
      canvas.removeEventListener('webglcontextlost', handleLost)
      canvas.removeEventListener('webglcontextrestored', handleRestored)
    }
  }, [gl, onLost, onRestored])
  return null
}

function FrameScheduler({ active, targetFps }: { active: boolean; targetFps: number }) {
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    if (!active) return
    const interval = 1000 / targetFps
    let frame = 0
    let deadline = 0
    const tick = (now: number) => {
      if (now + 1 >= deadline) {
        invalidate()
        deadline = (deadline && now - deadline < interval ? deadline : now) + interval
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active, invalidate, targetFps])
  return null
}

/* ------------------------------------------------------------------ */
/* Threat arcs                                                         */
/* ------------------------------------------------------------------ */

const THREAT_NODES: readonly (readonly [number, number, number])[] = [
  [0.2, 0.9, 0.38],
  [-0.75, 0.45, 0.48],
  [0.85, 0.2, -0.48],
  [-0.2, -0.65, 0.73],
  [0.05, 0.3, 0.95],
  [-0.6, -0.55, -0.58],
  [0.55, -0.72, 0.42],
  [-0.9, 0.1, -0.42],
  [0.35, 0.65, -0.67],
  [0.1, -0.95, -0.3],
  [-0.35, 0.85, -0.4],
  [0.95, -0.15, 0.28],
  [-0.45, 0.05, 0.89],
  [0.62, 0.55, 0.56],
]

const THREAT_PAIRS: readonly (readonly [number, number])[] = [
  [0, 4],
  [2, 9],
  [1, 5],
  [3, 7],
  [8, 13],
  [6, 11],
  [10, 0],
  [12, 5],
]

interface ArcRuntime {
  mesh: Mesh<BufferGeometry, MeshBasicMaterial>
  curve: QuadraticBezierCurve3
  phase: number
  speed: number
}

interface ArcResources {
  arcs: ArcRuntime[]
  beads: InstancedMesh
  beadsMaterial: MeshBasicMaterial
  materials: MeshBasicMaterial[]
}

function ThreatArcs({ active, quality, speed }: { active: boolean; quality: number; speed: number }) {
  const groupRef = useRef<Group>(null)
  const runtime = useRef<ArcResources | null>(null)
  const clock = useRef(0)
  const scratch = useRef(new Object3D())

  useEffect(() => {
    const group = groupRef.current
    if (!group) return
    const rand = seeded(1337)
    const nodes = THREAT_NODES.map(([x, y, z]) => new Vector3(x, y, z).normalize())
    const geometries: BufferGeometry[] = []
    const materials: MeshBasicMaterial[] = []
    const arcs: ArcRuntime[] = []
    const arcCount = quality < 0.72 ? 5 : THREAT_PAIRS.length
    const radius = GLOBE_RADIUS + 0.015

    for (let i = 0; i < arcCount; i += 1) {
      const [from, to] = THREAT_PAIRS[i]
      const start = nodes[from].clone().multiplyScalar(radius)
      const end = nodes[to].clone().multiplyScalar(radius)
      const control = start.clone().add(end).multiplyScalar(0.5)
      const lift = GLOBE_RADIUS * (1.2 + start.distanceTo(end) * 0.2)
      control.normalize().multiplyScalar(lift)
      const curve = new QuadraticBezierCurve3(start, control, end)
      const geometry = new TubeGeometry(curve, 26, i % 4 === 0 ? 0.012 : 0.008, 5, false)
      const material = new MeshBasicMaterial({
        color: i % 3 === 0 ? CYAN_BRIGHT : AMBER,
        transparent: true,
        opacity: 0.4,
        blending: AdditiveBlending,
        depthWrite: false,
      })
      const mesh = new Mesh(geometry, material)
      mesh.frustumCulled = false
      group.add(mesh)
      geometries.push(geometry)
      materials.push(material)
      arcs.push({ mesh, curve, phase: rand() * Math.PI * 2, speed: 0.75 + rand() * 0.85 })
    }

    const dummy = scratch.current
    const nodeGeometry = new SphereGeometry(0.045, 10, 8)
    const nodeMaterial = new MeshBasicMaterial({
      color: AMBER,
      transparent: true,
      opacity: 0.92,
      blending: AdditiveBlending,
      depthWrite: false,
    })
    const nodeMesh = new InstancedMesh(nodeGeometry, nodeMaterial, nodes.length)
    nodeMesh.frustumCulled = false
    nodes.forEach((node, index) => {
      dummy.position.copy(node).multiplyScalar(GLOBE_RADIUS + 0.012)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(index % 4 === 0 ? 1.55 : 1)
      dummy.updateMatrix()
      nodeMesh.setMatrixAt(index, dummy.matrix)
    })
    nodeMesh.instanceMatrix.needsUpdate = true
    group.add(nodeMesh)
    geometries.push(nodeGeometry)
    materials.push(nodeMaterial)

    const beadGeometry = new SphereGeometry(0.034, 8, 6)
    const beadsMaterial = new MeshBasicMaterial({
      color: '#fff3d6',
      transparent: true,
      opacity: 0.95,
      blending: AdditiveBlending,
      depthWrite: false,
    })
    const beads = new InstancedMesh(beadGeometry, beadsMaterial, arcs.length)
    beads.frustumCulled = false
    arcs.forEach((arc, index) => {
      arc.curve.getPoint((index * 0.37) % 1, dummy.position)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      beads.setMatrixAt(index, dummy.matrix)
    })
    beads.instanceMatrix.needsUpdate = true
    group.add(beads)
    geometries.push(beadGeometry)
    materials.push(beadsMaterial)

    runtime.current = { arcs, beads, beadsMaterial, materials }

    return () => {
      runtime.current = null
      arcs.forEach(({ mesh }) => group.remove(mesh))
      group.remove(nodeMesh)
      group.remove(beads)
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      nodeMesh.dispose()
      beads.dispose()
    }
  }, [quality])

  useFrame((_, delta) => {
    const resources = runtime.current
    if (!resources || !active) return
    const dt = Math.min(delta, 0.05)
    clock.current += dt * speed
    const t = clock.current
    const dummy = scratch.current
    let pulseSum = 0
    resources.arcs.forEach((arc, index) => {
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.1 * arc.speed + arc.phase)
      pulseSum += pulse
      arc.mesh.material.opacity = 0.12 + pulse * 0.66
      const progress = (t * 0.22 * arc.speed + arc.phase * 0.18) % 1
      arc.curve.getPoint(progress, dummy.position)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(0.75 + pulse * 0.75)
      dummy.updateMatrix()
      resources.beads.setMatrixAt(index, dummy.matrix)
    })
    resources.beads.instanceMatrix.needsUpdate = true
    if (resources.arcs.length) {
      resources.beadsMaterial.opacity = 0.7 + 0.28 * (pulseSum / resources.arcs.length)
    }
  })

  return <group ref={groupRef} />
}

/* ------------------------------------------------------------------ */
/* Threat globe + defence shield + firewall rings                      */
/* ------------------------------------------------------------------ */

const SHIELD_VERTEX = `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vLocal;
  void main() {
    vLocal = position;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const SHIELD_FRAGMENT = `
  uniform vec3 uColor;
  uniform float uTime;
  uniform float uEnergy;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vLocal;
  void main() {
    float fresnel = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0), 2.3);
    float scan = 0.72 + 0.28 * sin(vLocal.y * 4.5 + uTime * 1.35);
    float scanline = 0.86 + 0.14 * sin(vLocal.y * 26.0 - uTime * 2.2);
    float alpha = fresnel * scan * scanline * (0.42 + 0.38 * uEnergy);
    gl_FragColor = vec4(uColor, alpha);
  }
`

function ThreatGlobe({
  active,
  spin,
  settings,
  theme,
  quality,
}: {
  active: boolean
  spin: number
  settings: SceneSettings
  theme: ThemeDefinition
  quality: number
}) {
  const globeRef = useRef<Group>(null)
  const shieldRef = useRef<Mesh>(null)
  const shieldMaterial = useRef<ShaderMaterial>(null)
  const ringCyan = useRef<Group>(null)
  const ringAmber = useRef<Group>(null)
  const ringEcho = useRef<Group>(null)
  const clock = useRef(0)

  const detail = quality < 0.72 ? 2 : 3
  const accent = theme.secondary || CYAN
  const glow = Math.max(0.35, Math.min(1.4, settings.glowIntensity ?? 0.7))
  const scale = Math.max(0.82, Math.min(1.16, settings.size ?? 1))
  const shieldRadius = GLOBE_RADIUS * 1.24

  const uniforms = useMemo(
    () => ({
      uColor: { value: new Color(CYAN) },
      uTime: { value: 0 },
      uEnergy: { value: 1 },
    }),
    [],
  )

  useEffect(() => {
    uniforms.uColor.value.set(accent)
  }, [accent, uniforms])

  useFrame((_, delta) => {
    if (!active) return
    const dt = Math.min(delta, 0.05)
    clock.current += dt
    const t = clock.current
    const globe = globeRef.current
    if (globe) {
      globe.rotation.y += dt * 0.3 * spin
      globe.rotation.x = 0.2 + Math.sin(t * 0.24) * 0.045
    }
    if (ringCyan.current) ringCyan.current.rotation.z += dt * (0.24 + 0.1 * spin)
    if (ringAmber.current) ringAmber.current.rotation.z -= dt * (0.17 + 0.08 * spin)
    if (ringEcho.current) ringEcho.current.rotation.z += dt * 0.32
    if (shieldRef.current) shieldRef.current.rotation.y = -t * 0.08
    const material = shieldMaterial.current
    if (material) {
      material.uniforms.uTime.value = t
      material.uniforms.uEnergy.value = 0.68 + Math.sin(t * 1.25) * 0.18 + glow * 0.22
    }
  })

  return (
    <group scale={scale}>
      <group ref={globeRef} rotation={[0.2, 0.55, -0.08]}>
        <mesh>
          <icosahedronGeometry args={[GLOBE_RADIUS, detail]} />
          <meshBasicMaterial color={accent} wireframe transparent opacity={0.24 * glow} depthWrite={false} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[GLOBE_RADIUS * 0.986, Math.max(1, detail - 1)]} />
          <meshBasicMaterial color={OBSIDIAN} transparent opacity={0.92} />
        </mesh>
        <mesh rotation={[0.62, 0.24, 0.38]}>
          <icosahedronGeometry args={[GLOBE_RADIUS * 1.04, 1]} />
          <meshBasicMaterial
            color={CYAN_BRIGHT}
            wireframe
            transparent
            opacity={0.11 * glow}
            blending={AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <ThreatArcs active={active} quality={quality} speed={Math.max(0.45, spin)} />
      </group>

      {/* Defence shield: fresnel shell that pulses around the globe */}
      <mesh ref={shieldRef} scale={shieldRadius / GLOBE_RADIUS}>
        <sphereGeometry args={[GLOBE_RADIUS, 44, 30]} />
        <shaderMaterial
          ref={shieldMaterial}
          uniforms={uniforms}
          vertexShader={SHIELD_VERTEX}
          fragmentShader={SHIELD_FRAGMENT}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          side={FrontSide}
        />
      </mesh>
      <mesh scale={1.195}>
        <icosahedronGeometry args={[GLOBE_RADIUS, 1]} />
        <meshBasicMaterial
          color={CYAN}
          wireframe
          transparent
          opacity={0.1 * glow}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Orbital firewall rings */}
      <group rotation={[1.28, 0.1, 0.2]}>
        <group ref={ringCyan}>
          <mesh>
            <torusGeometry args={[2.62, 0.011, 6, 144]} />
            <meshBasicMaterial
              color={CYAN}
              transparent
              opacity={Math.min(1, 0.7 * glow)}
              blending={AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[2.62, 0, 0]}>
            <sphereGeometry args={[0.045, 8, 6]} />
            <meshBasicMaterial color={CYAN_BRIGHT} transparent opacity={0.95} blending={AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
      </group>
      <group rotation={[1.05, -0.42, -0.34]}>
        <group ref={ringAmber}>
          <mesh>
            <torusGeometry args={[2.92, 0.009, 6, 144]} />
            <meshBasicMaterial
              color={AMBER}
              transparent
              opacity={Math.min(0.9, 0.5 * glow)}
              blending={AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[2.92, 0, 0]}>
            <sphereGeometry args={[0.036, 8, 6]} />
            <meshBasicMaterial color={AMBER} transparent opacity={0.95} blending={AdditiveBlending} depthWrite={false} />
          </mesh>
        </group>
      </group>
      <group rotation={[1.54, 0.52, 0.55]}>
        <group ref={ringEcho}>
          <mesh>
            <torusGeometry args={[2.38, 0.006, 5, 128]} />
            <meshBasicMaterial
              color={CYAN_BRIGHT}
              transparent
              opacity={Math.min(0.7, 0.34 * glow)}
              blending={AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Instanced encrypted data stream + hex particles in Z-space          */
/* ------------------------------------------------------------------ */

interface StreamParticle {
  x: number
  y: number
  z: number
  len: number
  speed: number
  scale: number
  rot: number
  spin: number
}

interface StreamResources {
  streaks: StreamParticle[]
  hexes: StreamParticle[]
  streakMesh: InstancedMesh
  hexMesh: InstancedMesh
  dummy: Object3D
}

const STREAM_NEAR = 5.2
const STREAM_FAR = -26
const STREAM_SPAN = STREAM_NEAR - STREAM_FAR

function writeStreamMatrices(resources: StreamResources, sizeScale: number) {
  const { dummy } = resources
  for (let index = 0; index < resources.streaks.length; index += 1) {
    const particle = resources.streaks[index]
    dummy.position.set(particle.x, particle.y, particle.z)
    dummy.rotation.set(0, 0, 0)
    const width = 0.022 * particle.scale * sizeScale
    dummy.scale.set(width, width, particle.len * particle.scale)
    dummy.updateMatrix()
    resources.streakMesh.setMatrixAt(index, dummy.matrix)
  }
  resources.streakMesh.instanceMatrix.needsUpdate = true
  for (let index = 0; index < resources.hexes.length; index += 1) {
    const particle = resources.hexes[index]
    dummy.position.set(particle.x, particle.y, particle.z)
    dummy.rotation.set(0, 0, particle.rot)
    const size = particle.scale * sizeScale
    dummy.scale.set(size, size, size)
    dummy.updateMatrix()
    resources.hexMesh.setMatrixAt(index, dummy.matrix)
  }
  resources.hexMesh.instanceMatrix.needsUpdate = true
}

function DataStreams({
  active,
  budget,
  speed,
  sizeScale,
  accent,
}: {
  active: boolean
  budget: number
  speed: number
  sizeScale: number
  accent: string
}) {
  const groupRef = useRef<Group>(null)
  const runtime = useRef<StreamResources | null>(null)
  const streakCount = Math.max(32, Math.min(320, Math.round(budget * 0.3)))
  const hexCount = Math.max(16, Math.min(160, Math.round(budget * 0.15)))

  useEffect(() => {
    const group = groupRef.current
    if (!group) return
    const rand = seeded(90210)
    const dummy = new Object3D()
    const randomZ = () => STREAM_FAR + rand() * STREAM_SPAN
    const streaks: StreamParticle[] = Array.from({ length: streakCount }, () => ({
      x: (rand() - 0.5) * 24,
      y: (rand() - 0.5) * 13,
      z: randomZ(),
      len: 0.5 + rand() * 2.2,
      speed: 0.65 + rand() * 1.15,
      scale: 0.6 + rand() * 0.8,
      rot: 0,
      spin: 0,
    }))
    const hexes: StreamParticle[] = Array.from({ length: hexCount }, () => ({
      x: (rand() - 0.5) * 22,
      y: (rand() - 0.5) * 12,
      z: randomZ(),
      len: 1,
      speed: 0.4 + rand() * 0.7,
      scale: 0.55 + rand() * 0.95,
      rot: rand() * Math.PI,
      spin: (rand() - 0.5) * 1.1,
    }))

    const streakGeometry = new BoxGeometry(1, 1, 1)
    const streakMaterial = new MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.78,
      blending: AdditiveBlending,
      depthWrite: false,
    })
    const streakMesh = new InstancedMesh(streakGeometry, streakMaterial, streakCount)
    streakMesh.frustumCulled = false
    const hexGeometry = new RingGeometry(0.05, 0.105, 6)
    const hexMaterial = new MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.6,
      blending: AdditiveBlending,
      depthWrite: false,
      side: DoubleSide,
    })
    const hexMesh = new InstancedMesh(hexGeometry, hexMaterial, hexCount)
    hexMesh.frustumCulled = false

    const accentColor = new Color(accent || CYAN)
    const cyanColor = new Color(CYAN)
    const amberColor = new Color(AMBER)
    const iceColor = new Color('#a9c2e6')
    streaks.forEach((_, index) => {
      const color = index % 9 === 0 ? amberColor : index % 4 === 0 ? iceColor : index % 2 === 0 ? accentColor : cyanColor
      streakMesh.setColorAt(index, color)
    })
    hexes.forEach((_, index) => {
      const color = index % 3 === 0 ? amberColor : index % 2 === 0 ? accentColor : cyanColor
      hexMesh.setColorAt(index, color)
    })
    if (streakMesh.instanceColor) streakMesh.instanceColor.needsUpdate = true
    if (hexMesh.instanceColor) hexMesh.instanceColor.needsUpdate = true

    group.add(streakMesh)
    group.add(hexMesh)
    const resources: StreamResources = {
      streaks,
      hexes,
      streakMesh,
      hexMesh,
      dummy,
    }
    runtime.current = resources
    writeStreamMatrices(resources, sizeScale)

    return () => {
      runtime.current = null
      group.remove(streakMesh)
      group.remove(hexMesh)
      streakGeometry.dispose()
      streakMaterial.dispose()
      hexGeometry.dispose()
      hexMaterial.dispose()
      streakMesh.dispose()
      hexMesh.dispose()
    }
    // Rebuild when the instance budget, palette or particle scale changes.
  }, [streakCount, hexCount, accent, sizeScale])

  useFrame((_, delta) => {
    const resources = runtime.current
    if (!resources || !active) return
    const dt = Math.min(delta, 0.05)
    const travel = dt * 1.55 * Math.max(0.2, speed)
    resources.streaks.forEach((particle) => {
      particle.z += travel * particle.speed
      if (particle.z > STREAM_NEAR) particle.z -= STREAM_SPAN
    })
    resources.hexes.forEach((particle) => {
      particle.z += travel * particle.speed * 0.72
      if (particle.z > STREAM_NEAR) particle.z -= STREAM_SPAN
      particle.rot += dt * particle.spin
    })
    writeStreamMatrices(resources, sizeScale)
  })

  return <group ref={groupRef} />
}

/* ------------------------------------------------------------------ */
/* Scene layout + camera choreography                                  */
/* ------------------------------------------------------------------ */

function computeLayout(width: number, height: number, immersive: boolean, cameraZoom: number) {
  const aspect = width / Math.max(1, height)
  const wide = aspect > 1.42
  const narrow = aspect < 0.86
  const halfFov = Math.tan(((FOV * Math.PI) / 180) / 2)
  const fitWidth = 2.78 / (halfFov * Math.max(aspect, 0.24))
  const base = immersive ? 6.4 : wide ? 6.85 : 7.4
  const zoom = Math.max(0.75, Math.min(1.45, cameraZoom / 5.15))
  // Narrow portrait canvases keep the globe beneath the hero copy.
  const narrowOffset = Math.max(-4.2, Math.min(-2.2, -1.8 / Math.max(aspect, 0.3)))
  return {
    wide,
    distance: Math.max(base, fitWidth) / zoom,
    offsetX: wide && !immersive ? 1.5 : 0,
    offsetY: immersive ? 0 : wide ? 0.05 : narrow ? narrowOffset : 0,
  }
}

function CyberWorld({
  active,
  reduced,
  settings,
  theme,
  motion,
  immersive = false,
  preview = false,
  scroll,
  profile,
  cameraResetToken,
}: CyberWorldProps) {
  const size = useThree((state) => state.size)
  const layout = useMemo(
    () => computeLayout(size.width, size.height, immersive, settings.cameraZoom),
    [size.width, size.height, immersive, settings.cameraZoom],
  )
  const worldRef = useRef<Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const smooth = useRef({ x: 0, y: 0, scroll: 0 })
  const animated = active && !reduced

  useEffect(() => {
    if (!animated) return
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      pointer.current.x = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1
      pointer.current.y = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1
    }
    const onLeave = () => {
      pointer.current.x = 0
      pointer.current.y = 0
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('blur', onLeave)
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('blur', onLeave)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [animated])

  useEffect(() => {
    pointer.current.x = 0
    pointer.current.y = 0
    smooth.current.x = 0
    smooth.current.y = 0
  }, [cameraResetToken])

  useFrame((frame, delta) => {
    const dt = Math.min(delta, 0.05)
    const state = smooth.current
    const progress = reduced || preview ? 0 : Math.max(0, Math.min(1, scroll.get() * 2.4))
    if (animated) {
      state.x += (pointer.current.x - state.x) * damp(3.4, dt)
      state.y += (pointer.current.y - state.y) * damp(3.4, dt)
      state.scroll += (progress - state.scroll) * damp(4.2, dt)
    } else if (reduced) {
      state.x = 0
      state.y = 0
      state.scroll = 0
    }
    const cam = frame.camera as PerspectiveCamera
    cam.position.x = state.x * 0.62
    cam.position.y = -state.y * 0.36 + state.scroll * 0.12
    cam.position.z = layout.distance * (1 - state.scroll * 0.17)
    cam.lookAt(0, 0, 0)
    const node = worldRef.current
    if (node) {
      node.position.set(layout.offsetX, layout.offsetY, state.scroll * 1.1)
      node.rotation.y = state.scroll * 0.6
      node.rotation.x = -state.y * 0.05 + state.scroll * 0.08
    }
  })

  const spin =
    Math.max(0.2, settings.rotationSpeed) *
    (settings.rotationDirection || 1) *
    Math.max(0.25, settings.animationSpeed || 1) *
    (motion.enabled ? motion.speed : 1)
  const quality = profile.geometryQuality * (motion.trim >= 4 ? 0.7 : 1)
  const trimmed = motion.trim >= 4 ? 0.6 : 1
  const budget = Math.round(Math.min(settings.particleDensity, profile.particles) * trimmed)
  const particleSpeed = Math.max(0.15, settings.particleSpeed || 1) * (motion.enabled ? motion.particleRate : 1)
  const particleScale = Math.max(0.5, Math.min(2, settings.particleSize || 1))

  return (
    <>
      <group ref={worldRef} position={[layout.offsetX, layout.offsetY, 0]}>
        <ThreatGlobe active={animated} spin={spin} settings={settings} theme={theme} quality={quality} />
      </group>
      {settings.particlesEnabled !== false && (
        <DataStreams
          active={animated}
          budget={budget}
          speed={particleSpeed}
          sizeScale={particleScale}
          accent={theme.secondary || CYAN}
        />
      )}
    </>
  )
}

export default function CyberScene3D(props: CyberScene3DProps) {
  const profile = modeProfiles[props.mode]
  const density = useSyncExternalStore(watchViewport, viewportDensity)
  const pixelRatio = Math.min(profile.pixelRatio, density)
  const { scrollYProgress } = useScroll()
  const scroll = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.5 })
  const prefersReduced = useReducedMotion()
  const renderLoop = !props.visible ? 'never' : 'demand'

  return (
    <Canvas
      className="cyber-canvas"
      flat
      dpr={pixelRatio}
      frameloop={renderLoop}
      camera={{ position: [0, 0, 7.4], fov: FOV, near: 0.1, far: 90 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power', precision: 'highp' }}
      onCreated={({ gl, camera, size }) => {
        gl.setClearColor(FOG_COLOR, 0)
        const initial = computeLayout(size.width, size.height, Boolean(props.immersive), props.settings.cameraZoom)
        camera.position.set(0, 0, initial.distance)
        camera.lookAt(0, 0, 0)
      }}
    >
      <fogExp2 attach="fog" args={[FOG_COLOR, 0.042]} />
      <FrameScheduler active={props.active} targetFps={profile.targetFps} />
      <PerformanceSampler key={props.mode} active={props.active} target={profile.targetFps} onMetrics={props.onMetrics} />
      <CanvasCapture onReady={props.onCaptureReady} />
      <WebGLRecovery onLost={props.onContextLost} onRestored={props.onContextRestored} />
      <CyberWorld {...props} scroll={scroll} profile={profile} reduced={Boolean(prefersReduced)} />
    </Canvas>
  )
}
