import { eq, inArray } from 'drizzle-orm'

import { db } from '../../../database/db.server'
import { mediaAssets, profileDrafts, profilePublications } from '../../../database/schema'
import {
  emptyProfileDraft,
  emptyProfileMediaReferences,
  getProfilePublishErrors,
  profileDraftInputSchema,
  profileDraftSchema,
} from '../schemas'
import type { ProfileContent, ProfileMediaReferences } from '../schemas'
import type { MediaKind } from '../../media/types'

const mainProfileId = 'main'

const profileMediaFields = [
  ['cvMediaId', 'cv_pdf'],
  ['logoLightMediaId', 'logo_image'],
  ['logoDarkMediaId', 'logo_image'],
  ['homeImageOneMediaId', 'home_image'],
  ['homeImageTwoMediaId', 'home_image'],
  ['homeMapMediaId', 'home_image'],
] as const satisfies readonly (readonly [keyof ProfileMediaReferences, MediaKind])[]

const parseStoredProfile = (value: unknown): ProfileContent => {
  const parsed = profileDraftSchema.safeParse(value)
  if (!parsed.success) throw new Error('Stored profile content is invalid.')
  return parsed.data
}

const mediaReferenceErrors = async (
  references: ProfileMediaReferences,
  loadMediaKinds: (ids: string[]) => Promise<Array<{ id: string; kind: MediaKind }>>,
) => {
  const referencedIds = [
    ...new Set(Object.values(references).filter((id): id is string => id !== null)),
  ]
  const rows = referencedIds.length > 0 ? await loadMediaKinds(referencedIds) : []
  const kindsById = new Map(rows.map((row) => [row.id, row.kind]))
  return profileMediaFields.flatMap(([field, expectedKind]) => {
    const mediaId = references[field]
    if (!mediaId || kindsById.get(mediaId) === expectedKind) return []
    const labelByField = {
      cvMediaId: 'file PDF',
      logoLightMediaId: 'logo tema terang',
      logoDarkMediaId: 'logo tema gelap',
      homeImageOneMediaId: 'gambar Home pertama',
      homeImageTwoMediaId: 'gambar Home kedua',
      homeMapMediaId: 'peta Indonesia',
    } satisfies Record<keyof ProfileMediaReferences, string>
    return [
      {
        locale: 'id' as const,
        field,
        message: `Pilih ${labelByField[field]} yang valid.`,
      },
    ]
  })
}

const preserveUnsubmittedMediaReferences = (
  submitted: Partial<ProfileMediaReferences>,
  existing: ProfileMediaReferences | undefined,
): ProfileMediaReferences => ({
  cvMediaId:
    submitted.cvMediaId === undefined ? (existing?.cvMediaId ?? null) : submitted.cvMediaId,
  logoLightMediaId:
    submitted.logoLightMediaId === undefined
      ? (existing?.logoLightMediaId ?? null)
      : submitted.logoLightMediaId,
  logoDarkMediaId:
    submitted.logoDarkMediaId === undefined
      ? (existing?.logoDarkMediaId ?? null)
      : submitted.logoDarkMediaId,
  homeImageOneMediaId:
    submitted.homeImageOneMediaId === undefined
      ? (existing?.homeImageOneMediaId ?? null)
      : submitted.homeImageOneMediaId,
  homeImageTwoMediaId:
    submitted.homeImageTwoMediaId === undefined
      ? (existing?.homeImageTwoMediaId ?? null)
      : submitted.homeImageTwoMediaId,
  homeMapMediaId:
    submitted.homeMapMediaId === undefined
      ? (existing?.homeMapMediaId ?? null)
      : submitted.homeMapMediaId,
})

const readProfileMediaReferences = (row: ProfileMediaReferences | undefined) =>
  row ?? emptyProfileMediaReferences()

export const readProfileDraft = async (): Promise<ProfileContent> => {
  const rows = await db
    .select({ content: profileDrafts.content })
    .from(profileDrafts)
    .where(eq(profileDrafts.id, mainProfileId))
    .limit(1)
  const row = rows.at(0)
  return row ? parseStoredProfile(row.content) : emptyProfileDraft()
}

export const readProfileDraftState = async () => {
  const rows = await db
    .select({
      content: profileDrafts.content,
      cvMediaId: profileDrafts.cvMediaId,
      logoLightMediaId: profileDrafts.logoLightMediaId,
      logoDarkMediaId: profileDrafts.logoDarkMediaId,
      homeImageOneMediaId: profileDrafts.homeImageOneMediaId,
      homeImageTwoMediaId: profileDrafts.homeImageTwoMediaId,
      homeMapMediaId: profileDrafts.homeMapMediaId,
    })
    .from(profileDrafts)
    .where(eq(profileDrafts.id, mainProfileId))
    .limit(1)
  const row = rows.at(0)
  return {
    profile: row ? parseStoredProfile(row.content) : emptyProfileDraft(),
    ...readProfileMediaReferences(row),
  }
}

