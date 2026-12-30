import {HandSpace} from './HandSpace'
import {PerformanceSampler} from './PerformanceSampler'
import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { lazy, Suspense, useEffect, useMemo, useRef, useSyncExternalStore } from 'react'
import { PerspectiveCamera, Vector2, Vector3 } from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { GraphicsMode, PerformanceMetrics, SceneSettings, ThemeDefinition } from '../types'
import {damp,timing,type Movement} from '../utils/motion'
import { modeProfiles } from '../utils/preferences'
import { ObjectStudio } from './ObjectStudio'
import { ParticleField } from './ParticleField'

import {ParticleMotion} from './ParticleMotion'
import {Atmosphere} from './Atmosphere'
const BloomEffect = lazy(() => import('./BloomEffect'))

interface Scene3DProps {
  motion: Movement
  classic:boolean
  reactive:boolean
  path:string
  settings: SceneSettings
  theme: ThemeDefinition
  mode: GraphicsMode
  active: boolean
  visible: boolean
  cinematic: boolean
  cameraResetToken: number
  onMetrics: (metrics: PerformanceMetrics) => void
  onCaptureReady: (capture: ((height: number) => Promise<Blob>) | null) => void
  onContextLost: () => void
  onContextRestored: () => void
}

function CanvasCapture({ onReady }: { onReady: Scene3DProps['onCaptureReady'] }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    onReady((requestedHeight) => {
      const originalSize = gl.getSize(new Vector2())
      const originalPixelRatio = gl.getPixelRatio()
      const perspectiveCamera = camera instanceof PerspectiveCamera ? camera : null
      const originalAspect = perspectiveCamera?.aspect
      const maxTextureSize = gl.capabilities.maxTextureSize
      const height = Math.min(requestedHeight, Math.floor(maxTextureSize * 9 / 16))
      const width = Math.round(height * 16 / 9)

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

function watchViewport(update: () => void) {
  window.addEventListener('resize', update)
  return () => window.removeEventListener('resize', update)
}

function viewportDensity() {
  return Math.min(window.devicePixelRatio || 1, window.innerWidth < 720 ? 1.25 : 1.65)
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
    gl.domElement.addEventListener('webglcontextlost', handleLost)
    gl.domElement.addEventListener('webglcontextrestored', handleRestored)
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', handleLost)
      gl.domElement.removeEventListener('webglcontextrestored', handleRestored)
    }
  }, [gl, onLost, onRestored])
  return null
}

function CameraZoom({ zoom, active, fov }: { zoom: number; active: boolean; fov:number }) {
  useFrame(({ camera }, delta) => {
    if(camera instanceof PerspectiveCamera && camera.fov!==fov){
      camera.fov=active&&Math.abs(camera.fov-fov)>.02?camera.fov+(fov-camera.fov)*damp(timing.camera,delta):fov
      camera.updateProjectionMatrix()
    }
    const target = zoom * 6 / (5.15 * 5.15)
    if (Math.abs(camera.zoom - target) < 0.002) return
    camera.zoom = active ? camera.zoom + (target - camera.zoom) * damp(timing.camera,delta) : target
    camera.updateProjectionMatrix()
  })
  return null
}

function FrameScheduler({ active, targetFps }: { active: boolean; targetFps: number }) {
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    if (!active) return
    const interval = 1000 / targetFps
    // Deadline stays aligned to the display clock instead of drifting with
    // Windows timer granularity. Only Fiber renders, and missed slots are dropped.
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

function SceneOrbitControls({
  classic,path,settings,motion,
  cinematic,
  active,
  speed,
  resetToken,
}: {
  cinematic: boolean
  active: boolean
  speed: number
  classic:boolean
  path:string
  settings:SceneSettings
  motion:Movement
  resetToken: number
}) {
  const controls = useRef<OrbitControlsImpl>(null)
  const cameraStart = useRef<Vector3 | null>(null)
  const targetStart = useRef<Vector3 | null>(null)
  const time=useRef(0)
  const radius=useRef(settings.distance)
  const zooming=useRef(false)
  const scratch=useMemo(()=>new Vector3(),[])
  const inertia=active&&motion.enabled&&motion.inertia&&motion.inertiaAmount>0
  useFrame((_,dt)=>{
    const c=controls.current
    if(!c)return
    const {x,y,z,distance}=settings
    const track=path==='Track'
    // Run before drei consumes the orbit deltas. Faster drags leave more angular momentum.
    c.dampingFactor=inertia?Math.max(.015,damp((7-3*motion.intensity)/motion.inertiaAmount,dt)):1
    c.autoRotateSpeed=speed*.38*Math.min(.05,dt)*60
    c.target.lerp(scratch.set(track?x:0,track?y:0,track?z:0),inertia?damp(timing.camera,dt):1)
    if(zooming.current){
      scratch.copy(c.object.position).sub(c.target)
      const diff=radius.current-scratch.length()
      if(Math.abs(diff)<.003||!inertia)zooming.current=false
      scratch.setLength(zooming.current?scratch.length()+diff*damp(timing.camera,dt):radius.current)
      c.object.position.copy(c.target).add(scratch)
    }
    if(active&&path==='Flyby'){
      time.current+=Math.min(.05,dt)*.3
      const t=time.current
      c.object.position.lerp(scratch.set(Math.sin(t)*distance,Math.sin(t*2)*1.1,Math.cos(t)*distance),inertia?damp(5,dt):1)
    }
  },-2)
  const wasCinematic = useRef(false)

  useEffect(() => {
    if (!controls.current) return
    if (cinematic && !wasCinematic.current) {
      cameraStart.current = controls.current.object.position.clone()
      targetStart.current = controls.current.target.clone()
    } else if (!cinematic && wasCinematic.current) {
      if (cameraStart.current) controls.current.object.position.copy(cameraStart.current)
      if (targetStart.current) controls.current.target.copy(targetStart.current)
      controls.current.update()
    }
    wasCinematic.current = cinematic
  }, [cinematic])

  useEffect(() => {
    if (!controls.current) return
    controls.current.object.position.set(0, 0, radius.current)
    controls.current.target.set(0, 0, 0)
    controls.current.update()
  }, [resetToken])
  useEffect(()=>{
    radius.current=settings.distance
    zooming.current=true
  },[settings.distance,path])

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping={inertia}
      enablePan={false}
      enableZoom={!classic}
      minDistance={2.5}
      maxDistance={12}
      onStart={()=>{zooming.current=false;if(path==='Flyby')time.current=0}}
      autoRotate={(cinematic||path==='Orbit') && active}
      minPolarAngle={Math.PI * 0.27}
      maxPolarAngle={Math.PI * 0.73}
    />
  )
}

