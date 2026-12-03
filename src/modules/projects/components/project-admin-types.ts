export type ProjectLocale = 'id' | 'en'
export type TranslationField =
  'title' | 'summary' | 'slug' | 'body' | 'coverAlt' | 'seoTitle' | 'seoDescription'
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
  id: TranslationDraft
  en: TranslationDraft
}
export type ProjectServerFieldError = {
  locale: ProjectLocale
  field: TranslationField
  message: string
}
