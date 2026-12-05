import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import sharp from 'sharp'
import { expect, test } from '@playwright/test'
import type { APIRequestContext, Page } from '@playwright/test'

import { emptyProfileDraft, profileDraftSchema } from '../../src/modules/profile/schemas'
import { testOwner } from '../fixtures/auth-accounts'
import { withPreservedProfileState } from '../fixtures/profile-state'

const appUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'
const screenshotRoot = resolve('.tools/state/wave-10')
const imageBytes = {
  lightLogo: await sharp({
    create: { width: 128, height: 48, channels: 3, background: { r: 248, g: 245, b: 234 } },
  })
    .png()
    .toBuffer(),
  darkLogo: await sharp({
    create: { width: 128, height: 48, channels: 3, background: { r: 26, g: 26, b: 24 } },
  })
    .png()
    .toBuffer(),
  firstHome: await sharp({
    create: { width: 640, height: 480, channels: 3, background: { r: 63, g: 92, b: 103 } },
  })
    .png()
    .toBuffer(),
  secondHome: await sharp({
    create: { width: 640, height: 480, channels: 3, background: { r: 151, g: 104, b: 70 } },
  })
    .png()
    .toBuffer(),
  replacementHome: await sharp({
    create: { width: 640, height: 480, channels: 3, background: { r: 83, g: 108, b: 76 } },
  })
    .png()
    .toBuffer(),
}

const loginOwner = async (context: APIRequestContext) =>
  context.post('/api/auth/sign-in/email', {
    data: { email: testOwner.email, password: testOwner.password },
    headers: { origin: appUrl },
  })

const upload = async (
  context: APIRequestContext,
  kind: 'logo_image' | 'home_image',
  name: string,
  buffer: Buffer,
) =>
  context.post('/api/admin/media', {
    multipart: { kind, file: { name, mimeType: 'image/png', buffer } },
  })

const readId = (value: unknown) => {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('id' in value) ||
    typeof value.id !== 'string' ||
    !/^[0-9a-f-]{36}$/i.test(value.id)
  )
    throw new Error('Wave 10 media response did not contain a valid ID.')
  return value.id
}

const syntheticProfile = () => {
  const profile = emptyProfileDraft()
  profile.name = 'Synthetic Wave 10 Owner'
  profile.homeDisplayTitle = { id: 'Judul editorial uji', en: 'Synthetic editorial headline' }
  profile.publicIdentity = { id: 'Identitas publik uji', en: 'Synthetic public identity' }
  profile.publicCountry = { id: 'Wilayah uji', en: 'Synthetic test region' }
  profile.countryFlagCode = 'ID'
  profile.logoMode = 'image'
  profile.logoText = 'Synthetic CMS brand'
  profile.homeImageOneAlt = { id: 'Pemandangan uji pertama', en: 'Synthetic scene one' }
  profile.homeImageTwoAlt = { id: 'Pemandangan uji kedua', en: 'Synthetic scene two' }
  profile.location = 'Test Region'
  profile.headline = { id: 'Profil uji editorial.', en: 'Editorial test profile.' }
  profile.intro = {
    id: 'Teks profil sintetis untuk pengujian.',
    en: 'Synthetic profile test copy.',
  }
  profile.employer = 'Synthetic Example Studio'
  profile.role = { id: 'Peran contoh', en: 'Example role' }
  profile.companyPeriod = { id: '2024–sekarang', en: '2024–present' }
  profile.fullStackSince = '2024'
  profile.contribution = { id: 'Kontribusi sintetis.', en: 'Synthetic contribution.' }
  profile.education = [
    {
      institution: 'Synthetic Test Institute',
      program: { id: 'Program Uji', en: 'Test Program' },
      period: { id: '2020', en: '2020' },
    },
  ]
  profile.stack = ['SyntheticTS']
  profile.contact.email = 'wave10-test@example.invalid'
  return profile
}

const expectNoHorizontalOverflow = async (page: Page) => {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1)
}

const readElementPosition = async (page: Page, selector: string) =>
  page.locator(selector).evaluate((element) => {
    const { x, y, bottom } = element.getBoundingClientRect()
    return { x, y, bottom }
  })

