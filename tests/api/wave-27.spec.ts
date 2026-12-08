import { expect, test } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

import { testOwner } from '../fixtures/auth-accounts'

const appUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'
const screenshotRoot = resolve(process.cwd(), '.tools/state/wave-27')

test('featured toggle is gone from admin and public pages remain stable', async ({ browser }) => {
  test.setTimeout(90_000)
  await mkdir(screenshotRoot, { recursive: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  let projectId: string | null = null
  try {
    const page = await context.newPage()
    const signIn = await page.request.post(`${appUrl}/api/auth/sign-in/email`, {
      data: { email: testOwner.email, password: testOwner.password },
    })
    expect(signIn.status()).toBe(200)
    const createResponse = await page.request.post(`${appUrl}/api/admin/projects`, {
      data: { marker: randomUUID() },
    })
    expect(createResponse.status()).toBe(201)
    const created = (await createResponse.json()) as { id?: unknown }
    if (typeof created.id !== 'string') throw new Error('Project create did not return an id.')
    projectId = created.id

    await page.goto(`${appUrl}/admin/projects/${projectId}`)
    await expect(page.locator('#project-website-url')).toBeVisible()
    await expect(page.locator('#project-featured')).toHaveCount(0)
    await expect(page.getByText(/Tandai sebagai pilihan|Feature this project/)).toHaveCount(0)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.screenshot({
      path: resolve(screenshotRoot, 'admin-project-light-1440.png'),
      fullPage: true,
    })
    await page.evaluate(() => {
      localStorage.setItem('andri-portfolio-theme', 'dark')
      document.documentElement.classList.add('dark')
    })
    await page.reload()
    await expect(page.locator('#project-website-url')).toBeVisible()
    await page.setViewportSize({ width: 390, height: 844 })
    await page.screenshot({
      path: resolve(screenshotRoot, 'admin-project-dark-390.png'),
      fullPage: true,
    })

    await page.evaluate(() => {
      localStorage.setItem('andri-portfolio-theme', 'light')
      document.documentElement.classList.remove('dark')
    })
    await page.goto(`${appUrl}/admin/profile`)
    await expect(page.locator('#profile-name')).toBeVisible()
    await expect(page.locator('#project-featured')).toHaveCount(0)
    await expect(page.getByText(/Tandai sebagai pilihan|Feature this project/)).toHaveCount(0)
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.screenshot({
      path: resolve(screenshotRoot, 'admin-profile-light-1440.png'),
      fullPage: true,
    })
    await page.evaluate(() => {
      localStorage.setItem('andri-portfolio-theme', 'dark')
      document.documentElement.classList.add('dark')
    })
    await page.reload()
    await expect(page.locator('#profile-name')).toBeVisible()
    await page.setViewportSize({ width: 390, height: 844 })
    await page.screenshot({
      path: resolve(screenshotRoot, 'admin-profile-dark-390.png'),
      fullPage: true,
    })

    for (const theme of ['light', 'dark'] as const) {
      await page.evaluate((selectedTheme) => {
        localStorage.setItem('andri-portfolio-theme', selectedTheme)
        document.documentElement.classList.toggle('dark', selectedTheme === 'dark')
      }, theme)
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
        await page.goto(`${appUrl}/id`)
        await expect(page.locator('main#main-content')).toBeVisible()
        await page.screenshot({
          path: resolve(screenshotRoot, `public-home-${theme}-${width}.png`),
          fullPage: true,
        })
        await page.goto(`${appUrl}/id/projects`)
        await expect(page.locator('main#main-content')).toBeVisible()
        await page.screenshot({
          path: resolve(screenshotRoot, `public-projects-${theme}-${width}.png`),
          fullPage: true,
        })
      }
    }
  } finally {
    if (projectId) {
      const page = await context.newPage()
      await page.request.delete(`${appUrl}/api/admin/projects/${projectId}`)
    }
    await context.close()
  }
})
