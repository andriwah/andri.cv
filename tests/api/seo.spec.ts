import { expect, test } from '@playwright/test'
import type { APIRequestContext } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { Pool } from 'pg'
import sharp from 'sharp'

import { testNonOwner, testOwner } from '../fixtures/auth-accounts'
import { withPreservedProfileState } from '../fixtures/profile-state'
import { createSitemapXml } from '../../src/modules/seo/seo'
import { parseSiteOrigin, readSeoConfig } from '../../src/modules/seo/seo-config.server'

const appUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'
const basePort = Number(new URL(appUrl).port || '3000')
const serviceUrl = (offset: number) => `http://127.0.0.1:${basePort + offset}`
const activeAppUrl = serviceUrl(2)
const failedDatabaseAppUrl = serviceUrl(1)
const failedDatabaseNoIndexAppUrl = serviceUrl(3)
const databaseUrlTest = process.env.DATABASE_URL_TEST
if (!databaseUrlTest) throw new Error('DATABASE_URL_TEST is required for SEO tests.')
const parsedDatabaseUrl = new URL(databaseUrlTest)
if (
  !['localhost', '127.0.0.1', '::1', '[::1]'].includes(parsedDatabaseUrl.hostname) ||
  parsedDatabaseUrl.pathname !== '/andri_test'
)
  throw new Error('SEO tests are restricted to the local andri_test database.')

const database = new Pool({ connectionString: databaseUrlTest })
const projectIds = new Set<string>()
const mediaIds = new Set<string>()
const syntheticCover = await sharp({
  create: { width: 80, height: 60, channels: 3, background: { r: 38, g: 72, b: 88 } },
})
  .png()
  .toBuffer()

const signIn = async (context: APIRequestContext) =>
  context.post('/api/auth/sign-in/email', {
    data: { email: testOwner.email, password: testOwner.password },
    headers: { origin: appUrl, 'x-forwarded-for': '198.51.100.42' },
  })

const signInNonOwner = async (context: APIRequestContext) =>
  context.post('/api/auth/sign-in/email', {
    data: { email: testNonOwner.email, password: testNonOwner.password },
    headers: { origin: appUrl },
  })

const readId = (value: unknown) => {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('id' in value) ||
    typeof value.id !== 'string'
  )
    throw new Error('SEO test API response did not include an identifier.')
  return value.id
}

const makeTranslation = (
  locale: 'id' | 'en',
  slug: string,
  marker: string,
  seoTitle: string,
  seoDescription: string,
) => ({
  locale,
  slug,
  title: locale === 'id' ? `Proyek uji SEO ${marker}` : `SEO test project ${marker}`,
  summary: locale === 'id' ? `Ringkasan terbit ${marker}` : `Published summary ${marker}`,
  coverAlt: locale === 'id' ? `Sampul ${marker}` : `Cover ${marker}`,
  seoTitle,
  seoDescription,
  body: {
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: `Body ${marker}` }] }],
  },
})

type SaveProjectInput = {
  idSlug: string
  enSlug: string
  coverMediaId: string | null
  seo: {
    id: { title: string; description: string }
    en: { title: string; description: string }
  }
}

type HtmlTagAttributes = Partial<Record<string, string>>

const readTags = (html: string, selector: 'meta' | 'link' | 'title'): HtmlTagAttributes[] => {
  const pattern =
    selector === 'title'
      ? /<title\b[^>]*>[\s\S]*?<\/title>/g
      : new RegExp(`<${selector}\\b[^>]*>`, 'g')
  return [...html.matchAll(pattern)].map(([tag]) => {
    const attributes: HtmlTagAttributes = {}
    for (const match of tag.matchAll(/([A-Za-z_:][\w:.-]*)="([^"]*)"/g)) {
      const [, name, value] = match
      if (name && value) attributes[name.toLowerCase()] = value
    }
    if (selector === 'title') attributes.text = tag.replace(/<[^>]+>/g, '')
    return attributes
  })
}

const metaValues = (html: string, attribute: 'name' | 'property', key: string) =>
  readTags(html, 'meta')
    .filter((tag) => tag[attribute] === key)
    .map((tag) => tag.content)

const linksFor = (html: string, rel: string) =>
  readTags(html, 'link').filter((tag) => tag.rel === rel)

const sitemapUrlBlock = (xml: string, absoluteUrl: string) => {
  const locationIndex = xml.indexOf(`<loc>${absoluteUrl}</loc>`)
  if (locationIndex < 0) return ''
  const start = xml.lastIndexOf('<url>', locationIndex)
  const end = xml.indexOf('</url>', locationIndex)
  return start < 0 || end < 0 ? '' : xml.slice(start, end + '</url>'.length)
}

