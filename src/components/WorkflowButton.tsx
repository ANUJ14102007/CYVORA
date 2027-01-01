import {FuturisticButton, type FuturisticButtonProps} from './FuturisticButton'
import icons from '../kit/workflow-icons.js'
import './workflow-button.css'
export default function WorkflowButton({symbol='cloud',className='',...props}:FuturisticButtonProps & {symbol?:'cloud'|'upload'|'download'|'log-in'|'log-out'|'key'|'save'|'refresh'|'file'|'clock'}) {
  const Icon=icons['icon-'+symbol]
  return <FuturisticButton type="button" {...props} magnetic={false} className={'workflow-action '+className} icon={<Icon size={20}/>}/>
}
