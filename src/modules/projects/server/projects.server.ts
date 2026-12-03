import { and, asc, eq, ne } from 'drizzle-orm'

import { db } from '../../../database/db.server'
import { mediaAssets, projectDrafts, projectPublications, projects } from '../../../database/schema'
import { parseEditorDocument, validateDraftTranslations } from '../schemas'
import type { EditorDocument } from '../schemas'

const locales = ['id', 'en'] as const

export const readPublicDataSafely = async <T>(read: () => Promise<T>) => {
  try {
    return { status: 'ready' as const, data: await read() }
  } catch {
    return { status: 'unavailable' as const }
  }
}

export const createProject = async (featured: boolean) => {
  const projectRows = await db.insert(projects).values({ featured }).returning({ id: projects.id })
  const project = projectRows.at(0)
  if (!project) throw new Error('Could not create project')
  return project
}

export const listDraftProjects = async () => {
  const rows = await db.select().from(projects).orderBy(asc(projects.updatedAt))
  const result = await Promise.all(
    rows.map(async (project) => {
      const translations = await db
        .select({
          locale: projectDrafts.locale,
          title: projectDrafts.title,
          slug: projectDrafts.slug,
          coverAlt: projectDrafts.coverAlt,
        })
        .from(projectDrafts)
        .where(eq(projectDrafts.projectId, project.id))
      return { ...project, translations }
    }),
  )
  return result
}

export const getProjectDraft = async (projectId: string) => {
  const projectRows = await db.select().from(projects).where(eq(projects.id, projectId)).limit(1)
  const project = projectRows.at(0)
  if (!project) return null
  const coverRows = project.draftCoverMediaId
    ? await db
        .select({ id: mediaAssets.id, width: mediaAssets.width, height: mediaAssets.height })
        .from(mediaAssets)
        .where(eq(mediaAssets.id, project.draftCoverMediaId))
        .limit(1)
    : []
  const drafts = await db.select().from(projectDrafts).where(eq(projectDrafts.projectId, projectId))
  const publications = await db
    .select({ locale: projectPublications.locale, slug: projectPublications.slug })
    .from(projectPublications)
    .where(eq(projectPublications.projectId, projectId))
  const translations = locales.map((locale) => {
    const draft = drafts.find((entry) => entry.locale === locale)
    return (
      draft ?? {
        locale,
        title: '',
        summary: '',
        slug: '',
        coverAlt: '',
        body: { type: 'doc', content: [{ type: 'paragraph' }] },
        publishedSlug: publications.find((entry) => entry.locale === locale)?.slug ?? null,
      }
    )
  })
  return {
    ...project,
    draftCover: coverRows.at(0) ?? null,
    translations,
    published: project.published,
  }
}

export const saveProjectDraft = async (projectId: string, input: unknown) => {
  const validated = validateDraftTranslations(input)
  if (!validated.success) return validated
  return db.transaction(async (transaction) => {
    const projectRows = await transaction
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1)
    const project = projectRows.at(0)
    if (!project) return { success: false as const, status: 404 as const, errors: [] as const }
    const draftCoverMediaId =
      validated.data.coverMediaId === undefined
        ? project.draftCoverMediaId
        : validated.data.coverMediaId
    if (draftCoverMediaId) {
      const mediaRows = await transaction
        .select({ kind: mediaAssets.kind })
        .from(mediaAssets)
        .where(eq(mediaAssets.id, draftCoverMediaId))
        .limit(1)
      if (mediaRows.at(0)?.kind !== 'project_image')
        return {
          success: false as const,
          status: 400 as const,
          errors: [
            {
              locale: 'id' as const,
              field: 'coverAlt' as const,
              message: 'Pilih file gambar sampul yang valid.',
            },
          ],
        }
    }
    const existingPublications = await transaction
      .select()
      .from(projectPublications)
      .where(eq(projectPublications.projectId, projectId))
    for (const translation of validated.data.translations) {
      const slugConflict = translation.slug
        ? await transaction
            .select({ projectId: projectDrafts.projectId })
            .from(projectDrafts)
            .where(
              and(
                eq(projectDrafts.locale, translation.locale),
                eq(projectDrafts.slug, translation.slug),
                ne(projectDrafts.projectId, projectId),
              ),
            )
            .limit(1)
        : []
      if (slugConflict.length > 0)
        return {
          success: false as const,
          status: 409 as const,
          errors: [
            {
              locale: translation.locale,
              field: 'slug' as const,
              message:
                translation.locale === 'id'
                  ? 'Slug sudah digunakan.'
                  : 'This slug is already in use.',
            },
          ],
        }
      const published = existingPublications.find((entry) => entry.locale === translation.locale)
      if (published && published.slug !== translation.slug) {
        return {
          success: false as const,
          status: 409 as const,
          errors: [
            {
              locale: translation.locale,
              field: 'slug' as const,
              message:
                translation.locale === 'id'
                  ? 'Slug yang sudah terbit tidak dapat diubah.'
                  : 'A published slug cannot be changed.',
            },
          ],
        }
      }
    }
    for (const translation of validated.data.translations) {
      const body = parseEditorDocument(translation.body)
      if (!body)
        return {
          success: false as const,
          status: 400 as const,
          errors: [
            {
              locale: translation.locale,
              field: 'body' as const,
              message:
                translation.locale === 'id'
                  ? 'Isi editor tidak valid.'
                  : 'Editor content is invalid.',
            },
          ],
        }
      await transaction
        .insert(projectDrafts)
        .values({
          projectId,
          locale: translation.locale,
          title: translation.title,
          summary: translation.summary,
          slug: translation.slug,
          body,
          coverAlt: translation.coverAlt,
        })
        .onConflictDoUpdate({
          target: [projectDrafts.projectId, projectDrafts.locale],
          set: {
            title: translation.title,
            summary: translation.summary,
            slug: translation.slug,
            body,
            coverAlt: translation.coverAlt,
            updatedAt: new Date(),
          },
        })
    }
    await transaction
      .update(projects)
      .set({
        featured: validated.data.featured,
        draftCoverMediaId,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, projectId))
    return { success: true as const }
  })
}

