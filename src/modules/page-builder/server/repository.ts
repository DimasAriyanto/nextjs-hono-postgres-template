import { and, count, desc, eq, ilike, ne, or, sql } from 'drizzle-orm';
import { db } from '@/server/databases/client';
import { PagesTable, PageVersionsTable, type TInsertPage } from './schema';

type TExecutor = typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0];

function buildFilter(search?: string) {
	if (!search) return undefined;

	const keyword = `%${search}%`;
	return or(ilike(PagesTable.title, keyword), ilike(PagesTable.slug, keyword));
}

export const pageRepository = {
	/** Without the document, which can be large */
	async findAll({ page, limit, search }: { page: number; limit: number; search?: string }) {
		return db
			.select({
				id: PagesTable.id,
				locale: PagesTable.locale,
				title: PagesTable.title,
				slug: PagesTable.slug,
				is_home: PagesTable.is_home,
				status: PagesTable.status,
				seo_description: PagesTable.seo_description,
				published_at: PagesTable.published_at,
				updated_at: PagesTable.updated_at,
			})
			.from(PagesTable)
			.where(buildFilter(search))
			.orderBy(desc(PagesTable.is_home), desc(PagesTable.updated_at))
			.limit(limit)
			.offset((page - 1) * limit);
	},

	async count(search?: string) {
		const [result] = await db.select({ total: count() }).from(PagesTable).where(buildFilter(search));

		return result.total;
	},

	async findById(id: string, executor: TExecutor = db) {
		const [page] = await executor.select().from(PagesTable).where(eq(PagesTable.id, id)).limit(1);

		return page;
	},

	/** Locks the row until the transaction ends */
	async lockById(id: string, executor: TExecutor) {
		const [page] = await executor.select().from(PagesTable).where(eq(PagesTable.id, id)).limit(1).for('update');

		return page;
	},

	async findBySlug(locale: string, slug: string) {
		const [page] = await db
			.select({ id: PagesTable.id })
			.from(PagesTable)
			.where(and(eq(PagesTable.locale, locale), eq(PagesTable.slug, slug)))
			.limit(1);

		return page;
	},

	/** Takes the home flag away from every other page of the language */
	async clearHome(locale: string, exceptId: string | null, executor: TExecutor) {
		await executor
			.update(PagesTable)
			.set({ is_home: false })
			.where(and(eq(PagesTable.locale, locale), eq(PagesTable.is_home, true), exceptId ? ne(PagesTable.id, exceptId) : undefined));
	},

	async create(data: TInsertPage, executor: TExecutor = db) {
		const [page] = await executor.insert(PagesTable).values(data).returning();

		return page;
	},

	async update(id: string, data: Partial<TInsertPage>, executor: TExecutor = db) {
		const [page] = await executor
			.update(PagesTable)
			.set({ ...data, updated_at: new Date().toISOString() })
			.where(eq(PagesTable.id, id))
			.returning();

		return page;
	},

	async delete(id: string) {
		await db.delete(PagesTable).where(eq(PagesTable.id, id));
	},

	async findVersion(pageId: string, version: number) {
		const [row] = await db
			.select()
			.from(PageVersionsTable)
			.where(and(eq(PageVersionsTable.page_id, pageId), eq(PageVersionsTable.version, version)))
			.limit(1);

		return row;
	},

	async nextVersion(pageId: string, executor: TExecutor) {
		const [result] = await executor
			.select({ latest: sql<number>`coalesce(max(${PageVersionsTable.version}), 0)`.mapWith(Number) })
			.from(PageVersionsTable)
			.where(eq(PageVersionsTable.page_id, pageId));

		return result.latest + 1;
	},

	async createVersion(data: typeof PageVersionsTable.$inferInsert, executor: TExecutor) {
		await executor.insert(PageVersionsTable).values(data);
	},

	/** The published copy of the home page or of a slug, in every language that has one */
	async findPublished(target: { slug: string } | { home: true }) {
		return db
			.select({
				title: PageVersionsTable.title,
				seo_description: PageVersionsTable.seo_description,
				document: PageVersionsTable.document,
				slug: PagesTable.slug,
				locale: PagesTable.locale,
				is_home: PagesTable.is_home,
				published_at: PagesTable.published_at,
			})
			.from(PagesTable)
			.innerJoin(
				PageVersionsTable,
				and(eq(PageVersionsTable.page_id, PagesTable.id), eq(PageVersionsTable.version, PagesTable.published_version)),
			)
			.where(and(eq(PagesTable.status, 'published'), 'slug' in target ? eq(PagesTable.slug, target.slug) : eq(PagesTable.is_home, true)))
			.orderBy(PagesTable.locale);
	},
};
