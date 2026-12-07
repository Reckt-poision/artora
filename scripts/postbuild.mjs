// Strips files the Sites uploader refuses (hidden files and source maps)
// from the static build output, so `deploy.json` can point straight at
// dist/client. The Worker bundle in dist/artora keeps its source map:
// wrangler's generated deploy config references index.js.map, and deleting it
// makes `wrangler deploy` fail with "Invalid source map path".
import { readdirSync, rmSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

function clean(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (name.startsWith('.') || name.endsWith('.map')) {
      rmSync(path, { recursive: true, force: true })
      continue
    }
    if (statSync(path).isDirectory()) clean(path)
  }
}

clean(fileURLToPath(new URL('../dist/client', import.meta.url)))
