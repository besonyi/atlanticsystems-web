export const LOCALES = ['en', 'ro', 'ru', 'fr'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'en'

export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  ro: 'Română',
  ru: 'Русский',
  fr: 'Français',
}
