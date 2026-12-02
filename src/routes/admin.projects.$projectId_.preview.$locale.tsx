import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ProjectContent } from '../modules/projects/components/project-content'
import { m } from '../paraglide/messages.js'
import { localeParamSchema, parseEditorDocument } from '../modules/projects/schemas'
import type { EditorDocument } from '../modules/projects/schemas'

type Preview = { title: string; summary: string; body: EditorDocument }
const parsePreview = (value: unknown): Preview | null => {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('translation' in value) ||
    typeof value.translation !== 'object' ||
    value.translation === null
  )
    return null
  const translation = value.translation as Record<string, unknown>
  const body = parseEditorDocument(translation.body)
  if (typeof translation.title !== 'string' || typeof translation.summary !== 'string' || !body)
    return null
  return { title: translation.title, summary: translation.summary, body }
}

const ProjectPreviewPage = () => {
  const { projectId, locale: rawLocale } = Route.useParams()
  const locale = localeParamSchema.safeParse(rawLocale)
  const [preview, setPreview] = useState<Preview | null>(null)
  const [message, setMessage] = useState<string>(m.preview_loading())
  useEffect(() => {
    if (!locale.success) {
      setMessage(m.preview_language_missing())
      return
    }
    let active = true
    const loadPreview = async () => {
      try {
        const response = await fetch(`/api/admin/projects/${projectId}/preview/${locale.data}`, {
          cache: 'no-store',
        })
        const result = parsePreview(await response.json())
        if (!response.ok || !result)
          throw new Error(response.status === 401 ? m.preview_sign_in() : m.preview_unavailable())
        if (active) {
          setPreview(result)
          setMessage('')
        }
      } catch (error) {
        if (active) setMessage(error instanceof Error ? error.message : m.preview_unavailable())
      }
    }
    void loadPreview()
    return () => {
      active = false
    }
  }, [locale, projectId])
  return (
    <main className="site-shell">
      <Link to="/admin/projects/$projectId" params={{ projectId }}>
        ← {m.preview_back()}
      </Link>
      <p className="section-kicker">
        {m.admin_preview()} · {rawLocale.toUpperCase()}
      </p>
      {message && <p role="status">{message}</p>}
      {preview && (
        <article className="public-article">
          <h1>{preview.title}</h1>
          <p className="project-summary">{preview.summary}</p>
          <ProjectContent document={preview.body} />
        </article>
      )}
    </main>
  )
}

export const Route = createFileRoute('/admin/projects/$projectId_/preview/$locale')({
  component: ProjectPreviewPage,
  head: () => ({
    meta: [{ name: 'robots', content: 'noindex, nofollow' }, { title: 'Private project preview' }],
  }),
})
