import { getPayload, type CollectionSlug, type Payload } from 'payload'
import config from '@payload-config'

let instance: Promise<Payload> | undefined

/** Payload on the test database, with every collection emptied first. */
export async function getTestPayload(): Promise<Payload> {
  instance ??= getPayload({ config })
  const payload = await instance
  for (const collection of Object.keys(payload.collections) as CollectionSlug[]) {
    if (collection.startsWith('payload-')) continue
    await payload.delete({ collection, where: { id: { exists: true } }, overrideAccess: true })
  }
  // The first user always becomes an admin; create it here so tests get the roles they ask for.
  await payload.create({
    collection: 'users',
    data: { email: 'bootstrap@test.local', password: 'correct horse battery staple', role: 'admin' } as never,
    overrideAccess: true,
  })
  return payload
}

let counter = 0
export async function createUser(payload: Payload, role: 'admin' | 'editor') {
  counter += 1
  const email = `${role}-${counter}-${Date.now()}@test.local`
  const password = 'correct horse battery staple'
  const user = await payload.create({
    collection: 'users',
    data: { email, password, role } as never,
    overrideAccess: true,
  })
  return { user, email, password }
}
