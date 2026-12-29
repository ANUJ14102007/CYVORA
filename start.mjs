// Local-only static host. Serve only build output, never source, profiles or environment files.
import { createServer } from 'node:http'
import { readdirSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawn } from 'node:child_process'
const root = fileURLToPath(new URL('.', import.meta.url))
const dist = join(root, 'dist')
const defaults=JSON.parse(readFileSync(join(dist,'cloud.json'),'utf8'))
const url = process.env.CYVORA_SUPABASE_URL || defaults.url
const key = process.env.CYVORA_SUPABASE_PUBLISHABLE_KEY || defaults.key
const cloud =
  /^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url) &&
  /^sb_publishable_[a-zA-Z0-9_-]+$/.test(key)
const types = {
  '.gz': 'application/octet-stream',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.txt':'text/plain',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
}
const publicFiles = new Map()
for (const dir of ['', 'assets/', 'ocr/', 'ui-kit/', 'play/'])
  for (const f of readdirSync(join(dist, dir), { withFileTypes: true })) {
    if (f.isFile() && Object.hasOwn(types, extname(f.name)))
      publicFiles.set('/' + dir + f.name, readFileSync(join(dist, dir, f.name)))
  }
publicFiles.set(
  '/cloud.json',
  Buffer.from(JSON.stringify(cloud ? { url, key } : {})),
)
const web = createServer((req, res) => {
  const pathname = req.url.split('?')[0]
  const name = pathname === '/' ? '/index.html' : pathname==='/play/'?'/play/index.html':pathname
  if (
    !['127.0.0.1:5173', 'localhost:5173'].includes(req.headers.host) ||
    !['GET', 'HEAD'].includes(req.method) ||
    !publicFiles.has(name)
  ) {
    res.writeHead(404)
    res.end()
    return
  }
  const zipped =
    publicFiles.has(name + '.gz') &&
    /\bgzip\b/.test(req.headers['accept-encoding'] || '') &&
    !name.endsWith('.gz')
  const file = publicFiles.get(zipped ? name + '.gz' : name)
  res.writeHead(200, {
    Vary: 'Accept-Encoding',
    'Content-Length': file.length,
    ...(zipped ? { 'Content-Encoding': 'gzip' } : {}),
    'Content-Type': types[extname(name)],
    'Cache-Control': name.startsWith('/assets/')
      ? 'public,max-age=31536000,immutable'
      : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': name.startsWith('/play/')?'SAMEORIGIN':'DENY',
    ...(name.startsWith('/play/')?{'Access-Control-Allow-Origin':'*'}:{}),
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'microphone=(self)',
    'Content-Security-Policy':
      "default-src 'self'; frame-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self' http://127.0.0.1:* " +
      (cloud ? url : '') +
      " https://api.github.com https://www.cisa.gov https://raw.githubusercontent.com blob:; img-src 'self' blob: data:; worker-src 'self' blob:; media-src 'self' blob: data:; object-src 'none'; base-uri 'none'; frame-ancestors " + (name.startsWith('/play/')?"'self'":"'none'"),
  })
  res.end(req.method === 'HEAD' ? undefined : file)
})
web.on('error',err=>{
 console.error(err.code==='EADDRINUSE'?'Port 5173 is already in use. Close the previous server and try again.':err.message)
 process.exitCode=1
})
web.listen(5173, '127.0.0.1', () => {
  if(process.platform==='win32')spawn('explorer.exe',['http://127.0.0.1:5173/'],{stdio:'ignore'}).on('error',()=>console.log('Open http://127.0.0.1:5173/ manually.'))
  // Respect configured network routes while keeping local inference on loopback.
  const bypass=[process.env.NO_PROXY,process.env.no_proxy,'localhost','127.0.0.1','::1'].filter(Boolean).join(',')
  const api = spawn(
    process.execPath,
    ['--env-file-if-exists=server/.env.local', '.api-build/server/main.js'],
    { cwd: root, stdio: 'inherit', env:{...process.env,NO_PROXY:bypass,no_proxy:bypass,NODE_USE_ENV_PROXY:process.env.NODE_USE_ENV_PROXY??'1'} },
  )
  api.once('exit', (code) => {
    if (code) process.exitCode = code
    web.close()
    web.closeAllConnections()
  })
  for (const sig of ['SIGTERM', 'SIGINT']) process.once(sig, () => api.kill())
  console.log(
    'CYVORA · Open http://127.0.0.1:5173/ in Chrome. Press Ctrl+C to stop.',
  )
})
