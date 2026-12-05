import { m } from '../../../paraglide/messages.js'
import { PublicNavigation } from '../../profile/components/public-navigation'
import type { ProfileContent, ProfileLocale, ProfileMediaReferences } from '../../profile/schemas'

type ProjectCard = {
  id: string
  featured: boolean
  title: string
  summary: string
  slug: string
  coverMediaId: string | null
  coverWidth: number | null
  coverHeight: number | null
  coverAlt: string
}

export const ProjectList = ({
  locale,
  projects,
  profile,
  mediaReferences,
}: {
  locale: ProfileLocale
  projects: ProjectCard[] | null
  profile: ProfileContent | null
  mediaReferences: Partial<ProfileMediaReferences>
}) => (
  <div className="editorial-shell mx-auto w-full max-w-[1512px] px-[clamp(1.25rem,5.1vw,5rem)] max-[420px]:px-4">
    <PublicNavigation
      locale={locale}
      activePage="projects"
      profile={profile}
      mediaReferences={mediaReferences}
    />
    <main className="project-index px-0 pb-24 pt-[clamp(4rem,10vw,8rem)]">
      <div className="section-kicker mb-4 mt-0 flex justify-between">
        <span>{m.selected_work({}, { locale })}</span>
        <span>01 / {String(projects?.length ?? 0).padStart(2, '0')}</span>
      </div>
      <h1>{m.projects_heading({}, { locale })}</h1>
      {projects === null ? (
        <p
          className="min-h-[28vh] border-t border-editorial-rule pt-12 text-editorial-muted"
          role="alert"
        >
          {m.projects_unavailable({}, { locale })}
        </p>
      ) : projects.length === 0 ? (
        <p className="min-h-[28vh] border-t border-editorial-rule pt-12 text-editorial-muted">
          {m.projects_empty({}, { locale })}
        </p>
      ) : (
        <div className="project-grid border-t border-editorial-rule">
          {projects.map((project, index) => (
            <a
              key={project.id}
              href={`/${locale}/projects/${project.slug}`}
              className="project-card grid grid-cols-[4rem_minmax(0,1fr)_auto] items-start gap-[clamp(1rem,3vw,3rem)] border-b border-editorial-rule py-6 text-inherit no-underline max-[760px]:grid-cols-[2rem_minmax(0,1fr)_auto] max-[760px]:gap-3"
            >
              <span className="text-[0.9rem] text-editorial-accent" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="project-card-copy min-w-0">
                {project.coverMediaId && project.coverWidth && project.coverHeight && (
                  <img
                    className="mb-5 aspect-[16/9] h-auto max-h-[28rem] w-full rounded-sm object-cover"
                    src={`/api/media/${project.coverMediaId}`}
                    width={project.coverWidth}
                    height={project.coverHeight}
                    alt={project.coverAlt}
                    loading="lazy"
                  />
                )}
                <h2>{project.title}</h2>
                <p className="my-0 max-w-[65ch] leading-[1.6] text-editorial-body">
                  {project.summary}
                </p>
              </div>
              <span className="text-[0.9rem] text-editorial-accent" aria-hidden="true">
                ↗
              </span>
            </a>
          ))}
        </div>
      )}
    </main>
  </div>
)