export const saveProfileDraft = async (input: unknown) => {
  const parsed = profileDraftInputSchema.safeParse(input)
  if (!parsed.success) {
    return {
      success: false as const,
      status: 400 as const,
      errors: parsed.error.issues.map((issue) => ({
        locale: issue.path.includes('en') ? ('en' as const) : ('id' as const),
        field: issue.path.join('.') || 'profile',
        message: issue.message,
      })),
    }
  }
  const {
    cvMediaId: submittedCvMediaId,
    logoLightMediaId: submittedLogoLightMediaId,
    logoDarkMediaId: submittedLogoDarkMediaId,
    homeImageOneMediaId: submittedHomeImageOneMediaId,
    homeImageTwoMediaId: submittedHomeImageTwoMediaId,
    homeMapMediaId: submittedHomeMapMediaId,
    ...content
  } = parsed.data
  const submittedReferences: Partial<ProfileMediaReferences> = {
    cvMediaId: submittedCvMediaId,
    logoLightMediaId: submittedLogoLightMediaId,
    logoDarkMediaId: submittedLogoDarkMediaId,
    homeImageOneMediaId: submittedHomeImageOneMediaId,
    homeImageTwoMediaId: submittedHomeImageTwoMediaId,
    homeMapMediaId: submittedHomeMapMediaId,
  }
  return db.transaction(async (transaction) => {
    const existingRows = await transaction
      .select({
        cvMediaId: profileDrafts.cvMediaId,
        logoLightMediaId: profileDrafts.logoLightMediaId,
        logoDarkMediaId: profileDrafts.logoDarkMediaId,
        homeImageOneMediaId: profileDrafts.homeImageOneMediaId,
        homeImageTwoMediaId: profileDrafts.homeImageTwoMediaId,
        homeMapMediaId: profileDrafts.homeMapMediaId,
      })
      .from(profileDrafts)
      .where(eq(profileDrafts.id, mainProfileId))
      .limit(1)
    const references = preserveUnsubmittedMediaReferences(submittedReferences, existingRows.at(0))
    const errors = await mediaReferenceErrors(references, (ids) =>
      transaction
        .select({ id: mediaAssets.id, kind: mediaAssets.kind })
        .from(mediaAssets)
        .where(inArray(mediaAssets.id, ids)),
    )
    if (errors.length > 0) return { success: false as const, status: 400 as const, errors }
    const updatedAt = new Date()
    await transaction
      .insert(profileDrafts)
      .values({ id: mainProfileId, content, ...references, updatedAt })
      .onConflictDoUpdate({
        target: profileDrafts.id,
        set: { content, ...references, updatedAt },
      })
    return { success: true as const }
  })
}

export const publishProfile = async () =>
  db.transaction(async (transaction) => {
    const rows = await transaction
      .select({
        content: profileDrafts.content,
        cvMediaId: profileDrafts.cvMediaId,
        logoLightMediaId: profileDrafts.logoLightMediaId,
        logoDarkMediaId: profileDrafts.logoDarkMediaId,
        homeImageOneMediaId: profileDrafts.homeImageOneMediaId,
        homeImageTwoMediaId: profileDrafts.homeImageTwoMediaId,
        homeMapMediaId: profileDrafts.homeMapMediaId,
      })
      .from(profileDrafts)
      .where(eq(profileDrafts.id, mainProfileId))
      .limit(1)
    const row = rows.at(0)
    if (!row) {
      return {
        success: false as const,
        status: 400 as const,
        errors: [
          { locale: 'id' as const, field: 'profile', message: 'Isi profil sebelum publish.' },
        ],
      }
    }
    const content = parseStoredProfile(row.content)
    const draftReferences = readProfileMediaReferences(row)
    const hasPublishedPrimaryLogo =
      content.logoMode === 'image' && draftReferences.logoLightMediaId !== null
    const publishedReferences: ProfileMediaReferences = {
      cvMediaId: draftReferences.cvMediaId,
      logoLightMediaId: hasPublishedPrimaryLogo ? draftReferences.logoLightMediaId : null,
      logoDarkMediaId: hasPublishedPrimaryLogo ? draftReferences.logoDarkMediaId : null,
      homeImageOneMediaId: draftReferences.homeImageOneMediaId,
      homeImageTwoMediaId: draftReferences.homeImageTwoMediaId,
      homeMapMediaId: draftReferences.homeMapMediaId,
    }
    const errors = getProfilePublishErrors(content, publishedReferences)
    errors.push(
      ...(await mediaReferenceErrors(publishedReferences, (ids) =>
        transaction
          .select({ id: mediaAssets.id, kind: mediaAssets.kind })
          .from(mediaAssets)
          .where(inArray(mediaAssets.id, ids)),
      )),
    )
    if (errors.length > 0) return { success: false as const, status: 400 as const, errors }
    const updatedAt = new Date()
    await transaction
      .insert(profilePublications)
      .values({ id: mainProfileId, content, ...publishedReferences, updatedAt })
      .onConflictDoUpdate({
        target: profilePublications.id,
        set: { content, ...publishedReferences, updatedAt },
      })
    return { success: true as const }
  })

export const unpublishProfile = async () => {
  await db.delete(profilePublications).where(eq(profilePublications.id, mainProfileId))
  return { success: true as const }
}

export const readPublishedProfileState = async () => {
  const rows = await db
    .select({
      content: profilePublications.content,
      cvMediaId: profilePublications.cvMediaId,
      logoLightMediaId: profilePublications.logoLightMediaId,
      logoDarkMediaId: profilePublications.logoDarkMediaId,
      homeImageOneMediaId: profilePublications.homeImageOneMediaId,
      homeImageTwoMediaId: profilePublications.homeImageTwoMediaId,
      homeMapMediaId: profilePublications.homeMapMediaId,
    })
    .from(profilePublications)
    .where(eq(profilePublications.id, mainProfileId))
    .limit(1)
  const row = rows.at(0)
  return row
    ? {
        profile: parseStoredProfile(row.content),
        ...readProfileMediaReferences(row),
      }
    : null
}

export const readPublishedProfileSitemapDate = async () => {
  const rows = await db
    .select({ updatedAt: profilePublications.updatedAt })
    .from(profilePublications)
    .where(eq(profilePublications.id, mainProfileId))
    .limit(1)
  return rows.at(0)?.updatedAt ?? null
}

export const readPublishedProfile = async (): Promise<ProfileContent | null> => {
  const state = await readPublishedProfileState()
  return state?.profile ?? null
}
