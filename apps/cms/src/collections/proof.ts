import type { Access, CollectionConfig, Field } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { rebuildAfterChange, rebuildAfterDelete } from '../hooks/triggerRebuild'

const rebuildHooks = { afterChange: [rebuildAfterChange], afterDelete: [rebuildAfterDelete] }

/** Anyone may read items switched on; logged-in users see all. */
const shownOrLoggedIn: Access = ({ req }) => (req.user ? true : { showOnSite: { equals: true } })

const shownFields = (): Field[] => [
  { name: 'name', type: 'text', required: true },
  { name: 'logo', type: 'upload', relationTo: 'media' },
  { name: 'url', type: 'text' },
  {
    name: 'showOnSite',
    type: 'checkbox',
    defaultValue: false,
    admin: { position: 'sidebar', description: 'Off until the founders approve showing it.' },
  },
]

const shownCollection = (slug: string, singular: string, plural: string, extra: Field[] = []): CollectionConfig => ({
  slug,
  labels: { singular, plural },
  admin: { group: 'Proof', useAsTitle: 'name' },
  access: { read: shownOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: rebuildHooks,
  fields: [...shownFields(), ...extra],
})

export const Partners = shownCollection('partners', 'Partner', 'Partners')

export const PressMentions = shownCollection('press-mentions', 'Press mention', 'Press mentions', [
  { name: 'outlet', type: 'text' },
  { name: 'date', type: 'date' },
])

export const Certifications: CollectionConfig = {
  slug: 'certifications',
  admin: { group: 'Proof', useAsTitle: 'standard' },
  versions: { drafts: true },
  hooks: rebuildHooks,
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  fields: [
    {
      name: 'standard',
      type: 'select',
      required: true,
      options: ['ISO/IEC 27001', 'ISO 9001'],
    },
    { name: 'issuer', type: 'text', admin: { description: 'Copied exactly from the certificate.' } },
    { name: 'certificateNumber', type: 'text', admin: { description: 'Copied exactly from the certificate.' } },
    { name: 'validUntil', type: 'date' },
    { name: 'certificate', type: 'upload', relationTo: 'media' },
  ],
}
