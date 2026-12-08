import { createFileRoute, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'
import { NoImagePlaceholder } from '../components/no-image-placeholder'
import { PublicMessageState } from '../components/public-message-state'
import { ProjectContent } from '../modules/projects/components/project-content'
import { PublicFooter } from '../modules/profile/components/public-footer'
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
        <main id="main-content">
          <PublicMessageState
            number={data.state === 'not_found' ? '404' : undefined}
            title={
              data.state === 'unavailable'
                ? m.project_server_error({}, { locale: data.locale })
                : m.not_found_heading({}, { locale: data.locale })
            }
            description={
              data.state === 'unavailable'
                ? m.projects_unavailable({}, { locale: data.locale })
                : m.not_found_description({}, { locale: data.locale })
            }
            links={[
              {
                href: `/${data.locale}`,
                label: m.not_found_home_link({}, { locale: data.locale }),
              },
              {
                href: `/${data.locale}/projects`,
                label: m.not_found_projects_link({}, { locale: data.locale }),
              },
            ]}
          />
        </main>
        <PublicFooter profile={null} locale={data.locale} />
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
  const websiteUrl = project.websiteUrl?.trim() ?? ''
  const githubUrl = project.githubUrl?.trim() ?? ''
  const showWebsite = project.showWebsite && websiteUrl.length > 0
  const showGithub = project.showGithub && githubUrl.length > 0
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
          <p className={`section-kicker mb-4 mt-0 flex justify-between ${sectionKickerClass}`}>
            {m.project_label({}, { locale })} · {locale.toUpperCase()}
          </p>
          <h1 className={projectArticleHeadingClass}>{project.title}</h1>
          <p className="project-summary mb-10 mt-0 max-w-[65ch] text-xl leading-[1.6] text-editorial-body">
            {project.summary}
          </p>
          {(showWebsite || showGithub) && (
            <div className="mb-10 flex flex-wrap gap-3" data-testid="project-links">
              {showWebsite && (
                <a
                  className="inline-flex min-h-11 items-center gap-1.5 border border-editorial-rule px-3 py-2 text-sm font-semibold text-editorial-ink no-underline hover:border-editorial-accent hover:text-editorial-accent"
                  href={websiteUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {m.home_project_action_website({}, { locale })}
                  <span aria-hidden="true">↗</span>
                </a>
              )}
              {showGithub && (
                <a
                  className="inline-flex min-h-11 items-center gap-1.5 border border-editorial-rule px-3 py-2 text-sm font-semibold text-editorial-ink no-underline hover:border-editorial-accent hover:text-editorial-accent"
                  href={githubUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  {m.home_project_action_github({}, { locale })}
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          )}
          {project.coverMediaId && project.coverWidth && project.coverHeight ? (
            <img
              className="mb-12 h-auto w-full rounded-sm object-cover"
              src={`/api/media/${project.coverMediaId}`}
              width={project.coverWidth}
              height={project.coverHeight}
              alt={project.coverAlt}
            />
          ) : (
            <NoImagePlaceholder
              locale={locale}
              className="mb-12 aspect-[16/10] w-full max-h-[32rem]"
            />
          )}
          <ProjectContent document={project.body} />
          <footer className="mt-16 border-t border-editorial-rule pt-6">
            <a
              className="inline-flex min-h-11 items-center gap-1.5 border-y border-editorial-rule px-1 py-2 text-sm font-bold text-editorial-ink no-underline hover:text-editorial-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-editorial-accent"
              href={`/${locale}/projects`}
            >
              {m.project_back({}, { locale })}
              <span aria-hidden="true">↗</span>
            </a>
          </footer>
        </article>
      </main>
      <PublicFooter profile={profile} locale={locale} mediaReferences={mediaReferences} />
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
            ? m.not_found_heading({}, { locale: loaderData.locale })
            : m.project_server_error(),
        ),
})
