import { localePath, type Locale } from '../i18n/locales'
import { cmsGlobal } from './cms'

export type SiteSettings = { calLinkIntro?: string | null; calLinkDemo?: string | null; publicEmail?: string | null }

let cached: Promise<SiteSettings> | undefined

/** Site settings are not translated; read once per build. */
export const getSettings = (): Promise<SiteSettings> => (cached ??= cmsGlobal<SiteSettings>('site-settings', 'en'))

export const PUBLIC_EMAIL = 'hello@atlanticsystems.eu'

/** The Cal.com link; without one, the contact page in the page's own language. */
export async function calLink(kind: 'intro' | 'demo', locale: Locale = 'en'): Promise<string> {
  const s = await getSettings()
  const fromCms = kind === 'demo' ? s.calLinkDemo || s.calLinkIntro : s.calLinkIntro
  return fromCms || process.env.PUBLIC_CAL_LINK || import.meta.env?.PUBLIC_CAL_LINK || localePath(locale, 'contact')
}
