import { createFileRoute, notFound } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'
import { ProjectContent } from '../modules/projects/components/project-content'
import { hasPublicContact } from '../modules/profile/components/public-profile'
import { PublicNavigation } from '../modules/profile/components/public-navigation'
import { readPublishedProfileState } from '../modules/profile/server/profile.server'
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
    const profileResult = await readPublicDataSafely(readPublishedProfileState)
    return {
      state: 'ready' as const,
      locale,
      otherLocale,
      alternateSlug: alternateResult.data,
      hasContact:
        profileResult.status === 'ready' &&
        hasPublicContact(
          profileResult.data?.profile ?? null,
          profileResult.data?.cvMediaId ?? null,
        ),
      project: { ...project, body },
    }
  })

const PublicProjectPage = () => {
  const data = Route.useLoaderData()
  if (data.state === 'unavailable')
    return (
      <div className="editorial-shell mx-auto w-full max-w-[1512px] px-[clamp(1.25rem,5.1vw,5rem)] max-[420px]:px-4">
        <PublicNavigation
          locale={data.locale}
          activePage="project"
          hasContact={false}
          contactHref={`/${data.locale}/about#contact`}
        />
        <main className="py-16">
          <p role="alert">{m.project_server_error({}, { locale: data.locale })}</p>
        </main>
      </div>
    )
  const { project, locale, alternateSlug, hasContact } = data
  const languageHrefs = {
    id:
      locale === 'id'
        ? `/id/projects/${project.slug}`
        : alternateSlug
          ? `/id/projects/${alternateSlug}`
          : '/id/projects',
    en:
      locale === 'en'
        ? `/en/projects/${project.slug}`
        : alternateSlug
          ? `/en/projects/${alternateSlug}`
          : '/en/projects',
  }
  return (
    <div className="editorial-shell mx-auto w-full max-w-[1512px] px-[clamp(1.25rem,5.1vw,5rem)] max-[420px]:px-4">
      <PublicNavigation
        locale={locale}
        activePage="project"
        hasContact={hasContact}
        contactHref={`/${locale}/about#contact`}
        languageHrefs={languageHrefs}
      />
      <main className="mx-auto max-w-4xl pb-24 pt-20">
        <article className="public-article mx-auto max-w-[800px]">
          <a href={`/${locale}/projects`} className="back-link no-underline">
            ← {m.project_back({}, { locale })}
          </a>
          <p className="section-kicker mb-4 mt-0 flex justify-between">
            {m.project_label({}, { locale })} · {locale.toUpperCase()}
          </p>
          {project.coverMediaId && project.coverWidth && project.coverHeight && (
            <img
              className="mb-10 h-auto w-full rounded-sm object-cover"
              src={`/api/media/${project.coverMediaId}`}
              width={project.coverWidth}
              height={project.coverHeight}
              alt={project.coverAlt}
            />
          )}
          <h1>{project.title}</h1>
          <p className="project-summary mb-16 mt-0 max-w-[65ch] text-xl leading-[1.6] text-editorial-body">
            {project.summary}
          </p>
          <ProjectContent document={project.body} />
          <footer>
            <a href={`/${locale}/projects`}>{m.all_projects({}, { locale })}</a>
          </footer>
        </article>
      </main>
    </div>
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
