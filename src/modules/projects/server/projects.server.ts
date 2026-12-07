import { and, asc, desc, eq, isNull, ne, sql } from 'drizzle-orm'

import { db } from '../../../database/db.server'
import {
  mediaAssets,
  projectDrafts,
  projectPublications,
  projectSlugHistory,
  projects,
} from '../../../database/schema'
import { parseEditorDocument, projectOrderSchema, validateDraftTranslations } from '../schemas'
import type { EditorDocument } from '../schemas'

const locales = ['id', 'en'] as const
const projectOrderLockId = 719403113
const projectSlugLockId = 719403112

export const readPublicDataSafely = async <T>(read: () => Promise<T>) => {
  try {
    return { status: 'ready' as const, data: await read() }
  } catch {
    return { status: 'unavailable' as const }
  }
}

export const createProject = async (featured: boolean) =>
  db.transaction(async (transaction) => {
    await transaction.execute(sql`select pg_advisory_xact_lock(${projectOrderLockId})`)
    const lastProjectRows = await transaction
      .select({ sortOrder: projects.sortOrder })
      .from(projects)
      .where(isNull(projects.deletedAt))
      .orderBy(desc(projects.sortOrder), asc(projects.id))
      .limit(1)
    const sortOrder = (lastProjectRows.at(0)?.sortOrder ?? -1) + 1
    const projectRows = await transaction
      .insert(projects)
      .values({ featured, sortOrder, publishedSortOrder: sortOrder })
      .returning({ id: projects.id })
    const project = projectRows.at(0)
    if (!project) throw new Error('Could not create project')
    return project
  })

