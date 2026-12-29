import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Color, type ShaderMaterial } from 'three'
import type { VisualizationProps } from './types'
import { clampFrameDelta } from '../../utils/frame'

const waveVertexShader = `
  uniform float uTime;
  uniform float uDistortion;
  varying vec2 vUv;
  varying float vHeight;
  void main() {
    vUv = uv;
    vec3 displaced = position;
    float wave = sin(position.x * 4.0 + uTime * 1.4) * cos(position.y * 3.2 - uTime);
    displaced.z += wave * 0.24 * uDistortion;
    vHeight = wave;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
  }
`

const waveFragmentShader = `
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uEnergy;
  uniform float uTransparency;
  varying vec2 vUv;
  varying float vHeight;
  void main() {
    float grid = step(0.972, fract(vUv.x * 28.0)) + step(0.972, fract(vUv.y * 28.0));
    float line = clamp(grid, 0.0, 1.0);
    vec3 color = mix(uColor, uAccent, clamp(vHeight * 0.8 + 0.5, 0.0, 1.0));
    float alpha = (0.18 + line * 0.48 + abs(vHeight) * 0.15) * uTransparency;
    gl_FragColor = vec4(color * (0.65 + line * uEnergy), alpha);
  }
`

export default function WaveObject({ settings, active, quality }: VisualizationProps) {
  const shader = useRef<ShaderMaterial>(null)
  const color = useMemo(() => new Color(settings.color), [settings.color])
  const accent = useMemo(() => new Color(settings.secondaryColor), [settings.secondaryColor])
  useEffect(() => {
    const uniforms = shader.current?.uniforms
    if (!uniforms) return
    uniforms.uColor.value.copy(color)
    uniforms.uAccent.value.copy(accent)
    uniforms.uEnergy.value = settings.glowIntensity
    uniforms.uTransparency.value = settings.transparency
  }, [accent, color, settings.glowIntensity, settings.transparency])

  useFrame((_, delta) => {
    if (active && shader.current) {
      shader.current.uniforms.uTime.value += clampFrameDelta(delta) * settings.animationSpeed
    }
  })

  const widthSegments = Math.max(20, Math.round(56 * quality))
  const heightSegments = Math.max(16, Math.round(48 * quality))

  return (
    <mesh rotation={[-0.22, 0, 0]}>
      <planeGeometry args={[3, 2.4, widthSegments, heightSegments]} />
      <shaderMaterial
        ref={shader}
        vertexShader={waveVertexShader}
        fragmentShader={waveFragmentShader}
        uniforms={{
          uDistortion: { value: settings.distortion },
          uTime: { value: 0 },
          uColor: { value: color },
          uAccent: { value: accent },
          uEnergy: { value: settings.glowIntensity },
          uTransparency: { value: settings.transparency },
        }}
        transparent
        side={2}
        depthWrite={false}
      />
    </mesh>
  )
}
