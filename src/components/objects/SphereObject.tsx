import { HolographicSphere } from '../HolographicSphere'
import type { VisualizationProps } from './types'

export default function SphereObject({ motion, settings, theme, active, quality }: VisualizationProps) {
  return <HolographicSphere trim={motion?.trim} rim={motion?.lighting?motion.intensity:0} settings={settings} theme={theme} active={active} quality={quality} />
}
