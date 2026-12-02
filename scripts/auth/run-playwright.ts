import { spawn } from 'node:child_process'

const runCommand = async (
  command: string,
  args: string[],
  environment: NodeJS.ProcessEnv = process.env,
  captureOutput = false,
): Promise<{ exitCode: number; output: string }> =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      env: environment,
      stdio: ['inherit', captureOutput ? 'pipe' : 'inherit', 'inherit'],
    })
    let output = ''
    if (captureOutput && child.stdout) {
      child.stdout.setEncoding('utf8')
      child.stdout.on('data', (chunk: string) => {
        output += chunk
      })
    }
    child.once('error', reject)
    child.once('close', (code) => resolve({ exitCode: code ?? 1, output }))
  })

const main = async (): Promise<void> => {
  const databaseUrlTest = process.env.DATABASE_URL_TEST
  if (!databaseUrlTest) {
    throw new Error('DATABASE_URL_TEST is required before running auth tests.')
  }
  const isolatedEnvironment = {
    ...process.env,
    DATABASE_URL_DEV: databaseUrlTest,
  }

  const seededAccounts = await runCommand(
    'bun',
    ['--env-file=../portfolio-wave2.env', 'run', 'scripts/auth/seed-test-accounts.ts'],
    isolatedEnvironment,
    true,
  )
  if (seededAccounts.exitCode !== 0) {
    throw new Error('Could not prepare isolated authentication test accounts.')
  }
  const ownerId = seededAccounts.output.trim()
  if (!ownerId) throw new Error('The isolated owner account did not return an identifier.')
  const testEnvironment = { ...isolatedEnvironment, OWNER_USER_ID: ownerId }

  const safetyTests = await runCommand(
    'bun',
    ['run', 'tests/auth/local-database-target.test.ts'],
    testEnvironment,
  )
  if (safetyTests.exitCode !== 0) {
    throw new Error('Local database target safety tests failed.')
  }

  const testRun = await runCommand('bunx', ['--bun', 'playwright', 'test'], testEnvironment)
  process.exitCode = testRun.exitCode
}

await main()
