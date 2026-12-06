import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

import { testOwner } from '../fixtures/auth-accounts'
import { withPreservedProfileState } from '../fixtures/profile-state'

const appUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3100'
const screenshotRoot = resolve('.tools/state/wave-11')

const expectNoHorizontalOverflow = async (page: Page) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
}

test('Wave 11 unpublished fallback renders 4:8 gallery, centered badge, compact hero, and header order across viewports', async ({
  page,
}) => {
  mkdirSync(screenshotRoot, { recursive: true })
  const owner = page.request
  await owner.post(`${appUrl}/api/auth/sign-in/email`, {
    data: { email: testOwner.email, password: testOwner.password },
  })

  await withPreservedProfileState(async () => {
    await owner.post(`${appUrl}/api/admin/profile/unpublish`)

    await page.emulateMedia({ colorScheme: 'light' })
    await page.setViewportSize({ width: 1440, height: 1000 })
    const homeResponse = await page.goto(`${appUrl}/id`)
    const homeHtml = await homeResponse?.text()
    const serverRenderedMenuButton = homeHtml?.match(
      /<button\b[^>]*aria-controls="public-navigation-id"[^>]*>/,
    )?.[0]
    expect(serverRenderedMenuButton).toBeDefined()
    expect(serverRenderedMenuButton).toMatch(/\sdisabled(?:="")?(?:\s|>)/)

    await expect(page.locator('.editorial-wordmark')).toHaveText('ANDRI')
    await expect(page.locator('#home-title')).toHaveText('ANDRI')
    await expect(page.locator('.editorial-intro')).toContainText(
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    )
    await expect(page.locator('.editorial-hero a[href="#work"]')).toHaveCount(0)
    await expect(page.locator('.editorial-header .editorial-identity-map')).toHaveCount(0)
    const galleryImages = page.locator('.editorial-home-images > img')
    await expect(galleryImages).toHaveCount(2)
    await expect(galleryImages.nth(0)).toHaveAttribute('src', '/dummy-image-grid-4.webp')
    await expect(galleryImages.nth(1)).toHaveAttribute('src', '/dummy-image-grid-8.webp')
    await expect(galleryImages.nth(0)).toHaveAttribute('alt', '')
    await expect(galleryImages.nth(1)).toHaveAttribute('alt', '')
    await expect(page.locator('.editorial-hero .editorial-identity-badge')).toContainText(
      'Software Engineer · Indonesia',
    )

    const galleryBoxes = await page
      .locator('.editorial-home-images > img')
      .evaluateAll((elements) =>
        elements.map((el) => {
          const rect = el.getBoundingClientRect()
          return { width: rect.width, height: rect.height }
        }),
      )
    expect(galleryBoxes).toHaveLength(2)
    expect(galleryBoxes[1].width).toBeGreaterThan(galleryBoxes[0].width * 1.8)
    expect(Math.abs(galleryBoxes[0].height - galleryBoxes[1].height)).toBeLessThanOrEqual(1)

    const badgeCenteredDesktop = await page.locator('.editorial-hero').evaluate((hero) => {
      const badge = hero.querySelector('.editorial-identity-badge')?.getBoundingClientRect()
      const map = hero.querySelector('.editorial-map')?.getBoundingClientRect()
      if (!badge || !map) return false
      const badgeCenter = badge.left + badge.width / 2
      const mapCenter = map.left + map.width / 2
      return Math.abs(badgeCenter - mapCenter) <= 4
    })
    expect(badgeCenteredDesktop).toBe(true)

    const letsTalkButton = page.locator('.editorial-header button', { hasText: 'Mari Bicara' })
    await expect(letsTalkButton).toBeDisabled()
    await expect(letsTalkButton).toHaveAttribute('aria-disabled', 'true')
    const letsTalkStyle = await letsTalkButton.evaluate((el) => {
      const style = getComputedStyle(el)
      return { backgroundColor: style.backgroundColor, borderRadius: style.borderRadius }
    })
    expect(letsTalkStyle.backgroundColor).toBe('rgba(0, 0, 0, 0)')
    expect(letsTalkStyle.borderRadius).toBe('0px')
    await expect(page.locator('a[href="mailto:"], a[href="#contact"]')).toHaveCount(0)

    const headerRightOrder = await page.locator('.editorial-header').evaluate((header) => {
      const rightGroup = header.lastElementChild
      if (!rightGroup) return false
      const cta = rightGroup.querySelector('button[aria-disabled="true"]')?.getBoundingClientRect()
      const lang = rightGroup.querySelector('.language-switch')?.getBoundingClientRect()
      const theme = rightGroup
        .querySelector('button[aria-label="Ganti tema"]')
        ?.getBoundingClientRect()
      if (!cta || !lang || !theme) return false
      return cta.right <= lang.left && lang.right <= theme.left
    })
    expect(headerRightOrder).toBe(true)

    await expectNoHorizontalOverflow(page)
    await page.screenshot({
      path: resolve(screenshotRoot, 'empty-desktop-1440-light.png'),
      fullPage: true,
    })

    await page.goto(`${appUrl}/en`)
    await expect(page.locator('.editorial-header button', { hasText: 'Let’s Talk' })).toBeDisabled()

    await page.goto(`${appUrl}/id`)
    await page.setViewportSize({ width: 768, height: 1024 })
    await expectNoHorizontalOverflow(page)
    await expect(page.locator('.editorial-hero .editorial-identity-badge')).toBeVisible()
    await page.screenshot({
      path: resolve(screenshotRoot, 'empty-tablet-768-light.png'),
      fullPage: true,
    })

    await page.setViewportSize({ width: 390, height: 844 })
    await expectNoHorizontalOverflow(page)
    const mobileOrder = await page.locator('.editorial-hero').evaluate((hero) => {
      const badge = hero.querySelector('.editorial-identity-badge')?.getBoundingClientRect()
      const map = hero.querySelector('.editorial-map')?.getBoundingClientRect()
      const title = hero.querySelector('#home-title')?.getBoundingClientRect()
      if (!badge || !map || !title) return false
      const badgeCenter = badge.left + badge.width / 2
      const mapCenter = map.left + map.width / 2
      return (
        badge.bottom <= map.top + 1 &&
        map.bottom <= title.top + 1 &&
        Math.abs(badgeCenter - mapCenter) <= 4
      )
    })
    expect(mobileOrder).toBe(true)
    await page.screenshot({
      path: resolve(screenshotRoot, 'empty-mobile-390-light.png'),
      fullPage: true,
    })

    const menuButton = page.locator('button[aria-controls="public-navigation-id"]')
    await menuButton.click()
    await expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('#public-navigation-id a').first()).toBeFocused()
    await page.screenshot({
      path: resolve(screenshotRoot, 'empty-mobile-390-menu-open.png'),
      fullPage: true,
    })

    await page.keyboard.press('Escape')
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    await expect(menuButton).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('#public-navigation-id a').first()).toBeFocused()
    await menuButton.click()
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    await expect(menuButton).toBeFocused()

    await page.setViewportSize({ width: 320, height: 844 })
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.reload()
    await expect(page.locator('html')).toHaveClass(/dark/)
    await expectNoHorizontalOverflow(page)
    await page.screenshot({
      path: resolve(screenshotRoot, 'empty-mobile-320-dark.png'),
      fullPage: true,
    })
  })
})
