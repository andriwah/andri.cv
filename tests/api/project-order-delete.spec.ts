import { expect, test } from '@playwright/test'
import type { APIRequestContext, Locator, Page } from '@playwright/test'
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import sharp from 'sharp'
import { Pool } from 'pg'
import type { PoolClient } from 'pg'

import { testNonOwner, testOwner } from '../fixtures/auth-accounts'
import { waitForStartHydration } from '../fixtures/public-page'
import { emptyProfileDraft } from '../../src/modules/profile/schemas'
import { buildHomeProjectCards, selectHomeProjects } from '../../src/modules/projects/home-projects'

const appUrl = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000'
const testDatabaseUrl = process.env.DATABASE_URL_TEST
if (!testDatabaseUrl) throw new Error('DATABASE_URL_TEST is required for project management tests.')
const parsedTestDatabaseUrl = new URL(testDatabaseUrl)
if (
  !['localhost', '127.0.0.1', '::1', '[::1]'].includes(parsedTestDatabaseUrl.hostname) ||
  parsedTestDatabaseUrl.pathname !== '/andri_test'
)
  throw new Error('Project management tests are restricted to the local andri_test database.')

type Locale = 'id' | 'en'
type PublishedProject = { id: string; title: string; slug: string; featured: boolean }
type AdminProject = { id: string; published: boolean }
type SyntheticProject = { id: string; title: string; slugs: Record<Locale, string> }
type ProjectOrderSnapshot = {
  id: string
  sort_order: number
  published_sort_order: number
}
type OrderRequestEvidence = { method: string; body: string | null }
type OrderResponseEvidence = { method: string; status: number }

const database = new Pool({ connectionString: testDatabaseUrl })
const projectIds: string[] = []
const mediaIds = new Set<string>()
const screenshotRoot = resolve(process.cwd(), '.tools/state/wave-8/screenshots')
const homeScreenshotRoot = resolve(process.cwd(), '.tools/state/wave-14/after-controls-right')
const wave23ScreenshotRoot = resolve(process.cwd(), '.tools/state/wave-23')
const wave26ScreenshotRoot = resolve(process.cwd(), '.tools/state/wave-26')
let initialProjectOrder: ProjectOrderSnapshot[] = []
const syntheticCover = await sharp({
  create: { width: 96, height: 54, channels: 3, background: { r: 39, g: 59, b: 72 } },
})
  .png()
  .toBuffer()

const signIn = async (context: APIRequestContext, account: typeof testOwner) =>
  context.post(`${appUrl}/api/auth/sign-in/email`, {
    data: { email: account.email, password: account.password },
    headers: { origin: appUrl, 'x-forwarded-for': '198.51.100.42' },
  })

const readId = (value: unknown): string => {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('id' in value) ||
    typeof value.id !== 'string'
  )
    throw new Error('Project management API did not return an identifier.')
  return value.id
}

const parseAdminProjects = (value: unknown): AdminProject[] => {
  if (!Array.isArray(value)) throw new Error('Admin project list is not an array.')
  const projects: AdminProject[] = []
  for (const candidate of value) {
    if (
      typeof candidate !== 'object' ||
      candidate === null ||
      !('id' in candidate) ||
      typeof candidate.id !== 'string' ||
      !('published' in candidate) ||
      typeof candidate.published !== 'boolean'
    )
      throw new Error('Admin project list contains an invalid project.')
    projects.push({ id: candidate.id, published: candidate.published })
  }
  return projects
}

const parsePublishedProjects = (value: unknown): PublishedProject[] => {
  if (!Array.isArray(value)) throw new Error('Published project list is not an array.')
  const projects: PublishedProject[] = []
  for (const candidate of value) {
    if (
      typeof candidate !== 'object' ||
      candidate === null ||
      !('id' in candidate) ||
      typeof candidate.id !== 'string' ||
      !('title' in candidate) ||
      typeof candidate.title !== 'string' ||
      !('slug' in candidate) ||
      typeof candidate.slug !== 'string' ||
      !('featured' in candidate) ||
      typeof candidate.featured !== 'boolean'
    )
      throw new Error('Published project list contains an invalid project.')
    projects.push({
      id: candidate.id,
      title: candidate.title,
      slug: candidate.slug,
      featured: candidate.featured,
    })
  }
  return projects
}

const readAdminProjects = async (context: APIRequestContext) => {
  const response = await context.get('/api/admin/projects')
  if (!response.ok()) throw new Error('Could not read the admin project list.')
  return parseAdminProjects(await response.json())
}

const readPublishedProjects = async (context: APIRequestContext, locale: Locale) => {
  const response = await context.get(`/api/projects/${locale}`)
  if (!response.ok()) throw new Error(`Could not read published projects in ${locale}.`)
  return parsePublishedProjects(await response.json())
}

const makeTranslation = (locale: Locale, slug: string, title: string, coverAlt: string) => ({
  locale,
  title,
  summary:
    locale === 'id'
      ? 'Ringkasan sintetis untuk menguji urutan proyek dan tata letak layar sempit.'
      : 'Synthetic summary used to verify project ordering and narrow screen layouts.',
  slug,
  coverAlt,
  body: {
    type: 'doc',
    content: [
      {
        type: 'paragraph',
        content: [{ type: 'text', text: `Synthetic Wave 8 body in ${locale}.` }],
      },
    ],
  },
})

const saveDraft = async (
  context: APIRequestContext,
  projectId: string,
  marker: string,
  index: number,
  featured: boolean,
  coverMediaId: string | null = null,
) => {
  const title =
    index === 1
      ? `Wave 8 ${marker} synthetic editorial headline for narrow-screen layout review`
      : `Wave 8 ${marker} project ${index}`
  const slugs = {
    id: `wave8-${marker}-id-${index}`,
    en: `wave8-${marker}-en-${index}`,
  }
  const response = await context.put(`/api/admin/projects/${projectId}`, {
    data: {
      featured,
      coverMediaId,
      translations: [
        makeTranslation('id', slugs.id, title, coverMediaId ? `Sampul sintetis ${index}` : ''),
        makeTranslation('en', slugs.en, title, coverMediaId ? `Synthetic cover ${index}` : ''),
      ],
    },
  })
  expect(response.status(), await response.text()).toBe(200)
  return { title, slugs }
}

const createProject = async (
  context: APIRequestContext,
  marker: string,
  index: number,
  featured: boolean,
  coverMediaId: string | null = null,
  publish = true,
): Promise<SyntheticProject> => {
  const response = await context.post('/api/admin/projects', { data: { featured: false } })
  expect(response.status(), await response.text()).toBe(201)
  const projectId = readId(await response.json())
  projectIds.push(projectId)
  const draft = await saveDraft(context, projectId, marker, index, featured, coverMediaId)
  if (publish)
    expect((await context.post(`/api/admin/projects/${projectId}/publish`)).status()).toBe(200)
  return { id: projectId, title: draft.title, slugs: draft.slugs }
}

const readPageSlugs = async (
  page: Page,
  locale: Locale,
  marker: string,
  expectedUrl: string,
  expectedMarkerCount: number,
) => {
  const markerLinks = page.locator(`main a[href*="${marker}"]`)
  await expect(page).toHaveURL(expectedUrl)
  await expect(page.locator('html')).toHaveAttribute('lang', locale)
  await expect(markerLinks).toHaveCount(expectedMarkerCount)
  await expect(markerLinks.first()).toBeVisible()
  return markerLinks.evaluateAll(
    (anchors, options) =>
      anchors.flatMap((anchor) => {
        const href = anchor.getAttribute('href')
        const slug = href?.split('/').at(-1)
        return slug?.startsWith(`wave8-${options.marker}-`) &&
          href?.includes(`/${options.locale}/projects/`)
          ? [slug]
          : []
      }),
    { locale, marker },
  )
}

const assertNoHorizontalOverflow = async (page: Page, description: string) => {
  const dimensions = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
  }))
  expect(dimensions.document, `${description} has horizontal overflow`).toBeLessThanOrEqual(
    dimensions.viewport + 1,
  )
}

type ProjectLinkExpectation = {
  websiteUrl: string
  githubUrl: string
  showWebsite: boolean
  showGithub: boolean
}

const assertHomeProjectLinks = async (
  card: Locator,
  project: ProjectLinkExpectation,
  locale: Locale,
) => {
  const websiteVisible = Boolean(project.showWebsite && project.websiteUrl)
  const githubVisible = Boolean(project.showGithub && project.githubUrl)
  const actions = card.getByTestId('home-project-actions')
  await expect(actions).toHaveCount(websiteVisible || githubVisible ? 1 : 0)
  const website = card.getByTestId('home-project-website')
  const github = card.getByTestId('home-project-github')
  if (websiteVisible) {
    await expect(website).toHaveAttribute('href', project.websiteUrl)
    await expect(website).toHaveAttribute('target', '_blank')
    await expect(website).toHaveAttribute('rel', 'noreferrer')
    await expect(website).toHaveText('Website')
  } else {
    await expect(website).toHaveCount(0)
  }
  if (githubVisible) {
    await expect(github).toHaveAttribute('href', project.githubUrl)
    await expect(github).toHaveAttribute('target', '_blank')
    await expect(github).toHaveAttribute('rel', 'noreferrer')
    await expect(github).toHaveText('GitHub')
  } else {
    await expect(github).toHaveCount(0)
  }
  await expect(card.getByRole('button')).toHaveCount(0)
  void locale
}

const tabToAccessibleButton = async (
  page: Page,
  expected: (button: { label: string; text: string }) => boolean,
) => {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    await page.keyboard.press('Tab')
    const activeButton = await page.evaluate(() => {
      const active = document.activeElement
      return active instanceof HTMLButtonElement
        ? { label: active.getAttribute('aria-label') ?? '', text: active.innerText.trim() }
        : null
    })
    if (activeButton && expected(activeButton)) return activeButton
  }
  throw new Error('Keyboard navigation could not focus the expected admin action.')
}

const tabToPublicLink = async (page: Page, expectedPath: string) => {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    await page.keyboard.press('Tab')
    const activePath = await page.evaluate(() => {
      const active = document.activeElement
      if (!(active instanceof HTMLAnchorElement)) return null
      return new URL(active.href).pathname
    })
    if (activePath === expectedPath) return
  }
  throw new Error(`Keyboard navigation could not focus ${expectedPath}.`)
}

const assertHeadingHierarchy = async (page: Page) => {
  const levels = await page
    .locator('main h1, main h2, main h3, main h4, main h5, main h6')
    .evaluateAll((headings) => headings.map((heading) => Number(heading.tagName.slice(1))))
  expect(levels.filter((level) => level === 1)).toHaveLength(1)
  for (let index = 1; index < levels.length; index += 1)
    expect(levels[index] ?? 0).toBeLessThanOrEqual((levels[index - 1] ?? 0) + 1)
}

