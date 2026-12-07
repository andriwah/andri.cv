import { z } from 'zod'

const localeSchema = z.enum(['id', 'en'])

const isHttpsUrl = (value: string) => {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

const websiteUrlSchema = z
  .string()
  .trim()
  .max(300)
  .refine((value) => value === '' || isHttpsUrl(value), 'Website harus URL https yang valid.')

const githubUrlSchema = z
  .string()
  .trim()
  .max(300)
  .refine(
    (value) => value === '' || /^https:\/\/github\.com\/[^\s]+$/i.test(value),
    'GitHub harus URL https://github.com yang valid.',
  )

const draftMessages = {
  id: {
    title: 'Judul maksimal 120 karakter.',
    summary: 'Ringkasan maksimal 320 karakter.',
    slugLength: 'Slug maksimal 80 karakter.',
    slugFormat: 'Gunakan huruf kecil, angka, dan tanda hubung.',
    body: 'Isi editor tidak valid.',
  },
  en: {
    title: 'Title must be 120 characters or fewer.',
    summary: 'Summary must be 320 characters or fewer.',
    slugLength: 'Slug must be 80 characters or fewer.',
    slugFormat: 'Use lowercase letters, numbers, and hyphens.',
    body: 'Editor content is invalid.',
  },
} as const

const translationSchemaFor = (locale: 'id' | 'en') => {
  const messages = draftMessages[locale]
  return z.object({
    locale: z.literal(locale),
    title: z.string().trim().max(120, messages.title),
    summary: z.string().trim().max(320, messages.summary),
    slug: z
      .string()
      .trim()
      .max(80, messages.slugLength)
      .refine(
        (slug) => slug === '' || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug),
        messages.slugFormat,
      ),
    coverAlt: z
      .string()
      .trim()
      .max(
        160,
        locale === 'id'
          ? 'Alt maksimal 160 karakter.'
          : 'Alt text must be 160 characters or fewer.',
      )
      .default(''),
    seoTitle: z
      .string()
      .trim()
      .max(
        70,
        locale === 'id'
          ? 'Judul SEO maksimal 70 karakter.'
          : 'SEO title must be 70 characters or fewer.',
      )
      .default(''),
    seoDescription: z
      .string()
      .trim()
      .max(
        160,
        locale === 'id'
          ? 'Deskripsi SEO maksimal 160 karakter.'
          : 'SEO description must be 160 characters or fewer.',
      )
      .default(''),
    body: z.unknown().refine((value) => parseEditorDocument(value) !== null, messages.body),
  })
}

export const projectTranslationSchema = z.discriminatedUnion('locale', [
  translationSchemaFor('id'),
  translationSchemaFor('en'),
])

const formTranslationSchema = (locale: 'id' | 'en') => {
  const schema = translationSchemaFor(locale)
  return schema.omit({ locale: true }).extend({
    coverAlt: z
      .string()
      .trim()
      .max(
        160,
        locale === 'id'
          ? 'Alt maksimal 160 karakter.'
          : 'Alt text must be 160 characters or fewer.',
      ),
    seoTitle: z
      .string()
      .trim()
      .max(
        70,
        locale === 'id'
          ? 'Judul SEO maksimal 70 karakter.'
          : 'SEO title must be 70 characters or fewer.',
      ),
    seoDescription: z
      .string()
      .trim()
      .max(
        160,
        locale === 'id'
          ? 'Deskripsi SEO maksimal 160 karakter.'
          : 'SEO description must be 160 characters or fewer.',
      ),
  })
}

export const projectDraftFormSchema = z.object({
  featured: z.boolean(),
  coverMediaId: z.string().uuid().nullable(),
  websiteUrl: websiteUrlSchema,
  githubUrl: githubUrlSchema,
  showWebsite: z.boolean(),
  showGithub: z.boolean(),
  id: formTranslationSchema('id'),
  en: formTranslationSchema('en'),
})

export const createProjectSchema = z.object({ featured: z.boolean().default(false) })

export const projectOrderSchema = z
  .object({ projectIds: z.array(z.string().uuid()).max(500) })
  .refine(({ projectIds }) => new Set(projectIds).size === projectIds.length)

export const updateProjectSchema = z.object({
  featured: z.boolean(),
  coverMediaId: z.string().uuid().nullable().optional(),
  websiteUrl: websiteUrlSchema.optional(),
  githubUrl: githubUrlSchema.optional(),
  showWebsite: z.boolean().optional(),
  showGithub: z.boolean().optional(),
  translations: z.array(projectTranslationSchema).length(2),
})

export const localeParamSchema = localeSchema

const editorNodeTypes = new Set([
  'doc',
  'paragraph',
  'heading',
  'text',
  'bulletList',
  'orderedList',
  'listItem',
  'blockquote',
  'hardBreak',
  'horizontalRule',
  'codeBlock',
])
const editorMarkTypes = new Set(['bold', 'italic', 'strike', 'code', 'link'])

export type EditorNode = {
  type: string
  text?: string
  attrs?: Record<string, string | number | boolean | null>
  marks?: Array<{ type: string; attrs?: Record<string, string> }>
  content?: EditorNode[]
}

