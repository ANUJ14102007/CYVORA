import type { Metadata } from 'next'
import { PageHeader } from '@/components/page-header'
import { VoiceWorkspace } from '@/components/voice/voice-workspace'

export const metadata: Metadata = {
  title: 'Voice · Local audio workspace',
  description: 'A private microphone workspace with device selection, real input levels and explicit session controls. No audio recording or upload.',
}

export default function VoicePage() {
  return <div className="space-y-6"><PageHeader eyebrow="See the Unseen. Secure the Future." title="A voice space that listens locally." description="Connect your microphone, see its real signal and stay in control of every session. Powered by ANUJ GOYAL." /><VoiceWorkspace /></div>
}
