# Deployment notes for this checkpoint

Existing projects: portfolio anujgoyal / https://anujgoyal-blue.vercel.app; CYVORA anuj-goyal-cyvora / https://anuj-goyal-cyvora.vercel.app. Do not create additional deployment projects or remove unrelated projects.

This cycle is local development only. Before publishing, resolve earlier GitHub personal-asset approval and verify public CYVORA protection settings. Use the existing Next.js project and feat/cyvora-app branch. Review the exact source diff; preserve earlier assets separately. Run typecheck, production build, voice browser test and render lifecycle test. Ensure only /voice grants microphone=(self), other routes retain microphone=(). Verify fresh public HTTPS requests, microphone permission flow, database connectivity and AI fallback labels after deployment. Do not publish local secret files, private data, .next, node_modules or temporary recordings.

Rollback by promoting the last verified deployment through the existing project after reviewing its commit; do not delete production assets or rewrite Git history. See RECOVERY_GUIDE.md.