export type EditorDocument = { type: 'doc'; content: EditorNode[] }

export const parseEditorDocument = (value: unknown): EditorDocument | null => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  const root = value as Record<string, unknown>
  if (root.type !== 'doc' || !Array.isArray(root.content)) return null

  const parseNode = (candidate: unknown, depth: number): EditorNode | null => {
    if (
      depth > 20 ||
      typeof candidate !== 'object' ||
      candidate === null ||
      Array.isArray(candidate)
    )
      return null
    const node = candidate as Record<string, unknown>
    if (typeof node.type !== 'string' || !editorNodeTypes.has(node.type)) return null
    if (node.type === 'text' && typeof node.text !== 'string') return null
    if (node.text !== undefined && typeof node.text !== 'string') return null
    if (node.content !== undefined && !Array.isArray(node.content)) return null
    const attrs = node.attrs
    if (
      attrs !== undefined &&
      (typeof attrs !== 'object' || attrs === null || Array.isArray(attrs))
    )
      return null
    const attrsRecord =
      attrs && typeof attrs === 'object' ? (attrs as Record<string, unknown>) : null
    if (
      attrsRecord &&
      Object.values(attrsRecord).some(
        (entry) =>
          entry !== null &&
          typeof entry !== 'string' &&
          typeof entry !== 'number' &&
          typeof entry !== 'boolean',
      )
    )
      return null
    if (node.type === 'heading') {
      const level = attrsRecord?.level
      if (level !== 2 && level !== 3) return null
    }
    if (node.type === 'link') return null
    const marksValue = node.marks
    if (marksValue !== undefined && !Array.isArray(marksValue)) return null
    const marks: EditorNode['marks'] = []
    for (const markValue of (marksValue ?? []) as unknown[]) {
      if (typeof markValue !== 'object' || markValue === null || Array.isArray(markValue))
        return null
      const mark = markValue as Record<string, unknown>
      if (typeof mark.type !== 'string' || !editorMarkTypes.has(mark.type)) return null
      let markAttrs: Record<string, string> | undefined
      if (mark.type === 'link') {
        if (
          typeof mark.attrs !== 'object' ||
          mark.attrs === null ||
          Array.isArray(mark.attrs) ||
          Object.keys(mark.attrs).some((key) => key !== 'href')
        )
          return null
        const href = (mark.attrs as Record<string, unknown>).href
        if (
          typeof href !== 'string' ||
          (!/^(https?:|mailto:)/.test(href) && !(href.startsWith('/') && !href.startsWith('//')))
        )
          return null
        markAttrs = { href }
      } else if (mark.attrs !== undefined) return null
      marks.push(markAttrs ? { type: mark.type, attrs: markAttrs } : { type: mark.type })
    }
    const content: EditorNode[] = []
    for (const child of (node.content ?? []) as unknown[]) {
      const parsed = parseNode(child, depth + 1)
      if (!parsed) return null
      content.push(parsed)
    }
    if (node.type === 'text')
      return { type: node.type, text: node.text as string, ...(marks.length > 0 ? { marks } : {}) }
    return {
      type: node.type,
      ...(attrs && typeof attrs === 'object'
        ? { attrs: attrs as Record<string, string | number | boolean | null> }
        : {}),
      ...(marks.length > 0 ? { marks } : {}),
      ...(node.content !== undefined ? { content } : {}),
    }
  }

  const content: EditorNode[] = []
  for (const node of root.content) {
    const parsed = parseNode(node, 0)
    if (!parsed) return null
    content.push(parsed)
  }
  return { type: 'doc', content }
}

export const validateDraftTranslations = (value: unknown) => {
  const parsed = updateProjectSchema.safeParse(value)
  if (!parsed.success)
    return {
      success: false as const,
      status: 400 as const,
      errors: parsed.error.issues.map((issue) => {
        const rootField = issue.path[0]
        if (rootField === 'websiteUrl' || rootField === 'githubUrl')
          return { locale: 'id' as const, field: rootField, message: issue.message }
        const translationIndex = issue.path[1]
        const translation =
          typeof translationIndex === 'number' &&
          typeof value === 'object' &&
          value !== null &&
          'translations' in value &&
          Array.isArray(value.translations)
            ? value.translations[translationIndex]
            : null
        const locale =
          typeof translation === 'object' &&
          translation !== null &&
          'locale' in translation &&
          (translation.locale === 'id' || translation.locale === 'en')
            ? translation.locale
            : 'id'
        const fieldValue = issue.path.at(-1)
        const field =
          fieldValue === 'title' ||
          fieldValue === 'summary' ||
          fieldValue === 'slug' ||
          fieldValue === 'body' ||
          fieldValue === 'coverAlt' ||
          fieldValue === 'seoTitle' ||
          fieldValue === 'seoDescription'
            ? fieldValue
            : 'title'
        return { locale, field, message: issue.message }
      }),
    }
  const locales = new Set(parsed.data.translations.map((translation) => translation.locale))
  if (locales.size !== 2)
    return {
      success: false as const,
      status: 400 as const,
      errors: [{ locale: 'id' as const, field: 'title' as const, message: 'Isi kedua bahasa.' }],
    }
  return { success: true as const, data: parsed.data }
}
