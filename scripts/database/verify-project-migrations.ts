import { randomUUID } from 'node:crypto'
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { Pool } from 'pg'
import { z } from 'zod'

const migrationJournalSchema = z.object({
  version: z.string(),
  dialect: z.literal('postgresql'),
  entries: z.array(
    z.object({
      idx: z.number().int(),
      version: z.string(),
      when: z.number(),
      tag: z.string(),
      breakpoints: z.boolean(),
    }),
  ),
})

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
  const databaseName = `wave7_${randomUUID().replaceAll('-', '')}`
  const scratchUrl = new URL(testUrl)
  scratchUrl.pathname = '/postgres'
  const adminPool = new Pool({ connectionString: scratchUrl.toString() })
  try {
    await adminPool.query(`CREATE DATABASE "${databaseName}"`)
    const databaseUrl = new URL(testUrl)
    databaseUrl.pathname = `/${databaseName}`
    await migrateThroughWaveSix(databaseUrl.toString())
    await verifyWave7UpgradeFromPublishedProjects(databaseUrl.toString())
    await verifyLocalizedProfileMigration(databaseUrl.toString())
    process.stdout.write(
      'Scratch migration from empty through 0009: passed. Seeded published-project upgrade through 0010 and repeated migrate: passed. SEO defaults, slug backfill, and publication preservation: passed. Localized education migration: passed.\n',
    )
  } finally {
    try {
      await adminPool.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`)
    } finally {
      await adminPool.end()
    }
  }
}

const migrateThroughWaveSix = async (databaseUrl: string) => {
  const rawJournal: unknown = JSON.parse(await readFile('drizzle/meta/_journal.json', 'utf8'))
  const journal = migrationJournalSchema.parse(rawJournal)
  const previousWaveEntries = journal.entries.filter((entry) => entry.idx <= 9)
  const migrationFolder = await mkdtemp(join(tmpdir(), 'andri-wave7-migrations-'))
  try {
    const metaFolder = join(migrationFolder, 'meta')
    const legacyJournal = { ...journal, entries: previousWaveEntries }
    await mkdir(metaFolder, { recursive: true })
    await writeFile(join(metaFolder, '_journal.json'), JSON.stringify(legacyJournal))
    await Promise.all(
      previousWaveEntries.map((entry) =>
        copyFile(`drizzle/${entry.tag}.sql`, join(migrationFolder, `${entry.tag}.sql`)),
      ),
    )

    const pool = new Pool({ connectionString: databaseUrl })
    try {
      await migrate(drizzle(pool), { migrationsFolder: migrationFolder })
    } finally {
      await pool.end()
    }
  } finally {
    await rm(migrationFolder, { recursive: true, force: true })
  }
}

const verifyWave7UpgradeFromPublishedProjects = async (databaseUrl: string) => {
  const pool = new Pool({ connectionString: databaseUrl })
  const projectId = randomUUID()
  const marker = randomUUID().replaceAll('-', '')
  const publications = ['id', 'en'].map((locale) => ({
    locale,
    title: `Synthetic ${locale} publication ${marker}`,
    summary: `Synthetic ${locale} summary ${marker}`,
    slug: `migration-${locale}-${marker}`,
    body: { type: 'doc', content: [{ type: 'paragraph' }] },
  }))
  const assertWave7DataPreserved = async () => {
    const migratedPublications = await pool.query<{
      locale: 'id' | 'en'
      title: string
      summary: string
      slug: string
      body: unknown
      seo_title: string
      seo_description: string
    }>(
      `SELECT locale, title, summary, slug, body, seo_title, seo_description
       FROM project_publications WHERE project_id = $1 ORDER BY locale`,
      [projectId],
    )
    assert.deepEqual(
      migratedPublications.rows.map(({ locale, title, summary, slug, body }) => ({
        locale,
        title,
        summary,
        slug,
        body,
      })),
      publications,
    )
    assert.ok(
      migratedPublications.rows.every(
        (publication) => publication.seo_title === '' && publication.seo_description === '',
      ),
    )
    const history = await pool.query<{ locale: 'id' | 'en'; slug: string }>(
      'SELECT locale, slug FROM project_slug_history WHERE project_id = $1 ORDER BY locale',
      [projectId],
    )
    assert.deepEqual(
      history.rows,
      publications.map(({ locale, slug }) => ({ locale, slug })),
    )
  }

  try {
    await pool.query(
      'INSERT INTO projects (id, published, published_at) VALUES ($1, true, now())',
      [projectId],
    )
    for (const publication of publications) {
      await pool.query(
        `INSERT INTO project_publications (project_id, locale, title, summary, slug, body)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          projectId,
          publication.locale,
          publication.title,
          publication.summary,
          publication.slug,
          JSON.stringify(publication.body),
        ],
      )
    }
    const firstUpgrade = await runMigration(databaseUrl)
    if (firstUpgrade !== 0)
      throw new Error('Wave 7 migration failed while upgrading seeded published projects.')
    await assertWave7DataPreserved()

    const repeatedUpgrade = await runMigration(databaseUrl)
    if (repeatedUpgrade !== 0)
      throw new Error('Migration failed when repeated after the Wave 7 published-project upgrade.')
    await assertWave7DataPreserved()
  } finally {
    await pool.query('DELETE FROM projects WHERE id = $1', [projectId])
    await pool.end()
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
