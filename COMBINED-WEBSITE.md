# CYVORA combined source workspace

The root contains the React/Vite CYVORA release, which is the intended front and theme for integration. The separate Gallery remains available.

## Included websites

| Website | Source in this branch | State |
| --- | --- | --- |
| cyvora-v7-live.vercel.app | Root src, server, public and showroom directories | Existing CYVORA implementation |
| anuj-goyal-cyvora.vercel.app | source-sites/security-overview | Complete source snapshot of the Next.js application |
| anuj-goyal-cyvora.vercel.app/workspace/cyvora.html | source-sites/security-overview/public/workspace | Static workspace source within the Next.js application |

The Next.js snapshot is pinned to bd633aab67aa0432189a8e588d13a849a392d80d. The root source starts from f0845b72616f81ab292c06eb19bc01b21aafb209.

## Integration status

The sources are collected in one branch. The unified runtime remains incomplete. The Next.js incident board, incident history, report pages and backend need adaptation to the React/Vite shell. Source inclusion alone does not make those routes available in the root app.

Existing root features include security advisory tools, AI workspaces, Studio, Gallery, appearance controls, cloud account UI and manual snapshot code. See FEATURE_INVENTORY.md for the root catalog and the reports below for acceptance gaps.

The static workspace includes Field guide, Skill map, Decision room, App blueprint, Academy, Verify, Atlas, Guard, Command, 3D Studio, Sentinel, Shield, Trace, Awareness, Vault, Cortex, AI Hub and Reports. Its complete registry is in source-sites/security-overview/public/workspace/directory.js.

The Next.js application includes Overview, Incidents, incident details and reports, Learning Lab and lessons, Monitoring, Assistant and Voice. Its app and lib directories preserve their implementation details.

## Authentication and cloud

Latest recorded provider check had GitHub and email enabled, Google disabled and GPT reporting missing-key. A complete real-user OAuth callback and authenticated cross-device snapshot restore remain unverified. Production credentials must be configured through provider dashboards. No secrets are included in this report.

## Validation

Previous root changes passed production builds and targeted desktop/mobile-emulation tests. The combined runtime has not passed an end-to-end integration suite. All 34 phases retain open acceptance items. See PHASE-STATUS.md. The copied Next.js snapshot was not rebuilt in this publication.

## Publication

This branch disables Vercel Git deployments. No hosting deployment is requested. Portfolio cards were applied separately on portfolio-vercel at 2e49dff18211692b74096d04b42822f4fb8bdef5.

## Remaining implementation

1. Adapt incident storage, authorization, history and report flows to the main shell.
2. Compare every static workspace action against its root counterpart and port missing behavior.
3. Configure Google OAuth and validate login, logout, callback failures and account isolation.
4. Test signed-in cloud backup and restore across accounts and devices.
5. Complete component integration and accessibility/performance acceptance before calling the combined website ready.
