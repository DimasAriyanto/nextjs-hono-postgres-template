import { relations, sql } from 'drizzle-orm';
import * as t from 'drizzle-orm/pg-core';
import { pgEnum, pgTable } from 'drizzle-orm/pg-core';
import type { TPageDocument } from '../contracts';

export const pageStatusEnum = pgEnum('page_status', ['draft', 'published']);

/** The draft being edited. Visitors see the copy in `PageVersionsTable` */
export const PagesTable = pgTable(
	'pages',
	{
		id: t.uuid('id').defaultRandom().primaryKey(),
		locale: t.varchar('locale', { length: 10 }).notNull(),
		title: t.varchar('title', { length: 200 }).notNull(),
		slug: t.varchar('slug', { length: 120 }).notNull(),
		is_home: t.boolean('is_home').notNull().default(false),
		status: pageStatusEnum('status').notNull().default('draft'),
		seo_description: t.varchar('seo_description', { length: 300 }),
		document: t.jsonb('document').$type<TPageDocument>().notNull(),
		// Counts document saves, to detect that someone else saved in between
		revision: t.integer('revision').notNull().default(1),
		published_version: t.integer('published_version'),
		published_at: t.timestamp('published_at', { mode: 'string' }),
		created_at: t.timestamp('created_at', { mode: 'string' }).notNull().defaultNow(),
		created_by: t.varchar('created_by'),
		updated_at: t.timestamp('updated_at', { mode: 'string' }).notNull().defaultNow(),
		updated_by: t.varchar('updated_by'),
	},
	(table) => [
		t.uniqueIndex('pages_locale_slug_idx').on(table.locale, table.slug),
		// One home page per language
		t.uniqueIndex('pages_home_locale_idx').on(table.locale).where(sql`${table.is_home}`),
	],
);

/** One row per publish, never changed afterwards */
export const PageVersionsTable = pgTable(
	'page_versions',
	{
		id: t.uuid('id').defaultRandom().primaryKey(),
		page_id: t.uuid('page_id').notNull().references(() => PagesTable.id, { onDelete: 'cascade' }),
		version: t.integer('version').notNull(),
		title: t.varchar('title', { length: 200 }).notNull(),
		seo_description: t.varchar('seo_description', { length: 300 }),
		document: t.jsonb('document').$type<TPageDocument>().notNull(),
		created_at: t.timestamp('created_at', { mode: 'string' }).notNull().defaultNow(),
		created_by: t.varchar('created_by'),
	},
	(table) => [t.uniqueIndex('page_versions_page_version_idx').on(table.page_id, table.version)],
);

export const PagesTableRelations = relations(PagesTable, ({ many }) => ({ versions: many(PageVersionsTable) }));

export const PageVersionsTableRelations = relations(PageVersionsTable, ({ one }) => ({
	page: one(PagesTable, { fields: [PageVersionsTable.page_id], references: [PagesTable.id] }),
}));

export type TSelectPage = typeof PagesTable.$inferSelect;
export type TInsertPage = typeof PagesTable.$inferInsert;
