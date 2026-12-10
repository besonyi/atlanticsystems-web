import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

beforeEach(() => {
  process.env.CMS_URL = 'http://cms.test'
  delete process.env.PUBLIC_CAL_LINK
  vi.resetModules()
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({}), { status: 200 })))
})
afterEach(() => {
  vi.unstubAllGlobals()
  delete process.env.CMS_URL
})

describe('calLink', () => {
  it('falls back to the contact page in the page language', async () => {
    const { calLink } = await import('../src/lib/settings')
    expect(await calLink('intro', 'fr')).toBe('/fr/contact/')
  })
})
