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

const shortLocaleTextSchema = z.object({
  id: z.string().max(80),
  en: z.string().max(80),
})

const roleCompanyTextSchema = z.object({
  id: z.string().max(120),
  en: z.string().max(120),
})

export const techStackCategoryIds = ['frontend', 'backend', 'architecture', 'infra'] as const
export type TechStackCategoryId = (typeof techStackCategoryIds)[number]

const techStackRowSchema = z.object({
  id: z.enum(techStackCategoryIds),
  label: shortLocaleTextSchema,
  items: z.array(z.string().max(60)).max(8),
})

export const techStackSchema = z.tuple([
  techStackRowSchema.extend({ id: z.literal('frontend') }),
  techStackRowSchema.extend({ id: z.literal('backend') }),
  techStackRowSchema.extend({ id: z.literal('architecture') }),
  techStackRowSchema.extend({ id: z.literal('infra') }),
])

export type TechStackRow = z.infer<typeof techStackSchema>[number]
export const emptyTechStack = (): z.infer<typeof techStackSchema> => [
  { id: 'frontend', label: { id: '', en: '' }, items: [] },
  { id: 'backend', label: { id: '', en: '' }, items: [] },
  { id: 'architecture', label: { id: '', en: '' }, items: [] },
  { id: 'infra', label: { id: '', en: '' }, items: [] },
]

const experienceEntrySchema = z.object({
  id: z.string().min(1).max(100),
  period: shortLocaleTextSchema,
  role: roleCompanyTextSchema,
  company: roleCompanyTextSchema,
  description: localeTextSchema,
})

export const experienceSchema = z.array(experienceEntrySchema).max(12)
export type ExperienceEntry = z.infer<typeof experienceEntrySchema>

const contactButtonKinds = ['email', 'github', 'linkedin', 'cv', 'custom'] as const
export type ContactButtonKind = (typeof contactButtonKinds)[number]
const contactButtonSchema = z.object({
  id: z.string().min(1).max(100),
  label: shortLocaleTextSchema,
  kind: z.enum(contactButtonKinds),
  href: z.string().max(300),
  enabled: z.boolean(),
})
const isEmailValue = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
const isHttpsUrlValue = (value: string) => {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}
const matchesHostValue = (value: string, host: string) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && (url.hostname === host || url.hostname.endsWith(`.${host}`))
  } catch {
    return false
  }
}
export const contactButtonsSchema = z
  .array(contactButtonSchema)
  .max(6)
  .superRefine((buttons, context) => {
    buttons.forEach((button, index) => {
      if (!button.enabled || button.kind === 'cv') return
      const valid =
        button.kind === 'email'
          ? isEmailValue(button.href)
          : button.kind === 'github'
            ? matchesHostValue(button.href, 'github.com')
            : button.kind === 'linkedin'
              ? matchesHostValue(button.href, 'linkedin.com')
              : isHttpsUrlValue(button.href)
      if (!valid)
        context.addIssue({
          code: 'custom',
          path: [index, 'href'],
          message:
            button.kind === 'email'
              ? 'Isi alamat email yang valid untuk tombol Email.'
              : button.kind === 'custom'
                ? 'Isi URL https yang valid untuk tombol kustom.'
                : `Isi URL https://${button.kind}.com yang valid.`,
        })
    })
  })
export type ContactButton = z.infer<typeof contactButtonSchema>

export const defaultContactButtons = (): ContactButton[] => [
  {
    id: 'default-email',
    label: { id: 'Email saya', en: 'Email me' },
    kind: 'email',
    href: '',
    enabled: false,
  },
  {
    id: 'default-github',
    label: { id: 'GitHub', en: 'GitHub' },
    kind: 'github',
    href: '',
    enabled: false,
  },
  {
    id: 'default-linkedin',
    label: { id: 'LinkedIn', en: 'LinkedIn' },
    kind: 'linkedin',
    href: '',
    enabled: false,
  },
]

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
  projectsDescription: localeTextSchema.default({ id: '', en: '' }),
  publicIdentity: publicIdentitySchema,
  publicCountry: publicCountrySchema,
  countryFlagCode: countryFlagCodeSchema,
  logoMode: z.enum(['text', 'image']).default('text'),
  logoText: z.string().max(100).default(''),
  homeImageOneAlt: homeImageAltSchema,
  homeImageTwoAlt: homeImageAltSchema,
  techStack: techStackSchema.default(emptyTechStack()),
  experience: experienceSchema.default([]),
  contactButtons: contactButtonsSchema.default(defaultContactButtons()),
  location: z.string().max(120),
  headline: localeTextSchema,
  intro: localeTextSchema,
  employer: z.string().max(120),
  role: localeTextSchema,
  companyPeriod: z.object({ id: z.string().max(80), en: z.string().max(80) }),
  contribution: localeTextSchema,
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
  homeMapMediaId: z.string().uuid().nullable().default(null),
})

