import type { GlobalConfig } from 'payload'
import { isLoggedIn } from '../access'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  admin: { group: 'Admin' },
  access: { read: () => true, update: isLoggedIn },
  fields: [
    { name: 'calLinkIntro', type: 'text', admin: { description: 'Cal.com link for the "Intro call" event type.' } },
    { name: 'calLinkDemo', type: 'text', admin: { description: 'Cal.com link for the "Iris Defence demo" event type.' } },
    { name: 'publicEmail', type: 'email', defaultValue: 'hello@atlanticsystems.eu' },
  ],
}
