import { describe, it, expect, beforeAll } from 'vitest'
import type { Payload } from 'payload'
import { REST_GET } from '@payloadcms/next/routes'
import config from '@payload-config'
import { getTestPayload, createUser } from './helpers'

const SUBMISSIONS = ['applications', 'cvs', 'enquiries', 'incident-reports'] as const

let payload: Payload

beforeAll(async () => {
  payload = await getTestPayload()
})

describe('submissions are private', () => {
  for (const slug of SUBMISSIONS) {
    it(`anonymous GET /api/${slug} is refused`, async () => {
      const res = await REST_GET(config)(new Request(`http://localhost:3001/api/${slug}`), {
        params: Promise.resolve({ slug: [slug] }),
      })
      expect(res.status).toBe(403)
    })

    it(`an editor cannot read ${slug}`, async () => {
      const { user: editor } = await createUser(payload, 'editor')
      await expect(
        payload.find({ collection: slug, overrideAccess: false, user: editor }),
      ).rejects.toMatchObject({ name: 'Forbidden' })
    })

    it(`nobody can create ${slug} through the API yet`, async () => {
      const { user: admin } = await createUser(payload, 'admin')
      await expect(
        payload.create({ collection: slug, data: {} as never, overrideAccess: false, user: admin }),
      ).rejects.toMatchObject({ name: 'Forbidden' })
    })
  }

  it('an admin can read incident reports', async () => {
    const { user: admin } = await createUser(payload, 'admin')
    const res = await payload.find({ collection: 'incident-reports', overrideAccess: false, user: admin })
    expect(res.docs).toEqual([])
  })
})

describe('CV uploads', () => {
  const file = (size: number, mimetype: string, name: string) => ({ data: Buffer.alloc(size, 1), mimetype, name, size })

  it('refuses a CV over 10 MB', async () => {
    await expect(
      payload.create({ collection: 'cvs', data: {} as never, file: file(10 * 1024 * 1024 + 1, 'application/pdf', 'cv.pdf') }),
    ).rejects.toThrow(/10 MB/)
  })

  it('refuses a CV that is not a document', async () => {
    await expect(
      payload.create({ collection: 'cvs', data: {} as never, file: file(1024, 'text/html', 'cv.html') }),
    ).rejects.toThrow()
  })

  it('accepts a PDF CV', async () => {
    const pdf = minimalPdf()
    const cv = await payload.create({
      collection: 'cvs',
      data: {} as never,
      file: { data: pdf, mimetype: 'application/pdf', name: 'cv.pdf', size: pdf.length },
    })
    expect(cv.id).toBeTruthy()
  })
})

/** A smallest valid one-page PDF, with a correct cross-reference table. */
function minimalPdf(): Buffer {
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>',
  ]
  let out = '%PDF-1.4\n'
  const offsets: number[] = []
  objects.forEach((body, i) => {
    offsets.push(out.length)
    out += `${i + 1} 0 obj\n${body}\nendobj\n`
  })
  const xref = out.length
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  out += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return Buffer.from(out, 'latin1')
}
