import { existsSync, realpathSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'

import { defineConfig } from '@playwright/test'

const databaseUrlTest = process.env.DATABASE_URL_TEST
const baseUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'
const basePort = Number(new URL(baseUrl).port || '3000')
const urlForOffset = (offset: number) => `http://127.0.0.1:${basePort + offset}`

if (!databaseUrlTest) {
  throw new Error(
    'DATABASE_URL_TEST is required. Set it in .env.local before running Playwright API tests.',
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
    command: `bun --bun vite dev --host 127.0.0.1 --port ${basePort} --bypass-lock`,
    url: `${baseUrl}/login`,
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      ...process.env,
      DATABASE_URL_DEV: databaseUrlTest,
      UPLOAD_DIR: uploadDirTest,
      SITE_ORIGIN: baseUrl,
      BETTER_AUTH_URL: baseUrl,
      SEO_INDEXING_ENABLED: 'false',
    },
  },
  {
    command: `bun --bun vite dev --host 127.0.0.1 --port ${basePort + 1} --bypass-lock`,
    url: `${urlForOffset(1)}/login`,
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      ...process.env,
      DATABASE_URL_DEV: 'postgresql://test:test@127.0.0.1:1/unavailable',
      UPLOAD_DIR: `${uploadDirTest}-database-failure`,
      SITE_ORIGIN: urlForOffset(1),
      SEO_INDEXING_ENABLED: 'true',
    },
  },
  {
    command: `bun --bun vite dev --host 127.0.0.1 --port ${basePort + 2} --bypass-lock`,
    url: `${urlForOffset(2)}/login`,
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      ...process.env,
      DATABASE_URL_DEV: databaseUrlTest,
      UPLOAD_DIR: uploadDirTest,
      BETTER_AUTH_URL: urlForOffset(2),
      SITE_ORIGIN: urlForOffset(2),
      SEO_INDEXING_ENABLED: 'true',
    },
  },
  {
    command: `bun --bun vite dev --host 127.0.0.1 --port ${basePort + 3} --bypass-lock`,
    url: `${urlForOffset(3)}/login`,
    reuseExistingServer: false,
    timeout: 30_000,
    env: {
      ...process.env,
      DATABASE_URL_DEV: 'postgresql://test:test@127.0.0.1:1/unavailable',
      UPLOAD_DIR: `${uploadDirTest}-database-failure-noindex`,
      SITE_ORIGIN: urlForOffset(3),
      SEO_INDEXING_ENABLED: 'false',
    },
  },
]

export default defineConfig({
  testDir: './tests/api',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: baseUrl,
  },
  webServer,
})
