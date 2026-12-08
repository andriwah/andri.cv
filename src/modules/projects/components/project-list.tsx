import { m } from '../../../paraglide/messages.js'
import { sectionKickerClass, skipLinkClass } from '../../../lib/editorial-classes'
import { PublicFooter } from '../../profile/components/public-footer'
import { PublicNavigation } from '../../profile/components/public-navigation'
import type { ProfileContent, ProfileLocale, ProfileMediaReferences } from '../../profile/schemas'
import type { HomeProject } from '../home-projects'
import { HomeProjectCardView } from './home-project-card'

export const ProjectList = ({
  locale,
  projects,
  profile,
  mediaReferences,
}: {
  locale: ProfileLocale
  projects: HomeProject[] | null
  profile: ProfileContent | null
  mediaReferences: Partial<ProfileMediaReferences>
}) => {
  const description = profile?.projectsDescription[locale].trim() || m.lorem_long({}, { locale })
  return (
    <div className="editorial-shell mx-auto w-full max-w-[1512px] px-[clamp(1.25rem,5.1vw,5rem)] max-[420px]:px-4">
      <a className={`skip-link ${skipLinkClass}`} href="#main-content">
        {m.skip_to_content({}, { locale })}
      </a>
      <PublicNavigation
        locale={locale}
        activePage="projects"
        profile={profile}
        mediaReferences={mediaReferences}
      />
      <main id="main-content" className="project-index pb-24 pt-[clamp(4rem,10vw,8rem)]">
        <div className={`section-kicker mb-4 mt-0 flex justify-between ${sectionKickerClass}`}>
          <span>{m.projects_archive_kicker({}, { locale })}</span>
          <span className="tabular-nums">{String(projects?.length ?? 0).padStart(2, '0')}</span>
        </div>
        <h1 className="mt-0 mb-8 max-w-[12ch] text-type-project-index font-editorial-heavy leading-editorial-section tracking-editorial-display uppercase max-[720px]:text-type-project-index-mobile">
          {m.projects_heading({}, { locale })}
        </h1>
        <p
          data-testid="projects-description"
          className="mb-12 mt-0 max-w-[60ch] text-type-editorial-body leading-editorial-body text-editorial-body text-pretty"
        >
          {description}
        </p>
        {projects === null ? (
          <p
            role="alert"
            className="min-h-[28vh] border-t border-editorial-rule pt-12 text-editorial-body"
          >
            {m.projects_unavailable({}, { locale })}
          </p>
        ) : projects.length === 0 ? (
          <section
            className="border-y border-editorial-rule py-[clamp(3rem,6vw,5rem)]"
            aria-labelledby="projects-empty-heading"
          >
            <h2
              id="projects-empty-heading"
              className="m-0 text-type-section-heading font-editorial-heavy leading-editorial-section tracking-editorial-about uppercase"
            >
              {m.projects_empty_heading({}, { locale })}
            </h2>
            <p className="mt-4 mb-0 max-w-[52ch] text-type-editorial-body leading-editorial-body text-editorial-body">
              {m.projects_empty_description({}, { locale })}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                className="inline-flex min-h-11 items-center gap-1.5 border-y border-editorial-rule px-1 py-2 text-sm font-bold text-editorial-ink no-underline hover:text-editorial-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-editorial-accent"
                href={`/${locale}`}
              >
                {m.projects_empty_home_link({}, { locale })}
                <span aria-hidden="true">↗</span>
              </a>
              <a
                className="inline-flex min-h-11 items-center gap-1.5 border-y border-editorial-rule px-1 py-2 text-sm font-bold text-editorial-ink no-underline hover:text-editorial-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-editorial-accent"
                href={locale === 'id' ? '/id/jurnal' : '/en/journal'}
              >
                {m.projects_empty_journal_link({}, { locale })}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </section>
        ) : (
          <>
            <h2 className="sr-only">{m.projects_list_heading({}, { locale })}</h2>
            <div
              data-testid="projects-grid"
              className="grid grid-cols-2 gap-0 max-[760px]:grid-cols-1"
            >
              {projects.map((project, index) => (
                <HomeProjectCardView
                  key={project.id}
                  card={{ kind: 'published', project, position: index + 1 }}
                  locale={locale}
                  showPosition
                />
              ))}
            </div>
          </>
        )}
      </main>
      <PublicFooter profile={profile} locale={locale} mediaReferences={mediaReferences} />
    </div>
  )
}
