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

const loadPublicProjects = createServerFn({ method: 'GET' }).handler(async () => {
  const locale = getLocale()
  const [result, profileResult] = await Promise.all([
    readPublicDataSafely(() => listPublishedProjects(locale)),
    readPublicDataSafely(readPublishedProfileState),
  ])
  if (result.status === 'unavailable') setResponseStatus(503)
  return {
    locale,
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
  head: () => ({
    meta: [
      { title: `${m.projects_heading()} — Andri` },
      { name: 'description', content: 'Selected software engineering projects by Andri.' },
    ],
  }),
})
