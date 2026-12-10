import type { CollectionConfig } from 'payload'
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
      validate: (value: unknown, { data }: { data: Partial<{ _status: string }> }) =>
        data?._status === 'published' && !value ? 'An article needs the approving leader before it can be published.' : true,
    },
    { name: 'publishedAt', type: 'date', admin: { position: 'sidebar' } },
  ],
})

export const Leaders = contentCollection({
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
