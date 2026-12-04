import { count, eq, ilike, or } from 'drizzle-orm';
import { db } from '@/server/databases/client';
import { CustomersTable, type TSelectCustomer, type TInsertCustomer } from '@/server/databases/schemas/customers.schema';

function buildFilter(search?: string) {
	if (!search) return undefined;

	const keyword = `%${search}%`;
	return or(
		ilike(CustomersTable.name, keyword),
		ilike(CustomersTable.email, keyword),
		ilike(CustomersTable.phone, keyword),
		ilike(CustomersTable.company, keyword),
	);
}

export class CustomerRepository {
	/**
	 * Find all customers with pagination and search, newest first
	 */
	async findAll(options?: { page?: number; limit?: number; search?: string }): Promise<TSelectCustomer[]> {
		const { page = 1, limit = 10, search } = options || {};

		return db.query.CustomersTable.findMany({
			where: buildFilter(search),
			orderBy: (customers, { desc }) => [desc(customers.created_at)],
			limit,
			offset: (page - 1) * limit,
		});
	}

	async findById(id: string): Promise<TSelectCustomer | undefined> {
		const [customer] = await db.select().from(CustomersTable).where(eq(CustomersTable.id, id)).limit(1);

		return customer;
	}

	async findByEmail(email: string): Promise<TSelectCustomer | undefined> {
		const [customer] = await db.select().from(CustomersTable).where(eq(CustomersTable.email, email)).limit(1);

		return customer;
	}

	async create(data: TInsertCustomer): Promise<TSelectCustomer> {
		const [customer] = await db.insert(CustomersTable).values(data).returning();

		return customer;
	}

	async update(id: string, data: Partial<TInsertCustomer>): Promise<TSelectCustomer | undefined> {
		const [customer] = await db
			.update(CustomersTable)
			.set({ ...data, updated_at: new Date().toISOString() })
			.where(eq(CustomersTable.id, id))
			.returning();

		return customer;
	}

	async delete(id: string): Promise<boolean> {
		const result = await db.delete(CustomersTable).where(eq(CustomersTable.id, id)).returning({ id: CustomersTable.id });

		return result.length > 0;
	}

	async count(search?: string): Promise<number> {
		const [result] = await db.select({ total: count() }).from(CustomersTable).where(buildFilter(search));

		return result.total;
	}
}

export const customerRepository = new CustomerRepository();
