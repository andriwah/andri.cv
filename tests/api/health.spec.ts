import { expect, test } from '@playwright/test'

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
  const response = await request.get('http://127.0.0.1:3001/api/health')

  expect(response.status()).toBe(503)
  expect(await response.json()).toEqual({
    status: 'error',
    database: 'unavailable',
  })
})
