# CYVORA audit

Actual workspace is `/workspace/cyvora-deploy`, a Next.js 16.5.3 / React 19 TypeScript app. The uploaded roadmap's Windows/Vite paths are historical assumptions, not this environment. Existing routes include Overview, Learning lab, Incidents, Assistant, and the new Voice workspace. Existing Supabase server integration and CISA live-feed/snapshot fallback are preserved.

The original portfolio/globe and 20-tool static workspace are retained under `public/workspace` locally. Existing `components/app-shell.tsx` and static-copy edits predate this batch and are preserved. Their publication is still pending the earlier explicit asset approval. Do not overwrite them or claim they are deployed.

## Evidence and gaps
- Existing legacy `guide.js` provides browser dictation and speech synthesis; it did not provide a centralized local microphone-level engine. It remains unchanged.
- Added reusable VoiceEngine, local audio UI and `/voice`. It records nothing, uploads nothing, and starts only on a button click.
- Previous global microphone policy was `microphone=()`. `/voice` now has a same-origin-only exception; all other routes retain existing restrictions. Browser permission still applies.
- Overview DefenseField used a continuous frame loop even offscreen. A measured baseline and targeted visibility fix are recorded in PERFORMANCE_REPORT.md.
- Existing full/lite mode is preserved. Original portfolio globe geometry, homepage typography and visual composition are unchanged.
- Production CYVORA authentication was blocking public access in the prior deployment. This batch has not changed account protection settings or copied any further secrets.
- Database functional writes, hosted AI provider connectivity, real microphone quality and Vega 3 performance are not verified by this local batch.

No comprehensive security audit, full roadmap completion, field Core Web Vitals or cross-browser certification is claimed.
