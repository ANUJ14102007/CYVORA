**Latest CYVORA release by ANUJ GOYAL** · [Live site](https://cyvora-anuj-goyal.vercel.app/) · [Build and configuration](SOURCE-RELEASE.md)

> **Updated local release** — Start with [START-HERE.md](START-HERE.md) and [RELEASE.md](RELEASE.md).

# CYVORA

## Permanent CYVORA identity

**See the Unseen. Secure the Future.**  
AI-Powered Cybersecurity & Real-Time Intelligence  
Powered by ANUJ GOYAL

The public identity supersedes all previous branding in historical notes and screenshots. Preserve technical storage keys, query parameters, API headers, event names and source identifiers. The [official product catalogue](MASTER_ROADMAP.md#official-product-catalogue) distinguishes implemented surfaces from future names. Models and providers keep their own attribution.

Use npm.cmd run dev for the frontend and npm.cmd run build:api followed by npm.cmd run start:api for the local API. Check existing servers first. Read [AI setup](AI_SETUP.md) and [next steps](NEXT_STEPS.md).

## V5 Cybersecurity Hub

Open [the Hub](http://127.0.0.1:5173/#/security) on the existing Vite origin. Search or filter by task, expand Preview for scope, or use Ctrl+K for a direct product link. Command requires the loopback API. Intel uses the same API for public CISA records. Sentinel can explain fixed lessons through a selected installed Ollama model. Local exercises need no accounts. See [V5 scope and status](MASTER_ROADMAP.md), [feed semantics](SECURITY_FEED.md) and the [handover](NEXT_STEPS.md).

## Frontend tooling


This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

## Homepage feature discovery

The [feature inventory](FEATURE_INVENTORY.md) is generated from [the registry](src/utils/features.ts). The directory mounts after the original Studio section when it approaches the viewport. It reuses the live canvas and hash routes. Keep the hero, navigation, footer, theme variables and legacy anchor IDs intact.

### Checklist for adding a feature

1. Implement and test the real tool first. Keep heavier views behind a route-level dynamic import. Never request device permissions when rendering a card.
2. Register one primary entry with `add` in `src/utils/features.ts`. Provide a category, unique stable ID, concise title and description, Lucide icon, working target, search aliases and any capability requirement. Source order sets display order. Stable IDs preserve favorites. The registry supplies the search index, section lists and personalized shortcuts.
3. Use `chip` for related controls that belong on a primary card. Keep all primary tools visible in the default view. For a nested panel add a typed `Panel` key in `src/utils/entry.ts` and the corresponding `data-entry` attribute on the destination. The router reveals closed ancestors and focuses that control after lazy loading.
4. Route new actions through an existing handler in `src/utils/launch.ts` or the shared command palette. Extend the capability checks in `Directory.tsx` for conditional tools. Keep voice, audio, camera and recording opt-in. Gate unavailable actions, including dependent shortcuts. The creator currently supports local rules only.
5. Objects, environments, animation presets, graphics modes and interface looks are generated from their existing catalogs. Include a description and static line art for new objects, and an environment tint and description for new worlds. Use bounded SVG or CSS previews with reserved dimensions. Never create another WebGL context.
6. On Node 24.5+ run `node check-directory.mjs --write` and review the inventory diff. Run `node check-directory.mjs` to check IDs, routes, target markers, catalog coverage, command mapping and search. The check also exercises every registered launch path and object destination with isolated workspace and browser substitutes. It verifies built-in theme coverage, route dispatch and search aliases. It does not test native dialogs or GPU rendering. A new interaction without a route or command still needs manual review.
7. Test each action directly from home, keyboard and touch access, favorites and history, Back, and capability fallbacks. Check 320, 375, 390, 768, 1024, 1366 and 1920 px with Original and Liquid Glass. Compare the original top area against the saved reference before releasing. Run `npm.cmd run build` and `npm.cmd run lint`.

Directory activity stays local under `nexus.directory.v1`. The last 32 launches and six search terms determine recent and frequently used shortcuts. Object favorites and opened projects use the existing profile. Clear activity retains projects, favorites and unrelated command histories.

### Step 4.9 directory and navigation

Register working tools once via add or chip in src/utils/features.ts. Use a stable ID, distinct Lucide icon or preview, concise copy, keywords, capability and a real destination. Children inherit their parent's visibility. Add a dispatch test for new destination types. Keep heavy implementations out of the registry.

The homepage is an explicit selection in src/utils/homeDirectory.ts. Keep at most 49 unique IDs across the seven subject groups plus All Features. Every homepage card must have a recipe in src/utils/previewMotion.ts. Register advanced tools in src/utils/features.ts without automatically promoting them. Keep excluded tools in their workspaces and Ctrl+K. Run node check-directory.mjs --write and review FEATURE_INVENTORY.md after changes.

Use node check-directory.mjs --write to regenerate FEATURE_INVENTORY.md. Check a clean browser profile and a saved project, tab and Escape behavior, favorites and pins after reload, direct navigation and return, reduced motion, Liquid Glass and mobile. Use the existing server. Verify one canvas and run the build and lint before delivery.
