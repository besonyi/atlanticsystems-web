// The rebuild webhook receiver. Payload POSTs here when something is published
// (apps/cms/src/hooks/triggerRebuild.ts); a build runs, and publishes during a build
// queue exactly one more build. Only reachable on the deployment's private network.
import http from 'node:http'
import { timingSafeEqual } from 'node:crypto'

const sameSecret = (given, expected) => {
  if (!expected || typeof given !== 'string') return false
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

/**
 * @param {{ secret: string, build: (reason: string) => Promise<void>, log?: (msg: string) => void }} options
 * @returns {{ server: http.Server, trigger: (reason: string) => void, idle: () => Promise<void> }}
 */
export function createRebuildServer({ secret, build, log = console.log }) {
  let running = null
  let queued = null

  const run = (reason) => {
    running = (async () => {
      const started = Date.now()
      log(`[rebuild] building (${reason})`)
      try {
        await build(reason)
        log(`[rebuild] done in ${Math.round((Date.now() - started) / 1000)} s`)
      } catch (error) {
        log(`[rebuild] FAILED (${reason}): ${error instanceof Error ? error.message : error}; the previous site stays live`)
      }
    })().finally(() => {
      running = null
      if (queued !== null) {
        const next = queued
        queued = null
        run(next)
      }
    })
  }

  const trigger = (reason) => {
    if (running) queued = reason
    else run(reason)
  }

  const idle = async () => {
    while (running) await running
  }

  const server = http.createServer((req, res) => {
    if (req.method !== 'POST' || req.url !== '/rebuild') {
      res.writeHead(404).end()
      return
    }
    if (!sameSecret(req.headers['x-rebuild-secret'], secret)) {
      res.writeHead(401).end()
      return
    }
    let body = ''
    req.setEncoding('utf8')
    req.on('data', (chunk) => {
      body += chunk
      if (body.length > 10_000) req.destroy()
    })
    req.on('end', () => {
      let reason = 'webhook'
      try {
        const parsed = JSON.parse(body || '{}')
        if (typeof parsed.reason === 'string') reason = parsed.reason.slice(0, 200)
      } catch {
        // a body that isn't JSON still triggers a build
      }
      trigger(reason)
      res.writeHead(202).end()
    })
  })

  return { server, trigger, idle }
}
