# CYVORA 7.5 | Local edition
 
[Open online](https://cyvora-anuj-goyal.vercel.app/) · [Design Studio](https://cyvora-anuj-goyal.vercel.app/#/gallery)

Windows x64 users can extract the complete folder and double-click Start-CYVORA.cmd. Keep the console open. If local launch fails, use Open-CYVORA-Online.url. The public site needs no local Node installation.

See the Unseen. Secure the Future. • Powered by ANUJ GOYAL

## Launch

1. Windows x64 includes Node.js 24.24.0 with its license. Other platforms require Node.js 24 LTS. Tested on Linux with Node 24.22.3 and Chromium 156.
2. Extract the complete CYVORA folder, including .api-build, dist and dist/ocr. Do not open the HTML file directly.
3. Double-click Start-CYVORA.cmd on Windows, or run `node start.mjs` from the extracted folder. Prebuilt files need no npm install.
4. Keep the terminal open and visit http://127.0.0.1:5173/ in Chrome. Ports 5173 and 8787 must be available. Stop with Ctrl+C before starting another copy. The static UI and API are deliberately local. Do not expose the ports to the internet.
5. If updating, keep the previous ZIP and back up your local data first. Close old app tabs before restarting. Use the same browser, profile and hostname to see previous data. Clear site data only if you have backed up the browser content.

## Try first

- Live Monitor → choose a service and requests per window. Data is collected from the local CYVORA API, including real health checks. A new session may need time to collect two windows. Select a heatmap cell for detail. No simulated attacks or device-wide collection.
- Cybersecurity → Reports → save a snapshot and compare it with a later window. Up to 20 summaries per browser. Use CSV, JSON or Print / Save PDF. Snapshot labels identify local API observation time.
- Guard → Document studio → select up to two documents or images. English and Hindi OCR assets are bundled locally. Selectable PDF text is supported up to 30 pages. For scanned documents, use images of the pages. In AI Hub with a connected Ollama model, review a source excerpt and explicitly choose whether to send a draft.
- Verify → QR preview checks an image locally without opening a URL. Trace → use authorized logs only, check masked text and review status before export. Automatic masking can miss sensitive data.
- Academy → 18 topics in three levels, 54 exercises and revision cards. Arena includes a fictional branching case. Awareness has six guides.
- Settings → Local account. A 14+ character password is required. After login, use your current password to generate a recovery code. Store privately. The code can be used once and invalidates old sessions. Profiles are optional, local and distinct from cloud sign-in.
- Vault and encrypted conversations require separate passphrases. Titles are visible. Forgotten passphrases cannot be restored. Browser preferences, activity, lesson progress and local snapshots are shared across local profiles. Sign-out does not erase browser data. Save the encrypted Vault backup separately.
- Use CLOUD.md only for optional hosted services. Ollama models and external provider credentials are not bundled. See AI_SETUP.md. Never distribute a ZIP containing credentials. Voice needs browser support and explicit permissions.
- Some visited screens can reload from the offline cache. API features still require the local server. Live third-party data depends on network availability.

## Local profile backup

Stop the app. Run `node backup.mjs save /private/path/backup.sqlite` and keep this sensitive file outside the app folder. It contains account verifiers, recovery proofs and profile data. It does not include browser storage or active sessions. Use `node backup.mjs restore /private/path/backup.sqlite /private/path/restored.sqlite` with a new path. Set CYVORA_DATABASE to the restored file before launching. Default storage is ~/.cyvora/accounts.sqlite. The tool will not overwrite existing files.

## Source edition

The same ZIP includes source. To rebuild use npm ci --ignore-scripts, npm run prepare:local, npm run lint, npm run test:api and npm start. The optional QA browser scripts expect CYVORA_BROWSER_DRIVER to point to playwright-core and CYVORA_CHROME to your Chrome executable. Use an isolated test database with CYVORA_DATABASE=:memory: for qa/release.cjs. qa/postgres.mjs uses @electric-sql/pglite 0.6.4 in a separate QA environment. Read RELEASE.md for limits. Earlier plans and audits are historical.
