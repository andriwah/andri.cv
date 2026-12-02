import { spawn } from 'node:child_process'

const runMigration = async (): Promise<void> => {
  const databaseUrlTest = process.env.DATABASE_URL_TEST
  if (!databaseUrlTest)
    throw new Error('DATABASE_URL_TEST is required to migrate the test database.')

  const child = spawn('bunx', ['drizzle-kit', 'migrate'], {
    env: { ...process.env, DATABASE_URL_DEV: databaseUrlTest },
    stdio: 'inherit',
  })
  const exitCode = await new Promise<number>((resolve, reject) => {
    child.once('error', reject)
    child.once('close', (code) => resolve(code ?? 1))
  })
  if (exitCode !== 0) process.exitCode = exitCode
}

await runMigration()
