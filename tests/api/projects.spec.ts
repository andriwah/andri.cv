import { expect, test } from '@playwright/test'
import type { APIRequestContext, Page } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { Pool } from 'pg'

import { testNonOwner, testOwner } from '../fixtures/auth-accounts'
import { readPublicDataSafely } from '../../src/modules/projects/server/projects.server'

const appUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'
const testDatabaseUrl = process.env.DATABASE_URL_TEST
if (!testDatabaseUrl) throw new Error('DATABASE_URL_TEST is required for project API tests.')
const testDatabase = new URL(testDatabaseUrl)
if (
  !['localhost', '127.0.0.1', '::1', '[::1]'].includes(testDatabase.hostname) ||
  testDatabase.pathname !== '/andri_test'
) {
  throw new Error('Project API tests are restricted to the local andri_test database.')
}
const cleanupIds: string[] = []
const cleanupPool = new Pool({ connectionString: testDatabaseUrl })
const signIn = async (context: APIRequestContext, account: typeof testOwner) =>
  context.post(`${appUrl}/api/auth/sign-in/email`, {
    data: { email: account.email, password: account.password },
    headers: { origin: appUrl, 'x-forwarded-for': '198.51.100.42' },
  })

const parseId = (value: unknown): string | null =>
  typeof value === 'object' && value !== null && 'id' in value && typeof value.id === 'string'
    ? value.id
    : null

const readProjectPreviewGeometry = async (page: Page) =>
  page.evaluate(() => {
    const viewportWidth = document.documentElement.clientWidth
    const elements = Array.from(document.querySelectorAll('body *'))
    const overflowingElements = elements.flatMap((element) => {
      const rect = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      if (
        rect.right <= viewportWidth + 0.5 &&
        rect.left >= -0.5 &&
        element.scrollWidth <= element.clientWidth + 0.5
      )
        return []
      return [
        {
          tag: element.tagName.toLowerCase(),
          id: element.id,
          className: typeof element.className === 'string' ? element.className : '',
          text: element.textContent.trim().slice(0, 80),
          left: rect.left,
          right: rect.right,
          width: rect.width,
          cssWidth: style.width,
          minWidth: style.minWidth,
          maxWidth: style.maxWidth,
          marginInline: `${style.marginLeft} ${style.marginRight}`,
          paddingInline: `${style.paddingLeft} ${style.paddingRight}`,
          overflowX: style.overflowX,
          overflowWrap: style.overflowWrap,
          whiteSpace: style.whiteSpace,
          fontSize: style.fontSize,
          letterSpacing: style.letterSpacing,
          scrollWidth: element.scrollWidth,
          clientWidth: element.clientWidth,
        },
      ]
    })
    const rectFor = (selector: string) => {
      const element = document.querySelector(selector)
      if (!element) throw new Error(`Preview geometry target ${selector} is missing.`)
      const { left, right, width } = element.getBoundingClientRect()
      return {
        left,
        right,
        width,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
      }
    }
    return {
      viewportWidth,
      documentWidth: document.documentElement.scrollWidth,
      main: rectFor('main'),
      article: rectFor('article'),
      heading: rectFor('article h1'),
      summary: rectFor('.project-summary'),
      prose: rectFor('.project-prose'),
      overflowingElements: overflowingElements.slice(0, 12),
    }
  })

const translation = (
  locale: 'id' | 'en',
  slug: string,
  title: string,
  summary: string,
  bodyText: string,
) => ({
  locale,
  slug,
  title,
  summary,
  body: {
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: bodyText }] }],
  },
})

test.afterAll(async () => {
  try {
    await cleanupPool.query(
      `delete from projects where id = any($1::uuid[]) or id in (select project_id from project_drafts where title like 'Synthetic case %' or title like 'Unpublished edit %' or title like 'UI test %')`,
      [cleanupIds],
    )
  } finally {
    await cleanupPool.end()
  }
})

test('public page reads return a safe unavailable state when the database rejects a query', async () => {
  const result = await readPublicDataSafely(async () => {
    throw new Error('sensitive database connection detail')
  })
  expect(result).toEqual({ status: 'unavailable' })
  expect(JSON.stringify(result)).not.toContain('sensitive database connection detail')
})

