import { Link, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { useEffect, useRef, useState } from 'react'

import { Button } from '../../../components/ui/button'
import { Label } from '../../../components/ui/label'
import { MediaPicker } from '../../media/components/media-picker'
import { m } from '../../../paraglide/messages.js'
import { projectDraftFormSchema } from '../schemas'
import {
  editorHeadingClass,
  formStatusClass,
  sectionKickerClass,
  translationGridClass,
  translationPanelClass,
} from '../../../lib/editorial-classes'
import { ProjectDeleteAction } from './project-delete-action'
import { RichEditor } from './rich-editor'
import {
  changeProjectPublication,
  createAdminProject,
  emptyProjectFormValues,
  findServerFieldError,
  loadProjectDraft,
  saveProjectDraft,
} from './project-admin-requests'
import type {
  LinkField,
  ProjectFormValues,
  ProjectLocale,
  ProjectServerFieldError,
  TranslationField,
} from './project-admin-types'
import {
  hasProjectFieldError,
  ProjectFieldErrors,
  ProjectTranslationField,
} from './project-translation-field'

const localeFieldNames = {
  id: {
    title: 'id.title',
    summary: 'id.summary',
    slug: 'id.slug',
    coverAlt: 'id.coverAlt',
    seoTitle: 'id.seoTitle',
    seoDescription: 'id.seoDescription',
    body: 'id.body',
  },
  en: {
    title: 'en.title',
    summary: 'en.summary',
    slug: 'en.slug',
    coverAlt: 'en.coverAlt',
    seoTitle: 'en.seoTitle',
    seoDescription: 'en.seoDescription',
    body: 'en.body',
  },
} as const

type Locale = ProjectLocale
type FormValues = ProjectFormValues
type ServerFieldError = ProjectServerFieldError
type ProjectField = TranslationField

export const ProjectAdminEditor = ({ projectId }: { projectId: string | null }) => {
  const navigate = useNavigate()
  const returnToProjectList = () => {
    void navigate({ to: '/admin/projects' })
  }
  const [message, setMessage] = useState('')
  const [serverFieldErrors, setServerFieldErrors] = useState<ServerFieldError[]>([])
  const [published, setPublished] = useState(false)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isMediaUploading, setIsMediaUploading] = useState(false)
  const isSavingRef = useRef(false)
  const isMediaUploadingRef = useRef(false)
  const [defaultValues, setDefaultValues] = useState<FormValues>(() => emptyProjectFormValues())
  const form = useForm({
    defaultValues,
    validators: { onSubmit: projectDraftFormSchema },
    onSubmit: async ({ value }) => {
      if (isMediaUploadingRef.current) {
        setMessage(m.media_wait_for_upload())
        return
      }
      if (isSavingRef.current) return
      if (!projectId) return
      isSavingRef.current = true
      setIsSaving(true)
      setMessage('')
      setServerFieldErrors([])
      try {
        const result = await saveProjectDraft(projectId, value)
        if (result.fieldErrors.length > 0) {
          setServerFieldErrors(result.fieldErrors)
          setMessage(m.project_check_fields())
          return
        }
        setDefaultValues(value)
        form.reset(value)
        setHasUnsavedChanges(false)
        setMessage(m.admin_saved())
      } catch (error) {
        setMessage(error instanceof Error ? error.message : m.project_save_error())
      } finally {
        isSavingRef.current = false
        setIsSaving(false)
      }
    },
  })

  useEffect(() => {
    if (!projectId) return
    let active = true
    const loadProject = async () => {
      try {
        const project = await loadProjectDraft(projectId)
        if (!active) return
        setDefaultValues(project.values)
        form.reset(project.values)
        setHasUnsavedChanges(false)
        setPublished(project.published)
      } catch (error) {
        if (active) setMessage(error instanceof Error ? error.message : m.project_load_error())
      }
    }
    void loadProject()
    return () => {
      active = false
    }
  }, [form, projectId])

  const changePublication = async (action: 'publish' | 'unpublish') => {
    if (!projectId) return
    if (isMediaUploadingRef.current) {
      setMessage(m.media_wait_for_upload())
      return
    }
    if (isSavingRef.current || (action === 'publish' && hasUnsavedChanges)) {
      setMessage(m.admin_unsaved_changes())
      return
    }
    setMessage('')
    setServerFieldErrors([])
    try {
      const result = await changeProjectPublication(projectId, action)
      if (result.fieldErrors.length > 0) {
        setServerFieldErrors(result.fieldErrors)
        setMessage(m.admin_publish_validation())
        return
      }
      setPublished(action === 'publish')
      setMessage(action === 'publish' ? m.admin_publish_done() : m.admin_unpublish_done())
    } catch (error) {
      setMessage(error instanceof Error ? error.message : m.project_publication_error())
    }
  }

  const createNew = async () => {
    try {
      const createdProjectId = await createAdminProject()
      await navigate({
        to: '/admin/projects/$projectId',
        params: { projectId: createdProjectId },
      })
    } catch (error) {
      setMessage(error instanceof Error ? error.message : m.project_create_error())
    }
  }

  const serverError = (locale: Locale, field: ProjectField) =>
    findServerFieldError(serverFieldErrors, locale, field)
  const linkServerError = (field: LinkField) =>
    serverFieldErrors.find((error) => error.field === field)?.message
  const markChanged = () => {
    setHasUnsavedChanges(true)
    setServerFieldErrors([])
  }
  const updateMediaUploadState = (uploading: boolean) => {
    isMediaUploadingRef.current = uploading
    setIsMediaUploading(uploading)
  }

  return (
    <section className="admin-project-editor pt-4 pb-12">
      <header className={`editor-heading ${editorHeadingClass}`}>
        <div>
          <p className={`section-kicker mb-4 mt-0 ${sectionKickerClass}`}>{m.admin_workspace()}</p>
          <h2>{projectId ? m.admin_edit_project() : m.admin_new_project()}</h2>
        </div>
        <Link className="inline-flex min-h-11 items-center" to="/admin/projects">
          {m.admin_projects()}
        </Link>
      </header>
      {!projectId ? (
        <Button
          className="min-h-11 rounded bg-editorial-ink text-editorial-paper hover:bg-editorial-ink-soft"
          type="button"
          onClick={() => void createNew()}
        >
          {m.admin_new_project()}
        </Button>
      ) : (
        <form
          aria-busy={isSaving || isMediaUploading}
          onSubmit={(event) => {
            event.preventDefault()
            if (isMediaUploadingRef.current) {
              setMessage(m.media_wait_for_upload())
              return
            }
            if (isSavingRef.current) return
            void form.handleSubmit().catch(() => setMessage(m.project_check_fields()))
          }}
        >
          <form.Field name="featured">
            {(field) => (
              <Label
                className="check-field inline-flex items-center gap-2"
                htmlFor="project-featured"
              >
                <input
                  id="project-featured"
                  type="checkbox"
                  checked={field.state.value}
                  disabled={isSaving}
                  onChange={(event) => {
                    field.handleChange(event.target.checked)
                    markChanged()
                  }}
                />
                {m.admin_featured()}
              </Label>
            )}
          </form.Field>
          <form.Field name="coverMediaId">
            {(field) => (
              <MediaPicker
                kind="project_image"
                value={field.state.value}
                disabled={isSaving || isMediaUploading}
                onUploadStateChange={updateMediaUploadState}
                onChange={(value) => {
                  field.handleChange(value)
                  markChanged()
                }}
              />
            )}
          </form.Field>
          <fieldset className="my-4 grid gap-4 border border-editorial-rule p-5">
            <legend className="px-2 font-bold">{m.admin_links_heading()}</legend>
            <form.Field name="websiteUrl">
              {(field) => (
                <ProjectTranslationField
                  id="project-website-url"
                  label={m.admin_website_url()}
                  value={field.state.value}
                  disabled={isSaving}
                  help={m.admin_website_help()}
                  errors={field.state.meta.errors}
                  serverError={linkServerError('websiteUrl')}
                  onChange={(value) => {
                    field.handleChange(value)
                    markChanged()
                  }}
                />
              )}
            </form.Field>
            <form.Field name="githubUrl">
              {(field) => (
                <ProjectTranslationField
                  id="project-github-url"
                  label={m.admin_github_url()}
                  value={field.state.value}
                  disabled={isSaving}
                  help={m.admin_github_help()}
                  errors={field.state.meta.errors}
                  serverError={linkServerError('githubUrl')}
                  onChange={(value) => {
                    field.handleChange(value)
                    markChanged()
                  }}
                />
              )}
            </form.Field>
            <div className="flex flex-wrap gap-6">
              <form.Field name="showWebsite">
                {(field) => (
                  <Label
                    className="inline-flex min-h-11 items-center gap-2"
                    htmlFor="project-show-website"
                  >
                    <input
                      id="project-show-website"
                      type="checkbox"
                      checked={field.state.value}
                      disabled={isSaving}
                      onChange={(event) => {
                        field.handleChange(event.target.checked)
                        markChanged()
                      }}
                    />
                    {m.admin_show_website()}
                  </Label>
                )}
              </form.Field>
              <form.Field name="showGithub">
                {(field) => (
                  <Label
                    className="inline-flex min-h-11 items-center gap-2"
                    htmlFor="project-show-github"
                  >
                    <input
                      id="project-show-github"
                      type="checkbox"
                      checked={field.state.value}
                      disabled={isSaving}
                      onChange={(event) => {
                        field.handleChange(event.target.checked)
                        markChanged()
                      }}
                    />
                    {m.admin_show_github()}
                  </Label>
                )}
              </form.Field>
            </div>
          </fieldset>
          <div className={`translation-grid ${translationGridClass}`}>
            {(['id', 'en'] as const).map((locale) => (
              <fieldset key={locale} className={`translation-panel ${translationPanelClass}`}>
                <legend>
                  {locale === 'id'
                    ? m.project_language_id({}, { locale })
                    : m.project_language_en({}, { locale })}
                </legend>
                <form.Field name={localeFieldNames[locale].title}>
                  {(field) => (
                    <ProjectTranslationField
                      id={`${locale}-title`}
                      label={m.admin_title({}, { locale })}
                      value={field.state.value}
                      disabled={isSaving}
                      errors={field.state.meta.errors}
                      serverError={serverError(locale, 'title')}
                      onChange={(value) => {
                        field.handleChange(value)
                        markChanged()
                      }}
                    />
                  )}
                </form.Field>
                <form.Field name={localeFieldNames[locale].summary}>
                  {(field) => (
                    <ProjectTranslationField
                      id={`${locale}-summary`}
                      label={m.admin_summary({}, { locale })}
                      value={field.state.value}
                      disabled={isSaving}
                      multiline
                      errors={field.state.meta.errors}
                      serverError={serverError(locale, 'summary')}
                      onChange={(value) => {
                        field.handleChange(value)
                        markChanged()
                      }}
                    />
                  )}
                </form.Field>
                <form.Field name={localeFieldNames[locale].slug}>
                  {(field) => (
                    <ProjectTranslationField
                      id={`${locale}-slug`}
                      label={m.admin_slug({}, { locale })}
                      value={field.state.value}
                      disabled={isSaving}
                      pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                      errors={field.state.meta.errors}
                      serverError={serverError(locale, 'slug')}
                      onChange={(value) => {
                        field.handleChange(value)
                        markChanged()
                      }}
                    />
                  )}
                </form.Field>
                <form.Field name={localeFieldNames[locale].coverAlt}>
                  {(field) => (
                    <ProjectTranslationField
                      id={`${locale}-cover-alt`}
                      label={locale === 'id' ? m.media_alt_id() : m.media_alt_en()}
                      value={field.state.value}
                      disabled={isSaving}
                      errors={field.state.meta.errors}
                      serverError={serverError(locale, 'coverAlt')}
                      onChange={(value) => {
                        field.handleChange(value)
                        markChanged()
                      }}
                    />
                  )}
                </form.Field>
                <h3 className="m-0 mt-4 text-base font-semibold">{m.admin_seo_heading()}</h3>
                <form.Field name={localeFieldNames[locale].seoTitle}>
                  {(field) => (
                    <ProjectTranslationField
                      id={`${locale}-seo-title`}
                      label={m.admin_seo_title()}
                      value={field.state.value}
                      disabled={isSaving}
                      maxLength={70}
                      help={m.admin_seo_title_help()}
                      errors={field.state.meta.errors}
                      serverError={serverError(locale, 'seoTitle')}
                      onChange={(value) => {
                        field.handleChange(value)
                        markChanged()
                      }}
                    />
                  )}
                </form.Field>
                <form.Field name={localeFieldNames[locale].seoDescription}>
                  {(field) => (
                    <ProjectTranslationField
                      id={`${locale}-seo-description`}
                      label={m.admin_seo_description()}
                      value={field.state.value}
                      disabled={isSaving}
                      maxLength={160}
                      multiline
                      help={m.admin_seo_description_help()}
                      errors={field.state.meta.errors}
                      serverError={serverError(locale, 'seoDescription')}
                      onChange={(value) => {
                        field.handleChange(value)
                        markChanged()
                      }}
                    />
                  )}
                </form.Field>
                <form.Field name={localeFieldNames[locale].body}>
                  {(field) => {
                    const bodyErrorId = `${locale}-body-error`
                    const bodyServerError = serverError(locale, 'body')
                    const invalid = hasProjectFieldError(field.state.meta.errors, bodyServerError)
                    return (
                      <div>
                        <Label htmlFor={`project-${locale}-body`}>
                          {m.admin_content({}, { locale })}
                        </Label>
                        <RichEditor
                          id={`project-${locale}-body`}
                          locale={locale}
                          value={field.state.value}
                          disabled={isSaving}
                          invalid={invalid}
                          describedBy={bodyErrorId}
                          onChange={(body) => {
                            field.handleChange(body)
                            markChanged()
                          }}
                        />
                        <ProjectFieldErrors
                          id={bodyErrorId}
                          errors={field.state.meta.errors}
                          serverError={bodyServerError}
                        />
                      </div>
                    )
                  }}
                </form.Field>
              </fieldset>
            ))}
          </div>
          <div className="editor-actions mt-6 flex flex-wrap items-center gap-3 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a]:px-editorial-action-x [&_a]:py-editorial-action-y [&_button]:min-h-11">
            <Button
              className="rounded bg-editorial-ink text-editorial-paper hover:bg-editorial-ink-soft"
              type="submit"
              disabled={isSaving || isMediaUploading}
            >
              {isSaving ? m.admin_saving() : m.admin_save()}
            </Button>
            <Link
              to="/admin/projects/$projectId/preview/$locale"
              className="inline-flex min-h-11 items-center px-2 underline underline-offset-4"
              params={{ projectId, locale: 'id' }}
              aria-disabled={hasUnsavedChanges || isSaving || isMediaUploading}
              onClick={(event) => {
                if (isMediaUploadingRef.current) {
                  event.preventDefault()
                  setMessage(m.media_wait_for_upload())
                } else if (hasUnsavedChanges || isSavingRef.current) {
                  event.preventDefault()
                  setMessage(isSavingRef.current ? m.admin_saving() : m.admin_save_before_preview())
                }
              }}
            >
              {m.admin_preview()} · ID
            </Link>
            <Link
              to="/admin/projects/$projectId/preview/$locale"
              className="inline-flex min-h-11 items-center px-2 underline underline-offset-4"
              params={{ projectId, locale: 'en' }}
              aria-disabled={hasUnsavedChanges || isSaving || isMediaUploading}
              onClick={(event) => {
                if (isMediaUploadingRef.current) {
                  event.preventDefault()
                  setMessage(m.media_wait_for_upload())
                } else if (hasUnsavedChanges || isSavingRef.current) {
                  event.preventDefault()
                  setMessage(isSavingRef.current ? m.admin_saving() : m.admin_save_before_preview())
                }
              }}
            >
              {m.admin_preview()} · EN
            </Link>
            <Button
              className="rounded bg-editorial-ink text-editorial-paper hover:bg-editorial-ink-soft"
              type="button"
              disabled={hasUnsavedChanges || isSaving || isMediaUploading}
              onClick={() => void changePublication('publish')}
            >
              {m.admin_publish()}
            </Button>
            {published && (
              <Button
                className="rounded border border-editorial-rule bg-transparent text-editorial-ink hover:bg-editorial-hover"
                type="button"
                disabled={isSaving || isMediaUploading}
                onClick={() => void changePublication('unpublish')}
              >
                {m.admin_unpublish()}
              </Button>
            )}
          </div>
          {hasUnsavedChanges && !isSaving && (
            <p className={`form-status ${formStatusClass}`} role="status">
              {m.admin_unsaved_changes()}
            </p>
          )}
          <p className={`form-status ${formStatusClass}`} role="status" aria-live="polite">
            {message}
          </p>
        </form>
      )}
      {!projectId && (
        <p className={`form-status ${formStatusClass}`} role="status">
          {message}
        </p>
      )}
      {projectId && (
        <ProjectDeleteAction
          projectId={projectId}
          disabled={isSaving || isMediaUploading}
          onDeleted={returnToProjectList}
        />
      )}
    </section>
  )
}
