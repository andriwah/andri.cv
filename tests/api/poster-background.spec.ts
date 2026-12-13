import { expect, test } from '@playwright/test'

const appUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'
const publicPaths = ['/id', '/id/projects', '/id/jurnal', '/id/missing-page']

const expectStripedCanvas = async (
  page: import('@playwright/test').Page,
  theme: 'light' | 'dark' = 'light',
) => {
  const stripeRed = theme === 'dark' ? 'rgb(148, 31, 37)' : 'rgb(189, 36, 36)'
  const stripeTeal = theme === 'dark' ? 'rgb(3, 56, 56)' : 'rgb(4, 75, 75)'
  const canvas = page.locator('.public-canvas')
  await expect(canvas).toHaveCount(1)
  const backgroundImage = await canvas.evaluate(
    (element) => getComputedStyle(element).backgroundImage,
  )
  expect(backgroundImage).toContain(stripeRed)
  expect(backgroundImage).toContain(stripeTeal)
  const shell = canvas.locator(':scope > .editorial-shell')
  await expect(shell).toBeVisible()
  await expect(shell).toHaveCSS('backdrop-filter', 'none')
  await expect(shell).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(shell).toHaveCSS('border-top-width', '0px')
}

for (const theme of ['light', 'dark'] as const) {
  test(`public pages show unfiltered stripes in ${theme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme })
    for (const path of publicPaths) {
      await page.goto(`${appUrl}${path}`)
      if (theme === 'dark') await expect(page.locator('html')).toHaveClass(/dark/)
      await expectStripedCanvas(page, theme)
      if (path === '/id') {
        const intro = page.locator('.editorial-intro')
        const cream = 'rgb(250, 227, 193)'
        await expect(intro).toHaveCSS('color', cream)
        await expect(page.locator('.editorial-about-copy p').last()).toHaveCSS('color', cream)
        await expect(page.locator('.editorial-footer p')).toHaveCSS('color', cream)
        await expect(page.getByTestId('contact-button').first()).toHaveCSS('color', cream)
        await expect(intro).not.toHaveCSS('text-shadow', 'none')
        await expect(page.locator('#home-title')).toHaveCSS('color', cream)
        await page.setViewportSize({ width: 390, height: 844 })
        await page.screenshot({ path: `.tools/state/poster-background/mobile-${theme}.png` })
        for (const width of [1902, 1440]) {
          await page.setViewportSize({ width, height: 1000 })
          const header = await page.locator('.editorial-header').boundingBox()
          expect(header).toMatchObject({ x: 50, y: 0, width: width - 100 })
        }
        const toggle = page.locator('.editorial-header button[aria-pressed]:visible')
        await expect(toggle).toHaveAttribute('aria-pressed', String(theme === 'dark'))
        await expect(toggle).toHaveCSS(
          'background-color',
          theme === 'dark' ? 'rgb(3, 56, 56)' : 'rgb(250, 227, 193)',
        )
        await page.screenshot({ path: `.tools/state/poster-background/text-${theme}.png` })
      }
    }
  })
}

test('404 route uses the public canvas', async ({ page }) => {
  const response = await page.goto(`${appUrl}/id/missing-page`)
  expect(response?.status()).toBe(404)
  await expectStripedCanvas(page)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.locator('.public-canvas .public-message-panel')).toBeVisible()
})

test('admin routes do not use the public canvas', async ({ page }) => {
  for (const path of ['/login', '/admin/profile', '/admin/projects']) {
    await page.goto(`${appUrl}${path}`)
    await expect(page.locator('.public-canvas')).toHaveCount(0)
  }
})

test('striped public pages do not overflow horizontally', async ({ page }) => {
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const path of publicPaths) {
      await page.goto(`${appUrl}${path}`)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, `${path} at ${width}px`).toBeLessThanOrEqual(1)
    }
  }
})
