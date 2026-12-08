import { useState } from 'react'

import { NoImagePlaceholder } from '../../../components/no-image-placeholder'
import { m } from '../../../paraglide/messages.js'
import type { ProfileLocale } from '../../profile/schemas'
import type { HomeProjectCard } from '../home-projects'

const actionLinkClass =
  'inline-flex min-h-8 items-center rounded border border-editorial-rule px-2.5 text-xs font-medium text-editorial-ink no-underline hover:border-editorial-accent hover:text-editorial-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-editorial-accent'

export const HomeProjectCardView = ({
  card,
  locale,
  showPosition = false,
}: {
  card: HomeProjectCard
  locale: ProfileLocale
  showPosition?: boolean
}) => {
  const coverMediaId = card.kind === 'published' ? card.project.coverMediaId : null
  const coverWidth = card.kind === 'published' ? card.project.coverWidth : null
  const coverHeight = card.kind === 'published' ? card.project.coverHeight : null
  const hasPublishedCover = Boolean(coverMediaId && coverWidth && coverHeight)
  const [failedCoverMediaId, setFailedCoverMediaId] = useState<string | null>(null)
  const publishedCoverFailed = coverMediaId !== null && failedCoverMediaId === coverMediaId
  const usePublishedCover = hasPublishedCover && !publishedCoverFailed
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
  const websiteUrl = card.kind === 'published' ? (card.project.websiteUrl?.trim() ?? '') : ''
  const githubUrl = card.kind === 'published' ? (card.project.githubUrl?.trim() ?? '') : ''
  const showWebsite = card.kind === 'published' && card.project.showWebsite && websiteUrl.length > 0
  const showGithub = card.kind === 'published' && card.project.showGithub && githubUrl.length > 0
  const hasActions = showWebsite || showGithub
  const cardContent = (
    <>
      <div
        data-testid="home-project-visual"
        className="relative aspect-[16/10] w-full overflow-hidden"
      >
        {usePublishedCover ? (
          <img
            className="block h-full w-full object-cover object-center"
            src={`/api/media/${encodeURIComponent(coverMediaId ?? '')}`}
            alt={card.kind === 'published' ? card.project.coverAlt : ''}
            data-image-source="published-cover"
            data-image-position={card.position}
            width={coverWidth ?? undefined}
            height={coverHeight ?? undefined}
            loading="lazy"
            onError={() => {
              if (coverMediaId) setFailedCoverMediaId(coverMediaId)
            }}
          />
        ) : (
          <NoImagePlaceholder locale={locale} className="h-full w-full" />
        )}
      </div>
      <div
        data-testid="home-project-caption"
        className="grid min-w-0 gap-2 px-4 pt-3 max-[760px]:px-3"
      >
        {showPosition && (
          <span className="text-type-editorial-label tabular-nums text-editorial-accent">
            {String(card.position).padStart(2, '0')}
          </span>
        )}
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
      {hasActions && (
        <div
          data-testid="home-project-actions"
          className="flex flex-wrap justify-end gap-2 border-b border-editorial-rule px-4 pb-3 pt-3 max-[760px]:px-3"
        >
          {showWebsite && (
            <a
              data-testid="home-project-website"
              className={actionLinkClass}
              href={websiteUrl}
              target="_blank"
              rel="noreferrer"
            >
              {m.home_project_action_website({}, { locale })}
            </a>
          )}
          {showGithub && (
            <a
              data-testid="home-project-github"
              className={actionLinkClass}
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
            >
              {m.home_project_action_github({}, { locale })}
            </a>
          )}
        </div>
      )}
    </article>
  )
}
