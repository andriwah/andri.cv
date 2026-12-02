import { Link, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { useEffect, useState } from 'react'

import { m } from '../../../paraglide/messages.js'
import { projectDraftFormSchema } from '../schemas'
import type { EditorDocument } from '../schemas'
import { RichEditor } from './rich-editor'

type Locale = 'id' | 'en'
type TranslationDraft = { title: string; summary: string; slug: string; body: unknown }
type FormValues = { featured: boolean; id: TranslationDraft; en: TranslationDraft }
type ServerFieldError = { locale: Locale; field: keyof TranslationDraft; message: string }
const localeFieldNames = {
  id: { title: 'id.title', summary: 'id.summary', slug: 'id.slug', body: 'id.body' },
  en: { title: 'en.title', summary: 'en.summary', slug: 'en.slug', body: 'en.body' },
} as const

const emptyDocument: EditorDocument = { type: 'doc', content: [{ type: 'paragraph' }] }
const emptyTranslation = (): TranslationDraft => ({
  title: '',
  summary: '',
  slug: '',
  body: emptyDocument,
})

const parseServerFieldErrors = (value: unknown): ServerFieldError[] => {
  if (typeof value !== 'object' || value === null || !('fields' in value)) return []
  if (!Array.isArray(value.fields)) return []
  const errors: ServerFieldError[] = []
  for (const field of value.fields) {
    if (
      typeof field !== 'object' ||
      field === null ||
      !('locale' in field) ||
      (field.locale !== 'id' && field.locale !== 'en') ||
      !('field' in field) ||
      (field.field !== 'title' &&
        field.field !== 'summary' &&
        field.field !== 'slug' &&
        field.field !== 'body') ||
      !('message' in field) ||
      typeof field.message !== 'string'
    )
      return []
    errors.push({ locale: field.locale, field: field.field, message: field.message })
  }
  return errors
}

const fieldErrorMessage = (error: unknown): string => {
  if (typeof error === 'string') return error
  if (typeof error === 'object' && error !== null && 'message' in error)
    return typeof error.message === 'string' ? error.message : ''
  return ''
}

const FieldErrors = ({
  id,
  errors,
  serverError,
}: {
  id: string
  errors: unknown[]
  serverError?: string
}) => {
  const messages = errors.map(fieldErrorMessage).filter(Boolean)
  if (serverError && !messages.includes(serverError)) messages.push(serverError)
  if (messages.length === 0) return null
  return (
    <span id={id} className="field-error" role="alert">
      {messages.join(' ')}
    </span>
  )
}

export const ProjectAdminEditor = ({ projectId }: { projectId: string | null }) => {
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [serverFieldErrors, setServerFieldErrors] = useState<ServerFieldError[]>([])
  const [published, setPublished] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [defaultValues, setDefaultValues] = useState<FormValues>(() => ({
    featured: false,
    id: emptyTranslation(),
    en: emptyTranslation(),
  }))
  const form = useForm({
    defaultValues,
    validators: { onSubmit: projectDraftFormSchema },
    onSubmit: async ({ value }) => {
      if (!projectId) return
      setIsSaving(true)
      setMessage('')
      setServerFieldErrors([])
      try {
        const response = await fetch('/api/admin/projects/' + projectId, {
          method: 'PUT',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            featured: value.featured,
            translations: [
              { locale: 'id', ...value.id },
              { locale: 'en', ...value.en },
            ],
          }),
        })
        const result: unknown = await response.json()
        if (!response.ok) {
          const fieldErrors = parseServerFieldErrors(result)
          if (fieldErrors.length > 0) {
            setServerFieldErrors(fieldErrors)
            setMessage('Periksa field yang ditandai.')
            return
          }
          throw new Error('Draft tidak dapat disimpan.')
        }
        setDefaultValues(value)
        form.reset(value)
        setHasUnsavedChanges(false)
        setMessage(m.admin_saved())
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Draft tidak dapat disimpan.')
      } finally {
        setIsSaving(false)
      }
    },
  })

  useEffect(() => {
    if (!projectId) return
    let active = true
    const loadProject = async () => {
      try {
        const response = await fetch('/api/admin/projects/' + projectId, { cache: 'no-store' })
        const project: unknown = await response.json()
        if (!response.ok || typeof project !== 'object' || project === null)
          throw new Error('Draft proyek tidak dapat dimuat.')
        if (
          !('id' in project) ||
          project.id !== projectId ||
          !('featured' in project) ||
          typeof project.featured !== 'boolean' ||
          !('published' in project) ||
          typeof project.published !== 'boolean' ||
          !('translations' in project) ||
          !Array.isArray(project.translations)
        )
          throw new Error('Draft proyek tidak dapat dimuat.')
        const translations = project.translations.filter(
          (translation): translation is TranslationDraft & { locale: Locale } =>
            typeof translation === 'object' &&
            translation !== null &&
            'locale' in translation &&
            (translation.locale === 'id' || translation.locale === 'en') &&
            'title' in translation &&
            typeof translation.title === 'string' &&
            'summary' in translation &&
            typeof translation.summary === 'string' &&
            'slug' in translation &&
            typeof translation.slug === 'string' &&
            'body' in translation,
        )
        if (translations.length !== project.translations.length)
          throw new Error('Draft proyek tidak dapat dimuat.')
        if (!active) return
        const loadedValues: FormValues = {
          featured: project.featured,
          id: { ...emptyTranslation(), ...translations.find((item) => item.locale === 'id') },
          en: { ...emptyTranslation(), ...translations.find((item) => item.locale === 'en') },
        }
        setDefaultValues(loadedValues)
        form.reset(loadedValues)
        setHasUnsavedChanges(false)
        setPublished(project.published)
      } catch (error) {
        if (active)
          setMessage(error instanceof Error ? error.message : 'Draft proyek tidak dapat dimuat.')
      }
    }
    void loadProject()
    return () => {
      active = false
    }
  }, [form, projectId])

  const changePublication = async (action: 'publish' | 'unpublish') => {
    if (!projectId) return
    if (isSaving || (action === 'publish' && hasUnsavedChanges)) {
      setMessage(m.admin_unsaved_changes())
      return
    }
    setMessage('')
    setServerFieldErrors([])
    try {
      const response = await fetch('/api/admin/projects/' + projectId + '/' + action, {
        method: 'POST',
      })
      const result: unknown = await response.json()
      if (!response.ok) {
        const fieldErrors = parseServerFieldErrors(result)
        if (fieldErrors.length > 0) {
          setServerFieldErrors(fieldErrors)
          setMessage(m.admin_publish_validation())
          return
        }
        throw new Error('Status publikasi tidak dapat diubah.')
      }
      setPublished(action === 'publish')
      setMessage(action === 'publish' ? m.admin_publish_done() : m.admin_unpublish_done())
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Status publikasi tidak dapat diubah.')
    }
  }

  const createNew = async () => {
    try {
      const response = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ featured: false }),
      })
      const result: unknown = await response.json()
      if (
        !response.ok ||
        typeof result !== 'object' ||
        result === null ||
        !('id' in result) ||
        typeof result.id !== 'string'
      )
        throw new Error('Proyek tidak dapat dibuat.')
      await navigate({ to: '/admin/projects/$projectId', params: { projectId: result.id } })
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Proyek tidak dapat dibuat.')
    }
  }

  const serverError = (locale: Locale, field: keyof TranslationDraft) =>
    serverFieldErrors.find((error) => error.locale === locale && error.field === field)?.message

  return (
    <section className="admin-project-editor">
      <header className="editor-heading">
        <div>
          <p className="section-kicker">{m.admin_workspace()}</p>
          <h2>{projectId ? m.admin_edit_project() : m.admin_new_project()}</h2>
        </div>
        <Link to="/admin/projects">{m.admin_projects()}</Link>
      </header>
      {!projectId ? (
        <button type="button" onClick={() => void createNew()}>
          {m.admin_new_project()}
        </button>
      ) : (
        <form
          aria-busy={isSaving}
          onSubmit={(event) => {
            event.preventDefault()
            void form.handleSubmit().catch(() => setMessage('Periksa field yang ditandai.'))
          }}
        >
          <form.Field name="featured">
            {(field) => (
              <label className="check-field">
                <input
                  type="checkbox"
                  checked={field.state.value}
                  disabled={isSaving}
                  onChange={(event) => {
                    field.handleChange(event.target.checked)
                    setHasUnsavedChanges(true)
                    setServerFieldErrors([])
                  }}
                />
                {m.admin_featured()}
              </label>
            )}
          </form.Field>
          <div className="translation-grid">
            {(['id', 'en'] as const).map((locale) => (
              <fieldset key={locale} className="translation-panel">
                <legend>{locale === 'id' ? 'Bahasa Indonesia' : 'English'}</legend>
                <form.Field name={localeFieldNames[locale].title}>
                  {(field) => (
                    <label>
                      {m.admin_title()}
                      <input
                        value={field.state.value}
                        disabled={isSaving}
                        onChange={(event) => {
                          field.handleChange(event.target.value)
                          setHasUnsavedChanges(true)
                          setServerFieldErrors([])
                        }}
                        aria-invalid={
                          field.state.meta.errors.length > 0 || !!serverError(locale, 'title')
                        }
                        aria-describedby={locale + '-title-error'}
                      />
                      <FieldErrors
                        id={locale + '-title-error'}
                        errors={field.state.meta.errors}
                        serverError={serverError(locale, 'title')}
                      />
                    </label>
                  )}
                </form.Field>
                <form.Field name={localeFieldNames[locale].summary}>
                  {(field) => (
                    <label>
                      {m.admin_summary()}
                      <textarea
                        value={field.state.value}
                        disabled={isSaving}
                        onChange={(event) => {
                          field.handleChange(event.target.value)
                          setHasUnsavedChanges(true)
                          setServerFieldErrors([])
                        }}
                        rows={3}
                        aria-invalid={
                          field.state.meta.errors.length > 0 || !!serverError(locale, 'summary')
                        }
                        aria-describedby={locale + '-summary-error'}
                      />
                      <FieldErrors
                        id={locale + '-summary-error'}
                        errors={field.state.meta.errors}
                        serverError={serverError(locale, 'summary')}
                      />
                    </label>
                  )}
                </form.Field>
                <form.Field name={localeFieldNames[locale].slug}>
                  {(field) => (
                    <label>
                      {m.admin_slug()}
                      <input
                        value={field.state.value}
                        disabled={isSaving}
                        onChange={(event) => {
                          field.handleChange(event.target.value)
                          setHasUnsavedChanges(true)
                          setServerFieldErrors([])
                        }}
                        pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                        aria-invalid={
                          field.state.meta.errors.length > 0 || !!serverError(locale, 'slug')
                        }
                        aria-describedby={locale + '-slug-error'}
                      />
                      <FieldErrors
                        id={locale + '-slug-error'}
                        errors={field.state.meta.errors}
                        serverError={serverError(locale, 'slug')}
                      />
                    </label>
                  )}
                </form.Field>
                <form.Field name={localeFieldNames[locale].body}>
                  {(field) => (
                    <div>
                      <label>{m.admin_content()}</label>
                      <RichEditor
                        locale={locale}
                        value={field.state.value}
                        disabled={isSaving}
                        onChange={(body) => {
                          field.handleChange(body)
                          setHasUnsavedChanges(true)
                          setServerFieldErrors([])
                        }}
                      />
                      <FieldErrors
                        id={locale + '-body-error'}
                        errors={field.state.meta.errors}
                        serverError={serverError(locale, 'body')}
                      />
                    </div>
                  )}
                </form.Field>
              </fieldset>
            ))}
          </div>
          <div className="editor-actions">
            <button type="submit" disabled={isSaving}>
              {isSaving ? m.admin_saving() : m.admin_save()}
            </button>
            <Link
              to="/admin/projects/$projectId/preview/$locale"
              params={{ projectId, locale: 'id' }}
              aria-disabled={hasUnsavedChanges || isSaving}
              onClick={(event) => {
                if (hasUnsavedChanges || isSaving) {
                  event.preventDefault()
                  setMessage(isSaving ? m.admin_saving() : m.admin_save_before_preview())
                }
              }}
            >
              {m.admin_preview()} · ID
            </Link>
            <Link
              to="/admin/projects/$projectId/preview/$locale"
              params={{ projectId, locale: 'en' }}
              aria-disabled={hasUnsavedChanges || isSaving}
              onClick={(event) => {
                if (hasUnsavedChanges || isSaving) {
                  event.preventDefault()
                  setMessage(isSaving ? m.admin_saving() : m.admin_save_before_preview())
                }
              }}
            >
              {m.admin_preview()} · EN
            </Link>
            <button
              type="button"
              className="button-subtle"
              disabled={hasUnsavedChanges || isSaving}
              onClick={() => void changePublication('publish')}
            >
              {m.admin_publish()}
            </button>
            {published && (
              <button
                type="button"
                className="button-subtle"
                disabled={isSaving}
                onClick={() => void changePublication('unpublish')}
              >
                {m.admin_unpublish()}
              </button>
            )}
          </div>
          {hasUnsavedChanges && !isSaving && (
            <p className="form-status" role="status">
              {m.admin_unsaved_changes()}
            </p>
          )}
          <p className="form-status" role="status" aria-live="polite">
            {message}
          </p>
        </form>
      )}
      {!projectId && (
        <p className="form-status" role="status">
          {message}
        </p>
      )}
    </section>
  )
}