const assertPublicNavigationTargets = async (page: Page) => {
  const menuButton = page.locator('button[aria-controls^="public-navigation-"]')
  const isMobileNavigation = await menuButton.isVisible()
  if (isMobileNavigation) {
    await waitForStartHydration(page)
    await menuButton.click()
    await expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('.public-navigation-menu a').first()).toBeFocused()
  }
  const targets = await page.locator('.public-navigation-menu a:visible').evaluateAll((links) =>
    links.map((link) => {
      const bounds = link.getBoundingClientRect()
      return { width: bounds.width, height: bounds.height }
    }),
  )
  expect(targets.length).toBeGreaterThanOrEqual(3)
  for (const target of targets) {
    expect(target.width).toBeGreaterThanOrEqual(44)
    expect(target.height).toBeGreaterThanOrEqual(44)
  }
  if (isMobileNavigation) {
    await page.keyboard.press('Escape')
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    await expect(menuButton).toBeFocused()
  }
}

const assertSkipLinkFocus = async (page: Page, locale: Locale) => {
  const skipLink = page.getByRole('link', {
    name: locale === 'id' ? 'Langsung ke konten' : 'Skip to content',
  })
  const hiddenTop = await skipLink.evaluate((element) => element.getBoundingClientRect().top)
  expect(hiddenTop).toBeLessThan(0)
  await page.keyboard.press('Tab')
  await expect(skipLink).toBeFocused()
  await expect(skipLink).toHaveAttribute('href', '#main-content')
  const focusStyle = await skipLink.evaluate((element) => {
    const bounds = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    return {
      top: bounds.top,
      left: bounds.left,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
    }
  })
  expect(focusStyle.top).toBeGreaterThanOrEqual(0)
  expect(focusStyle.top).toBeLessThan(16)
  expect(focusStyle.left).toBeGreaterThanOrEqual(0)
  expect(focusStyle.outlineStyle).toBe('solid')
  expect(focusStyle.outlineWidth).toBe('3px')
}

const verifyVisualWidths = async (page: Page, locale: Locale, route: string) => {
  for (const width of [1440, 1024, 768, 390, 320]) {
    const height = width < 500 ? 844 : width < 800 ? 1024 : 900
    await page.setViewportSize({ width, height })
    await assertNoHorizontalOverflow(page, `${locale} ${route} at ${width}px`)
  }
}

const getAvailablePort = async () =>
  new Promise<number>((resolvePromise, rejectPromise) => {
    const server = createServer()
    server.once('error', rejectPromise)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      if (!address || typeof address === 'string') {
        server.close()
        rejectPromise(new Error('Could not allocate a local empty-state test port.'))
        return
      }
      server.close((error) => {
        if (error) rejectPromise(error)
        else resolvePromise(address.port)
      })
    })
  })

const stopApplication = async (application: ReturnType<typeof spawn> | null) => {
  if (!application || application.exitCode !== null) return
  const stopped = new Promise<void>((resolvePromise) =>
    application.once('close', () => resolvePromise()),
  )
  application.kill('SIGTERM')
  const didStop = await Promise.race([stopped.then(() => true), delay(5000).then(() => false)])
  if (!didStop) {
    application.kill('SIGKILL')
    await stopped
  }
}