test('project lifecycle isolates private drafts from bilingual published snapshots', async ({
  playwright,
  page,
}) => {
  const owner = await playwright.request.newContext({ baseURL: appUrl })
  const signInResponse = await signIn(owner, testOwner)
  expect(signInResponse.status()).toBe(200)
  const marker = randomUUID()
  const initial = `Synthetic case ${marker}`
  const idSlug = `sintetis-${marker}`
  const enSlug = `synthetic-${marker}`
  const createResponse = await owner.post('/api/admin/projects', { data: { featured: true } })
  expect(createResponse.status()).toBe(201)
  const projectId = parseId(await createResponse.json())
  expect(projectId).not.toBeNull()
  if (!projectId) throw new Error('Project API did not return an identifier.')
  cleanupIds.push(projectId)

  const missingTranslationPublish = await owner.post(`/api/admin/projects/${projectId}/publish`)
  expect(missingTranslationPublish.status()).toBe(400)
  const missingTranslationErrors: unknown = await missingTranslationPublish.json()
  expect(missingTranslationErrors).toMatchObject({ error: 'validation_failed' })
  if (
    typeof missingTranslationErrors === 'object' &&
    missingTranslationErrors !== null &&
    'fields' in missingTranslationErrors
  )
    expect(missingTranslationErrors.fields).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ locale: 'id', field: 'title' }),
        expect.objectContaining({ locale: 'en', field: 'title' }),
      ]),
    )
  else throw new Error('Publish validation did not return field errors.')
  const previewBeforePublish = await owner.get(`/api/admin/projects/${projectId}/preview/id`)
  expect(previewBeforePublish.status()).toBe(200)
  const incompleteDraft = await owner.put(`/api/admin/projects/${projectId}`, {
    data: {
      featured: false,
      translations: [
        {
          ...translation('id', '', '', '', ''),
          body: { type: 'doc', content: [{ type: 'paragraph' }] },
        },
        {
          ...translation('en', '', '', '', ''),
          body: { type: 'doc', content: [{ type: 'paragraph' }] },
        },
      ],
    },
  })
  expect(incompleteDraft.status()).toBe(200)
  expect((await owner.post(`/api/admin/projects/${projectId}/publish`)).status()).toBe(400)
  const invalidBodyResponse = await owner.put(`/api/admin/projects/${projectId}`, {
    data: {
      featured: false,
      translations: [
        {
          ...translation('id', idSlug, initial, 'Ringkasan sintetis', 'Synthetic'),
          body: { type: 'doc', content: [{ type: 'script', text: 'unsafe' }] },
        },
        {
          ...translation('en', enSlug, initial, 'Synthetic summary', 'Synthetic body'),
          body: { type: 'doc', content: [{ type: 'script', text: 'unsafe' }] },
        },
      ],
    },
  })
  expect(invalidBodyResponse.status()).toBe(400)
  expect(await invalidBodyResponse.json()).toMatchObject({
    error: 'validation_failed',
    fields: expect.arrayContaining([
      { locale: 'id', field: 'body', message: 'Isi editor tidak valid.' },
      { locale: 'en', field: 'body', message: 'Editor content is invalid.' },
    ]),
  })

  const saveResponse = await owner.put(`/api/admin/projects/${projectId}`, {
    data: {
      featured: true,
      translations: [
        translation(
          'id',
          idSlug,
          initial,
          'Ringkasan sintetis untuk pengujian.',
          'Isi sintetis versi Indonesia.',
        ),
        translation(
          'en',
          enSlug,
          initial,
          'Synthetic summary for testing.',
          'Synthetic English project body.',
        ),
      ],
    },
  })
  expect(saveResponse.status()).toBe(200)
  const reloadedDraft = await owner.get(`/api/admin/projects/${projectId}`)
  expect(reloadedDraft.status()).toBe(200)
  expect(await reloadedDraft.text()).toContain(initial)

  for (const locale of ['id', 'en'] as const) {
    const localePreview = await owner.get(`/api/admin/projects/${projectId}/preview/${locale}`)
    expect(localePreview.status()).toBe(200)
    const publicList = await owner.get(`/api/projects/${locale}`)
    expect(await publicList.text()).not.toContain(marker)
  }

  const publishResponse = await owner.post(`/api/admin/projects/${projectId}/publish`)
  expect(publishResponse.status(), await publishResponse.text()).toBe(200)
  for (const [locale, slug, bodyText] of [
    ['id', idSlug, 'Isi sintetis versi Indonesia.'],
    ['en', enSlug, 'Synthetic English project body.'],
  ] as const) {
    const detailResponse = await owner.get(`/api/projects/${locale}/${slug}`)
    expect(detailResponse.status()).toBe(200)
    const detail = (await detailResponse.json()) as {
      title: string
      featured: boolean
      body: { content: Array<{ content?: Array<{ text?: string }> }> }
    }
    expect(detail.title).toBe(initial)
    expect(detail.featured).toBe(true)
    expect(detail.body.content[0]?.content?.[0]?.text).toBe(bodyText)
    const publicList = await (await owner.get(`/api/projects/${locale}`)).json()
    expect(publicList).toContainEqual(expect.objectContaining({ slug, featured: true }))
  }
  await page.goto(`${appUrl}/id/projects/${idSlug}`)
  await expect(page.locator('html')).toHaveAttribute('lang', 'id')
  await page.keyboard.press('Tab')
  const skipLink = page.getByRole('link', { name: 'Langsung ke konten' })
  await expect(skipLink).toBeFocused()
  await expect(skipLink).toHaveAttribute('href', '#main-content')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(`${appUrl}/id/projects/${idSlug}#main-content`)
  await expect(page.locator('main#main-content')).toHaveCount(1)
  await expect(page.getByRole('heading', { name: initial })).toBeVisible()
  await expect(page.getByText('Isi sintetis versi Indonesia.')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Beranda', exact: true })).toHaveAttribute(
    'href',
    '/id',
  )
  await expect(page.getByRole('link', { name: 'Proyek', exact: true })).toHaveAttribute(
    'href',
    '/id/projects',
  )
  await expect(page.getByRole('link', { name: 'Proyek', exact: true })).toHaveAttribute('href')
  await expect(page.locator('.public-article footer a')).toContainText('Semua proyek')
  await page.getByRole('link', { name: 'EN', exact: true }).click()
  await expect(page).toHaveURL(`${appUrl}/en/projects/${enSlug}`)
  await expect(page.locator('.public-article footer a')).toContainText('All projects')
  await page.goto(`${appUrl}/en/projects/${enSlug}`)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByText('Synthetic English project body.')).toBeVisible()
  await page.getByRole('link', { name: 'Home', exact: true }).click()
  await expect(page).toHaveURL(`${appUrl}/en`)
  await page
    .locator('.editorial-header nav')
    .getByRole('link', { name: 'Projects', exact: true })
    .click()
  await expect(page).toHaveURL(`${appUrl}/en/projects`)
  await page.goto(`${appUrl}/id/projects/${idSlug}`)

  const changedTitle = `Unpublished edit ${marker}`
  const changedDraft = await owner.put(`/api/admin/projects/${projectId}`, {
    data: {
      featured: false,
      translations: [
        translation(
          'id',
          idSlug,
          changedTitle,
          'Draft baru untuk pengujian.',
          'Draf Indonesia berubah.',
        ),
        translation('en', enSlug, changedTitle, 'New synthetic draft.', 'English draft changed.'),
      ],
    },
  })
  expect(changedDraft.status()).toBe(200)
  const unchangedPublic = await owner.get(`/api/projects/id/${idSlug}`)
  expect((await unchangedPublic.json()).title).toBe(initial)
  expect((await unchangedPublic.json()).featured).toBe(true)
  for (const locale of ['id', 'en'] as const) {
    const publicList = await (await owner.get(`/api/projects/${locale}`)).json()
    const slug = locale === 'id' ? idSlug : enSlug
    const item = Array.isArray(publicList)
      ? publicList.find(
          (entry) =>
            typeof entry === 'object' && entry !== null && 'slug' in entry && entry.slug === slug,
        )
      : undefined
    expect(item?.featured).toBe(true)
  }
  await page.reload()
  await expect(page.getByRole('heading', { name: initial })).toBeVisible()
  const changedSlugResponse = await owner.put(`/api/admin/projects/${projectId}`, {
    data: {
      featured: false,
      translations: [
        translation('id', `${idSlug}-changed`, changedTitle, 'Ringkasan', 'Isi'),
        translation('en', enSlug, changedTitle, 'Summary', 'Body'),
      ],
    },
  })
  expect(changedSlugResponse.status()).toBe(200)
  const changedIdSlug = `${idSlug}-changed`
  expect((await owner.get(`/api/projects/id/${idSlug}`)).status()).toBe(200)
  expect((await owner.get(`/api/projects/id/${changedIdSlug}`)).status()).toBe(404)

  const republish = await owner.post(`/api/admin/projects/${projectId}/publish`)
  expect(republish.status()).toBe(200)
  const previousSlug = await owner.get(`/id/projects/${idSlug}`, { maxRedirects: 0 })
  expect(previousSlug.status()).toBe(308)
  expect(previousSlug.headers().location).toBe(`/id/projects/${changedIdSlug}`)
  expect((await owner.get(`/api/projects/id/${idSlug}`)).status()).toBe(404)
  for (const locale of ['id', 'en'] as const) {
    const slug = locale === 'id' ? changedIdSlug : enSlug
    const detail = await (await owner.get(`/api/projects/${locale}/${slug}`)).json()
    expect(detail.title).toBe(changedTitle)
    expect(detail.featured).toBe(false)
    const publicList = await (await owner.get(`/api/projects/${locale}`)).json()
    expect(publicList).toContainEqual(expect.objectContaining({ slug, featured: false }))
  }

  const duplicate = await owner.post('/api/admin/projects', { data: { featured: false } })
  const duplicateId = parseId(await duplicate.json())
  expect(duplicateId).not.toBeNull()
  if (!duplicateId) throw new Error('Duplicate-project setup did not return an identifier.')
  cleanupIds.push(duplicateId)
  const duplicateSlug = await owner.put(`/api/admin/projects/${duplicateId}`, {
    data: {
      featured: false,
      translations: [
        translation('id', idSlug, `Duplicate ${marker}`, 'Ringkasan', 'Isi'),
        translation('en', `other-${marker}`, `Duplicate ${marker}`, 'Summary', 'Body'),
      ],
    },
  })
  expect(duplicateSlug.status(), await duplicateSlug.text()).toBe(409)
  await owner.post(`/api/admin/projects/${projectId}/unpublish`)
  for (const locale of ['id', 'en'] as const) {
    const hidden = await owner.get(
      `/api/projects/${locale}/${locale === 'id' ? changedIdSlug : enSlug}`,
    )
    expect(hidden.status()).toBe(404)
    const publicList = await owner.get(`/api/projects/${locale}`)
    expect(await publicList.text()).not.toContain(marker)
  }
  expect((await owner.get(`/id/projects/${idSlug}`)).status()).toBe(404)
  expect((await owner.get(`/id/projects/${changedIdSlug}`)).status()).toBe(404)
  await owner.dispose()
})

