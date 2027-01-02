# CYVORA combined website — current implementation

The root React/Vite app preserves CYVORA’s 3D globe homepage, theme, navigation and separate Gallery. The two additional applications are preserved under `source-sites/security-overview` as well as the native integrations below. Source preservation is not proof of complete runtime parity.

## Native integrations

| Source capability | Actual root destination | Implementation |
| --- | --- | --- |
| Incident board, details and history | `#/security/reports` | Create/filter records, stages, append-only notes, JSON transfer, metadata audit, immutable report snapshots, Markdown/printable HTML and text reports; optional private owner/MFA cloud workspace with keep-both conflict recovery |
| Decision scenarios and glossary | `#/security/academy` | Three source scenarios, feedback/debrief, local answers, export/import and searchable glossary |
| Multilingual field guide | `#/security/academy` | 31 guides and 18 lesson references, search, English/Hindi/Hinglish, bookmarks and permission checklist |
| Application blueprint | `#/security/labs` | Six configurable design controls and simulation links |
| Website monitoring | `#/security/operations` | Four fixed owned websites, observed HTTP status/latency/timestamps, bounded refresh and unavailable states |
| Incident handoff clock | `#/security/globe` → Simulation | 14 reference countries, UTC conversion including daylight saving, official resource links; no fabricated geographic telemetry |
| Original Workspace Academy | `#/security/academy?module=academy` | 18 lessons with quizzes, 12 practice cases, flashcards, safety checklists and local progress |
| Skill map and Decision Room | `#/security/academy?module=path` and `?module=cases` | Six skill tracks, six three-decision cases, debrief, recommendations and persisted scores |
| Combined learning cloud | `#/settings` → Cloud | Academy IDs, scenario answers, guide bookmarks, original lesson/case progress and decision scores; explicit load/merge/save, conflict detection, revision checks and export/import |
| VengeanceUI workflow icons | Cloud account, learning and incident actions | Actual login, upload/download and backup buttons; keyboard/touch feedback and reduced-motion fallback |

Existing security, AI, Studio, animation, 3D, appearance and Gallery tools remain in the shared shell. See FEATURE_INVENTORY.md. The homepage directory remains 25 curated tools.

## Source preservation

- Root: original CYVORA globe application.
- `source-sites/security-overview`: Next.js Security Overview snapshot, originally pinned to `bd633aab67aa0432189a8e588d13a849a392d80d`.
- `source-sites/security-overview/public/workspace`: legacy CYVORA workspace source.
- Portfolio remains on `portfolio-vercel`; its homepage already features the globe website and all three original links.

## Authentication and real-service limits

Latest public Supabase settings check: GitHub and email enabled; Google disabled. The shared dashboard browser still displayed Supabase sign-in, so Google provider credentials/configuration could not be completed. Do not treat dashboard sign-in as successful app OAuth acceptance.

Private learning/incident tables enforce owner identity and MFA. Migration and isolated PostgreSQL policy tests passed. Real signed-in, cross-device restore and account-switch journeys still require acceptance. OpenAI’s production provider endpoint currently reports `blocked`; an HTTP 200 catalog response is not successful inference.

## Remaining acceptance

- Google provider setup and actual OAuth callback/login/logout tests.
- Real authenticated cloud transfer across two devices/accounts, including disconnection and conflict recovery.
- Action-by-action parity of every legacy and Next.js workflow, including assistant/voice behavior and remaining scene exports. Native report snapshots and print/Markdown export are now implemented. Original Academy lesson deep links are now implemented and tested.
- VengeanceUI’s entire upstream catalog is not integrated into business actions. Gallery demos and native workflow integrations are separate categories.
- All 34 phases retain open acceptance; physical voice, accessibility breadth and target Ryzen/Vega hardware performance are not verified.

## Publication

The user explicitly authorized GitHub main updates and Vercel production deployment. Earlier “do not deploy” notes are historical. Automatic Git deployments remain disabled; production releases are explicitly initiated and verified.

## Native reference assistant continuation
AI Hub now includes the original Security Overview local glossary/advisory explainer. It uses the shared validated CISA feed, labels snapshot dates and feed state, distinguishes missing identifiers from safety, exports plain text, and does not send the question to a model. Mounted only while open; no extra renderer or dependency. Source: `src/views/OfflineExplainer.tsx`, `src/utils/offlineExplainer.ts`. Three unit cases, 390/1366 browser interaction tests, build and lint pass. Google remains disabled. Latest OpenAI catalog is configured, but actual signed-in inference is unverified.
