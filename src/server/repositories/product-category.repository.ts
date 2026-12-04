import { eq, sql } from 'drizzle-orm';
import { db } from '@/server/databases/client';
import {
	ProductCategoriesTable,
	type TSelectProductCategory,
	type TInsertProductCategory,
} from '@/server/databases/schemas/product-categories.schema';

export class ProductCategoryRepository {
	async findAll(): Promise<TSelectProductCategory[]> {
		return db.select().from(ProductCategoriesTable).orderBy(ProductCategoriesTable.name);
	}

	async findById(id: string): Promise<TSelectProductCategory | undefined> {
		const [category] = await db.select().from(ProductCategoriesTable).where(eq(ProductCategoriesTable.id, id)).limit(1);

		return category;
	}

	/**
	 * Case-insensitive lookup, so "Food" and "food" cannot both exist
	 */
	async findByName(name: string): Promise<TSelectProductCategory | undefined> {
		const [category] = await db
			.select()
			.from(ProductCategoriesTable)
			.where(eq(sql`lower(${ProductCategoriesTable.name})`, name.toLowerCase()))
			.limit(1);

		return category;
	}

	async create(data: TInsertProductCategory): Promise<TSelectProductCategory> {
		const [category] = await db.insert(ProductCategoriesTable).values(data).returning();

		return category;
	}

	async update(id: string, data: Partial<TInsertProductCategory>): Promise<TSelectProductCategory | undefined> {
		const [category] = await db
			.update(ProductCategoriesTable)
			.set({ ...data, updated_at: new Date().toISOString() })
			.where(eq(ProductCategoriesTable.id, id))
			.returning();

		return category;
	}

	async delete(id: string): Promise<boolean> {
		const result = await db.delete(ProductCategoriesTable).where(eq(ProductCategoriesTable.id, id)).returning({ id: ProductCategoriesTable.id });

		return result.length > 0;
	}
}

export const productCategoryRepository = new ProductCategoryRepository();