test('anonymous and non-owner callers cannot read draft or private preview endpoints', async ({
  playwright,
}) => {
  const anonymous = await playwright.request.newContext({ baseURL: appUrl })
  expect((await anonymous.get('/api/admin/projects')).status()).toBe(401)
  expect(
    (await anonymous.post('/api/admin/projects', { data: { featured: false } })).status(),
  ).toBe(401)
  expect(
    (
      await anonymous.get('/api/admin/projects/00000000-0000-4000-8000-000000000000/preview/id')
    ).status(),
  ).toBe(401)
  await anonymous.dispose()

  const visitor = await playwright.request.newContext({ baseURL: appUrl })
  const signInResponse = await signIn(visitor, testNonOwner)
  expect(signInResponse.status()).toBe(200)
  expect((await visitor.get('/api/admin/projects')).status()).toBe(403)
  expect(
    (
      await visitor.get('/api/admin/projects/00000000-0000-4000-8000-000000000000/preview/id')
    ).status(),
  ).toBe(403)
  await visitor.dispose()
})

test('localized public routes render explicit language URLs and do not expose draft data', async ({
  page,
  request,
}) => {
  await page.goto(`${appUrl}/id/projects`)
  await expect(page.locator('html')).toHaveAttribute('lang', 'id')
  await expect(page.getByRole('heading', { name: 'Proyek', exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'EN', exact: true }).click()
  await expect(page).toHaveURL(`${appUrl}/en/projects`)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByRole('heading', { name: /^(Projects|Proyek)$/ })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('href', '/en')
  await expect(page.getByRole('link', { name: 'Projects', exact: true })).toHaveAttribute('href')
  await page.getByRole('link', { name: 'Projects', exact: true }).click()
  await expect(page).toHaveURL(`${appUrl}/en/projects`)
  await page.getByRole('link', { name: 'ID', exact: true }).click()
  await expect(page).toHaveURL(`${appUrl}/id/projects`)
  const missingProjectUrl = `${appUrl}/id/projects/missing-${randomUUID()}`
  const missingProjectResponse = await request.get(missingProjectUrl)
  expect(missingProjectResponse.status()).toBe(404)
  await page.goto(missingProjectUrl)
  await expect(page.getByText('Halaman ini tidak ada.')).toBeVisible()
})

test('owner can create, save, preview, and publish a project in the admin editor', async ({
  page,
  request,
}, testInfo) => {
  const marker = randomUUID()
  const idTitle = 'Judul awal uji Wave 15'
  const enTitle = 'Initial Wave 15 test title'
  await page.goto(`${appUrl}/login`)
  await page.getByLabel(/Email/).fill(testOwner.email)
  await page.getByLabel(/Password|Kata sandi/).fill(testOwner.password)
  await page.getByRole('button', { name: /Sign in|Masuk/ }).click()
  await expect(page).toHaveURL(`${appUrl}/admin`)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
  await page.getByRole('link', { name: /^(Projects|Proyek)$/ }).click()
  await expect(page).toHaveURL(`${appUrl}/admin/projects`)
  await expect(page.getByRole('heading', { name: /^(Projects|Proyek)$/ })).toBeVisible()
  await page.getByRole('link', { name: /Create project|Buat proyek/ }).click()
  const projectCreated = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/admin/projects') && response.request().method() === 'POST',
  )
  await page.getByRole('button', { name: /Create project|Buat proyek/, exact: true }).click()
  const createResponse = await projectCreated
  const createdProjectId = parseId(await createResponse.json())
  if (!createdProjectId) throw new Error('The project create endpoint returned no identifier.')
  cleanupIds.push(createdProjectId)
  await expect(page.getByRole('heading', { name: /Edit project|Edit proyek/ })).toBeVisible()
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.screenshot({
    path: testInfo.outputPath('brief-gap-admin-desktop.png'),
    fullPage: true,
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({
    path: testInfo.outputPath('brief-gap-admin-mobile.png'),
    fullPage: true,
  })
  await page.setViewportSize({ width: 1440, height: 1000 })
  const publishButton = page.getByRole('button', { name: /^(Publish|Publikasikan)$/ })
  const titles = page.getByLabel(/^(Title|Judul)$/)
  const saveDraft = async (expectedIdTitle?: string) => {
    const saved = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/admin/projects/' + createdProjectId) &&
        response.request().method() === 'PUT',
      { timeout: 8_000 },
    )
    await page.getByRole('button', { name: /Save draft|Simpan draft/ }).click()
    const response = await saved
    expect(response.status()).toBe(200)
    if (expectedIdTitle) {
      const payload: unknown = JSON.parse(response.request().postData() ?? 'null')
      expect(payload).toMatchObject({
        translations: expect.arrayContaining([
          expect.objectContaining({ locale: 'id', title: expectedIdTitle }),
        ]),
      })
      const reloadedDraft = await page
        .context()
        .request.get(appUrl + '/api/admin/projects/' + createdProjectId)
      expect(await reloadedDraft.text()).toContain(expectedIdTitle)
    }
    await expect(page.getByText(/Draft saved\.|Draft tersimpan\./)).toBeVisible()
  }
  const saveDraftWithDelayedResponse = async () => {
    let releaseResponse = () => {}
    let confirmResponseHeld = () => {}
    const allowResponse = new Promise<void>((resolve) => {
      releaseResponse = resolve
    })
    const responseHeld = new Promise<void>((resolve) => {
      confirmResponseHeld = resolve
    })
    const draftEndpoint = '**/api/admin/projects/' + createdProjectId
    await page.route(draftEndpoint, async (route) => {
      if (route.request().method() !== 'PUT') {
        await route.continue()
        return
      }
      confirmResponseHeld()
      await allowResponse
      await route.continue()
    })
    const saved = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/admin/projects/' + createdProjectId) &&
        response.request().method() === 'PUT',
      { timeout: 8_000 },
    )
    try {
      await page.getByRole('button', { name: /Save draft|Simpan draft/ }).click()
      await responseHeld
      await expect(titles.nth(0)).toBeDisabled()
      await expect(page.locator('.editor-surface').nth(0)).toHaveAttribute(
        'contenteditable',
        'false',
      )
      await expect(publishButton).toBeDisabled()
    } finally {
      releaseResponse()
    }
    const response = await saved
    expect(response.status()).toBe(200)
    await expect(titles.nth(0)).toHaveValue(idTitle)
    await expect(page.locator('.editor-surface').nth(0)).toContainText(
      'Isi sintetis untuk preview.',
    )
    const reloadedDraft = await page
      .context()
      .request.get(appUrl + '/api/admin/projects/' + createdProjectId)
    expect(await reloadedDraft.text()).toContain(idTitle)
    await expect(page.getByText(/Draft saved\.|Draft tersimpan\./)).toBeVisible()
    await page.unroute(draftEndpoint)
  }

  await publishButton.click()
  await expect(page.locator('#id-title-error')).toContainText('Lengkapi judul Bahasa Indonesia')
  await expect(page.locator('#en-title-error')).toContainText('Complete the English title')

  await titles.nth(0).fill('x'.repeat(121))
  await page.getByRole('button', { name: /Save draft|Simpan draft/ }).click()
  await expect(page.locator('#id-title-error')).toContainText('Judul maksimal 120 karakter.')
  await titles.nth(0).fill(idTitle)
  await titles.nth(1).fill('x'.repeat(121))
  await page.getByRole('button', { name: /Save draft|Simpan draft/ }).click()
  await expect(page.locator('#en-title-error')).toContainText(
    'Title must be 120 characters or fewer.',
  )
  await titles.nth(1).fill(enTitle)
  const summaries = page.getByLabel(/Summary|Ringkasan/)
  await summaries
    .nth(0)
    .fill('Ringkasan proyek sintetis yang sama untuk tangkapan sebelum dan sesudah.')
  const slugs = page.getByLabel('Slug')
  await slugs.nth(0).fill(`ui-id-${marker}`)
  await page.locator('[contenteditable="true"]').nth(0).fill('Isi sintetis untuk preview.')
  await saveDraft(idTitle)
  await expect(publishButton).toBeEnabled()
  await publishButton.click()
  await expect(page.locator('#en-summary-error')).toContainText('Complete the English summary')
  await expect(page.locator('#en-slug-error')).toContainText('Complete the English slug')
  await expect(page.locator('#en-body-error')).toContainText('Complete the English content')
  await expect(page.locator('#project-en-body')).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('#project-en-body')).toHaveAttribute(
    'aria-describedby',
    'en-body-error',
  )
  await expect(page.locator('#en-body-error')).toBeVisible()

  await summaries.nth(1).fill('The same synthetic project summary for before and after captures.')
  await slugs.nth(1).fill(`ui-en-${marker}`)
  await page.locator('[contenteditable="true"]').nth(1).fill('Synthetic content for preview.')
  const draftEndpoint = '**/api/admin/projects/' + createdProjectId
  await page.route(draftEndpoint, async (route) => {
    if (route.request().method() !== 'PUT') {
      await route.continue()
      return
    }
    await route.fulfill({
      status: 422,
      contentType: 'application/json',
      body: JSON.stringify({
        fields: [{ locale: 'en', field: 'body', message: 'Server rejected English content.' }],
      }),
    })
  })
  const rejectedSave = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/admin/projects/' + createdProjectId) &&
      response.request().method() === 'PUT',
  )
  await page.getByRole('button', { name: /Save draft|Simpan draft/ }).click()
  expect((await rejectedSave).status()).toBe(422)
  await expect(page.locator('#project-en-body')).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('#project-en-body')).toHaveAttribute(
    'aria-describedby',
    'en-body-error',
  )
  await expect(page.locator('#en-body-error')).toContainText('Server rejected English content.')
  await page.unroute(draftEndpoint)

  await saveDraftWithDelayedResponse()
  await page.reload()
  await expect(titles.nth(0)).toHaveValue(idTitle)
  await expect(page.locator('[contenteditable="true"]').nth(0)).toContainText(
    'Isi sintetis untuk preview.',
  )

  await page.getByRole('link', { name: /Private preview · ID|Preview privat · ID/ }).click()
  await expect(page.getByRole('heading', { name: idTitle })).toBeVisible()
  await expect(page.getByText('Isi sintetis untuk preview.')).toBeVisible()
  await expect(page.locator('.public-article')).toHaveAttribute('lang', 'id')
  await expect(page).toHaveTitle('Preview proyek privat')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
  await page.goBack()
  await expect(page.getByRole('heading', { name: /Edit project|Edit proyek/ })).toBeVisible()
  await page.getByRole('link', { name: /Private preview · EN|Preview privat · EN/ }).click()
  await expect(page.locator('.public-article')).toHaveAttribute('lang', 'en')
  await expect(page.locator('.public-article')).toContainText('Synthetic content for preview.')
  await expect(page).toHaveTitle('Private project preview')
  await page.goBack()
  await expect(page.getByRole('heading', { name: /Edit project|Edit proyek/ })).toBeVisible()
  await publishButton.click()
  await expect(
    page.locator('.form-status').filter({ hasText: /Project published\.|Proyek dipublikasikan\./ }),
  ).toBeVisible()
  const initialPublicResponse = await request.get(appUrl + '/api/projects/id/ui-id-' + marker)
  expect(initialPublicResponse.status()).toBe(200)
  expect(await initialPublicResponse.json()).toMatchObject({
    title: idTitle,
    body: { content: [{ content: [{ text: 'Isi sintetis untuk preview.' }] }] },
  })

  const changedTitle = 'Proyek perbandingan visual Wave 15'
  const changedBody = 'Konten baru setelah draft tersimpan.'
  await titles.nth(0).fill(changedTitle)
  await page.locator('[contenteditable="true"]').nth(0).fill(changedBody)
  await expect(publishButton).toBeDisabled()
  await expect(
    page
      .locator('.form-status')
      .filter({ hasText: /unsaved changes|perubahan yang belum disimpan/ }),
  ).toBeVisible()
  const stalePublicResponse = await request.get(appUrl + '/api/projects/id/ui-id-' + marker, {
    timeout: 5_000,
  })
  expect(stalePublicResponse.status()).toBe(200)
  expect(await stalePublicResponse.json()).toMatchObject({
    title: idTitle,
    body: { content: [{ content: [{ text: 'Isi sintetis untuk preview.' }] }] },
  })
  await expect(page).toHaveURL(new RegExp('/admin/projects/' + createdProjectId + '$'))
  await page.getByRole('link', { name: /Private preview · ID|Preview privat · ID/ }).click({
    timeout: 5_000,
    force: true,
  })
  await expect(page).toHaveURL(new RegExp('/admin/projects/' + createdProjectId + '$'))
  await expect(
    page
      .locator('.form-status')
      .filter({ hasText: /Save the draft before opening|Simpan draft sebelum/ }),
  ).toBeVisible()
  await saveDraft(changedTitle)
  await expect(publishButton).toBeEnabled()
  await publishButton.click()
  await expect(
    page.locator('.form-status').filter({ hasText: /Project published\.|Proyek dipublikasikan\./ }),
  ).toBeVisible()
  await page.goto(`${appUrl}/id/projects/ui-id-${marker}`)
  await expect(page.getByRole('heading', { name: changedTitle })).toBeVisible()
  await expect(page.getByText(changedBody)).toBeVisible()

  for (const locale of ['id', 'en'] as const) {
    await page.goto(`${appUrl}/${locale}/projects`)
    const projectCard = page
      .locator('[data-testid="projects-grid"] [data-testid="home-project-card"]')
      .filter({ hasText: locale === 'id' ? changedTitle : enTitle })
      .first()
    await expect(projectCard.locator('h3')).toHaveText(locale === 'id' ? changedTitle : enTitle)
    await expect(projectCard.locator('h3')).toHaveCSS('font-weight', '600')
    const activeLanguageLinks = page.locator('.language-switch a[aria-current="page"]')
    await expect(activeLanguageLinks).toHaveCount(2)
    await expect(activeLanguageLinks.first()).toHaveCSS('font-weight', '750')
    await page.goto(locale === 'id' ? `${appUrl}/id/jurnal` : `${appUrl}/en/journal`)
    await expect(page.locator('main h1')).toHaveCSS('font-weight', '850')
  }

  for (const locale of ['id', 'en'] as const) {
    for (const theme of ['light', 'dark'] as const) {
      await page.evaluate((selectedTheme) => {
        localStorage.setItem('andri-portfolio-theme', selectedTheme)
        document.documentElement.classList.toggle('dark', selectedTheme === 'dark')
      }, theme)
      for (const width of [320, 390] as const) {
        await page.setViewportSize({ width, height: 844 })
        await page.goto(`${appUrl}/admin/projects/${createdProjectId}/preview/${locale}`)
        await expect(page.locator('article h1')).toHaveText(
          locale === 'id' ? changedTitle : enTitle,
        )
        await expect(page.locator('.project-summary')).toBeVisible()
        await expect(page.locator('.project-prose')).toContainText(
          locale === 'id' ? changedBody : 'Synthetic content for preview.',
        )
        await page.evaluate(() => window.scrollTo(0, 0))
        const geometry = await readProjectPreviewGeometry(page)
        expect(
          geometry.documentWidth,
          `${locale} ${theme} project preview at ${width}px overflows: ${JSON.stringify(geometry)}`,
        ).toBeLessThanOrEqual(geometry.viewportWidth)
        for (const [name, rect] of Object.entries({
          main: geometry.main,
          article: geometry.article,
          heading: geometry.heading,
          summary: geometry.summary,
          prose: geometry.prose,
        })) {
          expect(
            rect.left,
            `${name} starts outside the ${width}px viewport`,
          ).toBeGreaterThanOrEqual(-0.5)
          expect(rect.right, `${name} extends beyond the ${width}px viewport`).toBeLessThanOrEqual(
            width + 0.5,
          )
        }
      }
    }
  }
})

