import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import sharp from 'sharp'

import { testNonOwner, testOwner } from '../fixtures/auth-accounts'
import { waitForStartHydration } from '../fixtures/public-page'
import { withPreservedProfileState } from '../fixtures/profile-state'

const appUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'
const profileUrl = `${appUrl}/api/admin/profile`
const previewUrl = `${profileUrl}/preview`
const ownerLogin = async (page: Page) => {
  await page.goto(`${appUrl}/login`)
  await page.getByLabel(/Email/).fill(testOwner.email)
  await page.getByLabel(/Password|Kata sandi/).fill(testOwner.password)
  await page.getByRole('button', { name: /Sign in|Masuk/ }).click()
  await expect(page).toHaveURL(`${appUrl}/admin`)
}

const syntheticProfile = {
  name: 'Sample Profile Owner',
  projectsDescription: {
    id: 'Deskripsi section proyek sintetis untuk pengujian.',
    en: 'Synthetic projects section description for testing.',
  },
  techStack: [
    {
      id: 'frontend',
      label: { id: 'Antarmuka CMS', en: 'CMS Frontend' },
      items: ['React CMS', 'TypeScript CMS', 'Tailwind CMS'],
    },
    {
      id: 'backend',
      label: { id: 'Layanan CMS', en: 'CMS Backend' },
      items: ['Node CMS', 'Postgres CMS'],
    },
    {
      id: 'architecture',
      label: { id: 'Kualitas CMS', en: 'CMS Quality' },
      items: ['Testing CMS'],
    },
    {
      id: 'infra',
      label: { id: 'Operasional CMS', en: 'CMS Ops' },
      items: ['Docker CMS', 'VPS CMS'],
    },
  ],
  experience: [
    {
      id: 'cms-current',
      period: { id: '2025 — Sekarang', en: '2025 — Present' },
      role: { id: 'Peran CMS', en: 'CMS Role' },
      company: { id: 'Perusahaan CMS', en: 'CMS Company' },
      description: {
        id: 'Deskripsi pengalaman CMS saat ini.',
        en: 'Current CMS experience description.',
      },
    },
    {
      id: 'cms-previous',
      period: { id: '2023 — 2025', en: '2023 — 2025' },
      role: { id: 'Peran CMS Lalu', en: 'Previous CMS Role' },
      company: { id: 'Perusahaan CMS Lalu', en: 'Previous CMS Company' },
      description: {
        id: 'Deskripsi pengalaman CMS sebelumnya.',
        en: 'Previous CMS experience description.',
      },
    },
  ],
  location: 'Example City, Test Region',
  headline: {
    id: 'Software Engineer',
    en: 'Software Engineer',
  },
  intro: {
    id: 'Profil sintetis untuk pengujian alur editorial dan publikasi.',
    en: 'Synthetic profile content for testing editorial and publishing flows.',
  },
  employer: 'Example Software Lab',
  role: {
    id: 'Test Engineer — Sample Team',
    en: 'Test Engineer — Sample Team',
  },
  companyPeriod: { id: 'Januari 2024–sekarang', en: 'January 2024–present' },
  contribution: {
    id: 'Contoh ringkasan yang hanya digunakan untuk pengujian.',
    en: 'Synthetic summary used only by automated tests.',
  },
  contact: {
    email: 'sample-profile@example.com',
    linkedin: 'https://linkedin.com/in/sample-profile-test',
    github: 'https://github.com/sample-profile-test',
  },
  contactButtons: [
    {
      id: 'cta-email',
      label: { id: 'Email saya', en: 'Email me' },
      kind: 'email',
      href: 'sample-profile@example.com',
      enabled: true,
    },
    {
      id: 'cta-github',
      label: { id: 'GitHub', en: 'GitHub' },
      kind: 'github',
      href: 'https://github.com/sample-profile-test',
      enabled: true,
    },
    {
      id: 'cta-linkedin',
      label: { id: 'LinkedIn', en: 'LinkedIn' },
      kind: 'linkedin',
      href: 'https://linkedin.com/in/sample-profile-test',
      enabled: true,
    },
    {
      id: 'cta-custom',
      label: { id: 'Portofolio', en: 'Portfolio' },
      kind: 'custom',
      href: 'https://example.com/portfolio',
      enabled: true,
    },
  ],
}

const matrixContactButtons = [
  ...syntheticProfile.contactButtons,
  {
    id: 'cta-cv',
    label: { id: 'Unduh CV', en: 'Download CV' },
    kind: 'cv',
    href: '',
    enabled: true,
  },
  {
    id: 'cta-disabled',
    label: { id: 'Tidak Aktif', en: 'Disabled' },
    kind: 'custom',
    href: 'https://example.com/disabled',
    enabled: false,
  },
]

const syntheticCvPdf = Buffer.from(
  '%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n',
)

const expectHomeWithoutCurrentRole = async (page: Page, locale: 'id' | 'en') => {
  for (const section of [page.locator('.editorial-hero'), page.locator('#about')]) {
    await expect(section).not.toContainText(locale === 'id' ? 'Jabatan saat ini' : 'Current role')
    await expect(section).not.toContainText(syntheticProfile.role[locale])
    await expect(section).not.toContainText(syntheticProfile.employer)
    await expect(section).not.toContainText(syntheticProfile.companyPeriod[locale])
  }
  await expect(page.locator('.editorial-hero')).toContainText(syntheticProfile.headline[locale])
  await expect(page.locator('#about')).toContainText(syntheticProfile.contribution[locale])
  await expect(page.locator('#experience')).toContainText(
    syntheticProfile.experience[0].role[locale],
  )
}

test('anonymous and non-owner visitors cannot read or change profile drafts or previews', async ({
  playwright,
}) => {
  const anonymous = await playwright.request.newContext()
  expect((await anonymous.get(profileUrl)).status()).toBe(401)
  expect((await anonymous.get(previewUrl)).status()).toBe(401)
  expect((await anonymous.put(profileUrl, { data: syntheticProfile })).status()).toBe(401)
  expect((await anonymous.post(`${profileUrl}/publish`)).status()).toBe(401)
  expect((await anonymous.post(`${profileUrl}/unpublish`)).status()).toBe(401)
  await anonymous.dispose()

  const visitor = await playwright.request.newContext()
  const login = await visitor.post(`${appUrl}/api/auth/sign-in/email`, {
    data: { email: testNonOwner.email, password: testNonOwner.password },
  })
  expect(login.status()).toBe(200)
  expect((await visitor.get(profileUrl)).status()).toBe(403)
  expect((await visitor.get(previewUrl)).status()).toBe(403)
  expect((await visitor.put(profileUrl, { data: syntheticProfile })).status()).toBe(403)
  expect((await visitor.post(`${profileUrl}/publish`)).status()).toBe(403)
  expect((await visitor.post(`${profileUrl}/unpublish`)).status()).toBe(403)
  await visitor.dispose()
})

