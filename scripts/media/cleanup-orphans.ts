import { resolve } from 'node:path'

const databaseUrl = process.env.DATABASE_URL_DEV
if (!databaseUrl) throw new Error('DATABASE_URL_DEV is required for local orphan cleanup.')
const target = new URL(databaseUrl)
if (
  !['localhost', '127.0.0.1', '::1', '[::1]'].includes(target.hostname) ||
  target.port !== '5432' ||
  target.pathname !== '/andri_dev'
)
  throw new Error('Media orphan cleanup is limited to the local andri_dev database.')

const uploadRoot = resolve(
  process.env.UPLOAD_DIR_DEV ?? `${process.cwd()}/.tools/state/uploads/dev`,
)
process.env.UPLOAD_DIR = uploadRoot

const [{ closeDatabase, db }, { mediaAssets }, { listLocalMediaFiles, removeLocalMedia }] =
  await Promise.all([
    import('../../src/database/db.server'),
    import('../../src/database/schema'),
    import('../../src/integrations/filesystem/local-media.server'),
  ])

const removeDatabaseOrphans = async () => {
  try {
    const dryRun = process.argv.includes('--dry-run')
    const storedRows = await db.select({ storageKey: mediaAssets.storageKey }).from(mediaAssets)
    const storedKeys = new Set(storedRows.map((row) => row.storageKey))
    const minimumAge = Date.now() - 24 * 60 * 60 * 1000
    const orphanFiles = (await listLocalMediaFiles()).filter(
      (file) => file.modifiedAt.getTime() < minimumAge && !storedKeys.has(file.storageKey),
    )
    if (!dryRun) for (const file of orphanFiles) await removeLocalMedia(file.storageKey)
    const action = dryRun ? 'Found' : 'Removed'
    process.stdout.write(
      `${action} ${orphanFiles.length} unreferenced media file(s) older than 24 hours.\n`,
    )
  } finally {
    await closeDatabase()
  }
}

await removeDatabaseOrphans()
