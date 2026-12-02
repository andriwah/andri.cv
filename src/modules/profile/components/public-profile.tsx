import { Link } from '@tanstack/react-router'
import { m } from '../../../paraglide/messages.js'

import type { ProfileContent, ProfileLocale } from '../schemas'

type PublicProject = { id: string; title: string; summary: string; slug: string }

const hasPublicContact = (profile: ProfileContent | null) =>
  Boolean(profile?.contact.email || profile?.contact.linkedin || profile?.contact.github)

const PublicHeader = ({ locale, hasContact }: { locale: ProfileLocale; hasContact: boolean }) => {
  return (
    <header className="editorial-header">
      <Link to="/" className="editorial-wordmark">
        Andri Wahyudi <span>Software Engineer</span>
      </Link>
      <nav aria-label={m.main_navigation()}>
        <a href={`/${locale}`}>{m.home_nav()}</a>
        <a href={`/${locale}/projects`}>{m.projects_heading()}</a>
        <a href={`/${locale}/about`}>{m.about_nav()}</a>
        {hasContact && <a href="#contact">{m.contact_nav()}</a>}
        <span className="language-switch" aria-label={m.language_selection()}>
          <a
            aria-current={locale === 'id' ? 'page' : undefined}
            href={locale === 'id' ? '/id' : '/id'}
          >
            ID
          </a>
          <a
            aria-current={locale === 'en' ? 'page' : undefined}
            href={locale === 'en' ? '/en' : '/en'}
          >
            EN
          </a>
        </span>
      </nav>
    </header>
  )
}

