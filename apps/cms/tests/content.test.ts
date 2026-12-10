import { describe, it, expect, beforeAll } from 'vitest'
import type { Payload } from 'payload'
import { getTestPayload } from './helpers'

let payload: Payload
let cybersecurity: number | string

beforeAll(async () => {
  payload = await getTestPayload()
  const area = await payload.create({
    collection: 'service-areas',
    locale: 'en',
    data: { slug: 'cybersecurity', title: 'Cybersecurity', _status: 'published' } as never,
  })
  cybersecurity = area.id
})

describe('articles', () => {
  it('refuses to publish an article without an author', async () => {
    await expect(
      payload.create({
        collection: 'articles',
        locale: 'en',
        data: { slug: 'nis2-readiness', title: 'NIS2 readiness', serviceArea: cybersecurity, _status: 'published' } as never,
      }),
    ).rejects.toMatchObject({
      name: 'ValidationError',
      data: { errors: [expect.objectContaining({ path: 'author', message: expect.stringMatching(/approving leader/) })] },
    })
  })

  it('saves an article draft without an author', async () => {
    const draft = await payload.create({
      collection: 'articles',
      locale: 'en',
      draft: true,
      data: { slug: 'pentest-vs-red-team', title: 'Pentest versus red team', serviceArea: cybersecurity, _status: 'draft' } as never,
    })
    expect(draft.id).toBeTruthy()
  })

  it('publishes an article once a leader approves it', async () => {
    const leader = await payload.create({
      collection: 'leaders',
      data: { slug: 'adrian-manole', name: 'Adrian Manole', _status: 'published' } as never,
    })
    const article = await payload.create({
      collection: 'articles',
      locale: 'en',
      data: {
        slug: 'securing-public-institutions',
        title: 'Securing public institutions',
        serviceArea: cybersecurity,
        author: leader.id,
        _status: 'published',
      } as never,
    })
    expect((article as { _status?: string })._status).toBe('published')
  })
})

describe('approving leader', () => {
  it('refuses a leader who is not published', async () => {
    const draftLeader = await payload.create({
      collection: 'leaders',
      draft: true,
      data: { slug: 'draft-leader', name: 'Draft Leader', _status: 'draft' } as never,
    })
    await expect(
      payload.create({
        collection: 'articles',
        locale: 'en',
        data: { slug: 'needs-real-leader', title: 'Needs a real leader', serviceArea: cybersecurity, author: draftLeader.id, _status: 'published' } as never,
      }),
    ).rejects.toMatchObject({ name: 'ValidationError' })
  })

  it('refuses to delete a leader whose articles are published', async () => {
    const leader = await payload.create({
      collection: 'leaders',
      data: { slug: 'stefan-bistritchi', name: 'Ștefan Bîstrițchi', _status: 'published' } as never,
    })
    await payload.create({
      collection: 'articles',
      locale: 'en',
      data: { slug: 'modernising-legacy-systems', title: 'Modernising legacy systems', serviceArea: cybersecurity, author: leader.id, _status: 'published' } as never,
    })
    await expect(payload.delete({ collection: 'leaders', id: leader.id })).rejects.toThrow(/published articles/)
  })
})

describe('languages', () => {
  it('keeps a locale empty when not filled in', async () => {
    const fr = await payload.findByID({
      collection: 'service-areas',
      id: cybersecurity,
      locale: 'fr',
      fallbackLocale: false,
    })
    expect((fr as { title?: string | null }).title ?? null).toBeNull()
  })

  it('keeps the slug the same in every language', async () => {
    const ru = await payload.findByID({ collection: 'service-areas', id: cybersecurity, locale: 'ru', fallbackLocale: false })
    expect((ru as { slug: string }).slug).toBe('cybersecurity')
  })
})

describe('slugs', () => {
  it('rejects a slug that is not kebab-case', async () => {
    await expect(
      payload.create({
        collection: 'service-areas',
        locale: 'en',
        data: { slug: 'Cyber Security', title: 'Cyber Security', _status: 'published' } as never,
      }),
    ).rejects.toMatchObject({ name: 'ValidationError' })
  })
})

describe('partners and press', () => {
  it('partners are hidden by default', async () => {
    const partner = await payload.create({ collection: 'partners', data: { name: 'Example partner' } as never })
    expect((partner as { showOnSite?: boolean }).showOnSite).toBe(false)
  })

  it('press mentions are hidden by default', async () => {
    const press = await payload.create({ collection: 'press-mentions', data: { name: 'Example coverage' } as never })
    expect((press as { showOnSite?: boolean }).showOnSite).toBe(false)
  })

  it('anonymous visitors only see partners switched on', async () => {
    await payload.create({ collection: 'partners', data: { name: 'Shown partner', showOnSite: true } as never })
    const { docs } = await payload.find({ collection: 'partners', overrideAccess: false })
    expect(docs.map((d) => (d as { name: string }).name)).toEqual(['Shown partner'])
  })
})

describe('drafts', () => {
  it('anonymous visitors do not see drafts', async () => {
    await payload.create({
      collection: 'service-areas',
      locale: 'en',
      draft: true,
      data: { slug: 'draft-area', title: 'Draft area', _status: 'draft' } as never,
    })
    const { docs } = await payload.find({ collection: 'service-areas', overrideAccess: false })
    expect(docs.map((d) => (d as { slug: string }).slug)).not.toContain('draft-area')
  })
})
