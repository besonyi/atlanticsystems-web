// @ts-check
import { defineConfig } from 'astro/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// One .env at the repository root for both apps; variables already set win.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
try {
  process.loadEnvFile(path.join(root, '.env'))
} catch {
  // No .env (CI or the server's own environment).
}

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://atlanticsystems.eu',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  i18n: {
    locales: ['en', 'ro', 'ru', 'fr'],
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: true,
      // src/pages/index.astro does the redirect itself (ADR 0002: always /en/).
      redirectToDefaultLocale: false,
    },
  },
})