const hasWrittenContent = (nodes: EditorDocument['content']): boolean =>
  nodes.some(
    (node) =>
      (node.text?.trim().length ?? 0) > 0 ||
      (node.content ? hasWrittenContent(node.content) : false),
  )

export const publishProject = async (projectId: string) =>
  db.transaction(async (transaction) => {
    const projectRows = await transaction
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1)
    const project = projectRows.at(0)
    if (!project)
      return { success: false as const, status: 404 as const, message: 'Proyek tidak ditemukan.' }
    const drafts = await transaction
      .select()
      .from(projectDrafts)
      .where(eq(projectDrafts.projectId, projectId))
    if (project.draftCoverMediaId) {
      const mediaRows = await transaction
        .select({ kind: mediaAssets.kind })
        .from(mediaAssets)
        .where(eq(mediaAssets.id, project.draftCoverMediaId))
        .limit(1)
      if (mediaRows.at(0)?.kind !== 'project_image')
        return {
          success: false as const,
          status: 400 as const,
          errors: [
            {
              locale: 'id' as const,
              field: 'coverAlt' as const,
              message: 'Pilih file gambar sampul yang valid.',
            },
          ],
        }
    }
    const fieldNames = {
      id: {
        title: 'judul',
        summary: 'ringkasan',
        slug: 'slug',
        body: 'isi',
        coverAlt: 'alt text sampul',
      },
      en: {
        title: 'title',
        summary: 'summary',
        slug: 'slug',
        body: 'content',
        coverAlt: 'cover alt text',
      },
    } as const
    const requiredFields = ['title', 'summary', 'slug', 'body', 'coverAlt'] as const
    const errors: Array<{
      locale: 'id' | 'en'
      field: (typeof requiredFields)[number]
      message: string
    }> = []
    const validatedDrafts: Array<{ draft: (typeof drafts)[number]; body: EditorDocument }> = []
    for (const locale of locales) {
      const draft = drafts.find((entry) => entry.locale === locale)
      const body = draft ? parseEditorDocument(draft.body) : null
      const missingFields = requiredFields.filter((field) => {
        if (!draft) return true
        if (field === 'body') return !body || !hasWrittenContent(body.content)
        if (field === 'coverAlt' && !project.draftCoverMediaId) return false
        return !draft[field].trim()
      })
      errors.push(
        ...missingFields.map((field) => ({
          locale,
          field,
          message:
            locale === 'id'
              ? `Lengkapi ${fieldNames[locale][field]} Bahasa Indonesia sebelum publish.`
              : `Complete the English ${fieldNames[locale][field]} before publishing.`,
        })),
      )
      if (draft && body && missingFields.length === 0) validatedDrafts.push({ draft, body })
    }
    if (errors.length > 0) {
      return {
        success: false as const,
        status: 400 as const,
        errors,
      }
    }
    const existing = await transaction
      .select()
      .from(projectPublications)
      .where(eq(projectPublications.projectId, projectId))
    for (const { draft } of validatedDrafts) {
      const oldPublication = existing.find((entry) => entry.locale === draft.locale)
      if (oldPublication && oldPublication.slug !== draft.slug) {
        return {
          success: false as const,
          status: 409 as const,
          errors: [
            {
              locale: draft.locale,
              field: 'slug' as const,
              message:
                draft.locale === 'id'
                  ? 'Slug yang sudah terbit tidak dapat diubah.'
                  : 'A published slug cannot be changed.',
            },
          ],
        }
      }
      const collision = await transaction
        .select({ projectId: projectPublications.projectId })
        .from(projectPublications)
        .where(
          and(
            eq(projectPublications.locale, draft.locale),
            eq(projectPublications.slug, draft.slug),
            ne(projectPublications.projectId, projectId),
          ),
        )
        .limit(1)
      if (collision.length > 0)
        return {
          success: false as const,
          status: 409 as const,
          errors: [
            {
              locale: draft.locale,
              field: 'slug' as const,
              message:
                draft.locale === 'id' ? 'Slug sudah digunakan.' : 'This slug is already in use.',
            },
          ],
        }
    }
    for (const { draft, body } of validatedDrafts) {
      await transaction
        .insert(projectPublications)
        .values({
          projectId,
          locale: draft.locale,
          title: draft.title,
          summary: draft.summary,
          slug: draft.slug,
          body,
          coverAlt: draft.coverAlt,
        })
        .onConflictDoUpdate({
          target: [projectPublications.projectId, projectPublications.locale],
          set: {
            title: draft.title,
            summary: draft.summary,
            slug: draft.slug,
            body,
            coverAlt: draft.coverAlt,
            updatedAt: new Date(),
          },
        })
    }
    await transaction
      .update(projects)
      .set({
        published: true,
        publishedCoverMediaId: project.draftCoverMediaId,
        publishedFeatured: project.featured,
        publishedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(projects.id, projectId))
    return { success: true as const, status: 200 as const }
  })

