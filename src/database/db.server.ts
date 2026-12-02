import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

import * as schema from './schema'

const databaseUrl = process.env.DATABASE_URL_DEV

if (!databaseUrl) {
  throw new Error('DATABASE_URL_DEV is required by the server database module')
}

const pool = new Pool({ connectionString: databaseUrl })

pool.on('error', (_error: Error) => {
  console.error('Unexpected idle PostgreSQL connection error')
})

export const db = drizzle(pool, { schema })
export const closeDatabase = async () => pool.end()