const startIsolatedHomeServer = async () => {
  const databaseUrl = new URL(testDatabaseUrl)
  const adminUrl = new URL(databaseUrl)
  adminUrl.pathname = '/postgres'
  const token = randomUUID().replaceAll('-', '')
  const databaseName = `wave14_home_${token}`
  const scratchUrl = new URL(databaseUrl)
  scratchUrl.pathname = `/${databaseName}`
  const uploadRoot = resolve('.tools/state/wave-14/uploads', token)
  const publishedCoverMediaId = randomUUID()
  const draftCoverMediaId = randomUUID()
  const publishedCoverStorageKey = `project_image/${publishedCoverMediaId}.png`
  const draftCoverStorageKey = `project_image/${draftCoverMediaId}.png`
  const adminPool = new Pool({ connectionString: adminUrl.toString() })
  const port = await getAvailablePort()
  const origin = `http://127.0.0.1:${port}`
  let application: ReturnType<typeof spawn> | null = null
  let databaseCreated = false
  try {
    await adminPool.query(`CREATE DATABASE "${databaseName}"`)
    databaseCreated = true
    const scratchPool = new Pool({ connectionString: scratchUrl.toString() })
    try {
      await migrate(drizzle(scratchPool), { migrationsFolder: 'drizzle' })
      const profile = emptyProfileDraft()
      profile.name = 'Synthetic profile'
      profile.homeDisplayTitle = { id: 'Synthetic profile', en: 'Synthetic profile' }
      profile.location = 'Synthetic test location'
      profile.headline = { id: 'Profil sintetis', en: 'Synthetic profile' }
      profile.intro = { id: 'Pengenalan profil uji.', en: 'Synthetic profile introduction.' }
      profile.employer = 'Synthetic employer'
      profile.role = { id: 'Peran uji', en: 'Synthetic test role' }
      profile.companyPeriod = { id: 'Periode uji', en: 'Synthetic test period' }
      profile.contribution = {
        id: 'Ringkasan kontribusi sintetis.',
        en: 'Synthetic contribution summary.',
      }
      profile.contact.email = 'empty-state@example.invalid'
      await scratchPool.query(
        `INSERT INTO profile_publications (id, content, updated_at)
         VALUES ('main', $1::jsonb, now())`,
        [JSON.stringify(profile)],
      )
      await mkdir(resolve(uploadRoot, 'project_image'), { recursive: true })
      await Promise.all([
        writeFile(resolve(uploadRoot, publishedCoverStorageKey), syntheticCover, {
          flag: 'wx',
          mode: 0o600,
        }),
        writeFile(resolve(uploadRoot, draftCoverStorageKey), syntheticCover, {
          flag: 'wx',
          mode: 0o600,
        }),
      ])
      await scratchPool.query(
        `INSERT INTO media_assets (id, kind, storage_key, original_name, mime_type, byte_size, width, height)
         VALUES
         ($1, 'project_image', $2, 'synthetic-cover.png', 'image/png', $4, 96, 54),
         ($3, 'project_image', $5, 'synthetic-draft-cover.png', 'image/png', $4, 96, 54)`,
        [
          publishedCoverMediaId,
          publishedCoverStorageKey,
          draftCoverMediaId,
          syntheticCover.byteLength,
          draftCoverStorageKey,
        ],
      )
      const publishedProjects = await scratchPool.query<{ count: number }>(
        'SELECT count(*)::integer AS count FROM projects WHERE published = true AND deleted_at IS NULL',
      )
      expect(publishedProjects.rows[0]?.count).toBe(0)
    } finally {
      await scratchPool.end()
    }

    await mkdir(uploadRoot, { recursive: true })
    application = spawn(
      'bun',
      [
        '--bun',
        'vite',
        'dev',
        '--host',
        '127.0.0.1',
        '--strictPort',
        '--port',
        String(port),
        '--bypass-lock',
      ],
      {
        cwd: process.cwd(),
        env: {
          ...process.env,
          DATABASE_URL_DEV: scratchUrl.toString(),
          UPLOAD_DIR: uploadRoot,
          BETTER_AUTH_URL: origin,
          SITE_ORIGIN: origin,
          SEO_INDEXING_ENABLED: 'false',
        },
        stdio: 'ignore',
      },
    )
    let lastFailure: unknown
    for (let attempt = 0; attempt < 60; attempt += 1) {
      if (application.exitCode !== null)
        throw new Error('The isolated empty-state server stopped before becoming ready.')
      try {
        const response = await fetch(`${origin}/id`)
        if (response.ok)
          return {
            origin,
            seedPublishedProjects: async (count: number) => {
              const seedPool = new Pool({ connectionString: scratchUrl.toString() })
              try {
                await seedPool.query('DELETE FROM projects')
                const seededProjects: Array<{
                  id: string
                  featured: boolean
                  titles: Record<Locale, string>
                  summaries: Record<Locale, string>
                  slugs: Record<Locale, string>
                  coverMediaId: string | null
                  websiteUrl: string
                  githubUrl: string
                  showWebsite: boolean
                  showGithub: boolean
                }> = []
                const linkVariants = [
                  {
                    websiteUrl: 'https://example.com/one',
                    githubUrl: 'https://github.com/example/one',
                    showWebsite: true,
                    showGithub: true,
                  },
                  {
                    websiteUrl: 'https://example.com/two',
                    githubUrl: '',
                    showWebsite: true,
                    showGithub: true,
                  },
                  {
                    websiteUrl: '',
                    githubUrl: 'https://github.com/example/three',
                    showWebsite: true,
                    showGithub: false,
                  },
                  {
                    websiteUrl: 'https://example.com/four',
                    githubUrl: 'https://github.com/example/four',
                    showWebsite: false,
                    showGithub: false,
                  },
                  {
                    websiteUrl: 'https://example.com/five',
                    githubUrl: 'https://github.com/example/five',
                    showWebsite: true,
                    showGithub: true,
                  },
                ] as const
                for (let index = 0; index < count; index += 1) {
                  const id = randomUUID()
                  const featured = index === 1 || index === 3
                  const number = String(index + 1).padStart(2, '0')
                  const links = linkVariants[index] ?? {
                    websiteUrl: '',
                    githubUrl: '',
                    showWebsite: true,
                    showGithub: true,
                  }
                  const titles = {
                    id: `Proyek sintetis ${number}`,
                    en: `Synthetic project ${number}`,
                  }
                  const summaries = {
                    id: `Ringkasan CMS ${number}`,
                    en: `CMS summary ${number}`,
                  }
                  const slugs = {
                    id: `wave14-${token}-id-${index + 1}`,
                    en: `wave14-${token}-en-${index + 1}`,
                  }
                  await seedPool.query(
                    `INSERT INTO projects (
                       id, featured, published_featured, published_cover_media_id,
                       draft_website_url, published_website_url, draft_github_url, published_github_url,
                       draft_show_website, published_show_website, draft_show_github, published_show_github,
                       sort_order, published_sort_order, published, published_at
                     )
                     VALUES ($1, $2, $3, $4, $5, $5, $6, $6, $7, $7, $8, $8, $9, $9, true, now())`,
                    [
                      id,
                      index === 0 ? true : featured,
                      featured,
                      index === 0 ? publishedCoverMediaId : null,
                      links.websiteUrl,
                      links.githubUrl,
                      links.showWebsite,
                      links.showGithub,
                      index + 1,
                    ],
                  )
                  for (const locale of ['id', 'en'] as const) {
                    const body = JSON.stringify({
                      type: 'doc',
                      content: [
                        { type: 'paragraph', content: [{ type: 'text', text: titles[locale] }] },
                      ],
                    })
                    await seedPool.query(
                      `INSERT INTO project_publications (project_id, locale, title, summary, slug, body, cover_alt)
                       VALUES ($1, $2::project_locale, $3, $4, $5, $6::jsonb, $7)`,
                      [
                        id,
                        locale,
                        titles[locale],
                        summaries[locale],
                        slugs[locale],
                        body,
                        index === 0
                          ? locale === 'id'
                            ? 'Sampul sintetis 1'
                            : 'Synthetic cover 1'
                          : '',
                      ],
                    )
                    if (index === 0)
                      await seedPool.query(
                        `INSERT INTO project_drafts (project_id, locale, title, summary, slug, body)
                         VALUES ($1, $2::project_locale, $3, $4, $5, $6::jsonb)`,
                        [
                          id,
                          locale,
                          `Draft only ${number} ${locale}`,
                          `Unpublished draft summary ${number}`,
                          `draft-wave14-${token}-${locale}-${index + 1}`,
                          body,
                        ],
                      )
                  }
                  seededProjects.push({
                    id,
                    featured,
                    titles,
                    summaries,
                    slugs,
                    coverMediaId: index === 0 ? publishedCoverMediaId : null,
                    websiteUrl: links.websiteUrl,
                    githubUrl: links.githubUrl,
                    showWebsite: links.showWebsite,
                    showGithub: links.showGithub,
                  })
                }

                const draftOnlyId = randomUUID()
                await seedPool.query(
                  'INSERT INTO projects (id, featured, sort_order, published, draft_cover_media_id) VALUES ($1, true, $2, false, $3)',
                  [draftOnlyId, count + 1, draftCoverMediaId],
                )
                for (const locale of ['id', 'en'] as const)
                  await seedPool.query(
                    `INSERT INTO project_drafts (project_id, locale, title, summary, slug)
                     VALUES ($1, $2::project_locale, $3, $4, $5)`,
                    [
                      draftOnlyId,
                      locale,
                      `Unpublished draft ${locale}`,
                      'Draft must not appear on Home.',
                      `unpublished-wave14-${token}-${locale}`,
                    ],
                  )
                return { projects: seededProjects, draftCoverMediaId }
              } finally {
                await seedPool.end()
              }
            },
            cleanup: async () => {
              await stopApplication(application)
              try {
                await adminPool.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`)
              } finally {
                await adminPool.end()
                await rm(uploadRoot, { recursive: true, force: true })
              }
            },
          }
        lastFailure = `HTTP ${response.status}`
      } catch (error) {
        lastFailure = error
      }
      await delay(500)
    }
    throw new Error(
      `The isolated empty-state server did not become ready: ${lastFailure instanceof Error ? lastFailure.message : String(lastFailure)}`,
    )
  } catch (error) {
    await stopApplication(application)
    try {
      if (databaseCreated)
        await adminPool.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`)
    } finally {
      await adminPool.end()
      await rm(uploadRoot, { recursive: true, force: true })
    }
    throw error
  }
}

test.beforeAll(async () => {
  const result = await database.query<ProjectOrderSnapshot>(
    'SELECT id::text AS id, sort_order, published_sort_order FROM projects ORDER BY id',
  )
  initialProjectOrder = result.rows
})

test.afterAll(async ({ playwright }) => {
  const owner = await playwright.request.newContext({ baseURL: appUrl })
  let cleanupError: unknown
  try {
    if (projectIds.length > 0)
      await database.query('DELETE FROM projects WHERE id = ANY($1::uuid[])', [projectIds])
  } catch (error) {
    cleanupError = error
  }
  try {
    await signIn(owner, testOwner)
    for (const mediaId of mediaIds) await owner.delete(`/api/admin/media/${mediaId}`)
  } catch (error) {
    cleanupError ??= error
  }
  let restoreClient: PoolClient | undefined
  try {
    restoreClient = await database.connect()
    await restoreClient.query('BEGIN')
    for (const project of initialProjectOrder)
      await restoreClient.query(
        'UPDATE projects SET sort_order = $2, published_sort_order = $3 WHERE id = $1',
        [project.id, project.sort_order, project.published_sort_order],
      )
    await restoreClient.query('COMMIT')
  } catch (error) {
    let restoreError: unknown = error
    if (restoreClient) {
      try {
        await restoreClient.query('ROLLBACK')
      } catch (rollbackError) {
        restoreError = new AggregateError(
          [error, rollbackError],
          'Project order restore and rollback both failed.',
        )
      }
    }
    cleanupError ??= restoreError
  } finally {
    restoreClient?.release()
  }
  try {
    const restored = await database.query<ProjectOrderSnapshot>(
      'SELECT id::text AS id, sort_order, published_sort_order FROM projects WHERE id = ANY($1::uuid[]) ORDER BY id',
      [initialProjectOrder.map((project) => project.id)],
    )
    expect(restored.rows).toEqual(initialProjectOrder)
  } catch (error) {
    cleanupError ??= error
  }
  await owner.dispose()
  await database.end()
  if (cleanupError) throw cleanupError
})

test('home selection follows CMS order and caps the result at four', () => {
  const project = (id: string, featured = false) => ({
    id,
    featured,
    title: id.toUpperCase(),
    summary: '',
    slug: id,
    coverMediaId: null,
    coverWidth: null,
    coverHeight: null,
    coverAlt: '',
    websiteUrl: null,
    githubUrl: null,
    showWebsite: true,
    showGithub: true,
  })
  const projects = [
    project('a'),
    project('b', true),
    project('c'),
    project('d', true),
    project('e', true),
  ]
  expect(selectHomeProjects(null)).toBeNull()
  expect(selectHomeProjects([])).toEqual([])
  expect(selectHomeProjects(projects)?.map((item) => item.id)).toEqual(['a', 'b', 'c', 'd'])
  expect(selectHomeProjects(projects)?.map((item) => item.id)).toHaveLength(4)
  expect(buildHomeProjectCards(null)).toBeNull()
  expect(buildHomeProjectCards([])).toEqual([
    { kind: 'placeholder', position: 1 },
    { kind: 'placeholder', position: 2 },
    { kind: 'placeholder', position: 3 },
    { kind: 'placeholder', position: 4 },
  ])
  expect(buildHomeProjectCards(projects.slice(0, 1))).toEqual([
    { kind: 'published', project: projects[0], position: 1 },
    { kind: 'placeholder', position: 2 },
    { kind: 'placeholder', position: 3 },
    { kind: 'placeholder', position: 4 },
  ])
  expect(buildHomeProjectCards(projects)?.map((card) => card.kind)).toEqual([
    'published',
    'published',
    'published',
    'published',
  ])
})

test('public empty state is bilingual, linked, accessible, and isolated from andri_test', async ({
  page,
}) => {
  test.setTimeout(120_000)
  const isolatedServer = await startIsolatedHomeServer()
  try {
    await mkdir(homeScreenshotRoot, { recursive: true })
    await mkdir(wave26ScreenshotRoot, { recursive: true })
    for (const locale of ['id', 'en'] as const) {
      await page.setViewportSize({ width: 1440, height: 900 })
      const emptyCopy =
        locale === 'id'
          ? 'Proyek yang sudah terbit akan muncul di sini.'
          : 'Published projects will show up here.'
      const projectsCopy = locale === 'id' ? 'Proyek' : 'Projects'
      const homePath = `/${locale}`
      const projectsPath = `/${locale}/projects`
      await page.goto(`${isolatedServer.origin}${homePath}`)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Synthetic profile')
      const homeSection = page.locator('#work')
      await expect(homeSection.getByRole('heading', { level: 2 })).toHaveText(
        locale === 'id' ? 'PROYEK' : 'PROJECTS',
      )
      await expect(homeSection.locator('[data-testid="home-project-section-number"]')).toHaveText(
        '02',
      )
      await expect(
        homeSection.locator('[data-testid="home-project-section-number"] p'),
      ).toHaveCount(0)
      await expect(homeSection.locator('[data-testid="home-project-card"]')).toHaveCount(4)
      await expect(
        homeSection.locator('[data-testid="home-project-card"][data-project-kind="published"]'),
      ).toHaveCount(0)
      await expect(
        homeSection.locator(
          'article[data-testid="home-project-card"][data-project-kind="placeholder"]',
        ),
      ).toHaveCount(4)
      await expect(homeSection.locator('[data-testid="home-project-visual"]')).toHaveCount(4)
      await expect(homeSection.locator('img')).toHaveCount(0)
      const emptyPlaceholders = homeSection.getByTestId('no-image-placeholder')
      await expect(emptyPlaceholders).toHaveCount(4)
      await expect(emptyPlaceholders.first()).toContainText(
        locale === 'id' ? 'Tanpa gambar' : 'No image',
      )
      await expect(homeSection.locator('article h3')).toHaveText([
        'Lorem Ipsum 01',
        'Lorem Ipsum 02',
        'Lorem Ipsum 03',
        'Lorem Ipsum 04',
      ])
      await expect(homeSection.locator('article p')).toHaveText([
        'Lorem ipsum',
        'Lorem ipsum',
        'Lorem ipsum',
        'Lorem ipsum',
      ])
      const emptyCards = homeSection.locator(
        'article[data-testid="home-project-card"][data-project-kind="placeholder"]',
      )
      for (const card of await emptyCards.all()) {
        await expect(card.locator('[data-testid="home-project-actions"]')).toHaveCount(0)
        await expect(card.locator('a[data-testid="home-project-link"]')).toHaveCount(0)
        await expect(card.getByRole('link')).toHaveCount(0)
        await expect(card.getByRole('button')).toHaveCount(0)
      }
      await expect(homeSection).toContainText('Lorem ipsum dolor sit amet')
      await expect(homeSection.locator('[data-testid="home-projects-cta"]')).toHaveAttribute(
        'href',
        projectsPath,
      )
      await expect(homeSection.locator('[data-testid="home-projects-cta"]')).toContainText(
        locale === 'id' ? 'Lihat semua proyek' : 'View all projects',
      )
      await expect(homeSection.locator('a[href*="/projects/"]')).toHaveCount(0)
      await assertHeadingHierarchy(page)
      await assertPublicNavigationTargets(page)
      const contactLink = page.locator('.editorial-header').getByRole('link', {
        name: locale === 'id' ? 'Mari Bicara' : 'Let’s Talk',
      })
      await expect(contactLink).toHaveAttribute('href', 'mailto:empty-state@example.invalid')
      await expect(page.locator('#contact')).toHaveCount(1)
      await expect(
        page.locator('nav').getByRole('link', { name: locale === 'id' ? 'Beranda' : 'Home' }),
      ).toHaveAttribute('href', homePath)
      await expect(page.locator('nav').getByRole('link', { name: projectsCopy })).toHaveAttribute(
        'href',
        projectsPath,
      )
      await expect(
        page.locator('nav').getByRole('link', { name: locale === 'id' ? 'Jurnal' : 'Journal' }),
      ).toHaveAttribute('href', locale === 'id' ? '/id/jurnal' : '/en/journal')

      if (locale === 'id') {
        await assertSkipLinkFocus(page, locale)
        await page.keyboard.press('Enter')
        await expect(page).toHaveURL(`${isolatedServer.origin}/id#main-content`)
        await tabToPublicLink(page, projectsPath)
        await page.keyboard.press('Enter')
        await expect(page).toHaveURL(`${isolatedServer.origin}${projectsPath}`)
      }

      await page.goto(`${isolatedServer.origin}${homePath}`)
      await page
        .locator('nav')
        .getByRole('link', { name: locale === 'id' ? 'Proyek' : 'Projects' })
        .click()
      await expect(page).toHaveURL(`${isolatedServer.origin}${homePath}/projects`)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        locale === 'id' ? 'Proyek' : 'Projects',
      )
      const targetLocale = locale === 'id' ? 'EN' : 'ID'
      const targetPath = locale === 'id' ? '/en/projects' : '/id/projects'
      const languageLink = page
        .getByRole('group', {
          name: locale === 'id' ? 'Pilihan bahasa' : 'Language selection',
        })
        .getByRole('link', { name: targetLocale })
      await languageLink.click()
      await expect(page).toHaveURL(`${isolatedServer.origin}${targetPath}`)
      await expect(page.locator('html')).toHaveAttribute('lang', targetLocale.toLowerCase())

      const publicRoutes = [
        ['home', `${isolatedServer.origin}${homePath}`],
        ['projects', `${isolatedServer.origin}${projectsPath}`],
      ] as const
      for (const [routeName, route] of publicRoutes) {
        await page.goto(route)
        await expect(page.locator('html')).toHaveAttribute('lang', locale)
        await assertHeadingHierarchy(page)
        if (routeName === 'projects') {
          await expect(page.getByRole('heading', { level: 1 })).toHaveText(projectsCopy)
          await expect(page.getByText(emptyCopy)).toBeVisible()
        } else {
          await expect(page.locator('#work [data-testid="home-project-card"]')).toHaveCount(4)
          await expect(
            page.locator('#work [data-testid="home-project-card"][data-project-kind="published"]'),
          ).toHaveCount(0)
        }
        for (const width of [1440, 1024, 768, 390, 320]) {
          await page.setViewportSize({
            width,
            height: width < 500 ? 844 : width < 800 ? 1024 : 900,
          })
          await assertNoHorizontalOverflow(page, `empty ${routeName} ${locale} at ${width}px`)
          if (width === 1440 || width === 390 || width === 320)
            await page.screenshot({
              path: resolve(screenshotRoot, `public-empty-${routeName}-${locale}-${width}.png`),
              fullPage: true,
            })
          if (width === 390 || width === 320) await assertPublicNavigationTargets(page)
        }
      }

      for (const theme of ['light', 'dark'] as const) {
        await page.goto(`${isolatedServer.origin}${projectsPath}`)
        await page.evaluate((selectedTheme) => {
          localStorage.setItem('andri-portfolio-theme', selectedTheme)
          document.documentElement.classList.toggle('dark', selectedTheme === 'dark')
        }, theme)
        await page.reload()
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(projectsCopy)
        await expect(page.getByText(emptyCopy)).toBeVisible()
        for (const width of [1440, 390, 320]) {
          await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
          await assertNoHorizontalOverflow(page, `projects empty ${locale} ${theme} ${width}`)
          if (width === 1440 || width === 390)
            await page.screenshot({
              path: resolve(
                wave26ScreenshotRoot,
                `projects-index-empty-${locale}-${theme}-${width}.png`,
              ),
            })
        }
      }
    }
  } finally {
    await isolatedServer.cleanup()
  }
})

test('Home shows only published CMS projects, fills remaining slots, and links every card safely', async ({
  browser,
}) => {
  test.setTimeout(120_000)
  const isolatedServer = await startIsolatedHomeServer()
  const context = await browser.newContext()
  const page = await context.newPage()
  const assertIsolatedHome = async (locale: Locale) => {
    await expect(page).toHaveURL(`${isolatedServer.origin}/${locale}`)
    expect(await page.evaluate(() => window.location.origin)).toBe(isolatedServer.origin)
    expect(await page.evaluate(() => window.location.pathname)).not.toContain('/admin')
    expect(await page.evaluate(() => document.querySelector('.profile-preview-region'))).toBeNull()
    await waitForStartHydration(page)
  }
  const setTheme = async (theme: 'light' | 'dark') => {
    await page.evaluate((value) => localStorage.setItem('andri-portfolio-theme', value), theme)
    await page.reload()
    if (theme === 'dark') await expect(page.locator('html')).toHaveClass(/dark/)
    else await expect(page.locator('html')).not.toHaveClass(/dark/)
  }
  const homeCards = page.locator('#work [data-testid="home-project-card"]')

  try {
    await mkdir(homeScreenshotRoot, { recursive: true })
    await mkdir(wave23ScreenshotRoot, { recursive: true })
    await mkdir(wave26ScreenshotRoot, { recursive: true })
    const emptyFixture = await isolatedServer.seedPublishedProjects(0)
    expect(
      (
        await page.request.get(
          `${isolatedServer.origin}/api/media/${emptyFixture.draftCoverMediaId}`,
        )
      ).status(),
    ).toBe(404)
    for (const locale of ['id', 'en'] as const) {
      for (const theme of ['light', 'dark'] as const) {
        await page.emulateMedia({ colorScheme: theme })
        await page.goto(`${isolatedServer.origin}/${locale}`)
        await assertIsolatedHome(locale)
        await setTheme(theme)
        await page.evaluate(async () => {
          await document.fonts.ready
        })
        expect(await page.evaluate(() => document.fonts.check('200px "Bebas Neue"'))).toBe(true)
        await expect(homeCards).toHaveCount(4)
        await expect(page.locator('#work [data-testid="home-project-visual"]')).toHaveCount(4)
        await expect(page.locator('#work img')).toHaveCount(0)
        await expect(page.locator('#work').getByTestId('no-image-placeholder')).toHaveCount(4)
        await expect(page.locator('#work [data-testid="home-project-section-number"]')).toHaveText(
          '02',
        )
        await expect(
          page.locator('#work [data-testid="home-project-section-number"] p'),
        ).toHaveCount(0)
        await expect(page.locator('#work article h3')).toHaveText([
          'Lorem Ipsum 01',
          'Lorem Ipsum 02',
          'Lorem Ipsum 03',
          'Lorem Ipsum 04',
        ])
        await expect(page.locator('#work article p')).toHaveText([
          'Lorem ipsum',
          'Lorem ipsum',
          'Lorem ipsum',
          'Lorem ipsum',
        ])
        for (const width of [1440, 768, 625, 390, 320]) {
          const height = width < 500 ? 844 : width < 800 ? 1024 : 900
          await page.setViewportSize({ width, height })
          await page.evaluate(async () => {
            window.scrollTo(0, 0)
            await new Promise<void>((finish) => {
              requestAnimationFrame(() => requestAnimationFrame(() => finish()))
            })
          })
          await assertNoHorizontalOverflow(page, `${locale} empty Home at ${width}px`)
          const columnCount = await page
            .locator('[data-testid="home-project-grid"]')
            .evaluate((grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length)
          expect(columnCount).toBe(width <= 760 ? 1 : 2)
          const gridGaps = await page
            .locator('[data-testid="home-project-grid"]')
            .evaluate((grid) => {
              const style = getComputedStyle(grid)
              return { column: style.columnGap, row: style.rowGap }
            })
          expect(gridGaps).toEqual({ column: '0px', row: '0px' })
          const firstCardEdges = await page
            .locator('[data-testid="home-project-card"]')
            .first()
            .evaluate((card) => {
              const visual = card.querySelector('[data-testid="home-project-visual"]')
              const caption = card.querySelector('[data-testid="home-project-caption"]')
              if (!visual || !caption) return null
              return {
                visualBottom: visual.getBoundingClientRect().bottom,
                captionTop: caption.getBoundingClientRect().top,
              }
            })
          expect(firstCardEdges).not.toBeNull()
          expect(firstCardEdges?.visualBottom).toBe(firstCardEdges?.captionTop)
          const layout = await page.locator('#work').evaluate((section) => {
            const scrollY = window.scrollY
            const rect = (element: Element) => {
              const value = element.getBoundingClientRect()
              return {
                x: value.x,
                y: value.y + scrollY,
                width: value.width,
                height: value.height,
                bottom: value.bottom + scrollY,
                right: value.right,
              }
            }
            const heading = section.querySelector('h2')
            const description = section.querySelector('[data-testid="home-project-description"]')
            const headingCopy = section.querySelector('[data-testid="home-project-heading"]')
            const grid = section.querySelector('[data-testid="home-project-grid"]')
            const firstCard = section.querySelector('[data-testid="home-project-card"]')
            const cta = section.querySelector('[data-testid="home-projects-cta"]')
            const visuals = Array.from(
              section.querySelectorAll('[data-testid="home-project-visual"]'),
            )
            if (!heading || !description || !headingCopy || !grid || !firstCard || !cta) return null
            const cardTitle = firstCard.querySelector('h3')
            const cardSummary = firstCard.querySelector('p')
            if (!cardTitle || !cardSummary) return null
            const descriptionStyle = getComputedStyle(description)
            const titleStyle = getComputedStyle(cardTitle)
            const summaryStyle = getComputedStyle(cardSummary)
            const range = document.createRange()
            range.selectNodeContents(description)
            return {
              section: rect(section),
              heading: rect(heading),
              description: rect(description),
              headingCopy: rect(headingCopy),
              grid: rect(grid),
              cta: rect(cta),
              cardTitle: rect(cardTitle),
              cardSummary: rect(cardSummary),
              firstVisual: visuals[0] ? rect(visuals[0]) : null,
              secondVisual: visuals[1] ? rect(visuals[1]) : null,
              descriptionStyle: {
                margin: descriptionStyle.margin,
                padding: descriptionStyle.padding,
                flexBasis: descriptionStyle.flexBasis,
                fontSize: Number.parseFloat(descriptionStyle.fontSize),
              },
              descriptionLineCount: range.getClientRects().length,
              cardTitleFontSize: Number.parseFloat(titleStyle.fontSize),
              cardSummaryFontSize: Number.parseFloat(summaryStyle.fontSize),
            }
          })
          expect(layout).not.toBeNull()
          if (!layout) throw new Error('Home layout could not be measured.')
          const headingSpacing = await page
            .locator('#work [data-testid="home-project-heading"]')
            .evaluate((heading) => {
              const headingStyle = getComputedStyle(heading)
              const sectionHeadingStyle = heading.parentElement
                ? getComputedStyle(heading.parentElement)
                : null
              return {
                internalGap: headingStyle.rowGap,
                marginAfter: sectionHeadingStyle?.marginBottom ?? null,
              }
            })
          expect(headingSpacing).toEqual({
            internalGap: width > 1100 ? '16px' : '12px',
            marginAfter: '16px',
          })
          expect(layout.headingCopy.x + layout.headingCopy.width).toBeCloseTo(
            layout.section.right,
            0,
          )
          expect(layout.description.right).toBeCloseTo(layout.headingCopy.right, 0)
          if (width > 1100) {
            expect(layout.headingCopy.x).toBeGreaterThan(layout.section.x)
          } else {
            expect(layout.headingCopy.x).toBeCloseTo(layout.section.x, 0)
            expect(layout.description.y).toBeGreaterThanOrEqual(layout.heading.bottom)
          }
          expect(layout.description.x).toBeCloseTo(layout.heading.x, 0)
          expect(layout.description.y).toBeGreaterThanOrEqual(layout.heading.bottom)
          const descriptionToGridGap = layout.grid.y - layout.description.bottom
          expect(layout.description.height).toBeLessThan(width > 1100 ? 120 : 220)
          expect(Math.round(descriptionToGridGap)).toBe(16)
          const firstCard = page.locator('#work [data-testid="home-project-card"]').first()
          expect(layout.cardSummary.y).toBeGreaterThanOrEqual(layout.cardTitle.bottom)
          await expect(firstCard.locator('[data-testid="home-project-actions"]')).toHaveCount(0)
          expect(layout.cardTitleFontSize).toBeGreaterThanOrEqual(20)
          expect(layout.cardSummaryFontSize).toBeGreaterThanOrEqual(16)
          if (width === 625) {
            expect(layout.descriptionStyle.margin).toBe('0px')
            expect(layout.descriptionStyle.padding).toBe('0px')
            expect(layout.descriptionStyle.flexBasis).toBe('auto')
            expect(Math.round(descriptionToGridGap)).toBe(16)
          }
          expect(layout.cta.height).toBeGreaterThanOrEqual(44)
          expect(layout.cta.width).toBeLessThan(layout.section.width * 0.75)
          expect(layout.cta.right).toBeCloseTo(layout.section.right, 0)
          if (width > 760) {
            expect(layout.firstVisual).not.toBeNull()
            expect(layout.secondVisual).not.toBeNull()
            expect(layout.firstVisual?.height).toBe(layout.secondVisual?.height)
          }
          expect(layout.heading.x).toBeGreaterThanOrEqual(0)
          expect(layout.heading.right).toBeLessThanOrEqual(width)
          if (width === 1440) {
            expect(layout.descriptionLineCount).toBeGreaterThanOrEqual(2)
            expect(layout.descriptionLineCount).toBeLessThanOrEqual(3)
            expect(layout.descriptionStyle.fontSize).toBeGreaterThanOrEqual(24)
          }
          await page.locator('#work').screenshot({
            path: resolve(homeScreenshotRoot, `empty-${locale}-${theme}-${width}.png`),
          })
          if (width === 1440 || width === 768 || width === 390 || width === 320)
            await page.locator('#work').screenshot({
              path: resolve(wave23ScreenshotRoot, `projects-empty-${locale}-${theme}-${width}.png`),
            })
        }
      }
    }

    for (const count of [1, 2, 3]) {
      const { projects: seededProjects, draftCoverMediaId } =
        await isolatedServer.seedPublishedProjects(count)
      expect(
        (
          await page.request.get(`${isolatedServer.origin}/api/media/${draftCoverMediaId}`)
        ).status(),
      ).toBe(404)
      for (const locale of ['id', 'en'] as const) {
        await page.goto(`${isolatedServer.origin}/${locale}`)
        await assertIsolatedHome(locale)
        const expectedProjects = seededProjects
        await expect(homeCards).toHaveCount(4)
        await expect(
          page.locator('#work [data-testid="home-project-card"][data-project-kind="published"]'),
        ).toHaveCount(count)
        await expect(
          page.locator(
            '#work article[data-testid="home-project-card"][data-project-kind="placeholder"]',
          ),
        ).toHaveCount(4 - count)
        const expectedTitles = [
          ...expectedProjects.map((project) => project.titles[locale]),
          ...Array.from(
            { length: 4 - count },
            (_, index) => `Lorem Ipsum ${String(count + index + 1).padStart(2, '0')}`,
          ),
        ]
        await expect(page.locator('#work [data-testid="home-project-card"] h3')).toHaveText(
          expectedTitles,
        )
        const expectedSummaries = [
          ...expectedProjects.map((project) => project.summaries[locale]),
          ...Array.from({ length: 4 - count }, () => 'Lorem ipsum'),
        ]
        await expect(page.locator('#work [data-testid="home-project-caption"] p')).toHaveText(
          expectedSummaries,
        )
        for (const [index, project] of expectedProjects.entries()) {
          const card = homeCards.nth(index)
          const cardImage = card.locator('img')
          if (project.coverMediaId) {
            await expect(cardImage).toHaveAttribute('data-image-position', String(index + 1))
            await expect(cardImage).toHaveAttribute('data-image-source', 'published-cover')
            await expect(cardImage).toHaveAttribute('src', `/api/media/${project.coverMediaId}`)
            await expect(cardImage).toHaveAttribute(
              'alt',
              locale === 'id' ? 'Sampul sintetis 1' : 'Synthetic cover 1',
            )
            await expect
              .poll(() =>
                cardImage.evaluate(
                  (element) =>
                    element instanceof HTMLImageElement &&
                    element.complete &&
                    element.naturalWidth === 96,
                ),
              )
              .toBe(true)
            const mediaResponse = await page.request.get(
              `${isolatedServer.origin}/api/media/${project.coverMediaId}`,
            )
            expect(mediaResponse.status()).toBe(200)
            expect(mediaResponse.headers()['content-type']).toBe('image/png')
          } else {
            await expect(cardImage).toHaveCount(0)
            await expect(card.getByTestId('no-image-placeholder')).toHaveCount(1)
          }
          await assertHomeProjectLinks(card, project, locale)
        }
        for (let index = count; index < 4; index += 1) {
          const card = homeCards.nth(index)
          await expect(card.locator('[data-testid="home-project-actions"]')).toHaveCount(0)
          await expect(card.getByRole('link')).toHaveCount(0)
        }
        await expect(page.locator('#work')).not.toContainText('Draft only')
        await expect(page.locator('#work')).not.toContainText('Unpublished draft summary')
        await expect(page.locator('#work')).not.toContainText('Unpublished draft')
      }
    }

    const { projects: seededProjects, draftCoverMediaId } =
      await isolatedServer.seedPublishedProjects(5)
    expect(
      (await page.request.get(`${isolatedServer.origin}/api/media/${draftCoverMediaId}`)).status(),
    ).toBe(404)
    const homeProjects = seededProjects.slice(0, 4)
    for (const locale of ['id', 'en'] as const) {
      await page.emulateMedia({ colorScheme: 'light' })
      await page.goto(`${isolatedServer.origin}/${locale}`)
      await assertIsolatedHome(locale)
      await setTheme('light')
      await expect(homeCards).toHaveCount(4)
      await expect(
        page.locator('#work [data-testid="home-project-card"][data-project-kind="published"]'),
      ).toHaveCount(4)
      await expect(
        page.locator(
          '#work article[data-testid="home-project-card"][data-project-kind="placeholder"]',
        ),
      ).toHaveCount(0)
      await expect(page.locator('#work [data-testid="home-project-visual"]')).toHaveCount(4)
      await expect(page.locator('#work img')).toHaveCount(1)
      for (const [index, project] of homeProjects.entries()) {
        const card = homeCards.nth(index)
        const cardImage = card.locator('img')
        if (project.coverMediaId) {
          await expect(cardImage).toHaveAttribute('data-image-position', String(index + 1))
          await expect(cardImage).toHaveAttribute('data-image-source', 'published-cover')
          await expect(cardImage).toHaveAttribute('src', `/api/media/${project.coverMediaId}`)
        } else {
          await expect(cardImage).toHaveCount(0)
          await expect(card.getByTestId('no-image-placeholder')).toHaveCount(1)
        }
        await assertHomeProjectLinks(card, project, locale)
      }
      const homeTitles = homeProjects.map((project) => project.titles[locale])
      await expect(homeCards.locator('h3')).toHaveText(homeTitles)
      await page.setViewportSize({ width: 1440, height: 900 })
      const firstCard = page.locator('#work [data-testid="home-project-card"]').nth(0)
      const firstTitle = await firstCard
        .locator('[data-testid="home-project-caption"] h3')
        .boundingBox()
      const firstMetadata = await firstCard
        .locator('[data-testid="home-project-caption"] p')
        .boundingBox()
      const firstActions = await firstCard
        .locator('[data-testid="home-project-actions"]')
        .boundingBox()
      expect(firstTitle).not.toBeNull()
      expect(firstMetadata).not.toBeNull()
      expect(firstActions).not.toBeNull()
      expect(firstMetadata?.y).toBeGreaterThanOrEqual(
        (firstTitle?.y ?? 0) + (firstTitle?.height ?? 0),
      )
      expect(firstActions?.y).toBeGreaterThanOrEqual(
        (firstMetadata?.y ?? 0) + (firstMetadata?.height ?? 0),
      )
      await expect(page.locator('#work')).not.toContainText('Draft only')
      await expect(page.locator('#work')).not.toContainText('Unpublished draft')
      const cardLinks = page.locator('#work a[data-testid="home-project-link"]')
      const hrefs = await cardLinks.evaluateAll((links) =>
        links.map((link) => link.getAttribute('href')),
      )
      expect(hrefs).toEqual(
        homeProjects.map((project) => `/${locale}/projects/${project.slugs[locale]}`),
      )
      for (const [index, href] of hrefs.entries()) {
        if (!href) throw new Error('Published Home project card is missing its detail href.')
        const detailResponse = await page.request.get(`${isolatedServer.origin}${href}`)
        expect(detailResponse.status()).toBe(200)
        expect(await detailResponse.text()).toContain(homeProjects[index]?.titles[locale])
      }

      const firstPublishedCard = cardLinks.first()
      await firstPublishedCard.focus()
      await expect(firstPublishedCard).toBeFocused()
      expect(
        await firstPublishedCard.evaluate((element) => getComputedStyle(element).outlineStyle),
      ).toBe('solid')
      await Promise.all([
        page.waitForURL(`${isolatedServer.origin}${hrefs[0]}`),
        page.keyboard.press('Enter'),
      ])
      await expect(page).toHaveURL(`${isolatedServer.origin}${hrefs[0]}`)

      await page.goto(`${isolatedServer.origin}/${locale}`)
      await assertIsolatedHome(locale)
      const projectIndexCta = page.locator('#work [data-testid="home-projects-cta"]')
      await expect(projectIndexCta).toHaveAttribute('href', `/${locale}/projects`)
      await page.keyboard.press('Tab')
      await projectIndexCta.focus()
      await expect(projectIndexCta).toBeFocused()
      expect(
        await projectIndexCta.evaluate((element) => getComputedStyle(element).outlineStyle),
      ).toBe('solid')
      await Promise.all([
        page.waitForURL(`${isolatedServer.origin}/${locale}/projects`),
        page.keyboard.press('Enter'),
      ])
      await expect(page).toHaveURL(`${isolatedServer.origin}/${locale}/projects`)
      await expect(
        page.locator('[data-testid="projects-grid"] [data-testid="home-project-card"]'),
      ).toHaveCount(5)
      for (const project of seededProjects)
        await expect(page.locator('.project-index')).toContainText(project.titles[locale])

      await page.goto(`${isolatedServer.origin}/${locale}`)
      await assertIsolatedHome(locale)
      await page.setViewportSize({ width: 1440, height: 900 })
      await page.locator('#work').screenshot({
        path: resolve(homeScreenshotRoot, `published-${locale}-light-1440.png`),
      })
      await setTheme('dark')
      await page.setViewportSize({ width: 390, height: 844 })
      await page.locator('#work').screenshot({
        path: resolve(homeScreenshotRoot, `published-${locale}-dark-390.png`),
      })
      for (const theme of ['light', 'dark'] as const) {
        await setTheme(theme)
        for (const width of [1440, 768, 390, 320]) {
          await page.setViewportSize({ width, height: width < 500 ? 844 : 900 })
          await page.locator('#work').screenshot({
            path: resolve(
              wave23ScreenshotRoot,
              `projects-published-${locale}-${theme}-${width}.png`,
            ),
          })
        }
      }

      for (const theme of ['light', 'dark'] as const) {
        await setTheme(theme)
        for (const width of [1440, 390, 320]) {
          await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
          await page.goto(`${isolatedServer.origin}/${locale}/projects`)
          await expect(
            page.locator('[data-testid="projects-grid"] [data-testid="home-project-card"]'),
          ).toHaveCount(5)
          await assertNoHorizontalOverflow(page, `projects index ${locale} ${theme} ${width}`)
          if (width === 1440 || width === 390)
            await page.screenshot({
              path: resolve(
                wave26ScreenshotRoot,
                `projects-index-published-${locale}-${theme}-${width}.png`,
              ),
            })
        }
        for (const width of [1440, 390, 320]) {
          await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
          await page.goto(
            `${isolatedServer.origin}/${locale}/projects/${seededProjects[0]?.slugs[locale]}`,
          )
          await expect(
            page.getByRole('heading', { name: seededProjects[0]?.titles[locale] }),
          ).toBeVisible()
          await expect(page.getByTestId('project-links')).toBeVisible()
          await expect(page.getByTestId('public-footer')).toBeVisible()
          await assertNoHorizontalOverflow(page, `project detail ${locale} ${theme} ${width}`)
          if (width === 1440 || width === 390)
            await page.screenshot({
              path: resolve(wave26ScreenshotRoot, `project-detail-${locale}-${theme}-${width}.png`),
            })
        }
      }
    }
  } finally {
    await context.close()
    await isolatedServer.cleanup()
  }
})

test('owner stages and applies a stable bilingual CMS order without exposing drafts', async ({
  playwright,
  page,
}) => {
  test.setTimeout(180_000)
  const owner = await playwright.request.newContext({ baseURL: appUrl })
  try {
    await mkdir(screenshotRoot, { recursive: true })
    expect((await signIn(owner, testOwner)).status()).toBe(200)
    const marker = randomUUID().replaceAll('-', '').slice(0, 8)
    const coverUpload = await owner.post('/api/admin/media', {
      multipart: {
        kind: 'project_image',
        file: { name: `wave8-${marker}.png`, mimeType: 'image/png', buffer: syntheticCover },
      },
    })
    expect(coverUpload.status()).toBe(201)
    const coverMediaId = readId(await coverUpload.json())
    mediaIds.add(coverMediaId)

    const created: SyntheticProject[] = []
    for (const [index, featured] of [false, true, false, true].entries())
      created.push(
        await createProject(owner, marker, index + 1, featured, index === 0 ? coverMediaId : null),
      )
    const ids = created.map((project) => project.id)

    await database.query(
      'UPDATE projects SET sort_order = -100, published_sort_order = -100 WHERE id = ANY($1::uuid[])',
      [[ids[0], ids[1]]],
    )
    const adminRows = await readAdminProjects(owner)
    const markerIds = adminRows.map((project) => project.id).filter((id) => ids.includes(id))
    const stableTieOrder = [ids[0], ids[1]].sort((first, second) => first.localeCompare(second))
    expect(markerIds.slice(0, 2)).toEqual(stableTieOrder)
    expect(markerIds.slice(2)).toEqual(ids.slice(2))

    const anonymous = await playwright.request.newContext({ baseURL: appUrl })
    try {
      expect(
        (await anonymous.put('/api/admin/projects/order', { data: { projectIds: ids } })).status(),
      ).toBe(401)
    } finally {
      await anonymous.dispose()
    }
    const nonOwner = await playwright.request.newContext({ baseURL: appUrl })
    try {
      expect((await signIn(nonOwner, testNonOwner)).status()).toBe(200)
      expect(
        (await nonOwner.put('/api/admin/projects/order', { data: { projectIds: ids } })).status(),
      ).toBe(403)
    } finally {
      await nonOwner.dispose()
    }

    const duplicateOrder = await owner.put('/api/admin/projects/order', {
      data: { projectIds: [ids[0], ids[0]] },
    })
    expect(duplicateOrder.status()).toBe(400)
    const staleOrder = await owner.put('/api/admin/projects/order', {
      data: { projectIds: ids.slice(1) },
    })
    expect(staleOrder.status()).toBe(409)

    const fullCurrentOrder = (await readAdminProjects(owner)).map((project) => project.id)
    const otherProjectIds = fullCurrentOrder.filter((id) => !ids.includes(id))
    const initialOrder = [...stableTieOrder, ...ids.slice(2), ...otherProjectIds]
    const initialOrderSave = await owner.put('/api/admin/projects/order', {
      data: { projectIds: initialOrder },
    })
    expect(initialOrderSave.status()).toBe(200)
    const slugsForOrder = (locale: Locale, order: string[]) =>
      order.slice(0, 4).map((id) => created.find((project) => project.id === id)?.slugs[locale])

    for (const locale of ['id', 'en'] as const) {
      const initialPublic = await readPublishedProjects(owner, locale)
      const markerProjects = initialPublic.filter((project) => project.slug.includes(marker))
      expect(markerProjects.map((project) => project.id)).toEqual([
        ...stableTieOrder,
        ...ids.slice(2),
      ])
      expect(markerProjects.map((project) => project.featured)).toEqual(
        markerProjects.map((project) => project.id === ids[1] || project.id === ids[3]),
      )
      await page.goto(`${appUrl}/${locale}`)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      const featuredHomeSlugs = await readPageSlugs(
        page,
        locale,
        marker,
        `${appUrl}/${locale}`,
        created.length,
      )
      expect(featuredHomeSlugs).toEqual(slugsForOrder(locale, initialOrder))
    }

    const requestedOrder = [ids[3], ids[2], ids[1], ids[0], ...otherProjectIds]
    expect(
      (
        await owner.put('/api/admin/projects/order', {
          data: { projectIds: requestedOrder },
        })
      ).status(),
    ).toBe(200)
    for (const locale of ['id', 'en'] as const) {
      const stillPublished = await readPublishedProjects(owner, locale)
      expect(
        stillPublished.filter((project) => project.slug.includes(marker)).map((p) => p.id),
      ).toEqual([...stableTieOrder, ...ids.slice(2)])
      await page.goto(`${appUrl}/${locale}`)
      expect(
        await readPageSlugs(page, locale, marker, `${appUrl}/${locale}`, created.length),
      ).toEqual(slugsForOrder(locale, initialOrder))
    }

    const anonymousApply = await playwright.request.newContext({ baseURL: appUrl })
    try {
      expect((await anonymousApply.post('/api/admin/projects/order')).status()).toBe(401)
    } finally {
      await anonymousApply.dispose()
    }
    const nonOwnerApply = await playwright.request.newContext({ baseURL: appUrl })
    try {
      expect((await signIn(nonOwnerApply, testNonOwner)).status()).toBe(200)
      expect((await nonOwnerApply.post('/api/admin/projects/order')).status()).toBe(403)
    } finally {
      await nonOwnerApply.dispose()
    }
    expect((await owner.post('/api/admin/projects/order')).status()).toBe(200)
    const appliedOrder = [ids[3], ids[2], ids[1], ids[0]]
    for (const locale of ['id', 'en'] as const) {
      const published = await readPublishedProjects(owner, locale)
      expect(published.filter((project) => project.slug.includes(marker)).map((p) => p.id)).toEqual(
        appliedOrder,
      )
      await page.goto(`${appUrl}/${locale}/projects`)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      expect(
        await readPageSlugs(page, locale, marker, `${appUrl}/${locale}/projects`, created.length),
      ).toEqual(
        appliedOrder.map((id) => {
          const project = created.find((entry) => entry.id === id)
          return project?.slugs[locale]
        }),
      )
      await page.goto(`${appUrl}/${locale}`)
      expect(
        await readPageSlugs(page, locale, marker, `${appUrl}/${locale}`, created.length),
      ).toEqual(slugsForOrder(locale, appliedOrder))
    }

    const featuredDraft = await saveDraft(owner, ids[2] ?? '', marker, 3, true)
    expect(
      (await readPublishedProjects(owner, 'id')).find((project) => project.id === ids[2])?.featured,
    ).toBe(false)
    for (const locale of ['id', 'en'] as const) {
      await page.goto(`${appUrl}/${locale}`)
      expect(
        await readPageSlugs(page, locale, marker, `${appUrl}/${locale}`, created.length),
      ).toEqual(slugsForOrder(locale, appliedOrder))
    }
    expect(featuredDraft.title).toBe(created[2]?.title)
    expect((await owner.post(`/api/admin/projects/${ids[2]}/publish`)).status()).toBe(200)
    for (const locale of ['id', 'en'] as const) {
      const homeProjects = await readPublishedProjects(owner, locale)
      expect(homeProjects.find((project) => project.id === ids[2])?.featured).toBe(true)
      await page.goto(`${appUrl}/${locale}`)
      expect(
        await readPageSlugs(page, locale, marker, `${appUrl}/${locale}`, created.length),
      ).toEqual(slugsForOrder(locale, appliedOrder))
    }

    const restoredDraftOrder = [...ids, ...otherProjectIds]
    expect(
      (
        await owner.put('/api/admin/projects/order', {
          data: { projectIds: restoredDraftOrder },
        })
      ).status(),
    ).toBe(200)
    expect((await signIn(page.request, testOwner)).status()).toBe(200)
    await page.goto(`${appUrl}/admin/projects`)
    await waitForStartHydration(page)
    const adminLocale = await page.locator('html').getAttribute('lang')
    await expect(
      page.getByText(
        adminLocale === 'id'
          ? 'Urutan draft belum diterapkan ke proyek terbit.'
          : 'The draft order has not been applied to published projects.',
      ),
    ).toBeVisible()
    const firstTitle = created[0]?.title ?? ''
    const downButtonName =
      adminLocale === 'id' ? `Pindahkan ${firstTitle} ke bawah` : `Move ${firstTitle} down`
    const keyboardDownButton = page.getByRole('button', { name: downButtonName })
    await page.evaluate(() => window.scrollTo(0, 0))
    await tabToAccessibleButton(page, (button) => button.label === downButtonName)
    await expect(keyboardDownButton).toBeFocused()

    let orderRequestCount = 0
    let applyRequestCount = 0
    let rejectOrderRequests = true
    let failNextApplyRequest = true
    let releaseRejectedOrderResponses!: () => void
    const rejectedOrderResponses = new Promise<void>((resolvePromise) => {
      releaseRejectedOrderResponses = resolvePromise
    })
    let signalFirstRejectedOrderRequest!: () => void
    const firstRejectedOrderRequest = new Promise<void>((resolvePromise) => {
      signalFirstRejectedOrderRequest = resolvePromise
    })
    let releaseSuccessfulOrderResponses!: () => void
    const successfulOrderResponses = new Promise<void>((resolvePromise) => {
      releaseSuccessfulOrderResponses = resolvePromise
    })
    let signalSuccessfulOrderRequest!: () => void
    const successfulOrderRequest = new Promise<void>((resolvePromise) => {
      signalSuccessfulOrderRequest = resolvePromise
    })
    const orderRequestEvidence: OrderRequestEvidence[] = []
    const orderResponseEvidence: OrderResponseEvidence[] = []
    page.on('request', (request) => {
      if (new URL(request.url()).pathname === '/api/admin/projects/order')
        orderRequestEvidence.push({ method: request.method(), body: request.postData() })
    })
    page.on('response', (response) => {
      if (new URL(response.url()).pathname === '/api/admin/projects/order')
        orderResponseEvidence.push({
          method: response.request().method(),
          status: response.status(),
        })
    })
    const orderBeforeFailedSave = await database.query<ProjectOrderSnapshot>(
      'SELECT id::text AS id, sort_order, published_sort_order FROM projects WHERE deleted_at IS NULL ORDER BY sort_order, id',
    )
    expect(orderBeforeFailedSave.rows.length).toBeGreaterThan(1)
    const failedSaveOrderIds = [
      ...orderBeforeFailedSave.rows.slice(1, 2).map((project) => project.id),
      ...orderBeforeFailedSave.rows.slice(0, 1).map((project) => project.id),
      ...orderBeforeFailedSave.rows.slice(2).map((project) => project.id),
    ]
    const failedSaveResponsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/admin/projects/order' &&
        response.request().method() === 'PUT' &&
        response.status() === 503,
    )
    await page.route('**/api/admin/projects/order', async (route) => {
      if (route.request().method() === 'PUT') {
        orderRequestCount += 1
        if (rejectOrderRequests) {
          if (orderRequestCount === 1) signalFirstRejectedOrderRequest()
          await rejectedOrderResponses
          await route.fulfill({ status: 503, contentType: 'application/json', body: '{}' })
          return
        }
        if (orderRequestCount === 2) signalSuccessfulOrderRequest()
        await successfulOrderResponses
      }
      if (route.request().method() === 'POST') {
        applyRequestCount += 1
        if (failNextApplyRequest) {
          failNextApplyRequest = false
          await route.fulfill({ status: 503, contentType: 'application/json', body: '{}' })
          return
        }
      }
      await route.continue()
    })
    await page.keyboard.press('Enter')
    await firstRejectedOrderRequest
    const requestsBeforeFailureResponse = orderRequestCount
    releaseRejectedOrderResponses()
    const failedSaveResponse = await failedSaveResponsePromise
    expect(failedSaveResponse.status()).toBe(503)
    await expect(page.getByRole('alert')).toContainText(
      adminLocale === 'id'
        ? 'Urutan draft tidak dapat disimpan.'
        : 'The draft order could not be saved.',
    )
    expect(requestsBeforeFailureResponse).toBe(1)
    expect(orderRequestCount).toBe(1)
    expect(orderRequestEvidence).toEqual([
      { method: 'PUT', body: JSON.stringify({ projectIds: failedSaveOrderIds }) },
    ])
    expect(orderResponseEvidence).toEqual([{ method: 'PUT', status: 503 }])
    const orderAfterFailedSave = await database.query<ProjectOrderSnapshot>(
      'SELECT id::text AS id, sort_order, published_sort_order FROM projects WHERE deleted_at IS NULL ORDER BY sort_order, id',
    )
    expect(orderAfterFailedSave.rows).toEqual(orderBeforeFailedSave.rows)
    rejectOrderRequests = false

    await tabToAccessibleButton(page, (button) => button.label === downButtonName)
    const successfulSaveResponsePromise = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/api/admin/projects/order' &&
        response.request().method() === 'PUT' &&
        response.status() === 200,
    )
    await page.keyboard.press('Enter')
    await successfulOrderRequest
    await expect(keyboardDownButton).toBeDisabled()
    await page.keyboard.press('Enter')
    const requestsBeforeSuccessResponse = orderRequestCount
    releaseSuccessfulOrderResponses()
    const successfulSaveResponse = await successfulSaveResponsePromise
    expect(successfulSaveResponse.status()).toBe(200)
    const savedText =
      adminLocale === 'id' ? 'Urutan draft tersimpan.' : 'The draft order was saved.'
    await expect(page.getByRole('status').filter({ hasText: savedText })).toBeVisible()
    expect(requestsBeforeSuccessResponse).toBe(2)
    expect(orderRequestCount).toBe(2)
    expect(orderRequestEvidence).toHaveLength(2)
    expect(orderResponseEvidence).toEqual([
      { method: 'PUT', status: 503 },
      { method: 'PUT', status: 200 },
    ])

    const persistedDraftOrder = await database.query<{ id: string }>(
      'SELECT id::text AS id FROM projects WHERE deleted_at IS NULL ORDER BY sort_order, id',
    )
    await page.reload()
    await expect(
      page.getByText(
        adminLocale === 'id'
          ? 'Urutan draft belum diterapkan ke proyek terbit.'
          : 'The draft order has not been applied to published projects.',
      ),
    ).toBeVisible()
    const reloadedDraftOrder = await page
      .locator('.admin-project-list ol li a')
      .evaluateAll((links) =>
        links.flatMap((link) => {
          if (!(link instanceof HTMLAnchorElement)) return []
          return [new URL(link.href).pathname.split('/').at(-1)]
        }),
      )
    expect(reloadedDraftOrder).toEqual(persistedDraftOrder.rows.map((project) => project.id))

    const applyText = adminLocale === 'id' ? 'Terapkan urutan' : 'Apply order'
    const applyButton = page.getByRole('button', { name: applyText })
    await tabToAccessibleButton(page, (button) => button.text === applyText)
    await expect(applyButton).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('alert')).toContainText(
      adminLocale === 'id'
        ? 'Urutan proyek terbit tidak dapat diperbarui.'
        : 'The published project order could not be updated.',
    )
    await expect(applyButton).toBeVisible()
    await expect(
      page.getByText(
        adminLocale === 'id'
          ? 'Urutan draft belum diterapkan ke proyek terbit.'
          : 'The draft order has not been applied to published projects.',
      ),
    ).toBeVisible()
    expect(applyRequestCount).toBe(1)
    await applyButton.click()
    const appliedText =
      adminLocale === 'id'
        ? 'Urutan proyek terbit diperbarui.'
        : 'The published project order was updated.'
    await expect(page.getByRole('status').filter({ hasText: appliedText })).toBeVisible()
    await expect(applyButton).toHaveCount(0)
    expect(applyRequestCount).toBe(2)

    const expectedAfterKeyboard = [ids[1], ids[0], ids[2], ids[3]]
    for (const locale of ['id', 'en'] as const) {
      const published = await readPublishedProjects(owner, locale)
      expect(published.filter((project) => project.slug.includes(marker)).map((p) => p.id)).toEqual(
        expectedAfterKeyboard,
      )
      for (const [routeKind, route] of [
        ['home', `${appUrl}/${locale}`],
        ['projects', `${appUrl}/${locale}/projects`],
        ['projects', `${appUrl}/${locale}/projects`],
        ['detail', `${appUrl}/${locale}/projects/${created[0]?.slugs[locale]}`],
      ] as const) {
        await page.goto(route)
        await expect(page.locator('html')).toHaveAttribute('lang', locale)
        await assertHeadingHierarchy(page)
        if (routeKind === 'projects' || routeKind === 'detail') {
          const expectedAlt = locale === 'id' ? 'Sampul sintetis 1' : 'Synthetic cover 1'
          await expect(page.locator('main img').first()).toHaveAttribute('alt', expectedAlt)
        }
        await assertPublicNavigationTargets(page)
        await verifyVisualWidths(page, locale, routeKind)
        for (const width of [1440, 1024, 768, 390, 320]) {
          await page.setViewportSize({
            width,
            height: width < 500 ? 844 : width < 800 ? 1024 : 900,
          })
          await page.screenshot({
            path: resolve(screenshotRoot, `public-${routeKind}-${locale}-${width}.png`),
            fullPage: true,
          })
          if (width < 500) await assertPublicNavigationTargets(page)
        }
      }
    }

    for (const locale of ['id', 'en'] as const) {
      await page.goto(`${appUrl}/${locale}`)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      await page.context().addCookies([{ name: 'PARAGLIDE_LOCALE', value: locale, url: appUrl }])
      await page.goto(`${appUrl}/admin/projects`)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      const newProjectLabel = locale === 'id' ? 'Buat proyek' : 'Create project'
      const newProjectButton = page.getByRole('link', { name: newProjectLabel })
      await expect(newProjectButton).toBeVisible()
      await expect(newProjectButton).toHaveCSS('color', 'rgb(243, 240, 233)')
      await expect(page.getByRole('link', { name: firstTitle })).toBeVisible()
      await verifyVisualWidths(page, locale, 'admin project list')
      for (const width of [1440, 1024, 768, 390, 320]) {
        await page.setViewportSize({ width, height: width < 500 ? 844 : width < 800 ? 1024 : 900 })
        await assertNoHorizontalOverflow(page, `Admin project list ${locale} at ${width}px`)
        await page.screenshot({
          path: resolve(screenshotRoot, `admin-project-list-${locale}-${width}.png`),
          fullPage: true,
        })
      }
      const reorderButtons = page.locator('.admin-project-list ol button')
      const reorderButtonSize = await reorderButtons.first().boundingBox()
      expect(reorderButtonSize?.width).toBeGreaterThanOrEqual(44)
      expect(reorderButtonSize?.height).toBeGreaterThanOrEqual(44)

      await page.goto(`${appUrl}/admin/projects/${ids[0]}`)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      const editorTitle = page.locator('.translation-panel').first().getByRole('textbox').first()
      await expect(editorTitle).toHaveValue(firstTitle)
      await verifyVisualWidths(page, locale, 'admin project editor')
      for (const width of [1440, 1024, 768, 390, 320]) {
        await page.setViewportSize({ width, height: width < 500 ? 844 : width < 800 ? 1024 : 900 })
        await assertNoHorizontalOverflow(page, `Admin project editor ${locale} at ${width}px`)
        await page.screenshot({
          path: resolve(screenshotRoot, `admin-project-editor-${locale}-${width}.png`),
          fullPage: true,
        })
      }
    }
  } finally {
    await owner.dispose()
  }
})

