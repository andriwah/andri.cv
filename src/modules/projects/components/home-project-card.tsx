import { useState } from 'react'

import { m } from '../../../paraglide/messages.js'
import type { ProfileLocale } from '../../profile/schemas'
import type { HomeProjectCard } from '../home-projects'

export const HomeProjectCardView = ({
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
