import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { CmsError, availability, cmsFind, isFilledIn } from '../src/lib/cms'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

beforeEach(() => {
  process.env.CMS_URL = 'http://cms.test'
})
afterEach(() => {
  vi.unstubAllGlobals()
  delete process.env.CMS_URL
})

describe('cmsFind', () => {
  it('asks for one language, published only, with no fallback', async () => {
    const stub = vi.fn(async () => json({ docs: [{ slug: 'cybersecurity' }] }))
    vi.stubGlobal('fetch', stub)
    const docs = await cmsFind('service-areas', 'fr')
    expect(docs).toEqual([{ slug: 'cybersecurity' }])
    const url = new URL(String((stub.mock.calls[0] as unknown[])[0]))
    expect(url.origin + url.pathname).toBe('http://cms.test/api/service-areas')
    expect(url.searchParams.get('locale')).toBe('fr')
    expect(url.searchParams.get('fallback-locale')).toBe('none')
    expect(url.searchParams.get('where[_status][equals]')).toBe('published')
    expect(url.searchParams.get('limit')).toBe('0')
  })

  it('adds extra filters', async () => {
    const stub = vi.fn(async () => json({ docs: [] }))
    vi.stubGlobal('fetch', stub)
    await cmsFind('partners', 'en', { 'where[showOnSite][equals]': 'true' }, { published: false })
    const url = new URL(String((stub.mock.calls[0] as unknown[])[0]))
    expect(url.searchParams.get('where[showOnSite][equals]')).toBe('true')
    expect(url.searchParams.has('where[_status][equals]')).toBe(false)
  })

  it('fails loudly when the editor is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('fetch failed') }))
    await expect(cmsFind('services', 'en')).rejects.toThrow(CmsError)
    await expect(cmsFind('services', 'en')).rejects.toThrow(/http:\/\/cms\.test\/api\/services/)
  })

  it('fails loudly on an error status', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ errors: [] }, 500)))
    await expect(cmsFind('services', 'en')).rejects.toThrow(/500/)
  })

  it('fails when the answer has no document list', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ message: 'ok' })))
    await expect(cmsFind('services', 'en')).rejects.toThrow(/http:\/\/cms\.test\/api\/services/)
  })

  it('fails with the address when the answer is not JSON', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>maintenance</html>', { status: 200 })))
    await expect(cmsFind('services', 'en')).rejects.toThrow(CmsError)
  })

  it('fails when CMS_URL is not set', async () => {
    delete process.env.CMS_URL
    await expect(cmsFind('services', 'en')).rejects.toThrow(/CMS_URL/)
  })
})

describe('isFilledIn', () => {
  it('treats empty and blank titles as missing', () => {
    expect(isFilledIn({ title: '' })).toBe(false)
    expect(isFilledIn({ title: '  ' })).toBe(false)
    expect(isFilledIn({ title: null })).toBe(false)
    expect(isFilledIn({})).toBe(false)
  })

  it('accepts a title or a name', () => {
    expect(isFilledIn({ title: 'Cybersecurity' })).toBe(true)
    expect(isFilledIn({ name: 'Adrian Manole' })).toBe(true)
  })
})

describe('availability', () => {
  it('lists only the languages where a document is filled in', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string) => {
        const locale = new URL(input).searchParams.get('locale')
        const title = locale === 'en' ? 'Software Engineering' : null
        const cyber = locale === 'en' || locale === 'fr' ? 'Cybersecurity' : null
        return json({ docs: [{ slug: 'software-engineering', title }, { slug: 'cybersecurity', title: cyber }] })
      }),
    )
    const map = await availability('service-areas')
    expect(map.get('software-engineering')).toEqual(['en'])
    expect(map.get('cybersecurity')).toEqual(['en', 'fr'])
  })
})
