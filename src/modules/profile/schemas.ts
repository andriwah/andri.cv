import { z } from 'zod'

const localeTextSchema = z.object({
  id: z.string().max(1200),
  en: z.string().max(1200),
})

const educationEntrySchema = z.object({
  institution: z.string().max(120),
  program: z.object({ id: z.string().max(160), en: z.string().max(160) }),
  period: z.object({ id: z.string().max(80), en: z.string().max(80) }),
})

const contactUrlSchema = (host: string) =>
  z
    .string()
    .max(300)
    .refine((value) => {
      if (!value) return true
      try {
        const url = new URL(value)
        return (
          url.protocol === 'https:' && (url.hostname === host || url.hostname.endsWith('.' + host))
        )
      } catch {
        return false
      }
    }, `Masukkan URL https yang valid untuk ${host}.`)

export const profileDraftSchema = z.object({
  name: z.string().max(100),
  location: z.string().max(120),
  headline: localeTextSchema,
  intro: localeTextSchema,
  employer: z.string().max(120),
  role: localeTextSchema,
  companyPeriod: z.object({ id: z.string().max(80), en: z.string().max(80) }),
  fullStackSince: z.string().max(80),
  contribution: localeTextSchema,
  education: z.array(educationEntrySchema).max(2),
  stack: z.array(z.string().max(40)).max(6),
  contact: z.object({
    email: z.union([z.literal(''), z.string().email().max(254)]),
    linkedin: contactUrlSchema('linkedin.com'),
    github: contactUrlSchema('github.com'),
  }),
})

export const profileAdminDraftSchema = profileDraftSchema.extend({
  cvMediaId: z.string().uuid().nullable(),
})

export const profileDraftInputSchema = profileDraftSchema.extend({
  cvMediaId: z.string().uuid().nullable().optional(),
})

export type ProfileContent = z.infer<typeof profileDraftSchema>
export type ProfileLocale = 'id' | 'en'

export const emptyProfileDraft = (): ProfileContent => ({
  name: '',
  location: '',
  headline: { id: '', en: '' },
  intro: { id: '', en: '' },
  employer: '',
  role: { id: '', en: '' },
  companyPeriod: { id: '', en: '' },
  fullStackSince: '',
  contribution: { id: '', en: '' },
  education: [
    { institution: '', program: { id: '', en: '' }, period: { id: '', en: '' } },
    { institution: '', program: { id: '', en: '' }, period: { id: '', en: '' } },
  ],
  stack: [],
  contact: { email: '', linkedin: '', github: '' },
})

export const getProfilePublishErrors = (content: ProfileContent) => {
  const errors: Array<{ locale: ProfileLocale; field: string; message: string }> = []
  const addRequiredError = (locale: ProfileLocale, field: string, label: string) => {
    errors.push({
      locale,
      field,
      message:
        locale === 'id'
          ? `Lengkapi ${label} Bahasa Indonesia sebelum publish.`
          : `Complete the English ${label} before publishing.`,
    })
  }
  for (const locale of ['id', 'en'] as const) {
    for (const [field, value, label] of [
      ['headline', content.headline[locale], 'headline'],
      ['intro', content.intro[locale], 'intro'],
      ['role', content.role[locale], 'jabatan'],
      ['contribution', content.contribution[locale], 'ringkasan kontribusi'],
      ['companyPeriod', content.companyPeriod[locale], 'masa kerja perusahaan'],
    ]) {
      if (!value.trim()) addRequiredError(locale, field, label)
    }
    for (const [index, item] of content.education.entries()) {
      const isEmptyEntry =
        !item.institution.trim() &&
        !item.program.id.trim() &&
        !item.program.en.trim() &&
        !item.period.id.trim() &&
        !item.period.en.trim()
      if (isEmptyEntry) continue
      if (!item.institution.trim())
        addRequiredError(locale, `education.${index}.institution`, 'institusi pendidikan')
      if (!item.program[locale].trim())
        addRequiredError(locale, `education.${index}.program`, 'program pendidikan')
    }
  }
  if (
    content.education.every(
      (item) => !item.institution.trim() && !item.program.id.trim() && !item.program.en.trim(),
    )
  )
    for (const locale of ['id', 'en'] as const)
      addRequiredError(locale, 'education', 'pendidikan atau pelatihan')
  for (const [field, value] of [
    ['name', content.name],
    ['location', content.location],
    ['employer', content.employer],
    ['fullStackSince', content.fullStackSince],
  ]) {
    if (!value.trim())
      for (const locale of ['id', 'en'] as const)
        errors.push({
          locale,
          field,
          message:
            locale === 'id'
              ? `Lengkapi ${field} sebelum publish.`
              : `Complete ${field} before publishing.`,
        })
  }
  if (content.stack.length === 0)
    for (const locale of ['id', 'en'] as const)
      errors.push({
        locale,
        field: 'stack',
        message: locale === 'id' ? 'Tambahkan stack saat ini.' : 'Add the current stack.',
      })
  return errors
}

export const parseProfileLocale = (value: unknown): ProfileLocale | null =>
  value === 'id' || value === 'en' ? value : null