test('Wave 10 profile defaults keep legacy JSON readable', () => {
  const legacyProfile = Object.fromEntries(
    Object.entries(syntheticProfile()).filter(
      ([key]) => !['publicIdentity', 'publicCountry', 'countryFlagCode'].includes(key),
    ),
  )
  expect(profileDraftSchema.parse(legacyProfile)).toMatchObject({
    publicIdentity: { id: 'Software Engineer', en: 'Software Engineer' },
    publicCountry: { id: 'Indonesia', en: 'Indonesia' },
    countryFlagCode: 'ID',
  })
})

test('Wave 10 profile media remains private until an atomic publication and becomes private again on unpublish', async ({
  page,
  playwright,
  request,
}) => {
  const owner = await playwright.request.newContext({ baseURL: appUrl })
  const uploadedMediaIds: string[] = []
  const browserErrors: string[] = []
  page.on('pageerror', (error) => browserErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') browserErrors.push(message.text())
  })

  try {
    expect((await loginOwner(owner)).status()).toBe(200)
    await withPreservedProfileState(async ({ clearPublication }) => {
      await clearPublication()
      const lightLogoResponse = await upload(
        owner,
        'logo_image',
        'synthetic-light-logo.png',
        imageBytes.lightLogo,
      )
      expect(lightLogoResponse.status(), await lightLogoResponse.text()).toBe(201)
      const logoLightId = readId(await lightLogoResponse.json())
      const darkLogoResponse = await upload(
        owner,
        'logo_image',
        'synthetic-dark-logo.png',
        imageBytes.darkLogo,
      )
      expect(darkLogoResponse.status(), await darkLogoResponse.text()).toBe(201)
      const logoDarkId = readId(await darkLogoResponse.json())
      const homeOneResponse = await upload(
        owner,
        'home_image',
        'synthetic-home-one.png',
        imageBytes.firstHome,
      )
      expect(homeOneResponse.status(), await homeOneResponse.text()).toBe(201)
      const homeOneId = readId(await homeOneResponse.json())
      const homeTwoResponse = await upload(
        owner,
        'home_image',
        'synthetic-home-two.png',
        imageBytes.secondHome,
      )
      expect(homeTwoResponse.status(), await homeTwoResponse.text()).toBe(201)
      const homeTwoId = readId(await homeTwoResponse.json())
      uploadedMediaIds.push(logoLightId, logoDarkId, homeOneId, homeTwoId)
      const draft = {
        ...syntheticProfile(),
        logoLightMediaId: logoLightId,
        logoDarkMediaId: logoDarkId,
        homeImageOneMediaId: homeOneId,
        homeImageTwoMediaId: homeTwoId,
      }
      const draftSave = await owner.put('/api/admin/profile', { data: draft })
      expect(draftSave.status(), await draftSave.text()).toBe(200)
      const privatePreview = await owner.get('/api/admin/profile/preview')
      expect(privatePreview.status()).toBe(200)
      expect(await privatePreview.json()).toMatchObject({
        homeDisplayTitle: draft.homeDisplayTitle,
        publicIdentity: draft.publicIdentity,
        publicCountry: draft.publicCountry,
        countryFlagCode: draft.countryFlagCode,
        logoLightMediaId: logoLightId,
        homeImageOneMediaId: homeOneId,
        homeImageTwoMediaId: homeTwoId,
      })
      expect(await privatePreview.text()).toContain(draft.location)
      expect((await owner.get(`/api/admin/media/${homeOneId}`)).status()).toBe(200)
      await page.goto(`${appUrl}/login`)
      await page.getByLabel(/Email/).fill(testOwner.email)
      await page.getByLabel(/Password|Kata sandi/).fill(testOwner.password)
      await page.getByRole('button', { name: /Sign in|Masuk/ }).click()
      await expect(page).toHaveURL(`${appUrl}/admin`)
      await page.emulateMedia({ colorScheme: 'light' })
      await page.goto(`${appUrl}/admin/profile/preview`)
      const previewImages = page.locator('.editorial-home-images img')
      await expect(previewImages).toHaveCount(2)
      await expect(previewImages.nth(0)).toHaveAttribute('src', `/api/admin/media/${homeOneId}`)
      await expect(page.locator('.editorial-wordmark img').first()).toHaveAttribute(
        'src',
        `/api/admin/media/${logoLightId}`,
      )
      const darkLogo = page.locator('.editorial-wordmark .editorial-logo-dark')
      await expect(darkLogo).toHaveCSS('display', 'none')
      await page.emulateMedia({ colorScheme: 'dark' })
      await expect(darkLogo).toBeVisible()
      await expect(page.locator('.editorial-logo-light')).toHaveCSS('display', 'none')
      await page.emulateMedia({ colorScheme: 'light' })
      await expect(darkLogo).toHaveCSS('display', 'none')
      for (const id of uploadedMediaIds)
        expect((await request.get(`${appUrl}/api/media/${id}`)).status()).toBe(404)
      const beforePublish = await request.get(`${appUrl}/id`)
      expect(await beforePublish.text()).not.toContain(draft.homeDisplayTitle.id)
      expect(await beforePublish.text()).not.toContain(homeOneId)

      const publish = await owner.post('/api/admin/profile/publish')
      expect(publish.status(), await publish.text()).toBe(200)
      for (const [locale, title, altOne, altTwo] of [
        ['id', draft.homeDisplayTitle.id, draft.homeImageOneAlt.id, draft.homeImageTwoAlt.id],
        ['en', draft.homeDisplayTitle.en, draft.homeImageOneAlt.en, draft.homeImageTwoAlt.en],
      ] as const) {
        const publicPage = await request.get(`${appUrl}/${locale}`)
        expect(publicPage.status()).toBe(200)
        const html = await publicPage.text()
        expect(html).toContain(title)
        expect(html).toContain(draft.publicIdentity[locale])
        expect(html).toContain(draft.publicCountry[locale])
        expect(html).toContain('🇮🇩')
        expect(html).toContain(`/api/media/${homeOneId}`)
        expect(html).toContain(`/api/media/${homeTwoId}`)
        expect(html).toContain(altOne)
        expect(html).toContain(altTwo)
        expect(html).toContain('/indonesia-map.svg')
        expect(html).toContain(`mailto:${draft.contact.email}`)
        expect(html).not.toContain('Synthetic CMS brand</span>')
      }
      for (const id of uploadedMediaIds)
        expect((await request.get(`${appUrl}/api/media/${id}`)).status()).toBe(200)
      expect((await owner.delete(`/api/admin/media/${homeOneId}`)).status()).toBe(409)

      const replacementHomeResponse = await upload(
        owner,
        'home_image',
        'synthetic-home-replacement.png',
        imageBytes.replacementHome,
      )
      expect(replacementHomeResponse.status(), await replacementHomeResponse.text()).toBe(201)
      const replacementHomeId = readId(await replacementHomeResponse.json())
      uploadedMediaIds.push(replacementHomeId)
      const replacementDraft = {
        ...draft,
        homeDisplayTitle: { id: 'Judul draft privat berikutnya', en: 'Next private draft title' },
        publicIdentity: { id: 'Identitas pengganti', en: 'Replacement public identity' },
        publicCountry: { id: 'Negara uji lain', en: 'Different test country' },
        countryFlagCode: 'SG',
        homeImageTwoMediaId: replacementHomeId,
      }
      expect((await owner.put('/api/admin/profile', { data: replacementDraft })).status()).toBe(200)
      const unchangedPublication = await request.get(`${appUrl}/id`)
      expect(await unchangedPublication.text()).toContain(draft.homeDisplayTitle.id)
      expect(await unchangedPublication.text()).not.toContain(replacementDraft.homeDisplayTitle.id)
      expect(await unchangedPublication.text()).toContain(draft.publicIdentity.id)
      expect(await unchangedPublication.text()).not.toContain(replacementDraft.publicIdentity.id)
      expect((await request.get(`${appUrl}/api/media/${homeTwoId}`)).status()).toBe(200)
      expect((await request.get(`${appUrl}/api/media/${replacementHomeId}`)).status()).toBe(404)
      expect((await owner.get(`/api/admin/media/${replacementHomeId}`)).status()).toBe(200)

      expect((await owner.post('/api/admin/profile/publish')).status()).toBe(200)
      const republished = await request.get(`${appUrl}/en`)
      expect(await republished.text()).toContain(replacementDraft.homeDisplayTitle.en)
      expect(await republished.text()).toContain(replacementDraft.publicIdentity.en)
      expect(await republished.text()).toContain(replacementDraft.publicCountry.en)
      expect(await republished.text()).toContain('🇸🇬')
      expect(await republished.text()).not.toContain(draft.homeDisplayTitle.en)
      expect(await republished.text()).not.toContain(draft.publicIdentity.en)
      expect((await request.get(`${appUrl}/api/media/${homeTwoId}`)).status()).toBe(404)
      expect((await request.get(`${appUrl}/api/media/${replacementHomeId}`)).status()).toBe(200)

      const textLogoDraft = {
        ...replacementDraft,
        logoMode: 'text' as const,
      }
      expect((await owner.put('/api/admin/profile', { data: textLogoDraft })).status()).toBe(200)
      expect((await owner.post('/api/admin/profile/publish')).status()).toBe(200)
      const publicTextLogo = await request.get(`${appUrl}/id`)
      expect(await publicTextLogo.text()).toContain('Synthetic CMS brand')
      expect((await request.get(`${appUrl}/api/media/${logoLightId}`)).status()).toBe(404)
      await page.goto(`${appUrl}/id`)
      await expect(page.locator('.editorial-wordmark')).toHaveText('Synthetic CMS brand')
      await expect(page.locator('.editorial-wordmark img')).toHaveCount(0)

      const missingPrimaryLogo = {
        ...textLogoDraft,
        logoMode: 'image' as const,
        logoLightMediaId: null,
      }
      expect((await owner.put('/api/admin/profile', { data: missingPrimaryLogo })).status()).toBe(
        200,
      )
      expect((await owner.post('/api/admin/profile/publish')).status()).toBe(200)
      expect((await request.get(`${appUrl}/api/media/${logoDarkId}`)).status()).toBe(404)
      await page.goto(`${appUrl}/id`)
      await expect(page.locator('.editorial-wordmark')).toHaveText('Synthetic CMS brand')
      await expect(page.locator('.editorial-wordmark img')).toHaveCount(0)

      const unpublish = await owner.post('/api/admin/profile/unpublish')
      expect(unpublish.status(), await unpublish.text()).toBe(200)
      for (const id of [logoLightId, logoDarkId, homeOneId, replacementHomeId])
        expect((await request.get(`${appUrl}/api/media/${id}`)).status()).toBe(404)
      const afterUnpublish = await request.get(`${appUrl}/en`)
      expect(await afterUnpublish.text()).not.toContain(replacementDraft.homeDisplayTitle.en)
      expect((await owner.get('/api/admin/profile')).status()).toBe(200)
      expect((await owner.get(`/api/admin/media/${replacementHomeId}`)).status()).toBe(200)
      const clearedDraft = {
        ...textLogoDraft,
        logoLightMediaId: null,
        logoDarkMediaId: null,
        homeImageOneMediaId: null,
        homeImageTwoMediaId: null,
      }
      expect((await owner.put('/api/admin/profile', { data: clearedDraft })).status()).toBe(200)
    })

    for (const id of uploadedMediaIds) {
      const deletion = await owner.delete(`/api/admin/media/${id}`)
      expect(deletion.status(), await deletion.text()).toBe(200)
    }
    expect(browserErrors).toEqual([])
  } finally {
    for (const id of uploadedMediaIds)
      await owner.delete(`/api/admin/media/${id}`).catch(() => undefined)
    await owner.dispose()
  }
})

