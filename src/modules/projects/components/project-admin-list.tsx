import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { m } from '../../../paraglide/messages.js'

type Locale = 'id' | 'en'
type AdminProject = {
  id: string
  published: boolean
  translations: Array<{ locale: Locale; title: string; slug: string }>
}

const parseAdminProjectList = (value: unknown): AdminProject[] | null => {
  if (!Array.isArray(value)) return null
  const projects: AdminProject[] = []
  for (const candidate of value) {
    if (typeof candidate !== 'object' || candidate === null) return null
    if (
      !('id' in candidate) ||
      typeof candidate.id !== 'string' ||
      !('published' in candidate) ||
      typeof candidate.published !== 'boolean' ||
      !('translations' in candidate) ||
      !Array.isArray(candidate.translations)
    )
      return null
    const translations: AdminProject['translations'] = []
    for (const translation of candidate.translations) {
      if (
        typeof translation !== 'object' ||
        translation === null ||
        !('locale' in translation) ||
        (translation.locale !== 'id' && translation.locale !== 'en') ||
        !('title' in translation) ||
        typeof translation.title !== 'string' ||
        !('slug' in translation) ||
        typeof translation.slug !== 'string'
      )
        return null
      translations.push({
        locale: translation.locale,
        title: translation.title,
        slug: translation.slug,
      })
    }
    projects.push({ id: candidate.id, published: candidate.published, translations })
  }
  return projects
}

export const ProjectAdminList = () => {
  const [projects, setProjects] = useState<AdminProject[] | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const response = await fetch('/api/admin/projects', { cache: 'no-store' })
        const parsedProjects = parseAdminProjectList(await response.json())
        if (!response.ok || !parsedProjects) throw new Error(m.admin_project_list_error())
        if (active) setProjects(parsedProjects)
      } catch (error) {
        if (active)
          setMessage(error instanceof Error ? error.message : m.admin_project_list_error())
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  return (
    <section className="admin-project-list">
      <header className="editor-heading">
        <div>
          <p className="section-kicker mb-4 mt-0">{m.admin_area()}</p>
          <h2>{m.admin_projects()}</h2>
        </div>
        <Link
          className="inline-flex min-h-10 items-center gap-3 rounded bg-editorial-ink px-4 py-2 text-editorial-paper no-underline hover:bg-editorial-ink-soft"
          to="/admin/projects/new"
        >
          {m.admin_new_project()}
        </Link>
      </header>
      {message && <p role="alert">{message}</p>}
      {projects === null ? (
        <p role="status">{m.admin_loading()}</p>
      ) : projects.length === 0 ? (
        <p>{m.admin_empty()}</p>
      ) : (
        <ul>
          {projects.map((project) => (
            <li key={project.id}>
              <Link to="/admin/projects/$projectId" params={{ projectId: project.id }}>
                {project.translations.find((item) => item.locale === 'id')?.title ||
                  m.project_untitled()}
              </Link>
              <span>{project.published ? m.admin_published() : m.admin_draft()}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
