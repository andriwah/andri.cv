import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'
import { ProjectList } from '../modules/projects/components/project-list'
import {
  listPublishedProjects,
  readPublicDataSafely,
} from '../modules/projects/server/projects.server'
import { hasPublicContact } from '../modules/profile/components/public-profile'
import { readPublishedProfileState } from '../modules/profile/server/profile.server'
import { m } from '../paraglide/messages.js'
import { getLocale } from '../paraglide/runtime'
import { createNoIndexHead, createPublicSeoHead } from '../modules/seo/seo'
import { readSeoConfig } from '../modules/seo/seo-config.server'

const loadPublicProjects = createServerFn({ method: 'GET' }).handler(async () => {
  const locale = getLocale()
  const seo = readSeoConfig()
  const [result, profileResult] = await Promise.all([
    readPublicDataSafely(() => listPublishedProjects(locale)),
    readPublicDataSafely(readPublishedProfileState),
  ])
  const unavailable = result.status === 'unavailable' || profileResult.status === 'unavailable'
  if (unavailable) setResponseStatus(503)
  return {
    locale,
    seo,
    state: unavailable
      ? ('unavailable' as const)
      : profileResult.data?.profile
        ? ('ready' as const)
        : ('unpublished' as const),
    profile: profileResult.status === 'ready' ? (profileResult.data?.profile ?? null) : null,
    projects: result.status === 'ready' ? result.data : null,
    hasContact:
      profileResult.status === 'ready' &&
      hasPublicContact(profileResult.data?.profile ?? null, profileResult.data?.cvMediaId ?? null),
  }
})

const PublicProjectsPage = () => {
  const data = Route.useLoaderData()
  return <ProjectList locale={data.locale} projects={data.projects} hasContact={data.hasContact} />
}

export const Route = createFileRoute('/projects/')({
  loader: () => loadPublicProjects(),
  component: PublicProjectsPage,
  head: ({ loaderData }) => {
    if (!loaderData || loaderData.state !== 'ready') return createNoIndexHead(m.projects_heading())
    const { locale, seo, profile } = loaderData
    return createPublicSeoHead({
      siteOrigin: seo.siteOrigin,
      path: `/${locale}/projects`,
      locale,
      title: `${m.projects_heading({}, { locale })} — ${profile?.name ?? 'Andri Wahyudi'}`,
      description: m.seo_projects_fallback({}, { locale }),
      indexingEnabled: seo.indexingEnabled,
      indexable: true,
      alternates: { id: '/id/projects', en: '/en/projects' },
    })
  },
})
