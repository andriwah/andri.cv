import {
  boolean,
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
} from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

export const projectLocale = pgEnum('project_locale', ['id', 'en'])

export const siteSettings = pgTable('site_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const profileDrafts = pgTable('profile_drafts', {
  id: text('id').primaryKey().default('main'),
  content: jsonb('content').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const profilePublications = pgTable('profile_publications', {
  id: text('id').primaryKey().default('main'),
  content: jsonb('content').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  featured: boolean('featured').notNull().default(false),
  publishedFeatured: boolean('published_featured').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  published: boolean('published').notNull().default(false),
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
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.projectId, table.locale] }),
    uniqueIndex('project_publications_locale_slug_unique').on(table.locale, table.slug),
  ],
)

export { account, session, user, verification } from './auth-schema'
