// Run on every start of the deployed editor (docker/cms-start.sh): applies migrations
// (NODE_ENV=production) and seeds the brief's facts into a brand-new database only.
import { getPayload } from 'payload'
import config from '@payload-config'
import { seedIfEmpty } from './seed'

const payload = await getPayload({ config })
payload.logger.info((await seedIfEmpty(payload)) ? 'Empty database: seeded.' : 'Database has content: seed skipped.')
process.exit(0)
