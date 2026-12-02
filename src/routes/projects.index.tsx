import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'
import { ProjectList } from '../modules/projects/components/project-list'
import {
  listPublishedProjects,
  readPublicDataSafely,
} from '../modules/projects/server/projects.server'
import { m } from '../paraglide/messages.js'
import { getLocale } from '../paraglide/runtime'

const loadPublicProjects = createServerFn({ method: 'GET' }).handler(async () => {
  const locale = getLocale()
  const result = await readPublicDataSafely(() => listPublishedProjects(locale))
  if (result.status === 'unavailable') setResponseStatus(503)
  return { locale, projects: result.status === 'ready' ? result.data : null }
})

const PublicProjectsPage = () => {
  const data = Route.useLoaderData()
  if (!data.projects)
    return (
      <main className="site-shell">
        <p role="alert">{m.projects_unavailable()}</p>
      </main>
    )
  return <ProjectList locale={data.locale} projects={data.projects} />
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
