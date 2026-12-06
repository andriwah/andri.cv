import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import sharp from 'sharp'

import { emptyProfileDraft } from '../../src/modules/profile/schemas'
import { testOwner } from '../fixtures/auth-accounts'
import { withPreservedProfileState } from '../fixtures/profile-state'

const appUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3100'
const screenshotRoot = resolve('.tools/state/wave-12')

const expectNoHorizontalOverflow = async (page: Page) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
}

const imageBytes = {
  first: await sharp({
    create: { width: 80, height: 60, channels: 3, background: { r: 62, g: 94, b: 111 } },
  })
    .png()
    .toBuffer(),
  second: await sharp({
    create: { width: 80, height: 60, channels: 3, background: { r: 163, g: 117, b: 76 } },
  })
    .png()
    .toBuffer(),
}

const readMediaId = (value: unknown) => {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('id' in value) ||
    typeof value.id !== 'string' ||
    !/^[0-9a-f-]{36}$/i.test(value.id)
  )
    throw new Error('Wave 12 media upload did not return a valid ID.')
  return value.id
}

test('Wave 12 removes /about route, simplifies nav to 3 routes, and renders 2-column About section with Lorem ipsum fallback', async ({
  page,
  request,
}) => {
  mkdirSync(screenshotRoot, { recursive: true })
  const idAbout = await request.get(`${appUrl}/id/about`)
  const enAbout = await request.get(`${appUrl}/en/about`)
  expect(idAbout.status()).toBe(404)
  expect(enAbout.status()).toBe(404)

  const sitemap = await (await request.get(`${appUrl}/sitemap.xml`)).text()
  expect(sitemap).not.toContain('/id/about')
  expect(sitemap).not.toContain('/en/about')

  const owner = page.request
  await owner.post(`${appUrl}/api/auth/sign-in/email`, {
    data: { email: testOwner.email, password: testOwner.password },
  })

  await withPreservedProfileState(async () => {
    await owner.post(`${appUrl}/api/admin/profile/unpublish`)

    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto(`${appUrl}/id`)

    const navLinks = page.locator('.public-navigation-menu > a')
    await expect(navLinks).toHaveCount(3)
    await expect(navLinks.nth(0)).toHaveAttribute('href', '/id')
    await expect(navLinks.nth(1)).toHaveAttribute('href', '/id/projects')
    await expect(navLinks.nth(2)).toHaveAttribute('href', '/id/jurnal')

    await expect(page.locator('#about-title')).toHaveText('Tentang Andri')
    await expect(page.locator('.editorial-about-copy > p')).toHaveCount(4)
    await expect(page.locator('.editorial-about-copy .editorial-lead')).toContainText(
      'Lorem ipsum dolor sit amet',
    )
    await expect(page.locator('#about')).not.toContainText('Profil lengkap belum diterbitkan.')

    const aboutLayout = await page.locator('#about').evaluate((section) => {
      const leftCol = section.firstElementChild?.getBoundingClientRect()
      const copy = section.querySelector('.editorial-about-copy')?.getBoundingClientRect()
      if (!leftCol || !copy) return null
      return {
        titleLeft: leftCol.left,
        copyLeft: copy.left,
        topDiff: Math.abs(leftCol.top - copy.top),
      }
    })
    expect(aboutLayout).not.toBeNull()
    expect(aboutLayout!.titleLeft).toBeLessThan(aboutLayout!.copyLeft)
    expect(aboutLayout!.topDiff).toBeLessThanOrEqual(4)

    await expect(page.locator('#about')).toContainText('01')
    await expect(page.locator('#work')).toContainText('02')
    await expect(page.locator('#work [data-testid="home-projects-cta"]')).toHaveAttribute(
      'href',
      '/id/projects',
    )

    const sectionOrderAndBorders = await page.evaluate(() => {
      const about = document.querySelector('#about')
      const work = document.querySelector('#work')
      const aboutTitle = document.querySelector('#about-title')
      const aboutCopy = document.querySelector('.editorial-about-copy')
      if (!about || !work || !aboutTitle || !aboutCopy) return null
      const aboutStyle = getComputedStyle(about)
      const workStyle = getComputedStyle(work)
      const aboutTitleStyle = getComputedStyle(aboutTitle)
      const aboutBox = about.getBoundingClientRect()
      const titleBox = aboutTitle.getBoundingClientRect()
      const copyBox = aboutCopy.getBoundingClientRect()
      return {
        aboutAboveWork: aboutBox.bottom <= work.getBoundingClientRect().top + 1,
        aboutTitleWeight: Number.parseFloat(aboutTitleStyle.fontWeight),
        aboutTitleSize: Number.parseFloat(aboutTitleStyle.fontSize),
        copyGapOk: copyBox.left >= titleBox.right + 40,
        copyRightAligned: Math.abs(aboutBox.right - copyBox.right) <= 24,
        aboutBorders: [aboutStyle.borderTopWidth, aboutStyle.borderBottomWidth],
        workBorders: [workStyle.borderTopWidth, workStyle.borderBottomWidth],
      }
    })
    expect(sectionOrderAndBorders).not.toBeNull()
    expect(sectionOrderAndBorders!.aboutAboveWork).toBe(true)
    expect(sectionOrderAndBorders!.aboutTitleWeight).toBeGreaterThanOrEqual(700)
    expect(sectionOrderAndBorders!.aboutTitleSize).toBeGreaterThanOrEqual(64)
    expect(sectionOrderAndBorders!.copyGapOk).toBe(true)
    expect(sectionOrderAndBorders!.copyRightAligned).toBe(true)
    expect(sectionOrderAndBorders!.aboutBorders).toEqual(['0px', '0px'])
    expect(sectionOrderAndBorders!.workBorders).toEqual(['0px', '0px'])

    await expectNoHorizontalOverflow(page)
    await page.screenshot({
      path: resolve(screenshotRoot, 'about-desktop-1440.png'),
      fullPage: true,
    })

    await page.setViewportSize({ width: 390, height: 844 })
    await expectNoHorizontalOverflow(page)
    await page.screenshot({
      path: resolve(screenshotRoot, 'about-mobile-390.png'),
      fullPage: true,
    })
  })
})

