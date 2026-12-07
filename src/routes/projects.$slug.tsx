import { createFileRoute, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'
import { ProjectContent } from '../modules/projects/components/project-content'
import { PublicNavigation } from '../modules/profile/components/public-navigation'
import { readPublishedProfileState } from '../modules/profile/server/profile.server'
import {
  getAlternatePublishedSlug,
  getPublishedProject,
  getPublishedProjectSlugRedirect,
  readPublicDataSafely,
} from '../modules/projects/server/projects.server'
import { createNoIndexHead, createPublicSeoHead } from '../modules/seo/seo'
import { readSeoConfig } from '../modules/seo/seo-config.server'
import { m } from '../paraglide/messages.js'
import { getLocale } from '../paraglide/runtime'
import { parseEditorDocument } from '../modules/projects/schemas'
import {
  projectArticleHeadingClass,
  sectionKickerClass,
  skipLinkClass,
} from '../lib/editorial-classes'

const loadPublishedProject = createServerFn({ method: 'GET' })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }) => {
    const locale = getLocale()
    const seo = readSeoConfig()
    const projectResult = await readPublicDataSafely(() => getPublishedProject(locale, data.slug))
    if (projectResult.status === 'unavailable') {
      setResponseStatus(503)
      return { state: 'unavailable' as const, locale, seo }
    }
    const project = projectResult.data
    if (!project) {
      const redirectResult = await readPublicDataSafely(() =>
        getPublishedProjectSlugRedirect(locale, data.slug),
      )
      if (redirectResult.status === 'unavailable') {
        setResponseStatus(503)
        return { state: 'unavailable' as const, locale, seo }
      }
      if (redirectResult.data)
        throw redirect({
          href: `/${locale}/projects/${encodeURIComponent(redirectResult.data)}`,
          statusCode: 308,
        })
      setResponseStatus(404)
      return { state: 'not_found' as const, locale, seo }
    }
    const otherLocale = locale === 'id' ? 'en' : 'id'
    const alternateResult = await readPublicDataSafely(() =>
      getAlternatePublishedSlug(project.id, otherLocale),
    )
    if (alternateResult.status === 'unavailable') {
      setResponseStatus(503)
      return { state: 'unavailable' as const, locale, seo }
    }
    const body = parseEditorDocument(project.body)
    if (!body) {
      setResponseStatus(404)
      return { state: 'not_found' as const, locale, seo }
    }
    const profileResult = await readPublicDataSafely(readPublishedProfileState)
    return {
      state: 'ready' as const,
      locale,
      seo,
      otherLocale,
      alternateSlug: alternateResult.data,
      profile: profileResult.status === 'ready' ? (profileResult.data?.profile ?? null) : null,
      mediaReferences:
        profileResult.status === 'ready' && profileResult.data
          ? {
              cvMediaId: profileResult.data.cvMediaId,
              logoLightMediaId: profileResult.data.logoLightMediaId,
              logoDarkMediaId: profileResult.data.logoDarkMediaId,
              homeImageOneMediaId: profileResult.data.homeImageOneMediaId,
              homeImageTwoMediaId: profileResult.data.homeImageTwoMediaId,
              homeMapMediaId: profileResult.data.homeMapMediaId,
            }
          : {},
      project: { ...project, body },
    }
  })

const PublicProjectPage = () => {
  const data = Route.useLoaderData()
  if (data.state !== 'ready')
    return (
      <div className="editorial-shell mx-auto w-full max-w-[1512px] px-[clamp(1.25rem,5.1vw,5rem)] max-[420px]:px-4">
        <a className={`skip-link ${skipLinkClass}`} href="#main-content">
          {m.skip_to_content({}, { locale: data.locale })}
        </a>
        <PublicNavigation locale={data.locale} activePage="project" profile={null} />
        <main id="main-content" className="py-16">
          <p role={data.state === 'unavailable' ? 'alert' : undefined}>
            {data.state === 'unavailable'
              ? m.project_server_error({}, { locale: data.locale })
              : m.project_not_found({}, { locale: data.locale })}
          </p>
        </main>
      </div>
    )
  const { project, locale, alternateSlug, profile, mediaReferences } = data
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
      <a className={`skip-link ${skipLinkClass}`} href="#main-content">
        {m.skip_to_content({}, { locale })}
      </a>
      <PublicNavigation
        locale={locale}
        activePage="project"
        profile={profile}
        mediaReferences={mediaReferences}
        languageHrefs={languageHrefs}
      />
      <main id="main-content" className="mx-auto max-w-4xl pb-24 pt-20">
        <article className="public-article mx-auto max-w-[800px]">
          <a href={`/${locale}/projects`} className="back-link no-underline">
            ← {m.project_back({}, { locale })}
          </a>
          <p className={`section-kicker mb-4 mt-0 flex justify-between ${sectionKickerClass}`}>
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
          <h1 className={projectArticleHeadingClass}>{project.title}</h1>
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
      ? createPublicSeoHead({
          siteOrigin: loaderData.seo.siteOrigin,
          path: `/${loaderData.locale}/projects/${loaderData.project.slug}`,
          locale: loaderData.locale,
          title: loaderData.project.seoTitle || loaderData.project.title,
          description: loaderData.project.seoDescription || loaderData.project.summary,
          indexingEnabled: loaderData.seo.indexingEnabled,
          indexable: true,
          type: 'article',
          alternates: {
            id:
              loaderData.locale === 'id'
                ? `/id/projects/${loaderData.project.slug}`
                : loaderData.alternateSlug
                  ? `/id/projects/${loaderData.alternateSlug}`
                  : undefined,
            en:
              loaderData.locale === 'en'
                ? `/en/projects/${loaderData.project.slug}`
                : loaderData.alternateSlug
                  ? `/en/projects/${loaderData.alternateSlug}`
                  : undefined,
          },
          imagePath: loaderData.project.coverMediaId
            ? `/api/media/${loaderData.project.coverMediaId}`
            : null,
        })
      : createNoIndexHead(
          loaderData?.state === 'not_found'
            ? m.project_not_found({}, { locale: loaderData.locale })
            : m.project_server_error(),
        ),
})
