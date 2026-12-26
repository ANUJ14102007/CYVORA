# Anuj Goyal · Cybersecurity portfolio

Static site in dist. Serve it over localhost or HTTPS to enable browser modules, the globe data and Web Crypto. No database, analytics, account or secret is needed.

- Edit the profile, journey and contact copy in dist/index.html.
- Update project summaries, skills, GitHub links and the dated public commit snapshot in dist/data.js.
- The Canvas 2D renderer projects a rotating 3D point cloud and illustrative city routes in dist/universe.js. These paths are for visual exploration.
- The portrait in dist/assets/anuj.webp is an AI-styled version of Anuj’s saved portrait.
- The earth.bin point map was sampled from Natural Earth 1:10m land shapes distributed with QGIS. Each four-byte record is a little-endian pair of signed 16-bit integers. Units are hundredths of a degree longitude and latitude. Subtract 20000 from latitude values above 10000 to decode the coastal highlight.
- Space Grotesk and DM Mono are served locally. Their OFL licenses are included under dist/fonts.
- Local interaction sounds use short filtered noise. The on-page terminal responds to a list of portfolio commands and has no connection to a shell.

## CYVORA and LinkedIn update

The landing page keeps the original globe and manual switch. The next section has the animated AG lens. The portrait toggles between the LinkedIn photo and original illustration. The Stories gallery uses stories.js and post-media.js. Eight shared public posts and the profile PDF were used for editorial copy. The raw PDF and sensitive contact details are excluded. The CaseQuest poster contains a historical QR, with a separate competition link.

cyvora.html is a static application. directory.js lists the destinations. hub.js handles navigation, favourites, search and motion preferences. Progress and preferences are browser-local. The intelligence page uses a dated GitHub snapshot with manual refresh. The assistant provides local topic matching, opt-in browser voice services and optional on-device summaries when supported. Command only measures the current page. No account backend, provider credentials, central log collection or automatic synchronization is configured.

The uploaded NEXUS archive could not be decompressed. Studio and Atlas are independent browser implementations. The original source repository is needed for a full merge. The 8K option renders a single PNG on supported devices. Real-time canvases use adaptive scaling.

Verification used Node syntax checks, DOM tests with jsdom, and Canvas rendering for the globe, lens and studio. The managed preview relay failed to start. Live browser layout, native voice, QR, model and device-specific graphics remain unverified.
