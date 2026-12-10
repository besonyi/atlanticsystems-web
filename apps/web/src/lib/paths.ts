import { DEFAULT_LOCALE, LOCALES, type Locale } from '../i18n/locales'
import { CmsError, availability, cmsFind, isFilledIn } from './cms'

export type Doc = {
  id: string | number
  slug: string
  title?: string | null
  name?: string | null
  summary?: string | null
  bodyHtml?: string | null
  seo?: { metaTitle?: string | null; metaDescription?: string | null } | null
  [key: string]: unknown
}

type Options<T> = {
  where?: Record<string, string>
  published?: boolean
  /** Extra route params taken from the document, e.g. a service's area slug. */
  params?: (doc: T) => Record<string, string>
  /** Skip documents that cannot be built in a language, e.g. a service whose area is unpublished there. */
  include?: (doc: T) => boolean
  /** Stop the build if the collection is empty in English: a reachable but empty editor is an error. */
  required?: boolean
}

/**
 * One static path per (language, document) in which the document is filled in (ADR 0002).
 * The document and the languages it exists in travel as props.
 */
export async function staticPathsFor<T extends Doc = Doc>(collection: string, param: string, options: Options<T> = {}) {
  const avail = await availability(collection, options.where, { published: options.published })
  const paths = []
  for (const locale of LOCALES) {
    const docs = await cmsFind<T>(collection, locale, options.where, { published: options.published })
    if (options.required && locale === DEFAULT_LOCALE && docs.length === 0) {
      throw new CmsError(`The editor has no published ${collection} in ${DEFAULT_LOCALE}: refusing to build an empty site.`)
    }
    for (const doc of docs) {
      if (!isFilledIn(doc)) continue
      if (options.include && !options.include(doc)) continue
      paths.push({
        params: { locale, [param]: doc.slug, ...(options.params?.(doc) ?? {}) },
        props: { doc, availableLocales: avail.get(doc.slug) ?? [locale] },
      })
    }
  }
  return paths
}

/** A page whose words come from the interface strings: it exists in every language. */
export const everyLocale = () =>
  LOCALES.map((locale) => ({ params: { locale }, props: { availableLocales: [...LOCALES] as Locale[] } }))

/** Filled-in documents of a collection in one language, for lists. */
export async function listFor<T extends Doc = Doc>(
  collection: string,
  locale: Locale,
  where?: Record<string, string>,
  published?: boolean,
): Promise<T[]> {
  return (await cmsFind<T>(collection, locale, where, { published })).filter(isFilledIn)
}
