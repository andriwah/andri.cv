import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ProjectContent } from '../modules/projects/components/project-content'
import { m } from '../paraglide/messages.js'
import { getLocale } from '../paraglide/runtime.js'
import { projectArticleHeadingClass, sectionKickerClass } from '../lib/editorial-classes'
import { localeParamSchema, parseEditorDocument } from '../modules/projects/schemas'
import type { EditorDocument } from '../modules/projects/schemas'

type Preview = {
  title: string
  summary: string
  body: EditorDocument
  coverMedia: { id: string; width: number; height: number } | null
  coverAlt: string
}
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
  const coverValue = 'coverMedia' in value ? value.coverMedia : null
  let coverMedia: Preview['coverMedia'] = null
  if (coverValue !== null) {
    if (
      typeof coverValue !== 'object' ||
      !('id' in coverValue) ||
      typeof coverValue.id !== 'string' ||
      !('width' in coverValue) ||
      typeof coverValue.width !== 'number' ||
      !('height' in coverValue) ||
      typeof coverValue.height !== 'number'
    )
      return null
    coverMedia = { id: coverValue.id, width: coverValue.width, height: coverValue.height }
  }
  if (
    typeof translation.title !== 'string' ||
    typeof translation.summary !== 'string' ||
    typeof translation.coverAlt !== 'string' ||
    !body
  )
    return null
  return {
    title: translation.title,
    summary: translation.summary,
    body,
    coverMedia,
    coverAlt: translation.coverAlt,
  }
}

const ProjectPreviewPage = () => {
  const { projectId, locale: rawLocale } = Route.useParams()
  const parsedLocale = localeParamSchema.safeParse(rawLocale)
  const previewLocale = parsedLocale.success ? parsedLocale.data : null
  const messageLocale = previewLocale ?? getLocale()
  const [preview, setPreview] = useState<Preview | null>(null)
  const [message, setMessage] = useState<string>(m.preview_loading({}, { locale: messageLocale }))
  useEffect(() => {
    if (!previewLocale) {
      setMessage(m.preview_language_missing({}, { locale: messageLocale }))
      return
    }
    let active = true
    const loadPreview = async () => {
      try {
        const response = await fetch(`/api/admin/projects/${projectId}/preview/${previewLocale}`, {
          cache: 'no-store',
        })
        const result = parsePreview(await response.json())
        if (!response.ok || !result) {
          if (active)
            setMessage(
              response.status === 401
                ? m.preview_sign_in({}, { locale: messageLocale })
                : m.preview_unavailable({}, { locale: messageLocale }),
            )
          return
        }
        if (active) {
          setPreview(result)
          setMessage('')
        }
      } catch {
        if (active) setMessage(m.preview_unavailable({}, { locale: messageLocale }))
      }
    }
    void loadPreview()
    return () => {
      active = false
    }
  }, [messageLocale, previewLocale, projectId])
  return (
    <main className="mx-auto max-w-[1280px] px-[clamp(1.25rem,5vw,5rem)] pb-24 pt-8">
      <Link to="/admin/projects/$projectId" params={{ projectId }}>
        ← {m.preview_back({}, { locale: messageLocale })}
      </Link>
      <p className={`section-kicker mb-4 mt-0 ${sectionKickerClass}`}>
        {m.admin_preview({}, { locale: messageLocale })} · {rawLocale.toUpperCase()}
      </p>
      {message && <p role="status">{message}</p>}
      {preview && (
        <article className="public-article" lang={previewLocale ?? messageLocale}>
          {preview.coverMedia && (
            <img
              className="mb-10 h-auto w-full rounded-sm object-cover"
              src={`/api/admin/media/${preview.coverMedia.id}`}
              width={preview.coverMedia.width}
              height={preview.coverMedia.height}
              alt={preview.coverAlt}
            />
          )}
          <h1 className={projectArticleHeadingClass}>{preview.title}</h1>
          <p className="project-summary mb-16 mt-0 max-w-[65ch] text-xl leading-[1.6] text-editorial-body">
            {preview.summary}
          </p>
          <ProjectContent document={preview.body} />
        </article>
      )}
    </main>
  )
}

export const Route = createFileRoute('/admin/projects/$projectId_/preview/$locale')({
  component: ProjectPreviewPage,
  head: ({ params }) => {
    const parsedLocale = localeParamSchema.safeParse(params.locale)
    const locale = parsedLocale.success ? parsedLocale.data : getLocale()
    return {
      meta: [
        { name: 'robots', content: 'noindex, nofollow' },
        { title: m.project_preview_title({}, { locale }) },
      ],
    }
  },
})