export const profileFormSchema = profileDraftSchema.extend({
  homeDisplayTitle: z.object({ id: z.string().max(64), en: z.string().max(64) }),
  projectsDescription: z.object({ id: z.string().max(1200), en: z.string().max(1200) }),
  publicIdentity: z.object({ id: z.string().max(80), en: z.string().max(80) }),
  publicCountry: z.object({ id: z.string().max(80), en: z.string().max(80) }),
  countryFlagCode: z.enum(countryFlagCodes),
  logoMode: z.enum(['text', 'image']),
  logoText: z.string().max(100),
  homeImageOneAlt: z.object({ id: z.string().max(180), en: z.string().max(180) }),
  homeImageTwoAlt: z.object({ id: z.string().max(180), en: z.string().max(180) }),
  techStack: techStackSchema,
  experience: experienceSchema,
  contactButtons: contactButtonsSchema,
})

export const profileDraftInputSchema = profileDraftSchema.extend({
  cvMediaId: z.string().uuid().nullable().optional(),
  logoLightMediaId: z.string().uuid().nullable().optional(),
  logoDarkMediaId: z.string().uuid().nullable().optional(),
  homeImageOneMediaId: z.string().uuid().nullable().optional(),
  homeImageTwoMediaId: z.string().uuid().nullable().optional(),
  homeMapMediaId: z.string().uuid().nullable().optional(),
})

export type ProfileContent = z.infer<typeof profileDraftSchema>
export type ProfileMediaReferences = {
  cvMediaId: string | null
  logoLightMediaId: string | null
  logoDarkMediaId: string | null
  homeImageOneMediaId: string | null
  homeImageTwoMediaId: string | null
  homeMapMediaId: string | null
}
export type ProfileAdminDraft = ProfileContent & ProfileMediaReferences
export type ProfileLocale = 'id' | 'en'

export const emptyProfileMediaReferences = (): ProfileMediaReferences => ({
  cvMediaId: null,
  logoLightMediaId: null,
  logoDarkMediaId: null,
  homeImageOneMediaId: null,
  homeImageTwoMediaId: null,
  homeMapMediaId: null,
})

export const emptyProfileDraft = (): ProfileContent => ({
  name: '',
  homeDisplayTitle: { id: '', en: '' },
  projectsDescription: { id: '', en: '' },
  publicIdentity: { id: 'Software Engineer', en: 'Software Engineer' },
  publicCountry: { id: 'Indonesia', en: 'Indonesia' },
  countryFlagCode: 'ID',
  logoMode: 'text',
  logoText: '',
  homeImageOneAlt: { id: '', en: '' },
  homeImageTwoAlt: { id: '', en: '' },
  techStack: emptyTechStack(),
  experience: [],
  contactButtons: defaultContactButtons(),
  location: '',
  headline: { id: '', en: '' },
  intro: { id: '', en: '' },
  employer: '',
  role: { id: '', en: '' },
  companyPeriod: { id: '', en: '' },
  contribution: { id: '', en: '' },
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
  }
  for (const [field, value] of [
    ['name', content.name],
    ['location', content.location],
    ['employer', content.employer],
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
  for (const [index, button] of content.contactButtons.entries()) {
    if (!button.enabled) continue
    if (button.kind === 'cv') {
      if (!media.cvMediaId)
        errors.push({
          locale: 'id',
          field: 'cvMediaId',
          message: 'Unggah CV sebelum mengaktifkan tombol CV.',
        })
      continue
    }
    const valid =
      button.kind === 'email'
        ? isEmailValue(button.href)
        : button.kind === 'github'
          ? matchesHostValue(button.href, 'github.com')
          : button.kind === 'linkedin'
            ? matchesHostValue(button.href, 'linkedin.com')
            : isHttpsUrlValue(button.href)
    if (!valid)
      errors.push({
        locale: 'id',
        field: `contactButtons.${index}.href`,
        message:
          button.kind === 'email'
            ? 'Isi alamat email yang valid untuk tombol Email.'
            : button.kind === 'custom'
              ? 'Isi URL https yang valid untuk tombol kustom.'
              : `Isi URL https://${button.kind}.com yang valid.`,
      })
  }
  return errors
}

export const parseProfileLocale = (value: unknown): ProfileLocale | null =>
  value === 'id' || value === 'en' ? value : null
