import { gzipSync } from 'node:zlib'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
for (const dir of ['dist', 'dist/assets', 'dist/ocr']) {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    if (!f.isFile() || !/[.](js|css|json|svg|html)$/.test(f.name)) continue
    const path = dir + '/' + f.name
    const bytes = readFileSync(path)
    if (bytes.length > 1400)
      writeFileSync(path + '.gz', gzipSync(bytes, { level: 7 }))
  }
}
