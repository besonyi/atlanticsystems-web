import type { CollectionConfig, Field } from 'payload'
import { lexicalHTMLField } from '@payloadcms/richtext-lexical'
import { isLoggedIn, publishedOrLoggedIn } from './access'
import { rebuildAfterChange, rebuildAfterDelete } from './hooks/triggerRebuild'

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** The page's address segment. The same in every language (ADR 0002). */
export const slugField = (): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  localized: false,
  admin: { position: 'sidebar', description: 'Lowercase words joined by hyphens. The same in every language.' },
  validate: (value: unknown) =>
    typeof value === 'string' && KEBAB.test(value) ? true : 'Use lowercase letters, digits and single hyphens, e.g. "penetration-testing".',
})

/** Localized and optional: an empty language is simply not published (ADR 0002). */
export const titleField = (): Field => ({
  name: 'title',
  type: 'text',
  localized: true,
  admin: { description: 'Leave empty in a language that is not ready: the page is then not published in it.' },
})

export const seoFields = (): Field => ({
  name: 'seo',
  type: 'group',
  fields: [
    { name: 'metaTitle', type: 'text', localized: true },
    { name: 'metaDescription', type: 'textarea', localized: true },
  ],
})

export const bodyFields = (): Field[] => [
  { name: 'summary', type: 'textarea', localized: true },
  { name: 'body', type: 'richText', localized: true },
  lexicalHTMLField({ htmlFieldName: 'bodyHtml', lexicalFieldName: 'body' }),
]

export const orderField = (): Field => ({
  name: 'order',
  type: 'number',
  defaultValue: 0,
  admin: { position: 'sidebar', description: 'Lower numbers come first.' },
})

type ContentArgs = {
  slug: string
  group: string
  singular: string
  plural: string
  /** Fields between the title and the body. */
  fields?: Field[]
  /** Replace the localized title, e.g. with a person's name. */
  titleFields?: Field[]
  useAsTitle?: string
}

/** A public content type: slug, localized title and body, SEO, order, drafts. */
export function contentCollection(args: ContentArgs): CollectionConfig {
  return {
    slug: args.slug,
    labels: { singular: args.singular, plural: args.plural },
    admin: {
      group: args.group,
      useAsTitle: args.useAsTitle ?? 'title',
      defaultColumns: [args.useAsTitle ?? 'title', 'slug', '_status', 'updatedAt'],
    },
    versions: { drafts: true },
    defaultSort: 'order',
    hooks: { afterChange: [rebuildAfterChange], afterDelete: [rebuildAfterDelete] },
    access: {
      read: publishedOrLoggedIn,
      create: isLoggedIn,
      update: isLoggedIn,
      delete: isLoggedIn,
    },
    fields: [
      ...(args.titleFields ?? [titleField()]),
      slugField(),
      orderField(),
      ...(args.fields ?? []),
      ...bodyFields(),
      seoFields(),
    ],
  }
}
