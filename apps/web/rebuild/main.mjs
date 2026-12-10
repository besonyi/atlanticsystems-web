// The builder service: builds the static site from the editor once it answers, then
// rebuilds on each publish (POST /rebuild from Payload). Output goes to $SITE_DIR/current,
// which the web service (Caddy) serves.
import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRebuildServer } from './server.mjs'
import { publish } from './publish.mjs'

const WEB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SITE_DIR = process.env.SITE_DIR || '/site'
const PORT = Number(process.env.REBUILD_PORT || 4000)
const CMS_URL = process.env.CMS_URL
const SECRET = process.env.REBUILD_WEBHOOK_SECRET || ''

if (!CMS_URL) throw new Error('CMS_URL is not set')
if (!SECRET) console.warn('[rebuild] REBUILD_WEBHOOK_SECRET is not set: publishes will not rebuild the site')

const run = (cmd, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { cwd: WEB, stdio: 'inherit', env: process.env })
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${cmd} ${args.join(' ')} exited ${code}`))))
  })

async function build() {
  // Astro builds into apps/web/dist (same disk as its cache); publish copies it to the site volume.
  await run('pnpm', ['exec', 'astro', 'build'])
  await publish(path.join(WEB, 'dist'), SITE_DIR)
}

async function waitForEditor() {
  for (;;) {
    try {
      const res = await fetch(`${CMS_URL}/api/globals/site-settings`)
      if (res.ok) return
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 3000))
  }
}

const { server, trigger } = createRebuildServer({ secret: SECRET, build })
server.listen(PORT, () => console.log(`[rebuild] listening on :${PORT}`))
await waitForEditor()
trigger('start')
