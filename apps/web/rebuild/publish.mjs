// Puts a finished build live: copies it to <site>/releases/<id> and points <site>/current
// at it with an atomic rename, so visitors never see a half-written site. Keeps 3 releases.
import { cp, mkdir, readdir, readlink, rename, rm, stat, symlink } from 'node:fs/promises'
import path from 'node:path'

const KEEP = 3

export async function publish(distDir, siteDir) {
  await stat(path.join(distDir, 'en', 'index.html')).catch(() => {
    throw new Error(`build output has no en/index.html: refusing to publish ${distDir}`)
  })
  const releases = path.join(siteDir, 'releases')
  await mkdir(releases, { recursive: true })
  const id = `${new Date().toISOString().replace(/[-:.TZ]/g, '')}-${process.pid}-${Math.random().toString(36).slice(2, 6)}`
  await cp(distDir, path.join(releases, id), { recursive: true })

  const link = path.join(siteDir, 'current')
  const tmp = path.join(siteDir, `.current-${id}`)
  await symlink(path.join('releases', id), tmp)
  await rename(tmp, link)

  const live = path.basename(await readlink(link))
  const all = (await readdir(releases)).sort()
  for (const old of all.slice(0, Math.max(0, all.length - KEEP))) {
    if (old !== live) await rm(path.join(releases, old), { recursive: true, force: true })
  }
}
