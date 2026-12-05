import { spawn } from 'node:child_process'
import { createServer } from 'node:net'

const probePort = (port: number): Promise<boolean> =>
  new Promise((resolve) => {
    const server = createServer()
    server.once('error', () => resolve(false))
    server.listen(port, '127.0.0.1', () => server.close(() => resolve(true)))
  })

const findAvailablePortBlock = async () => {
  for (let basePort = 3000; basePort <= 60000; basePort += 100) {
    const ports = [basePort, basePort + 1, basePort + 2, basePort + 3, basePort + 10]
    let available = true
    for (const port of ports) {
      if (await probePort(port)) continue
      available = false
      break
    }
    if (available) return basePort
  }
  throw new Error('No available local port block was found for Playwright.')
}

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
    ['run', 'scripts/auth/seed-test-accounts.ts'],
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

  const basePort = await findAvailablePortBlock()
  const testRun = await runCommand(
    'bunx',
    ['--bun', 'playwright', 'test', ...process.argv.slice(2)],
    {
      ...testEnvironment,
      PLAYWRIGHT_BASE_URL: `http://127.0.0.1:${basePort}`,
    },
  )
  process.exitCode = testRun.exitCode
}

await main()
