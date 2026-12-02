import { expect, test } from '@playwright/test'
import { eq } from 'drizzle-orm'

import { session } from '../../src/database/auth-schema'
import { closeDatabase, db } from '../../src/database/db.server'
import { siteSettings } from '../../src/database/schema'
import { resetOwnerPasswordAndRevokeSessions } from '../../src/modules/auth/server/password-recovery.server'
import { testNonOwner, testOwner } from '../fixtures/auth-accounts'

const authUrl = 'http://127.0.0.1:3000/api/auth'
const privateOperationUrl = 'http://127.0.0.1:3000/api/admin/private-check'
const ownerUserId = process.env.OWNER_USER_ID

if (!ownerUserId) throw new Error('OWNER_USER_ID is required for authentication tests.')

test.afterAll(async () => closeDatabase())

test('anonymous visitors cannot enter admin, invoke private operations, or sign up', async ({
  page,
  request,
}) => {
  const privateResponse = await request.get(privateOperationUrl)
  expect(privateResponse.status()).toBe(401)
  expect(await privateResponse.json()).toEqual({ error: 'unauthorized' })

  const invalidSessionResponse = await request.get(privateOperationUrl, {
    headers: { cookie: 'better-auth.session_token=invalid-session' },
  })
  expect(invalidSessionResponse.status()).toBe(401)
  expect(await invalidSessionResponse.json()).toEqual({ error: 'unauthorized' })

  const signUpResponse = await request.post(`${authUrl}/sign-up/email`, {
    data: {
      email: 'blocked-signup@example.test',
      name: 'Blocked',
      password: 'blocked-test-password-123!',
    },
  })
  expect(signUpResponse.status()).toBeGreaterThanOrEqual(400)

  await page.goto('http://127.0.0.1:3000/admin')
  await expect(page).toHaveURL('http://127.0.0.1:3000/login')
  await expect(page.getByRole('heading', { name: 'Owner sign in' })).toBeVisible()
})

test('owner can sign in, use a direct private endpoint, and sign out', async ({ page }) => {
  await page.goto('http://127.0.0.1:3000/login')
  await page.getByLabel(/Email/).fill(testOwner.email)
  await page.getByLabel(/Password|Kata sandi/).fill(testOwner.password)
  await page.getByRole('button', { name: /Sign in|Masuk/ }).click()

  await expect(page).toHaveURL('http://127.0.0.1:3000/admin')
  await expect(page.getByRole('heading', { name: 'Portfolio admin' })).toBeVisible()
  const authorizedStatus = await page.evaluate(async () => {
    const response = await fetch('/api/admin/private-check')
    return response.status
  })
  expect(authorizedStatus).toBe(200)

  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL('http://127.0.0.1:3000/login')
  const revokedStatus = await page.evaluate(async () => {
    const response = await fetch('/api/admin/private-check')
    return response.status
  })
  expect(revokedStatus).toBe(401)
})

test('a valid non-owner session is denied by the route and direct endpoint', async ({
  playwright,
}) => {
  const visitor = await playwright.request.newContext()
  const signInResponse = await visitor.post(`${authUrl}/sign-in/email`, {
    data: { email: testNonOwner.email, password: testNonOwner.password },
  })
  expect(signInResponse.status()).toBe(200)

  const privateResponse = await visitor.get(privateOperationUrl)
  expect(privateResponse.status()).toBe(403)
  expect(await privateResponse.json()).toEqual({ error: 'forbidden' })

  const adminResponse = await visitor.get('http://127.0.0.1:3000/admin')
  expect(adminResponse.url()).toBe('http://127.0.0.1:3000/login')
  await visitor.dispose()
})

test('invalid credentials return a generic message', async ({ page }) => {
  await page.goto('http://127.0.0.1:3000/login')
  await page.getByLabel(/Email/).fill(testOwner.email)
  await page.getByLabel(/Password|Kata sandi/).fill('incorrect-test-password-123!')
  await page.getByRole('button', { name: /Sign in|Masuk/ }).click()

  await expect(page.getByRole('alert')).toHaveText(
    /Email or password is incorrect\.|Email atau kata sandi salah\./,
  )
})

test('local recovery preserves portfolio data, changes password, and revokes old sessions', async ({
  request,
}) => {
  const markerKey = `auth-recovery-${crypto.randomUUID()}`
  const markerValue = 'portfolio-data-survives-password-recovery'
  const recoveryPassword = `Recovery-${crypto.randomUUID()}-A1!`
  await db.insert(siteSettings).values({ key: markerKey, value: markerValue })

  try {
    const existingSignIn = await request.post(`${authUrl}/sign-in/email`, {
      data: { email: testOwner.email, password: testOwner.password },
      headers: {
        origin: 'http://127.0.0.1:3000',
        'x-forwarded-for': '198.51.100.23',
      },
    })
    expect(existingSignIn.status()).toBe(200)

    const previousSessions = await db
      .select({ id: session.id })
      .from(session)
      .where(eq(session.userId, ownerUserId))
    expect(previousSessions.length).toBeGreaterThan(0)

    await resetOwnerPasswordAndRevokeSessions({
      ownerUserId,
      newPassword: recoveryPassword,
    })

    const remainingSessions = await db
      .select({ id: session.id })
      .from(session)
      .where(eq(session.userId, ownerUserId))
    expect(remainingSessions).toHaveLength(0)

    const oldSessionResponse = await request.get(privateOperationUrl)
    expect(oldSessionResponse.status()).toBe(401)

    const oldPasswordSignIn = await request.post(`${authUrl}/sign-in/email`, {
      data: { email: testOwner.email, password: testOwner.password },
      headers: {
        origin: 'http://127.0.0.1:3000',
        'x-forwarded-for': '198.51.100.23',
      },
    })
    expect(oldPasswordSignIn.status()).toBeGreaterThanOrEqual(400)

    const recoveredSignIn = await request.post(`${authUrl}/sign-in/email`, {
      data: { email: testOwner.email, password: recoveryPassword },
      headers: {
        origin: 'http://127.0.0.1:3000',
        'x-forwarded-for': '198.51.100.23',
      },
    })
    expect(recoveredSignIn.status(), await recoveredSignIn.text()).toBe(200)

    const preservedData = await db
      .select({ value: siteSettings.value })
      .from(siteSettings)
      .where(eq(siteSettings.key, markerKey))
    expect(preservedData[0]?.value).toBe(markerValue)
  } finally {
    try {
      await resetOwnerPasswordAndRevokeSessions({
        ownerUserId,
        newPassword: testOwner.password,
      })
    } finally {
      await db.delete(siteSettings).where(eq(siteSettings.key, markerKey))
    }
  }
})