test('owner edits, previews, and publishes a bilingual profile without exposing drafts', async ({
  page,
  request,
}, testInfo) => {
  const captureHomeScreenshots = async (view: 'public' | 'preview', locale: 'id' | 'en') => {
    for (const [size, viewport] of Object.entries({
      desktop: { width: 1440, height: 1000 },
      mobile: { width: 390, height: 844 },
    })) {
      await page.setViewportSize(viewport)
      await page.screenshot({
        path: testInfo.outputPath(`current-role-${view}-${locale}-${size}.png`),
        fullPage: true,
      })
    }
    await page.setViewportSize({ width: 1440, height: 1000 })
  }
  await withPreservedProfileState(async ({ clearPublication }) => {
    await ownerLogin(page)
    expect((await page.request.get(profileUrl)).status()).toBe(200)
    expect((await request.get(`${appUrl}/en`)).status()).toBe(200)
    await clearPublication()
    for (const locale of ['id', 'en'] as const) {
      for (const pagePath of ['']) {
        const unpublished = await request.get(`${appUrl}/${locale}${pagePath}`)
        expect(unpublished.status()).toBe(200)
        const unpublishedHtml = await unpublished.text()
        expect(unpublishedHtml).not.toContain('href="#contact"')
        expect(unpublishedHtml).toContain('id="contact"')
        expect(unpublishedHtml).not.toContain(syntheticProfile.intro[locale])
      }
    }
    expect((await page.request.put(profileUrl, { data: syntheticProfile })).status()).toBe(200)
    expect((await page.request.post(`${profileUrl}/publish`)).status()).toBe(200)
    const beforePublish = await request.get(`${appUrl}/id`)
    expect(beforePublish.status()).toBe(200)
    expect(await beforePublish.text()).toContain(syntheticProfile.name)
    await page.goto(`${appUrl}/id`)
    await expect(page.getByRole('link', { name: 'Beranda', exact: true })).toHaveAttribute(
      'href',
      '/id',
    )
    await expect(page.getByRole('link', { name: 'Proyek', exact: true })).toHaveAttribute(
      'href',
      '/id/projects',
    )
    await expect(
      page.locator('.editorial-header nav').getByRole('link', { name: 'Proyek', exact: true }),
    ).toHaveAttribute('href', '/id/projects')
    await expect(page.getByRole('link', { name: 'Mari Bicara', exact: true })).toHaveAttribute(
      'href',
      `mailto:${syntheticProfile.contact.email}`,
    )
    await expect(page.locator('#contact')).toHaveCount(1)
    await page.goto(`${appUrl}/id/projects`)
    await expect(page.getByRole('link', { name: 'Mari Bicara', exact: true })).toHaveAttribute(
      'href',
      `mailto:${syntheticProfile.contact.email}`,
    )
    await expect(page.getByRole('link', { name: 'Jurnal', exact: true })).toHaveAttribute(
      'href',
      '/id/jurnal',
    )
    await page.goto(`${appUrl}/admin/profile`)
    await expect(page.getByLabel(/^(Nama|Name)$/)).toBeVisible()
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.screenshot({
      path: testInfo.outputPath('brief-gap-profile-admin-desktop.png'),
      fullPage: true,
    })
    await page.setViewportSize({ width: 390, height: 844 })
    await page.screenshot({
      path: testInfo.outputPath('brief-gap-profile-admin-mobile.png'),
      fullPage: true,
    })
    await page.setViewportSize({ width: 1440, height: 1000 })
    const incompleteDraft = { ...syntheticProfile, intro: { id: '', en: '' } }
    expect((await page.request.put(profileUrl, { data: incompleteDraft })).status()).toBe(200)
    const incompletePublish = await page.request.post(`${profileUrl}/publish`)
    expect(incompletePublish.status()).toBe(400)
    expect(await incompletePublish.json()).toMatchObject({
      errors: [
        expect.objectContaining({ locale: 'id', field: 'intro' }),
        expect.objectContaining({ locale: 'en', field: 'intro' }),
      ],
    })

    await page.getByRole('link', { name: /Profile|Profil/ }).click()
    await expect(page).toHaveURL(`${appUrl}/admin/profile`)
    const draftGet = await page.request.get(profileUrl)
    expect(draftGet.status()).toBe(200)
    expect(draftGet.headers()['cache-control']).toContain('no-store')
    const incompletePublishFromForm = page.waitForResponse(
      (response) =>
        response.url() === `${profileUrl}/publish` && response.request().method() === 'POST',
    )
    await page.getByRole('button', { name: /Publish|Terbitkan/ }).click()
    expect((await incompletePublishFromForm).status()).toBe(400)
    await expect(page.locator('#profile-intro-id')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.locator('#profile-intro-id-errors')).toContainText('Lengkapi')
    await expect(page.locator('#profile-intro-en')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.locator('#profile-intro-en-errors')).toContainText('Complete')
    await page.getByLabel(/^(Nama|Name)$/).fill(syntheticProfile.name)
    await page.getByLabel(/^(Lokasi|Location)$/).fill(syntheticProfile.location)
    await page.getByLabel(/Headline · ID/).fill(syntheticProfile.headline.id)
    await page.getByLabel(/Headline · EN/).fill(syntheticProfile.headline.en)
    const draftMarker = `draft-private-marker-${crypto.randomUUID()}`
    await page.getByLabel(/Intro · ID/).fill(draftMarker)
    await page.getByLabel(/Intro · EN/).fill(syntheticProfile.intro.en)
    await page.getByLabel(/Employer/).fill(syntheticProfile.employer)
    await page.getByLabel(/^(Jabatan saat ini|Current role) · ID$/).fill(syntheticProfile.role.id)
    await page.getByLabel(/Current role · EN/).fill(syntheticProfile.role.en)
    await page
      .getByLabel(/^(Masa kerja perusahaan|Company period) · ID$/)
      .fill(syntheticProfile.companyPeriod.id)
    await page.getByLabel(/Company period · EN/).fill(syntheticProfile.companyPeriod.en)
    await page.getByLabel(/Contribution · ID/).fill(syntheticProfile.contribution.id)
    await page.getByLabel(/Contribution · EN/).fill(syntheticProfile.contribution.en)
    await page.getByLabel(/^Email$/).fill(syntheticProfile.contact.email)
    await page.getByLabel(/LinkedIn/).fill(syntheticProfile.contact.linkedin)
    await page.getByLabel(/GitHub/).fill(syntheticProfile.contact.github)

    let releaseSave = () => {}
    let holdSave = () => {}
    const savedCanContinue = new Promise<void>((resolve) => {
      releaseSave = resolve
    })
    const saveIsHeld = new Promise<void>((resolve) => {
      holdSave = resolve
    })
    await page.route(profileUrl, async (route) => {
      if (route.request().method() !== 'PUT') {
        await route.continue()
        return
      }
      holdSave()
      await savedCanContinue
      await route.continue()
    })
    const draftSave = page.waitForResponse(
      (response) => response.url() === profileUrl && response.request().method() === 'PUT',
    )
    try {
      await page.getByRole('button', { name: /Save draft|Simpan draft/ }).click()
      await saveIsHeld
      await expect(page.getByLabel(/^(Nama|Name)$/)).toBeDisabled()
      await expect(page.getByLabel(/Intro · EN/)).toBeDisabled()
      await expect(page.getByRole('button', { name: /Publish|Terbitkan/ })).toBeDisabled()
    } finally {
      releaseSave()
    }
    expect((await draftSave).status()).toBe(200)
    await page.unroute(profileUrl)
    const savedDraft = await page.request.get(profileUrl)
    const savedProfile = await savedDraft.json()
    expect(savedProfile).toMatchObject({
      role: syntheticProfile.role,
      employer: syntheticProfile.employer,
      companyPeriod: syntheticProfile.companyPeriod,
    })
    expect(savedProfile.intro).toEqual({
      id: draftMarker,
      en: syntheticProfile.intro.en,
    })
    const publicBeforePublish = await request.get(`${appUrl}/id`)
    expect(await publicBeforePublish.text()).not.toContain(draftMarker)
    await page.reload()
    await expect(page.getByLabel(/Intro · EN/)).toHaveValue(syntheticProfile.intro.en)
    await expect(page.getByLabel(/Intro · ID/)).toHaveValue(draftMarker)

    await page.getByRole('link', { name: /Private preview|Preview privat/ }).click()
    await expect(page).toHaveURL(`${appUrl}/admin/profile/preview`)
    const previewRegion = page.locator('.profile-preview-region')
    const previewIntro = previewRegion.locator('.editorial-hero .editorial-intro')
    await expect(previewIntro).toContainText(draftMarker)
    await expect(previewIntro).toBeVisible()
    const adminDocumentLanguage = await page.locator('html').getAttribute('lang')
    await expect(previewRegion).toHaveAttribute('lang', 'id')
    await expect(previewRegion.locator('.skip-link')).toHaveAttribute('href', '#main-content')
    await expect(previewRegion.locator('.editorial-header')).toHaveCount(1)
    await expect(previewRegion.locator('.editorial-hero')).toHaveCount(1)
    await expect(previewRegion.locator('.editorial-footer')).toHaveCount(1)
    await expect(previewRegion.locator('#experience')).toBeVisible()
    await expectHomeWithoutCurrentRole(page, 'id')
    await captureHomeScreenshots('preview', 'id')
    await expect(previewRegion.getByTestId('experience-kicker')).toHaveText('04')
    const previewFooter = previewRegion.getByTestId('public-footer')
    await expect(previewFooter).toBeVisible()
    await expect(previewFooter).toContainText(
      `© ${new Date().getFullYear()} ${syntheticProfile.name}`,
    )
    await expect(previewFooter.getByTestId('footer-logo')).toHaveAttribute('href', '/id')
    await expect(page).toHaveTitle('Preview profil privat')
    await expect(page.getByRole('button', { name: 'EN', exact: true })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    const indonesianSkipLink = page.getByRole('link', { name: 'Langsung ke konten' })
    await expect(indonesianSkipLink).toHaveAttribute('href', '#main-content')
    await expect(page.locator('#main-content')).toHaveCount(1)
    await expect(page.getByRole('link', { name: 'Mari Bicara', exact: true })).toHaveAttribute(
      'href',
      `mailto:${syntheticProfile.contact.email}`,
    )
    await expect(page.locator('#contact')).toHaveCount(1)
    const previewContact = previewRegion.locator('#contact')
    await expect(previewContact.getByTestId('contact-kicker')).toHaveText('05')
    await expect(previewContact.locator('#contact-title span')).toHaveText([
      'Punya ide yang ingin dibangun?',
      'Mari kita mulai.',
    ])
    await expect(previewContact.getByRole('link', { name: 'Email saya' })).toHaveAttribute(
      'href',
      `mailto:${syntheticProfile.contact.email}`,
    )
    const previewIds = await page
      .locator('[id]')
      .evaluateAll((elements) => elements.map((element) => element.id))
    expect(new Set(previewIds).size).toBe(previewIds.length)
    await page.getByRole('button', { name: 'EN', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Lorem Ipsum' })).toBeVisible()
    await expect(previewRegion).toHaveAttribute('lang', 'en')
    expect(await page.locator('html').getAttribute('lang')).toBe(adminDocumentLanguage)
    await expect(page).toHaveTitle('Private profile preview')
    await expectHomeWithoutCurrentRole(page, 'en')
    await captureHomeScreenshots('preview', 'en')
    const englishSkipLink = page.getByRole('link', { name: 'Skip to content' })
    await expect(englishSkipLink).toHaveAttribute('href', '#main-content')
    await expect(page.locator('#main-content')).toHaveCount(1)
    await expect(page.getByRole('link', { name: 'Let’s Talk', exact: true })).toHaveAttribute(
      'href',
      `mailto:${syntheticProfile.contact.email}`,
    )
    await expect(page.locator('#contact')).toHaveCount(1)
    await expect(previewContact.locator('#contact-title span')).toHaveText([
      'Have an idea worth building?',
      "Let's start.",
    ])
    await expect(previewContact.getByRole('link', { name: 'Email me' })).toHaveAttribute(
      'href',
      `mailto:${syntheticProfile.contact.email}`,
    )
    await expect(previewFooter.getByTestId('footer-logo')).toHaveAttribute('href', '/en')
    await expect(previewFooter).toContainText(
      `© ${new Date().getFullYear()} ${syntheticProfile.name}`,
    )
    const englishPreviewIds = await page
      .locator('[id]')
      .evaluateAll((elements) => elements.map((element) => element.id))
    expect(new Set(englishPreviewIds).size).toBe(englishPreviewIds.length)
    await page.getByRole('button', { name: 'ID', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Lorem Ipsum' })).toBeVisible()
    const skipLink = page.getByRole('link', { name: 'Langsung ke konten' })
    await expect(skipLink).toHaveAttribute('href', '#main-content')
    await expect(page.locator('#main-content')).toHaveCount(1)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex, nofollow',
    )
    const previewResponse = await page.request.get(previewUrl)
    expect(previewResponse.status()).toBe(200)
    expect(previewResponse.headers()['cache-control']).toContain('no-store')
    await page.goto(`${appUrl}/admin/profile`)
    await page.getByLabel(/Intro · ID/).fill(syntheticProfile.intro.id)
    const restoreDraft = page.waitForResponse(
      (response) => response.url() === profileUrl && response.request().method() === 'PUT',
    )
    await page.getByRole('button', { name: /Save draft|Simpan draft/ }).click()
    expect((await restoreDraft).status()).toBe(200)
    await expect(page.getByText(/Draft profil tersimpan\.|Profile draft saved\./)).toBeVisible()
    const published = page.waitForResponse(
      (response) =>
        response.url() === `${profileUrl}/publish` && response.request().method() === 'POST',
    )
    await page.getByRole('button', { name: /Publish|Terbitkan/ }).click()
    expect((await published).status()).toBe(200)

    for (const locale of ['id', 'en'] as const) {
      const publicResponse = await request.get(`${appUrl}/${locale}`)
      expect(publicResponse.status()).toBe(200)
      const html = await publicResponse.text()
      expect(html).toContain(syntheticProfile.intro[locale])
      expect(html).toContain(syntheticProfile.contact.email)
      expect(html).not.toContain(locale === 'id' ? 'Jabatan saat ini' : 'Current role')
      expect(html).not.toContain('draft-private-marker')
      expect(html).not.toContain('since Januari 2024–sekarang')
      expect(html).not.toContain('since January 2024–present')
      await page.goto(`${appUrl}/${locale}`)
      await expectHomeWithoutCurrentRole(page, locale)
      await captureHomeScreenshots('public', locale)
    }
    await page.goto(`${appUrl}/en`)
    await expect(page.locator('#stack')).toBeVisible()
    await expect(page.locator('#stack-title')).toContainText('Crafted with the right tools.')
    await expect(page.locator('main')).not.toContainText('August 2022–February 2023')
    await expect(page.locator('main')).not.toContainText('Example University')
    await page.goto(`${appUrl}/id/projects`)
    await page.getByRole('link', { name: 'EN', exact: true }).click()
    await expect(page).toHaveURL(`${appUrl}/en/projects`)
    await expect(page.getByRole('heading', { name: 'Projects', exact: true })).toBeVisible()
    await page.goto(`${appUrl}/admin/profile`)
    const changedIntro = 'draft-private-marker: this revision is not published yet.'
    await page.getByLabel(/Intro · ID/).fill(changedIntro)
    await expect(page.getByRole('button', { name: /Publish|Terbitkan/ })).toBeDisabled()
    await page.getByRole('button', { name: /Save draft|Simpan draft/ }).click()
    await expect(page.getByText(/Draft profil tersimpan\.|Profile draft saved\./)).toBeVisible()
    const privateDraft = await page.request.get(profileUrl)
    expect((await privateDraft.json()).intro.id).toBe(changedIntro)
    const publicAfterDraftEdit = await request.get(`${appUrl}/id`)
    expect(await publicAfterDraftEdit.text()).toContain(syntheticProfile.intro.id)
    expect(await publicAfterDraftEdit.text()).not.toContain(changedIntro)
    const clientScripts = await page.locator('script[src]').evaluateAll((scripts) =>
      Promise.all(
        scripts.map(async (script) => {
          const source = script.getAttribute('src')
          return source ? (await fetch(source)).text() : ''
        }),
      ),
    )
    expect(clientScripts.join('\n')).not.toContain(changedIntro)
    const invalidContact = {
      ...syntheticProfile,
      contact: { ...syntheticProfile.contact, linkedin: 'http://not-linkedin.example' },
    }
    const invalidSave = await page.request.put(profileUrl, { data: invalidContact })
    expect(invalidSave.status()).toBe(400)
    expect(await invalidSave.json()).toMatchObject({
      errors: [expect.objectContaining({ field: 'contact.linkedin' })],
    })
    await page.goto(`${appUrl}/admin/profile`)
    await page.getByLabel(/LinkedIn/).fill('http://not-linkedin.example')
    await page.getByRole('button', { name: /Save draft|Simpan draft/ }).click()
    await expect(page.locator('#profile-linkedin')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.locator('#profile-linkedin-errors')).toContainText('linkedin.com')
    await page.getByLabel(/LinkedIn/).fill(syntheticProfile.contact.linkedin)
    await page.getByRole('button', { name: /Save draft|Simpan draft/ }).click()
    await expect(page.getByText(/Draft profil tersimpan\.|Profile draft saved\./)).toBeVisible()
    await page.goto(`${appUrl}/en`)
    await expect(page.locator('body')).toContainText(syntheticProfile.intro.en)

    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`${appUrl}/id`)
      if (width === 1440) {
        const publishedProjectsResponse = await request.get(`${appUrl}/api/projects/id`)
        expect(publishedProjectsResponse.status()).toBe(200)
        expect(await publishedProjectsResponse.json()).toEqual([])

        const placeholderCards = page.locator(
          '#work [data-testid="home-project-card"][data-project-kind="placeholder"]',
        )
        await expect(placeholderCards).toHaveCount(4)
        await expect(placeholderCards.locator('h3')).toHaveText([
          'Lorem Ipsum 01',
          'Lorem Ipsum 02',
          'Lorem Ipsum 03',
          'Lorem Ipsum 04',
        ])
        await expect(placeholderCards.locator('a[href]')).toHaveCount(0)
        await expect(page.locator('#work a[data-testid="home-project-link"]')).toHaveCount(0)
        await expect(page.locator('h1')).toHaveText('Lorem Ipsum')

        const projectsCta = page.locator('#work [data-testid="home-projects-cta"]')
        await expect(projectsCta).toHaveAttribute('href', '/id/projects')
        await projectsCta.click()
        await expect(page).toHaveURL(`${appUrl}/id/projects`)
        await expect(page.getByRole('heading', { name: 'Proyek', exact: true })).toBeVisible()
        await page.goto(`${appUrl}/id`)
      }
      const dimensions = await page.evaluate(() => ({
        bodyWidth: document.body.scrollWidth,
        viewportWidth: window.innerWidth,
        heroWidth: document.querySelector('h1')?.getBoundingClientRect().width ?? 0,
      }))
      expect(dimensions.bodyWidth, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(width)
      expect(dimensions.viewportWidth).toBe(width)
      expect(dimensions.heroWidth).toBeGreaterThan(0)
      if (width === 1440 || width === 390)
        await page.screenshot({
          path: testInfo.outputPath(`wave-5-profile-${width}.png`),
          fullPage: true,
        })
    }
    await page.keyboard.press('Tab')
    await expect(page.locator('.skip-link')).toBeFocused()
    await waitForStartHydration(page)
    await page.locator('button[aria-controls="public-navigation-id"]').click()
    await expect(page.getByRole('link', { name: 'Proyek', exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute(
      'href',
      syntheticProfile.contact.linkedin,
    )
    await expect(page.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'href',
      syntheticProfile.contact.github,
    )
    const sparseProfile = {
      ...syntheticProfile,
      contact: { email: '', linkedin: '', github: '' },
      contactButtons: [],
    }
    expect((await page.request.put(profileUrl, { data: sparseProfile })).status()).toBe(200)
    expect((await page.request.post(`${profileUrl}/publish`)).status()).toBe(200)
    for (const locale of ['id', 'en'] as const) {
      const sparsePublicPage = await request.get(`${appUrl}/${locale}`)
      const sparseHtml = await sparsePublicPage.text()
      expect(sparseHtml).not.toContain('href="#contact"')
      expect(sparseHtml).toContain('id="contact"')
      expect(sparseHtml).toContain('id="stack"')
      expect(sparseHtml).not.toContain('mailto:')
      await page.goto(`${appUrl}/${locale}`)
      const sparseContact = page.locator('#contact')
      await expect(sparseContact.getByTestId('contact-button')).toHaveCount(3)
      for (const button of await sparseContact.getByTestId('contact-button').all()) {
        await expect(button).toBeDisabled()
        expect(await button.evaluate((element) => element.getAttribute('href'))).toBeNull()
      }
      await expect(sparseContact).toContainText(
        locale === 'id'
          ? 'Hubungi saya lewat tautan di bawah.'
          : 'Reach me through the links below.',
      )
      await expect(page.locator('main')).not.toContainText('Example University')
      await expect(page.locator('main')).not.toContainText('Sample Academy')
    }
  })
})

const stackViewports = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 320, height: 568 },
]

const stackRows: { label: Record<'id' | 'en', string>; items: string[] }[] = [
  {
    label: { id: 'Frontend', en: 'Frontend' },
    items: ['Lorem ipsum', 'Dolor sit', 'Amet elit', 'Sed tempor', 'Magna aliqua'],
  },
  {
    label: { id: 'Backend', en: 'Backend' },
    items: ['Ut enim', 'Minim veniam', 'Quis nostrud', 'Ullamco laboris', 'Commodo'],
  },
  {
    label: { id: 'Arsitektur & Kualitas', en: 'Architecture & Quality' },
    items: ['Duis aute', 'Irure dolor', 'Reprehenderit', 'Voluptate velit', 'Fugiat nulla'],
  },
  {
    label: { id: 'Infra & Tools', en: 'Infra & Tools' },
    items: ['Excepteur sint', 'Occaecat non', 'Proident sunt', 'Culpa officia', 'Mollit anim'],
  },
]

const experienceRows = [
  {
    period: { id: '2024 — Sekarang', en: '2024 — Present' },
    role: { id: 'Peran Contoh', en: 'Sample Role' },
    company: { id: 'Perusahaan Contoh', en: 'Sample Company' },
    description:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.',
  },
  {
    period: { id: '2022 — 2024', en: '2022 — 2024' },
    role: { id: 'Peran Sebelumnya', en: 'Previous Role' },
    company: { id: 'Perusahaan Sebelumnya', en: 'Previous Company' },
    description:
      'Ut enim ad minim veniam, quis nostrud exercitation. Duis aute irure dolor in reprehenderit.',
  },
  {
    period: { id: '2020 — 2022', en: '2020 — 2022' },
    role: { id: 'Peran Awal', en: 'Early Role' },
    company: { id: 'Perusahaan Awal', en: 'Early Company' },
    description:
      'Excepteur sint occaecat cupidatat non proident. Sunt in culpa qui officia deserunt.',
  },
]

const assertHomeSections = async ({
  page,
  locale,
  state,
  cvId,
  mapId,
}: {
  page: Page
  locale: 'id' | 'en'
  state: 'empty' | 'published'
  cvId: string | null
  mapId: string | null
}) => {
  const stack = page.locator('#stack')
  await expect(stack).toBeVisible()
  const kicker = stack.getByTestId('stack-kicker')
  await expect(kicker).toHaveText('03')
  await expect(kicker).not.toContainText(/KAPABILITAS TEKNIS|TECHNICAL STACK/)
  const title = page.locator('#stack-title')
  await expect(title).toHaveText(
    locale === 'id' ? 'Fondasi yang saya andalkan.' : 'Crafted with the right tools.',
  )
  await expect(title.locator('span')).toHaveCount(0)
  await expect(title).toHaveCSS('font-style', 'normal')
  await expect(title).toHaveCSS('font-weight', '850')

  const expectedStackRows =
    state === 'empty'
      ? stackRows.map((row) => ({ label: row.label[locale], items: row.items }))
      : syntheticProfile.techStack.map((row) => ({
          label: row.label[locale],
          items: row.items,
        }))
  for (const [index, rowSpec] of expectedStackRows.entries()) {
    const row = stack.locator('dl > div').nth(index)
    await expect(row.locator('dt')).toHaveText(rowSpec.label)
    const items = row.locator('dd > span > span:not([aria-hidden])')
    await expect(items).toHaveCount(rowSpec.items.length)
    await expect(items).toHaveText(rowSpec.items)
    await expect(row.locator('dd [aria-hidden="true"]')).toHaveCount(
      Math.max(0, rowSpec.items.length - 1),
    )
  }

  const experience = page.locator('#experience')
  await expect(experience).toBeVisible()
  const experienceKicker = experience.getByTestId('experience-kicker')
  await expect(experienceKicker).toHaveText('04')
  await expect(experienceKicker).not.toContainText(/EXPERIENCE|PENGALAMAN/)
  const experienceTitle = page.locator('#experience-title')
  await expect(experienceTitle).toHaveText(
    locale === 'id' ? 'Jejak kerja.' : 'A record of the work.',
  )
  await expect(experienceTitle.locator('span')).toHaveCount(0)
  await expect(experienceTitle).toHaveCSS('font-style', 'normal')
  await expect(experienceTitle).toHaveCSS('font-weight', '850')

  const expectedExperienceRows =
    state === 'empty'
      ? experienceRows.map((row) => ({
          period: row.period[locale],
          role: row.role[locale],
          company: row.company[locale],
          description: row.description,
        }))
      : syntheticProfile.experience.map((entry) => ({
          period: entry.period[locale],
          role: entry.role[locale],
          company: entry.company[locale],
          description: entry.description[locale],
        }))
  const experienceItems = experience.locator('ol > li')
  await expect(experienceItems).toHaveCount(expectedExperienceRows.length)
  for (const [index, rowSpec] of expectedExperienceRows.entries()) {
    const row = experienceItems.nth(index)
    await expect(row.getByTestId('experience-period')).toHaveText(rowSpec.period)
    const heading = row.locator('h3')
    await expect(heading).toContainText(rowSpec.role)
    await expect(heading).toContainText(rowSpec.company)
    await expect(row).toContainText(rowSpec.description)
    const periodFontSize = await row
      .getByTestId('experience-period')
      .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize))
    expect(periodFontSize).toBeGreaterThanOrEqual(14)
  }

  await expect(page.locator('main')).not.toContainText('Example University')

  await expect(page.locator('#home-title')).toHaveText('Lorem Ipsum')
  await expect(page.locator('.editorial-header .editorial-wordmark')).toHaveAccessibleName(
    'Lorem Ipsum',
  )
  await expect(page.locator('#about-title')).toHaveText(
    locale === 'id' ? 'Tentang Saya' : 'About Me',
  )
  const aboutCopy = page.locator('.editorial-about-copy')
  const badge = page.locator('.editorial-hero .editorial-identity-badge')
  const projectsDescription = page.locator('[data-testid="home-project-description"]')
  if (state === 'empty') {
    await expect(projectsDescription).toContainText('Lorem ipsum dolor sit amet')
  } else {
    await expect(projectsDescription).toHaveText(syntheticProfile.projectsDescription[locale])
  }
  if (state === 'empty') {
    await expect(aboutCopy.locator('p').nth(1)).toContainText('Lorem ipsum dolor sit amet')
    await expect(badge).toContainText('Lorem Ipsum · Lorem Ipsum')
    await expect(page.locator('.editorial-role')).toHaveText('Lorem Ipsum')
    await expect(page.locator('.editorial-intro')).toContainText('Lorem ipsum dolor sit amet')
    await expect(aboutCopy).toContainText('Lorem ipsum dolor sit amet')
  } else {
    await expect(aboutCopy).toContainText(syntheticProfile.contribution[locale])
    await expect(badge).toContainText('Software Engineer · Indonesia')
  }
  const mapImage = page.getByTestId('home-map')
  if (mapId) await expect(mapImage).toHaveAttribute('src', `/api/media/${mapId}`)
  else await expect(mapImage).toHaveAttribute('src', '/indonesia-map.svg')
  const noImagePlaceholders = page
    .locator('.editorial-home-images')
    .getByTestId('no-image-placeholder')
  await expect(noImagePlaceholders).toHaveCount(2)
  await expect(noImagePlaceholders.first()).toContainText(
    locale === 'id' ? 'Tanpa gambar' : 'No image',
  )

  const currentYear = new Date().getFullYear()
  const footer = page.getByTestId('public-footer')
  await expect(footer).toBeVisible()
  await expect(footer).toHaveClass(/editorial-footer/)
  const footerName = state === 'empty' ? 'Andri Wahyudi' : syntheticProfile.name
  await expect(footer).toContainText(`© ${currentYear} ${footerName}`)
  const footerLogo = footer.getByTestId('footer-logo')
  await expect(footerLogo).toHaveAttribute('href', `/${locale}`)
  await expect(footerLogo).toHaveAccessibleName('Lorem Ipsum')
  await expect(footer.getByRole('link')).toHaveCount(1)
  await expect(footer.locator('a[href="#main-content"]')).toHaveCount(0)

  const contact = page.locator('#contact')
  await expect(contact).toHaveCount(1)
  const contactKicker = contact.getByTestId('contact-kicker')
  await expect(contactKicker).toHaveText('05')
  await expect(contactKicker).not.toContainText(/CONTACT|KONTAK/)
  const contactTitle = contact.locator('#contact-title')
  const titleLines = contactTitle.locator('span')
  await expect(titleLines).toHaveCount(2)
  await expect(titleLines).toHaveText([
    locale === 'id' ? 'Punya ide yang ingin dibangun?' : 'Have an idea worth building?',
    locale === 'id' ? 'Mari kita mulai.' : "Let's start.",
  ])
  for (const index of [0, 1]) await expect(titleLines.nth(index)).toHaveClass(/block/)
  await expect(contactTitle).toHaveCSS('font-style', 'normal')
  await expect(contactTitle).toHaveCSS('font-weight', '850')

  const expectedButtons =
    state === 'empty'
      ? [
          { label: { id: 'Email saya', en: 'Email me' }, kind: 'email', href: '', enabled: false },
          { label: { id: 'GitHub', en: 'GitHub' }, kind: 'github', href: '', enabled: false },
          { label: { id: 'LinkedIn', en: 'LinkedIn' }, kind: 'linkedin', href: '', enabled: false },
        ]
      : matrixContactButtons
  const contactButtons = contact.getByTestId('contact-button')
  await expect(contactButtons).toHaveCount(expectedButtons.length)
  await expect(contactButtons.nth(0)).toHaveClass(/bg-editorial-ink/)
  for (const [index, button] of expectedButtons.entries()) {
    const candidate = contactButtons.nth(index)
    await expect(candidate).toContainText(button.label[locale])
    if (index > 0) await expect(candidate).toHaveClass(/border-editorial-rule/)
    const expectedHref = !button.enabled
      ? null
      : button.kind === 'email'
        ? `mailto:${button.href}`
        : button.kind === 'cv'
          ? cvId
            ? `/api/media/${cvId}`
            : null
          : button.href
    const tagName = await candidate.evaluate((element) => element.tagName.toLowerCase())
    if (expectedHref) {
      expect(tagName).toBe('a')
      await expect(candidate).toHaveAttribute('href', expectedHref)
      if (button.kind === 'github' || button.kind === 'linkedin' || button.kind === 'custom') {
        await expect(candidate).toHaveAttribute('target', '_blank')
        await expect(candidate).toHaveAttribute('rel', 'noreferrer')
      } else {
        await expect(candidate).not.toHaveAttribute('target')
      }
    } else {
      expect(tagName).toBe('button')
      await expect(candidate).toBeDisabled()
      expect(await candidate.evaluate((element) => element.getAttribute('href'))).toBeNull()
    }
  }
  if (state === 'empty') {
    await expect(contact).toContainText(
      locale === 'id' ? 'Hubungi saya lewat tautan di bawah.' : 'Reach me through the links below.',
    )
    await expect(page.locator('main')).not.toContainText(syntheticProfile.intro[locale])
  } else {
    await expect(contact).toContainText(
      locale === 'id'
        ? 'Email adalah cara tercepat untuk menghubungi saya.'
        : 'Email is the quickest way to reach me.',
    )
    await expect(page.locator('main')).toContainText(syntheticProfile.intro[locale])
  }
}

test('home stack, experience, contact, and footer render in empty and published states without overflow across viewports and themes', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const syntheticMapPng = await sharp({
    create: { width: 120, height: 80, channels: 3, background: { r: 20, g: 40, b: 60 } },
  })
    .png()
    .toBuffer()
  const runMatrix = async (
    state: 'empty' | 'published',
    cvId: string | null,
    mapId: string | null,
  ) => {
    for (const theme of ['light', 'dark'] as const) {
      const context = await browser.newContext()
      try {
        await context.addInitScript((selectedTheme) => {
          localStorage.setItem('andri-portfolio-theme', selectedTheme)
          document.documentElement.classList.toggle('dark', selectedTheme === 'dark')
        }, theme)
        const page = await context.newPage()

        for (const locale of ['id', 'en'] as const) {
          for (const viewport of stackViewports) {
            await page.setViewportSize(viewport)
            await page.goto(`${appUrl}/${locale}`, { waitUntil: 'networkidle' })
            const isDark = await page.evaluate(() =>
              document.documentElement.classList.contains('dark'),
            )
            expect(isDark, `theme ${theme} at ${viewport.width}px`).toBe(theme === 'dark')
            await assertHomeSections({ page, locale, state, cvId, mapId })

            const overflow = await page.evaluate(
              () => document.documentElement.scrollWidth > window.innerWidth,
            )
            expect(overflow, `horizontal overflow at ${viewport.width}px`).toBe(false)

            await page.locator('#stack').scrollIntoViewIfNeeded()
            await page.screenshot({
              path: `.tools/state/wave-19/stack-${state}-${locale}-${theme}-${viewport.width}.png`,
            })
            await page.screenshot({
              path: `.tools/state/wave-24/stack-${state}-${locale}-${theme}-${viewport.width}.png`,
            })
            await page.locator('#experience').scrollIntoViewIfNeeded()
            await page.screenshot({
              path: `.tools/state/wave-19/experience-${state}-${locale}-${theme}-${viewport.width}.png`,
            })
            await page.screenshot({
              path: `.tools/state/wave-24/experience-${state}-${locale}-${theme}-${viewport.width}.png`,
            })
            if (state === 'published') {
              await page.locator('#contact').scrollIntoViewIfNeeded()
              await page.screenshot({
                path: `.tools/state/wave-20/contact-published-${locale}-${theme}-${viewport.width}.png`,
              })
            }
            await page.locator('#contact').scrollIntoViewIfNeeded()
            await page.screenshot({
              path: `.tools/state/wave-25/contact-${state}-${locale}-${theme}-${viewport.width}.png`,
            })
            await page.getByTestId('public-footer').scrollIntoViewIfNeeded()
            await page.screenshot({
              path: `.tools/state/wave-21/footer-${state}-${locale}-${theme}-${viewport.width}.png`,
            })
            if (viewport.width === 1440 || viewport.width === 390) {
              for (const [name, locator] of [
                ['header', page.locator('.editorial-header')],
                ['hero', page.locator('.editorial-hero')],
                ['map', page.locator('.editorial-map')],
                ['hero-images', page.locator('.editorial-home-images')],
                ['about', page.locator('#about')],
              ] as const) {
                await locator.screenshot({
                  path: `.tools/state/wave-22/${name}-${state}-${locale}-${theme}-${viewport.width}.png`,
                })
              }
            }
          }
        }
      } finally {
        await context.close()
      }
    }
  }

  const uploadedMedia: { cvId: string | null; mapId: string | null } = {
    cvId: null,
    mapId: null,
  }
  try {
    await withPreservedProfileState(async ({ clearPublication }) => {
      await clearPublication()
      await runMatrix('empty', null, null)

      const authContext = await browser.newContext()
      try {
        const authPage = await authContext.newPage()
        const signIn = await authPage.request.post(`${appUrl}/api/auth/sign-in/email`, {
          data: { email: testOwner.email, password: testOwner.password },
        })
        expect(signIn.status()).toBe(200)
        const uploadCvResponse = await authPage.request.post(`${appUrl}/api/admin/media`, {
          multipart: {
            kind: 'cv_pdf',
            file: {
              name: 'synthetic-cv.pdf',
              mimeType: 'application/pdf',
              buffer: syntheticCvPdf,
            },
          },
        })
        expect(uploadCvResponse.status()).toBe(201)
        const uploadedCvResponse = (await uploadCvResponse.json()) as { id?: unknown }
        if (typeof uploadedCvResponse.id !== 'string')
          throw new Error('CV upload did not return an identifier.')
        uploadedMedia.cvId = uploadedCvResponse.id
        const uploadMapResponse = await authPage.request.post(`${appUrl}/api/admin/media`, {
          multipart: {
            kind: 'home_image',
            file: {
              name: 'synthetic-map.png',
              mimeType: 'image/png',
              buffer: syntheticMapPng,
            },
          },
        })
        expect(uploadMapResponse.status()).toBe(201)
        const uploadedMapResponse = (await uploadMapResponse.json()) as { id?: unknown }
        if (typeof uploadedMapResponse.id !== 'string')
          throw new Error('Map upload did not return an identifier.')
        uploadedMedia.mapId = uploadedMapResponse.id
        expect(
          (
            await authPage.request.put(profileUrl, {
              data: {
                ...syntheticProfile,
                contactButtons: matrixContactButtons,
                cvMediaId: uploadedMedia.cvId,
                homeMapMediaId: uploadedMedia.mapId,
              },
            })
          ).status(),
        ).toBe(200)
        expect((await authPage.request.post(`${profileUrl}/publish`)).status()).toBe(200)
      } finally {
        await authContext.close()
      }

      await runMatrix('published', uploadedMedia.cvId, uploadedMedia.mapId)
    })
  } finally {
    const mediaIds = [uploadedMedia.cvId, uploadedMedia.mapId].filter(
      (id): id is string => id !== null,
    )
    if (mediaIds.length > 0) {
      const cleanupContext = await browser.newContext()
      try {
        const cleanupPage = await cleanupContext.newPage()
        const signIn = await cleanupPage.request.post(`${appUrl}/api/auth/sign-in/email`, {
          data: { email: testOwner.email, password: testOwner.password },
        })
        expect(signIn.status()).toBe(200)
        for (const mediaId of mediaIds) {
          const deletion = await cleanupPage.request.delete(`${appUrl}/api/admin/media/${mediaId}`)
          expect(deletion.ok()).toBe(true)
        }
      } finally {
        await cleanupContext.close()
      }
    }
  }
})

test('profile map uses published CMS media and keeps draft maps private', async ({ browser }) => {
  const mapPng = await sharp({
    create: { width: 64, height: 48, channels: 3, background: { r: 12, g: 34, b: 56 } },
  })
    .png()
    .toBuffer()
  const ownerContext = await browser.newContext()
  const uploadedMediaIds: string[] = []
  try {
    const ownerPage = await ownerContext.newPage()
    const signIn = await ownerPage.request.post(`${appUrl}/api/auth/sign-in/email`, {
      data: { email: testOwner.email, password: testOwner.password },
    })
    expect(signIn.status()).toBe(200)
    const uploadMap = async (name: string, portrait = false) => {
      const buffer = portrait
        ? await sharp({ create: { width: 48, height: 96, channels: 3, background: '#123456' } })
            .png()
            .toBuffer()
        : mapPng
      const response = await ownerPage.request.post(`${appUrl}/api/admin/media`, {
        multipart: { kind: 'home_image', file: { name, mimeType: 'image/png', buffer } },
      })
      expect(response.status()).toBe(201)
      const uploaded = (await response.json()) as { id?: unknown }
      if (typeof uploaded.id !== 'string')
        throw new Error('Map upload did not return an identifier.')
      uploadedMediaIds.push(uploaded.id)
      return uploaded.id
    }
    const publishedMapId = await uploadMap('published-map.png')
    const draftMapId = await uploadMap('draft-map.png', true)

    await withPreservedProfileState(async ({ clearPublication }) => {
      await clearPublication()
      const publicPage = await ownerContext.newPage()
      await publicPage.goto(`${appUrl}/id`, { waitUntil: 'networkidle' })
      await expect(publicPage.getByTestId('home-map')).toHaveAttribute('src', '/indonesia-map.svg')
      const initialHtml = await (await publicPage.request.get(`${appUrl}/id`)).text()
      expect(initialHtml).toMatch(
        /<img[^>]+data-testid="home-map"[^>]+width="920"[^>]+height="355"[^>]+fetchPriority="high"/i,
      )
      const checkMapBox = async (page: Page, label: string) => {
        for (const width of [1440, 390]) {
          await page.setViewportSize({ width, height: 1000 })
          const map = page.getByTestId('home-map')
          await expect(map).toHaveAttribute('width', '920')
          await expect(map).toHaveAttribute('height', '355')
          await expect(map).toHaveAttribute('fetchpriority', 'high')
          const geometry = await map.evaluate(async (image: HTMLImageElement) => {
            await image.decode()
            const box = image.getBoundingClientRect()
            return { ratio: box.width / box.height, fit: getComputedStyle(image).objectFit }
          })
          expect(geometry.ratio).toBeCloseTo(920 / 355, 1)
          expect(geometry.fit).toBe('contain')
          await map.screenshot({ path: `.tools/state/wave-28/map-${label}-${width}.png` })
        }
      }
      await checkMapBox(publicPage, 'fallback')

      await ownerPage.goto(`${appUrl}/admin/profile`)
      await expect(ownerPage.getByLabel(/Peta Indonesia|Indonesia map/)).toBeVisible()
      expect(
        (
          await ownerPage.request.put(profileUrl, {
            data: { ...syntheticProfile, homeMapMediaId: publishedMapId },
          })
        ).status(),
      ).toBe(200)
      expect((await ownerPage.request.post(`${profileUrl}/publish`)).status()).toBe(200)
      await publicPage.goto(`${appUrl}/id`, { waitUntil: 'networkidle' })
      await expect(publicPage.getByTestId('home-map')).toHaveAttribute(
        'src',
        `/api/media/${publishedMapId}`,
      )

      await checkMapBox(publicPage, 'cms-landscape')
      expect(
        (
          await ownerPage.request.put(profileUrl, {
            data: { ...syntheticProfile, homeMapMediaId: draftMapId },
          })
        ).status(),
      ).toBe(200)
      await publicPage.goto(`${appUrl}/id`, { waitUntil: 'networkidle' })
      await expect(publicPage.getByTestId('home-map')).toHaveAttribute(
        'src',
        `/api/media/${publishedMapId}`,
      )

      await ownerPage.goto(`${appUrl}/admin/profile/preview`)
      await expect(ownerPage.getByTestId('home-map')).toHaveAttribute(
        'src',
        `/api/admin/media/${draftMapId}`,
      )
      await checkMapBox(ownerPage, 'preview-portrait')
      expect((await publicPage.request.get(`${appUrl}/api/media/${draftMapId}`)).status()).toBe(404)
    })
  } finally {
    if (uploadedMediaIds.length > 0) {
      const cleanupContext = await browser.newContext()
      try {
        const cleanupPage = await cleanupContext.newPage()
        const signIn = await cleanupPage.request.post(`${appUrl}/api/auth/sign-in/email`, {
          data: { email: testOwner.email, password: testOwner.password },
        })
        expect(signIn.status()).toBe(200)
        for (const mediaId of uploadedMediaIds) {
          const deletion = await cleanupPage.request.delete(`${appUrl}/api/admin/media/${mediaId}`)
          expect(deletion.ok()).toBe(true)
        }
      } finally {
        await cleanupContext.close()
      }
    }
  }
})

test('profile tech stack and experience save, publish, validate, and keep drafts private', async ({
  browser,
}) => {
  const cmsProfile = {
    ...syntheticProfile,
    techStack: [
      {
        id: 'frontend',
        label: { id: 'Frontend CMS', en: 'Frontend CMS' },
        items: ['React CMS', 'TypeScript CMS'],
      },
      {
        id: 'backend',
        label: { id: 'Backend CMS', en: 'Backend CMS' },
        items: ['Node CMS'],
      },
      {
        id: 'architecture',
        label: { id: 'Arsitektur CMS', en: 'Architecture CMS' },
        items: ['Testing CMS'],
      },
      {
        id: 'infra',
        label: { id: 'Infra CMS', en: 'Infra CMS' },
        items: ['Docker CMS'],
      },
    ],
    experience: [
      {
        id: 'cms-saved',
        period: { id: '2025 — Sekarang', en: '2025 — Present' },
        role: { id: 'Peran CMS', en: 'CMS Role' },
        company: { id: 'Perusahaan CMS', en: 'CMS Company' },
        description: { id: 'Deskripsi CMS tersimpan.', en: 'Saved CMS description.' },
      },
    ],
  }
  const ownerContext = await browser.newContext()
  try {
    const ownerPage = await ownerContext.newPage()
    const signIn = await ownerPage.request.post(`${appUrl}/api/auth/sign-in/email`, {
      data: { email: testOwner.email, password: testOwner.password },
    })
    expect(signIn.status()).toBe(200)
    await withPreservedProfileState(async ({ clearPublication }) => {
      await clearPublication()
      await ownerPage.goto(`${appUrl}/admin/profile`)
      await expect(ownerPage.getByRole('heading', { name: 'Tech Stack' })).toBeVisible()
      await expect(
        ownerPage.getByRole('button', { name: /Tambah pengalaman|Add experience/ }),
      ).toBeVisible()

      expect((await ownerPage.request.put(profileUrl, { data: cmsProfile })).status()).toBe(200)
      await ownerPage.goto(`${appUrl}/admin/profile`)
      await expect(ownerPage.locator('#profile-experience-0-period-id')).toHaveValue(
        '2025 — Sekarang',
      )
      const experienceSection = ownerPage.locator(
        'section[aria-labelledby="profile-experience-heading"]',
      )
      await ownerPage.getByRole('button', { name: /Tambah pengalaman|Add experience/ }).click()
      await expect(ownerPage.locator('#profile-experience-1-period-id')).toBeVisible()
      await experienceSection.getByRole('button', { name: /^(Naik|Move up) 2$/ }).click()
      await experienceSection.getByRole('button', { name: /^(Hapus|Remove) 1$/ }).click()
      await expect(
        experienceSection.getByRole('button', { name: /^(Naik|Move up) 2$/ }),
      ).toHaveCount(0)
      await expect(ownerPage.locator('#profile-experience-0-period-id')).toHaveValue(
        '2025 — Sekarang',
      )
      expect((await ownerPage.request.post(`${profileUrl}/publish`)).status()).toBe(200)

      const publicPage = await ownerContext.newPage()
      await publicPage.goto(`${appUrl}/id`, { waitUntil: 'networkidle' })
      await expect(publicPage.locator('#stack dt')).toHaveText([
        'Frontend CMS',
        'Backend CMS',
        'Arsitektur CMS',
        'Infra CMS',
      ])
      const stackItems = publicPage.locator('#stack dl > div')
      await expect(stackItems.nth(0).locator('dd')).toContainText('React CMS')
      await expect(stackItems.nth(0).locator('dd')).toContainText('TypeScript CMS')
      await expect(stackItems.nth(1).locator('dd')).toContainText('Node CMS')
      await expect(stackItems.nth(2).locator('dd')).toContainText('Testing CMS')
      await expect(stackItems.nth(3).locator('dd')).toContainText('Docker CMS')
      await expect(publicPage.locator('#experience ol > li')).toHaveCount(1)
      await expect(publicPage.locator('#experience')).toContainText('Peran CMS · Perusahaan CMS')
      await expect(publicPage.locator('#experience')).toContainText('Deskripsi CMS tersimpan.')
      const periodFontSize = await publicPage
        .locator('#experience')
        .getByTestId('experience-period')
        .evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize))
      expect(periodFontSize).toBeGreaterThanOrEqual(14)

      const changedProfile = {
        ...cmsProfile,
        techStack: [
          {
            ...cmsProfile.techStack[0],
            label: { id: 'Frontend Draft', en: 'Frontend Draft' },
            items: ['React Draft'],
          },
          ...cmsProfile.techStack.slice(1),
        ],
        experience: [
          {
            ...cmsProfile.experience[0],
            role: { id: 'Peran Draft', en: 'Draft Role' },
          },
        ],
      }
      expect((await ownerPage.request.put(profileUrl, { data: changedProfile })).status()).toBe(200)
      await publicPage.goto(`${appUrl}/id`, { waitUntil: 'networkidle' })
      await expect(publicPage.locator('#stack dt').first()).toHaveText('Frontend CMS')
      await expect(publicPage.locator('#experience')).not.toContainText('Peran Draft')

      await ownerPage.goto(`${appUrl}/admin/profile/preview`)
      await expect(ownerPage.locator('#stack dt').first()).toHaveText('Frontend Draft')
      await expect(ownerPage.locator('#experience')).toContainText('Peran Draft')

      const tooManyItems = {
        ...cmsProfile,
        techStack: cmsProfile.techStack.map((row, index) =>
          index === 0
            ? { ...row, items: Array.from({ length: 9 }, (_, item) => `Item ${item}`) }
            : row,
        ),
      }
      const itemsResponse = await ownerPage.request.put(profileUrl, { data: tooManyItems })
      expect(itemsResponse.status()).toBe(400)
      expect(await itemsResponse.json()).toMatchObject({
        errors: expect.arrayContaining([expect.objectContaining({ field: 'techStack.0.items' })]),
      })

      const tooManyEntries = {
        ...cmsProfile,
        experience: Array.from({ length: 13 }, (_, index) => ({
          ...cmsProfile.experience[0],
          id: `cms-${index}`,
        })),
      }
      const entriesResponse = await ownerPage.request.put(profileUrl, { data: tooManyEntries })
      expect(entriesResponse.status()).toBe(400)
      expect(await entriesResponse.json()).toMatchObject({
        errors: expect.arrayContaining([expect.objectContaining({ field: 'experience' })]),
      })
    })
  } finally {
    await ownerContext.close()
  }
})