const ProfileContact = ({ profile }: { profile: ProfileContent | null }) => {
  if (!profile || (!profile.contact.email && !profile.contact.linkedin && !profile.contact.github))
    return null
  return (
    <section className="editorial-contact" id="contact" aria-labelledby="contact-title">
      <div className="editorial-section-label">
        <span>04</span>
        <p>{m.contact_heading()}</p>
      </div>
      <h2 id="contact-title">{m.contact_heading()}</h2>
      <div className="editorial-contact-links">
        {profile.contact.email && (
          <a href={`mailto:${profile.contact.email}`}>
            {m.send_email()} <span aria-hidden="true">↗</span>
          </a>
        )}
        {profile.contact.linkedin && (
          <a href={profile.contact.linkedin} target="_blank" rel="noreferrer">
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        )}
        {profile.contact.github && (
          <a href={profile.contact.github} target="_blank" rel="noreferrer">
            GitHub <span aria-hidden="true">↗</span>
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
  projects: PublicProject[] | null
  locale: ProfileLocale
}) => {
  return (
    <section className="editorial-work" id="work" aria-labelledby="work-title">
      <div className="editorial-section-label">
        <span>01</span>
        <p>{m.selected_work()}</p>
      </div>
      <div className="editorial-section-heading">
        <h2 id="work-title">{m.selected_work()}</h2>
        <a href={`/${locale}/projects`}>
          {m.view_projects()} <span aria-hidden="true">↗</span>
        </a>
      </div>
      {projects === null ? (
        <p role="alert">{m.projects_unavailable()}</p>
      ) : projects.length === 0 ? (
        <p className="editorial-empty">{m.projects_empty()}</p>
      ) : (
        <div className="editorial-project-grid">
          {projects.map((project, index) => (
            <Link
              key={project.id}
              className="editorial-project"
              to="/projects/$slug"
              params={{ slug: project.slug }}
            >
              <span className="editorial-project-number">{String(index + 1).padStart(2, '0')}</span>
              <span className="editorial-project-copy">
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
}: {
  profile: ProfileContent | null
  projects: PublicProject[] | null
  locale: ProfileLocale
}) => {
  const showContact = hasPublicContact(profile)
  return (
    <>
      <a className="skip-link" href="#main-content">
        {m.skip_to_content()}
      </a>
      <div className="editorial-shell">
        <PublicHeader locale={locale} hasContact={showContact} />
        <main id="main-content">
          <section className="editorial-hero" aria-labelledby="home-title">
            <p className="editorial-eyebrow">{profile?.location || m.profile_location()}</p>
            <h1 id="home-title">{profile?.name || 'Andri Wahyudi'}</h1>
            <div className="editorial-hero-bottom">
              <div>
                <p className="editorial-role">
                  {profile?.headline[locale] || m.software_engineer()}
                </p>
                {profile?.intro[locale] && (
                  <p className="editorial-intro">{profile.intro[locale]}</p>
                )}
                {profile && (
                  <>
                    <p className="editorial-current-role">
                      {m.current_role_label()}: {profile.role[locale]}
                    </p>
                    <p className="editorial-current-role">
                      {m.work_employment_period({
                        employer: profile.employer,
                        period: profile.companyPeriod[locale],
                      })}
                    </p>
                  </>
                )}
              </div>
              <a className="editorial-arrow-link" href="#work">
                {m.view_projects()} <span aria-hidden="true">↘</span>
              </a>
            </div>
          </section>
          <ProjectSection projects={projects} locale={locale} />
          <section className="editorial-about" id="about" aria-labelledby="about-title">
            <div className="editorial-section-label">
              <span>02</span>
              <p>{m.about_heading()}</p>
            </div>
            <div className="editorial-about-copy">
              <h2 id="about-title">{m.about_heading()}</h2>
              {profile ? (
                <>
                  <p className="editorial-lead">{profile.contribution[locale]}</p>
                  <p>
                    {m.current_role_label()}: {profile.role[locale]}
                  </p>
                  <p>
                    {m.work_employment_period({
                      employer: profile.employer,
                      period: profile.companyPeriod[locale],
                    })}
                  </p>
                  <Link to="/about">
                    {m.about_nav()} <span aria-hidden="true">↗</span>
                  </Link>
                </>
              ) : (
                <p className="editorial-empty">{m.profile_unpublished()}</p>
              )}
            </div>
          </section>
          {profile && (
            <section className="editorial-facts" aria-label={m.education_heading()}>
              <div className="editorial-section-label">
                <span>03</span>
                <p>
                  {m.education_heading()} &amp; {m.current_stack_heading()}
                </p>
              </div>
              <div className="editorial-facts-content">
                <div>
                  <h2>{m.education_heading()}</h2>
                  {profile.education
                    .filter(
                      (item) => item.institution || item.program[locale] || item.period[locale],
                    )
                    .map((item) => (
                      <p key={item.institution}>
                        <strong>{item.institution}</strong>
                        <span>
                          {item.program[locale]} · {item.period[locale]}
                        </span>
                      </p>
                    ))}
                </div>
                <div>
                  <h2>{m.current_stack_heading()}</h2>
                  <p className="editorial-stack-since">
                    {m.full_stack_work_since({ date: profile.fullStackSince })}
                  </p>
                  <ul>
                    {profile.stack.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          )}
          <ProfileContact profile={profile} />
        </main>
        <footer className="editorial-footer">
          <span>Andri Wahyudi</span>
          <a href="#main-content">↑</a>
        </footer>
      </div>
    </>
  )
}

export const PublicAbout = ({
  profile,
  locale,
}: {
  profile: ProfileContent | null
  locale: ProfileLocale
}) => {
  const showContact = hasPublicContact(profile)
  return (
    <>
      <a className="skip-link" href="#main-content">
        {m.skip_to_content()}
      </a>
      <div className="editorial-shell">
        <PublicHeader locale={locale} hasContact={showContact} />
        <main id="main-content" className="editorial-about-page">
          <div className="editorial-section-label">
            <span>02</span>
            <p>{m.about_heading()}</p>
          </div>
          <h1>{m.about_heading()}</h1>
          {profile ? (
            <>
              <p className="editorial-about-lead">{profile.intro[locale]}</p>
              <section>
                <h2>{m.experience_heading()}</h2>
                <h3>
                  {m.current_role_label()}: {profile.role[locale]}
                </h3>
                <p>
                  {m.work_employment_period({
                    employer: profile.employer,
                    period: profile.companyPeriod[locale],
                  })}
                </p>
                <p>{profile.contribution[locale]}</p>
              </section>
              <section>
                <h2>{m.education_heading()}</h2>
                {profile.education
                  .filter((item) => item.institution || item.program[locale] || item.period[locale])
                  .map((item) => (
                    <p key={item.institution}>
                      <strong>{item.program[locale]}</strong>
                      <br />
                      {item.institution} · {item.period[locale]}
                    </p>
                  ))}
              </section>
              <section>
                <h2>{m.current_stack_heading()}</h2>
                <p className="editorial-stack-since">
                  {m.full_stack_work_since({ date: profile.fullStackSince })}
                </p>
                <ul className="stack-list">
                  {profile.stack.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
              <ProfileContact profile={profile} />
            </>
          ) : (
            <p className="editorial-empty">{m.profile_unpublished()}</p>
          )}
        </main>
        <footer className="editorial-footer">
          <span>Andri Wahyudi</span>
          <a href="#main-content">↑</a>
        </footer>
      </div>
    </>
  )
}
