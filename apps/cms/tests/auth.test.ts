import { describe, it, expect, beforeAll } from 'vitest'
import type { Payload } from 'payload'
import { getTestPayload, createUser } from './helpers'

let payload: Payload

beforeAll(async () => {
  payload = await getTestPayload()
})

describe('admin security', () => {
  it('locks an admin after 5 failed logins', async () => {
    const { email, password } = await createUser(payload, 'admin')
    for (let i = 0; i < 5; i++) {
      await expect(
        payload.login({ collection: 'users', data: { email, password: 'wrong password' } }),
      ).rejects.toThrow()
    }
    await expect(payload.login({ collection: 'users', data: { email, password } })).rejects.toMatchObject({
      name: 'LockedAuth',
    })
  })

  it('keeps the lock for 15 minutes', async () => {
    const { email } = await createUser(payload, 'admin')
    for (let i = 0; i < 5; i++) {
      await payload.login({ collection: 'users', data: { email, password: 'wrong password' } }).catch(() => {})
    }
    const { docs } = await payload.find({
      collection: 'users',
      where: { email: { equals: email } },
      showHiddenFields: true,
      overrideAccess: true,
    })
    const lockUntil = new Date((docs[0] as { lockUntil?: string }).lockUntil ?? 0).getTime()
    expect(lockUntil - Date.now()).toBeGreaterThan(14 * 60 * 1000)
    expect(lockUntil - Date.now()).toBeLessThanOrEqual(15 * 60 * 1000)
  })

  it('editor cannot create users', async () => {
    const { user: editor } = await createUser(payload, 'editor')
    await expect(
      payload.create({
        collection: 'users',
        data: { email: 'someone@test.local', password: 'x'.repeat(16), role: 'admin' } as never,
        overrideAccess: false,
        user: editor,
      }),
    ).rejects.toMatchObject({ name: 'Forbidden' })
  })

  it('editor cannot make themselves an admin', async () => {
    const { user: editor } = await createUser(payload, 'editor')
    const updated = await payload.update({
      collection: 'users',
      id: editor.id,
      data: { role: 'admin' } as never,
      overrideAccess: false,
      user: editor,
    })
    expect((updated as { role?: string }).role).toBe('editor')
  })
})

describe('languages', () => {
  it('config has four locales without fallback', () => {
    const l = payload.config.localization
    expect(l).toBeTruthy()
    if (!l) return
    expect(l.locales.map((x) => (typeof x === 'string' ? x : x.code))).toEqual(['en', 'ro', 'ru', 'fr'])
    expect(l.defaultLocale).toBe('en')
    expect(l.fallback).toBe(false)
  })
})
