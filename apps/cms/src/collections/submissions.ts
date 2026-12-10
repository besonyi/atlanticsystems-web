import path from 'node:path'
import { APIError, type CollectionConfig } from 'payload'
import { isAdmin } from '../access'

// Submissions hold personal data: admins only. Nobody creates them through the API yet:
// the form endpoints (later) use the Local API with overrideAccess (ADR 0003).
const adminOnly: CollectionConfig['access'] = {
  read: isAdmin,
  update: isAdmin,
  delete: isAdmin,
  create: () => false,
}

const MAX_CV_BYTES = 10 * 1024 * 1024

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: { group: 'Submissions', useAsTitle: 'email' },
  access: adminOnly,
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'organisation', type: 'text' },
    { name: 'message', type: 'textarea', required: true },
  ],
}

export const IncidentReports: CollectionConfig = {
  slug: 'incident-reports',
  admin: { group: 'Submissions', useAsTitle: 'email' },
  access: adminOnly,
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'organisation', type: 'text' },
    { name: 'description', type: 'textarea', required: true },
    { name: 'urgent', type: 'checkbox', defaultValue: true },
  ],
}

export const Applications: CollectionConfig = {
  slug: 'applications',
  admin: { group: 'Submissions', useAsTitle: 'email' },
  access: adminOnly,
  fields: [
    { name: 'role', type: 'relationship', relationTo: 'open-roles', required: true },
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'message', type: 'textarea' },
    { name: 'cv', type: 'upload', relationTo: 'cvs' },
  ],
}

export const Cvs: CollectionConfig = {
  slug: 'cvs',
  labels: { singular: 'CV', plural: 'CVs' },
  admin: { group: 'Submissions' },
  access: adminOnly,
  upload: {
    // Outside the public media folder; served only through Payload's access control.
    staticDir: path.resolve(process.cwd(), 'private/cvs'),
    mimeTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  },
  hooks: {
    beforeOperation: [
      ({ req, operation }) => {
        if ((operation === 'create' || operation === 'update') && req.file && req.file.size > MAX_CV_BYTES) {
          throw new APIError('A CV can be at most 10 MB.', 413, null, true)
        }
      },
    ],
  },
  fields: [],
}