export const listDraftProjects = async () => {
  const rows = await db
    .select()
    .from(projects)
    .where(isNull(projects.deletedAt))
    .orderBy(asc(projects.sortOrder), asc(projects.id))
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
  const projectRows = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), isNull(projects.deletedAt)))
    .limit(1)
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
        seoTitle: '',
        seoDescription: '',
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
    // Serialize slug ownership checks with drafts and publication writes.
    await transaction.execute(sql`select pg_advisory_xact_lock(${projectSlugLockId})`)
    const projectRows = await transaction
      .select()
      .from(projects)
      .where(and(eq(projects.id, projectId), isNull(projects.deletedAt)))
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
      const historyConflict = translation.slug
        ? await transaction
            .select({ projectId: projectSlugHistory.projectId })
            .from(projectSlugHistory)
            .where(
              and(
                eq(projectSlugHistory.locale, translation.locale),
                eq(projectSlugHistory.slug, translation.slug),
                ne(projectSlugHistory.projectId, projectId),
              ),
            )
            .limit(1)
        : []
      if (historyConflict.length > 0) {
        return {
          success: false as const,
          status: 409 as const,
          errors: [
            {
              locale: translation.locale,
              field: 'slug' as const,
              message:
                translation.locale === 'id'
                  ? 'Slug sudah pernah digunakan.'
                  : 'This slug is reserved.',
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
          seoTitle: translation.seoTitle,
          seoDescription: translation.seoDescription,
        })
        .onConflictDoUpdate({
          target: [projectDrafts.projectId, projectDrafts.locale],
          set: {
            title: translation.title,
            summary: translation.summary,
            slug: translation.slug,
            body,
            coverAlt: translation.coverAlt,
            seoTitle: translation.seoTitle,
            seoDescription: translation.seoDescription,
            updatedAt: new Date(),
          },
        })
    }
    await transaction
      .update(projects)
      .set({
        featured: validated.data.featured,
        draftCoverMediaId,
        draftWebsiteUrl:
          validated.data.websiteUrl === undefined
            ? project.draftWebsiteUrl
            : validated.data.websiteUrl,
        draftGithubUrl:
          validated.data.githubUrl === undefined
            ? project.draftGithubUrl
            : validated.data.githubUrl,
        draftShowWebsite:
          validated.data.showWebsite === undefined
            ? project.draftShowWebsite
            : validated.data.showWebsite,
        draftShowGithub:
          validated.data.showGithub === undefined
            ? project.draftShowGithub
            : validated.data.showGithub,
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
    // Keep history and current-slug ownership checks atomic across publishers.
    await transaction.execute(sql`select pg_advisory_xact_lock(${projectSlugLockId})`)
    await transaction.execute(sql`select pg_advisory_xact_lock(${projectOrderLockId})`)
    const projectRows = await transaction
      .select()
      .from(projects)
      .where(and(eq(projects.id, projectId), isNull(projects.deletedAt)))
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
    for (const { draft } of validatedDrafts) {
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
      const historicalCollision = await transaction
        .select({ projectId: projectSlugHistory.projectId })
        .from(projectSlugHistory)
        .where(
          and(
            eq(projectSlugHistory.locale, draft.locale),
            eq(projectSlugHistory.slug, draft.slug),
            ne(projectSlugHistory.projectId, projectId),
          ),
        )
        .limit(1)
      if (historicalCollision.length > 0)
        return {
          success: false as const,
          status: 409 as const,
          errors: [
            {
              locale: draft.locale,
              field: 'slug' as const,
              message:
                draft.locale === 'id' ? 'Slug sudah pernah digunakan.' : 'This slug is reserved.',
            },
          ],
        }
    }
    for (const { draft, body } of validatedDrafts) {
      await transaction
        .insert(projectSlugHistory)
        .values({ projectId, locale: draft.locale, slug: draft.slug })
        .onConflictDoNothing()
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
          seoTitle: draft.seoTitle,
          seoDescription: draft.seoDescription,
        })
        .onConflictDoUpdate({
          target: [projectPublications.projectId, projectPublications.locale],
          set: {
            title: draft.title,
            summary: draft.summary,
            slug: draft.slug,
            body,
            coverAlt: draft.coverAlt,
            seoTitle: draft.seoTitle,
            seoDescription: draft.seoDescription,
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
        publishedWebsiteUrl: project.draftWebsiteUrl,
        publishedGithubUrl: project.draftGithubUrl,
        publishedShowWebsite: project.draftShowWebsite,
        publishedShowGithub: project.draftShowGithub,
        publishedSortOrder:
          project.publishedAt === null ? project.sortOrder : project.publishedSortOrder,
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
    .where(and(eq(projects.id, projectId), isNull(projects.deletedAt)))
    .returning({ id: projects.id })
  const project = projectRows.at(0)
  return project ? { success: true as const } : { success: false as const }
}

export const saveProjectOrder = async (input: unknown) => {
  const validated = projectOrderSchema.safeParse(input)
  if (!validated.success) return { success: false as const, status: 400 as const }
  return db.transaction(async (transaction) => {
    await transaction.execute(sql`select pg_advisory_xact_lock(${projectOrderLockId})`)
    const activeProjects = await transaction
      .select({ id: projects.id })
      .from(projects)
      .where(isNull(projects.deletedAt))
      .orderBy(asc(projects.sortOrder), asc(projects.id))
      .for('update')
    const submittedIds = new Set(validated.data.projectIds)
    if (
      submittedIds.size !== activeProjects.length ||
      activeProjects.some((project) => !submittedIds.has(project.id))
    )
      return { success: false as const, status: 409 as const }

    for (const [sortOrder, projectId] of validated.data.projectIds.entries())
      await transaction.update(projects).set({ sortOrder }).where(eq(projects.id, projectId))
    return { success: true as const }
  })
}

export const applyProjectOrder = async () =>
  db.transaction(async (transaction) => {
    await transaction.execute(sql`select pg_advisory_xact_lock(${projectOrderLockId})`)
    const publishedProjects = await transaction
      .select({ id: projects.id })
      .from(projects)
      .where(and(eq(projects.published, true), isNull(projects.deletedAt)))
      .orderBy(asc(projects.sortOrder), asc(projects.id))
      .for('update')
    for (const [publishedSortOrder, project] of publishedProjects.entries())
      await transaction
        .update(projects)
        .set({ publishedSortOrder })
        .where(eq(projects.id, project.id))
    return { publishedProjectCount: publishedProjects.length }
  })

export const deleteProject = async (projectId: string) =>
  db.transaction(async (transaction) => {
    // Share lock order with publish to keep slug reservations and tombstoning atomic.
    await transaction.execute(sql`select pg_advisory_xact_lock(${projectSlugLockId})`)
    await transaction.execute(sql`select pg_advisory_xact_lock(${projectOrderLockId})`)
    const projectRows = await transaction
      .select()
      .from(projects)
      .where(and(eq(projects.id, projectId), isNull(projects.deletedAt)))
      .for('update')
      .limit(1)
    const project = projectRows.at(0)
    if (!project) return { success: false as const, status: 404 as const }

    const historicalSlugs = await transaction
      .select({ locale: projectSlugHistory.locale, slug: projectSlugHistory.slug })
      .from(projectSlugHistory)
      .where(eq(projectSlugHistory.projectId, projectId))
    const publications = await transaction
      .select({ locale: projectPublications.locale, slug: projectPublications.slug })
      .from(projectPublications)
      .where(eq(projectPublications.projectId, projectId))
    const wasEverPublished =
      project.publishedAt !== null || historicalSlugs.length > 0 || publications.length > 0

    if (!wasEverPublished) {
      await transaction.delete(projects).where(eq(projects.id, projectId))
      return { success: true as const, slugHistoryRetained: false as const }
    }

    for (const publication of publications) {
      const reservationRows = await transaction
        .select({ projectId: projectSlugHistory.projectId })
        .from(projectSlugHistory)
        .where(
          and(
            eq(projectSlugHistory.locale, publication.locale),
            eq(projectSlugHistory.slug, publication.slug),
          ),
        )
        .limit(1)
      const reservation = reservationRows.at(0)
      if (reservation && reservation.projectId !== projectId)
        throw new Error('Published project slug is reserved by another project.')
      if (!reservation)
        await transaction.insert(projectSlugHistory).values({
          projectId,
          locale: publication.locale,
          slug: publication.slug,
        })
    }

    await transaction.delete(projectDrafts).where(eq(projectDrafts.projectId, projectId))
    await transaction
      .delete(projectPublications)
      .where(eq(projectPublications.projectId, projectId))
    await transaction
      .update(projects)
      .set({
        featured: false,
        publishedFeatured: false,
        draftCoverMediaId: null,
        publishedCoverMediaId: null,
        published: false,
        deletedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(projects.id, projectId))
    return { success: true as const, slugHistoryRetained: true as const }
  })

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
      seoTitle: projectPublications.seoTitle,
      seoDescription: projectPublications.seoDescription,
      websiteUrl: projects.publishedWebsiteUrl,
      githubUrl: projects.publishedGithubUrl,
      showWebsite: projects.publishedShowWebsite,
      showGithub: projects.publishedShowGithub,
    })
    .from(projectPublications)
    .innerJoin(
      projects,
      and(
        eq(projects.id, projectPublications.projectId),
        eq(projects.published, true),
        isNull(projects.deletedAt),
      ),
    )
    .leftJoin(mediaAssets, eq(projects.publishedCoverMediaId, mediaAssets.id))
    .where(eq(projectPublications.locale, locale))
    .orderBy(asc(projects.publishedSortOrder), asc(projects.id))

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
      seoTitle: projectPublications.seoTitle,
      seoDescription: projectPublications.seoDescription,
      websiteUrl: projects.publishedWebsiteUrl,
      githubUrl: projects.publishedGithubUrl,
      showWebsite: projects.publishedShowWebsite,
      showGithub: projects.publishedShowGithub,
      body: projectPublications.body,
    })
    .from(projectPublications)
    .innerJoin(
      projects,
      and(
        eq(projects.id, projectPublications.projectId),
        eq(projects.published, true),
        isNull(projects.deletedAt),
      ),
    )
    .leftJoin(mediaAssets, eq(projects.publishedCoverMediaId, mediaAssets.id))
    .where(and(eq(projectPublications.locale, locale), eq(projectPublications.slug, slug)))
    .limit(1)
  return rows.at(0) ?? null
}