test('profile contact buttons validate, publish, reorder, and keep drafts private', async ({
  browser,
}) => {
  const configuredButtons = [
    {
      id: 'cta-email',
      label: { id: 'Email saya', en: 'Email me' },
      kind: 'email',
      href: 'sample-profile@example.com',
      enabled: true,
    },
    {
      id: 'cta-github',
      label: { id: 'GitHub', en: 'GitHub' },
      kind: 'github',
      href: 'https://github.com/sample-profile-test',
      enabled: true,
    },
    {
      id: 'cta-custom',
      label: { id: 'Portofolio', en: 'Portfolio' },
      kind: 'custom',
      href: 'https://example.com/portfolio',
      enabled: true,
    },
    {
      id: 'cta-disabled',
      label: { id: 'Tidak Aktif', en: 'Disabled' },
      kind: 'custom',
      href: 'https://example.com/disabled',
      enabled: false,
    },
  ]
  const configuredProfile = { ...syntheticProfile, contactButtons: configuredButtons }
  const ownerContext = await browser.newContext()
  try {
    const ownerPage = await ownerContext.newPage()
    const signIn = await ownerPage.request.post(`${appUrl}/api/auth/sign-in/email`, {
      data: { email: testOwner.email, password: testOwner.password },
    })
    expect(signIn.status()).toBe(200)
    await withPreservedProfileState(async ({ clearPublication }) => {
      await clearPublication()
      expect((await ownerPage.request.put(profileUrl, { data: configuredProfile })).status()).toBe(
        200,
      )

      await ownerPage.goto(`${appUrl}/admin/profile`)
      await expect(
        ownerPage.getByRole('heading', { name: /Tombol Contact|Contact buttons/ }),
      ).toBeVisible()
      await expect(
        ownerPage.getByRole('button', { name: /Tambah tombol|Add button/ }),
      ).toBeVisible()
      await ownerPage.getByRole('button', { name: /Tambah tombol|Add button/ }).click()
      await expect(ownerPage.locator('#profile-contact-button-4-label-id')).toBeVisible()
      await ownerPage.getByRole('button', { name: /^(Hapus|Remove) 5$/ }).click()
      await expect(ownerPage.locator('#profile-contact-button-4-label-id')).toHaveCount(0)
      await expect(ownerPage.locator('#profile-contact-button-0-label-id')).toHaveValue(
        'Email saya',
      )
      const contactButtonsSection = ownerPage.locator(
        'section[aria-labelledby="profile-contact-buttons-heading"]',
      )
      await contactButtonsSection.getByRole('button', { name: /^(Naik|Move up) 2$/ }).click()
      await contactButtonsSection.getByRole('button', { name: /^(Turun|Move down) 1$/ }).click()
      await expect(ownerPage.locator('#profile-contact-button-0-label-id')).toHaveValue(
        'Email saya',
      )

      expect((await ownerPage.request.post(`${profileUrl}/publish`)).status()).toBe(200)
      const publicPage = await ownerContext.newPage()
      await publicPage.goto(`${appUrl}/id`, { waitUntil: 'networkidle' })
      const contact = publicPage.locator('#contact')
      const buttons = contact.getByTestId('contact-button')
      await expect(buttons).toHaveCount(4)
      await expect(buttons.nth(0)).toHaveAttribute('href', `mailto:${configuredButtons[0].href}`)
      await expect(buttons.nth(0)).toHaveClass(/bg-editorial-ink/)
      await expect(buttons.nth(1)).toHaveAttribute('href', configuredButtons[1].href)
      await expect(buttons.nth(1)).toHaveAttribute('target', '_blank')
      await expect(buttons.nth(2)).toHaveAttribute('href', configuredButtons[2].href)
      await expect(buttons.nth(3)).toBeDisabled()
      expect(await buttons.nth(3).evaluate((element) => element.getAttribute('href'))).toBeNull()

      const changedButtons = configuredButtons.map((button, index) =>
        index === 0 ? { ...button, label: { id: 'Email Draft', en: 'Draft Email' } } : button,
      )
      expect(
        (
          await ownerPage.request.put(profileUrl, {
            data: { ...configuredProfile, contactButtons: changedButtons },
          })
        ).status(),
      ).toBe(200)
      await publicPage.goto(`${appUrl}/id`, { waitUntil: 'networkidle' })
      await expect(publicPage.locator('#contact')).toContainText('Email saya')
      await expect(publicPage.locator('#contact')).not.toContainText('Email Draft')
      await ownerPage.goto(`${appUrl}/admin/profile/preview`)
      await expect(ownerPage.locator('#contact')).toContainText('Email Draft')

      const invalidEmail = await ownerPage.request.put(profileUrl, {
        data: {
          ...configuredProfile,
          contactButtons: [
            { ...configuredButtons[0], href: 'not-an-email' },
            ...configuredButtons.slice(1),
          ],
        },
      })
      expect(invalidEmail.status()).toBe(400)
      expect(await invalidEmail.json()).toMatchObject({
        errors: expect.arrayContaining([
          expect.objectContaining({ field: 'contactButtons.0.href' }),
        ]),
      })
      const invalidGithub = await ownerPage.request.put(profileUrl, {
        data: {
          ...configuredProfile,
          contactButtons: [
            configuredButtons[0],
            { ...configuredButtons[1], href: 'https://gitlab.com/example' },
            ...configuredButtons.slice(2),
          ],
        },
      })
      expect(invalidGithub.status()).toBe(400)
      expect(await invalidGithub.json()).toMatchObject({
        errors: expect.arrayContaining([
          expect.objectContaining({ field: 'contactButtons.1.href' }),
        ]),
      })
      const tooManyButtons = await ownerPage.request.put(profileUrl, {
        data: {
          ...configuredProfile,
          contactButtons: Array.from({ length: 7 }, (_, index) => ({
            ...configuredButtons[3],
            id: `cta-${index}`,
          })),
        },
      })
      expect(tooManyButtons.status()).toBe(400)
      expect(await tooManyButtons.json()).toMatchObject({
        errors: expect.arrayContaining([expect.objectContaining({ field: 'contactButtons' })]),
      })

      const cvProfile = {
        ...configuredProfile,
        contactButtons: [
          ...configuredButtons.slice(0, 3),
          { ...configuredButtons[3], kind: 'cv', href: '', enabled: true },
        ],
      }
      expect((await ownerPage.request.put(profileUrl, { data: cvProfile })).status()).toBe(200)
      const cvPublish = await ownerPage.request.post(`${profileUrl}/publish`)
      expect(cvPublish.status()).toBe(400)
      expect(await cvPublish.json()).toMatchObject({
        errors: expect.arrayContaining([expect.objectContaining({ field: 'cvMediaId' })]),
      })
    })
  } finally {
    await ownerContext.close()
  }
})

