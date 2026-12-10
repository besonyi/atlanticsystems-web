import { LOCALES, type Locale } from '../i18n/locales'

/** The build stops on this: a site is never built from missing content. */
export class CmsError extends Error {
  override name = 'CmsError'
}

function cmsUrl(): string {
  const url = process.env.CMS_URL ?? import.meta.env?.CMS_URL
  if (!url) throw new CmsError('CMS_URL is not set: the site cannot be built without the editor (see .env.example).')
  return url.replace(/\/$/, '')
}

type FindOptions = {
  /** Only published documents. Off for types without drafts (partners, press). Default on. */
  published?: boolean
  depth?: number
}

/**
 * Every document of a collection in one language, with no fallback to English (ADR 0002).
 * Throws CmsError, naming the URL, on any network error or error status.
 */
export async function cmsFind<T = Record<string, unknown>>(
  collection: string,
  locale: Locale,
  where: Record<string, string> = {},
  options: FindOptions = {},
): Promise<T[]> {
  const url = new URL(`${cmsUrl()}/api/${collection}`)
  url.searchParams.set('locale', locale)
  url.searchParams.set('fallback-locale', 'none')
  url.searchParams.set('depth', String(options.depth ?? 1))
  url.searchParams.set('limit', '0')
  if (options.published !== false) url.searchParams.set('where[_status][equals]', 'published')
  for (const [key, value] of Object.entries(where)) url.searchParams.set(key, value)

  let res: Response
  try {
    res = await fetch(url.toString())
  } catch (error) {
    throw new CmsError(`Cannot reach the editor at ${url}: ${error instanceof Error ? error.message : error}`)
  }
  if (!res.ok) throw new CmsError(`The editor answered ${res.status} for ${url}`)
  const body = (await res.json().catch(() => {
    throw new CmsError(`The editor did not answer with JSON for ${url}`)
  })) as { docs?: unknown }
  if (!Array.isArray(body.docs)) throw new CmsError(`The editor's answer has no document list for ${url}`)
  return body.docs as T[]
}

/** Payload global, e.g. site settings, in one language. */
export async function cmsGlobal<T = Record<string, unknown>>(slug: string, locale: Locale): Promise<T> {
  const url = new URL(`${cmsUrl()}/api/globals/${slug}`)
  url.searchParams.set('locale', locale)
  url.searchParams.set('fallback-locale', 'none')
  let res: Response
  try {
    res = await fetch(url.toString())
  } catch (error) {
    throw new CmsError(`Cannot reach the editor at ${url}: ${error instanceof Error ? error.message : error}`)
  }
  if (!res.ok) throw new CmsError(`The editor answered ${res.status} for ${url}`)
  return (await res.json().catch(() => {
    throw new CmsError(`The editor did not answer with JSON for ${url}`)
  })) as T
}

/** A language version exists only when its title (or name) is filled in. */
export const isFilledIn = (doc: { title?: string | null; name?: string | null }): boolean =>
  Boolean((doc.title ?? doc.name ?? '').trim())

/** slug → the languages in which that document is filled in, in LOCALES order. */
export async function availability(
  collection: string,
  where: Record<string, string> = {},
  options: FindOptions = {},
): Promise<Map<string, Locale[]>> {
  const map = new Map<string, Locale[]>()
  for (const locale of LOCALES) {
    const docs = await cmsFind<{ slug: string; title?: string | null; name?: string | null }>(collection, locale, where, {
      ...options,
      depth: 0,
    })
    for (const doc of docs) {
      if (!isFilledIn(doc)) continue
      map.set(doc.slug, [...(map.get(doc.slug) ?? []), locale])
    }
  }
  return map
}
