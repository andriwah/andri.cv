import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'
import { ProjectContent } from '../modules/projects/components/project-content'
import {
  getAlternatePublishedSlug,
  getPublishedProject,
  readPublicDataSafely,
} from '../modules/projects/server/projects.server'
import { m } from '../paraglide/messages.js'
import { getLocale } from '../paraglide/runtime'
import { parseEditorDocument } from '../modules/projects/schemas'

const loadPublishedProject = createServerFn({ method: 'GET' })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }) => {
    const locale = getLocale()
    const projectResult = await readPublicDataSafely(() => getPublishedProject(locale, data.slug))
    if (projectResult.status === 'unavailable') {
      setResponseStatus(503)
      return { state: 'unavailable' as const, locale }
    }
    const project = projectResult.data
    if (!project) throw notFound()
    const otherLocale = locale === 'id' ? 'en' : 'id'
    const alternateResult = await readPublicDataSafely(() =>
      getAlternatePublishedSlug(project.id, otherLocale),
    )
    if (alternateResult.status === 'unavailable') {
      setResponseStatus(503)
      return { state: 'unavailable' as const, locale }
    }
    const body = parseEditorDocument(project.body)
    if (!body) throw notFound()
    return {
      state: 'ready' as const,
      locale,
      otherLocale,
      alternateSlug: alternateResult.data,
      project: { ...project, body },
    }
  })

const PublicProjectPage = () => {
  const data = Route.useLoaderData()
  if (data.state === 'unavailable')
    return (
      <main className="site-shell">
        <p role="alert">{m.projects_unavailable()}</p>
      </main>
    )
  const { project, locale, otherLocale, alternateSlug } = data
  return (
    <main className="site-shell">
      <header className="public-header">
        <Link to="/projects" className="wordmark">
          Andri <span>Software Engineer</span>
        </Link>
        <nav aria-label="Language selection">
          <a
            href={`/id/projects/${locale === 'id' ? project.slug : (alternateSlug ?? project.slug)}`}
            aria-current={locale === 'id' ? 'page' : undefined}
          >
            ID
          </a>
          <a
            href={`/en/projects/${locale === 'en' ? project.slug : (alternateSlug ?? project.slug)}`}
            aria-current={locale === 'en' ? 'page' : undefined}
          >
            EN
          </a>
        </nav>
      </header>
      <article className="public-article">
        <Link to="/projects" className="back-link">
          ← {m.project_back()}
        </Link>
        <p className="section-kicker">
          {m.project_label()} · {locale.toUpperCase()}
        </p>
        <h1>{project.title}</h1>
        <p className="project-summary">{project.summary}</p>
        <ProjectContent document={project.body} />
        <footer>
          <Link to="/projects">{otherLocale === 'id' ? 'Semua proyek' : 'All projects'}</Link>
        </footer>
      </article>
    </main>
  )
}

export const Route = createFileRoute('/projects/$slug')({
  loader: ({ params }) => loadPublishedProject({ data: { slug: params.slug } }),
  component: PublicProjectPage,
  head: ({ loaderData }) =>
    loaderData?.state === 'ready'
      ? {
          meta: [
            { title: `${loaderData.project.title} — Andri` },
            { name: 'description', content: loaderData.project.summary },
          ],
        }
      : { meta: [{ title: 'Project — Andri' }] },
})
