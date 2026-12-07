import { m } from '../../../paraglide/messages.js'
import type {
  ProjectFormValues,
  ProjectLocale,
  ProjectServerFieldError,
  TranslationDraft,
  TranslationField,
} from './project-admin-types'

const emptyDocument = { type: 'doc', content: [{ type: 'paragraph' }] }

const emptyTranslation = (): TranslationDraft => ({
  title: '',
  summary: '',
  slug: '',
  coverAlt: '',
  seoTitle: '',
  seoDescription: '',
  body: emptyDocument,
})

export const emptyProjectFormValues = (): ProjectFormValues => ({
  featured: false,
  coverMediaId: null,
  websiteUrl: '',
  githubUrl: '',
  showWebsite: true,
  showGithub: true,
  id: emptyTranslation(),
  en: emptyTranslation(),
})

const parseServerFieldErrors = (value: unknown): ProjectServerFieldError[] => {
  if (typeof value !== 'object' || value === null || !('fields' in value)) return []
  if (!Array.isArray(value.fields)) return []
  const errors: ProjectServerFieldError[] = []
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
        field.field !== 'body' &&
        field.field !== 'coverAlt' &&
        field.field !== 'seoTitle' &&
        field.field !== 'seoDescription' &&
        field.field !== 'websiteUrl' &&
        field.field !== 'githubUrl') ||
      !('message' in field) ||
      typeof field.message !== 'string'
    )
      return []
    errors.push({ locale: field.locale, field: field.field, message: field.message })
  }
  return errors
}

const parseProjectDraft = (value: unknown, expectedId: string) => {
  if (typeof value !== 'object' || value === null) return null
  if (
    !('id' in value) ||
    value.id !== expectedId ||
    !('featured' in value) ||
    typeof value.featured !== 'boolean' ||
    !('published' in value) ||
    typeof value.published !== 'boolean' ||
    !('draftCoverMediaId' in value) ||
    !(typeof value.draftCoverMediaId === 'string' || value.draftCoverMediaId === null) ||
    !('draftWebsiteUrl' in value) ||
    !(typeof value.draftWebsiteUrl === 'string' || value.draftWebsiteUrl === null) ||
    !('draftGithubUrl' in value) ||
    !(typeof value.draftGithubUrl === 'string' || value.draftGithubUrl === null) ||
    !('draftShowWebsite' in value) ||
    typeof value.draftShowWebsite !== 'boolean' ||
    !('draftShowGithub' in value) ||
    typeof value.draftShowGithub !== 'boolean' ||
    !('translations' in value) ||
    !Array.isArray(value.translations)
  )
    return null
  const translations: Array<TranslationDraft & { locale: ProjectLocale }> = []
  for (const translation of value.translations) {
    if (
      typeof translation !== 'object' ||
      translation === null ||
      !('locale' in translation) ||
      (translation.locale !== 'id' && translation.locale !== 'en') ||
      !('title' in translation) ||
      typeof translation.title !== 'string' ||
      !('summary' in translation) ||
      typeof translation.summary !== 'string' ||
      !('slug' in translation) ||
      typeof translation.slug !== 'string' ||
      !('coverAlt' in translation) ||
      typeof translation.coverAlt !== 'string' ||
      !('seoTitle' in translation) ||
      typeof translation.seoTitle !== 'string' ||
      !('seoDescription' in translation) ||
      typeof translation.seoDescription !== 'string' ||
      !('body' in translation)
    )
      return null
    translations.push({
      locale: translation.locale,
      title: translation.title,
      summary: translation.summary,
      slug: translation.slug,
      coverAlt: translation.coverAlt,
      seoTitle: translation.seoTitle,
      seoDescription: translation.seoDescription,
      body: translation.body,
    })
  }
  return {
    featured: value.featured,
    published: value.published,
    draftCoverMediaId: value.draftCoverMediaId,
    draftWebsiteUrl: value.draftWebsiteUrl,
    draftGithubUrl: value.draftGithubUrl,
    draftShowWebsite: value.draftShowWebsite,
    draftShowGithub: value.draftShowGithub,
    translations,
  }
}

export const loadProjectDraft = async (projectId: string) => {
  try {
    const response = await fetch(`/api/admin/projects/${projectId}`, { cache: 'no-store' })
    const draft = parseProjectDraft(await response.json(), projectId)
    if (!response.ok || !draft) throw new Error(m.project_load_error())
    return {
      values: {
        featured: draft.featured,
        coverMediaId: draft.draftCoverMediaId,
        websiteUrl: draft.draftWebsiteUrl ?? '',
        githubUrl: draft.draftGithubUrl ?? '',
        showWebsite: draft.draftShowWebsite,
        showGithub: draft.draftShowGithub,
        id: { ...emptyTranslation(), ...draft.translations.find((item) => item.locale === 'id') },
        en: { ...emptyTranslation(), ...draft.translations.find((item) => item.locale === 'en') },
      } satisfies ProjectFormValues,
      published: draft.published,
    }
  } catch {
    throw new Error(m.project_load_error())
  }
}

export const saveProjectDraft = async (projectId: string, values: ProjectFormValues) => {
  let response: Response
  let result: unknown
  try {
    response = await fetch(`/api/admin/projects/${projectId}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        featured: values.featured,
        coverMediaId: values.coverMediaId,
        websiteUrl: values.websiteUrl,
        githubUrl: values.githubUrl,
        showWebsite: values.showWebsite,
        showGithub: values.showGithub,
        translations: [
          { locale: 'id', ...values.id },
          { locale: 'en', ...values.en },
        ],
      }),
    })
    result = await response.json()
  } catch {
    throw new Error(m.project_save_error())
  }
  if (response.ok) return { fieldErrors: [] }
  const fieldErrors = parseServerFieldErrors(result)
  if (fieldErrors.length > 0) return { fieldErrors }
  throw new Error(m.project_save_error())
}

export const changeProjectPublication = async (
  projectId: string,
  action: 'publish' | 'unpublish',
) => {
  let response: Response
  let result: unknown
  try {
    response = await fetch(`/api/admin/projects/${projectId}/${action}`, { method: 'POST' })
    result = await response.json()
  } catch {
    throw new Error(m.project_publication_error())
  }
  if (response.ok) return { fieldErrors: [] }
  const fieldErrors = parseServerFieldErrors(result)
  if (fieldErrors.length > 0) return { fieldErrors }
  throw new Error(m.project_publication_error())
}

export const createAdminProject = async () => {
  let result: unknown
  try {
    const response = await fetch('/api/admin/projects', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ featured: false }),
    })
    result = await response.json()
    if (
      !response.ok ||
      typeof result !== 'object' ||
      result === null ||
      !('id' in result) ||
      typeof result.id !== 'string'
    )
      throw new Error(m.project_create_error())
    return result.id
  } catch {
    throw new Error(m.project_create_error())
  }
}

export const findServerFieldError = (
  errors: ProjectServerFieldError[],
  locale: ProjectLocale,
  field: TranslationField,
) => errors.find((error) => error.locale === locale && error.field === field)?.message