const assertCanonicalPath = async (
  request: APIRequestContext,
  path: string,
  canonicalPath: string,
  locale: 'id' | 'en',
) => {
  const response = await request.get(`${activeAppUrl}${path}`, { maxRedirects: 0 })
  if (response.status() === 200) {
    const html = await response.text()
    expect(html).toContain(`<html lang="${locale}"`)
    expect(linksFor(html, 'canonical')).toEqual([
      { rel: 'canonical', href: `${activeAppUrl}${canonicalPath}` },
    ])
    return
  }

  expect([301, 302, 307, 308]).toContain(response.status())
  const location = response.headers().location
  if (!location) throw new Error(`URL ${path} redirected without a Location header.`)
  const target = new URL(location, activeAppUrl)
  expect(target.origin).toBe(activeAppUrl)
  expect(target.pathname).toBe(canonicalPath)
}

const assertPrivateHtmlResponse = async (
  response: Awaited<ReturnType<APIRequestContext['get']>>,
  forbiddenValues: string[],
) => {
  expect(response.status()).toBe(200)
  expect(response.headers()['cache-control']).toContain('no-store')
  const html = await response.text()
  const head = html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0] ?? ''
  expect(metaValues(head, 'name', 'robots')).toEqual(['noindex, nofollow'])
  expect(linksFor(head, 'canonical')).toHaveLength(0)
  expect(readTags(head, 'meta').filter((tag) => tag.property?.startsWith('og:'))).toHaveLength(0)
  for (const value of forbiddenValues) expect(html).not.toContain(value)
}

const syntheticProfile = (marker: string) => ({
  name: `Synthetic SEO ${marker}`,
  location: 'Example Region, Test Country',
  headline: { id: 'Software Engineer', en: 'Software Engineer' },
  intro: {
    id: `Ringkasan profil terbit ${marker}.`,
    en: `Published profile introduction ${marker}.`,
  },
  employer: 'Example Test Studio',
  role: { id: 'Software Engineer', en: 'Software Engineer' },
  companyPeriod: { id: '2024–sekarang', en: '2024–present' },
  fullStackSince: '2025',
  contribution: { id: 'Kontribusi uji.', en: 'Synthetic test contribution.' },
  education: [
    {
      institution: 'Example University',
      program: { id: 'Program Uji', en: 'Test Program' },
      period: { id: '2021', en: '2021' },
    },
  ],
  stack: ['ExampleJS', 'TestDB'],
  contact: { email: `seo-${marker}@example.test`, linkedin: '', github: '' },
})

test.afterAll(async ({ playwright }) => {
  const owner = await playwright.request.newContext({ baseURL: appUrl })
  try {
    await signIn(owner)
    const ids = [...projectIds]
    if (ids.length > 0) {
      await database.query(
        'UPDATE projects SET draft_cover_media_id = NULL, published_cover_media_id = NULL WHERE id = ANY($1::uuid[])',
        [ids],
      )
      await database.query('DELETE FROM projects WHERE id = ANY($1::uuid[])', [ids])
    }
    for (const mediaId of mediaIds) await owner.delete(`/api/admin/media/${mediaId}`)
  } finally {
    await owner.dispose()
    await database.end()
  }
})

test('SEO configuration validates origins, defaults indexing off, and escapes XML', () => {
  expect(parseSiteOrigin('https://portfolio.example')).toBe('https://portfolio.example')
  expect(readSeoConfig({ SITE_ORIGIN: appUrl }).indexingEnabled).toBe(false)
  expect(() => readSeoConfig({ NODE_ENV: 'production' })).toThrow('SITE_ORIGIN is required')
  expect(() =>
    readSeoConfig({ SITE_ORIGIN: 'https://portfolio.example', SEO_INDEXING_ENABLED: 'yes' }),
  ).toThrow('SEO_INDEXING_ENABLED')
  expect(readSeoConfig({ SITE_ORIGIN: appUrl, SEO_INDEXING_ENABLED: 'true' })).toMatchObject({
    siteOrigin: appUrl,
    indexingEnabled: true,
  })
  for (const invalidOrigin of [
    'https://portfolio.example/',
    'https://portfolio.example/path',
    'https://user:secret@portfolio.example',
    'https://portfolio.example?preview=1',
    'https://portfolio.example#section',
    'ftp://portfolio.example',
  ])
    expect(() => parseSiteOrigin(invalidOrigin)).toThrow()

  const xml = createSitemapXml('https://portfolio.example', [
    { path: '/id/projects/example?source=a&label=<test>' },
  ])
  expect(xml).toContain('&amp;label=%3Ctest%3E')
  expect(xml).not.toContain('source=a&label=')
})

