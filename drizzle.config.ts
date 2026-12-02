import { defineConfig } from 'drizzle-kit'

const databaseUrl = process.env.DATABASE_URL_DEV

if (!databaseUrl) {
  throw new Error('DATABASE_URL_DEV is required to run Drizzle Kit')
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/database/schema.ts',
  out: './drizzle',
  dbCredentials: { url: databaseUrl },
})
