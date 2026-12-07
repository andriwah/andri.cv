import { useEffect, useState } from 'react'
import { skipLinkClass } from '../../../lib/editorial-classes'
import { m } from '../../../paraglide/messages.js'
import { buildHomeProjectCards } from '../../projects/home-projects'
import type { HomeProject, HomeProjectCard } from '../../projects/home-projects'

import type { ProfileContent, ProfileLocale, ProfileMediaReferences } from '../schemas'
import { PublicIdentityMap } from './public-identity-map'
import { PublicNavigation } from './public-navigation'

type TechStackRow = {
  id: string
  label: string
  items: readonly string[]
}

const TechStackSection = ({ locale }: { locale: ProfileLocale }) => {
  const rows: readonly TechStackRow[] = [
    {
      id: 'frontend',
      label: m.stack_category_frontend({}, { locale }),
      items: ['Lorem ipsum', 'Dolor sit', 'Amet elit', 'Sed tempor', 'Magna aliqua'],
    },
    {
      id: 'backend',
      label: m.stack_category_backend({}, { locale }),
      items: ['Ut enim', 'Minim veniam', 'Quis nostrud', 'Ullamco laboris', 'Commodo'],
    },
    {
      id: 'architecture',
      label: m.stack_category_architecture({}, { locale }),
      items: ['Duis aute', 'Irure dolor', 'Reprehenderit', 'Voluptate velit', 'Fugiat nulla'],
    },
    {
      id: 'infra',
      label: m.stack_category_infra({}, { locale }),
      items: ['Excepteur sint', 'Occaecat non', 'Proident sunt', 'Culpa officia', 'Mollit anim'],
    },
  ]

  return (
    <section id="stack" aria-labelledby="stack-title" className="py-[clamp(2.5rem,5vw,4.5rem)]">
      <div className="mb-4 flex items-center gap-2 text-type-editorial-label uppercase tracking-wider">
        <span className="tabular-nums text-editorial-accent">03</span>
        <span aria-hidden="true" className="text-editorial-muted">
          ·
        </span>
        <span className="text-editorial-kicker">{m.stack_kicker_label({}, { locale })}</span>
      </div>
      <h2
        id="stack-title"
        className="m-0 mb-8 text-type-about-heading font-editorial-heavy leading-editorial-display tracking-editorial-about wrap-anywhere text-editorial-ink max-[760px]:text-[clamp(2.4rem,10vw,3.5rem)]"
      >
        {m.stack_title_lead({}, { locale })}{' '}
        <span className="font-editorial-serif font-normal italic">
          {m.stack_title_accent({}, { locale })}
        </span>
      </h2>
      <dl className="m-0 border-b border-editorial-rule">
        {rows.map((row) => (
          <div
            key={row.id}
            className="grid grid-cols-[minmax(11rem,0.32fr)_minmax(0,1fr)] items-baseline gap-x-8 gap-y-2 border-t border-editorial-rule py-5 max-[760px]:grid-cols-1 max-[760px]:gap-y-2 max-[760px]:py-4"
          >
            <dt className="text-type-editorial-label font-medium uppercase tracking-wider text-editorial-kicker">
              {row.label}
            </dt>
            <dd className="m-0 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-type-editorial-body font-medium leading-editorial-body text-editorial-ink">
              {row.items.map((item, index) => (
                <span key={`${row.id}-${item}`} className="inline-flex items-center gap-2.5">
                  {index > 0 && (
                    <span aria-hidden="true" className="text-editorial-muted">
                      ·
                    </span>
                  )}
                  <span>{item}</span>
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

const ProfileContact = ({
  profile,
  locale,
  cvMediaId,
  isPreview = false,
}: {
  profile: ProfileContent | null
  locale: ProfileLocale
  cvMediaId: string | null
  isPreview?: boolean
}) => {
  if (
    !profile ||
    (!profile.contact.email && !profile.contact.linkedin && !profile.contact.github && !cvMediaId)
  )
    return null
  return (
    <section
      className="editorial-contact grid grid-cols-[minmax(10rem,0.8fr)_minmax(0,1.2fr)] gap-12 py-[clamp(2rem,4vw,3.5rem)] max-[760px]:grid-cols-1 max-[760px]:gap-8"
      id="contact"
      aria-labelledby="contact-title"
    >
      <div className="editorial-section-label mb-0 flex items-start justify-between gap-4 text-type-editorial-label tabular-nums text-editorial-accent">
        <span>04</span>
        <p className="m-0 font-editorial-serif text-type-editorial-program italic text-editorial-kicker">
          {m.contact_heading({}, { locale })}
        </p>
      </div>
      <h2
        id="contact-title"
        className="col-start-2 m-0 text-type-home-section font-editorial-display leading-editorial-display tracking-editorial-display wrap-anywhere uppercase max-[760px]:col-start-1 max-[760px]:text-type-home-section-mobile"
      >
        {m.contact_heading({}, { locale })}
      </h2>
      <div className="editorial-contact-links col-start-2 mt-8 grid grid-cols-2 gap-x-8 gap-y-0 max-[760px]:col-start-1 max-[760px]:mt-0 max-[760px]:grid-cols-1">
        {profile.contact.email && (
          <a
            className="flex min-h-16 items-center justify-between border-b border-editorial-rule font-editorial-medium text-inherit no-underline hover:text-editorial-accent hover:underline"
            href={`mailto:${profile.contact.email}`}
          >
            {m.send_email({}, { locale })} <span aria-hidden="true">↗</span>
          </a>
        )}
        {profile.contact.linkedin && (
          <a
            className="flex min-h-16 items-center justify-between border-b border-editorial-rule font-editorial-medium text-inherit no-underline hover:text-editorial-accent hover:underline"
            href={profile.contact.linkedin}
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        )}
        {profile.contact.github && (
          <a
            className="flex min-h-16 items-center justify-between border-b border-editorial-rule font-editorial-medium text-inherit no-underline hover:text-editorial-accent hover:underline"
            href={profile.contact.github}
            target="_blank"
            rel="noreferrer"
          >
            GitHub <span aria-hidden="true">↗</span>
          </a>
        )}
        {cvMediaId && (
          <a
            className="flex min-h-16 items-center justify-between border-b border-editorial-rule font-editorial-medium text-inherit no-underline hover:text-editorial-accent hover:underline"
            href={isPreview ? `/api/admin/media/${cvMediaId}` : `/api/media/${cvMediaId}`}
          >
            {m.media_download_file()} <span aria-hidden="true">↓</span>
          </a>
        )}
      </div>
    </section>
  )
}

const HomeProjectCardView = ({
  card,
  locale,
}: {
  card: HomeProjectCard
  locale: ProfileLocale
}) => {
  const coverMediaId = card.kind === 'published' ? card.project.coverMediaId : null
  const coverWidth = card.kind === 'published' ? card.project.coverWidth : null
  const coverHeight = card.kind === 'published' ? card.project.coverHeight : null
  const hasPublishedCover = Boolean(coverMediaId && coverWidth && coverHeight)
  const [failedCoverMediaId, setFailedCoverMediaId] = useState<string | null>(null)
  const publishedCoverFailed = coverMediaId !== null && failedCoverMediaId === coverMediaId
  const usePublishedCover = hasPublishedCover && !publishedCoverFailed
  const fallbackImage = `/home-project-${String(card.position).padStart(2, '0')}.webp`
  const imageSource = usePublishedCover
    ? `/api/media/${encodeURIComponent(coverMediaId ?? '')}`
    : fallbackImage
  const title =
    card.kind === 'published'
      ? card.project.title
      : m.home_projects_placeholder_title(
          { number: String(card.position).padStart(2, '0') },
          { locale },
        )
  const summary =
    card.kind === 'published'
      ? card.project.summary
      : m.home_projects_placeholder_summary({}, { locale })
  const websiteLabel = m.home_project_action_website({}, { locale })
  const githubLabel = m.home_project_action_github({}, { locale })
  const unavailableLabel = (action: string) =>
    m.home_project_action_unavailable({ action, project: title }, { locale })
  const cardContent = (
    <>
      <div
        data-testid="home-project-visual"
        className="relative aspect-[16/10] w-full overflow-hidden"
      >
        <img
          className="block h-full w-full object-cover object-center"
          src={imageSource}
          alt={usePublishedCover && card.kind === 'published' ? card.project.coverAlt : ''}
          aria-hidden={usePublishedCover ? undefined : true}
          data-image-source={usePublishedCover ? 'published-cover' : 'fallback'}
          data-image-position={card.position}
          width={usePublishedCover ? (coverWidth ?? undefined) : undefined}
          height={usePublishedCover ? (coverHeight ?? undefined) : undefined}
          loading="lazy"
          onError={() => {
            if (usePublishedCover && coverMediaId) setFailedCoverMediaId(coverMediaId)
          }}
        />
      </div>
      <div
        data-testid="home-project-caption"
        className="grid min-w-0 gap-2 px-4 pt-3 max-[760px]:px-3"
      >
        <h3 className="m-0 text-type-home-project-card font-semibold leading-editorial-role tracking-editorial-tight text-editorial-ink max-[760px]:text-xl">
          {title}
        </h3>
        {summary && (
          <p className="m-0 text-base leading-editorial-body-compact text-editorial-muted">
            {summary}
          </p>
        )}
      </div>
    </>
  )

  return (
    <article
      data-testid="home-project-card"
      data-project-kind={card.kind}
      className="grid min-w-0 content-start gap-0"
    >
      {card.kind === 'published' ? (
        <a
          data-testid="home-project-link"
          className="block min-w-0 text-inherit no-underline hover:text-editorial-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-editorial-accent"
          href={`/${locale}/projects/${card.project.slug}`}
        >
          {cardContent}
        </a>
      ) : (
        cardContent
      )}
      <div
        data-testid="home-project-actions"
        className="flex flex-wrap justify-end gap-2 border-b border-editorial-rule px-4 pb-3 pt-3 max-[760px]:px-3"
      >
        <button
          type="button"
          disabled
          aria-label={unavailableLabel(websiteLabel)}
          className="min-h-8 rounded border border-editorial-rule bg-transparent px-2.5 text-xs font-medium text-editorial-muted disabled:cursor-not-allowed disabled:opacity-60"
        >
          {websiteLabel}
        </button>
        <button
          type="button"
          disabled
          aria-label={unavailableLabel(githubLabel)}
          className="min-h-8 rounded border border-editorial-rule bg-transparent px-2.5 text-xs font-medium text-editorial-muted disabled:cursor-not-allowed disabled:opacity-60"
        >
          {githubLabel}
        </button>
      </div>
    </article>
  )
}

const ProjectSection = ({
  cards,
  locale,
}: {
  cards: HomeProjectCard[] | null
  locale: ProfileLocale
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
          {m.home_projects_description({}, { locale })}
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

export const PublicHome = ({
  profile,
  projects,
  locale,
  mediaReferences = {},
  isPreview = false,
}: {
  profile: ProfileContent | null
  projects: HomeProject[] | null
  locale: ProfileLocale
  mediaReferences?: Partial<ProfileMediaReferences>
  isPreview?: boolean
}) => {
  const cvMediaId = mediaReferences.cvMediaId ?? null
  const projectCards = buildHomeProjectCards(projects)
  const homeTitle = profile?.homeDisplayTitle[locale].trim() || profile?.name.trim() || 'ANDRI'
  const mediaUrl = (mediaId: string) =>
    `${isPreview ? '/api/admin/media/' : '/api/media/'}${encodeURIComponent(mediaId)}`
  const [homeImagesAvailable, setHomeImagesAvailable] = useState({ first: true, second: true })
  useEffect(
    () => setHomeImagesAvailable({ first: true, second: true }),
    [mediaReferences.homeImageOneMediaId, mediaReferences.homeImageTwoMediaId],
  )
  return (
    <div
      className={isPreview ? 'profile-preview-region' : undefined}
      lang={isPreview ? locale : undefined}
    >
      <a className={`skip-link ${skipLinkClass}`} href="#main-content">
        {m.skip_to_content({}, { locale })}
      </a>
      <div className="editorial-shell mx-auto w-full max-w-[1512px] px-[clamp(1.25rem,5.1vw,5rem)] max-[420px]:px-4">
        <PublicNavigation
          locale={locale}
          activePage="home"
          profile={profile}
          mediaReferences={mediaReferences}
          isPreview={isPreview}
        />
        <main id="main-content">
          <section
            className="editorial-hero pt-[clamp(1.75rem,3.5vw,3rem)] pb-[clamp(1.5rem,3vw,2.25rem)]"
            aria-labelledby="home-title"
          >
            <div className="editorial-hero-display grid grid-cols-[minmax(0,1fr)_minmax(10rem,0.65fr)] items-center gap-[clamp(1rem,5vw,5rem)] max-[900px]:grid-cols-1 max-[900px]:gap-5">
              <PublicIdentityMap
                profile={profile}
                locale={locale}
                className="col-start-2 row-start-1 grid content-center justify-items-center gap-[clamp(1rem,3vw,2.5rem)] max-[900px]:col-start-1 max-[900px]:row-start-1"
              />
              <div className="col-start-1 row-start-1 max-[900px]:col-start-1 max-[900px]:row-start-2">
                <h1
                  id="home-title"
                  className="mt-0 mb-editorial-home-heading-gap max-w-[15ch] text-type-home-hero font-editorial-heavy leading-editorial-hero tracking-editorial-hero break-words uppercase max-[760px]:mb-editorial-home-heading-gap-mobile max-[760px]:max-w-[8ch] max-[760px]:text-type-home-hero-tablet max-[760px]:leading-editorial-home-hero-mobile max-[420px]:text-type-home-hero-mobile"
                >
                  {homeTitle}
                </h1>
                <div className="editorial-hero-bottom flex items-end justify-between gap-8 max-[760px]:items-start max-[760px]:flex-col max-[760px]:gap-5">
                  <div>
                    {profile?.headline[locale] && (
                      <p className="editorial-role m-0 mb-[0.7rem] text-type-home-role font-bold tracking-editorial-heading">
                        {profile.headline[locale]}
                      </p>
                    )}
                    {profile?.intro[locale] && (
                      <p className="editorial-intro mt-editorial-home-copy-gap mb-0 max-w-[34ch] text-type-home-intro font-editorial-medium leading-editorial-intro tracking-editorial-tight text-editorial-ink max-[420px]:text-type-home-intro-mobile">
                        {profile.intro[locale]}
                      </p>
                    )}
                    {!profile?.headline[locale] && !profile?.intro[locale] && (
                      <p className="editorial-intro mt-editorial-home-copy-gap mb-0 max-w-[34ch] text-type-home-intro font-editorial-medium leading-editorial-intro tracking-editorial-tight text-editorial-ink max-[420px]:text-type-home-intro-mobile">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod
                        tempor incididunt ut labore et dolore magna aliqua.
                      </p>
                    )}
                    {profile && (
                      <>
                        <p className="editorial-current-role mt-editorial-home-copy-gap mb-0 max-w-[57ch] text-type-editorial-current-role leading-editorial-body text-editorial-copy-soft">
                          {m.current_role_label({}, { locale })}: {profile.role[locale]}
                        </p>
                        <p className="editorial-current-role mt-editorial-home-copy-gap mb-0 max-w-[57ch] text-type-editorial-current-role leading-editorial-body text-editorial-copy-soft">
                          {m.work_employment_period(
                            { employer: profile.employer, period: profile.companyPeriod[locale] },
                            { locale },
                          )}
                        </p>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="editorial-home-images mt-[clamp(1.75rem,3.5vw,2.75rem)] grid grid-cols-12 gap-4 max-[760px]:grid-cols-1 max-[760px]:gap-3">
              {mediaReferences.homeImageOneMediaId && homeImagesAvailable.first ? (
                <img
                  src={mediaUrl(mediaReferences.homeImageOneMediaId)}
                  alt={profile?.homeImageOneAlt[locale] ?? ''}
                  className="col-span-4 h-editorial-home-image max-h-[38rem] w-full rounded-none object-cover object-center max-[760px]:col-span-1 max-[760px]:h-auto max-[760px]:aspect-[4/3]"
                  loading="lazy"
                  onError={() =>
                    setHomeImagesAvailable((current) => ({ ...current, first: false }))
                  }
                />
              ) : (
                <img
                  src="/dummy-image-grid-4.webp"
                  alt=""
                  aria-hidden="true"
                  className="col-span-4 h-editorial-home-image max-h-[38rem] w-full rounded-none object-cover object-center max-[760px]:col-span-1 max-[760px]:h-auto max-[760px]:aspect-[4/3]"
                  loading="lazy"
                />
              )}
              {mediaReferences.homeImageTwoMediaId && homeImagesAvailable.second ? (
                <img
                  src={mediaUrl(mediaReferences.homeImageTwoMediaId)}
                  alt={profile?.homeImageTwoAlt[locale] ?? ''}
                  className="col-span-8 h-editorial-home-image max-h-[38rem] w-full rounded-none object-cover object-center max-[760px]:col-span-1 max-[760px]:h-auto max-[760px]:aspect-[4/3]"
                  loading="lazy"
                  onError={() =>
                    setHomeImagesAvailable((current) => ({ ...current, second: false }))
                  }
                />
              ) : (
                <img
                  src="/dummy-image-grid-8.webp"
                  alt=""
                  aria-hidden="true"
                  className="col-span-8 h-editorial-home-image max-h-[38rem] w-full rounded-none object-cover object-center max-[760px]:col-span-1 max-[760px]:h-auto max-[760px]:aspect-[4/3]"
                  loading="lazy"
                />
              )}
            </div>
          </section>
          <section
            className="editorial-about flex items-start justify-between gap-[clamp(2.5rem,6vw,7rem)] py-[clamp(2rem,4vw,3.5rem)] max-[760px]:flex-col max-[760px]:gap-6"
            id="about"
            aria-labelledby="about-title"
          >
            <div className="grid shrink-0 gap-2">
              <span className="editorial-section-label text-type-editorial-label tabular-nums text-editorial-accent">
                01
              </span>
              <h2
                id="about-title"
                className="m-0 max-w-[8ch] text-left text-type-about-heading font-editorial-heavy leading-editorial-display tracking-editorial-about uppercase"
              >
                {m.about_heading({}, { locale })}
              </h2>
            </div>
            <div className="editorial-about-copy ml-auto grid w-full max-w-[40rem] gap-4 text-left max-[760px]:ml-0 max-[760px]:max-w-none">
              {profile ? (
                <>
                  <p className="editorial-lead m-0 mb-6 max-w-[38ch] text-type-about-lead font-editorial-medium leading-editorial-lead tracking-editorial-lead text-editorial-ink">
                    {profile.contribution[locale]}
                  </p>
                  <p className="m-0 max-w-[60ch] text-type-editorial-body leading-editorial-body text-editorial-body">
                    {m.current_role_label({}, { locale })}: {profile.role[locale]}
                  </p>
                  <p className="m-0 max-w-[60ch] text-type-editorial-body leading-editorial-body text-editorial-body">
                    {m.work_employment_period(
                      { employer: profile.employer, period: profile.companyPeriod[locale] },
                      { locale },
                    )}
                  </p>
                  {profile.intro[locale] && (
                    <p className="m-0 max-w-[60ch] text-type-editorial-body leading-editorial-body text-editorial-body">
                      {profile.intro[locale]}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="editorial-lead m-0 mb-6 max-w-[38ch] text-type-about-lead font-editorial-medium leading-editorial-lead tracking-editorial-lead text-editorial-ink">
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
                    incididunt ut labore et dolore magna aliqua.
                  </p>
                  <p className="m-0 max-w-[60ch] text-type-editorial-body leading-editorial-body text-editorial-body">
                    Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut
                    aliquip ex ea commodo consequat.
                  </p>
                  <p className="m-0 max-w-[60ch] text-type-editorial-body leading-editorial-body text-editorial-body">
                    Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu
                    fugiat nulla pariatur.
                  </p>
                  <p className="m-0">
                    Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia
                    deserunt mollit anim id est laborum.
                  </p>
                </>
              )}
            </div>
          </section>
          {!isPreview && <ProjectSection cards={projectCards} locale={locale} />}
          <TechStackSection locale={locale} />
          <ProfileContact
            profile={profile}
            locale={locale}
            cvMediaId={cvMediaId}
            isPreview={isPreview}
          />
        </main>
        <footer className="editorial-footer flex min-h-20 items-center justify-between text-type-editorial-label text-editorial-body">
          <span>{profile?.name}</span>
          <a
            className="inline-flex min-h-11 min-w-11 items-center justify-center text-[1.2rem] text-inherit no-underline"
            href="#main-content"
            aria-label={m.back_to_top({}, { locale })}
          >
            ↑
          </a>
        </footer>
      </div>
    </div>
  )
}
