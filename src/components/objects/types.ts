import type { SceneSettings, ThemeDefinition } from '../../types'

import type {Movement} from '../../utils/motion'
export interface VisualizationProps {
  motion?: Movement
  settings: SceneSettings
  theme: ThemeDefinition
  active: boolean
  quality: number
}
