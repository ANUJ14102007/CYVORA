import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AdditiveBlending, Color, DoubleSide, Vector3, type Group, type ShaderMaterial } from 'three'
import type { SceneSettings, ThemeDefinition } from '../types'
import { clampFrameDelta } from '../utils/frame'

interface HolographicSphereProps {
  trim?:number
  rim?: number
  settings: SceneSettings
  theme: ThemeDefinition
  active: boolean
  quality: number
}

// Non-indexed icosahedra emit one barycentric basis vector per corner.
 // Smooth triangle edges in screen pixels without multisampling the entire scene.
const edgeVertex = `
 out vec3 bary;
 void main(){
  int corner=gl_VertexID%3;
  bary=corner==0?vec3(1,0,0):corner==1?vec3(0,1,0):vec3(0,0,1);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`
const edgeFragment = `
 in vec3 bary;
 uniform vec3 ink;
 uniform float strength;
 void main(){
  vec3 dist=bary/max(fwidth(bary),vec3(.00001));
  float pixel=min(dist.x,min(dist.y,dist.z));
  float coverage=1.-smoothstep(.06,.98,pixel);
  gl_FragColor=vec4(ink,coverage*strength*(gl_FrontFacing?1.:.55));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`
function EdgeInk({color,opacity}:{color:string;opacity:number}){
 const uniforms=useMemo(()=>({ink:{value:new Color(color)},strength:{value:opacity}}),[color,opacity])
 return <shaderMaterial uniforms={uniforms} transparent side={DoubleSide} forceSinglePass depthWrite={false}
  vertexShader={edgeVertex} fragmentShader={edgeFragment}/>
}

