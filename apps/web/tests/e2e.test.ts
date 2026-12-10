// Runs after scripts/e2e.sh has built apps/web/dist against the seeded test editor.
import { describe, it, expect } from 'vitest'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import path from 'node:path'

const WEB = path.resolve(import.meta.dirname, '..')
const DIST = path.join(WEB, 'dist')
const read = (p: string) => readFileSync(path.join(DIST, p), 'utf8')
const has = (p: string) => existsSync(path.join(DIST, p))

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name)
    return statSync(p).isDirectory() ? files(p) : [p]
  })
}

describe('languages', () => {
  it('builds the home page in every language', () => {
    for (const l of ['en', 'ro', 'ru', 'fr']) expect(has(`${l}/index.html`), l).toBe(true)
    expect(read('ru/index.html')).toContain('lang="ru"')
  })

  it('builds a page in a language only when it is filled in', () => {
    expect(has('en/services/cybersecurity/index.html')).toBe(true)
    expect(has('fr/services/cybersecurity/index.html')).toBe(true)
    expect(has('fr/services/software-engineering/index.html')).toBe(false)
    expect(has('ru/services/cybersecurity/index.html')).toBe(false)
  })

  it('links only to the languages a page exists in', () => {
    const se = read('en/services/software-engineering/index.html')
    expect(se).not.toContain('hreflang="fr"')
    expect(se).not.toMatch(/href="\/fr\/services\/software-engineering\/"/)
    const cyber = read('en/services/cybersecurity/index.html')
    expect(cyber).toContain('hreflang="fr"')
    expect(cyber).toContain('hreflang="x-default"')
    expect(cyber).toContain('href="/fr/services/cybersecurity/"')
  })

  it('shows French text under /fr/, never English', () => {
    const fr = read('fr/services/cybersecurity/index.html')
    expect(fr).toContain('Cybersécurité')
    expect(fr).toContain('lang="fr"')
  })

  it('sends the root to English', () => {
    expect(read('index.html')).toMatch(/http-equiv="refresh" content="0; url=\/en\/"/)
  })
})

describe('every page in the brief', () => {
  const pages = [
    'services/index.html',
    'services/cybersecurity/penetration-testing-red-team/index.html',
    'industries/index.html',
    'industries/government-defence/index.html',
    'products/index.html',
    'products/iris-defence/index.html',
    'work/index.html',
    'trust-center/index.html',
    'insights/index.html',
    'company/index.html',
    'company/leadership/index.html',
    'company/offices/index.html',
    'careers/index.html',
    'contact/index.html',
  ]
  for (const p of pages) it(`builds /en/${p.replace('index.html', '')}`, () => expect(has(`en/${p}`)).toBe(true))

  it('links the Government & Defence industry to its service area', () => {
    expect(read('en/industries/government-defence/index.html')).toContain('href="/en/services/government-defence/"')
  })

  it('offers a demo on the product page', () => {
    expect(read('en/products/iris-defence/index.html')).toContain('Request a demo')
  })

  it('does not publish draft open roles or legal pages', () => {
    expect(has('en/careers/soc-analyst/index.html')).toBe(false)
    expect(has('en/legal/privacy/index.html')).toBe(false)
  })

  it('lists the three service areas before the product on the home page', () => {
    const home = read('en/index.html')
    const positions = ['Cybersecurity', 'Software Engineering', 'Government &amp; Defence', 'Iris Defence'].map((s) =>
      home.indexOf(s, home.indexOf('id="main"')),
    )
    expect(positions.every((p) => p > 0)).toBe(true)
    expect([...positions].sort((a, b) => a - b)).toEqual(positions)
  })
})

describe('brand, contact and trust', () => {
  it('names the company with its tagline and the public email on every English page', () => {
    for (const f of files(path.join(DIST, 'en')).filter((f) => f.endsWith('.html'))) {
      const html = readFileSync(f, 'utf8')
      expect(html, f).toContain('Cybersecurity &amp; Engineering')
      expect(html, f).toContain('hello@atlanticsystems.eu')
    }
  })

  it('publishes security.txt', () => {
    expect(read('.well-known/security.txt')).toContain('Contact: mailto:security@atlanticsystems.eu')
  })

  it('never mentions aviation or travel', () => {
    // Everything visitors can read and the site's own code. The design kit under /assets/ is
    // third-party code shipped byte for byte; its comments ("hairline", "travels") are not content.
    const KIT = path.join(DIST, 'assets') + path.sep
    for (const f of files(DIST).filter((f) => /\.(html|txt|xml|js|css)$/.test(f) && !f.startsWith(KIT))) {
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/aviation|airline|airport|travel/i)
    }
  })

  it('loads nothing from Google Fonts', () => {
    // Fonts are self-hosted: no visitor IP goes to a third party (GDPR; the brief wants no cookie banner).
    for (const f of files(DIST).filter((f) => /\.(html|css)$/.test(f))) {
      expect(readFileSync(f, 'utf8'), f).not.toMatch(/fonts\.(googleapis|gstatic)\.com/)
    }
  })
})

describe('an unreachable editor', () => {
  it('fails the build and names the address', () => {
    // Inside the project (git-ignored .astro): Astro cannot move files across disks.
    mkdirSync(path.join(WEB, '.astro'), { recursive: true })
    const out = mkdtempSync(path.join(WEB, '.astro', 'broken-build-'))
    const run = spawnSync('pnpm', ['exec', 'astro', 'build', '--outDir', out], {
      cwd: WEB,
      env: { ...process.env, CMS_URL: 'http://127.0.0.1:9' },
      encoding: 'utf8',
      timeout: 120_000,
    })
    rmSync(out, { recursive: true, force: true })
    expect(run.status).not.toBe(0)
    expect(`${run.stdout}${run.stderr}`).toContain('127.0.0.1:9')
    expect(`${run.stdout}${run.stderr}`).toContain('Cannot reach the editor')
  }, 150_000)
})
