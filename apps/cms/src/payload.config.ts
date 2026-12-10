import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import dotenv from 'dotenv'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import {
  Articles,
  Industries,
  LegalPages,
  Leaders,
  Offices,
  OpenRoles,
  Products,
  ServiceAreas,
  Services,
} from './collections/content'
import { Certifications, Partners, PressMentions } from './collections/proof'
import { Applications, Cvs, Enquiries, IncidentReports } from './collections/submissions'
import { SiteSettings } from './globals/SiteSettings'
import { migrations } from './migrations'
import { DEFAULT_LOCALE, LOCALES, LOCALE_LABELS } from './locales'

const dirname = path.dirname(fileURLToPath(import.meta.url))
// One .env at the repository root for both apps. Variables already set (tests, the server's env file) win.
dotenv.config({ path: path.resolve(dirname, '../../../.env') })
const siteURL = process.env.PUBLIC_SITE_URL || 'http://localhost:4321'

export default buildConfig({
  serverURL: process.env.CMS_URL || 'http://localhost:3001',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Atlantic Systems' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [
    ServiceAreas,
    Services,
    Industries,
    Products,
    Articles,
    Leaders,
    Offices,
    OpenRoles,
    LegalPages,
    Certifications,
    Partners,
    PressMentions,
    Enquiries,
    IncidentReports,
    Applications,
    Cvs,
    Media,
    Users,
  ],
  globals: [SiteSettings],
  localization: {
    locales: LOCALES.map((code) => ({ code, label: LOCALE_LABELS[code] })),
    defaultLocale: DEFAULT_LOCALE,
    // ADR 0002: a missing translation stays empty; English never fills in.
    fallback: false,
  },
  cors: [siteURL],
  csrf: [siteURL],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI || '' },
    // Development pushes the schema; production applies the committed migrations on start.
    prodMigrations: migrations,
  }),
  sharp,
})