const vertexShader = `
  uniform float uTime;
  uniform float uDistortion;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vPulse;

  void main() {
    vec3 displaced = position;
    float wave = sin(position.x * 7.0 + uTime * 1.4)
      * cos(position.y * 6.0 - uTime * 0.9)
      * sin(position.z * 5.0 + uTime * 0.7);
    displaced += normal * wave * uDistortion * 0.06;
    vPulse = wave;
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPosition = worldPosition.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

const fragmentShader = `
  uniform vec3 uColor;
  uniform float uEnergy;
  uniform float uRim;
  uniform vec3 uLight;
  uniform float uPulse;
  uniform float uTransparency;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vWorldPosition;
  varying float vPulse;

  void main() {
    vec3 viewDirection = normalize(cameraPosition - vWorldPosition);
    vec3 n=normalize(vNormal);
    float edge=1.0-clamp(dot(n,viewDirection),0.,1.);
    float fresnel=edge*edge;
    float bands = 0.84 + 0.18 * sin(vWorldPosition.y * 24.0 - uTime * 2.0);
    float pulse = uPulse;
    vec3 color = uColor * (0.18 + fresnel * 1.4 + abs(vPulse) * 0.28);
    color+=uColor*fresnel*max(dot(uLight,n),0.)*uRim*.22;
    gl_FragColor = vec4(color * bands * pulse, (0.2 + fresnel * 0.56) * uEnergy * uTransparency);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

function OrbitRing({
  radius,
  color,
  tilt,
  speed,
  active,
  direction,
  quality,
}: {
  radius: number
  color: string
  tilt: [number, number, number]
  speed: number
  active: boolean
  direction: number
  quality: number
}) {
  const ring = useRef<Group>(null)
  useFrame((_, delta) => {
    if (active && ring.current) {
      ring.current.rotation.z += clampFrameDelta(delta) * speed * direction
    }
  })

  return (
    <group ref={ring} rotation={tilt}>
      <mesh>
        <torusGeometry args={[radius, 0.006, 5, Math.max(32, Math.round(96 * quality))]} />
        <meshBasicMaterial color={color} transparent opacity={0.66} depthWrite={false} />
      </mesh>
      <mesh position={[radius, 0, 0]}>
        <sphereGeometry args={[0.022, 8, 6]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  )
}

export function HolographicSphere({ trim=0,rim=0,settings, theme, active, quality }: HolographicSphereProps) {
  const core = useRef<Group>(null)
  const energyMaterial = useRef<ShaderMaterial>(null)
  const pulseWaves = useRef<Group>(null)
  const light=useMemo(()=>new Vector3(1,.65,0).normalize(),[])
  const tint = useMemo(() => new Color(settings.color), [settings.color])

  useEffect(() => {
    const uniforms = energyMaterial.current?.uniforms
    if (!uniforms) return
    uniforms.uRim.value=rim*settings.lightingIntensity
    uniforms.uEnergy.value = settings.glowIntensity
    uniforms.uColor.value.copy(tint)
    uniforms.uDistortion.value = settings.distortion
    uniforms.uTransparency.value = settings.transparency
  }, [rim,settings.lightingIntensity,settings.distortion, settings.glowIntensity, settings.transparency, tint])

  useFrame((_, delta) => {
    if (!active) return
    const frameDelta = clampFrameDelta(delta)
    if (energyMaterial.current) {
      const u=energyMaterial.current.uniforms
      const t=u.uTime.value+=frameDelta*settings.animationSpeed
      u.uPulse.value=.78+.22*Math.sin(t*1.7)
      if(rim)u.uLight.value.set(Math.cos(t*.34),.65,Math.sin(t*.34)).normalize()
    }
    const direction = settings.rotationDirection
    if (core.current) {
      core.current.rotation.y += frameDelta * settings.rotationSpeed * direction * 0.2
      core.current.rotation.x += frameDelta * settings.rotationSpeed * direction * 0.07
    }
    if (pulseWaves.current) {
      const pulse = 1 + Math.sin((energyMaterial.current?.uniforms.uTime.value??0) * 1.5) * 0.035
      pulseWaves.current.scale.setScalar(pulse)
    }
  })

  const showLines = settings.material !== 'Original' || (settings.wireframe && settings.wireframeIntensity > 0)
  const wireframeDetail = quality < 0.65 ? 1 : quality < 0.9 ? 2 : 3
  const sphereWidthSegments = Math.max(20, Math.round(48 * quality))
  const sphereHeightSegments = Math.max(16, Math.round(36 * quality))

  return (
    <group>
      <group ref={core}>
        <mesh visible={showLines}>
          <icosahedronGeometry args={[0.97, wireframeDetail]} />
          {settings.material==='Original'?<EdgeInk color={settings.color} opacity={settings.wireframeIntensity*.85}/>:<meshBasicMaterial
            color={settings.color}
            wireframe
            transparent
            opacity={settings.wireframe ? settings.wireframeIntensity * 0.9 : 0}
            depthWrite={false}
          />}
        </mesh>
        <mesh scale={0.99} visible={showLines&&(trim<7||settings.material!=="Original")&&(quality>=.8||settings.material!=="Original")}>
          <icosahedronGeometry args={[0.97, Math.max(1, wireframeDetail - 1)]} />
          <meshBasicMaterial
            color={settings.secondaryColor}
            wireframe
            transparent
            opacity={settings.wireframe ? settings.wireframeIntensity * 0.28 : 0}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.84, sphereWidthSegments, sphereHeightSegments]} />
          <shaderMaterial
            ref={energyMaterial}
            vertexShader={vertexShader}
            fragmentShader={fragmentShader}
            uniforms={{
              uTime: { value: 0 },
              uEnergy: { value: settings.glowIntensity },
              uColor: { value: tint },
              uLight:{value:light},uPulse:{value:.78},
              uRim:{value:rim*settings.lightingIntensity},
              uDistortion: { value: settings.distortion },
              uTransparency: { value: settings.transparency },
            }}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </mesh>
        <mesh scale={1.13} visible={showLines&&(quality>=1||settings.material!=="Original")}>
          <sphereGeometry
            args={[0.84, Math.max(16, Math.round(32 * quality)), Math.max(12, Math.round(24 * quality))]}
          />
          <meshBasicMaterial
            color={settings.color}
            wireframe
            transparent
            opacity={settings.wireframe ? settings.wireframeIntensity * 0.16 : 0}
            depthWrite={false}
          />
        </mesh>
      </group>

      <OrbitRing
        radius={1.22}
        color={settings.secondaryColor}
        tilt={[0.95, 0.3, 0.2]}
        speed={0.12 * settings.orbitSpeed}
        active={active}
        direction={settings.rotationDirection}
        quality={quality}
      />
      <OrbitRing
        radius={1.39}
        color={theme.accent}
        tilt={[1.25, 0.5, -0.5]}
        speed={-0.085 * settings.orbitSpeed}
        active={active}
        direction={settings.rotationDirection}
        quality={quality}
      />
      <OrbitRing
        radius={1.1}
        color={settings.color}
        tilt={[0.25, 0.95, 0.2]}
        speed={0.16 * settings.orbitSpeed}
        active={active}
        direction={settings.rotationDirection}
        quality={quality}
      />
      <group ref={pulseWaves} visible={trim<7&&quality>=.6}>
        {[1.46, 1.53].map((radius, index) => (
          <mesh key={radius} rotation={[0.7 + index * 0.4, 0.3, index * 0.5]}>
            <torusGeometry args={[radius, 0.0025, 4, Math.max(32, Math.round(96 * quality))]} />
            <meshBasicMaterial
              color={settings.secondaryColor}
              transparent
              opacity={0.22 - index * 0.06}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
      <pointLight
        color={settings.color}
        intensity={settings.glowIntensity * settings.lightingIntensity * 1.8}
        distance={4.5}
      />
    </group>
  )
}
