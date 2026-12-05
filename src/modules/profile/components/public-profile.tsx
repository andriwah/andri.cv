import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { m } from '../../../paraglide/messages.js'
import { selectHomeProjects } from '../../projects/home-projects'
import type { HomeProject } from '../../projects/home-projects'

import type { ProfileContent, ProfileLocale, ProfileMediaReferences } from '../schemas'
import { PublicIdentityMap } from './public-identity-map'
import { PublicNavigation } from './public-navigation'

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
      className="editorial-contact grid grid-cols-[minmax(10rem,0.8fr)_minmax(0,1.2fr)] gap-12 border-b border-editorial-rule py-[clamp(4rem,8vw,7.5rem)] max-[760px]:grid-cols-1 max-[760px]:gap-8"
      id="contact"
      aria-labelledby="contact-title"
    >
      <div className="editorial-section-label mb-0 flex items-start justify-between gap-4">
        <span>04</span>
        <p>{m.contact_heading({}, { locale })}</p>
      </div>
      <h2 id="contact-title" className="col-start-2 max-[760px]:col-start-1">
        {m.contact_heading({}, { locale })}
      </h2>
      <div className="editorial-contact-links col-start-2 mt-8 grid grid-cols-2 gap-x-8 gap-y-0 max-[760px]:col-start-1 max-[760px]:mt-0 max-[760px]:grid-cols-1">
        {profile.contact.email && (
          <a
            className="flex min-h-16 items-center justify-between border-b border-editorial-rule font-semibold no-underline"
            href={`mailto:${profile.contact.email}`}
          >
            {m.send_email({}, { locale })} <span aria-hidden="true">↗</span>
          </a>
        )}
        {profile.contact.linkedin && (
          <a
            className="flex min-h-16 items-center justify-between border-b border-editorial-rule font-semibold no-underline"
            href={profile.contact.linkedin}
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        )}
        {profile.contact.github && (
          <a
            className="flex min-h-16 items-center justify-between border-b border-editorial-rule font-semibold no-underline"
            href={profile.contact.github}
            target="_blank"
            rel="noreferrer"
          >
            GitHub <span aria-hidden="true">↗</span>
          </a>
        )}
        {cvMediaId && (
          <a
            className="flex min-h-16 items-center justify-between border-b border-editorial-rule font-semibold no-underline"
            href={isPreview ? `/api/admin/media/${cvMediaId}` : `/api/media/${cvMediaId}`}
          >
            {m.media_download_file()} <span aria-hidden="true">↓</span>
          </a>
        )}
      </div>
    </section>
  )
}

