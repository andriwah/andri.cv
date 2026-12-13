import { m } from '../../../paraglide/messages.js'
import { publicCtaLinkClass } from '../../../lib/editorial-classes'
import type { ProfileLocale } from '../../profile/schemas'
import type { HomeProjectCard } from '../home-projects'
import { HomeProjectCardView } from './home-project-card'

export const ProjectSection = ({
  cards,
  locale,
  description,
}: {
  cards: HomeProjectCard[] | null
  locale: ProfileLocale
  description: string
}) => {
  const hasPublishedProjects = cards?.some((card) => card.kind === 'published') ?? false
  return (
    <section className="py-[clamp(2rem,4vw,3.5rem)]" id="work" aria-labelledby="work-title">
      <div
        data-testid="home-project-section-number"
        className="mb-[clamp(1rem,2vw,1.75rem)] flex items-center gap-4 text-type-editorial-label text-editorial-accent"
      >
        <span>02</span>
      </div>
      <div className="mb-4 flex justify-end max-[1100px]:justify-start">
        <div
          data-testid="home-project-heading"
          className="ml-auto grid w-[min(100%,46ch)] gap-4 text-type-home-project-title max-[1100px]:ml-0 max-[1100px]:w-full max-[1100px]:gap-3 max-[1100px]:text-type-home-project-title-tablet"
        >
          <h2
            id="work-title"
            className="m-0 w-fit max-w-full text-type-about-heading font-editorial-heavy leading-editorial-display tracking-editorial-about wrap-anywhere text-editorial-ink max-[760px]:text-[clamp(2.4rem,10vw,3.5rem)]"
          >
            {m.home_projects_title({}, { locale })}
          </h2>
          <p
            data-testid="home-project-description"
            className="m-0 w-full max-w-full font-bold leading-editorial-home-copy tracking-editorial-home-copy text-editorial-ink text-pretty"
          >
            {description}
          </p>
        </div>
      </div>
      {cards === null ? (
        <p
          role="alert"
          className="m-0 border-y border-editorial-rule py-5 text-editorial-error-strong"
        >
          {m.projects_unavailable({}, { locale })}
        </p>
      ) : !hasPublishedProjects ? (
        <section
          data-testid="home-projects-empty"
          className="border-y border-editorial-rule py-[clamp(3rem,6vw,5rem)] text-center"
          aria-labelledby="home-projects-empty-heading"
        >
          <h2
            id="home-projects-empty-heading"
            className="m-0 text-type-section-heading font-editorial-heavy leading-editorial-section tracking-editorial-about uppercase"
          >
            {m.projects_empty_heading({}, { locale })}
          </h2>
          <p className="mx-auto mt-4 mb-0 max-w-[52ch] text-type-editorial-body leading-editorial-body text-editorial-body">
            {m.projects_empty_description({}, { locale })}
          </p>
        </section>
      ) : (
        <div
          data-testid="home-project-grid"
          className="grid grid-cols-2 gap-0 max-[760px]:grid-cols-1"
        >
          {cards.map((card) => (
            <HomeProjectCardView
              key={card.kind === 'published' ? card.project.id : `placeholder-${card.position}`}
              card={card}
              locale={locale}
            />
          ))}
        </div>
      )}
      <div className="mt-[clamp(1.5rem,3vw,2.5rem)] flex justify-end">
        <a
          data-testid="home-projects-cta"
          className={`${publicCtaLinkClass} w-max max-w-full`}
          href={`/${locale}/projects`}
        >
          <span>{m.home_projects_view_all({}, { locale })}</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  )
}
