/** Categories, collections and the media library */
import { and, asc, count, desc, eq, ilike, isNull, like, or, countDistinct, inArray, sql } from 'drizzle-orm';
import { db } from '@/server/databases/client';
import type { TContentStatus } from '../contracts';
import { CategoriesTable, CollectionsTable, MediaAssetsTable, MediaFoldersTable, PagesTable } from './schema';

type TCollectionKind = (typeof CollectionsTable.$inferSelect)['kind'];

const touch = <T extends object>(data: T) => ({ ...data, updated_at: new Date().toISOString() });

export const categoryRepository = {
	async findAll({ locale, search }: { locale?: string; search?: string }) {
		const keyword = `%${search}%`;

		return db
			.select({
				id: CategoriesTable.id,
				locale: CategoriesTable.locale,
				translation_group: CategoriesTable.translation_group,
				parent_id: CategoriesTable.parent_id,
				name: CategoriesTable.name,
				slug: CategoriesTable.slug,
				description: CategoriesTable.description,
				is_active: CategoriesTable.is_active,
				post_count: count(PagesTable.id),
			})
			.from(CategoriesTable)
			.leftJoin(PagesTable, eq(PagesTable.category_id, CategoriesTable.id))
			.where(and(locale ? eq(CategoriesTable.locale, locale) : undefined, search ? or(ilike(CategoriesTable.name, keyword), ilike(CategoriesTable.slug, keyword)) : undefined))
			.groupBy(CategoriesTable.id)
			.orderBy(asc(CategoriesTable.name));
	},

	async findById(id: string) {
		const [row] = await db.select().from(CategoriesTable).where(eq(CategoriesTable.id, id)).limit(1);
		return row;
	},

	findByGroup(group: string) {
		return db.select().from(CategoriesTable).where(eq(CategoriesTable.translation_group, group));
	},

	/** The version of a category in a language, which can be the category itself */
	async findInLocale(id: string, locale: string) {
		const category = await this.findById(id);
		if (!category || category.locale === locale) return category;

		return (await this.findByGroup(category.translation_group)).find((row) => row.locale === locale);
	},

	findAllBySlug(slug: string) {
		return db.select().from(CategoriesTable).where(eq(CategoriesTable.slug, slug)).orderBy(asc(CategoriesTable.locale));
	},

	async findBySlug(locale: string, slug: string) {
		const [row] = await db.select().from(CategoriesTable).where(and(eq(CategoriesTable.locale, locale), eq(CategoriesTable.slug, slug))).limit(1);
		return row;
	},

	async create(data: typeof CategoriesTable.$inferInsert) {
		const [row] = await db.insert(CategoriesTable).values(data).returning();
		return row;
	},

	async update(id: string, data: Partial<typeof CategoriesTable.$inferInsert>) {
		const [row] = await db.update(CategoriesTable).set(touch(data)).where(eq(CategoriesTable.id, id)).returning();
		return row;
	},

	async delete(id: string) {
		await db.delete(CategoriesTable).where(eq(CategoriesTable.id, id));
	},
};

type TCollectionFilter = { kind: TCollectionKind; search?: string; status?: TContentStatus; locale?: string; slug?: string };

function collectionFilter({ kind, search, status, locale, slug }: TCollectionFilter) {
	const keyword = `%${search}%`;

	return and(
		eq(CollectionsTable.kind, kind),
		search ? or(ilike(CollectionsTable.title, keyword), ilike(CollectionsTable.slug, keyword)) : undefined,
		status ? eq(CollectionsTable.status, status) : undefined,
		locale ? eq(CollectionsTable.locale, locale) : undefined,
		slug ? eq(CollectionsTable.slug, slug) : undefined,
	);
}