test('contact shows link-only copy without an email address', async ({ browser }) => {
  const linksOnlyProfile = {
    ...syntheticProfile,
    contact: { ...syntheticProfile.contact, email: '' },
    contactButtons: syntheticProfile.contactButtons.filter((button) => button.kind !== 'email'),
  }
  const ownerContext = await browser.newContext()
  try {
    const ownerPage = await ownerContext.newPage()
    const signIn = await ownerPage.request.post(`${appUrl}/api/auth/sign-in/email`, {
      data: { email: testOwner.email, password: testOwner.password },
    })
    expect(signIn.status()).toBe(200)
    await withPreservedProfileState(async ({ clearPublication }) => {
      await clearPublication()
      expect((await ownerPage.request.put(profileUrl, { data: linksOnlyProfile })).status()).toBe(
        200,
      )
      expect((await ownerPage.request.post(`${profileUrl}/publish`)).status()).toBe(200)
      const page = await ownerContext.newPage()
      await page.goto(`${appUrl}/id`, { waitUntil: 'networkidle' })
      const contact = page.locator('#contact')
      await expect(contact).toHaveCount(1)
      await expect(contact).toContainText('Hubungi saya lewat tautan di bawah.')
      await expect(contact.getByRole('link', { name: 'Email saya' })).toHaveCount(0)
      await expect(contact.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute(
        'href',
        syntheticProfile.contact.github,
      )
      await expect(contact.getByRole('link', { name: 'LinkedIn', exact: true })).toHaveAttribute(
        'href',
        syntheticProfile.contact.linkedin,
      )
    })
  } finally {
    await ownerContext.close()
  }
})
