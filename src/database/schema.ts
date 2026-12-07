import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

export const projectLocale = pgEnum('project_locale', ['id', 'en'])
export type DatabaseMediaKind = 'project_image' | 'cv_pdf' | 'logo_image' | 'home_image'

export const mediaKindValues: readonly DatabaseMediaKind[] = [
  'project_image',
  'cv_pdf',
  'logo_image',
  'home_image',
]

export const mediaAssets = pgTable(
  'media_assets',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    kind: varchar('kind', { length: 24 }).$type<DatabaseMediaKind>().notNull(),
    storageKey: text('storage_key').notNull().unique(),
    originalName: text('original_name').notNull(),
    mimeType: text('mime_type').notNull(),
    byteSize: integer('byte_size').notNull(),
    width: integer('width'),
    height: integer('height'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check('media_assets_size_positive', sql`${table.byteSize} > 0`),
    check(
      'media_assets_image_dimensions',
      sql`(${table.kind} = 'cv_pdf' AND ${table.width} IS NULL AND ${table.height} IS NULL) OR (${table.kind} IN ('project_image', 'logo_image', 'home_image') AND ${table.width} > 0 AND ${table.height} > 0)`,
    ),
  ],
)

export const siteSettings = pgTable('site_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const profileDrafts = pgTable('profile_drafts', {
  id: text('id').primaryKey().default('main'),
  content: jsonb('content').notNull(),
  cvMediaId: uuid('cv_media_id').references(() => mediaAssets.id, { onDelete: 'restrict' }),
  logoLightMediaId: uuid('logo_light_media_id').references(() => mediaAssets.id, {
    onDelete: 'restrict',
  }),
  logoDarkMediaId: uuid('logo_dark_media_id').references(() => mediaAssets.id, {
    onDelete: 'restrict',
  }),
  homeImageOneMediaId: uuid('home_image_one_media_id').references(() => mediaAssets.id, {
    onDelete: 'restrict',
  }),
  homeImageTwoMediaId: uuid('home_image_two_media_id').references(() => mediaAssets.id, {
    onDelete: 'restrict',
  }),
  homeMapMediaId: uuid('home_map_media_id').references(() => mediaAssets.id, {
    onDelete: 'restrict',
  }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const profilePublications = pgTable('profile_publications', {
  id: text('id').primaryKey().default('main'),
  content: jsonb('content').notNull(),
  cvMediaId: uuid('cv_media_id').references(() => mediaAssets.id, { onDelete: 'restrict' }),
  logoLightMediaId: uuid('logo_light_media_id').references(() => mediaAssets.id, {
    onDelete: 'restrict',
  }),
  logoDarkMediaId: uuid('logo_dark_media_id').references(() => mediaAssets.id, {
    onDelete: 'restrict',
  }),
  homeImageOneMediaId: uuid('home_image_one_media_id').references(() => mediaAssets.id, {
    onDelete: 'restrict',
  }),
  homeImageTwoMediaId: uuid('home_image_two_media_id').references(() => mediaAssets.id, {
    onDelete: 'restrict',
  }),
  homeMapMediaId: uuid('home_map_media_id').references(() => mediaAssets.id, {
    onDelete: 'restrict',
  }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  featured: boolean('featured').notNull().default(false),
  publishedFeatured: boolean('published_featured').notNull().default(false),
  draftCoverMediaId: uuid('draft_cover_media_id').references(() => mediaAssets.id, {
    onDelete: 'restrict',
  }),
  publishedCoverMediaId: uuid('published_cover_media_id').references(() => mediaAssets.id, {
    onDelete: 'restrict',
  }),
  draftWebsiteUrl: text('draft_website_url'),
  publishedWebsiteUrl: text('published_website_url'),
  draftGithubUrl: text('draft_github_url'),
  publishedGithubUrl: text('published_github_url'),
  draftShowWebsite: boolean('draft_show_website').notNull().default(true),
  publishedShowWebsite: boolean('published_show_website').notNull().default(true),
  draftShowGithub: boolean('draft_show_github').notNull().default(true),
  publishedShowGithub: boolean('published_show_github').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  publishedSortOrder: integer('published_sort_order').notNull().default(0),
  published: boolean('published').notNull().default(false),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
})

export const projectDrafts = pgTable(
  'project_drafts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    locale: projectLocale('locale').notNull(),
    title: text('title').notNull().default(''),
    summary: text('summary').notNull().default(''),
    slug: text('slug').notNull().default(''),
    body: jsonb('body')
      .notNull()
      .default({ type: 'doc', content: [{ type: 'paragraph' }] }),
    coverAlt: text('cover_alt').notNull().default(''),
    seoTitle: text('seo_title').notNull().default(''),
    seoDescription: text('seo_description').notNull().default(''),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('project_drafts_project_locale_unique').on(table.projectId, table.locale),
    uniqueIndex('project_drafts_locale_slug_unique')
      .on(table.locale, table.slug)
      .where(sql`${table.slug} <> ''`),
    index('project_drafts_project_idx').on(table.projectId),
  ],
)

export const projectPublications = pgTable(
  'project_publications',
  {
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    locale: projectLocale('locale').notNull(),
    title: text('title').notNull(),
    summary: text('summary').notNull(),
    slug: text('slug').notNull(),
    body: jsonb('body').notNull(),
    coverAlt: text('cover_alt').notNull().default(''),
    seoTitle: text('seo_title').notNull().default(''),
    seoDescription: text('seo_description').notNull().default(''),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.projectId, table.locale] }),
    uniqueIndex('project_publications_locale_slug_unique').on(table.locale, table.slug),
  ],
)

export const projectSlugHistory = pgTable(
  'project_slug_history',
  {
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    locale: projectLocale('locale').notNull(),
    slug: text('slug').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.locale, table.slug] }),
    index('project_slug_history_project_locale_idx').on(table.projectId, table.locale),
  ],
)

export { account, session, user, verification } from './auth-schema'
