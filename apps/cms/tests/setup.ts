import path from 'node:path'
import dotenv from 'dotenv'

dotenv.config({ path: path.resolve(import.meta.dirname, '../../../.env') })

if (!process.env.DATABASE_URI_TEST) throw new Error('DATABASE_URI_TEST is not set (see .env.example)')
// Tests never touch the development database.
process.env.DATABASE_URI = process.env.DATABASE_URI_TEST
process.env.PAYLOAD_SECRET ||= 'test-secret'
