import { describe, it, expect, beforeAll } from 'vitest'
import type { Payload } from 'payload'
import { seedIfEmpty } from '@/seed/seed'
import { getTestPayload } from './helpers'

let payload: Payload

beforeAll(async () => {
  payload = await getTestPayload()
})

describe('seedIfEmpty', () => {
  it('seeds an empty database', async () => {
    expect(await seedIfEmpty(payload)).toBe(true)
    expect((await payload.count({ collection: 'service-areas' })).totalDocs).toBe(3)
  })

  it('leaves a database with content alone, even after an editor deleted something', async () => {
    const { docs } = await payload.find({ collection: 'services', where: { slug: { equals: 'compliance' } } })
    await payload.delete({ collection: 'services', id: docs[0].id })
    expect(await seedIfEmpty(payload)).toBe(false)
    expect((await payload.count({ collection: 'services', where: { slug: { equals: 'compliance' } } })).totalDocs).toBe(0)
  })
})
