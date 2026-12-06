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

test('public pages return a safe HTTP 503 when their database is unavailable', async ({
  page,
  request,
}) => {
  for (const [path, unavailableCopy] of [
    ['/id', 'sementara tidak dapat dimuat'],
    ['/en', 'temporarily unavailable'],
    ['/id/projects', 'sementara tidak dapat dimuat'],
    ['/id/projects/unavailable-project', 'sementara tidak dapat dimuat'],
  ]) {
    const response = await request.get(`${unavailableServerUrl}${path}`)
    expect(response.status()).toBe(503)
    const body = await response.text()
    expect(body).toContain(unavailableCopy)
    expect(body).not.toMatch(/postgresql|connection refused|ECONNREFUSED|andri_test/i)
  }

  for (const locale of ['id', 'en'] as const) {
    const response = await page.goto(`${unavailableServerUrl}/${locale}`)
    expect(response?.status()).toBe(503)
    await expect(page.locator('#work [role="alert"]')).toBeVisible()
    await expect(page.locator('#work .editorial-project-card')).toHaveCount(0)
    await expect(page.locator('#work')).not.toContainText(
      /postgresql|connection refused|ECONNREFUSED|andri_test/i,
    )
  }
})