test('project editor exposes bilingual labels and field-linked validation errors', async ({
  playwright,
  page,
}) => {
  test.setTimeout(60_000)
  const owner = await playwright.request.newContext({ baseURL: appUrl })
  try {
    expect((await signIn(owner, testOwner)).status()).toBe(200)
    const marker = randomUUID().replaceAll('-', '').slice(0, 8)
    const project = await createProject(owner, marker, 1, false, null, false)
    expect((await signIn(page.request, testOwner)).status()).toBe(200)

    for (const locale of ['id', 'en'] as const) {
      await page.context().addCookies([{ name: 'PARAGLIDE_LOCALE', value: locale, url: appUrl }])
      await page.goto(`${appUrl}/admin/projects/${project.id}`)
      await expect(page.locator('html')).toHaveAttribute('lang', locale)
      await expect(page.locator('#project-website-url')).toHaveAccessibleName('Website URL')
      await expect(page.locator('#project-github-url')).toHaveAccessibleName('GitHub URL')
      await expect(page.locator('#project-show-website')).toBeVisible()
      await expect(page.locator('#project-show-github')).toBeVisible()
      await expect(page.locator('#id-title')).toHaveValue(project.title)
      await expect(page.locator('#id-title')).toHaveAccessibleName('Judul')
      await expect(page.locator('#en-title')).toHaveAccessibleName('Title')
      await page.locator('#id-title').fill('x'.repeat(121))
      await page
        .getByRole('button', { name: locale === 'id' ? 'Simpan draft' : 'Save draft' })
        .click()
      await expect(page.locator('#id-title')).toHaveAttribute('aria-invalid', 'true')
      await expect(page.locator('#id-title')).toHaveAttribute('aria-describedby', /id-title-error/)
      await expect(page.locator('#id-title-error')).toContainText('Judul maksimal 120 karakter.')
      await page.reload()
      await expect(page.locator('#id-title')).toHaveValue(project.title)
      await page.locator('#en-title').fill('x'.repeat(121))
      await page
        .getByRole('button', { name: locale === 'id' ? 'Simpan draft' : 'Save draft' })
        .click()
      await expect(page.locator('#en-title')).toHaveAttribute('aria-invalid', 'true')
      await expect(page.locator('#en-title')).toHaveAttribute('aria-describedby', /en-title-error/)
      await expect(page.locator('#en-title-error')).toContainText(
        'Title must be 120 characters or fewer.',
      )
    }
  } finally {
    await owner.dispose()
  }
})

