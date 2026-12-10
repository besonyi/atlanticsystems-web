import type { CollectionSlug, Payload } from 'payload'
import * as data from './data'

type Status = 'published' | 'draft'

/**
 * Creates one document by slug, in English, if it does not exist yet. An existing document is
 * left alone, so running the seed again never overwrites what an editor has changed.
 */
async function upsert(
  payload: Payload,
  collection: CollectionSlug,
  slug: string,
  fields: Record<string, unknown>,
  status: Status,
): Promise<string | number> {
  const doc = { ...fields, slug, _status: status }
  const draft = status === 'draft'
  const { docs } = await payload.find({ collection, where: { slug: { equals: slug } }, limit: 1, draft: true, depth: 0 })
  if (docs[0]) return docs[0].id
  const created = await payload.create({ collection, locale: 'en', draft, data: doc as never })
  createdIds.add(`${collection}:${created.id}`)
  return created.id
}

/** Documents created in this run, so translations are only added to new documents. */
const createdIds = new Set<string>()

/** Seeds the facts the brief gives. Safe to run again: it only adds what is missing. */
export async function seed(payload: Payload): Promise<void> {
  const areaIds = new Map<string, string | number>()
  for (const area of data.serviceAreas) {
    areaIds.set(area.slug, await upsert(payload, 'service-areas', area.slug, { title: area.title, order: area.order, summary: area.summary }, 'published'))
  }

  let order = 0
  for (const s of data.services) {
    order += 1
    await upsert(payload, 'services', s.slug, { title: s.title, serviceArea: areaIds.get(s.area), order }, 'published')
  }

  order = 0
  for (const i of data.industries) {
    order += 1
    const related = 'relatedServiceArea' in i ? areaIds.get(i.relatedServiceArea) : undefined
    await upsert(payload, 'industries', i.slug, { title: i.title, relatedServiceArea: related, order }, 'published')
  }

  for (const p of data.products) {
    await upsert(payload, 'products', p.slug, { title: p.title, summary: p.summary }, 'published')
  }

  order = 0
  for (const l of data.leaders) {
    order += 1
    await upsert(payload, 'leaders', l.slug, { name: l.name, order }, 'published')
  }

  for (const o of data.offices) {
    const id = await upsert(payload, 'offices', o.slug, { ...o.names.en, order: 0 }, 'published')
    if (!createdIds.has(`offices:${id}`)) continue
    for (const locale of ['ro', 'ru', 'fr'] as const) {
      await payload.update({ collection: 'offices', id, locale, data: { ...o.names[locale], _status: 'published' } as never })
    }
  }

  order = 0
  for (const r of data.openRoles) {
    order += 1
    await upsert(payload, 'open-roles', r.slug, { title: r.title, order }, 'draft')
  }

  for (const l of data.legalPages) {
    await upsert(payload, 'legal-pages', l.slug, { title: l.title }, 'draft')
  }
}

/**
 * Seeds only a database with no service areas at all (a first deploy). Once anything
 * exists, editors own the content: a deleted document is never brought back.
 */
export async function seedIfEmpty(payload: Payload): Promise<boolean> {
  const { totalDocs } = await payload.count({ collection: 'service-areas', overrideAccess: true })
  if (totalDocs > 0) return false
  await seed(payload)
  return true
}
