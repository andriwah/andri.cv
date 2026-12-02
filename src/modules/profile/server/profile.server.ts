import { eq } from 'drizzle-orm'

import { db } from '../../../database/db.server'
import { profileDrafts, profilePublications } from '../../../database/schema'
import { emptyProfileDraft, getProfilePublishErrors, profileDraftSchema } from '../schemas'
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

export const saveProfileDraft = async (input: unknown) => {
  const parsed = profileDraftSchema.safeParse(input)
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
  await db
    .insert(profileDrafts)
    .values({ id: mainProfileId, content: parsed.data, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: profileDrafts.id,
      set: { content: parsed.data, updatedAt: new Date() },
    })
  return { success: true as const }
}

export const publishProfile = async () =>
  db.transaction(async (transaction) => {
    const rows = await transaction
      .select({ content: profileDrafts.content })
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
    if (errors.length > 0) return { success: false as const, status: 400 as const, errors }
    await transaction
      .insert(profilePublications)
      .values({ id: mainProfileId, content, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: profilePublications.id,
        set: { content, updatedAt: new Date() },
      })
    return { success: true as const }
  })

export const readPublishedProfile = async (): Promise<ProfileContent | null> => {
  const rows = await db
    .select({ content: profilePublications.content })
    .from(profilePublications)
    .where(eq(profilePublications.id, mainProfileId))
    .limit(1)
  const row = rows.at(0)
  return row ? parseStoredProfile(row.content) : null
}