export const unpublishProject = async (projectId: string) => {
  const projectRows = await db
    .update(projects)
    .set({ published: false, publishedCoverMediaId: null, updatedAt: new Date() })
    .where(eq(projects.id, projectId))
    .returning({ id: projects.id })
  const project = projectRows.at(0)
  return project ? { success: true as const } : { success: false as const }
}

export const listPublishedProjects = async (locale: 'id' | 'en') =>
  db
    .select({
      id: projects.id,
      featured: projects.publishedFeatured,
      coverMediaId: projects.publishedCoverMediaId,
      coverWidth: mediaAssets.width,
      coverHeight: mediaAssets.height,
      coverAlt: projectPublications.coverAlt,
      title: projectPublications.title,
      summary: projectPublications.summary,
      slug: projectPublications.slug,
    })
    .from(projectPublications)
    .innerJoin(
      projects,
      and(eq(projects.id, projectPublications.projectId), eq(projects.published, true)),
    )
    .leftJoin(mediaAssets, eq(projects.publishedCoverMediaId, mediaAssets.id))
    .where(eq(projectPublications.locale, locale))
    .orderBy(asc(projects.sortOrder), asc(projectPublications.title))

export const getPublishedProject = async (locale: 'id' | 'en', slug: string) => {
  const rows = await db
    .select({
      id: projects.id,
      featured: projects.publishedFeatured,
      coverMediaId: projects.publishedCoverMediaId,
      coverWidth: mediaAssets.width,
      coverHeight: mediaAssets.height,
      coverAlt: projectPublications.coverAlt,
      title: projectPublications.title,
      summary: projectPublications.summary,
      slug: projectPublications.slug,
      body: projectPublications.body,
    })
    .from(projectPublications)
    .innerJoin(
      projects,
      and(eq(projects.id, projectPublications.projectId), eq(projects.published, true)),
    )
    .leftJoin(mediaAssets, eq(projects.publishedCoverMediaId, mediaAssets.id))
    .where(and(eq(projectPublications.locale, locale), eq(projectPublications.slug, slug)))
    .limit(1)
  return rows.at(0) ?? null
}

export const getAlternatePublishedSlug = async (projectId: string, locale: 'id' | 'en') => {
  const results = await db
    .select({ slug: projectPublications.slug })
    .from(projectPublications)
    .innerJoin(
      projects,
      and(eq(projects.id, projectPublications.projectId), eq(projects.published, true)),
    )
    .where(
      and(eq(projectPublications.projectId, projectId), eq(projectPublications.locale, locale)),
    )
    .limit(1)
  return results.at(0)?.slug ?? null
}
