import { m } from '../../../paraglide/messages.js'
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
}) => (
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
          className="m-0 w-fit max-w-full whitespace-nowrap font-display text-type-home-project-display font-normal leading-editorial-home-title tracking-editorial-home-title max-[1100px]:text-type-home-project-display-tablet"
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
        className="inline-flex min-h-11 w-max max-w-full items-center gap-1.5 border-y border-editorial-rule px-1 py-2 text-sm font-bold no-underline hover:text-editorial-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-editorial-accent"
        href={`/${locale}/projects`}
      >
        <span>{m.home_projects_view_all({}, { locale })}</span>
        <span aria-hidden="true">↗</span>
      </a>
    </div>
  </section>
)
