import { defineConfig } from '@playwright/test'

const databaseUrlTest = process.env.DATABASE_URL_TEST

if (!databaseUrlTest) {
  throw new Error(
    'DATABASE_URL_TEST is required. Set it in ../portfolio-wave2.env before running Playwright API tests.',
  )
}

const webServer = [
  {
    command: 'bun --bun run dev --host 127.0.0.1',
    url: 'http://127.0.0.1:3000/login',
    reuseExistingServer: false,
    timeout: 30_000,
    env: { ...process.env, DATABASE_URL_DEV: databaseUrlTest },
  },
  {
    command: 'bun --bun vite dev --host 127.0.0.1 --port 3001 --bypass-lock',
    url: 'http://127.0.0.1:3001/login',
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      ...process.env,
      DATABASE_URL_DEV: 'postgresql://test:test@127.0.0.1:1/unavailable',
    },
  },
]

export default defineConfig({
  testDir: './tests/api',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3000',
  },
  webServer,
})
