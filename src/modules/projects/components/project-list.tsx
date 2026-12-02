import { Link } from '@tanstack/react-router'
import { m } from '../../../paraglide/messages.js'
import type { getLocale } from '../../../paraglide/runtime'

type Locale = ReturnType<typeof getLocale>
type ProjectCard = { id: string; featured: boolean; title: string; summary: string; slug: string }

export const ProjectList = ({ locale, projects }: { locale: Locale; projects: ProjectCard[] }) => (
  <main className="site-shell">
    <header className="public-header">
      <Link to="/projects" className="wordmark">
        Andri <span>Software Engineer</span>
      </Link>
      <nav aria-label="Language selection">
        <a
          href="/id/projects"
          className={locale === 'id' ? 'locale-current' : ''}
          aria-current={locale === 'id' ? 'page' : undefined}
        >
          ID
        </a>
        <a
          href="/en/projects"
          className={locale === 'en' ? 'locale-current' : ''}
          aria-current={locale === 'en' ? 'page' : undefined}
        >
          EN
        </a>
      </nav>
    </header>
    <section className="project-index">
      <div className="section-kicker">
        <span>{m.selected_work()}</span>
        <span>01 / {String(projects.length).padStart(2, '0')}</span>
      </div>
      <h1>{m.projects_heading()}</h1>
      {projects.length === 0 ? (
        <p className="empty-projects">{m.projects_empty()}</p>
      ) : (
        <div className="project-grid">
          {projects.map((project, index) => (
            <Link
              key={project.id}
              to="/projects/$slug"
              params={{ slug: project.slug }}
              className="project-card"
            >
              <span className="project-card-number" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="project-card-copy">
                <h2>{project.title}</h2>
                <p>{project.summary}</p>
              </div>
              <span className="project-card-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  </main>
)
