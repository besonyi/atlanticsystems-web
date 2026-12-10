import { APIError, type CollectionConfig } from 'payload'
import { contentCollection } from '../fields'

export const ServiceAreas = contentCollection({
  slug: 'service-areas',
  group: 'Offering',
  singular: 'Service area',
  plural: 'Service areas',
})

export const Services = contentCollection({
  slug: 'services',
  group: 'Offering',
  singular: 'Service',
  plural: 'Services',
  fields: [{ name: 'serviceArea', type: 'relationship', relationTo: 'service-areas', required: true }],
})

export const Industries = contentCollection({
  slug: 'industries',
  group: 'Offering',
  singular: 'Industry',
  plural: 'Industries',
  fields: [
    { name: 'services', type: 'relationship', relationTo: 'services', hasMany: true },
    {
      name: 'relatedServiceArea',
      type: 'relationship',
      relationTo: 'service-areas',
      admin: { description: 'Only for an industry that is also a service area (Government & Defence).' },
    },
  ],
})

export const Products = contentCollection({
  slug: 'products',
  group: 'Offering',
  singular: 'Product',
  plural: 'Products',
  fields: [{ name: 'screenshots', type: 'upload', relationTo: 'media', hasMany: true }],
})

export const Articles: CollectionConfig = contentCollection({
  slug: 'articles',
  group: 'Insights',
  singular: 'Article',
  plural: 'Articles',
  fields: [
    { name: 'serviceArea', type: 'relationship', relationTo: 'service-areas', required: true },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'leaders',
      admin: { description: 'The leader who reviewed and approved this article. Required to publish.' },
      validate: async (value: unknown, { data, req }: { data: Partial<{ _status: string }>; req: { payload: import('payload').Payload } }) => {
        if (data?._status !== 'published') return true
        if (!value) return 'An article needs the approving leader before it can be published.'
        const id = typeof value === 'object' ? (value as { id: string | number }).id : (value as string | number)
        const leader = await req.payload
          .findByID({ collection: 'leaders', id, depth: 0, draft: false, overrideAccess: true })
          .catch(() => null)
        return (leader as { _status?: string } | null)?._status === 'published'
          ? true
          : 'The approving leader must have a published profile.'
      },
    },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
  ],
})

const LeadersBase = contentCollection({
  slug: 'leaders',
  group: 'Company',
  singular: 'Leader',
  plural: 'Leaders',
  useAsTitle: 'name',
  titleFields: [
    { name: 'name', type: 'text', required: true },
    { name: 'position', type: 'text', localized: true },
    { name: 'photo', type: 'upload', relationTo: 'media' },
  ],
})

/** A leader whose articles are live cannot be deleted: the byline would vanish. */
export const Leaders: CollectionConfig = {
  ...LeadersBase,
  hooks: {
    ...LeadersBase.hooks,
    beforeDelete: [
      async ({ id, req }) => {
        const { totalDocs } = await req.payload.count({
          collection: 'articles',
          where: { and: [{ author: { equals: id } }, { _status: { equals: 'published' } }] },
          overrideAccess: true,
          req,
        })
        if (totalDocs > 0) {
          throw new APIError(`This leader has ${totalDocs} published articles. Unpublish or reassign them first.`, 409, null, true)
        }
      },
    ],
  },
}

export const Offices = contentCollection({
  slug: 'offices',
  group: 'Company',
  singular: 'Office',
  plural: 'Offices',
  useAsTitle: 'city',
  // No street address, by the brief: city and country only.
  titleFields: [
    { name: 'city', type: 'text', localized: true },
    { name: 'country', type: 'text', localized: true },
  ],
})

export const OpenRoles = contentCollection({
  slug: 'open-roles',
  group: 'Careers',
  singular: 'Open role',
  plural: 'Open roles',
  fields: [{ name: 'active', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } }],
})

export const LegalPages = contentCollection({
  slug: 'legal-pages',
  group: 'Company',
  singular: 'Legal page',
  plural: 'Legal pages',
})
