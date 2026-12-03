import { eq } from 'drizzle-orm'

import { db } from '../../../database/db.server'
import { mediaAssets, profileDrafts, profilePublications } from '../../../database/schema'
import {
  emptyProfileDraft,
  getProfilePublishErrors,
  profileDraftInputSchema,
  profileDraftSchema,
} from '../schemas'
import type { ProfileContent } from '../schemas'

const mainProfileId = 'main'

const parseStoredProfile = (value: unknown): ProfileContent => {
  const parsed = profileDraftSchema.safeParse(value)
  if (!parsed.success) throw new Error('Stored profile content is invalid.')
  return parsed.data
}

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
    .select({ content: profileDrafts.content, cvMediaId: profileDrafts.cvMediaId })
    .from(profileDrafts)
    .where(eq(profileDrafts.id, mainProfileId))
    .limit(1)
  const row = rows.at(0)
  return {
    profile: row ? parseStoredProfile(row.content) : emptyProfileDraft(),
    cvMediaId: row?.cvMediaId ?? null,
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
  const { cvMediaId: submittedCvMediaId, ...content } = parsed.data
  return db.transaction(async (transaction) => {
    const existingRows = await transaction
      .select({ cvMediaId: profileDrafts.cvMediaId })
      .from(profileDrafts)
      .where(eq(profileDrafts.id, mainProfileId))
      .limit(1)
    const cvMediaId =
      submittedCvMediaId === undefined
        ? (existingRows.at(0)?.cvMediaId ?? null)
        : submittedCvMediaId
    if (cvMediaId) {
      const mediaRows = await transaction
        .select({ kind: mediaAssets.kind })
        .from(mediaAssets)
        .where(eq(mediaAssets.id, cvMediaId))
        .limit(1)
      if (mediaRows.at(0)?.kind !== 'cv_pdf')
        return {
          success: false as const,
          status: 400 as const,
          errors: [
            { locale: 'id' as const, field: 'cvMediaId', message: 'Pilih file PDF yang valid.' },
          ],
        }
    }
    await transaction
      .insert(profileDrafts)
      .values({ id: mainProfileId, content, cvMediaId, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: profileDrafts.id,
        set: { content, cvMediaId, updatedAt: new Date() },
      })
    return { success: true as const }
  })
}

export const publishProfile = async () =>
  db.transaction(async (transaction) => {
    const rows = await transaction
      .select({ content: profileDrafts.content, cvMediaId: profileDrafts.cvMediaId })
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
    const errors = getProfilePublishErrors(content)
    if (row.cvMediaId) {
      const mediaRows = await transaction
        .select({ kind: mediaAssets.kind })
        .from(mediaAssets)
        .where(eq(mediaAssets.id, row.cvMediaId))
        .limit(1)
      if (mediaRows.at(0)?.kind !== 'cv_pdf')
        errors.push({ locale: 'id', field: 'cvMediaId', message: 'Pilih file PDF yang valid.' })
    }
    if (errors.length > 0) return { success: false as const, status: 400 as const, errors }
    await transaction
      .insert(profilePublications)
      .values({ id: mainProfileId, content, cvMediaId: row.cvMediaId, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: profilePublications.id,
        set: { content, cvMediaId: row.cvMediaId, updatedAt: new Date() },
      })
    return { success: true as const }
  })

export const readPublishedProfileState = async () => {
  const rows = await db
    .select({ content: profilePublications.content, cvMediaId: profilePublications.cvMediaId })
    .from(profilePublications)
    .where(eq(profilePublications.id, mainProfileId))
    .limit(1)
  const row = rows.at(0)
  return row ? { profile: parseStoredProfile(row.content), cvMediaId: row.cvMediaId } : null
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
