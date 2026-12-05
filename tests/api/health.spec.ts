import { expect, test } from '@playwright/test'

const appUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'
const unavailableServerUrl = `http://127.0.0.1:${Number(new URL(appUrl).port || '3000') + 1}`

test('health route connects to the test database', async ({ request }) => {
  const response = await request.get('/api/health')

  expect(response.status()).toBe(200)
  expect(await response.json()).toEqual({
    status: 'ok',
    database: 'connected',
  })
})

test('health route returns a safe error when its isolated test server cannot connect', async ({
  request,
}) => {
  const response = await request.get(`${unavailableServerUrl}/api/health`)

  expect(response.status()).toBe(503)
  expect(await response.json()).toEqual({
    status: 'error',
    database: 'unavailable',
  })
})

test('public project pages return a safe HTTP 503 when their database is unavailable', async ({
  request,
}) => {
  for (const path of ['/id/projects', '/id/projects/unavailable-project']) {
    const response = await request.get(`${unavailableServerUrl}${path}`)
    expect(response.status()).toBe(503)
    const body = await response.text()
    expect(body).toContain('sementara tidak dapat dimuat')
    expect(body).not.toMatch(/postgresql|connection refused|ECONNREFUSED|andri_test/i)
  }
})
