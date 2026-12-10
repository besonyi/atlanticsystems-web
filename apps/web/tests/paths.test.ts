import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { staticPathsFor } from '../src/lib/paths'
import { CmsError } from '../src/lib/cms'

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } })

beforeEach(() => {
  process.env.CMS_URL = 'http://cms.test'
})
afterEach(() => {
  vi.unstubAllGlobals()
  delete process.env.CMS_URL
})

describe('staticPathsFor', () => {
  it('skips documents the include test rejects, e.g. a service whose area is unpublished', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string) => {
        const locale = new URL(input).searchParams.get('locale')
        if (locale !== 'en') return json({ docs: [] })
        return json({
          docs: [
            { id: 1, slug: 'compliance', title: 'Compliance', serviceArea: { slug: 'cybersecurity', title: 'Cybersecurity' } },
            { id: 2, slug: 'data-ai', title: 'Data & AI', serviceArea: 7 },
          ],
        })
      }),
    )
    const paths = await staticPathsFor<{ id: number; slug: string; serviceArea: unknown }>('services', 'service', {
      include: (s) => typeof s.serviceArea === 'object',
      params: (s) => ({ area: (s.serviceArea as { slug: string }).slug }),
    })
    expect(paths.map((p) => p.params)).toEqual([{ locale: 'en', service: 'compliance', area: 'cybersecurity' }])
  })

  it('fails the build when a required collection is empty in English', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ docs: [] })))
    await expect(staticPathsFor('services', 'service', { required: true })).rejects.toThrow(CmsError)
  })
})
