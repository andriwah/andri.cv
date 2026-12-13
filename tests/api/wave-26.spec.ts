import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const appUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'
const screenshotRoot = resolve(process.cwd(), '.tools/state/wave-26-revisi')

const expectNoOverflow = async (page: Page, label: string) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(overflow, `${label} has horizontal overflow`).toBe(false)
}

test('journal empty state uses the editorial shell, copy, and footer', async ({ browser }) => {
  await mkdir(screenshotRoot, { recursive: true })
  for (const locale of ['id', 'en'] as const) {
    for (const theme of ['light', 'dark'] as const) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
      try {
        await context.addInitScript((selectedTheme) => {
          localStorage.setItem('andri-portfolio-theme', selectedTheme)
          document.documentElement.classList.toggle('dark', selectedTheme === 'dark')
        }, theme)
        const page = await context.newPage()
        await page.goto(`${appUrl}/${locale}${locale === 'id' ? '/jurnal' : '/journal'}`, {
          waitUntil: 'networkidle',
        })
        await expect(page.locator('html')).toHaveAttribute('lang', locale)
        const journalMain = page.locator('main#main-content')
        await expect(journalMain).toHaveClass(/pb-24/)
        await expect(page.getByTestId('journal-kicker')).toHaveText(
          locale === 'id' ? 'Catatan' : 'Notes',
        )
        await expect(page.getByTestId('journal-count')).toHaveText('00')
        const journalHeading = page.getByRole('heading', { level: 1 })
        await expect(journalHeading).toHaveText(locale === 'id' ? 'Jurnal' : 'Journal')
        await expect(journalHeading).toHaveClass(/max-w-\[12ch\]/)
        await expect(journalHeading).toHaveClass(/text-type-project-index/)
        await expect(journalHeading).toHaveClass(/max-\[720px\]:text-type-project-index-mobile/)
        const journalEmptyHeading = page.getByRole('heading', {
          name: locale === 'id' ? 'Jurnal ini masih kosong.' : 'The journal is still empty.',
        })
        await expect(journalEmptyHeading).toBeVisible()
        await expect(journalEmptyHeading).toHaveClass(/text-type-section-heading/)
        await expect(journalEmptyHeading).toHaveClass(/font-editorial-heavy/)
        await expect(journalEmptyHeading).toHaveClass(/uppercase/)
        const journalEmptyCopy = page.locator('.journal-empty > p')
        await expect(journalEmptyCopy).toHaveClass(/text-type-editorial-body/)
        await expect(journalEmptyCopy).toHaveClass(/leading-editorial-body/)
        await expect(journalEmptyCopy).toHaveClass(/max-w-\[52ch\]/)
        await expect(journalMain).toContainText(
          locale === 'id'
            ? 'Belum ada catatan yang diterbitkan.'
            : 'No notes have been published yet.',
        )
        const homeCta = page.getByRole('link', { name: /Kembali ke beranda|Back home/ })
        await expect(homeCta).toHaveAttribute('href', `/${locale}`)
        await expect(homeCta).toHaveClass(/min-h-11/)
        await expect(homeCta).toHaveClass(/border-y/)
        await expect(homeCta).toHaveClass(/focus-visible:outline-2/)
        await expect(homeCta).toContainText('↗')
        const projectsCta = page.getByRole('link', { name: /Lihat proyek|Browse projects/ })
        await expect(projectsCta).toHaveCount(0)
        await expect(journalEmptyCopy).toHaveCSS('text-align', 'center')
        await expect(page.getByTestId('public-footer')).toBeVisible()
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
          'content',
          'noindex, nofollow',
        )
        for (const width of [1440, 390, 320]) {
          await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
          await expect(journalMain).toHaveCSS('padding-top', width === 1440 ? '48px' : '28px')
          await expectNoOverflow(page, `journal ${locale} ${theme} ${width}`)
          if (width === 1440 || width === 390)
            await page.screenshot({
              path: resolve(screenshotRoot, `journal-empty-${locale}-${theme}-${width}.png`),
            })
        }
      } finally {
        await context.close()
      }
    }
  }
})

test('generic 404 and project not-found use centered editorial states', async ({ browser }) => {
  await mkdir(screenshotRoot, { recursive: true })
  for (const locale of ['id', 'en'] as const) {
    for (const theme of ['light', 'dark'] as const) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
      try {
        await context.addInitScript((selectedTheme) => {
          localStorage.setItem('andri-portfolio-theme', selectedTheme)
          document.documentElement.classList.toggle('dark', selectedTheme === 'dark')
        }, theme)
        const page = await context.newPage()
        const missingPath = `${appUrl}/${locale}/missing-${randomUUID()}`
        const response = await page.goto(missingPath, { waitUntil: 'networkidle' })
        expect(response?.status()).toBe(404)
        await expect(page.locator('html')).toHaveAttribute('lang', locale)
        await expect(page.locator('div > main, body > main')).toHaveCount(1)
        await expect(page.locator('main')).toHaveCount(1)
        await expect(page.locator('body')).toContainText('404')
        await expect(
          page.getByRole('heading', {
            name: locale === 'id' ? 'Halaman ini tidak ada.' : "This page doesn't exist.",
          }),
        ).toBeVisible()
        await expect(page.locator('body')).toContainText(
          locale === 'id' ? 'Tautannya mungkin sudah berubah' : 'The link may have changed',
        )
        await expect(
          page.getByRole('link', { name: /Kembali ke beranda|Back home/ }),
        ).toHaveAttribute('href', `/${locale}`)
        await expect(page.getByRole('link', { name: /Lihat proyek|Browse projects/ })).toHaveCount(
          0,
        )
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
          'content',
          'noindex, nofollow',
        )
        for (const width of [1440, 390, 320]) {
          await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
          await expectNoOverflow(page, `404 ${locale} ${theme} ${width}`)
          if (width === 1440 || width === 390)
            await page.screenshot({
              path: resolve(screenshotRoot, `not-found-${locale}-${theme}-${width}.png`),
            })
        }

        const projectMissing = await page.goto(
          `${appUrl}/${locale}/projects/missing-${randomUUID()}`,
          { waitUntil: 'networkidle' },
        )
        expect(projectMissing?.status()).toBe(404)
        await expect(page.locator('main a')).toHaveCount(1)
        await expect(
          page.getByRole('heading', {
            name: locale === 'id' ? 'Halaman ini tidak ada.' : "This page doesn't exist.",
          }),
        ).toBeVisible()
        await expect(page.locator('main')).toHaveCount(1)
        await expect(page.getByTestId('public-footer')).toBeVisible()
      } finally {
        await context.close()
      }
    }
  }
})
