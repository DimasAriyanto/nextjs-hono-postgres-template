import { relations, sql } from 'drizzle-orm';
import * as t from 'drizzle-orm/pg-core';
import { pgEnum, pgTable } from 'drizzle-orm/pg-core';
import type { TCollectionItem, TPageDocument } from '../contracts';

export const pageStatusEnum = pgEnum('page_status', ['draft', 'published', 'archived']);
export const pageTypeEnum = pgEnum('page_type', ['page', 'post']);
export const contentStatusEnum = pgEnum('content_status', ['draft', 'published', 'archived']);
export const collectionKindEnum = pgEnum('collection_kind', ['album', 'download']);

const stamps = {
	created_at: t.timestamp('created_at', { mode: 'string' }).notNull().defaultNow(),
	created_by: t.varchar('created_by'),
	updated_at: t.timestamp('updated_at', { mode: 'string' }).notNull().defaultNow(),
	updated_by: t.varchar('updated_by'),
};

export const CategoriesTable = pgTable(
	'content_categories',
	{
		id: t.uuid('id').defaultRandom().primaryKey(),
		locale: t.varchar('locale', { length: 10 }).notNull(),
		parent_id: t.uuid('parent_id').references((): t.AnyPgColumn => CategoriesTable.id, { onDelete: 'set null' }),
		name: t.varchar('name', { length: 180 }).notNull(),
		slug: t.varchar('slug', { length: 200 }).notNull(),
		description: t.varchar('description', { length: 500 }),
		is_active: t.boolean('is_active').notNull().default(true),
		...stamps,
	},
	(table) => [t.uniqueIndex('content_categories_locale_slug_idx').on(table.locale, table.slug)],
);

/** The draft being edited. Visitors see the copy in `PageVersionsTable` */
export const PagesTable = pgTable(
	'pages',
	{
		id: t.uuid('id').defaultRandom().primaryKey(),
		/** Posts are built, saved and published exactly like pages */
		type: pageTypeEnum('type').notNull().default('page'),
		locale: t.varchar('locale', { length: 10 }).notNull(),
		title: t.varchar('title', { length: 200 }).notNull(),
		slug: t.varchar('slug', { length: 120 }).notNull(),
		category_id: t.uuid('category_id').references(() => CategoriesTable.id, { onDelete: 'set null' }),
		cover_url: t.text('cover_url'),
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
		t.uniqueIndex('pages_type_locale_slug_idx').on(table.type, table.locale, table.slug),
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

/** Gallery albums and download collections: a titled, publishable list of files */
export const CollectionsTable = pgTable(
	'content_collections',
	{
		id: t.uuid('id').defaultRandom().primaryKey(),
		kind: collectionKindEnum('kind').notNull(),
		locale: t.varchar('locale', { length: 10 }).notNull(),
		title: t.varchar('title', { length: 220 }).notNull(),
		slug: t.varchar('slug', { length: 120 }).notNull(),
		subtitle: t.varchar('subtitle', { length: 220 }),
		description: t.text('description'),
		activity_date: t.date('activity_date', { mode: 'string' }),
		location: t.varchar('location', { length: 220 }),
		status: contentStatusEnum('status').notNull().default('draft'),
		items: t.jsonb('items').$type<TCollectionItem[]>().notNull().default([]),
		...stamps,
	},
	(table) => [t.uniqueIndex('content_collections_kind_locale_slug_idx').on(table.kind, table.locale, table.slug)],
);

export const MediaFoldersTable = pgTable('media_folders', {
	id: t.uuid('id').defaultRandom().primaryKey(),
	parent_id: t.uuid('parent_id').references((): t.AnyPgColumn => MediaFoldersTable.id, { onDelete: 'cascade' }),
	name: t.varchar('name', { length: 120 }).notNull(),
	...stamps,
});

export const MediaAssetsTable = pgTable('media_assets', {
	id: t.uuid('id').defaultRandom().primaryKey(),
	folder_id: t.uuid('folder_id').references(() => MediaFoldersTable.id, { onDelete: 'set null' }),
	name: t.varchar('name', { length: 255 }).notNull(),
	url: t.text('url').notNull(),
	/** Where the storage driver keeps it, needed to delete the file */
	path: t.text('path').notNull(),
	mime_type: t.varchar('mime_type', { length: 120 }).notNull(),
	size: t.integer('size').notNull(),
	alt_text: t.varchar('alt_text', { length: 255 }),
	...stamps,
});

export const PagesTableRelations = relations(PagesTable, ({ many }) => ({ versions: many(PageVersionsTable) }));

export const PageVersionsTableRelations = relations(PageVersionsTable, ({ one }) => ({
	page: one(PagesTable, { fields: [PageVersionsTable.page_id], references: [PagesTable.id] }),
}));

export type TSelectPage = typeof PagesTable.$inferSelect;
export type TInsertPage = typeof PagesTable.$inferInsert;
