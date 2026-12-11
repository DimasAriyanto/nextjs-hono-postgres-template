import { count, desc, eq, ilike, or } from 'drizzle-orm';
import { db } from '@/server/databases/client';
import { __Pascals__Table, type TInsert__Pascal__ } from './schema';

function buildFilter(search?: string) {
	if (!search) return undefined;

	const keyword = `%${search}%`;

	return or(ilike(__Pascals__Table.name, keyword), ilike(__Pascals__Table.description, keyword));
}

export const __camel__Repository = {
	/** Newest first */
	findAll({ page = 1, limit = 10, search }: { page?: number; limit?: number; search?: string } = {}) {
		return db
			.select()
			.from(__Pascals__Table)
			.where(buildFilter(search))
			.orderBy(desc(__Pascals__Table.created_at))
			.limit(limit)
			.offset((page - 1) * limit);
	},

	async count(search?: string) {
		const [result] = await db.select({ total: count() }).from(__Pascals__Table).where(buildFilter(search));

		return result.total;
	},

	async findById(id: string) {
		const [row] = await db.select().from(__Pascals__Table).where(eq(__Pascals__Table.id, id)).limit(1);

		return row;
	},

	async create(data: TInsert__Pascal__) {
		const [row] = await db.insert(__Pascals__Table).values(data).returning();

		return row;
	},

	async update(id: string, data: Partial<TInsert__Pascal__>) {
		const [row] = await db
			.update(__Pascals__Table)
			.set({ ...data, updated_at: new Date().toISOString() })
			.where(eq(__Pascals__Table.id, id))
			.returning();

		return row;
	},

	async delete(id: string) {
		await db.delete(__Pascals__Table).where(eq(__Pascals__Table.id, id));
	},
};
