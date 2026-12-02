import { randomUUID } from 'node:crypto'
import { spawn } from 'node:child_process'
import { Pool } from 'pg'

const isLoopback = (hostname: string) =>
  ['localhost', '127.0.0.1', '::1', '[::1]'].includes(hostname)

const runMigration = (databaseUrl: string): Promise<number> =>
  new Promise((resolve, reject) => {
    const child = spawn('bunx', ['drizzle-kit', 'migrate'], {
      env: { ...process.env, DATABASE_URL_DEV: databaseUrl },
      stdio: 'inherit',
    })
    child.once('error', reject)
    child.once('close', (code) => resolve(code ?? 1))
  })

const verifyTestMigrations = async () => {
  const testDatabaseUrl = process.env.DATABASE_URL_TEST
  if (!testDatabaseUrl)
    throw new Error('DATABASE_URL_TEST is required for isolated migration verification.')
  const testUrl = new URL(testDatabaseUrl)
  if (
    !isLoopback(testUrl.hostname) ||
    testUrl.port !== '5432' ||
    testUrl.pathname !== '/andri_test'
  ) {
    throw new Error('Migration verification is limited to the local andri_test PostgreSQL service.')
  }
  const databaseName = `wave4_${randomUUID().replaceAll('-', '')}`
  const scratchUrl = new URL(testUrl)
  scratchUrl.pathname = '/postgres'
  const adminPool = new Pool({ connectionString: scratchUrl.toString() })
  try {
    await adminPool.query(`CREATE DATABASE "${databaseName}"`)
    const databaseUrl = new URL(testUrl)
    databaseUrl.pathname = `/${databaseName}`
    const firstRun = await runMigration(databaseUrl.toString())
    if (firstRun !== 0) throw new Error('Project migration failed on an empty isolated database.')
    const secondRun = await runMigration(databaseUrl.toString())
    if (secondRun !== 0)
      throw new Error('Project migration failed when repeated on the isolated database.')
    process.stdout.write('Empty test database migration: passed. Repeat migration: passed.\n')
  } finally {
    try {
      await adminPool.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`)
    } finally {
      await adminPool.end()
    }
  }
}

await verifyTestMigrations()