export default function Scene3D({
  classic,reactive,path,motion,
  settings,
  theme,
  mode,
  active,
  visible,
  cinematic,
  cameraResetToken,
  onMetrics,
  onCaptureReady,
  onContextLost,
  onContextRestored,
}: Scene3DProps) {
  const profile = modeProfiles[mode]
  const density = useSyncExternalStore(watchViewport, viewportDensity)
  // A small supersample on standard displays smooths thin lines without
  // enabling permanent multisampling on a context shared with low-power modes.
  const floor = classic && mode === 'Ultra' ? 1.25 : classic && mode === 'High' ? 1.15 : 1
  // Avoid upscaling subpixel wire lines on the compact home canvas.
  const nativeSphere = classic && settings.object === 'sphere' && (mode === 'Performance'||mode==='Battery Saver') && !cinematic
  const pixelRatio = nativeSphere ? (mode==="Battery Saver"?.9:1) : Math.min(profile.pixelRatio, Math.max(density, floor))
  const renderLoop = !visible ? 'never' : 'demand'
  const rate=motion.enabled?motion.speed:1
  const sceneSettings = useMemo(
    () => ({
      ...settings,
      animationSpeed:settings.animationSpeed*rate,
      particleSpeed:settings.particleSpeed*motion.particleRate,
      rotationSpeed: settings.rotationSpeed * settings.animationSpeed*rate,
      orbitSpeed: settings.orbitSpeed * settings.animationSpeed*rate,
      particleDensity: Math.min(settings.particleDensity, profile.particles),
    }),
    [profile.particles, settings,rate,motion.particleRate],
  )

  return (
    <Canvas
      dpr={pixelRatio}
      frameloop={renderLoop}
      camera={{ position: [0, 0, 5.15], fov: 42, near: 0.1, far: 60 }}
      gl={{
        antialias: false,
        alpha: true,
        powerPreference: 'low-power',
        precision: 'highp',
      }}
      onCreated={({ gl }) => gl.setClearColor('#02040d', 0)}
    >
      <Suspense fallback={null}>
        <FrameScheduler active={active} targetFps={profile.targetFps} />
        <PerformanceSampler
          key={mode+settings.object} active={active} target={profile.targetFps}
          onMetrics={onMetrics}
        />
        <CanvasCapture onReady={onCaptureReady} />
        <WebGLRecovery onLost={onContextLost} onRestored={onContextRestored} />
        <CameraZoom fov={classic?42:settings.fov} zoom={settings.cameraZoom} active={active&&motion.enabled} />
        <SceneOrbitControls motion={motion} classic={classic} path={path} settings={settings}
          cinematic={cinematic}
          active={active}
          speed={sceneSettings.orbitSpeed * settings.rotationDirection}
          resetToken={cameraResetToken}
        />
        {classic ? (
          <mesh position={[0, 0, -8]}>
            <planeGeometry args={[20, 20]} />
            <meshBasicMaterial color={theme.color} transparent
              opacity={settings.backgroundBrightness * 0.045} depthWrite={false} />
          </mesh>
        ) : <Atmosphere settings={settings} active={active&&motion.enabled&&motion.background} speed={motion.speed*motion.backgroundRate}/>}
        {sceneSettings.particlesEnabled && (
          <ParticleMotion s={sceneSettings} active={!classic&&active}>
          <ParticleField motion={motion} settings={sceneSettings}
            count={motion.trim>=4?Math.ceil(sceneSettings.particleDensity*.6):sceneSettings.particleDensity}
            size={sceneSettings.particleSize}
            color={sceneSettings.secondaryColor}
            brightness={sceneSettings.backgroundBrightness}
            active={active}
          />
          </ParticleMotion>
        )}
        {!classic&&motion.trim<6&&settings.shadow&&<mesh position={[settings.x,settings.y-1.3*settings.size,settings.z]} scale={[settings.size*2.8,.36,1]}>
          <planeGeometry/>
          <shaderMaterial transparent depthWrite={false}
            vertexShader="varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}"
            fragmentShader="varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,0.,.8*(1.-smoothstep(.0,.5,length(v-.5))));}"/>
        </mesh>}
        <HandSpace><ObjectStudio motion={motion} reactive={reactive}
          settings={sceneSettings}
          theme={theme}
          active={active}
          cinematic={cinematic}
          quality={profile.geometryQuality * settings.detail}
        /></HandSpace>
        {profile.bloom && motion.trim<5 && !cinematic && (
          <Suspense fallback={null}>
            <BloomEffect />
          </Suspense>
        )}
      </Suspense>
    </Canvas>
  )
}
