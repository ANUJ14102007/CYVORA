# CYVORA
### See the Unseen. Secure the Future.
**Powered by ANUJ GOYAL**

CYVORA brings defensive security tools, public advisory information, AI workspaces and interactive 3D creation into a Liquid Glass interface.

## Start here

- [Complete root feature inventory](FEATURE_INVENTORY.md)
- [Three-site source and integration status](COMBINED-WEBSITE.md)
- [VengeanceUI catalog and integration status](VENGEANCEUI-STATUS.md)
- [34-phase acceptance tracker](PHASE-STATUS.md)
- [Setup and provider configuration](SOURCE-RELEASE.md)
- [Development checkpoints](PROJECT_PROGRESS.md)

## Websites and source

| Website | Source |
| --- | --- |
| [CYVORA](https://cyvora-anuj-goyal.vercel.app/) | Root React/Vite application |
| [Security Overview](https://anuj-goyal-cyvora.vercel.app/) | [Next.js source](source-sites/security-overview) |
| [CYVORA Workspace](https://anuj-goyal-cyvora.vercel.app/workspace/cyvora.html) | [Static workspace](source-sites/security-overview/public/workspace) |
| [Anuj Goyal portfolio](https://anujgoyal-blue.vercel.app/) | [portfolio-vercel branch](https://github.com/ANUJ14102007/CYVORA/tree/portfolio-vercel) |

Existing hosted websites may run older commits than this repository.

## Features

| Area | Included implementation |
| --- | --- |
| Security | Advisory exploration, defensive tools, Sentinel, Guard, Trace, Shield, Vault, Cortex and reports |
| Learning | Academy, awareness resources, decision scenarios and learning paths |
| AI | Local model workflows, provider discovery, text and scene requests with availability states |
| 3D | Explore, interactive objects, environments, materials, lighting and camera controls |
| Creative Studio | Scene editing, animation, saved projects and configuration transfer |
| Appearance | Liquid Glass palettes, finishes, backgrounds, motion settings and Liquid Metal controls |
| Gallery | Component previews, animated icons, blocks, registry source, templates and saved scenes |
| Accounts | Supabase sign-in, MFA, Studio snapshots, incident sync and combined Academy/scenario/guide sync with conflict checks |
| Combined workflows | Native incident board/history, metadata editing, saved report snapshots, Markdown/print export, both Academies, 18 legacy lessons, 12 practice cases, six Decision Room cases, skill map, flashcards, multilingual guides, blueprint, website monitor and timezone handoff |

## Current readiness

The three sites' sources are collected here. Their complete feature sets are still being merged into one runtime. The additional Next.js application is preserved under source-sites and is not automatically served by the root Vite application.

Google OAuth configuration, complete real-user login and cross-device cloud restore tests remain pending. The last provider verification recorded GitHub/email enabled, Google disabled and GPT reporting blocked access. Credentials belong in provider dashboards.

The VengeanceUI catalog contains 81 components, 134 blocks, 121 icons and 109 other registry entries plus three template links. Preview availability is distinct from integration into a real CYVORA action.

## Run locally

Use Node.js 24 and the repository lockfile.

```sh
npm ci
npm run prepare:local
npm start
```

For frontend development use `npm run dev`. Read SOURCE-RELEASE.md for backend and cloud configuration. Keep secret keys on the server.

## Verification

Root production build, TypeScript, lint, 51 API tests and 360 registry dispatch checks passed. Combined-learning unit and database-policy checks passed. Targeted desktop/mobile emulation covers incidents and learning persistence; handoff conversion and Vengeance workflow icons have dedicated tests. Full combined-site acceptance and physical-device testing remain open. See PHASE-STATUS.md for scope and limitations.

## Publication

Source is published on main and production deployment is authorized. Automatic Vercel Git deployment remains disabled; explicit releases use the connected Vercel project. This is not GitHub Pages hosting. See COMBINED-WEBSITE.md and the latest PROJECT_PROGRESS.md checkpoint.

## Licenses and contact

Retain bundled third-party licenses, including VengeanceUI and shader attributions. See public/ui-kit and legal documents for package-specific terms.

Copyright and privacy contact: aunjgoyal1410@gmail.com.

### Local reference assistant
Open **AI Hub → Open reference assistant** for defensive glossary explanations and validated CISA advisory lookup. Questions stay in the browser; public advisory refresh is separate. Download the explanation as text. This deterministic helper is labelled separately from GPT. See [ordered remaining work](REMAINING_WORK.md) for acceptance gaps.
