import { sql } from 'drizzle-orm'

import { db } from '../../database/db.server'
import { readPublishedProfileSitemapDate } from '../profile/server/profile.server'
import { listPublishedSitemapProjects } from '../projects/server/projects.server'
import { createSitemapXml } from './seo'
import type { SitemapEntry } from './seo'
import { readSeoConfig } from './seo-config.server'

const staticPages = [
  { locale: 'id', path: '/id', page: 'home' },
  { locale: 'en', path: '/en', page: 'home' },
  { locale: 'id', path: '/id/about', page: 'about' },
  { locale: 'en', path: '/en/about', page: 'about' },
  { locale: 'id', path: '/id/projects', page: 'projects' },
  { locale: 'en', path: '/en/projects', page: 'projects' },
] as const

const verifySitemapDatabaseAvailability = async () => {
  await db.execute(sql`select 1`)
}

export const readPublicSitemap = async () => {
  const config = readSeoConfig()
  if (!config.indexingEnabled) {
    await verifySitemapDatabaseAvailability()
    return createSitemapXml(config.siteOrigin, [])
  }

  const [profileLastModified, projects] = await Promise.all([
    readPublishedProfileSitemapDate(),
    listPublishedSitemapProjects(),
  ])
  const entries: SitemapEntry[] = []
  if (profileLastModified) {
    for (const page of staticPages) {
      const localeAlternates = staticPages
        .filter((alternate) => alternate.page === page.page)
        .reduce<Partial<Record<'id' | 'en', string>>>(
          (result, alternate) => ({ ...result, [alternate.locale]: alternate.path }),
          {},
        )
      entries.push({
        path: page.path,
        lastModified: profileLastModified,
        alternates: localeAlternates,
      })
    }
  }

  const projectsById = new Map<string, { id?: string; en?: string; publishedAt: Date | null }>()
  for (const project of projects) {
    const localeSlugs = projectsById.get(project.projectId) ?? {
      publishedAt: project.publishedAt,
    }
    localeSlugs[project.locale] = project.slug
    projectsById.set(project.projectId, localeSlugs)
  }
  for (const project of projectsById.values()) {
    for (const locale of ['id', 'en'] as const) {
      const slug = project[locale]
      if (!slug) continue
      entries.push({
        path: `/${locale}/projects/${slug}`,
        lastModified: project.publishedAt,
        alternates:
          project.id && project.en
            ? { id: `/id/projects/${project.id}`, en: `/en/projects/${project.en}` }
            : undefined,
      })
    }
  }
  return createSitemapXml(config.siteOrigin, entries)
}
