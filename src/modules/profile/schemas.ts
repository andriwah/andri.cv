import { z } from 'zod'

const localeTextSchema = z.object({
  id: z.string().max(1200),
  en: z.string().max(1200),
})
const homeDisplayTitleSchema = z
  .object({
    id: z.string().max(64),
    en: z.string().max(64),
  })
  .default({ id: '', en: '' })
const publicIdentitySchema = z
  .object({
    id: z.string().max(80),
    en: z.string().max(80),
  })
  .default({ id: 'Software Engineer', en: 'Software Engineer' })
const publicCountrySchema = z
  .object({
    id: z.string().max(80),
    en: z.string().max(80),
  })
  .default({ id: 'Indonesia', en: 'Indonesia' })
export const countryFlagCodes = [
  'ID',
  'AU',
  'BR',
  'CA',
  'DE',
  'FR',
  'GB',
  'IN',
  'JP',
  'KR',
  'MY',
  'NL',
  'SG',
  'US',
] as const
const countryFlagCodeSchema = z.enum(countryFlagCodes).default('ID')
const homeImageAltSchema = z
  .object({
    id: z.string().max(180),
    en: z.string().max(180),
  })
  .default({ id: '', en: '' })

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
  homeDisplayTitle: homeDisplayTitleSchema,
  publicIdentity: publicIdentitySchema,
  publicCountry: publicCountrySchema,
  countryFlagCode: countryFlagCodeSchema,
  logoMode: z.enum(['text', 'image']).default('text'),
  logoText: z.string().max(100).default(''),
  homeImageOneAlt: homeImageAltSchema,
  homeImageTwoAlt: homeImageAltSchema,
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
  logoLightMediaId: z.string().uuid().nullable().default(null),
  logoDarkMediaId: z.string().uuid().nullable().default(null),
  homeImageOneMediaId: z.string().uuid().nullable().default(null),
  homeImageTwoMediaId: z.string().uuid().nullable().default(null),
})

export const profileFormSchema = profileDraftSchema.extend({
  homeDisplayTitle: z.object({ id: z.string().max(64), en: z.string().max(64) }),
  publicIdentity: z.object({ id: z.string().max(80), en: z.string().max(80) }),
  publicCountry: z.object({ id: z.string().max(80), en: z.string().max(80) }),
  countryFlagCode: z.enum(countryFlagCodes),
  logoMode: z.enum(['text', 'image']),
  logoText: z.string().max(100),
  homeImageOneAlt: z.object({ id: z.string().max(180), en: z.string().max(180) }),
  homeImageTwoAlt: z.object({ id: z.string().max(180), en: z.string().max(180) }),
})

export const profileDraftInputSchema = profileDraftSchema.extend({
  cvMediaId: z.string().uuid().nullable().optional(),
  logoLightMediaId: z.string().uuid().nullable().optional(),
  logoDarkMediaId: z.string().uuid().nullable().optional(),
  homeImageOneMediaId: z.string().uuid().nullable().optional(),
  homeImageTwoMediaId: z.string().uuid().nullable().optional(),
})

export type ProfileContent = z.infer<typeof profileDraftSchema>
export type ProfileMediaReferences = {
  cvMediaId: string | null
  logoLightMediaId: string | null
  logoDarkMediaId: string | null
  homeImageOneMediaId: string | null
  homeImageTwoMediaId: string | null
}
export type ProfileAdminDraft = ProfileContent & ProfileMediaReferences
export type ProfileLocale = 'id' | 'en'

export const emptyProfileMediaReferences = (): ProfileMediaReferences => ({
  cvMediaId: null,
  logoLightMediaId: null,
  logoDarkMediaId: null,
  homeImageOneMediaId: null,
  homeImageTwoMediaId: null,
})

export const emptyProfileDraft = (): ProfileContent => ({
  name: '',
  homeDisplayTitle: { id: '', en: '' },
  publicIdentity: { id: 'Software Engineer', en: 'Software Engineer' },
  publicCountry: { id: 'Indonesia', en: 'Indonesia' },
  countryFlagCode: 'ID',
  logoMode: 'text',
  logoText: '',
  homeImageOneAlt: { id: '', en: '' },
  homeImageTwoAlt: { id: '', en: '' },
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

export const getProfilePublishErrors = (content: ProfileContent, media: ProfileMediaReferences) => {
  const errors: Array<{ locale: ProfileLocale; field: string; message: string }> = []
  const addRequiredError = (
    locale: ProfileLocale,
    field: string,
    label: string | { id: string; en: string },
  ) => {
    const localizedLabel = typeof label === 'string' ? label : label[locale]
    errors.push({
      locale,
      field,
      message:
        locale === 'id'
          ? `Lengkapi ${localizedLabel} Bahasa Indonesia sebelum publish.`
          : `Complete the English ${localizedLabel} before publishing.`,
    })
  }
  for (const locale of ['id', 'en'] as const) {
    if (!content.publicIdentity[locale].trim())
      addRequiredError(locale, 'publicIdentity', { id: 'identitas publik', en: 'public identity' })
    if (!content.publicCountry[locale].trim())
      addRequiredError(locale, 'publicCountry', { id: 'nama negara', en: 'country name' })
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
  for (const [field, mediaId, altText] of [
    ['homeImageOneAlt', media.homeImageOneMediaId, content.homeImageOneAlt],
    ['homeImageTwoAlt', media.homeImageTwoMediaId, content.homeImageTwoAlt],
  ] as const) {
    if (!mediaId) continue
    for (const locale of ['id', 'en'] as const) {
      if (altText[locale].trim()) continue
      errors.push({
        locale,
        field: `${field}.${locale}`,
        message:
          locale === 'id'
            ? 'Isi teks alternatif gambar Home dalam Bahasa Indonesia.'
            : 'Add English alt text for this home image.',
      })
    }
  }
  if (media.homeImageOneMediaId && media.homeImageOneMediaId === media.homeImageTwoMediaId)
    for (const locale of ['id', 'en'] as const)
      errors.push({
        locale,
        field: 'homeImageTwoMediaId',
        message:
          locale === 'id'
            ? 'Pilih gambar kedua yang berbeda.'
            : 'Choose a different image for the second slot.',
      })
  return errors
}

export const parseProfileLocale = (value: unknown): ProfileLocale | null =>
  value === 'id' || value === 'en' ? value : null