export const getPublishedProjectSlugRedirect = async (locale: 'id' | 'en', slug: string) => {
  const rows = await db
    .select({ currentSlug: projectPublications.slug })
    .from(projectSlugHistory)
    .innerJoin(
      projects,
      and(
        eq(projects.id, projectSlugHistory.projectId),
        eq(projects.published, true),
        isNull(projects.deletedAt),
      ),
    )
    .innerJoin(
      projectPublications,
      and(
        eq(projectPublications.projectId, projectSlugHistory.projectId),
        eq(projectPublications.locale, projectSlugHistory.locale),
      ),
    )
    .where(
      and(
        eq(projectSlugHistory.locale, locale),
        eq(projectSlugHistory.slug, slug),
        ne(projectPublications.slug, slug),
      ),
    )
    .limit(1)
  return rows.at(0)?.currentSlug ?? null
}

export const getAlternatePublishedSlug = async (projectId: string, locale: 'id' | 'en') => {
  const results = await db
    .select({ slug: projectPublications.slug })
    .from(projectPublications)
    .innerJoin(
      projects,
      and(
        eq(projects.id, projectPublications.projectId),
        eq(projects.published, true),
        isNull(projects.deletedAt),
      ),
    )
    .where(
      and(eq(projectPublications.projectId, projectId), eq(projectPublications.locale, locale)),
    )
    .limit(1)
  return results.at(0)?.slug ?? null
}

export const listPublishedSitemapProjects = async () =>
  db
    .select({
      projectId: projects.id,
      locale: projectPublications.locale,
      slug: projectPublications.slug,
      publishedAt: projects.publishedAt,
    })
    .from(projectPublications)
    .innerJoin(
      projects,
      and(
        eq(projects.id, projectPublications.projectId),
        eq(projects.published, true),
        isNull(projects.deletedAt),
      ),
    )
    .orderBy(asc(projects.publishedAt), asc(projectPublications.locale))
