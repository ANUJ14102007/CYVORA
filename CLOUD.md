# Optional Supabase connection

The ZIP runs without a hosted service. Project pycbnmiepwilegqsowsa already has the migration. Its publishable configuration is included. For a different project follow the steps below. The local SQLite login and hosted identities are separate. Only the Academy lesson IDs and snapshot time can be transferred, and only after explicit confirmation. This build has no background cloud synchronization.

1. In a dedicated Supabase project, apply deploy/cloud.sql once. It creates a new table named cyvora_progress_v7. Enable the Data API for the public schema. The policy requires an authenticated owner and AAL2. No anon access is granted.
2. Configure Auth redirect URLs for the exact origin used, including the trailing slash, for example https://cyvora-anuj-goyal.vercel.app/ and http://127.0.0.1:5173/. Use that same origin for the whole flow. Enable email and TOTP. Google and GitHub require their own provider applications and secrets in Supabase Auth. Passkeys require a supported device, a suitable origin, and matching relying party settings. Use localhost or a verified HTTPS deployment for WebAuthn.
3. Set CYVORA_SUPABASE_URL to the project's standard HTTPS URL and CYVORA_SUPABASE_PUBLISHABLE_KEY to its sb_publishable_ key in the process environment before starting node start.mjs. These two values are intentionally public. Never put service-role credentials or OAuth client secrets in the ZIP. The launcher serves these two fields at /cloud.json and restricts the browser connection policy to that project.
4. In Settings choose Cloud account & sync. After authentication, verify the authenticator code before backup, restore or deleting a snapshot. Use the same browser tab for PKCE and recovery. A backup overwrites the previous cloud copy. Restore replaces the shared Academy progress on this device. Deleting a snapshot does not delete the hosted identity.
5. Test with two disposable accounts and confirm cross-user reads fail before using real data. qa/postgres.mjs was run in an isolated PGlite environment with simulated auth.uid() and auth.jwt() to check SQL behavior. Live Google, GitHub, email, MFA and passkey ceremonies are unverified.

Official references
- https://supabase.com/docs/guides/auth/passkeys
- https://supabase.com/docs/guides/auth/auth-mfa/totp
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/auth/social-login/auth-google
- https://supabase.com/docs/guides/auth/social-login/auth-github

## 7.5 update
See SOURCE-RELEASE.md for Studio scene transfer and usage-grant policies. The earlier lesson-only description applies to Academy. Project snapshots are a separate manual transfer. No continuous background synchronization runs.
