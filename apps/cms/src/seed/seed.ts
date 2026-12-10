import type { CollectionSlug, Payload } from 'payload'
import * as data from './data'

type Status = 'published' | 'draft'

/** Creates or updates one document by slug, in English. */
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
  if (docs[0]) {
    const updated = await payload.update({ collection, id: docs[0].id, locale: 'en', draft, data: doc as never })
    return updated.id
  }
  const created = await payload.create({ collection, locale: 'en', draft, data: doc as never })
  return created.id
}

/** Seeds the facts the brief gives. Safe to run again. */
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