const ProjectSection = ({
  projects,
  locale,
}: {
  projects: HomeProject[] | null
  locale: ProfileLocale
}) => {
  return (
    <section
      className="editorial-work border-b border-editorial-rule py-[clamp(4rem,8vw,7.5rem)]"
      id="work"
      aria-labelledby="work-title"
    >
      <div className="editorial-section-label mb-[clamp(2.5rem,5vw,5rem)] flex items-center justify-between gap-4">
        <span>01</span>
        <p>{m.selected_work({}, { locale })}</p>
      </div>
      <div className="editorial-section-heading mb-10 flex items-end justify-between gap-8 max-[760px]:items-start max-[760px]:flex-col max-[760px]:gap-4">
        <h2 id="work-title">{m.selected_work({}, { locale })}</h2>
        <a href={`/${locale}/projects`}>
          {m.view_projects({}, { locale })} <span aria-hidden="true">↗</span>
        </a>
      </div>
      {projects === null ? (
        <p role="alert">{m.projects_unavailable({}, { locale })}</p>
      ) : projects.length === 0 ? (
        <p className="editorial-empty m-0 border-t border-editorial-rule pt-8 text-editorial-body">
          {m.projects_empty({}, { locale })}
        </p>
      ) : (
        <div className="editorial-project-grid border-t border-editorial-rule">
          {projects.map((project, index) => (
            <Link
              key={project.id}
              className="editorial-project grid grid-cols-[4rem_minmax(0,1fr)_auto] items-start gap-[clamp(1rem,3vw,3rem)] border-b border-editorial-rule py-6 text-inherit no-underline hover:bg-editorial-hover max-[760px]:grid-cols-[2rem_minmax(0,1fr)_auto] max-[760px]:gap-3"
              to="/projects/$slug"
              params={{ slug: project.slug }}
            >
              <span className="editorial-project-number">{String(index + 1).padStart(2, '0')}</span>
              <span className="editorial-project-copy grid gap-2">
                {project.coverMediaId && project.coverWidth && project.coverHeight && (
                  <img
                    className="mb-3 aspect-[16/9] h-auto max-h-[22rem] w-full rounded-sm object-cover"
                    src={`/api/media/${project.coverMediaId}`}
                    width={project.coverWidth}
                    height={project.coverHeight}
                    alt={project.coverAlt}
                    loading="lazy"
                  />
                )}
                <strong>{project.title}</strong>
                <span>{project.summary}</span>
              </span>
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}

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
  const selectedProjects = selectHomeProjects(projects)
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
      <a className="skip-link" href="#main-content">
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
            className="editorial-hero border-b border-editorial-rule pt-[clamp(1.75rem,3.5vw,3rem)] pb-[clamp(2.5rem,5vw,4rem)]"
            aria-labelledby="home-title"
          >
            <div className="editorial-hero-display grid grid-cols-[minmax(0,1fr)_minmax(10rem,0.55fr)] items-center gap-[clamp(1rem,5vw,5rem)] max-[900px]:grid-cols-1 max-[900px]:gap-5">
              <PublicIdentityMap
                profile={profile}
                locale={locale}
                className="col-start-2 row-start-1 grid content-center justify-items-center gap-[clamp(1rem,3vw,2.5rem)] max-[900px]:col-start-1 max-[900px]:row-start-1"
              />
              <div className="col-start-1 row-start-1 max-[900px]:col-start-1 max-[900px]:row-start-2">
                <h1 id="home-title">{homeTitle}</h1>
                <div className="editorial-hero-bottom flex items-end justify-between gap-8 max-[760px]:items-start max-[760px]:flex-col max-[760px]:gap-5">
                  <div>
                    {profile?.headline[locale] && (
                      <p className="editorial-role">{profile.headline[locale]}</p>
                    )}
                    {profile?.intro[locale] && (
                      <p className="editorial-intro">{profile.intro[locale]}</p>
                    )}
                    {!profile?.headline[locale] && !profile?.intro[locale] && (
                      <p className="editorial-intro">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod
                        tempor incididunt ut labore et dolore magna aliqua.
                      </p>
                    )}
                    {profile && (
                      <>
                        <p className="editorial-current-role">
                          {m.current_role_label({}, { locale })}: {profile.role[locale]}
                        </p>
                        <p className="editorial-current-role">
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
            <div className="editorial-home-images mt-[clamp(1.75rem,3.5vw,2.75rem)] grid grid-cols-12 gap-0 max-[760px]:grid-cols-1 max-[760px]:gap-3">
              {mediaReferences.homeImageOneMediaId && homeImagesAvailable.first ? (
                <img
                  src={mediaUrl(mediaReferences.homeImageOneMediaId)}
                  alt={profile?.homeImageOneAlt[locale] ?? ''}
                  className="col-span-4 h-[clamp(18rem,32vw,34rem)] w-full rounded-none object-cover max-[760px]:col-span-1 max-[760px]:h-auto max-[760px]:aspect-[4/3]"
                  loading="lazy"
                  onError={() =>
                    setHomeImagesAvailable((current) => ({ ...current, first: false }))
                  }
                />
              ) : (
                <div className="col-span-4 flex h-[clamp(18rem,32vw,34rem)] w-full items-center justify-center rounded-none border border-editorial-rule bg-editorial-paper-raised text-sm font-medium text-editorial-muted max-[760px]:col-span-1 max-[760px]:h-auto max-[760px]:aspect-[4/3]">
                  No image
                </div>
              )}
              {mediaReferences.homeImageTwoMediaId && homeImagesAvailable.second ? (
                <img
                  src={mediaUrl(mediaReferences.homeImageTwoMediaId)}
                  alt={profile?.homeImageTwoAlt[locale] ?? ''}
                  className="col-span-8 h-[clamp(18rem,32vw,34rem)] w-full rounded-none object-cover max-[760px]:col-span-1 max-[760px]:h-auto max-[760px]:aspect-[4/3]"
                  loading="lazy"
                  onError={() =>
                    setHomeImagesAvailable((current) => ({ ...current, second: false }))
                  }
                />
              ) : (
                <div className="col-span-8 flex h-[clamp(18rem,32vw,34rem)] w-full items-center justify-center rounded-none border border-l-0 border-editorial-rule bg-editorial-paper-raised text-sm font-medium text-editorial-muted max-[760px]:col-span-1 max-[760px]:h-auto max-[760px]:aspect-[4/3] max-[760px]:border-l">
                  No image
                </div>
              )}
            </div>
          </section>
          {!isPreview && <ProjectSection projects={selectedProjects} locale={locale} />}
          <section
            className="editorial-about grid grid-cols-[minmax(10rem,0.8fr)_minmax(0,1.2fr)] gap-12 border-b border-editorial-rule py-[clamp(4rem,8vw,7.5rem)] max-[760px]:grid-cols-1 max-[760px]:gap-8"
            id="about"
            aria-labelledby="about-title"
          >
            <div className="editorial-section-label mb-0 flex items-start justify-between gap-4">
              <span>02</span>
              <p>{m.about_heading({}, { locale })}</p>
            </div>
            <div className="editorial-about-copy">
              <h2 id="about-title">{m.about_heading({}, { locale })}</h2>
              {profile ? (
                <>
                  <p className="editorial-lead">{profile.contribution[locale]}</p>
                  <p>
                    {m.current_role_label({}, { locale })}: {profile.role[locale]}
                  </p>
                  <p>
                    {m.work_employment_period(
                      { employer: profile.employer, period: profile.companyPeriod[locale] },
                      { locale },
                    )}
                  </p>
                  <Link to="/about">
                    {m.about_nav({}, { locale })} <span aria-hidden="true">↗</span>
                  </Link>
                </>
              ) : (
                <p className="editorial-empty m-0 border-t border-editorial-rule pt-8 text-editorial-body">
                  {m.profile_unpublished({}, { locale })}
                </p>
              )}
            </div>
          </section>
          {profile && (
            <section
              className="editorial-facts grid grid-cols-[minmax(10rem,0.8fr)_minmax(0,1.2fr)] gap-12 border-b border-editorial-rule py-[clamp(4rem,8vw,7.5rem)] max-[760px]:grid-cols-1 max-[760px]:gap-8"
              aria-label={m.education_heading({}, { locale })}
            >
              <div className="editorial-section-label mb-0 flex items-start justify-between gap-4">
                <span>03</span>
                <p>
                  {m.education_heading({}, { locale })} &amp;{' '}
                  {m.current_stack_heading({}, { locale })}
                </p>
              </div>
              <div className="editorial-facts-content grid grid-cols-2 gap-12 max-[420px]:grid-cols-1">
                <div>
                  <h2>{m.education_heading({}, { locale })}</h2>
                  {profile.education
                    .filter(
                      (item) => item.institution || item.program[locale] || item.period[locale],
                    )
                    .map((item) => (
                      <p key={item.institution}>
                        <strong>{item.institution}</strong>
                        <span>
                          {item.program[locale]}
                          {item.program[locale] && item.period[locale] ? ' · ' : ''}
                          {item.period[locale]}
                        </span>
                      </p>
                    ))}
                </div>
                <div>
                  <h2>{m.current_stack_heading({}, { locale })}</h2>
                  <p className="editorial-stack-since">
                    {m.full_stack_work_since({ date: profile.fullStackSince }, { locale })}
                  </p>
                  <ul className="m-0 flex list-none flex-wrap gap-[0.55rem] p-0">
                    {profile.stack.map((item) => (
                      <li
                        className="border border-editorial-rule px-3 py-2.5 text-[0.86rem]"
                        key={item}
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}
          <ProfileContact
            profile={profile}
            locale={locale}
            cvMediaId={cvMediaId}
            isPreview={isPreview}
          />
        </main>
        <footer className="editorial-footer flex min-h-20 items-center justify-between">
          <span>{profile?.name}</span>
          <a
            className="inline-flex min-h-11 min-w-11 items-center justify-center"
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

export const PublicAbout = ({
  profile,
  locale,
  mediaReferences = {},
  isPreview = false,
}: {
  profile: ProfileContent | null
  locale: ProfileLocale
  mediaReferences?: Partial<ProfileMediaReferences>
  isPreview?: boolean
}) => {
  const cvMediaId = mediaReferences.cvMediaId ?? null
  return (
    <div
      className={isPreview ? 'profile-preview-region' : undefined}
      lang={isPreview ? locale : undefined}
    >
      <a className="skip-link" href="#main-content">
        {m.skip_to_content({}, { locale })}
      </a>
      <div className="editorial-shell mx-auto w-full max-w-[1512px] px-[clamp(1.25rem,5.1vw,5rem)] max-[420px]:px-4">
        <PublicNavigation
          locale={locale}
          activePage="about"
          profile={profile}
          mediaReferences={mediaReferences}
          isPreview={isPreview}
          showLanguageSwitch={!isPreview}
        />
        <main
          id="main-content"
          className="editorial-about-page mx-auto min-h-[70vh] max-w-[920px] py-[clamp(4rem,9vw,8rem)]"
        >
          <div className="editorial-section-label mb-[clamp(2.5rem,5vw,5rem)] flex max-w-[760px] items-center justify-between gap-4">
            <span>02</span>
            <p>{m.about_heading({}, { locale })}</p>
          </div>
          <h1>{m.about_heading({}, { locale })}</h1>
          {profile ? (
            <>
              <p className="editorial-about-lead">{profile.intro[locale]}</p>
              <section>
                <h2>{m.experience_heading({}, { locale })}</h2>
                <h3>
                  {m.current_role_label({}, { locale })}: {profile.role[locale]}
                </h3>
                <p>
                  {m.work_employment_period(
                    { employer: profile.employer, period: profile.companyPeriod[locale] },
                    { locale },
                  )}
                </p>
                <p>{profile.contribution[locale]}</p>
              </section>
              <section>
                <h2>{m.education_heading({}, { locale })}</h2>
                {profile.education
                  .filter((item) => item.institution || item.program[locale] || item.period[locale])
                  .map((item) => (
                    <p key={item.institution}>
                      <strong>{item.program[locale]}</strong>
                      <br />
                      {item.institution}
                      {item.institution && item.period[locale] ? ' · ' : ''}
                      {item.period[locale]}
                    </p>
                  ))}
              </section>
              <section>
                <h2>{m.current_stack_heading({}, { locale })}</h2>
                <p className="editorial-stack-since">
                  {m.full_stack_work_since({ date: profile.fullStackSince }, { locale })}
                </p>
                <ul className="stack-list m-0 flex list-none flex-wrap gap-[0.55rem] p-0">
                  {profile.stack.map((item) => (
                    <li
                      className="border border-editorial-rule px-3 py-2.5 text-[0.86rem]"
                      key={item}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
              <ProfileContact
                profile={profile}
                locale={locale}
                cvMediaId={cvMediaId}
                isPreview={isPreview}
              />
            </>
          ) : (
            <p className="editorial-empty m-0 border-t border-editorial-rule pt-8 text-editorial-body">
              {m.profile_unpublished({}, { locale })}
            </p>
          )}
        </main>
        <footer className="editorial-footer flex min-h-20 items-center justify-between">
          <span>{profile?.name}</span>
          <a
            className="inline-flex min-h-11 min-w-11 items-center justify-center"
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
