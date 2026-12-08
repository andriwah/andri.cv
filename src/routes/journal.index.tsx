import { createFileRoute } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { setResponseStatus } from '@tanstack/react-start/server'

import { PublicFooter } from '../modules/profile/components/public-footer'
import { PublicNavigation } from '../modules/profile/components/public-navigation'
import { readPublishedProfileState } from '../modules/profile/server/profile.server'
import { readPublicDataSafely } from '../modules/projects/server/projects.server'
import { createNoIndexHead } from '../modules/seo/seo'
import { readSeoConfig } from '../modules/seo/seo-config.server'
import { m } from '../paraglide/messages.js'
import { getLocale } from '../paraglide/runtime'
import { publicCtaLinkClass, sectionKickerClass, skipLinkClass } from '../lib/editorial-classes'

const loadJournalIndex = createServerFn({ method: 'GET' }).handler(async () => {
  const locale = getLocale()
  const [profileResult, seo] = await Promise.all([
    readPublicDataSafely(readPublishedProfileState),
    Promise.resolve(readSeoConfig()),
  ])
  if (profileResult.status === 'unavailable') setResponseStatus(503)
  return {
    locale,
    seo,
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
  }
})

const JournalIndexPage = () => {
  const data = Route.useLoaderData()
  return (
    <div className="editorial-shell mx-auto w-full max-w-[1512px] px-[clamp(1.25rem,5.1vw,5rem)] max-[420px]:px-4">
      <a className={`skip-link ${skipLinkClass}`} href="#main-content">
        {m.skip_to_content({}, { locale: data.locale })}
      </a>
      <PublicNavigation
        locale={data.locale}
        activePage="journal"
        profile={data.profile}
        mediaReferences={data.mediaReferences}
      />
      <main id="main-content" className="journal-index pb-24 pt-[clamp(4rem,10vw,8rem)]">
        <div className={`section-kicker mb-4 mt-0 flex justify-between ${sectionKickerClass}`}>
          <span data-testid="journal-kicker">{m.journal_kicker({}, { locale: data.locale })}</span>
          <span data-testid="journal-count" className="tabular-nums">
            00
          </span>
        </div>
        <h1 className="mt-0 mb-8 max-w-[12ch] text-type-project-index font-editorial-heavy leading-editorial-section tracking-editorial-display uppercase max-[720px]:text-type-project-index-mobile">
          {m.journal_nav({}, { locale: data.locale })}
        </h1>
        <section
          className="journal-empty border-y border-editorial-rule py-[clamp(3rem,6vw,5rem)]"
          aria-labelledby="journal-empty-heading"
        >
          <h2
            id="journal-empty-heading"
            className="m-0 text-type-section-heading font-editorial-heavy leading-editorial-section tracking-editorial-about uppercase"
          >
            {m.journal_empty_heading({}, { locale: data.locale })}
          </h2>
          <p className="mt-4 mb-0 max-w-[52ch] text-type-editorial-body leading-editorial-body text-editorial-body">
            {m.journal_empty_description({}, { locale: data.locale })}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a className={publicCtaLinkClass} href={`/${data.locale}`}>
              {m.journal_home_link({}, { locale: data.locale })}
              <span aria-hidden="true">↗</span>
            </a>
            <a className={publicCtaLinkClass} href={`/${data.locale}/projects`}>
              {m.journal_projects_link({}, { locale: data.locale })}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </section>
      </main>
      <PublicFooter
        profile={data.profile}
        locale={data.locale}
        mediaReferences={data.mediaReferences}
      />
    </div>
  )
}

export const Route = createFileRoute('/journal/')({
  loader: () => loadJournalIndex(),
  component: JournalIndexPage,
  head: ({ loaderData }) => createNoIndexHead(m.journal_nav({}, { locale: loaderData?.locale })),
})
