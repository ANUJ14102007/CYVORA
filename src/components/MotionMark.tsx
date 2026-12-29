import type {LucideIcon} from 'lucide-react'
import {markMotion, type Mark} from '../utils/previewMotion'

export function MotionMark({kind, icon: Icon, size = 16}: {
  kind: Mark
  icon: LucideIcon
  size?: number
}) {
  return <span className="motion-mark" aria-hidden="true" style={markMotion(kind)}>
    <Icon size={size} strokeWidth={1.6}/>
  </span>
}
