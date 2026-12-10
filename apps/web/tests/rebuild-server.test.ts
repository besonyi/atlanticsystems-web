import { describe, it, expect, afterEach } from 'vitest'
import type { AddressInfo } from 'node:net'
import { createRebuildServer } from '../rebuild/server.mjs'

let close: (() => Promise<void>) | undefined
afterEach(async () => {
  await close?.()
  close = undefined
})

/** Starts a server on a free port with a fake build that waits until released. */
async function start(secret = 's3cret') {
  const builds: string[] = []
  let release: () => void = () => {}
  const build = async (reason: string) => {
    builds.push(reason)
    await new Promise<void>((r) => (release = r))
  }
  const { server, idle } = createRebuildServer({ secret, build, log: () => {} })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  close = () => new Promise((r) => server.close(() => r()))
  const post = (headers: Record<string, string> = { 'x-rebuild-secret': secret }, body = '{"reason":"articles:x"}') =>
    fetch(`${url}/rebuild`, { method: 'POST', headers, body })
  return { builds, post, url, idle, releaseBuild: () => release() }
}

describe('rebuild server', () => {
  it('starts a build on a POST with the right secret', async () => {
    const s = await start()
    const res = await s.post()
    expect(res.status).toBe(202)
    expect(s.builds).toEqual(['articles:x'])
    s.releaseBuild()
  })

  it('refuses a wrong or missing secret', async () => {
    const s = await start()
    expect((await s.post({ 'x-rebuild-secret': 'nope' })).status).toBe(401)
    expect((await s.post({})).status).toBe(401)
    expect(s.builds).toEqual([])
  })

  it('refuses every request when no secret is configured', async () => {
    const s = await start('')
    expect((await s.post({ 'x-rebuild-secret': '' })).status).toBe(401)
  })

  it('answers 404 to anything but POST /rebuild', async () => {
    const s = await start()
    expect((await fetch(`${s.url}/rebuild`)).status).toBe(404)
    expect((await fetch(`${s.url}/other`, { method: 'POST' })).status).toBe(404)
  })

  it('runs one more build, not many, for publishes during a build', async () => {
    const s = await start()
    await s.post()
    await s.post(undefined, '{"reason":"a"}')
    await s.post(undefined, '{"reason":"b"}')
    expect(s.builds).toHaveLength(1)
    s.releaseBuild()
    await new Promise((r) => setTimeout(r, 20))
    expect(s.builds).toHaveLength(2)
    s.releaseBuild()
    await s.idle()
    expect(s.builds).toHaveLength(2)
  })

  it('keeps serving after a failed build', async () => {
    const { server, idle } = createRebuildServer({
      secret: 'k',
      build: async () => {
        throw new Error('editor down')
      },
      log: () => {},
    })
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
    close = () => new Promise((r) => server.close(() => r()))
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/rebuild`
    expect((await fetch(url, { method: 'POST', headers: { 'x-rebuild-secret': 'k' } })).status).toBe(202)
    await idle()
    expect((await fetch(url, { method: 'POST', headers: { 'x-rebuild-secret': 'k' } })).status).toBe(202)
  })
})
