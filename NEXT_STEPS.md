# Exact continuation

Read CYVORA_MASTER_ROADMAP_V7.md, CYVORA_PERFORMANCE_SPECIFICATION.md, PROJECT_PROGRESS.md and AGENTS.md. Work in /workspace/cyvora-deploy (Next.js, not historical Windows/Vite path). Read installed Next docs before version-sensitive changes.

Current local production server may be on port 3100; inspect before starting another. Use npm run lint and npm run build -- --webpack in this Cloud environment. Start only one server. Python Playwright uses /usr/bin/chromium. Node unit test: node --experimental-strip-types tests/voice-engine.test.mjs.

Preserve all uncommitted changes. app-shell.tsx and the public/workspace directory predate this cycle and include existing personal assets awaiting publication approval. Do not include them in a public push without resolving that earlier block. New batch files and tests are listed in RECOVERY_GUIDE.md.

Next incomplete feature: Phase 06 Batch 6.2 multilingual transcription. First audit public/workspace/guide.js and design the consent/capability adapter around the reusable lib/voice/engine.ts. Do not permit duplicate audio captures or send audio automatically. Semantic voice activity detection and physical microphone verification from 6.1 are still partial.

Next performance task: record visible-frame timing distributions and traces, then set an adaptive quality policy. Existing offscreen pause fix is measured; no field INP, memory certification or Vega 3 results exist. Do not call Cloud headless results real-laptop performance.

Release remains pending; no current batch deployment occurred. Earlier Vercel Authentication / public asset approval are unresolved. Supabase production settings were copied earlier with explicit authorization; never print or commit secrets.
