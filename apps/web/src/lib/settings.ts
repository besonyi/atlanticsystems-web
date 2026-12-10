import { cmsGlobal } from './cms'

export type SiteSettings = { calLinkIntro?: string | null; calLinkDemo?: string | null; publicEmail?: string | null }

let cached: Promise<SiteSettings> | undefined

/** Site settings are not translated; read once per build. */
export const getSettings = (): Promise<SiteSettings> => (cached ??= cmsGlobal<SiteSettings>('site-settings', 'en'))

export const PUBLIC_EMAIL = 'hello@atlanticsystems.eu'

export async function calLink(kind: 'intro' | 'demo'): Promise<string> {
  const s = await getSettings()
  const fromCms = kind === 'demo' ? s.calLinkDemo || s.calLinkIntro : s.calLinkIntro
  return fromCms || process.env.PUBLIC_CAL_LINK || import.meta.env.PUBLIC_CAL_LINK || '/en/contact/'
}