test('Wave 12 home grid uses optimized fallbacks, published CMS media, target dimensions, and no overflow', async ({
  page,
}) => {
  test.setTimeout(90_000)
  mkdirSync(screenshotRoot, { recursive: true })
  const owner = page.request
  const uploadedMediaIds: string[] = []
  const login = await owner.post(`${appUrl}/api/auth/sign-in/email`, {
    data: { email: testOwner.email, password: testOwner.password },
    headers: { origin: appUrl },
  })
  expect(login.status(), await login.text()).toBe(200)

  try {
    await withPreservedProfileState(async ({ clearPublication }) => {
      await clearPublication()
      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.goto(`${appUrl}/id`)

      const imageGrid = page.locator('.editorial-home-images')
      const images = imageGrid.locator('img')
      await expect(images).toHaveCount(2)
      await expect(images.nth(0)).toHaveAttribute('src', '/dummy-image-grid-4.webp')
      await expect(images.nth(1)).toHaveAttribute('src', '/dummy-image-grid-8.webp')
      for (const image of await images.all()) {
        await expect(image).toHaveAttribute('alt', '')
        await expect(image).toHaveAttribute('aria-hidden', 'true')
      }
      await expect
        .poll(() =>
          images.evaluateAll(
            (items) =>
              items.filter(
                (item) =>
                  item instanceof HTMLImageElement && item.complete && item.naturalWidth > 0,
              ).length,
          ),
        )
        .toBe(2)

      const getGridLayout = () =>
        imageGrid.evaluate((grid) => {
          const children = Array.from(grid.querySelectorAll('img'))
          const imageLayout = children.map((image) => {
            const style = getComputedStyle(image)
            const { x, y, width, height } = image.getBoundingClientRect()
            return {
              x,
              y,
              width,
              height,
              gridColumnStart: style.gridColumnStart,
              gridColumnEnd: style.gridColumnEnd,
            }
          })
          const style = getComputedStyle(grid)
          return {
            gridColumns: style.gridTemplateColumns.split(' ').length,
            columnGap: style.columnGap,
            rowGap: style.rowGap,
            imageLayout,
          }
        })

      const assertDesktopLayout = async (width: number) => {
        await page.setViewportSize({ width, height: 1000 })
        await expectNoHorizontalOverflow(page)
        const layout = await getGridLayout()
        const [firstImage, secondImage] = layout.imageLayout
        const expectedHeight = Math.max(224, Math.min(352, width * 0.24))
        expect(layout.gridColumns).toBe(12)
        expect(layout.columnGap).toBe('16px')
        expect(firstImage.gridColumnEnd).toBe('span 4')
        expect(secondImage.gridColumnEnd).toBe('span 8')
        expect(firstImage.height).toBeCloseTo(expectedHeight, 0)
        expect(secondImage.height).toBeCloseTo(expectedHeight, 0)
        expect(secondImage.x - firstImage.x - firstImage.width).toBeCloseTo(16, 0)
      }

      const setTheme = async (theme: 'light' | 'dark') => {
        const isDark = await page
          .locator('html')
          .evaluate((element) => element.classList.contains('dark'))
        if (isDark === (theme === 'dark')) return
        await page.getByRole('button', { name: 'Ganti tema' }).click()
        if (theme === 'dark') await expect(page.locator('html')).toHaveClass(/dark/)
        else await expect(page.locator('html')).not.toHaveClass(/dark/)
      }

      for (const theme of ['light', 'dark'] as const) {
        await page.setViewportSize({ width: 1440, height: 1000 })
        await setTheme(theme)
        for (const width of [1440, 768]) {
          await assertDesktopLayout(width)
          await imageGrid.screenshot({
            path: resolve(screenshotRoot, `grid-${width}-${theme}.png`),
          })
        }

        await page.setViewportSize({ width: 390, height: 844 })
        await expectNoHorizontalOverflow(page)
        const mobileLayout = await getGridLayout()
        const [firstImage, secondImage] = mobileLayout.imageLayout
        expect(mobileLayout.gridColumns).toBe(1)
        expect(mobileLayout.rowGap).toBe('12px')
        expect(mobileLayout.columnGap).toBe('12px')
        expect(firstImage.gridColumnEnd).toBe('span 1')
        expect(secondImage.gridColumnEnd).toBe('span 1')
        expect(firstImage.width / firstImage.height).toBeCloseTo(4 / 3, 1)
        expect(secondImage.y).toBeCloseTo(firstImage.y + firstImage.height + 12, 0)
        await imageGrid.screenshot({ path: resolve(screenshotRoot, `grid-390-${theme}.png`) })
      }

      const firstImageUpload = await owner.post(`${appUrl}/api/admin/media`, {
        multipart: {
          kind: 'home_image',
          file: { name: 'wave-12-home-first.png', mimeType: 'image/png', buffer: imageBytes.first },
        },
      })
      expect(firstImageUpload.status(), await firstImageUpload.text()).toBe(201)
      const firstImageId = readMediaId(await firstImageUpload.json())
      uploadedMediaIds.push(firstImageId)
      const secondImageUpload = await owner.post(`${appUrl}/api/admin/media`, {
        multipart: {
          kind: 'home_image',
          file: {
            name: 'wave-12-home-second.png',
            mimeType: 'image/png',
            buffer: imageBytes.second,
          },
        },
      })
      expect(secondImageUpload.status(), await secondImageUpload.text()).toBe(201)
      const secondImageId = readMediaId(await secondImageUpload.json())
      uploadedMediaIds.push(secondImageId)

      const profile = {
        ...emptyProfileDraft(),
        name: 'Synthetic Wave 12 Profile',
        location: 'Synthetic Test Region',
        headline: { id: 'Headline pengujian Wave 12', en: 'Wave 12 test headline' },
        intro: { id: 'Intro pengujian Wave 12', en: 'Wave 12 test introduction' },
        employer: 'Synthetic Wave 12 Studio',
        role: { id: 'Peran pengujian', en: 'Synthetic test role' },
        companyPeriod: { id: '2020–sekarang', en: '2020–present' },
        fullStackSince: '2020',
        contribution: { id: 'Kontribusi pengujian', en: 'Synthetic test contribution' },
        education: [
          {
            institution: 'Synthetic Test Institute',
            program: { id: 'Program pengujian', en: 'Synthetic test program' },
            period: { id: '2016–2020', en: '2016–2020' },
          },
        ],
        stack: ['Synthetic UI'],
        homeImageOneAlt: { id: 'Foto CMS pertama Wave 12', en: 'Wave 12 first CMS image' },
        homeImageTwoAlt: { id: 'Foto CMS kedua Wave 12', en: 'Wave 12 second CMS image' },
        cvMediaId: null,
        logoLightMediaId: null,
        logoDarkMediaId: null,
        homeImageOneMediaId: firstImageId,
        homeImageTwoMediaId: secondImageId,
      }
      const saveDraft = await owner.put(`${appUrl}/api/admin/profile`, { data: profile })
      expect(saveDraft.status(), await saveDraft.text()).toBe(200)
      await page.goto(`${appUrl}/id`)
      await expect(images.nth(0)).toHaveAttribute('src', '/dummy-image-grid-4.webp')
      await expect(images.nth(1)).toHaveAttribute('src', '/dummy-image-grid-8.webp')

      const publish = await owner.post(`${appUrl}/api/admin/profile/publish`)
      expect(publish.status(), await publish.text()).toBe(200)
      await page.goto(`${appUrl}/id`)
      await expect(images.nth(0)).toHaveAttribute('src', `/api/media/${firstImageId}`)
      await expect(images.nth(1)).toHaveAttribute('src', `/api/media/${secondImageId}`)
      await expect(images.nth(0)).toHaveAttribute('alt', profile.homeImageOneAlt.id)
      await expect(images.nth(1)).toHaveAttribute('alt', profile.homeImageTwoAlt.id)
      await expect
        .poll(() =>
          images.evaluateAll(
            (items) =>
              items.filter(
                (item) =>
                  item instanceof HTMLImageElement && item.complete && item.naturalWidth > 0,
              ).length,
          ),
        )
        .toBe(2)
      await expectNoHorizontalOverflow(page)

      await page.goto(`${appUrl}/en`)
      await expect(images.nth(0)).toHaveAttribute('src', `/api/media/${firstImageId}`)
      await expect(images.nth(1)).toHaveAttribute('src', `/api/media/${secondImageId}`)
      await expect(images.nth(0)).toHaveAttribute('alt', profile.homeImageOneAlt.en)
      await expect(images.nth(1)).toHaveAttribute('alt', profile.homeImageTwoAlt.en)
      await expectNoHorizontalOverflow(page)
    })
  } finally {
    for (const id of uploadedMediaIds) {
      const deletion = await owner.delete(`${appUrl}/api/admin/media/${id}`)
      expect(deletion.status(), await deletion.text()).toBe(200)
    }
  }
})
