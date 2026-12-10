import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest'
import type { Payload } from 'payload'
import { triggerRebuild } from '@/hooks/triggerRebuild'
import { getTestPayload } from './helpers'

const URL = 'http://127.0.0.1:9999/rebuild'

beforeEach(() => {
  process.env.REBUILD_WEBHOOK_URL = URL
  process.env.REBUILD_WEBHOOK_SECRET = 's3cret'
})
afterEach(() => {
  delete process.env.REBUILD_WEBHOOK_URL
  delete process.env.REBUILD_WEBHOOK_SECRET
  vi.unstubAllGlobals()
})

describe('triggerRebuild', () => {
  it('posts to the webhook with the secret', async () => {
    const stub = vi.fn(async () => new Response(null, { status: 202 }))
    await triggerRebuild('articles:nis2-readiness', stub as typeof fetch)
    expect(stub).toHaveBeenCalledTimes(1)
    const [url, init] = stub.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe(URL)
    expect(init.method).toBe('POST')
    expect(new Headers(init.headers).get('x-rebuild-secret')).toBe('s3cret')
    expect(JSON.parse(String(init.body))).toEqual({ reason: 'articles:nis2-readiness' })
  })

  it('does nothing without a webhook URL', async () => {
    delete process.env.REBUILD_WEBHOOK_URL
    const stub = vi.fn()
    await triggerRebuild('x', stub as unknown as typeof fetch)
    expect(stub).not.toHaveBeenCalled()
  })

  it('never throws when the webhook is down', async () => {
    const stub = vi.fn(async () => {
      throw new Error('ECONNREFUSED')
    })
    await expect(triggerRebuild('x', stub as unknown as typeof fetch)).resolves.toBeUndefined()
  })

  it('never throws when the webhook answers with an error', async () => {
    const stub = vi.fn(async () => new Response('nope', { status: 500 }))
    await expect(triggerRebuild('x', stub as typeof fetch)).resolves.toBeUndefined()
  })
})

describe('publishing triggers a rebuild', () => {
  let payload: Payload
  let area: number | string

  beforeAll(async () => {
    payload = await getTestPayload()
  })

  it('a draft save does not rebuild; publishing does', async () => {
    const stub = vi.fn(async () => new Response(null, { status: 202 }))
    vi.stubGlobal('fetch', stub)
    const draft = await payload.create({
      collection: 'service-areas',
      locale: 'en',
      draft: true,
      data: { slug: 'cybersecurity', title: 'Cybersecurity', _status: 'draft' } as never,
    })
    area = draft.id
    expect(stub).not.toHaveBeenCalled()
    await payload.update({ collection: 'service-areas', id: area, locale: 'en', data: { _status: 'published' } as never })
    expect(stub).toHaveBeenCalledTimes(1)
  })

  it('deleting a published document rebuilds', async () => {
    const stub = vi.fn(async () => new Response(null, { status: 202 }))
    vi.stubGlobal('fetch', stub)
    await payload.delete({ collection: 'service-areas', id: area })
    expect(stub).toHaveBeenCalledTimes(1)
  })

  it('a submission does not rebuild', async () => {
    const stub = vi.fn(async () => new Response(null, { status: 202 }))
    vi.stubGlobal('fetch', stub)
    await payload.create({
      collection: 'enquiries',
      data: { name: 'A', email: 'a@test.local', message: 'Hello' } as never,
    })
    expect(stub).not.toHaveBeenCalled()
  })
})
