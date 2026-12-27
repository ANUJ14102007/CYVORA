# Recovery checkpoint

Base commit before this batch: 6f989a29897507f64f1aebaf0e24ac203b75d19a on feat/cyvora-app. No force push, history rewrite, schema migration or secret publication was performed.

Changes from this batch: lib/voice/engine.ts; components/voice/voice-workspace.tsx; app/voice/page.tsx; app/assistant/page.tsx voice link; next.config.ts route-scoped mic policy; app/globals.css voice visualization; components/overview/defense-field.tsx visibility lifecycle; tests and audit documents.

Do not reset the entire working tree: earlier app-shell and public/workspace changes belong to the previous integration work. To roll back this batch, remove its new voice route/components/engine, remove the assistant link and route-specific microphone header, and restore only the defense-field loop and appended voice styles using the base commit for reference. Keep the roadmap and evidence.

Run npm ci; npm run lint; npm run build -- --webpack; npm run start -- --hostname 127.0.0.1 --port 3100. Check for an existing server before starting another. The Cloud environment blocks Turbopack child port binding, so webpack is used for local verification. Vercel builds can retain their original compiler command.
