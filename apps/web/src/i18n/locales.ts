export const LOCALES = ['en', 'ro', 'ru', 'fr'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

export const LOCALE_NAMES: Record<Locale, string> = {
  en: 'English',
  ro: 'Română',
  ru: 'Русский',
  fr: 'Français',
}

export const isLocale = (x: string): x is Locale => (LOCALES as readonly string[]).includes(x)

const withSlash = (p: string) => (p.endsWith('/') ? p : `${p}/`)

/** `/en/services/x/` → `/ru/services/x/`. Paths are English in every language (ADR 0002). */
export function swapLocale(path: string, to: Locale): string {
  const parts = path.split('/').filter(Boolean)
  if (parts.length && isLocale(parts[0])) parts.shift()
  return withSlash(`/${[to, ...parts].join('/')}`)
}

/** `localePath('ro', 'services', 'cybersecurity')` → `/ro/services/cybersecurity/`. */
export function localePath(locale: Locale, ...segments: string[]): string {
  const parts = segments.flatMap((s) => s.split('/')).filter(Boolean)
  return withSlash(`/${[locale, ...parts].join('/')}`)
}