test('draft project deletion is two-step, private, and physically removes its draft', async ({
  playwright,
  page,
}) => {
  const owner = await playwright.request.newContext({ baseURL: appUrl })
  try {
    expect((await signIn(owner, testOwner)).status()).toBe(200)
    const marker = randomUUID().replaceAll('-', '').slice(0, 8)
    const project = await createProject(owner, marker, 1, false, null, false)
    const anonymous = await playwright.request.newContext({ baseURL: appUrl })
    try {
      expect((await anonymous.delete(`/api/admin/projects/${project.id}`)).status()).toBe(401)
    } finally {
      await anonymous.dispose()
    }
    const nonOwner = await playwright.request.newContext({ baseURL: appUrl })
    try {
      expect((await signIn(nonOwner, testNonOwner)).status()).toBe(200)
      expect((await nonOwner.delete(`/api/admin/projects/${project.id}`)).status()).toBe(403)
    } finally {
      await nonOwner.dispose()
    }

    expect((await signIn(page.request, testOwner)).status()).toBe(200)
    await page.goto(`${appUrl}/admin/projects/${project.id}`)
    const titleInput = page.locator('.translation-panel').first().getByRole('textbox').first()
    await expect(titleInput).toHaveValue(project.title)
    let deleteRequestCount = 0
    let failNextDelete = true
    await page.route(`**/api/admin/projects/${project.id}`, async (route) => {
      if (route.request().method() === 'DELETE') {
        deleteRequestCount += 1
        if (failNextDelete) {
          failNextDelete = false
          await route.fulfill({ status: 503, contentType: 'application/json', body: '{}' })
          return
        }
      }
      await route.continue()
    })
    const locale = await page.locator('html').getAttribute('lang')
    const deleteLabel = locale === 'id' ? 'Hapus proyek' : 'Delete project'
    const confirmLabel = locale === 'id' ? 'Ya, hapus proyek' : 'Yes, delete project'
    const cancelLabel = locale === 'id' ? 'Batalkan' : 'Cancel'
    await page.getByRole('button', { name: deleteLabel }).click()
    await expect(
      page.getByRole('group', { name: /draft dan publikasi|draft and publication/ }),
    ).toBeVisible()
    await page.getByRole('button', { name: cancelLabel }).click()
    expect(deleteRequestCount).toBe(0)
    await expect(titleInput).toHaveValue(project.title)

    await page.getByRole('button', { name: deleteLabel }).click()
    const deleteResponsePromise = page.waitForResponse(
      (response) => response.request().method() === 'DELETE' && response.url().endsWith(project.id),
    )
    await page.getByRole('button', { name: confirmLabel }).click()
    const failedDeleteResponse = await deleteResponsePromise
    expect(failedDeleteResponse.status()).toBe(503)
    await expect(page.getByRole('alert')).toContainText(
      locale === 'id'
        ? 'Proyek tidak dapat dihapus. Coba lagi.'
        : 'The project could not be deleted. Try again.',
    )
    await expect(titleInput).toHaveValue(project.title)
    expect(deleteRequestCount).toBe(1)

    const deleteSuccessPromise = page.waitForResponse(
      (response) => response.request().method() === 'DELETE' && response.url().endsWith(project.id),
    )
    await page.getByRole('button', { name: confirmLabel }).click()
    const deleteResponse = await deleteSuccessPromise
    expect(deleteResponse.status()).toBe(200)
    await expect(page).toHaveURL(`${appUrl}/admin/projects`)
    expect(deleteRequestCount).toBe(2)
    expect(
      (await database.query('SELECT id FROM projects WHERE id = $1', [project.id])).rows,
    ).toHaveLength(0)
    expect((await owner.get(`/api/admin/projects/${project.id}`)).status()).toBe(404)
  } finally {
    await owner.dispose()
  }
})

