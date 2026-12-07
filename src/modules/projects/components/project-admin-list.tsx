import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import { m } from '../../../paraglide/messages.js'
import { editorHeadingClass, sectionKickerClass } from '../../../lib/editorial-classes'

type Locale = 'id' | 'en'
type AdminProject = {
  id: string
  published: boolean
  sortOrder: number
  publishedSortOrder: number
  translations: Array<{ locale: Locale; title: string; slug: string }>
}

const parseAdminProjectList = (value: unknown): AdminProject[] | null => {
  if (!Array.isArray(value)) return null
  const projects: AdminProject[] = []
  for (const candidate of value) {
    if (
      typeof candidate !== 'object' ||
      candidate === null ||
      !('id' in candidate) ||
      typeof candidate.id !== 'string' ||
      !('published' in candidate) ||
      typeof candidate.published !== 'boolean' ||
      !('sortOrder' in candidate) ||
      typeof candidate.sortOrder !== 'number' ||
      !Number.isInteger(candidate.sortOrder) ||
      !('publishedSortOrder' in candidate) ||
      typeof candidate.publishedSortOrder !== 'number' ||
      !Number.isInteger(candidate.publishedSortOrder) ||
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
    projects.push({
      id: candidate.id,
      published: candidate.published,
      sortOrder: candidate.sortOrder,
      publishedSortOrder: candidate.publishedSortOrder,
      translations,
    })
  }
  return projects
}

const readAdminProjects = async (): Promise<AdminProject[]> => {
  const response = await fetch('/api/admin/projects', { cache: 'no-store' })
  const payload: unknown = await response.json()
  const projects = parseAdminProjectList(payload)
  if (!response.ok || !projects) throw new Error(m.admin_project_list_error())
  return projects
}

const hasPendingPublishedOrder = (projects: AdminProject[]) => {
  const draftOrder = projects.filter((project) => project.published).map((project) => project.id)
  const publishedOrder = projects
    .filter((project) => project.published)
    .sort(
      (first, second) =>
        first.publishedSortOrder - second.publishedSortOrder || first.id.localeCompare(second.id),
    )
    .map((project) => project.id)
  return draftOrder.some((projectId, index) => projectId !== publishedOrder[index])
}

export const ProjectAdminList = () => {
  const [projects, setProjects] = useState<AdminProject[] | null>(null)
  const [message, setMessage] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [isSavingOrder, setIsSavingOrder] = useState(false)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const result = await readAdminProjects()
        if (active) setProjects(result)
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

  const moveProject = async (projectIndex: number, offset: -1 | 1) => {
    if (!projects || isSavingOrder) return
    const destination = projectIndex + offset
    if (destination < 0 || destination >= projects.length) return
    const reorderedProjects = [...projects]
    const [project] = reorderedProjects.splice(projectIndex, 1)
    reorderedProjects.splice(destination, 0, project)
    setIsSavingOrder(true)
    setMessage('')
    setStatusMessage('')
    try {
      const response = await fetch('/api/admin/projects/order', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ projectIds: reorderedProjects.map((entry) => entry.id) }),
      })
      if (!response.ok) throw new Error(m.admin_order_save_error())
      setProjects(reorderedProjects.map((entry, sortOrder) => ({ ...entry, sortOrder })))
      setStatusMessage(m.admin_order_saved())
    } catch (error) {
      setMessage(error instanceof Error ? error.message : m.admin_order_save_error())
    } finally {
      setIsSavingOrder(false)
    }
  }

  const applyOrder = async () => {
    if (isSavingOrder) return
    setIsSavingOrder(true)
    setMessage('')
    setStatusMessage('')
    try {
      const response = await fetch('/api/admin/projects/order', { method: 'POST' })
      if (!response.ok) throw new Error(m.admin_order_apply_error())
      setProjects(await readAdminProjects())
      setStatusMessage(m.admin_order_applied())
    } catch (error) {
      setMessage(error instanceof Error ? error.message : m.admin_order_apply_error())
    } finally {
      setIsSavingOrder(false)
    }
  }

  const orderPending = projects !== null && hasPendingPublishedOrder(projects)

  return (
    <section className="admin-project-list pt-4 pb-12" aria-labelledby="admin-projects-heading">
      <header className={`editor-heading ${editorHeadingClass}`}>
        <div>
          <p className={`section-kicker mb-4 mt-0 ${sectionKickerClass}`}>{m.admin_area()}</p>
          <h2 id="admin-projects-heading">{m.admin_projects()}</h2>
        </div>
        <Link
          className="inline-flex min-h-11 items-center gap-3 rounded bg-editorial-ink px-4 py-2 text-editorial-paper no-underline hover:bg-editorial-ink-soft"
          to="/admin/projects/new"
        >
          {m.admin_new_project()}
        </Link>
      </header>
      {message && <p role="alert">{message}</p>}
      {statusMessage && (
        <p role="status" aria-live="polite">
          {statusMessage}
        </p>
      )}
      {orderPending && (
        <div className="my-6 flex flex-wrap items-center justify-between gap-4 border-y border-editorial-rule py-4">
          <p className="m-0" role="status">
            {m.admin_order_pending()}
          </p>
          <button
            className="min-h-11 rounded bg-editorial-ink px-4 py-2 text-editorial-paper hover:bg-editorial-ink-soft disabled:opacity-60"
            type="button"
            disabled={isSavingOrder}
            onClick={() => void applyOrder()}
          >
            {isSavingOrder ? m.admin_order_applying() : m.admin_order_apply()}
          </button>
        </div>
      )}
      {projects === null ? (
        <p role="status">{m.admin_loading()}</p>
      ) : projects.length === 0 ? (
        <p>{m.admin_empty()}</p>
      ) : (
        <ol className="m-0 list-none border-t border-editorial-rule p-0">
          {projects.map((project, index) => {
            const title =
              project.translations.find((item) => item.locale === 'id')?.title ||
              project.translations.find((item) => item.locale === 'en')?.title ||
              m.project_untitled()
            return (
              <li
                className="flex flex-wrap items-center justify-between gap-4 border-b border-editorial-rule py-4"
                key={project.id}
              >
                <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
                  <span aria-hidden="true" className="text-[0.8rem] text-editorial-muted">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <Link to="/admin/projects/$projectId" params={{ projectId: project.id }}>
                    {title}
                  </Link>
                  <span className="text-[0.8rem] text-editorial-muted">
                    {project.published ? m.admin_published() : m.admin_draft()}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="min-h-11 min-w-16 rounded border border-editorial-rule px-3 py-2 hover:bg-editorial-hover disabled:opacity-50"
                    type="button"
                    aria-label={m.admin_move_project_up({ title })}
                    disabled={index === 0 || isSavingOrder}
                    onClick={() => void moveProject(index, -1)}
                  >
                    {m.admin_move_up()}
                  </button>
                  <button
                    className="min-h-11 min-w-16 rounded border border-editorial-rule px-3 py-2 hover:bg-editorial-hover disabled:opacity-50"
                    type="button"
                    aria-label={m.admin_move_project_down({ title })}
                    disabled={index === projects.length - 1 || isSavingOrder}
                    onClick={() => void moveProject(index, 1)}
                  >
                    {m.admin_move_down()}
                  </button>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
