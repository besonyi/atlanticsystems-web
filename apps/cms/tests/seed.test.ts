import { describe, it, expect, beforeAll } from 'vitest'
import type { Payload } from 'payload'
import { seed } from '@/seed/seed'
import { getTestPayload } from './helpers'

let payload: Payload

beforeAll(async () => {
  payload = await getTestPayload()
  await seed(payload)
  await seed(payload)
})

describe('seed', () => {
  it('is idempotent', async () => {
    expect((await payload.count({ collection: 'services' })).totalDocs).toBe(11)
    expect((await payload.count({ collection: 'service-areas' })).totalDocs).toBe(3)
    expect((await payload.count({ collection: 'industries' })).totalDocs).toBe(5)
    expect((await payload.count({ collection: 'leaders' })).totalDocs).toBe(3)
    expect((await payload.count({ collection: 'offices' })).totalDocs).toBe(2)
    expect((await payload.count({ collection: 'open-roles' })).totalDocs).toBe(4)
  })

  it('adds nothing the brief does not give', async () => {
    for (const collection of ['certifications', 'partners', 'press-mentions', 'articles'] as const) {
      expect((await payload.count({ collection })).totalDocs).toBe(0)
    }
  })

  it('publishes the offering in English only', async () => {
    const { docs } = await payload.find({ collection: 'service-areas', overrideAccess: false, locale: 'en', sort: 'order' })
    expect(docs.map((d) => (d as { title: string }).title)).toEqual(['Cybersecurity', 'Software Engineering', 'Government & Defence'])
    const fr = await payload.find({ collection: 'service-areas', locale: 'fr', fallbackLocale: false })
    expect(fr.docs.every((d) => !(d as { title?: string | null }).title)).toBe(true)
  })

  it('keeps open roles and legal pages as drafts', async () => {
    expect((await payload.find({ collection: 'open-roles', overrideAccess: false })).docs).toHaveLength(0)
    expect((await payload.find({ collection: 'legal-pages', overrideAccess: false })).docs).toHaveLength(0)
  })

  it('links the Government & Defence industry to its service area', async () => {
    const { docs } = await payload.find({ collection: 'industries', where: { slug: { equals: 'government-defence' } }, depth: 1 })
    expect((docs[0] as { relatedServiceArea?: { slug: string } }).relatedServiceArea?.slug).toBe('government-defence')
  })

  it('names both offices in every language', async () => {
    const expected = {
      en: ['Chișinău', 'Bucharest'],
      ro: ['Chișinău', 'București'],
      ru: ['Кишинёв', 'Бухарест'],
      fr: ['Chișinău', 'Bucarest'],
    } as const
    for (const [locale, cities] of Object.entries(expected)) {
      const { docs } = await payload.find({
        collection: 'offices',
        locale: locale as keyof typeof expected,
        fallbackLocale: false,
        overrideAccess: false,
        sort: 'slug',
      })
      expect(docs.map((d) => (d as { city?: string }).city).sort()).toEqual([...cities].sort())
    }
  })

  it('never overwrites what an editor has changed', async () => {
    const { docs } = await payload.find({ collection: 'service-areas', where: { slug: { equals: 'cybersecurity' } } })
    await payload.update({ collection: 'service-areas', id: docs[0].id, locale: 'en', data: { title: 'Cyber security, edited' } as never })
    await seed(payload)
    const after = await payload.findByID({ collection: 'service-areas', id: docs[0].id, locale: 'en' })
    expect((after as { title: string }).title).toBe('Cyber security, edited')
    await payload.update({ collection: 'service-areas', id: docs[0].id, locale: 'en', data: { title: 'Cybersecurity' } as never })
  })

  it('never mentions aviation or travel', async () => {
    for (const collection of ['service-areas', 'services', 'industries', 'products', 'open-roles'] as const) {
      const { docs } = await payload.find({ collection, limit: 0, draft: true })
      expect(JSON.stringify(docs)).not.toMatch(/aviation|airline|airport|travel/i)
    }
  })
})
