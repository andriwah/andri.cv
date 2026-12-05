import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { execFileSync, spawn } from 'node:child_process'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { Pool } from 'pg'
import sharp from 'sharp'

const isLoopback = (hostname: string) =>
  ['localhost', '127.0.0.1', '::1', '[::1]'].includes(hostname)

const runCapturedCommand = (
  command: string,
  args: string[],
  input?: Buffer,
  environment: NodeJS.ProcessEnv = process.env,
) =>
  new Promise<Buffer>((resolvePromise, rejectPromise) => {
    const child = spawn(command, args, {
      env: environment,
      stdio: ['pipe', 'pipe', 'pipe'],
    })
    const stdout: Buffer[] = []
    const stderr: Buffer[] = []
    child.stdout.on('data', (chunk: Buffer) => stdout.push(chunk))
    child.stderr.on('data', (chunk: Buffer) => stderr.push(chunk))
    child.once('error', rejectPromise)
    child.once('close', (code) => {
      if (code !== 0) {
        rejectPromise(
          new Error(
            `${command} exited ${code ?? 1}: ${Buffer.concat(stderr).toString('utf8').slice(0, 600)}`,
          ),
        )
        return
      }
      resolvePromise(Buffer.concat(stdout))
    })
    if (input) child.stdin.end(input)
    else child.stdin.end()
  })

const getAvailablePort = async () =>
  new Promise<number>((resolvePromise, rejectPromise) => {
    const server = createServer()
    server.once('error', rejectPromise)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      if (!address || typeof address === 'string') {
        server.close()
        rejectPromise(new Error('Could not allocate a local verification port.'))
        return
      }
      server.close((error) => {
        if (error) rejectPromise(error)
        else resolvePromise(address.port)
      })
    })
  })

const isApplicationRunning = (application: ReturnType<typeof spawn>) =>
  application.exitCode === null

const stopApplication = async (application: ReturnType<typeof spawn> | null) => {
  if (!application || application.exitCode !== null) return
  const closed = new Promise<void>((resolvePromise) =>
    application.once('close', () => resolvePromise()),
  )
  application.kill('SIGTERM')
  const stopped = await Promise.race([closed.then(() => true), delay(5000).then(() => false)])
  if (!stopped && isApplicationRunning(application)) {
    application.kill('SIGKILL')
    await closed
  }
}

const startApplication = async (databaseUrl: string, uploadRoot: string, port: number) => {
  const origin = `http://127.0.0.1:${port}`
  const environment = {
    ...process.env,
    DATABASE_URL_DEV: databaseUrl,
    UPLOAD_DIR: uploadRoot,
    BETTER_AUTH_URL: origin,
    SITE_ORIGIN: origin,
    SEO_INDEXING_ENABLED: 'false',
  }
  const application = spawn(
    'bun',
    [
      '--bun',
      'vite',
      'dev',
      '--host',
      '127.0.0.1',
      '--strictPort',
      '--port',
      String(port),
      '--bypass-lock',
    ],
    { cwd: process.cwd(), env: environment, stdio: 'ignore' },
  )
  let lastFailure: unknown
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (application.exitCode !== null)
      throw new Error('The local restore verification server stopped before it became ready.')
    try {
      const response = await fetch(`${origin}/login`)
      if (response.ok) return { application, origin }
      lastFailure = `HTTP ${response.status}`
    } catch (error) {
      lastFailure = error
    }
    await delay(500)
  }
  await stopApplication(application)
  throw new Error(
    `The restored application did not become ready: ${lastFailure instanceof Error ? lastFailure.message : String(lastFailure)}`,
  )
}

const assertRestoredApplication = async (
  origin: string,
  projectSlug: string,
  expectedTitle: string,
  mediaId: string,
  expectedMedia: Buffer,
) => {
  const pageResponse = await fetch(`${origin}/id/projects/${projectSlug}`)
  const html = await pageResponse.text()
  assert.equal(
    pageResponse.status,
    200,
    'Published project HTML should remain available after restore.',
  )
  assert.ok(
    html.includes(expectedTitle),
    'Restored HTML should include the synthetic published title.',
  )

  const mediaResponse = await fetch(`${origin}/api/media/${mediaId}`)
  assert.equal(
    mediaResponse.status,
    200,
    'Published project media should remain available after restore.',
  )
  assert.deepEqual(Buffer.from(await mediaResponse.arrayBuffer()), expectedMedia)
}

