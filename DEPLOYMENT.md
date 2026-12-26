# Vercel deployment guide

## Export provenance

Original saved Site version 4, commit a842daefcc2e449855f7bea1d585b8cadc5c88e9.
Every tracked file from that commit is included unchanged. The three new files
package.json, vercel.json and this guide are portable hosting helpers only.
The original README and .openai/hosting.json are retained for the archive.
Do not copy .openai/hosting.json into Vercel or another Site; it identifies the original Site.

## Local preview on Windows

Extract the ZIP. Open PowerShell in the extracted directory, then run:

    py -m http.server 8080 --directory dist

Open http://localhost:8080/ in your browser. No npm install required.
If Python is not installed, use another static HTTP server with dist as its root.

## GitHub and Vercel

1. In ANUJ14102007/CYVORA, create a NEW branch called portfolio-vercel from main.
   Do not overwrite main or remove existing submission files.
2. Upload the extracted dist/ directory and the root package.json, vercel.json,
   original README.md and DEPLOYMENT.md to the new branch. Do not upload .openai.
3. Sign in to Vercel. On the Hobby plan choose Add New > Project and import
   ANUJ14102007/CYVORA. Choose a separate project name, preferably anujgoyal,
   if available. Avoid overwriting or reusing your different existing
   anuj-goyal-cyvora project.
4. Set Framework Preset to Other, Root Directory to the folder holding package.json,
   Build Command to npm run build, Output Directory to dist, and Installation Command
   blank. Configure the new branch as production branch before production deployment;
   if the initial import deploys main, treat it as a preview and verify the correct branch before publishing.
5. Deploy the intended branch, wait for READY, and verify both / and /cyvora.html,
   images, custom fonts, globe, local lab, navigation and mobile layout.
6. In the new project's Settings > Domains, add anujgoyal.vercel.app if available.
   Vercel will confirm the domain or report that it is unavailable. Do not buy a
   domain or upgrade the plan. Use the generated vercel.app address otherwise.

## Runtime limits

The original is a buildless HTML/CSS/browser ES-module application. It has no
Node server, cloud database, account backend, secret environment variables or
paid API dependency. Static assets, fonts, canvas graphics and browser-local
features are included. GitHub intelligence refresh, optional device voice services,
and other browser-dependent functionality retain their original implementation
but may depend on the browser, permissions, public service rate limits and network.
Local storage does not migrate automatically between different website origins.
This guide does not create a Vercel deployment or confirm domain availability.
