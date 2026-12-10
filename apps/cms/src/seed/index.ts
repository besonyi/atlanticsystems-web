// Run with: pnpm --filter cms seed
import { getPayload } from 'payload'
import config from '@payload-config'
import { seed } from './seed'

const payload = await getPayload({ config })
await seed(payload)
payload.logger.info('Seed done.')
process.exit(0)
