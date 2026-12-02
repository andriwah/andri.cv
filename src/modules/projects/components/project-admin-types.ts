export type ProjectLocale = 'id' | 'en'
export type TranslationField = 'title' | 'summary' | 'slug' | 'body'
export type TranslationDraft = {
  title: string
  summary: string
  slug: string
  body: unknown
}
export type ProjectFormValues = {
  featured: boolean
  id: TranslationDraft
  en: TranslationDraft
}
export type ProjectServerFieldError = {
  locale: ProjectLocale
  field: TranslationField
  message: string
}