test('project links validate, publish, and keep draft changes private', async ({ playwright }) => {
  const owner = await playwright.request.newContext({ baseURL: appUrl })
  try {
    expect((await signIn(owner, testOwner)).status()).toBe(200)
    const marker = randomUUID().replaceAll('-', '').slice(0, 8)
    const createResponse = await owner.post('/api/admin/projects', { data: { featured: false } })
    expect(createResponse.status()).toBe(201)
    const projectId = parseId(await createResponse.json())
    if (!projectId) throw new Error('Project API did not return an identifier.')
    cleanupIds.push(projectId)
    const idSlug = `links-${marker}-id`
    const enSlug = `links-${marker}-en`
    const translations = [
      translation('id', idSlug, `Links ${marker}`, 'Ringkasan tautan.', 'Isi tautan Indonesia.'),
      translation('en', enSlug, `Links ${marker}`, 'Link summary.', 'Link body in English.'),
    ]
    const publishedLinks = {
      featured: false,
      websiteUrl: 'https://example.com/work',
      githubUrl: 'https://github.com/example/work',
      showWebsite: true,
      showGithub: false,
      translations,
    }
    const saveResponse = await owner.put(`/api/admin/projects/${projectId}`, {
      data: publishedLinks,
    })
    expect(saveResponse.status(), await saveResponse.text()).toBe(200)
    expect(await (await owner.get(`/api/admin/projects/${projectId}`)).json()).toMatchObject({
      draftWebsiteUrl: publishedLinks.websiteUrl,
      draftGithubUrl: publishedLinks.githubUrl,
      draftShowWebsite: true,
      draftShowGithub: false,
    })

    const invalidWebsite = await owner.put(`/api/admin/projects/${projectId}`, {
      data: { ...publishedLinks, websiteUrl: 'http://example.com/insecure' },
    })
    expect(invalidWebsite.status()).toBe(400)
    expect(await invalidWebsite.json()).toMatchObject({
      fields: expect.arrayContaining([
        expect.objectContaining({
          field: 'websiteUrl',
          message: 'Website harus URL https yang valid.',
        }),
      ]),
    })
    const invalidGithub = await owner.put(`/api/admin/projects/${projectId}`, {
      data: { ...publishedLinks, githubUrl: 'https://gitlab.com/example/work' },
    })
    expect(invalidGithub.status()).toBe(400)
    expect(await invalidGithub.json()).toMatchObject({
      fields: expect.arrayContaining([
        expect.objectContaining({
          field: 'githubUrl',
          message: 'GitHub harus URL https://github.com yang valid.',
        }),
      ]),
    })

    expect((await owner.post(`/api/admin/projects/${projectId}/publish`)).status()).toBe(200)
    const readPublished = async () => {
      const list = (await (await owner.get('/api/projects/id')).json()) as Array<
        Record<string, unknown>
      >
      return list.find((project) => project.id === projectId)
    }
    expect(await readPublished()).toMatchObject({
      websiteUrl: publishedLinks.websiteUrl,
      githubUrl: publishedLinks.githubUrl,
      showWebsite: true,
      showGithub: false,
    })

    const draftOnlyLinks = {
      ...publishedLinks,
      websiteUrl: 'https://example.com/draft-only',
      githubUrl: 'https://github.com/example/draft-only',
      showWebsite: false,
      showGithub: true,
    }
    expect(
      (await owner.put(`/api/admin/projects/${projectId}`, { data: draftOnlyLinks })).status(),
    ).toBe(200)
    expect(await readPublished()).toMatchObject({
      websiteUrl: publishedLinks.websiteUrl,
      githubUrl: publishedLinks.githubUrl,
      showWebsite: true,
      showGithub: false,
    })
  } finally {
    await owner.dispose()
  }
})