test('published delete rolls back atomically, tombstones reserved slugs, and releases only unreferenced media', async ({
  playwright,
  request,
}) => {
  const owner = await playwright.request.newContext({ baseURL: appUrl })
  try {
    expect((await signIn(owner, testOwner)).status()).toBe(200)
    const marker = randomUUID().replaceAll('-', '').slice(0, 8)
    const coverUpload = await owner.post('/api/admin/media', {
      multipart: {
        kind: 'project_image',
        file: { name: `wave8-shared-${marker}.png`, mimeType: 'image/png', buffer: syntheticCover },
      },
    })
    expect(coverUpload.status()).toBe(201)
    const mediaId = readId(await coverUpload.json())
    mediaIds.add(mediaId)
    const firstProject = await createProject(owner, marker, 1, false, mediaId)
    const secondProject = await createProject(owner, marker, 2, false, mediaId)
    const anonymousDelete = await request.delete(`${appUrl}/api/admin/projects/${firstProject.id}`)
    expect(anonymousDelete.status()).toBe(401)
    const nonOwner = await playwright.request.newContext({ baseURL: appUrl })
    try {
      expect((await signIn(nonOwner, testNonOwner)).status()).toBe(200)
      expect((await nonOwner.delete(`/api/admin/projects/${firstProject.id}`)).status()).toBe(403)
    } finally {
      await nonOwner.dispose()
    }

    const constraintName = `wave8_abort_delete_${randomUUID().replaceAll('-', '')}`
    await database.query(
      `ALTER TABLE projects ADD CONSTRAINT "${constraintName}" CHECK (deleted_at IS NULL OR id <> '${firstProject.id}'::uuid)`,
    )
    try {
      const failedDelete = await owner.delete(`/api/admin/projects/${firstProject.id}`)
      expect(failedDelete.status()).toBe(500)
      expect((await owner.get(`/api/projects/id/${firstProject.slugs.id}`)).status()).toBe(200)
      expect((await owner.get(`/api/admin/projects/${firstProject.id}`)).status()).toBe(200)
      expect(
        (
          await database.query(
            'SELECT count(*)::integer AS count FROM project_publications WHERE project_id = $1',
            [firstProject.id],
          )
        ).rows[0]?.count,
      ).toBe(2)
    } finally {
      await database.query(`ALTER TABLE projects DROP CONSTRAINT "${constraintName}"`)
    }

    const deletion = await owner.delete(`/api/admin/projects/${firstProject.id}`)
    expect(deletion.status()).toBe(200)
    expect(await deletion.json()).toEqual({ deleted: true, slugHistoryRetained: true })
    const tombstone = await database.query<{
      deleted_at: Date | null
      draft_cover_media_id: string | null
      published_cover_media_id: string | null
      published: boolean
      featured: boolean
      published_featured: boolean
    }>(
      `SELECT deleted_at, draft_cover_media_id, published_cover_media_id, published, featured, published_featured
       FROM projects WHERE id = $1`,
      [firstProject.id],
    )
    expect(tombstone.rows[0]).toMatchObject({
      draft_cover_media_id: null,
      published_cover_media_id: null,
      published: false,
      featured: false,
      published_featured: false,
    })
    expect(tombstone.rows[0]?.deleted_at).toBeInstanceOf(Date)
    expect(
      (
        await database.query('SELECT id FROM project_drafts WHERE project_id = $1', [
          firstProject.id,
        ])
      ).rows,
    ).toHaveLength(0)
    expect(
      (
        await database.query('SELECT project_id FROM project_publications WHERE project_id = $1', [
          firstProject.id,
        ])
      ).rows,
    ).toHaveLength(0)
    expect(
      (
        await database.query('SELECT slug FROM project_slug_history WHERE project_id = $1', [
          firstProject.id,
        ])
      ).rows.length,
    ).toBeGreaterThanOrEqual(2)

    for (const locale of ['id', 'en'] as const) {
      expect(
        (await owner.get(`/api/projects/${locale}/${firstProject.slugs[locale]}`)).status(),
      ).toBe(404)
      expect((await owner.get(`/${locale}/projects/${firstProject.slugs[locale]}`)).status()).toBe(
        404,
      )
      const published = await readPublishedProjects(owner, locale)
      expect(published.some((project) => project.id === firstProject.id)).toBe(false)
    }
    const sitemap = await (await owner.get(`${appUrl}/sitemap.xml`)).text()
    expect(sitemap).not.toContain(firstProject.slugs.id)
    expect(sitemap).not.toContain(firstProject.slugs.en)

    const slugReuse = await owner.post('/api/admin/projects', { data: { featured: false } })
    expect(slugReuse.status()).toBe(201)
    const reuseId = readId(await slugReuse.json())
    projectIds.push(reuseId)
    const reservedSlugAttempt = await owner.put(`/api/admin/projects/${reuseId}`, {
      data: {
        featured: false,
        coverMediaId: null,
        translations: [
          makeTranslation('id', firstProject.slugs.id, 'Slug reservation check', ''),
          makeTranslation('en', `wave8-${marker}-reuse-en`, 'Slug reservation check', ''),
        ],
      },
    })
    expect(reservedSlugAttempt.status()).toBe(409)

    const publicMedia = await owner.get(`/api/media/${mediaId}`)
    expect(publicMedia.status()).toBe(200)
    expect(Buffer.from(await publicMedia.body())).toEqual(syntheticCover)
    expect((await owner.delete(`/api/admin/media/${mediaId}`)).status()).toBe(409)

    const secondDelete = await owner.delete(`/api/admin/projects/${secondProject.id}`)
    expect(secondDelete.status()).toBe(200)
    expect((await owner.get(`/api/media/${mediaId}`)).status()).toBe(404)
    expect((await owner.delete(`/api/admin/media/${mediaId}`)).status()).toBe(200)
    const missingMedia = await owner.get(`/api/admin/media/${mediaId}`)
    expect(missingMedia.status()).toBe(404)
    mediaIds.delete(mediaId)
  } finally {
    await owner.dispose()
  }
})
