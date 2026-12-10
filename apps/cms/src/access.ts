import type { Access, FieldAccess } from 'payload'

type Role = 'admin' | 'editor'
const roleOf = (user: unknown): Role | undefined => (user as { role?: Role } | null)?.role

export const isLoggedIn: Access = ({ req }) => Boolean(req.user)

export const isAdmin: Access = ({ req }) => roleOf(req.user) === 'admin'

export const isAdminField: FieldAccess = ({ req }) => roleOf(req.user) === 'admin'

/** Anyone may read published documents; logged-in users also see drafts. */
export const publishedOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}

/** Admins see every user; others only themselves. */
export const adminOrSelf: Access = ({ req }) => {
  if (roleOf(req.user) === 'admin') return true
  if (req.user) return { id: { equals: req.user.id } }
  return false
}