const verifyLocalRestore = async () => {
  const testDatabaseUrl = process.env.DATABASE_URL_TEST
  if (!testDatabaseUrl)
    throw new Error('DATABASE_URL_TEST is required for local restore verification.')
  const testUrl = new URL(testDatabaseUrl)
  if (
    !isLoopback(testUrl.hostname) ||
    testUrl.port !== '5432' ||
    testUrl.pathname !== '/andri_test'
  )
    throw new Error(
      'Local restore verification is restricted to the local andri_test PostgreSQL service.',
    )

  const databaseUser = process.env.POSTGRES_USER ?? decodeURIComponent(testUrl.username)
  if (!databaseUser)
    throw new Error('POSTGRES_USER is required for the local restore verification.')
  const containerId = execFileSync(
    'docker',
    ['compose', '--env-file', '.env.local', 'ps', '-q', 'postgres'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  ).trim()
  if (!containerId) throw new Error('The local PostgreSQL Docker Compose service is not running.')

  const token = randomUUID().replaceAll('-', '')
  const sourceDatabase = `wave8_source_${token}`
  const restoredDatabase = `wave8_restored_${token}`
  const uploadBase = resolve('.tools/state/wave-8-restore', token)
  const sourceUploadRoot = join(uploadBase, 'source-uploads')
  const restoredUploadRoot = join(uploadBase, 'restored-uploads')
  const uploadArchive = join(uploadBase, 'uploads.tar.gz')
  const projectId = randomUUID()
  const mediaId = randomUUID()
  const marker = token.slice(0, 10)
  const projectSlug = `wave8-restore-${marker}`
  const projectTitle = `Synthetic Wave 8 restore ${marker}`
  const mediaBytes = await sharp({
    create: { width: 96, height: 54, channels: 3, background: { r: 51, g: 73, b: 89 } },
  })
    .png()
    .toBuffer()
  const adminUrl = new URL(testUrl)
  adminUrl.pathname = '/postgres'
  const adminPool = new Pool({ connectionString: adminUrl.toString() })
  let application: ReturnType<typeof spawn> | null = null
  try {
    await mkdir(sourceUploadRoot, { recursive: true, mode: 0o700 })
    await mkdir(restoredUploadRoot, { recursive: true, mode: 0o700 })
    await mkdir(join(sourceUploadRoot, 'project_image'), { recursive: true, mode: 0o700 })
    await writeFile(join(sourceUploadRoot, 'project_image', `${mediaId}.png`), mediaBytes, {
      mode: 0o600,
    })

    await adminPool.query(`CREATE DATABASE "${sourceDatabase}"`)
    await adminPool.query(`CREATE DATABASE "${restoredDatabase}"`)
    const sourceUrl = new URL(testUrl)
    sourceUrl.pathname = `/${sourceDatabase}`
    const sourcePool = new Pool({ connectionString: sourceUrl.toString() })
    try {
      await migrate(drizzle(sourcePool), { migrationsFolder: 'drizzle' })
      await sourcePool.query(
        `INSERT INTO media_assets (id, kind, storage_key, original_name, mime_type, byte_size, width, height)
         VALUES ($1, 'project_image', $2, $3, 'image/png', $4, 96, 54)`,
        [mediaId, `project_image/${mediaId}.png`, `wave8-${marker}.png`, mediaBytes.length],
      )
      await sourcePool.query(
        `INSERT INTO projects (id, published, published_featured, published_sort_order, published_cover_media_id, published_at)
         VALUES ($1, true, true, 0, $2, now())`,
        [projectId, mediaId],
      )
      for (const locale of ['id', 'en'] as const) {
        const slug = locale === 'id' ? projectSlug : `${projectSlug}-en`
        await sourcePool.query(
          `INSERT INTO project_publications (project_id, locale, title, summary, slug, body, cover_alt)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            projectId,
            locale,
            projectTitle,
            `Synthetic published restore verification ${locale}.`,
            slug,
            JSON.stringify({ type: 'doc', content: [{ type: 'paragraph' }] }),
            `Synthetic cover ${locale}`,
          ],
        )
        await sourcePool.query(
          'INSERT INTO project_slug_history (project_id, locale, slug) VALUES ($1, $2, $3)',
          [projectId, locale, slug],
        )
      }
    } finally {
      await sourcePool.end()
    }

    await runCapturedCommand('tar', [
      '--create',
      '--gzip',
      '--numeric-owner',
      '--file',
      uploadArchive,
      '--directory',
      sourceUploadRoot,
      '.',
    ])
    const databaseArchive = await runCapturedCommand('docker', [
      'exec',
      containerId,
      'pg_dump',
      '--format=custom',
      '--no-owner',
      '--username',
      databaseUser,
      '--dbname',
      sourceDatabase,
    ])
    const databaseArchivePath = join(uploadBase, 'database.dump')
    await writeFile(databaseArchivePath, databaseArchive, { mode: 0o600 })
    await runCapturedCommand(
      'docker',
      [
        'exec',
        '-i',
        containerId,
        'pg_restore',
        '--no-owner',
        '--exit-on-error',
        '--username',
        databaseUser,
        '--dbname',
        restoredDatabase,
      ],
      databaseArchive,
    )
    await runCapturedCommand('tar', [
      '--extract',
      '--gzip',
      '--file',
      uploadArchive,
      '--directory',
      restoredUploadRoot,
      '--no-same-owner',
    ])

    const restoredUrl = new URL(testUrl)
    restoredUrl.pathname = `/${restoredDatabase}`
    const restorePool = new Pool({ connectionString: restoredUrl.toString() })
    try {
      const restoredProject = await restorePool.query<{ title: string }>(
        `SELECT publication.title FROM project_publications AS publication
         INNER JOIN projects ON projects.id = publication.project_id
         WHERE projects.published = true AND publication.locale = 'id' AND publication.slug = $1`,
        [projectSlug],
      )
      assert.equal(restoredProject.rows[0]?.title, projectTitle)
      const restoredMedia = await restorePool.query<{ storage_key: string; byte_size: number }>(
        'SELECT storage_key, byte_size FROM media_assets WHERE id = $1',
        [mediaId],
      )
      assert.equal(restoredMedia.rows[0]?.storage_key, `project_image/${mediaId}.png`)
      assert.equal(restoredMedia.rows[0]?.byte_size, mediaBytes.length)
    } finally {
      await restorePool.end()
    }

    const port = await getAvailablePort()
    const firstStart = await startApplication(restoredUrl.toString(), restoredUploadRoot, port)
    application = firstStart.application
    await assertRestoredApplication(
      firstStart.origin,
      projectSlug,
      projectTitle,
      mediaId,
      mediaBytes,
    )
    await stopApplication(application)
    application = null

    const restarted = await startApplication(restoredUrl.toString(), restoredUploadRoot, port)
    application = restarted.application
    await assertRestoredApplication(
      restarted.origin,
      projectSlug,
      projectTitle,
      mediaId,
      mediaBytes,
    )
    await stopApplication(application)
    application = null

    process.stdout.write(
      'Synthetic project + media backup restored into an isolated scratch database/upload root. Published HTML and exact image bytes passed before and after application restart.\n',
    )
  } finally {
    await stopApplication(application)
    try {
      await adminPool.query(`DROP DATABASE IF EXISTS "${sourceDatabase}" WITH (FORCE)`)
      await adminPool.query(`DROP DATABASE IF EXISTS "${restoredDatabase}" WITH (FORCE)`)
    } finally {
      await adminPool.end()
      await rm(uploadBase, { recursive: true, force: true })
    }
  }
}

await verifyLocalRestore()
