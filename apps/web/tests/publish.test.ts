import { describe, it, expect } from 'vitest'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readlinkSync, readdirSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { publish } from '../rebuild/publish.mjs'

function dist(root: string, text: string) {
  const d = path.join(root, `dist-${text}`)
  mkdirSync(path.join(d, 'en'), { recursive: true })
  writeFileSync(path.join(d, 'en', 'index.html'), text)
  return d
}

describe('publish', () => {
  it('makes the new build live through the current link', async () => {
    const root = mkdtempSync(path.join(tmpdir(), 'atl-publish-'))
    const site = path.join(root, 'site')
    await publish(dist(root, 'one'), site)
    expect(readFileSync(path.join(site, 'current', 'en', 'index.html'), 'utf8')).toBe('one')
    await publish(dist(root, 'two'), site)
    expect(readFileSync(path.join(site, 'current', 'en', 'index.html'), 'utf8')).toBe('two')
    expect(readlinkSync(path.join(site, 'current'))).toMatch(/^releases\//)
  })

  it('keeps the last three releases', async () => {
    const root = mkdtempSync(path.join(tmpdir(), 'atl-publish-'))
    const site = path.join(root, 'site')
    for (const n of ['1', '2', '3', '4', '5']) await publish(dist(root, n), site)
    const releases = readdirSync(path.join(site, 'releases'))
    expect(releases).toHaveLength(3)
    expect(existsSync(path.join(site, 'releases', readlinkSync(path.join(site, 'current')).replace('releases/', '')))).toBe(true)
  })

  it('refuses an empty build', async () => {
    const root = mkdtempSync(path.join(tmpdir(), 'atl-publish-'))
    const empty = path.join(root, 'empty')
    mkdirSync(empty)
    await expect(publish(empty, path.join(root, 'site'))).rejects.toThrow(/en\/index\.html/)
  })
})
