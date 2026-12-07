export type ProjectLocale = 'id' | 'en'
export type TranslationField =
  'title' | 'summary' | 'slug' | 'body' | 'coverAlt' | 'seoTitle' | 'seoDescription'
export type LinkField = 'websiteUrl' | 'githubUrl'
export type TranslationDraft = {
  title: string
  summary: string
  slug: string
  coverAlt: string
  seoTitle: string
  seoDescription: string
  body: unknown
}
export type ProjectFormValues = {
  featured: boolean
  coverMediaId: string | null
  websiteUrl: string
  githubUrl: string
  showWebsite: boolean
  showGithub: boolean
  id: TranslationDraft
  en: TranslationDraft
}
export type ProjectServerFieldError = {
  locale: ProjectLocale
  field: TranslationField | LinkField
  message: string
}
