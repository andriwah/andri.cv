import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import { Pool } from 'pg'
import { z } from 'zod'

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
    await verifyLocalizedProfileMigration(databaseUrl.toString())
    const secondRun = await runMigration(databaseUrl.toString())
    if (secondRun !== 0)
      throw new Error('Project migration failed when repeated on the isolated database.')
    process.stdout.write(
      'Empty test database migration: passed. Localized education migration and repeat: passed.\n',
    )
  } finally {
    try {
      await adminPool.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`)
    } finally {
      await adminPool.end()
    }
  }
}

const verifyLocalizedProfileMigration = async (databaseUrl: string) => {
  const pool = new Pool({ connectionString: databaseUrl })
  const legacyContent = {
    name: 'Synthetic migration check',
    education: [
      { institution: 'Example University', period: '2021' },
      { institution: 'Sample Academy', period: 'Agustus 2022–Februari 2023' },
    ],
  }
  const localizedContentSchema = z.object({
    name: z.string(),
    education: z.array(
      z.object({
        institution: z.string(),
        period: z.object({ id: z.string(), en: z.string() }),
      }),
    ),
  })
  const migrationSql = await readFile(
    'drizzle/0008_localized_profile_education_periods.sql',
    'utf8',
  )
  const migrateLegacyRows = async () => {
    for (const statement of migrationSql.split('--> statement-breakpoint'))
      await pool.query(statement)
  }
  const readLocalizedContent = async (table: 'profile_drafts' | 'profile_publications') => {
    const result = await pool.query<{ content: unknown }>(
      `SELECT content FROM ${table} WHERE id = $1`,
      ['main'],
    )
    return localizedContentSchema.parse(result.rows[0]?.content)
  }

  try {
    for (const table of ['profile_drafts', 'profile_publications'] as const)
      await pool.query(`INSERT INTO ${table} (id, content) VALUES ($1, $2)`, [
        'main',
        JSON.stringify(legacyContent),
      ])
    await migrateLegacyRows()
    const expectedEducation = [
      { institution: 'Example University', period: { id: '2021', en: '2021' } },
      {
        institution: 'Sample Academy',
        period: {
          id: 'Agustus 2022–Februari 2023',
          en: 'August 2022–February 2023',
        },
      },
    ]
    for (const table of ['profile_drafts', 'profile_publications'] as const) {
      const content = await readLocalizedContent(table)
      assert.deepEqual(content.education, expectedEducation)
      assert.equal(content.name, legacyContent.name)
    }
    await migrateLegacyRows()
    for (const table of ['profile_drafts', 'profile_publications'] as const) {
      const content = await readLocalizedContent(table)
      assert.deepEqual(content.education, expectedEducation)
      assert.equal(content.name, legacyContent.name)
    }
  } finally {
    await pool.end()
  }
}

await verifyTestMigrations()