export const collectionRepository = {
	async findAll({ page, limit, ...filter }: TCollectionFilter & { page: number; limit: number }) {
		return db
			.select()
			.from(CollectionsTable)
			.where(collectionFilter(filter))
			.orderBy(desc(CollectionsTable.activity_date), desc(CollectionsTable.updated_at))
			.limit(limit)
			.offset((page - 1) * limit);
	},

	/** One row per collection whatever its languages, a match in any of them counting */
	async findGroups({ page, limit, ...filter }: TCollectionFilter & { page: number; limit: number }) {
		const rows = await db
			.select({ group: CollectionsTable.translation_group })
			.from(CollectionsTable)
			.where(collectionFilter(filter))
			.groupBy(CollectionsTable.translation_group)
			.orderBy(sql`max(${CollectionsTable.activity_date}) desc`, sql`max(${CollectionsTable.updated_at}) desc`)
			.limit(limit)
			.offset((page - 1) * limit);

		return rows.map((row) => row.group);
	},

	async countGroups(filter: TCollectionFilter) {
		const [{ total }] = await db.select({ total: countDistinct(CollectionsTable.translation_group) }).from(CollectionsTable).where(collectionFilter(filter));
		return total;
	},

	findByGroups(groups: string[]) {
		return db.select().from(CollectionsTable).where(inArray(CollectionsTable.translation_group, groups)).orderBy(asc(CollectionsTable.locale));
	},

	async findById(kind: TCollectionKind, id: string) {
		const [row] = await db.select().from(CollectionsTable).where(and(eq(CollectionsTable.kind, kind), eq(CollectionsTable.id, id))).limit(1);
		return row;
	},

	async create(data: typeof CollectionsTable.$inferInsert) {
		const [row] = await db.insert(CollectionsTable).values(data).returning();
		return row;
	},

	async update(id: string, data: Partial<typeof CollectionsTable.$inferInsert>) {
		const [row] = await db.update(CollectionsTable).set(touch(data)).where(eq(CollectionsTable.id, id)).returning();
		return row;
	},

	async delete(id: string) {
		await db.delete(CollectionsTable).where(eq(CollectionsTable.id, id));
	},
};

export const mediaRepository = {
	async folders() {
		return db.select().from(MediaFoldersTable).orderBy(asc(MediaFoldersTable.name));
	},

	async findFolder(id: string) {
		const [row] = await db.select().from(MediaFoldersTable).where(eq(MediaFoldersTable.id, id)).limit(1);
		return row;
	},

	async createFolder(data: typeof MediaFoldersTable.$inferInsert) {
		const [row] = await db.insert(MediaFoldersTable).values(data).returning();
		return row;
	},

	async renameFolder(id: string, name: string) {
		const [row] = await db.update(MediaFoldersTable).set(touch({ name })).where(eq(MediaFoldersTable.id, id)).returning();
		return row;
	},

	async folderIsEmpty(id: string) {
		const [[assets], [folders]] = await Promise.all([
			db.select({ total: count() }).from(MediaAssetsTable).where(eq(MediaAssetsTable.folder_id, id)),
			db.select({ total: count() }).from(MediaFoldersTable).where(eq(MediaFoldersTable.parent_id, id)),
		]);

		return assets.total + folders.total === 0;
	},

	async deleteFolder(id: string) {
		await db.delete(MediaFoldersTable).where(eq(MediaFoldersTable.id, id));
	},

	/** A search looks through every folder, otherwise only the given one is listed */
	async assets({ page, limit, search, folder_id, images }: { page: number; limit: number; search?: string; folder_id?: string; images?: boolean }) {
		const filter = and(
			search ? ilike(MediaAssetsTable.name, `%${search}%`) : folder_id ? eq(MediaAssetsTable.folder_id, folder_id) : isNull(MediaAssetsTable.folder_id),
			images ? like(MediaAssetsTable.mime_type, 'image/%') : undefined,
		);
		const [rows, [{ total }]] = await Promise.all([
			db.select().from(MediaAssetsTable).where(filter).orderBy(desc(MediaAssetsTable.created_at)).limit(limit).offset((page - 1) * limit),
			db.select({ total: count() }).from(MediaAssetsTable).where(filter),
		]);

		return { rows, total };
	},

	async findAsset(id: string) {
		const [row] = await db.select().from(MediaAssetsTable).where(eq(MediaAssetsTable.id, id)).limit(1);
		return row;
	},

	async createAsset(data: typeof MediaAssetsTable.$inferInsert) {
		const [row] = await db.insert(MediaAssetsTable).values(data).returning();
		return row;
	},

	async updateAsset(id: string, data: Partial<typeof MediaAssetsTable.$inferInsert>) {
		const [row] = await db.update(MediaAssetsTable).set(touch(data)).where(eq(MediaAssetsTable.id, id)).returning();
		return row;
	},

	async deleteAsset(id: string) {
		await db.delete(MediaAssetsTable).where(eq(MediaAssetsTable.id, id));
	},
};
