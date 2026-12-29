import { Bloom, EffectComposer } from '@react-three/postprocessing'

export default function BloomEffect() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom intensity={0.32} luminanceThreshold={0.72} luminanceSmoothing={0.22} mipmapBlur />
    </EffectComposer>
  )
}
