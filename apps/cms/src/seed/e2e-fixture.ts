// Test-only: gives the cybersecurity service area a French title, and nothing else in French.
// Run by scripts/e2e.sh against the test database.
import { getPayload } from 'payload'
import config from '@payload-config'

const payload = await getPayload({ config })
const { docs } = await payload.find({ collection: 'service-areas', where: { slug: { equals: 'cybersecurity' } } })
await payload.update({
  collection: 'service-areas',
  id: docs[0].id,
  locale: 'fr',
  data: { title: 'Cybersécurité', _status: 'published' } as never,
})
payload.logger.info('e2e fixture done.')
process.exit(0)