test('published SEO, sitemap, noindex, and historical slug redirects follow snapshots', async ({
  playwright,
  request,
  page,
}, testInfo) => {
  await withPreservedProfileState(async ({ clearPublication }) => {
    const owner = await playwright.request.newContext({ baseURL: appUrl })
    try {
      expect((await signIn(owner)).status()).toBe(200)
      await clearPublication()
      const marker = randomUUID().replaceAll('-', '').slice(0, 10)
      const profile = syntheticProfile(marker)
      expect((await owner.put('/api/admin/profile', { data: profile })).status()).toBe(200)
      const sitemapWithoutProfile = await (await request.get(`${activeAppUrl}/sitemap.xml`)).text()
      expect(sitemapWithoutProfile).not.toContain(`${activeAppUrl}/id/about`)
      expect(sitemapWithoutProfile).not.toContain(`${activeAppUrl}/en/about`)
      expect((await owner.post('/api/admin/profile/publish')).status()).toBe(200)

      const coverOneResponse = await owner.post('/api/admin/media', {
        multipart: {
          kind: 'project_image',
          file: { name: 'cover-one.png', mimeType: 'image/png', buffer: syntheticCover },
        },
      })
      expect(coverOneResponse.status()).toBe(201)
      const coverOneId = readId(await coverOneResponse.json())
      mediaIds.add(coverOneId)
      const coverTwoResponse = await owner.post('/api/admin/media', {
        multipart: {
          kind: 'project_image',
          file: { name: 'cover-two.png', mimeType: 'image/png', buffer: syntheticCover },
        },
      })
      expect(coverTwoResponse.status()).toBe(201)
      const coverTwoId = readId(await coverTwoResponse.json())
      mediaIds.add(coverTwoId)

      const projectResponse = await owner.post('/api/admin/projects', { data: { featured: false } })
      expect(projectResponse.status()).toBe(201)
      const projectId = readId(await projectResponse.json())
      projectIds.add(projectId)
      const idSlugOne = `seo-id-one-${marker}`
      const enSlugOne = `seo-en-one-${marker}`
      const idSlugTwo = `seo-id-two-${marker}`
      const idSlugThree = `seo-id-three-${marker}`
      const enSlugTwo = `seo-en-two-${marker}`
      const idSeoOne = `Published ID SEO ${marker}`
      const enSeoOne = `Published EN SEO ${marker}`
      const privateChanges = {
        featured: false,
        translations: [
          makeTranslation('id', idSlugOne, marker, 'Unauthorized SEO ID', 'Unauthorized ID'),
          makeTranslation('en', enSlugOne, marker, 'Unauthorized SEO EN', 'Unauthorized EN'),
        ],
      }
      const saveProject = ({ idSlug, enSlug, coverMediaId, seo }: SaveProjectInput) =>
        owner.put(`/api/admin/projects/${projectId}`, {
          data: {
            featured: false,
            coverMediaId,
            translations: [
              makeTranslation('id', idSlug, marker, seo.id.title, seo.id.description),
              makeTranslation('en', enSlug, marker, seo.en.title, seo.en.description),
            ],
          },
        })

      expect(
        (
          await request.put(`/api/admin/projects/${projectId}`, {
            data: privateChanges,
          })
        ).status(),
      ).toBe(401)
      const nonOwner = await playwright.request.newContext({ baseURL: appUrl })
      try {
        expect((await signInNonOwner(nonOwner)).status()).toBe(200)
        expect(
          (
            await nonOwner.put(`/api/admin/projects/${projectId}`, {
              data: privateChanges,
            })
          ).status(),
        ).toBe(403)
      } finally {
        await nonOwner.dispose()
      }

      expect(
        (
          await saveProject({
            idSlug: idSlugOne,
            enSlug: enSlugOne,
            coverMediaId: coverOneId,
            seo: {
              id: { title: idSeoOne, description: `Published ID description ${marker}` },
              en: { title: enSeoOne, description: `Published EN description ${marker}` },
            },
          })
        ).status(),
      ).toBe(200)
      expect((await owner.post(`/api/admin/projects/${projectId}/publish`)).status()).toBe(200)

      await page.setViewportSize({ width: 1440, height: 1000 })
      await page.goto(`${activeAppUrl}/id`)
      await expect(page.getByRole('heading', { name: `Synthetic SEO ${marker}` })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1440)
      await page.screenshot({
        path: testInfo.outputPath('wave-7-home-desktop.png'),
        fullPage: true,
      })
      await page.setViewportSize({ width: 390, height: 844 })
      await expect(page.getByRole('heading', { name: `Synthetic SEO ${marker}` })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
      await page.screenshot({
        path: testInfo.outputPath('wave-7-home-mobile.png'),
        fullPage: true,
      })

      for (const [path, locale] of [
        ['/id', 'id'],
        ['/en', 'en'],
        ['/id/about', 'id'],
        ['/en/about', 'en'],
        ['/id/projects', 'id'],
        ['/en/projects', 'en'],
      ] as const) {
        const activeResponse = await request.get(`${activeAppUrl}${path}`, {
          headers: { 'x-forwarded-host': 'attacker.example' },
        })
        expect(activeResponse.status()).toBe(200)
        const html = await activeResponse.text()
        expect(html).toContain(`<html lang="${locale}"`)
        const expectedTitle = path.endsWith('/about')
          ? `Synthetic SEO ${marker} — ${locale === 'id' ? 'Tentang' : 'About'}`
          : path.endsWith('/projects')
            ? `${locale === 'id' ? 'Proyek' : 'Projects'} — Synthetic SEO ${marker}`
            : `Synthetic SEO ${marker} — Software Engineer`
        expect(readTags(html, 'title').map((tag) => tag.text)).toEqual([expectedTitle])
        const expectedDescription = path.endsWith('/projects')
          ? locale === 'id'
            ? 'Pilihan proyek software engineering oleh Andri Wahyudi.'
            : 'Selected software engineering projects by Andri Wahyudi.'
          : locale === 'id'
            ? `Ringkasan profil terbit ${marker}.`
            : `Published profile introduction ${marker}.`
        expect(metaValues(html, 'name', 'description')).toEqual([expectedDescription])
        expect(metaValues(html, 'name', 'robots')).toEqual(['index, follow'])
        expect(linksFor(html, 'canonical')).toHaveLength(1)
        expect(linksFor(html, 'canonical')[0]?.href).toBe(`${activeAppUrl}${path}`)
        const expectedIdPath = path.replace(/^\/(id|en)/, '/id')
        const expectedEnPath = path.replace(/^\/(id|en)/, '/en')
        expect(linksFor(html, 'alternate')).toEqual([
          { rel: 'alternate', hreflang: 'id', href: `${activeAppUrl}${expectedIdPath}` },
          { rel: 'alternate', hreflang: 'en', href: `${activeAppUrl}${expectedEnPath}` },
          { rel: 'alternate', hreflang: 'x-default', href: `${activeAppUrl}${expectedIdPath}` },
        ])
        expect(metaValues(html, 'property', 'og:url')).toEqual([`${activeAppUrl}${path}`])
        expect(html).not.toContain('attacker.example')
      }

      const publishedIdPage = await request.get(`${activeAppUrl}/id/projects/${idSlugOne}`)
      expect(publishedIdPage.status()).toBe(200)
      const publishedIdHtml = await publishedIdPage.text()
      expect(readTags(publishedIdHtml, 'title')).toHaveLength(1)
      expect(metaValues(publishedIdHtml, 'name', 'robots')).toEqual(['index, follow'])
      expect(metaValues(publishedIdHtml, 'name', 'description')).toEqual([
        `Published ID description ${marker}`,
      ])
      expect(metaValues(publishedIdHtml, 'property', 'og:title')).toEqual([idSeoOne])
      expect(metaValues(publishedIdHtml, 'property', 'og:type')).toEqual(['article'])
      expect(metaValues(publishedIdHtml, 'property', 'og:image')).toEqual([
        `${activeAppUrl}/api/media/${coverOneId}`,
      ])
      expect(publishedIdHtml).toContain('<html lang="id"')
      expect(linksFor(publishedIdHtml, 'alternate')).toEqual([
        { rel: 'alternate', hreflang: 'id', href: `${activeAppUrl}/id/projects/${idSlugOne}` },
        { rel: 'alternate', hreflang: 'en', href: `${activeAppUrl}/en/projects/${enSlugOne}` },
        {
          rel: 'alternate',
          hreflang: 'x-default',
          href: `${activeAppUrl}/id/projects/${idSlugOne}`,
        },
      ])
      const publishedEnglishPage = await request.get(`${activeAppUrl}/en/projects/${enSlugOne}`)
      const publishedEnglishHtml = await publishedEnglishPage.text()
      expect(publishedEnglishPage.status()).toBe(200)
      expect(publishedEnglishHtml).toContain('<html lang="en"')
      expect(readTags(publishedEnglishHtml, 'title').map((tag) => tag.text)).toEqual([enSeoOne])
      expect(metaValues(publishedEnglishHtml, 'name', 'description')).toEqual([
        `Published EN description ${marker}`,
      ])
      expect(metaValues(publishedEnglishHtml, 'property', 'og:locale')).toEqual(['en_US'])
      expect(linksFor(publishedEnglishHtml, 'alternate')).toEqual([
        { rel: 'alternate', hreflang: 'id', href: `${activeAppUrl}/id/projects/${idSlugOne}` },
        { rel: 'alternate', hreflang: 'en', href: `${activeAppUrl}/en/projects/${enSlugOne}` },
        {
          rel: 'alternate',
          hreflang: 'x-default',
          href: `${activeAppUrl}/id/projects/${idSlugOne}`,
        },
      ])

      const canonicalPathCases = [
        ['/id/', '/id', 'id'],
        ['/en/', '/en', 'en'],
        ['/id/about/', '/id/about', 'id'],
        ['/en/about/', '/en/about', 'en'],
        ['/id/projects/', '/id/projects', 'id'],
        ['/en/projects/', '/en/projects', 'en'],
        [`/id/projects/${idSlugOne}/`, `/id/projects/${idSlugOne}`, 'id'],
        [`/en/projects/${enSlugOne}/`, `/en/projects/${enSlugOne}`, 'en'],
        ['/', '/id', 'id'],
        ['/about', '/id/about', 'id'],
        ['/projects', '/id/projects', 'id'],
        [`/projects/${idSlugOne}`, `/id/projects/${idSlugOne}`, 'id'],
      ] as const
      for (const [path, canonicalPath, locale] of canonicalPathCases)
        await assertCanonicalPath(request, path, canonicalPath, locale)

      for (const ambiguousPath of ['//evil.example/', '///evil.example/']) {
        const invalidPathResponse = await request.get(`${activeAppUrl}${ambiguousPath}`, {
          maxRedirects: 0,
        })
        expect(invalidPathResponse.status()).toBe(400)
        expect(invalidPathResponse.headers().location).toBeUndefined()
      }

      const localizedSlashQuery = await request.get(
        `${activeAppUrl}/id/?source=wave7&next=%2Fprojects`,
        {
          maxRedirects: 0,
        },
      )
      expect(localizedSlashQuery.status()).toBe(308)
      const localizedSlashLocation = localizedSlashQuery.headers().location
      if (!localizedSlashLocation) throw new Error('Slash redirect omitted Location.')
      const localizedSlashTarget = new URL(localizedSlashLocation, activeAppUrl)
      expect(localizedSlashTarget.origin).toBe(activeAppUrl)
      expect(localizedSlashTarget.pathname).toBe('/id')
      expect(localizedSlashTarget.searchParams.get('source')).toBe('wave7')
      expect(localizedSlashTarget.searchParams.get('next')).toBe('/projects')

      const detailSlashQuery = await request.get(
        `${activeAppUrl}/id/projects/${idSlugOne}/?source=wave7`,
        { maxRedirects: 0 },
      )
      expect(detailSlashQuery.status()).toBe(308)
      const detailSlashLocation = detailSlashQuery.headers().location
      if (!detailSlashLocation) throw new Error('Project slash redirect omitted Location.')
      const detailSlashTarget = new URL(detailSlashLocation, activeAppUrl)
      expect(detailSlashTarget.origin).toBe(activeAppUrl)
      expect(detailSlashTarget.pathname).toBe(`/id/projects/${idSlugOne}`)
      expect(detailSlashTarget.searchParams.get('source')).toBe('wave7')

      const missingProject = await request.get(`${activeAppUrl}/id/projects/seo-missing-${marker}`)
      const missingProjectHtml = await missingProject.text()
      expect(missingProject.status()).toBe(404)
      expect(metaValues(missingProjectHtml, 'name', 'robots')).toEqual(['noindex, nofollow'])
      expect(linksFor(missingProjectHtml, 'canonical')).toHaveLength(0)
      const failedDatabasePage = await request.get(
        `${failedDatabaseAppUrl}/id/projects/seo-unavailable-${marker}`,
      )
      expect(failedDatabasePage.status()).toBe(503)
      expect(metaValues(await failedDatabasePage.text(), 'name', 'robots')).toEqual([
        'noindex, nofollow',
      ])

      const privateModePage = await request.get(`${appUrl}/id/projects/${idSlugOne}`)
      expect(metaValues(await privateModePage.text(), 'name', 'robots')).toEqual([
        'noindex, nofollow',
      ])
      const privateModeRobots = await request.get(`${appUrl}/robots.txt`)
      expect(await privateModeRobots.text()).toBe('User-agent: *\nDisallow: /\n')
      expect(await (await request.get(`${appUrl}/sitemap.xml`)).text()).not.toContain(idSlugOne)

      const activeRobots = await request.get(`${activeAppUrl}/robots.txt`, {
        headers: { 'x-forwarded-host': 'attacker.example' },
      })
      const activeRobotsText = await activeRobots.text()
      expect(activeRobotsText).toContain('Disallow: /admin')
      expect(activeRobotsText).toContain('Disallow: /login')
      expect(activeRobotsText).toContain(`Sitemap: ${activeAppUrl}/sitemap.xml`)
      expect(activeRobotsText).not.toContain('attacker.example')
      const initialSitemapResponse = await request.get(`${activeAppUrl}/sitemap.xml`, {
        headers: { 'x-forwarded-host': 'attacker.example' },
      })
      expect(initialSitemapResponse.status()).toBe(200)
      const initialSitemap = await initialSitemapResponse.text()
      const initialIdProjectSitemapBlock = sitemapUrlBlock(
        initialSitemap,
        `${activeAppUrl}/id/projects/${idSlugOne}`,
      )
      expect(initialIdProjectSitemapBlock).toContain('<lastmod>')
      expect(initialSitemap).toContain(`<loc>${activeAppUrl}/id/projects/${idSlugOne}</loc>`)
      expect(initialSitemap).toContain(`<loc>${activeAppUrl}/en/projects/${enSlugOne}</loc>`)
      expect(initialSitemap).not.toContain('seo-id-two')
      expect(initialSitemap).not.toContain('/admin')
      expect(initialSitemap).not.toContain('/login')
      expect(initialSitemap).not.toContain('/api/')
      expect(initialSitemap).not.toContain('/preview/')
      expect(await (await request.get(`${failedDatabaseAppUrl}/sitemap.xml`)).status()).toBe(503)
      const disabledSitemapFailure = await request.get(`${failedDatabaseNoIndexAppUrl}/sitemap.xml`)
      expect(disabledSitemapFailure.status()).toBe(503)
      const disabledSitemapError = await disabledSitemapFailure.text()
      expect(disabledSitemapError).toBe('Sitemap temporarily unavailable.\n')
      expect(disabledSitemapError).not.toContain(idSlugOne)

      const draftIdTitle = `Draft ID SEO ${marker}`
      const draftEnTitle = `Draft EN SEO ${marker}`
      expect(
        (
          await saveProject({
            idSlug: idSlugTwo,
            enSlug: enSlugOne,
            coverMediaId: coverTwoId,
            seo: {
              id: { title: draftIdTitle, description: `Draft ID description ${marker}` },
              en: { title: draftEnTitle, description: `Draft EN description ${marker}` },
            },
          })
        ).status(),
      ).toBe(200)
      const stillPublishedPage = await request.get(`${activeAppUrl}/id/projects/${idSlugOne}`)
      const stillPublishedHtml = await stillPublishedPage.text()
      expect(metaValues(stillPublishedHtml, 'property', 'og:title')).toEqual([idSeoOne])
      expect(metaValues(stillPublishedHtml, 'property', 'og:image')).toEqual([
        `${activeAppUrl}/api/media/${coverOneId}`,
      ])
      expect(stillPublishedHtml).not.toContain(draftIdTitle)
      expect((await request.get(`${activeAppUrl}/id/projects/${idSlugTwo}`)).status()).toBe(404)
      const draftSitemap = await (await request.get(`${activeAppUrl}/sitemap.xml`)).text()
      expect(draftSitemap).toContain(`<loc>${activeAppUrl}/id/projects/${idSlugOne}</loc>`)
      expect(draftSitemap).not.toContain(idSlugTwo)
      expect(sitemapUrlBlock(draftSitemap, `${activeAppUrl}/id/projects/${idSlugOne}`)).toBe(
        initialIdProjectSitemapBlock,
      )
      expect((await owner.post(`/api/admin/projects/${projectId}/publish`)).status()).toBe(200)

      const idAliasOne = await request.get(`${activeAppUrl}/id/projects/${idSlugOne}`, {
        maxRedirects: 0,
      })
      expect(idAliasOne.status()).toBe(308)
      expect(idAliasOne.headers().location).toBe(`/id/projects/${idSlugTwo}`)
      expect((await request.get(`${appUrl}/api/projects/id/${idSlugOne}`)).status()).toBe(404)
      const changedIdPage = await request.get(`${activeAppUrl}/id/projects/${idSlugTwo}`)
      const changedIdHtml = await changedIdPage.text()
      expect(metaValues(changedIdHtml, 'property', 'og:title')).toEqual([draftIdTitle])
      expect(metaValues(changedIdHtml, 'name', 'description')).toEqual([
        `Draft ID description ${marker}`,
      ])
      expect(metaValues(changedIdHtml, 'property', 'og:image')).toEqual([
        `${activeAppUrl}/api/media/${coverTwoId}`,
      ])
      expect(
        metaValues(
          await (await request.get(`${activeAppUrl}/en/projects/${enSlugOne}`)).text(),
          'property',
          'og:title',
        ),
      ).toEqual([draftEnTitle])

      expect(
        (
          await saveProject({
            idSlug: idSlugThree,
            enSlug: enSlugTwo,
            coverMediaId: coverTwoId,
            seo: {
              id: {
                title: `Second ID SEO ${marker}`,
                description: `Second ID description ${marker}`,
              },
              en: {
                title: `Second EN SEO ${marker}`,
                description: `Second EN description ${marker}`,
              },
            },
          })
        ).status(),
      ).toBe(200)
      expect((await owner.post(`/api/admin/projects/${projectId}/publish`)).status()).toBe(200)
      for (const oldSlug of [idSlugOne, idSlugTwo]) {
        const response = await request.get(`${activeAppUrl}/id/projects/${oldSlug}`, {
          maxRedirects: 0,
        })
        expect(response.status()).toBe(308)
        expect(response.headers().location).toBe(`/id/projects/${idSlugThree}`)
      }
      const oldEnglish = await request.get(`${activeAppUrl}/en/projects/${enSlugOne}`, {
        maxRedirects: 0,
      })
      expect(oldEnglish.status()).toBe(308)
      expect(oldEnglish.headers().location).toBe(`/en/projects/${enSlugTwo}`)
      const latestSitemap = await (await request.get(`${activeAppUrl}/sitemap.xml`)).text()
      expect(latestSitemap).toContain(`<loc>${activeAppUrl}/id/projects/${idSlugThree}</loc>`)
      expect(latestSitemap).toContain(`<loc>${activeAppUrl}/en/projects/${enSlugTwo}</loc>`)
      expect(latestSitemap).not.toContain(idSlugOne)
      expect(latestSitemap).not.toContain(idSlugTwo)
      expect(latestSitemap).not.toContain(enSlugOne)

      expect(
        (
          await saveProject({
            idSlug: idSlugOne,
            enSlug: enSlugOne,
            coverMediaId: coverOneId,
            seo: {
              id: {
                title: `Reverted ID SEO ${marker}`,
                description: `Reverted ID description ${marker}`,
              },
              en: {
                title: `Reverted EN SEO ${marker}`,
                description: `Reverted EN description ${marker}`,
              },
            },
          })
        ).status(),
      ).toBe(200)
      expect((await owner.post(`/api/admin/projects/${projectId}/publish`)).status()).toBe(200)
      expect((await request.get(`${activeAppUrl}/id/projects/${idSlugOne}`)).status()).toBe(200)
      const revertedCurrent = await request.get(`${activeAppUrl}/id/projects/${idSlugThree}`, {
        maxRedirects: 0,
      })
      expect(revertedCurrent.status()).toBe(308)
      expect(revertedCurrent.headers().location).toBe(`/id/projects/${idSlugOne}`)

      const secondProjectResponse = await owner.post('/api/admin/projects', {
        data: { featured: false },
      })
      const secondProjectId = readId(await secondProjectResponse.json())
      projectIds.add(secondProjectId)
      const secondIdSlug = `seo-second-id-${marker}`
      const secondEnSlug = `seo-second-en-${marker}`
      const secondDraft = await owner.put(`/api/admin/projects/${secondProjectId}`, {
        data: {
          featured: false,
          translations: [
            makeTranslation('id', secondIdSlug, marker, '', ''),
            makeTranslation('en', secondEnSlug, marker, '', ''),
          ],
        },
      })
      expect(secondDraft.status()).toBe(200)
      const parallelProjectIds = await Promise.all(
        ['first', 'second'].map(async () => {
          const response = await owner.post('/api/admin/projects', {
            data: { featured: false },
          })
          expect(response.status()).toBe(201)
          const id = readId(await response.json())
          projectIds.add(id)
          return id
        }),
      )
      const competingSlug = `seo-parallel-${marker}`
      const parallelSaves = await Promise.all(
        parallelProjectIds.map((parallelProjectId, index) =>
          owner.put(`/api/admin/projects/${parallelProjectId}`, {
            data: {
              featured: false,
              translations: [
                makeTranslation('id', competingSlug, marker, '', ''),
                makeTranslation('en', `seo-parallel-en-${index}-${marker}`, marker, '', ''),
              ],
            },
          }),
        ),
      )
      expect(parallelSaves.map((response) => response.status()).sort()).toEqual([200, 409])
      const parallelSlugOwners = await database.query<{ project_id: string }>(
        'SELECT project_id FROM project_drafts WHERE locale = $1 AND slug = $2',
        ['id', competingSlug],
      )
      expect(parallelSlugOwners.rows).toHaveLength(1)

      const currentCollision = await owner.put(`/api/admin/projects/${secondProjectId}`, {
        data: {
          featured: false,
          translations: [
            makeTranslation('id', idSlugOne, marker, '', ''),
            makeTranslation('en', secondEnSlug, marker, '', ''),
          ],
        },
      })
      expect(currentCollision.status()).toBe(409)
      const historyCollision = await owner.put(`/api/admin/projects/${secondProjectId}`, {
        data: {
          featured: false,
          translations: [
            makeTranslation('id', idSlugTwo, marker, '', ''),
            makeTranslation('en', secondEnSlug, marker, '', ''),
          ],
        },
      })
      expect(historyCollision.status()).toBe(409)
      await database.query(
        'UPDATE project_drafts SET slug = $1 WHERE project_id = $2 AND locale = $3',
        [idSlugTwo, secondProjectId, 'id'],
      )
      const bypassedDraftPublish = await owner.post(
        `/api/admin/projects/${secondProjectId}/publish`,
      )
      expect(bypassedDraftPublish.status()).toBe(409)
      expect(
        (
          await request.get(`${activeAppUrl}/id/projects/${idSlugTwo}`, { maxRedirects: 0 })
        ).headers().location,
      ).toBe(`/id/projects/${idSlugOne}`)

      const invalidSeoDraft = await owner.put(`/api/admin/projects/${secondProjectId}`, {
        data: {
          featured: false,
          translations: [
            { ...makeTranslation('id', secondIdSlug, marker, '', ''), seoTitle: 'x'.repeat(71) },
            makeTranslation('en', secondEnSlug, marker, '', ''),
          ],
        },
      })
      expect(invalidSeoDraft.status()).toBe(400)
      expect(await invalidSeoDraft.json()).toMatchObject({
        fields: expect.arrayContaining([
          expect.objectContaining({ locale: 'id', field: 'seoTitle' }),
        ]),
      })

      expect(
        (
          await owner.put(`/api/admin/projects/${secondProjectId}`, {
            data: {
              featured: false,
              translations: [
                makeTranslation('id', secondIdSlug, marker, '', ''),
                makeTranslation('en', secondEnSlug, marker, '', ''),
              ],
            },
          })
        ).status(),
      ).toBe(200)
      expect((await owner.post(`/api/admin/projects/${secondProjectId}/publish`)).status()).toBe(
        200,
      )
      const projectWithoutCover = await request.get(`${activeAppUrl}/id/projects/${secondIdSlug}`)
      expect(projectWithoutCover.status()).toBe(200)
      const projectWithoutCoverHtml = await projectWithoutCover.text()
      expect(metaValues(projectWithoutCoverHtml, 'property', 'og:image')).toEqual([])
      expect(metaValues(projectWithoutCoverHtml, 'property', 'og:title')).toEqual([
        `Proyek uji SEO ${marker}`,
      ])
      expect(metaValues(projectWithoutCoverHtml, 'name', 'description')).toEqual([
        `Ringkasan terbit ${marker}`,
      ])

      expect((await owner.post(`/api/admin/projects/${projectId}/unpublish`)).status()).toBe(200)
      expect((await owner.post(`/api/admin/projects/${secondProjectId}/unpublish`)).status()).toBe(
        200,
      )
      for (const slug of [idSlugOne, idSlugTwo, idSlugThree]) {
        expect(
          (await request.get(`${activeAppUrl}/id/projects/${slug}`, { maxRedirects: 0 })).status(),
        ).toBe(404)
      }
      const unpublishedSitemap = await (await request.get(`${activeAppUrl}/sitemap.xml`)).text()
      expect(unpublishedSitemap).not.toContain(idSlugOne)
      expect(unpublishedSitemap).not.toContain(idSlugTwo)
      expect(unpublishedSitemap).not.toContain(idSlugThree)

      const previewTranslations = [
        {
          ...makeTranslation('id', idSlugOne, marker, `Reverted ID SEO ${marker}`, ''),
          title: `Draft preview ${marker}`,
        },
        makeTranslation('en', enSlugOne, marker, `Reverted EN SEO ${marker}`, ''),
      ]
      expect(
        (
          await owner.put(`/api/admin/projects/${projectId}`, {
            data: { featured: false, coverMediaId: coverOneId, translations: previewTranslations },
          })
        ).status(),
      ).toBe(200)
      expect(
        (await request.get(`${appUrl}/api/admin/projects/${projectId}/preview/id`)).status(),
      ).toBe(401)

      const loginResponse = await request.get(`${activeAppUrl}/login`)
      await assertPrivateHtmlResponse(loginResponse, [idSeoOne, draftIdTitle])
      for (const path of [
        '/admin',
        '/admin/profile',
        '/admin/profile/preview',
        `/admin/projects/${projectId}`,
        `/admin/projects/${projectId}/preview/id`,
      ]) {
        const privateResponse = await owner.get(path)
        await assertPrivateHtmlResponse(privateResponse, [
          idSeoOne,
          draftIdTitle,
          `Draft preview ${marker}`,
        ])
      }
      await page.goto(`${activeAppUrl}/login`)
      await page.getByLabel(/Email/).fill(testOwner.email)
      await page.getByLabel(/Password|Kata sandi/).fill(testOwner.password)
      await page.getByRole('button', { name: /Sign in|Masuk/ }).click()
      await expect(page).toHaveURL(`${activeAppUrl}/admin`)
      await page.goto(`${activeAppUrl}/admin/projects/${projectId}`)
      await expect(page.locator('#id-seo-title')).toHaveAttribute('maxlength', '70')
      await expect(page.locator('#en-seo-description')).toHaveAttribute('maxlength', '160')
      await page.goto(`${activeAppUrl}/admin/profile`)
      await page.goto(`${activeAppUrl}/admin/projects/${projectId}/preview/id`)
      await expect(
        page.getByRole('heading', { level: 1, name: `Draft preview ${marker}` }),
      ).toBeVisible()
    } finally {
      await owner.dispose()
    }
  })
})
