# CYVORA by ANUJ GOYAL

Public app · https://cyvora-anuj-goyal.vercel.app/

This branch contains the editable Vite application and isolated interactive component build. The older Next.js project and the portfolio use different branches. The release branch opts out of automatic Vercel Git builds to avoid publishing the personal loopback API or sending this source to the portfolio project. Use the staging command in DEPLOYMENT_GUIDE.md. The published deployment is independently verified.

To run the source checkout, install Node.js 24 and use npm ci, npm run prepare:local and node start.mjs. The portable ZIP includes a Windows runtime and precompiled assets. The repository intentionally excludes local databases, environment files, dependencies, generated dist directories and the Windows executable. Run npm run lint, npm run test:api and node qa/hosted-gpt.mjs "$(node deploy/stage.mjs)" for the server contract checks on Linux.

## Studio and Academy

Settings supports separate Academy transfers and Studio snapshots. Studio backup sends project names, settings, palettes, timestamps and favorite flags. No thumbnails, audio files, passwords, transcripts or tokens are part of a snapshot. Refresh after signing in and verifying MFA. Merge adds missing names and leaves local conflicts alone. The selector lists the latest 25 snapshots. The connected project already has both database migrations. Do not reapply them there.

## Hosted GPT

An optional server endpoint accepts a single verified account and one usage grant at a time. Set OPENAI_API_KEY, CYVORA_GPT_OWNER_ID (the authorized Supabase auth user UUID) and CYVORA_GPT_GRANT_ID (a fresh operator-generated UUID) in the production server environment only. Redeploy after changing variables. No tokens belong in source or frontend variables. Reserve a new grant only for a separately authorized request. Failed upstream calls also consume the reservation. The role policy checks ownership and verified MFA. The paid request requires the user to select a model and confirm the specific prompt. A standard ChatGPT subscription does not supply API credits.

Google and GitHub credentials must be set in Supabase Auth. The provider callback is https://pycbnmiepwilegqsowsa.supabase.co/auth/v1/callback and the application return URL is https://cyvora-anuj-goyal.vercel.app/. These providers were disabled when checked. No genuine paid request or user session was available for testing.
