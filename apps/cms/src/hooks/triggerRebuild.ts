import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

/**
 * Asks the server to rebuild the static site. Never throws and never blocks saving:
 * a failed webhook is logged, and the next publish triggers another build.
 */
export async function triggerRebuild(reason: string, fetchImpl: typeof fetch = globalThis.fetch): Promise<void> {
  const url = process.env.REBUILD_WEBHOOK_URL
  if (!url) return
  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-rebuild-secret': process.env.REBUILD_WEBHOOK_SECRET ?? '',
      },
      body: JSON.stringify({ reason }),
      signal: AbortSignal.timeout(5_000),
    })
    if (!res.ok) console.error(`[rebuild] webhook answered ${res.status} for ${reason}`)
  } catch (error) {
    console.error(`[rebuild] webhook failed for ${reason}:`, error instanceof Error ? error.message : error)
  }
}

type Doc = { _status?: string; slug?: string; id?: string | number }

const label = (collection: string, doc: Doc) => `${collection}:${doc.slug ?? doc.id}`

/** Publishing, unpublishing or changing a document without drafts rebuilds; a draft save does not. */
export const rebuildAfterChange: CollectionAfterChangeHook = ({ doc, previousDoc, collection }) => {
  const hasDrafts = Boolean(collection.versions?.drafts)
  const now = (doc as Doc)._status
  const before = (previousDoc as Doc | undefined)?._status
  if (!hasDrafts || now === 'published' || before === 'published') {
    void triggerRebuild(label(collection.slug, doc as Doc))
  }
  return doc
}

export const rebuildAfterDelete: CollectionAfterDeleteHook = ({ doc, collection }) => {
  void triggerRebuild(`${label(collection.slug, doc as Doc)}:deleted`)
  return doc
}