test('Wave 10 responsive navigation, Journal, theme persistence, and public media render in both languages', async ({
  page,
}) => {
  test.setTimeout(60_000)
  const owner = page.request
  const browserErrors: string[] = []
  page.on('pageerror', (error) => browserErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') browserErrors.push(message.text())
  })
  await mkdir(screenshotRoot, { recursive: true })

  await withPreservedProfileState(async ({ clearPublication }) => {
    await clearPublication()
    await page.goto(`${appUrl}/login`)
    await page.getByLabel(/Email/).fill(testOwner.email)
    await page.getByLabel(/Password|Kata sandi/).fill(testOwner.password)
    await page.getByRole('button', { name: /Sign in|Masuk/ }).click()
    await expect(page).toHaveURL(`${appUrl}/admin`)
    const logoResponse = await upload(
      owner,
      'logo_image',
      'synthetic-nav-logo.png',
      imageBytes.lightLogo,
    )
    expect(logoResponse.status()).toBe(201)
    const logoLightId = readId(await logoResponse.json())
    const homeOneResponse = await upload(
      owner,
      'home_image',
      'synthetic-nav-home-one.png',
      imageBytes.firstHome,
    )
    expect(homeOneResponse.status()).toBe(201)
    const homeOneId = readId(await homeOneResponse.json())
    const homeTwoResponse = await upload(
      owner,
      'home_image',
      'synthetic-nav-home-two.png',
      imageBytes.secondHome,
    )
    expect(homeTwoResponse.status()).toBe(201)
    const homeTwoId = readId(await homeTwoResponse.json())
    const profile = {
      ...syntheticProfile(),
      logoLightMediaId: logoLightId,
      logoDarkMediaId: null,
      homeImageOneMediaId: homeOneId,
      homeImageTwoMediaId: homeTwoId,
    }
    try {
      expect((await owner.put('/api/admin/profile', { data: profile })).status()).toBe(200)
      expect((await owner.post('/api/admin/profile/publish')).status()).toBe(200)
      await page.emulateMedia({ colorScheme: 'dark' })
      await page.setViewportSize({ width: 1440, height: 1000 })
      const journalId = await page.goto(`${appUrl}/id/jurnal`)
      expect(journalId?.status()).toBe(200)
      await expect(page.getByRole('heading', { name: 'Jurnal', level: 1 })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Catatan akan hadir di sini.' })).toBeVisible()
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, nofollow',
      )
      await expect(page.locator('meta[name="robots"]')).toHaveCount(1)
      expect(await (await page.request.get(`${appUrl}/sitemap.xml`)).text()).not.toContain('jurnal')
      await expect(page.locator('html')).toHaveClass(/dark/)
      await expect(page.locator('.public-navigation-menu')).toContainText('Tentang')
      await expect(page.locator('.public-navigation-menu > a[href="/id/jurnal"]')).toHaveAttribute(
        'aria-current',
        'page',
      )
      await expect(page.locator('.public-navigation-menu > a[href="/id"]')).toHaveCount(1)
      await expect(page.locator('.public-navigation-menu > a[href="/id/projects"]')).toHaveCount(1)
      await expect(page.getByRole('link', { name: 'Mari Bicara' })).toHaveAttribute(
        'href',
        `mailto:${profile.contact.email}`,
      )
      await expect(page.locator('.editorial-wordmark')).toContainText(profile.logoText)
      await expect(page.locator('.editorial-wordmark img')).toHaveCSS('display', 'none')
      await expect(page.locator('.editorial-wordmark span')).toBeVisible()
      const themeToggle = page.getByRole('button', { name: 'Ganti tema' })
      await expect(themeToggle).toHaveAttribute('aria-pressed', 'true')
      await themeToggle.click()
      await expect(themeToggle).toHaveAttribute('aria-pressed', 'false')
      await expect(page.locator('html')).not.toHaveClass(/dark/)
      await page.evaluate(() => window.localStorage.setItem('andri-portfolio-theme', 'dark'))
      await page.goto(`${appUrl}/en/journal`)
      await expect(page.getByRole('heading', { name: 'Journal', level: 1 })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Notes will appear here.' })).toBeVisible()
      await expect(page.locator('html')).toHaveClass(/dark/)
      await expect(page.locator('.public-navigation-menu > a[href="/en/journal"]')).toHaveAttribute(
        'aria-current',
        'page',
      )
      await expect(page.getByRole('link', { name: 'Let’s Talk' })).toHaveAttribute(
        'href',
        `mailto:${profile.contact.email}`,
      )

      const englishThemeToggle = page.getByRole('button', { name: 'Toggle theme' })
      await expect(englishThemeToggle).toHaveAttribute('aria-pressed', 'true')
      await englishThemeToggle.focus()
      await page.keyboard.press('Space')
      await expect(englishThemeToggle).toHaveAttribute('aria-pressed', 'false')
      await expect(page.locator('html')).not.toHaveClass(/dark/)

      await page.setViewportSize({ width: 768, height: 1024 })
      const menuButton = page.locator('button[aria-controls="public-navigation-en"]')
      await expect(menuButton).toBeVisible()
      await menuButton.click()
      await expect(menuButton).toHaveAttribute('aria-expanded', 'true')
      await expect(page.locator('.public-navigation-menu a').first()).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
      await expect(menuButton).toBeFocused()

      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.goto(`${appUrl}/id`)
      await expect(page.getByRole('heading', { name: profile.homeDisplayTitle.id })).toBeVisible()
      const identityBadge = page.locator('.editorial-hero .editorial-identity-badge')
      await expect(identityBadge).toContainText('Identitas publik uji · Wilayah uji')
      await expect(identityBadge.locator('[aria-hidden="true"]')).toHaveText('🇮🇩')
      await expect(page.locator('.editorial-hero')).not.toContainText(profile.location)
      const desktopBadgeBox = await readElementPosition(
        page,
        '.editorial-hero .editorial-identity-badge',
      )
      const desktopMapBox = await readElementPosition(page, '.editorial-hero .editorial-map')
      const desktopTitleBox = await readElementPosition(page, '#home-title')
      expect(desktopBadgeBox.bottom).toBeLessThanOrEqual(desktopMapBox.y)
      expect(desktopMapBox.x).toBeGreaterThan(desktopTitleBox.x)
      const homeImages = page.locator('.editorial-home-images img')
      await expect(homeImages).toHaveCount(2)
      await expect(homeImages.nth(0)).toHaveAttribute('alt', profile.homeImageOneAlt.id)
      await expect(homeImages.nth(1)).toHaveAttribute('alt', profile.homeImageTwoAlt.id)
      await expect(page.locator('.editorial-hero .editorial-map img')).toHaveAttribute(
        'src',
        '/indonesia-map.svg',
      )
      await expect(page.locator('.editorial-wordmark img')).toHaveCount(1)
      await expect(page.locator('.editorial-wordmark img').first()).toHaveAttribute(
        'src',
        `/api/media/${logoLightId}`,
      )
      expect(
        await homeImages.nth(0).evaluate((image) => (image as HTMLImageElement).naturalWidth),
      ).toBeGreaterThan(0)
      const galleryColumnsDesktop = await page
        .locator('.editorial-home-images')
        .evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length)
      expect(galleryColumnsDesktop).toBe(12)
      const heroTitleWrap = await page
        .locator('#home-title')
        .evaluate((element) => getComputedStyle(element).overflowWrap)
      expect(heroTitleWrap).toBe('break-word')
      const editorialWordLineCountDesktop = await page
        .locator('#home-title')
        .evaluate((element) => {
          const textNode = element.firstChild
          if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return 0
          const text = textNode.textContent ?? ''
          const start = text.toLowerCase().indexOf('editorial')
          if (start === -1) return 0
          const range = document.createRange()
          range.setStart(textNode, start)
          range.setEnd(textNode, start + 'editorial'.length)
          return range.getClientRects().length
        })
      expect(editorialWordLineCountDesktop).toBe(1)
      await page.screenshot({
        path: resolve(screenshotRoot, 'home-id-desktop-light.png'),
        fullPage: true,
      })

      for (const width of [390, 320]) {
        await page.setViewportSize({ width, height: 844 })
        await expectNoHorizontalOverflow(page)
        if (width === 390) {
          const editorialWordLineCountMobile = await page
            .locator('#home-title')
            .evaluate((element) => {
              const textNode = element.firstChild
              if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return 0
              const text = textNode.textContent ?? ''
              const start = text.toLowerCase().indexOf('editorial')
              if (start === -1) return 0
              const range = document.createRange()
              range.setStart(textNode, start)
              range.setEnd(textNode, start + 'editorial'.length)
              return range.getClientRects().length
            })
          expect(editorialWordLineCountMobile).toBe(1)
        }
        const galleryColumnsMobile = await page
          .locator('.editorial-home-images')
          .evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length)
        expect(galleryColumnsMobile).toBe(1)
        const badgeBox = await readElementPosition(
          page,
          '.editorial-hero .editorial-identity-badge',
        )
        const mapBox = await readElementPosition(page, '.editorial-hero .editorial-map')
        const titleBox = await readElementPosition(page, '#home-title')
        expect(badgeBox.bottom).toBeLessThanOrEqual(mapBox.y)
        expect(mapBox.bottom).toBeLessThanOrEqual(titleBox.y)
        const mobileMenu = page.locator('button[aria-controls="public-navigation-id"]')
        await mobileMenu.click()
        await expect(page.locator('.editorial-header')).toContainText('Mari Bicara')
        await expect(page.locator('.public-navigation-menu > a[href="/id/jurnal"]')).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(mobileMenu).toBeFocused()
        await page.screenshot({
          path: resolve(screenshotRoot, `home-id-${width}-light.png`),
          fullPage: true,
        })
      }

      await page.emulateMedia({ colorScheme: 'light' })
      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.locator('button[aria-label="Ganti tema"]:visible').click()
      await expect(page.locator('html')).toHaveClass(/dark/)
      const darkFallbackStyle = await page
        .locator('.editorial-logo-dark-fallback')
        .evaluate((element) => {
          const style = getComputedStyle(element)
          return {
            fontSize: Number.parseFloat(style.fontSize),
            fontWeight: Number.parseFloat(style.fontWeight),
          }
        })
      expect(darkFallbackStyle.fontSize).toBeGreaterThanOrEqual(16)
      expect(darkFallbackStyle.fontWeight).toBeGreaterThanOrEqual(700)
      await page.setViewportSize({ width: 390, height: 844 })
      await page.screenshot({
        path: resolve(screenshotRoot, 'home-id-390-dark.png'),
        fullPage: true,
      })
      await page.reload()
      await expect(page.locator('html')).toHaveClass(/dark/)
      await page.goto(`${appUrl}/en`)
      await expect(page.getByRole('heading', { name: profile.homeDisplayTitle.en })).toBeVisible()
      await expect(page.locator('.editorial-hero .editorial-identity-badge')).toContainText(
        'Synthetic public identity · Synthetic test region',
      )
      await expect(page.locator('.editorial-home-images img').nth(0)).toHaveAttribute(
        'alt',
        profile.homeImageOneAlt.en,
      )

      await page.goto(`${appUrl}/admin/profile`)
      await expect(page.getByRole('button', { name: 'Ganti tema' })).toBeVisible()
      await expect(page.locator('html')).toHaveClass(/dark/)
      const duplicateIds = await page.evaluate(() => {
        const counts = new Map<string, number>()
        for (const element of document.querySelectorAll('[id]')) {
          counts.set(element.id, (counts.get(element.id) ?? 0) + 1)
        }
        return [...counts.entries()].filter(([, count]) => count > 1).map(([id]) => id)
      })
      expect(duplicateIds).toEqual([])
      for (const pickerId of [
        'profile-logo-light-media',
        'profile-logo-dark-media',
        'profile-home-image-one-media',
        'profile-home-image-two-media',
      ]) {
        await expect(page.locator(`label[for="${pickerId}"]`)).toHaveCount(1)
        await expect(page.locator(`#${pickerId}`)).toHaveCount(1)
      }
      await expect(page.locator('#profile-home-image-one-media')).toBeEnabled()
      const firstImageValue = await page.locator('#profile-home-image-one-media').inputValue()
      const secondImageValue = await page.locator('#profile-home-image-two-media').inputValue()
      await page.locator('#profile-home-image-two-media').selectOption(firstImageValue)
      await page.getByRole('button', { name: 'Simpan draft' }).click()
      await expect(page.getByRole('button', { name: 'Terbitkan' })).toBeEnabled()
      await page.getByRole('button', { name: 'Terbitkan' }).click()
      await expect(page.getByText('Pilih gambar kedua yang berbeda.')).toBeVisible()
      browserErrors.length = 0
      await page.locator('#profile-home-image-two-media').selectOption(secondImageValue)
      await expect(page.locator('#profile-public-identity-id')).toHaveValue(
        profile.publicIdentity.id,
      )
      await expect(page.locator('#profile-public-country-en')).toHaveValue(profile.publicCountry.en)
      await expect(page.locator('#profile-country-flag-code')).toHaveValue(profile.countryFlagCode)
      await page.locator('#profile-public-identity-id').fill('UI draft identity')
      await page.locator('#profile-public-country-en').fill('UI test region')
      await page.locator('#profile-country-flag-code').selectOption('SG')
      await expect(page.locator('#profile-public-identity-id')).toHaveValue('UI draft identity')
      await expect(page.locator('#profile-public-country-en')).toHaveValue('UI test region')
      await expect(page.locator('#profile-country-flag-code')).toHaveValue('SG')
      await expect(page.getByRole('button', { name: 'Terbitkan' })).toBeDisabled()
      await page.reload()
      await expect(page.locator('#profile-public-identity-id')).toHaveValue(
        profile.publicIdentity.id,
      )
      await page.screenshot({
        path: resolve(screenshotRoot, 'profile-admin-dark.png'),
        fullPage: true,
      })
      await expectNoHorizontalOverflow(page)
    } finally {
      await owner.post('/api/admin/profile/unpublish')
      const cleared = {
        ...profile,
        logoLightMediaId: null,
        logoDarkMediaId: null,
        homeImageOneMediaId: null,
        homeImageTwoMediaId: null,
      }
      await owner.put('/api/admin/profile', { data: cleared })
      for (const id of [logoLightId, homeOneId, homeTwoId])
        await owner.delete(`/api/admin/media/${id}`)
    }
  })
  await page.goto(`${appUrl}/id/jurnal`)
  expect(browserErrors).toEqual([])
})
