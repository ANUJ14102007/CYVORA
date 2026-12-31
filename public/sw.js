// Only public same-origin application files. Never intercept API or model requests.
const cacheName = 'cyvora-shell-7-5'
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) =>
        c.addAll([
          '/',
          '/favicon.svg',
          '/site.webmanifest',
          '/cyvora.svg',
          '/cyvora-mobile.svg',
          '/cyvora-horizontal.svg',
          '/cyvora-mono.svg',
        ]),
      ),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('cyvora-shell-') && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
)
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (
    e.request.method !== 'GET' ||
    u.origin !== location.origin ||
    (u.search && !(u.pathname === '/' && e.request.mode === 'navigate')) ||
    !(
      u.pathname === '/' ||
      u.pathname.startsWith('/assets/') ||
      u.pathname.startsWith('/ocr/') ||
      /^\/(?:cyvora[\w-]*\.svg|earth-110m\.json|favicon\.svg|site\.webmanifest)$/.test(
        u.pathname,
      )
    )
  )
    return
  e.respondWith(
    (async () => {
      const c = await caches.open(cacheName)
      const stored = await c.match(u.pathname === '/' ? '/' : e.request)
      if (stored && u.pathname.startsWith('/assets/')) return stored
      try {
        const r = await fetch(e.request)
        if (!u.search && r.ok && r.status === 200 && !r.redirected)
          await c.put(e.request, r.clone()).catch(() => {})
        return r
      } catch {
        return stored || Response.error()
      }
    })(),
  )
})
