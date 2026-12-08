import { useEffect, useState } from 'react'
import { NoImagePlaceholder } from '../../../components/no-image-placeholder'
import { skipLinkClass } from '../../../lib/editorial-classes'
import { m } from '../../../paraglide/messages.js'
import { buildHomeProjectCards } from '../../projects/home-projects'
import type { HomeProject } from '../../projects/home-projects'
import { ProjectSection } from '../../projects/components/home-projects-section'

import type { ProfileContent, ProfileLocale, ProfileMediaReferences } from '../schemas'
import { PublicFooter } from './public-footer'
import { PublicIdentityMap } from './public-identity-map'
import { PublicNavigation } from './public-navigation'
import { ExperienceSection } from './public-experience-section'
import { ProfileContact } from './public-profile-contact'
import { TechStackSection } from './public-tech-stack-section'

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
  const homeTitle = profile?.homeDisplayTitle[locale].trim() || m.lorem_short({}, { locale })
  const headline = profile?.headline[locale].trim() || m.lorem_short({}, { locale })
  const intro = profile?.intro[locale].trim() || m.lorem_long({}, { locale })
  const role = profile?.role[locale].trim() || m.lorem_short({}, { locale })
  const employer = profile?.employer.trim() || m.lorem_short({}, { locale })
  const companyPeriod = profile?.companyPeriod[locale].trim() || m.lorem_short({}, { locale })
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
                mapMediaId={mediaReferences.homeMapMediaId}
                isPreview={isPreview}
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
                    <p className="editorial-role m-0 mb-[0.7rem] text-type-home-role font-bold tracking-editorial-heading">
                      {headline}
                    </p>
                    <p className="editorial-intro mt-editorial-home-copy-gap mb-0 max-w-[34ch] text-type-home-intro font-editorial-medium leading-editorial-intro tracking-editorial-tight text-editorial-ink max-[420px]:text-type-home-intro-mobile">
                      {intro}
                    </p>
                    <p className="editorial-current-role mt-editorial-home-copy-gap mb-0 max-w-[57ch] text-type-editorial-current-role leading-editorial-body text-editorial-copy-soft">
                      {m.current_role_label({}, { locale })}: {role}
                    </p>
                    <p className="editorial-current-role mt-editorial-home-copy-gap mb-0 max-w-[57ch] text-type-editorial-current-role leading-editorial-body text-editorial-copy-soft">
                      {m.work_employment_period({ employer, period: companyPeriod }, { locale })}
                    </p>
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
                <NoImagePlaceholder
                  locale={locale}
                  className="col-span-4 h-editorial-home-image max-h-[38rem] w-full max-[760px]:col-span-1 max-[760px]:h-auto max-[760px]:aspect-[4/3]"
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
                <NoImagePlaceholder
                  locale={locale}
                  className="col-span-8 h-editorial-home-image max-h-[38rem] w-full max-[760px]:col-span-1 max-[760px]:h-auto max-[760px]:aspect-[4/3]"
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
                className="m-0 max-w-[9ch] text-balance text-left text-type-about-heading font-editorial-heavy leading-editorial-display tracking-editorial-about uppercase"
              >
                {m.about_heading({}, { locale })}
              </h2>
            </div>
            <div className="editorial-about-copy ml-auto grid w-full max-w-[40rem] gap-4 text-left max-[760px]:ml-0 max-[760px]:max-w-none">
              <p className="editorial-lead m-0 mb-6 max-w-[38ch] text-type-about-lead font-editorial-medium leading-editorial-lead tracking-editorial-lead text-editorial-ink">
                {profile?.contribution[locale].trim() || m.lorem_long({}, { locale })}
              </p>
              <p className="m-0 max-w-[60ch] text-type-editorial-body leading-editorial-body text-editorial-body">
                {m.current_role_label({}, { locale })}: {role}
              </p>
              <p className="m-0 max-w-[60ch] text-type-editorial-body leading-editorial-body text-editorial-body">
                {m.work_employment_period({ employer, period: companyPeriod }, { locale })}
              </p>
              <p className="m-0 max-w-[60ch] text-type-editorial-body leading-editorial-body text-editorial-body">
                {intro}
              </p>
            </div>
          </section>
          {!isPreview && (
            <ProjectSection
              cards={projectCards}
              locale={locale}
              description={
                profile?.projectsDescription[locale].trim() || m.lorem_long({}, { locale })
              }
            />
          )}
          <TechStackSection locale={locale} rows={profile?.techStack ?? []} />
          <ExperienceSection locale={locale} entries={profile?.experience ?? []} />
          <ProfileContact
            profile={profile}
            locale={locale}
            cvMediaId={cvMediaId}
            isPreview={isPreview}
          />
        </main>
        <PublicFooter
          profile={profile}
          locale={locale}
          mediaReferences={mediaReferences}
          isPreview={isPreview}
        />
      </div>
    </div>
  )
}
