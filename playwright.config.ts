import { existsSync, realpathSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'

import { defineConfig } from '@playwright/test'

const databaseUrlTest = process.env.DATABASE_URL_TEST

if (!databaseUrlTest) {
  throw new Error(
    'DATABASE_URL_TEST is required. Set it in ../portfolio-wave2.env before running Playwright API tests.',
  )
}

const uploadDirTest = resolve(
  process.env.UPLOAD_DIR_TEST ?? `${process.cwd()}/.tools/state/uploads/test`,
)
const uploadDirDev = resolve(
  process.env.UPLOAD_DIR_DEV ?? `${process.cwd()}/.tools/state/uploads/dev`,
)
const canonicalUploadRoot = (path: string) => {
  let existingPath = resolve(path)
  const missingSegments: string[] = []
  while (!existsSync(existingPath)) {
    const parentPath = dirname(existingPath)
    if (parentPath === existingPath) break
    missingSegments.unshift(basename(existingPath))
    existingPath = parentPath
  }
  return resolve(realpathSync(existingPath), ...missingSegments)
}
if (canonicalUploadRoot(uploadDirTest) === canonicalUploadRoot(uploadDirDev))
  throw new Error('UPLOAD_DIR_TEST must be separate from the development media directory.')

const webServer = [
  {
    command: 'bun --bun run dev --host 127.0.0.1',
    url: 'http://127.0.0.1:3000/login',
    reuseExistingServer: false,
    timeout: 30_000,
    env: { ...process.env, DATABASE_URL_DEV: databaseUrlTest, UPLOAD_DIR: uploadDirTest },
  },
  {
    command: 'bun --bun vite dev --host 127.0.0.1 --port 3001 --bypass-lock',
    url: 'http://127.0.0.1:3001/login',
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      ...process.env,
      DATABASE_URL_DEV: 'postgresql://test:test@127.0.0.1:1/unavailable',
      UPLOAD_DIR: `${uploadDirTest}-database-failure`,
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
