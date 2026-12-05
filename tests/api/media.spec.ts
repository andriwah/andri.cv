import { expect, test } from '@playwright/test'
import type { APIRequestContext, Request as PlaywrightRequest } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { request as httpRequest } from 'node:http'
import { readFile, readdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import sharp from 'sharp'
import { Pool } from 'pg'

import { testNonOwner, testOwner } from '../fixtures/auth-accounts'
import { withPreservedProfileState } from '../fixtures/profile-state'

const appUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'
const databaseUrlTest = process.env.DATABASE_URL_TEST
if (!databaseUrlTest) throw new Error('DATABASE_URL_TEST is required for media API tests.')
const parsedDatabaseUrl = new URL(databaseUrlTest)
if (
  !['localhost', '127.0.0.1', '::1', '[::1]'].includes(parsedDatabaseUrl.hostname) ||
  parsedDatabaseUrl.pathname !== '/andri_test'
)
  throw new Error('Media tests are restricted to the local andri_test database.')
const database = new Pool({ connectionString: databaseUrlTest })
const testUploadRoot = resolve(
  process.env.UPLOAD_DIR_TEST ?? `${process.cwd()}/.tools/state/uploads/test`,
)
const projectIds: string[] = []
const mediaIds = new Set<string>()
const syntheticPngs = {
  first: await sharp({
    create: { width: 96, height: 54, channels: 3, background: { r: 36, g: 62, b: 81 } },
  })
    .png()
    .toBuffer(),
  second: await sharp({
    create: { width: 120, height: 80, channels: 3, background: { r: 110, g: 78, b: 45 } },
  })
    .png()
    .toBuffer(),
}
const syntheticPdf = Buffer.from(
  '%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n',
)
const createGate = () => {
  let release: () => void = () => {}
  const promise = new Promise<void>((resolvePromise) => {
    release = resolvePromise
  })
  return { promise, release }
}

const postChunkedOversizedUpload = (cookie: string) =>
  new Promise<{ status: number; body: Buffer }>((resolvePromise, rejectPromise) => {
    const boundary = `wave6-${randomUUID()}`
    const request = httpRequest(
      `${appUrl}/api/admin/media`,
      {
        method: 'POST',
        headers: {
          cookie,
          'content-type': `multipart/form-data; boundary=${boundary}`,
          'transfer-encoding': 'chunked',
        },
      },
      (response) => {
        const chunks: Buffer[] = []
        response.on('data', (chunk: Buffer) => chunks.push(chunk))
        response.on('end', () =>
          resolvePromise({
            status: response.statusCode ?? 0,
            body: Buffer.concat(chunks),
          }),
        )
      },
    )
    request.on('error', rejectPromise)
    request.flushHeaders()
    if (request.getHeader('content-length') !== undefined) {
      rejectPromise(new Error('Chunked upload unexpectedly has a Content-Length header.'))
      request.destroy()
      return
    }
    request.write(
      `--${boundary}\r\nContent-Disposition: form-data; name="kind"\r\n\r\nproject_image\r\n`,
    )
    request.write(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="oversized.png"\r\nContent-Type: image/png\r\n\r\n`,
    )
    request.write(Buffer.alloc(10 * 1024 * 1024 + 256 * 1024 + 1024, 0x61))
    request.end(`\r\n--${boundary}--\r\n`)
  })

const login = async (context: APIRequestContext, account: typeof testOwner) =>
  context.post(`${appUrl}/api/auth/sign-in/email`, {
    data: { email: account.email, password: account.password },
    headers: { origin: appUrl, 'x-forwarded-for': '198.51.100.42' },
  })

const upload = async (
  context: APIRequestContext,
  kind: 'project_image' | 'cv_pdf',
  name: string,
  mimeType: string,
  buffer: Buffer,
) =>
  context.post('/api/admin/media', {
    multipart: { kind, file: { name, mimeType, buffer } },
  })

const readId = (value: unknown) => {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('id' in value) ||
    typeof value.id !== 'string'
  )
    throw new Error('Media API did not return an identifier.')
  return value.id
}

const syntheticTranslation = (
  locale: 'id' | 'en',
  slug: string,
  coverAlt: string,
  title: string,
) => ({
  locale,
  title,
  summary: locale === 'id' ? 'Ringkasan sampul sintetis.' : 'Synthetic cover summary.',
  slug,
  coverAlt,
  body: {
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: title }] }],
  },
})

test.afterAll(async ({ playwright }) => {
  const context = await playwright.request.newContext({ baseURL: appUrl })
  try {
    await login(context, testOwner)
    if (projectIds.length > 0)
      await database.query('DELETE FROM projects WHERE id = ANY($1::uuid[])', [projectIds])
    for (const mediaId of mediaIds) await context.delete(`/api/admin/media/${mediaId}`)
  } finally {
    await context.dispose()
    await database.end()
  }
})

test('media uploads validate file bytes, permissions, and private draft access', async ({
  playwright,
}) => {
  const anonymous = await playwright.request.newContext({ baseURL: appUrl })
  const anonymousUpload = await upload(
    anonymous,
    'project_image',
    'private.png',
    'image/png',
    syntheticPngs.first,
  )
  expect(anonymousUpload.status()).toBe(401)
  await anonymous.dispose()

  const owner = await playwright.request.newContext({ baseURL: appUrl })
  expect((await login(owner, testOwner)).status()).toBe(200)
  const imageResponse = await upload(
    owner,
    'project_image',
    'synthetic.png',
    'image/png',
    syntheticPngs.first,
  )
  expect(imageResponse.status()).toBe(201)
  const imageId = readId(await imageResponse.json())
  mediaIds.add(imageId)
  const privateRead = await owner.get(`/api/admin/media/${imageId}`)
  expect(privateRead.status()).toBe(200)
  expect(Buffer.from(await privateRead.body())).toEqual(syntheticPngs.first)
  const anonymousRead = await owner.get(`/api/media/${imageId}`)
  expect(anonymousRead.status()).toBe(404)

  const nonOwner = await playwright.request.newContext({ baseURL: appUrl })
  expect((await login(nonOwner, testNonOwner)).status()).toBe(200)
  expect((await nonOwner.get(`/api/admin/media/${imageId}`)).status()).toBe(403)
  expect((await nonOwner.delete(`/api/admin/media/${imageId}`)).status()).toBe(403)
  expect(
    (
      await upload(nonOwner, 'project_image', 'other.png', 'image/png', syntheticPngs.first)
    ).status(),
  ).toBe(403)
  await nonOwner.dispose()

  const mediaListBeforeOversizedUpload = await owner.get('/api/admin/media?kind=project_image')
  const filesBeforeOversizedUpload = (
    await readdir(resolve(testUploadRoot, 'project_image'))
  ).sort()
  const ownerCookies = (await owner.storageState()).cookies
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ')
  const oversizedChunked = await postChunkedOversizedUpload(ownerCookies)
  expect(oversizedChunked.status).toBe(413)
  expect(oversizedChunked.body.toString()).not.toContain('oversized.png')
  expect(await (await owner.get('/api/admin/media?kind=project_image')).json()).toEqual(
    await mediaListBeforeOversizedUpload.json(),
  )
  expect((await readdir(resolve(testUploadRoot, 'project_image'))).sort()).toEqual(
    filesBeforeOversizedUpload,
  )

  const triggerSuffix = randomUUID().replaceAll('-', '')
  const triggerName = `fail_media_insert_${triggerSuffix}`
  const functionName = `fail_media_insert_fn_${triggerSuffix}`
  await database.query(
    `CREATE FUNCTION "${functionName}"() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'synthetic media insert failure'; END; $$`,
  )
  try {
    await database.query(
      `CREATE TRIGGER "${triggerName}" BEFORE INSERT ON media_assets FOR EACH ROW EXECUTE FUNCTION "${functionName}"()`,
    )
    const filesBeforeInsertFailure = (
      await readdir(resolve(testUploadRoot, 'project_image'))
    ).sort()
    const mediaListBeforeInsertFailure = await owner.get('/api/admin/media?kind=project_image')
    const failedInsert = await upload(
      owner,
      'project_image',
      'metadata-failure.png',
      'image/png',
      syntheticPngs.first,
    )
    expect(failedInsert.status()).toBe(500)
    expect(await failedInsert.text()).not.toContain('synthetic media insert failure')
    expect(await (await owner.get('/api/admin/media?kind=project_image')).json()).toEqual(
      await mediaListBeforeInsertFailure.json(),
    )
    expect((await readdir(resolve(testUploadRoot, 'project_image'))).sort()).toEqual(
      filesBeforeInsertFailure,
    )
  } finally {
    await database.query(`DROP TRIGGER IF EXISTS "${triggerName}" ON media_assets`)
    await database.query(`DROP FUNCTION IF EXISTS "${functionName}"()`)
  }

  const fakeJpeg = await upload(
    owner,
    'project_image',
    'spoof.jpg',
    'image/jpeg',
    syntheticPngs.first,
  )
  expect(fakeJpeg.status()).toBe(400)
  expect(
    (
      await upload(owner, 'project_image', 'vector.svg', 'image/svg+xml', Buffer.from('<svg/>'))
    ).status(),
  ).toBe(415)
  expect(
    (await upload(owner, 'project_image', 'empty.png', 'image/png', Buffer.alloc(0))).status(),
  ).toBe(400)
  expect(
    (
      await upload(
        owner,
        'project_image',
        'too-large.png',
        'image/png',
        Buffer.alloc(5 * 1024 * 1024 + 1),
      )
    ).status(),
  ).toBe(413)
  expect(
    (
      await upload(owner, 'project_image', 'document.pdf', 'application/pdf', syntheticPdf)
    ).status(),
  ).toBe(415)
  expect(
    (await upload(owner, 'cv_pdf', 'picture.png', 'image/png', syntheticPngs.first)).status(),
  ).toBe(415)
  expect(
    (await owner.get(`/api/admin/media/${encodeURIComponent('../../../../etc/passwd')}`)).status(),
  ).toBe(404)
  expect((await owner.get(`/api/admin/media/${randomUUID()}`)).status()).toBe(404)
  await owner.dispose()
})

test('published cover snapshots stay stable until republish and render without overflow', async ({
  playwright,
  page,
}, testInfo) => {
  const owner = await playwright.request.newContext({ baseURL: appUrl })
  expect((await login(owner, testOwner)).status()).toBe(200)
  const projectResponse = await owner.post('/api/admin/projects', { data: { featured: false } })
  expect(projectResponse.status()).toBe(201)
  const projectId = readId(await projectResponse.json())
  projectIds.push(projectId)
  const marker = randomUUID()
  const idSlug = `synthetic-cover-${marker}`
  const enSlug = `cover-sintetico-${marker}`
  const firstUpload = await upload(
    owner,
    'project_image',
    'cover-one.png',
    'image/png',
    syntheticPngs.first,
  )
  expect(firstUpload.status()).toBe(201)
  const firstId = readId(await firstUpload.json())
  mediaIds.add(firstId)
  expect(await readFile(resolve(testUploadRoot, 'project_image', `${firstId}.png`))).toEqual(
    syntheticPngs.first,
  )
  const saveFirst = await owner.put(`/api/admin/projects/${projectId}`, {
    data: {
      featured: false,
      coverMediaId: firstId,
      translations: [
        syntheticTranslation('id', idSlug, 'Sampul sintetis ID', `Proyek sintetis ${marker}`),
        syntheticTranslation('en', enSlug, 'Synthetic cover EN', `Synthetic project ${marker}`),
      ],
    },
  })
  expect(saveFirst.status()).toBe(200)
  expect((await owner.get(`/api/media/${firstId}`)).status()).toBe(404)
  const draftPreview = await owner.get(`/api/admin/projects/${projectId}/preview/id`)
  expect(draftPreview.status()).toBe(200)
  expect(await draftPreview.json()).toMatchObject({
    coverMedia: { id: firstId, width: 96, height: 54 },
    translation: { coverAlt: 'Sampul sintetis ID' },
  })
  const missingEnglishAlt = await owner.put(`/api/admin/projects/${projectId}`, {
    data: {
      featured: false,
      coverMediaId: firstId,
      translations: [
        syntheticTranslation('id', idSlug, 'Sampul sintetis ID', `Proyek sintetis ${marker}`),
        syntheticTranslation('en', enSlug, '', `Synthetic project ${marker}`),
      ],
    },
  })
  expect(missingEnglishAlt.status()).toBe(200)
  const blockedPublish = await owner.post(`/api/admin/projects/${projectId}/publish`)
  expect(blockedPublish.status()).toBe(400)
  expect(await blockedPublish.json()).toMatchObject({
    error: 'validation_failed',
    fields: expect.arrayContaining([expect.objectContaining({ locale: 'en', field: 'coverAlt' })]),
  })
  const restoreEnglishAlt = await owner.put(`/api/admin/projects/${projectId}`, {
    data: {
      featured: false,
      coverMediaId: firstId,
      translations: [
        syntheticTranslation('id', idSlug, 'Sampul sintetis ID', `Proyek sintetis ${marker}`),
        syntheticTranslation('en', enSlug, 'Synthetic cover EN', `Synthetic project ${marker}`),
      ],
    },
  })
  expect(restoreEnglishAlt.status()).toBe(200)

  const publishFirst = await owner.post(`/api/admin/projects/${projectId}/publish`)
  expect(publishFirst.status(), await publishFirst.text()).toBe(200)
  const firstPublic = await owner.get(`/api/media/${firstId}`)
  expect(firstPublic.status()).toBe(200)
  expect(firstPublic.headers()['content-type']).toContain('image/png')
  expect(firstPublic.headers()['cache-control']).toBe('no-store')
  expect(Buffer.from(await firstPublic.body())).toEqual(syntheticPngs.first)
  expect(await (await owner.get(`/api/projects/id/${idSlug}`)).json()).toMatchObject({
    coverMediaId: firstId,
    coverAlt: 'Sampul sintetis ID',
    coverWidth: 96,
    coverHeight: 54,
  })
  expect(await (await owner.get(`/api/projects/en/${enSlug}`)).json()).toMatchObject({
    coverMediaId: firstId,
    coverAlt: 'Synthetic cover EN',
  })

  const ownerLogin = await page.goto(`${appUrl}/login`)
  expect(ownerLogin?.status()).toBe(200)
  await page.getByLabel(/Email/).fill(testOwner.email)
  await page.getByLabel(/Password|Kata sandi/).fill(testOwner.password)
  await page.getByRole('button', { name: /Sign in|Masuk/ }).click()
  await expect(page).toHaveURL(`${appUrl}/admin`)
  await page.goto(`${appUrl}/admin/projects/${projectId}`)
  await expect(page.locator('img[src^="/api/admin/media/"]')).toBeVisible()
  const uploadGate = createGate()
  const uploadStarted = createGate()
  await page.route('**/api/admin/media', async (route) => {
    if (route.request().method() === 'POST') {
      uploadStarted.release()
      await uploadGate.promise
    }
    await route.continue()
  })
  let saveRequestCount = 0
  const countSaveRequest = (request: PlaywrightRequest) => {
    if (request.url().endsWith(`/api/admin/projects/${projectId}`) && request.method() === 'PUT')
      saveRequestCount += 1
  }
  page.on('request', countSaveRequest)
  const uploadResponsePromise = page.waitForResponse(
    (response) =>
      response.url().endsWith('/api/admin/media') && response.request().method() === 'POST',
  )
  await page.locator('input[type="file"]').setInputFiles({
    name: 'cover-two.png',
    mimeType: 'image/png',
    buffer: syntheticPngs.second,
  })
  await uploadStarted.promise
  await expect(page.getByRole('button', { name: /Simpan draft|Save draft/ })).toBeDisabled()
  await expect(page.getByRole('button', { name: /Publikasikan|Publish/ })).toBeDisabled()
  const projectIdPreview = page.locator('a[href$="/preview/id"]')
  await expect(projectIdPreview).toHaveAttribute('aria-disabled', 'true')
  const projectPageUrl = page.url()
  await projectIdPreview.click({ force: true })
  expect(page.url()).toBe(projectPageUrl)
  await page.locator('form').evaluate((element) => {
    if (!(element instanceof HTMLFormElement)) throw new Error('Project form was not found.')
    element.requestSubmit()
  })
  await page.waitForTimeout(100)
  expect(saveRequestCount).toBe(0)
  uploadGate.release()
  const uploadResponse = await uploadResponsePromise
  await page.unroute('**/api/admin/media')
  expect(uploadResponse.status()).toBe(201)
  const secondId = readId(await uploadResponse.json())
  mediaIds.add(secondId)
  await expect(page.locator('img[src^="/api/admin/media/"]')).toHaveAttribute(
    'src',
    `/api/admin/media/${secondId}`,
  )
  await page.locator('#id-cover-alt').fill('Sampul ID baru')
  await page.locator('#en-cover-alt').fill('New EN cover')
  const saveDraftPromise = page.waitForResponse(
    (response) =>
      response.url().endsWith(`/api/admin/projects/${projectId}`) &&
      response.request().method() === 'PUT',
  )
  const saveGate = createGate()
  const saveStarted = createGate()
  await page.route(`**/api/admin/projects/${projectId}`, async (route) => {
    if (route.request().method() === 'PUT') {
      saveStarted.release()
      await saveGate.promise
    }
    await route.continue()
  })
  await page.getByRole('button', { name: /Simpan draft|Save draft/ }).click()
  await saveStarted.promise
  await expect(page.locator('form button[type="submit"]')).toBeDisabled()
  await expect(page.locator('#id-cover-alt')).toBeDisabled()
  await expect(page.locator('[contenteditable="true"]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Publikasikan|Publish/ })).toBeDisabled()
  await expect(projectIdPreview).toHaveAttribute('aria-disabled', 'true')
  await page.locator('form').evaluate((element) => {
    if (!(element instanceof HTMLFormElement)) throw new Error('Project form was not found.')
    element.requestSubmit()
  })
  await page.waitForTimeout(100)
  expect(saveRequestCount).toBe(1)
  saveGate.release()
  expect((await saveDraftPromise).status()).toBe(200)
  await page.unroute(`**/api/admin/projects/${projectId}`)
  page.off('request', countSaveRequest)
  expect((await owner.get(`/api/media/${secondId}`)).status()).toBe(404)
  expect(Buffer.from(await (await owner.get(`/api/media/${firstId}`)).body())).toEqual(
    syntheticPngs.first,
  )
  expect(
    await (await owner.get(`/api/admin/projects/${projectId}/preview/en`)).json(),
  ).toMatchObject({
    coverMedia: { id: secondId, width: 120, height: 80 },
    translation: { coverAlt: 'New EN cover' },
  })
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 })
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )
    expect(overflow, `admin page overflow at ${width}px`).toBe(false)
    if (width === 1440)
      await page.screenshot({
        path: testInfo.outputPath('wave-6-admin-desktop.png'),
        fullPage: true,
      })
    if (width === 390)
      await page.screenshot({
        path: testInfo.outputPath('wave-6-admin-mobile.png'),
        fullPage: true,
      })
  }

  const publishReplacementPromise = page.waitForResponse(
    (response) =>
      response.url().endsWith(`/api/admin/projects/${projectId}/publish`) &&
      response.request().method() === 'POST',
  )
  await page.getByRole('button', { name: /Publikasikan|Publish/ }).click()
  expect((await publishReplacementPromise).status()).toBe(200)
  const revokedFirstCover = await owner.get(`/api/media/${firstId}`)
  expect(revokedFirstCover.status()).toBe(404)
  expect(revokedFirstCover.headers()['cache-control']).toBe('no-store')
  expect(Buffer.from(await (await owner.get(`/api/media/${secondId}`)).body())).toEqual(
    syntheticPngs.second,
  )
  await page.goto(`${appUrl}/en/projects`)
  const listCover = page.locator(`img[src="/api/media/${secondId}"]`)
  await expect(listCover).toBeVisible()
  await expect(listCover).toHaveAttribute('loading', 'lazy')
  await expect(listCover).toHaveAttribute('alt', 'New EN cover')
  await page.goto(`${appUrl}/en`)
  const homeCover = page.locator(`img[src="/api/media/${secondId}"]`)
  await expect(homeCover).toBeVisible()
  await expect(homeCover).toHaveAttribute('alt', 'New EN cover')
  await page.goto(`${appUrl}/en/projects/${enSlug}`)
  await expect(page.locator(`img[src="/api/media/${secondId}"]`)).toBeVisible()
  await expect(page.locator(`img[src="/api/media/${secondId}"]`)).toHaveAttribute(
    'alt',
    'New EN cover',
  )
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 })
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )
    expect(overflow, `public detail overflow at ${width}px`).toBe(false)
    if (width === 1440)
      await page.screenshot({
        path: testInfo.outputPath('wave-6-public-desktop.png'),
        fullPage: true,
      })
    if (width === 390)
      await page.screenshot({
        path: testInfo.outputPath('wave-6-public-mobile.png'),
        fullPage: true,
      })
  }
  expect((await owner.delete(`/api/admin/media/${secondId}`)).status()).toBe(409)
  expect((await owner.post(`/api/admin/projects/${projectId}/unpublish`)).status()).toBe(200)
  const revokedProjectCover = await owner.get(`/api/media/${secondId}`)
  expect(revokedProjectCover.status()).toBe(404)
  expect(revokedProjectCover.headers()['cache-control']).toBe('no-store')
  await owner.dispose()
})

test('CV draft stays private and becomes downloadable only through its published profile snapshot', async ({
  playwright,
  request,
  page,
}) => {
  const owner = await playwright.request.newContext({ baseURL: appUrl })
  expect((await login(owner, testOwner)).status()).toBe(200)
  const uploadResponse = await upload(
    owner,
    'cv_pdf',
    'synthetic-cv.pdf',
    'application/pdf',
    syntheticPdf,
  )
  expect(uploadResponse.status()).toBe(201)
  const cvId = readId(await uploadResponse.json())
  mediaIds.add(cvId)
  const profile = {
    name: 'Synthetic CV Profile',
    location: 'Test Region',
    headline: { id: 'Engineer', en: 'Engineer' },
    intro: { id: 'Profil uji sintetis.', en: 'Synthetic test profile.' },
    employer: 'Example Lab',
    role: { id: 'Tester', en: 'Tester' },
    companyPeriod: { id: '2024–sekarang', en: '2024–present' },
    fullStackSince: '2025',
    contribution: { id: 'Kontribusi contoh.', en: 'Sample contribution.' },
    education: [
      {
        institution: 'Example School',
        program: { id: 'Program', en: 'Program' },
        period: { id: '2021', en: '2021' },
      },
    ],
    stack: ['ExampleJS'],
    contact: { email: '', linkedin: '', github: '' },
  }

  await withPreservedProfileState(async ({ clearPublication }) => {
    await clearPublication()
    const imageUpload = await upload(
      owner,
      'project_image',
      'synthetic-image-for-kind-check.png',
      'image/png',
      syntheticPngs.first,
    )
    expect(imageUpload.status()).toBe(201)
    const imageId = readId(await imageUpload.json())
    mediaIds.add(imageId)
    const wrongProfileMedia = await owner.put('/api/admin/profile', {
      data: { ...profile, cvMediaId: imageId },
    })
    expect(wrongProfileMedia.status()).toBe(400)
    const projectResponse = await owner.post('/api/admin/projects', { data: { featured: false } })
    expect(projectResponse.status()).toBe(201)
    const projectId = readId(await projectResponse.json())
    projectIds.push(projectId)
    const wrongProjectMedia = await owner.put(`/api/admin/projects/${projectId}`, {
      data: {
        featured: false,
        coverMediaId: cvId,
        translations: [
          syntheticTranslation('id', `kind-id-${randomUUID()}`, 'Sampul', 'Proyek uji'),
          syntheticTranslation('en', `kind-en-${randomUUID()}`, 'Cover', 'Test project'),
        ],
      },
    })
    expect(wrongProjectMedia.status()).toBe(400)
    const saved = await owner.put('/api/admin/profile', { data: { ...profile, cvMediaId: cvId } })
    expect(saved.status()).toBe(200)
    expect((await owner.get('/api/admin/profile/preview')).status()).toBe(200)
    expect((await owner.get(`/api/media/${cvId}`)).status()).toBe(404)
    const privatePdf = await owner.get(`/api/admin/media/${cvId}`)
    expect(privatePdf.status()).toBe(200)
    expect(privatePdf.headers()['content-type']).toContain('application/pdf')
    expect(Buffer.from(await privatePdf.body())).toEqual(syntheticPdf)

    const published = await owner.post('/api/admin/profile/publish')
    expect(published.status(), await published.text()).toBe(200)
    const publicPdf = await request.get(`${appUrl}/api/media/${cvId}`)
    expect(publicPdf.status()).toBe(200)
    expect(publicPdf.headers()['cache-control']).toBe('no-store')
    expect(publicPdf.headers()['content-disposition']).toContain('attachment')
    expect(publicPdf.headers()['x-content-type-options']).toBe('nosniff')
    expect(Buffer.from(await publicPdf.body())).toEqual(syntheticPdf)
    expect((await owner.delete(`/api/admin/media/${cvId}`)).status()).toBe(409)

    const replacementPdf = Buffer.from(
      '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Synthetic (replacement) >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n',
    )
    const replacementUpload = await upload(
      owner,
      'cv_pdf',
      'synthetic-cv-replacement.pdf',
      'application/pdf',
      replacementPdf,
    )
    expect(replacementUpload.status()).toBe(201)
    const replacementId = readId(await replacementUpload.json())
    mediaIds.add(replacementId)
    const draftReplacement = await owner.put('/api/admin/profile', {
      data: { ...profile, cvMediaId: replacementId },
    })
    expect(draftReplacement.status()).toBe(200)
    const replacementPreview = await (await owner.get('/api/admin/profile/preview')).json()
    expect(replacementPreview).toMatchObject({ cvMediaId: replacementId })
    expect((await owner.get(`/api/media/${cvId}`)).status()).toBe(200)
    expect((await owner.get(`/api/media/${replacementId}`)).status()).toBe(404)
    const replacementPrivateRead = await owner.get(`/api/admin/media/${replacementId}`)
    expect(replacementPrivateRead.status()).toBe(200)
    expect(Buffer.from(await replacementPrivateRead.body())).toEqual(replacementPdf)
    expect((await owner.post('/api/admin/profile/publish')).status()).toBe(200)
    const revokedOriginalCv = await owner.get(`/api/media/${cvId}`)
    expect(revokedOriginalCv.status()).toBe(404)
    expect(revokedOriginalCv.headers()['cache-control']).toBe('no-store')
    const publicReplacement = await request.get(`${appUrl}/api/media/${replacementId}`)
    expect(publicReplacement.status()).toBe(200)
    expect(publicReplacement.headers()['cache-control']).toBe('no-store')
    expect(Buffer.from(await publicReplacement.body())).toEqual(replacementPdf)
    const about = await request.get(`${appUrl}/id/about`)
    expect(await about.text()).toContain(`/api/media/${replacementId}`)

    const profileLogin = await page.goto(`${appUrl}/login`)
    expect(profileLogin?.status()).toBe(200)
    await page.getByLabel(/Email/).fill(testOwner.email)
    await page.getByLabel(/Password|Kata sandi/).fill(testOwner.password)
    await page.getByRole('button', { name: /Sign in|Masuk/ }).click()
    await expect(page).toHaveURL(`${appUrl}/admin`)
    await page.goto(`${appUrl}/admin/profile`)
    await expect(page.getByLabel(/Upload CV|Unggah CV/)).toBeVisible()

    const profileUploadGate = createGate()
    const profileUploadStarted = createGate()
    await page.route('**/api/admin/media', async (route) => {
      if (route.request().method() === 'POST') {
        profileUploadStarted.release()
        await profileUploadGate.promise
      }
      await route.continue()
    })
    let profileSaveRequestCount = 0
    const countProfileSaveRequest = (outgoingRequest: PlaywrightRequest) => {
      if (
        outgoingRequest.url().endsWith('/api/admin/profile') &&
        outgoingRequest.method() === 'PUT'
      )
        profileSaveRequestCount += 1
    }
    page.on('request', countProfileSaveRequest)
    const profileUploadResponse = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/admin/media') && response.request().method() === 'POST',
    )
    await page.getByLabel(/Upload CV|Unggah CV/).setInputFiles({
      name: 'synthetic-cv-ui.pdf',
      mimeType: 'application/pdf',
      buffer: replacementPdf,
    })
    await profileUploadStarted.promise
    await expect(page.locator('form button[type="submit"]')).toBeDisabled()
    await expect(page.getByRole('button', { name: 'Publish', exact: true })).toBeDisabled()
    const profilePreviewLink = page.locator('a[href="/admin/profile/preview"]')
    await expect(profilePreviewLink).toHaveAttribute('aria-disabled', 'true')
    const profileEditorUrl = page.url()
    await profilePreviewLink.click({ force: true })
    expect(page.url()).toBe(profileEditorUrl)
    await page.locator('form').evaluate((element) => {
      if (!(element instanceof HTMLFormElement)) throw new Error('Profile form was not found.')
      element.requestSubmit()
    })
    await page.waitForTimeout(100)
    expect(profileSaveRequestCount).toBe(0)
    profileUploadGate.release()
    const profileUploadResult = await profileUploadResponse
    expect(profileUploadResult.status()).toBe(201)
    const uiUploadedCvId = readId(await profileUploadResult.json())
    mediaIds.add(uiUploadedCvId)
    await page.unroute('**/api/admin/media')

    const profileSaveGate = createGate()
    const profileSaveStarted = createGate()
    await page.route('**/api/admin/profile', async (route) => {
      if (route.request().method() === 'PUT') {
        profileSaveStarted.release()
        await profileSaveGate.promise
      }
      await route.continue()
    })
    const profileSaveResponse = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/admin/profile') && response.request().method() === 'PUT',
    )
    await page.getByRole('button', { name: /Save draft|Simpan draft/ }).click()
    await profileSaveStarted.promise
    await expect(page.locator('form button[type="submit"]')).toBeDisabled()
    await expect(page.getByRole('button', { name: 'Publish', exact: true })).toBeDisabled()
    await expect(page.locator('#profile-name')).toBeDisabled()
    await expect(page.locator('#profile-name')).toBeDisabled()
    await expect(profilePreviewLink).toHaveAttribute('aria-disabled', 'true')
    await page.locator('form').evaluate((element) => {
      if (!(element instanceof HTMLFormElement)) throw new Error('Profile form was not found.')
      element.requestSubmit()
    })
    await page.waitForTimeout(100)
    expect(profileSaveRequestCount).toBe(1)
    profileSaveGate.release()
    expect((await profileSaveResponse).status()).toBe(200)
    await page.unroute('**/api/admin/profile')
    page.off('request', countProfileSaveRequest)
    expect(await (await owner.get('/api/admin/profile')).json()).toMatchObject({
      cvMediaId: uiUploadedCvId,
    })

    const releaseDraft = await owner.put('/api/admin/profile', {
      data: { ...profile, cvMediaId: null },
    })
    expect(releaseDraft.status()).toBe(200)
    expect((await owner.post('/api/admin/profile/publish')).status()).toBe(200)
    const revokedCv = await request.get(`${appUrl}/api/media/${replacementId}`)
    expect(revokedCv.status()).toBe(404)
    expect(revokedCv.headers()['cache-control']).toBe('no-store')
    expect(await (await request.get(`${appUrl}/id/about`)).text()).not.toContain(
      `/api/media/${replacementId}`,
    )
  })

  expect((await owner.get(`/api/media/${cvId}`)).status()).toBe(404)
  for (const mediaId of [...mediaIds]) {
    if (mediaId === cvId) continue
    const deleted = await owner.delete(`/api/admin/media/${mediaId}`)
    if (deleted.ok()) mediaIds.delete(mediaId)
  }
  expect((await owner.delete(`/api/admin/media/${cvId}`)).status()).toBe(200)
  mediaIds.delete(cvId)
  await owner.dispose()
})
